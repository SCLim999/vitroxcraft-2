import { LABS, PASS_MARK, labById } from '../config/LearningConfig.js';
import { tr } from '../systems/ProgressionSystem.js';

/** Resolve a question's options to plain strings for one language (options may be plain strings or {zh,en,ms}). */
export function optionsFor(q, lang) { return q.options.map(o => (typeof o === 'string' ? o : tr(o, lang))); }

/**
 * Learning station logic — no DOM. Per lab: intro + objectives (from config), modules of questions, progress, feedback.
 *  - answering correctly reports `lab:question` once per question (XP is idempotent in ProgressionSystem)
 *  - finishing a module with ≥ PASS_MARK first-try-correct reports `lab:complete` once per module
 *  - finishing every module marks the lab mastered
 */
export class LearningAcademy {
  constructor({ save, bus, progression, labs = LABS, passMark = PASS_MARK, rng = Math.random }) {
    Object.assign(this, { save, bus, progression, labs, passMark, rng });
  }
  #state(labId) { return (this.save.data.learning[labId] ??= { answered: {}, modules: {}, completed: null }); }

  open(labId) {
    const lab = labById(labId); if (!lab) return null;
    this.progression.reportActivity('lab:open', labId, { lab: labId, label: labId });
    return lab;
  }

  progress(labId) {
    const lab = labById(labId), st = this.#state(labId);
    const modules = lab.modules.map(m => {
      const ids = m.questions.map(q => q.id);
      const correct = ids.filter(id => st.answered[id]?.ok).length;
      return { id: m.id, total: ids.length, correct, completed: !!st.modules[m.id] };
    });
    const done = modules.filter(m => m.completed).length;
    return { modules, done, total: modules.length, mastered: done === modules.length,
             correct: modules.reduce((a, m) => a + m.correct, 0), questions: modules.reduce((a, m) => a + m.total, 0) };
  }
  overall() {
    let done = 0, total = 0, correct = 0, questions = 0;
    for (const l of this.labs) { const p = this.progress(l.id); done += p.done; total += p.total; correct += p.correct; questions += p.questions; }
    return { done, total, correct, questions };
  }

  /** Start a module run. `shuffle:true` shuffles question order (options keep their order; the answer index is fixed). */
  start(labId, moduleId, { shuffle = false } = {}) {
    const lab = labById(labId), mod = lab?.modules.find(m => m.id === moduleId);
    if (!mod) return null;
    const order = mod.questions.map((_, i) => i);
    if (shuffle) for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    // Options are shuffled per run (the config lists the right answer first, so the order must never be shown as-is).
    const perms = {};
    for (const q of mod.questions) {
      const p = q.options.map((_, i) => i);
      for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
      perms[q.id] = p;                                           // perms[id][displayIndex] = configIndex
    }
    return { lab, mod, order, pos: 0, firstTry: {}, answered: {}, perms };
  }
  current(run) { return run.mod.questions[run.order[run.pos]]; }
  /** What the UI shows for the current question: options in display order, and which display index is right. */
  view(run, lang) {
    const q = this.current(run), perm = run.perms[q.id], opts = optionsFor(q, lang);
    return { q, options: perm.map(i => opts[i]), correct: perm.indexOf(q.answer) };
  }

  /** `choice` = index in the order shown by view(). @returns {{correct:boolean, answer:number}|null} (answer = display index of the right option) */
  answer(run, choice) {
    const q = this.current(run);
    if (q.id in run.answered) return null;                       // one answer per question per run
    const ok = run.perms[q.id][choice] === q.answer;
    run.answered[q.id] = choice; run.firstTry[q.id] = ok;
    const st = this.#state(run.lab.id), rec = (st.answered[q.id] ??= { ok: false, tries: 0 });
    rec.tries++; if (ok) rec.ok = true;
    this.save.touch();
    if (ok) this.progression.reportActivity('lab:question', q.id, { lab: run.lab.id, module: run.mod.id, label: q.id });
    this.bus.emit('lab:answer', { lab: run.lab.id, module: run.mod.id, qid: q.id, ok });
    return { correct: ok, answer: run.perms[q.id].indexOf(q.answer) };
  }
  next(run) { if (run.pos < run.order.length - 1) { run.pos++; return true; } return false; }

  finish(run) {
    const total = run.mod.questions.length;
    const correct = Object.values(run.firstTry).filter(Boolean).length;
    const pct = correct / total, passed = pct >= this.passMark;
    let newlyCompleted = false;
    if (passed) {
      const st = this.#state(run.lab.id);
      if (!st.modules[run.mod.id]) {
        st.modules[run.mod.id] = Date.now(); newlyCompleted = true;
        this.progression.reportActivity('lab:complete', `${run.lab.id}/${run.mod.id}`, { lab: run.lab.id, module: run.mod.id, label: `${run.lab.id}/${run.mod.id}` });
        if (this.progress(run.lab.id).mastered) {
          st.completed = Date.now();
          this.bus.emit('lab:mastered', { lab: run.lab.id });
        }
        this.save.touch();
      }
    }
    return { correct, total, pct, passed, newlyCompleted, mastered: this.progress(run.lab.id).mastered };
  }
}
