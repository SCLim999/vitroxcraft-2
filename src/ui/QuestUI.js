import { CATEGORIES } from '../config/QuestConfig.js';
import { tr } from '../systems/ProgressionSystem.js';
import { uiObj } from './strings.js';

const TABS = ['active', 'available', 'daily', 'done', 'ach'];

/** Quest tracker (HUD) + Quest Journal (full-screen panel, key J). */
export class QuestUI {
  constructor({ quests, achievements, save, bus, getLang, engine }) {
    Object.assign(this, { quests, achievements, save, bus, getLang, engine });
    this.tab = 'active'; this.open = false;
  }

  mount() {
    this.tracker = document.createElement('div');
    this.tracker.id = 'vx-tracker'; this.tracker.className = 'vx-card';
    this.tracker.addEventListener('click', () => this.toggle(true));
    document.body.appendChild(this.tracker);

    this.panel = document.createElement('div');
    this.panel.id = 'vx-journal'; this.panel.className = 'vx-overlay hidden';
    this.panel.innerHTML = `<div class="vx-sheet">
      <header><h2></h2><span class="vx-hint"></span><button class="vx-x" aria-label="close">✕</button></header>
      <nav></nav><section></section></div>`;
    document.body.appendChild(this.panel);
    this.panel.querySelector('.vx-x').addEventListener('click', () => this.toggle(false));
    this.panel.addEventListener('click', e => { if (e.target === this.panel) this.toggle(false); });

    const re = () => { this.renderTracker(); if (this.open) this.renderJournal(); };
    for (const e of ['quest:accepted', 'quest:progress', 'quest:objective', 'quest:complete', 'quest:tracked', 'quest:abandoned', 'quest:daily', 'achievement:unlocked'])
      this.bus.on(e, re);
    this.renderTracker();
    return this;
  }

  toggle(force) {
    const want = force ?? !this.open;
    if (want === this.open) return;
    this.open = want;
    this.panel.classList.toggle('hidden', !want);
    if (want) { this.engine.onPanelOpen(); this.renderJournal(); } else this.engine.onPanelClose();
  }

  /* ---------- tracker ---------- */
  renderTracker() {
    const L = uiObj(this.getLang()), lang = this.getLang();
    const id = this.save.data.tracked, v = id ? this.quests.view(id) : null;
    if (!v || v.status !== 'active') {
      const first = this.quests.active()[0];
      if (!first) { this.tracker.innerHTML = `<div class="vx-th">📜 ${L.tracker}</div><div class="vx-tl vx-dim">${L.journalHint}</div>`; return; }
      this.save.data.tracked = first.id; return this.renderTracker();
    }
    const cat = CATEGORIES[v.def.category];
    this.tracker.innerHTML = `<div class="vx-th">${cat.icon} ${tr(cat.label, lang)}</div>
      <div class="vx-tt"></div>` + v.objectives.map(o =>
        `<div class="vx-to ${o.done ? 'done' : ''}"><span>${o.done ? '✔' : '◻'}</span><em></em><b>${o.n}/${o.count}</b></div>`).join('') +
      `<div class="vx-tl vx-dim">${L.journalHint}</div>`;
    this.tracker.querySelector('.vx-tt').textContent = tr(v.def.title, lang);
    this.tracker.querySelectorAll('.vx-to em').forEach((el, i) => { el.textContent = tr(v.objectives[i].o.text, lang); });
  }

  /* ---------- journal ---------- */
  renderJournal() {
    const L = uiObj(this.getLang()), lang = this.getLang();
    this.panel.querySelector('h2').textContent = '📜 ' + L.journal;
    this.panel.querySelector('.vx-hint').textContent = `${this.quests.progressSummary().done}/${this.quests.progressSummary().total}`;
    const names = { active: L.tabActive, available: L.tabAvailable, daily: L.tabDaily, done: L.tabDone, ach: L.tabAch };
    const counts = { active: this.quests.active().filter(v => !v.id.includes('@')).length, available: this.quests.available().length,
      daily: this.save.data.daily.ids.filter(id => this.quests.state[id]?.status === 'active').length, done: this.quests.completed().length,
      ach: Object.keys(this.save.data.achievements).length };
    const nav = this.panel.querySelector('nav'); nav.innerHTML = '';
    for (const t of TABS) {
      const b = document.createElement('button');
      b.className = 'vx-tab' + (t === this.tab ? ' on' : '');
      b.textContent = `${names[t]} ${counts[t] ? '(' + counts[t] + ')' : ''}`;
      b.addEventListener('click', () => { this.tab = t; this.renderJournal(); });
      nav.appendChild(b);
    }
    const sec = this.panel.querySelector('section'); sec.innerHTML = '';
    if (this.tab === 'ach') return this.#renderAch(sec);
    let list = [];
    if (this.tab === 'active') list = this.quests.active().filter(v => !v.id.includes('@'));
    if (this.tab === 'available') list = this.quests.available();
    if (this.tab === 'daily') list = this.save.data.daily.ids.map(id => this.quests.view(id));
    if (this.tab === 'done') list = this.quests.completed();
    if (this.tab === 'daily') { const n = document.createElement('p'); n.className = 'vx-dim'; n.textContent = '📅 ' + L.dailyResets; sec.appendChild(n); }
    if (!list.length && this.tab !== 'daily') {
      const p = document.createElement('p'); p.className = 'vx-empty';
      p.textContent = { active: L.noActive, available: L.noAvail, done: L.noDone }[this.tab]; sec.appendChild(p);
    }
    for (const v of list) sec.appendChild(this.#card(v, L, lang));
  }

  #card(v, L, lang) {
    const cat = CATEGORIES[v.def.category], el = document.createElement('article');
    el.className = `vx-q ${v.status}`; el.style.setProperty('--cat', cat.color);
    const stars = '★'.repeat({ easy: 1, normal: 2, hard: 3 }[v.def.difficulty]);
    el.innerHTML = `<div class="vx-qh"><span class="vx-badge">${cat.icon} ${tr(cat.label, lang)}</span><span class="vx-diff" title="${L.difficulty[v.def.difficulty]}">${stars}</span></div>
      <h3></h3><p class="vx-desc"></p><ul></ul>
      <div class="vx-qf"><span class="vx-rw"></span><span class="vx-acts"></span></div>`;
    el.querySelector('h3').textContent = tr(v.def.title, lang);
    el.querySelector('.vx-desc').textContent = tr(v.def.description, lang) + (v.def.giver ? `  — ${L.from}: ${v.def.giver}` : '');
    const ul = el.querySelector('ul');
    for (const o of v.objectives) {
      const li = document.createElement('li'); li.className = o.done ? 'done' : '';
      li.innerHTML = `<span>${o.done ? '✔' : '◻'}</span><em></em><div class="vx-mini"><i style="width:${Math.round(o.n / o.count * 100)}%"></i></div><b>${o.n}/${o.count}</b>`;
      li.querySelector('em').textContent = tr(o.o.text, lang); ul.appendChild(li);
    }
    el.querySelector('.vx-rw').innerHTML = `${L.rewards}: <b class="vx-gold">+${v.rewards.xp} ${L.xp}</b> <b class="vx-gold">+${v.rewards.coins} 🪙</b>`;
    const acts = el.querySelector('.vx-acts'), mk = (txt, fn, cls = '') => { const b = document.createElement('button'); b.className = 'vx-btn ' + cls; b.textContent = txt; b.addEventListener('click', fn); acts.appendChild(b); };
    if (v.status === 'available') mk(L.accept, () => { this.quests.accept(v.id); this.renderJournal(); }, 'primary');
    if (v.status === 'active') {
      const tracked = this.save.data.tracked === v.id;
      mk(tracked ? '📍 ' + L.tracking : L.track, () => this.quests.track(v.id), tracked ? 'on' : '');
      if (v.def.category !== 'main' && !v.id.includes('@')) mk(L.abandon, () => { this.quests.abandon(v.id); this.renderJournal(); }, 'ghost');
    }
    if (v.status === 'expired') acts.textContent = L.expired;
    if (v.status === 'completed' && v.done) acts.textContent = `✔ ${new Date(v.done).toLocaleDateString()}`;
    return el;
  }

  #renderAch(sec) {
    const lang = this.getLang(), L = uiObj(lang), grid = document.createElement('div'); grid.className = 'vx-achgrid';
    for (const { def, unlocked } of this.achievements.list()) {
      const a = document.createElement('div'); a.className = 'vx-ach' + (unlocked ? ' on' : '');
      a.innerHTML = `<span class="vx-ai">${unlocked ? def.icon : '🔒'}</span><b></b><small></small>`;
      a.querySelector('b').textContent = tr(def.title, lang); a.querySelector('small').textContent = tr(def.desc, lang);
      grid.appendChild(a);
    }
    sec.appendChild(grid);
  }

  /* ---------- notifications for quest events ---------- */
  bindNotifications(profile) {
    const lang = () => this.getLang(), L = () => uiObj(lang());
    this.bus.on('quest:accepted', p => { if (!p.silent && !p.def.pool) profile.notify({ icon: '📜', kind: 'quest', title: L().questAccepted, text: tr(p.def.title, lang()) }); });
    this.bus.on('quest:objective', p => { if (p.done && p.def.objectives.length > 1) profile.notify({ icon: '🎯', kind: 'info', title: L().objective, text: tr(p.objective.text, lang()) }); });
    this.bus.on('quest:complete', p => profile.notify({ icon: '🏆', kind: 'done', ms: 6000, title: L().questDone + ': ' + tr(p.def.title, lang()), text: `+${p.rewards.xp} ${L().xp}   +${p.rewards.coins} 🪙` }));
    this.bus.on('achievement:unlocked', p => { if (!p.silent) profile.notify({ icon: p.def.icon, kind: 'ach', ms: 6000, title: L().achievement, text: tr(p.def.title, lang()) }); });
  }
}
