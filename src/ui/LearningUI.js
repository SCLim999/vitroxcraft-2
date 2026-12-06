import { QUESTION_TYPES } from '../config/LearningConfig.js';
import { tr } from '../systems/ProgressionSystem.js';
import { uiObj } from './strings.js';

/**
 * Computing Learning Academy panel:  Lab home (intro, objectives, modules + progress)
 *   → question view (activity, feedback) → result view.   All data comes from LearningAcademy / LearningConfig.
 */
export class LearningUI {
  constructor({ academy, bus, getLang, engine, labs }) {
    Object.assign(this, { academy, bus, getLang, engine, labs });
    this.open = false; this.labId = null; this.run = null; this.view = 'home'; this.gain = { xp: 0, coins: 0 };
  }

  mount() {
    this.el = document.createElement('div');
    this.el.id = 'vx-academy'; this.el.className = 'vx-overlay hidden';
    this.el.innerHTML = `<div class="vx-sheet vx-lab"><header><h2></h2><span class="vx-hint"></span><button class="vx-x" aria-label="close">✕</button></header><section></section></div>`;
    document.body.appendChild(this.el);
    this.el.querySelector('.vx-x').addEventListener('click', () => this.close());
    this.el.addEventListener('click', e => { if (e.target === this.el) this.close(); });
    // capture phase so Enter / 1-4 are ours while the panel is open (the engine would otherwise treat Enter as "close dialogue")
    window.addEventListener('keydown', e => this.#onKey(e), true);
    this.bus.on('xp:gain', p => { if (this.open && p.xp > 0) { this.gain.xp += p.xp; this.gain.coins += Math.max(0, p.coins); } });
    return this;
  }

  show(labId) {
    this.labId = labId; this.run = null; this.view = 'home'; this.gain = { xp: 0, coins: 0 };
    if (!this.open) { this.open = true; this.el.classList.remove('hidden'); this.engine.onPanelOpen(); }
    this.academy.open(labId);
    this.render();
  }
  close() {
    if (!this.open) return;
    this.open = false; this.el.classList.add('hidden'); this.run = null; this.engine.onPanelClose();
  }

  render() {
    if (!this.open) return;
    const lang = this.getLang(), L = uiObj(lang).lab, lab = this.labs.find(l => l.id === this.labId);
    this.el.querySelector('h2').textContent = `${lab.icon} ${tr(lab.title, lang)}`;
    this.el.style.setProperty('--lab', '#' + lab.color.toString(16).padStart(6, '0'));
    const sec = this.el.querySelector('section'); sec.innerHTML = '';
    const hint = this.el.querySelector('.vx-hint');
    const p = this.academy.progress(lab.id);
    hint.textContent = `${p.done}/${p.total}`;
    if (this.view === 'home') this.#home(sec, lab, p, lang, L);
    else if (this.view === 'question') this.#question(sec, lab, lang, L);
    else this.#result(sec, lab, lang, L);
  }

  #home(sec, lab, p, lang, L) {
    const intro = document.createElement('p'); intro.className = 'vx-intro'; intro.textContent = tr(lab.intro, lang); sec.appendChild(intro);
    const ob = document.createElement('div'); ob.className = 'vx-objs';
    ob.innerHTML = `<h4>🎯 ${L.learn}</h4><ul></ul>`;
    for (const o of lab.objectives) { const li = document.createElement('li'); li.textContent = tr(o, lang); ob.querySelector('ul').appendChild(li); }
    sec.appendChild(ob);
    const note = document.createElement('p'); note.className = 'vx-dim vx-pass'; note.textContent = '✔ ' + L.passMark; sec.appendChild(note);
    if (p.mastered) { const m = document.createElement('div'); m.className = 'vx-mastered'; m.textContent = L.mastered; sec.appendChild(m); }
    const grid = document.createElement('div'); grid.className = 'vx-mods';
    lab.modules.forEach((m, i) => {
      const pr = p.modules[i], card = document.createElement('article'); card.className = 'vx-mod' + (pr.completed ? ' done' : '');
      card.innerHTML = `<div class="vx-mi"></div><div class="vx-mb"><b></b><small></small><div class="vx-mini"><i style="width:${Math.round(pr.correct / pr.total * 100)}%"></i></div><em></em></div><button class="vx-btn primary"></button>`;
      card.querySelector('.vx-mi').textContent = pr.completed ? '✅' : m.icon;
      card.querySelector('b').textContent = tr(m.title, lang);
      card.querySelector('small').textContent = tr(m.blurb, lang);
      card.querySelector('em').textContent = `${pr.correct}/${pr.total} ${L.correct}` + (pr.completed ? ` · ${L.done}` : '');
      const btn = card.querySelector('button'); btn.textContent = pr.completed ? L.review : L.start;
      btn.addEventListener('click', () => this.#startModule(m.id));
      grid.appendChild(card);
    });
    sec.appendChild(grid);
  }

  #startModule(moduleId) {
    this.run = this.academy.start(this.labId, moduleId, { shuffle: true });
    this.view = 'question'; this.answered = false; this.gain = { xp: 0, coins: 0 }; this.render();
  }

  #question(sec, lab, lang, L) {
    const run = this.run, v = this.academy.view(run, lang), q = v.q, T = QUESTION_TYPES[q.type];
    const head = document.createElement('div'); head.className = 'vx-qhead';
    head.innerHTML = `<span class="vx-qt"></span><span class="vx-qn"></span>`;
    head.querySelector('.vx-qt').textContent = `${T.icon} ${tr(T.label, lang)}`;
    head.querySelector('.vx-qn').textContent = `${tr(run.mod.title, lang)} · ${run.pos + 1} ${L.of} ${run.order.length}`;
    sec.appendChild(head);
    const bar = document.createElement('div'); bar.className = 'vx-mini big'; bar.innerHTML = `<i style="width:${Math.round(run.pos / run.order.length * 100)}%"></i>`; sec.appendChild(bar);
    if (q.code) { const pre = document.createElement('pre'); pre.className = 'vx-code'; pre.textContent = q.code; sec.appendChild(pre); }
    const pr = document.createElement('h3'); pr.className = 'vx-prompt'; pr.textContent = tr(q.prompt, lang); sec.appendChild(pr);
    const opts = document.createElement('div'); opts.className = 'vx-opts'; sec.appendChild(opts);
    v.options.forEach((txt, i) => {
      const b = document.createElement('button'); b.className = 'vx-opt'; b.innerHTML = `<span>${String.fromCharCode(65 + i)}</span><em></em>`;
      b.querySelector('em').textContent = txt; b.addEventListener('click', () => this.#choose(i, v, q, lang, L, opts, sec)); opts.appendChild(b);
    });
    const fb = document.createElement('div'); fb.className = 'vx-fb hidden'; sec.appendChild(fb);
    const nav = document.createElement('div'); nav.className = 'vx-nav hidden';
    const last = run.pos === run.order.length - 1;
    nav.innerHTML = `<span class="vx-dim">${L.hint}</span><button class="vx-btn primary"></button>`;
    nav.querySelector('button').textContent = last ? L.finish : L.next;
    nav.querySelector('button').addEventListener('click', () => this.#advance());
    sec.appendChild(nav);
    this._cur = { v, opts, fb, nav };
  }

  #choose(i, v, q, lang, L, opts) {
    if (this.answered) return;
    const res = this.academy.answer(this.run, i); if (!res) return;
    this.answered = true;
    [...opts.children].forEach((b, bi) => { b.disabled = true; if (bi === res.answer) b.classList.add('right'); else if (bi === i) b.classList.add('wrong'); });
    const { fb, nav } = this._cur;
    fb.className = 'vx-fb ' + (res.correct ? 'ok' : 'bad');
    fb.innerHTML = `<b>${res.correct ? '✅ ' + L.right : '❌ ' + L.wrong}</b><span></span>`;
    fb.querySelector('span').textContent = tr(q.explain, lang);
    nav.classList.remove('hidden');
    nav.querySelector('button').focus?.();
  }

  #advance() {
    if (!this.answered) return;
    this.answered = false;
    if (this.academy.next(this.run)) { this.render(); return; }
    this.result = this.academy.finish(this.run); this.view = 'result'; this.render();
  }

  #result(sec, lab, lang, L) {
    const r = this.result, wrap = document.createElement('div'); wrap.className = 'vx-result ' + (r.passed ? 'pass' : 'fail');
    wrap.innerHTML = `<h3></h3><div class="vx-big"></div><p class="vx-gain"></p><p class="vx-dim"></p>`;
    wrap.querySelector('h3').textContent = r.passed ? L.passed : L.failed;
    wrap.querySelector('.vx-big').textContent = `${r.correct} / ${r.total}`;
    wrap.querySelector('.vx-gain').textContent = (this.gain.xp || this.gain.coins) ? `${L.gained}: +${this.gain.xp} XP   +${this.gain.coins} 🪙` : '';
    wrap.querySelector('.vx-dim').textContent = L.passMark;
    if (r.mastered && r.newlyCompleted) { const m = document.createElement('div'); m.className = 'vx-mastered'; m.textContent = L.mastered; wrap.appendChild(m); }
    const acts = document.createElement('div'); acts.className = 'vx-nav';
    const mk = (txt, fn, cls) => { const b = document.createElement('button'); b.className = 'vx-btn ' + cls; b.textContent = txt; b.addEventListener('click', fn); acts.appendChild(b); };
    mk(L.again, () => this.#startModule(this.run.mod.id), 'primary');
    mk(L.back, () => { this.view = 'home'; this.run = null; this.render(); }, '');
    wrap.appendChild(acts); sec.appendChild(wrap);
  }

  #onKey(e) {
    if (!this.open) return;
    if (this.view === 'question' && !e.repeat) {
      const n = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3, KeyA: 0, KeyB: 1, KeyC: 2, KeyD: 3 }[e.code];
      if (n !== undefined && !this.answered) { this._cur.opts.children[n]?.click(); e.stopImmediatePropagation(); e.preventDefault(); return; }
      if ((e.code === 'Enter' || e.code === 'Space') && this.answered) { this.#advance(); e.stopImmediatePropagation(); e.preventDefault(); return; }
    }
    if (e.code === 'Enter') { e.stopImmediatePropagation(); e.preventDefault(); }     // never let Enter close the panel by accident
  }
}
