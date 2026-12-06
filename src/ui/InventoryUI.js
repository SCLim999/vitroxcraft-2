import { WARDROBE, itemByValue, valueOf } from '../config/AppearanceConfig.js';
import { levelFromXp, titleForLevel, tr } from '../systems/ProgressionSystem.js';
import { drawFace } from './PlayerProfile.js';
import { uiObj } from './strings.js';
import { THEMES } from '../config/ThemeConfig.js';

const hex = n => '#' + (n >>> 0).toString(16).padStart(6, '0');
const TABS = ['blocks', 'wardrobe', 'style', 'profile'];

/**
 * Inventory (key I): Blocks (assign any block to the selected hotbar slot) · Wardrobe (customise your character; coins unlock
 * extra colours) · Profile (level, coins and progress stats).
 * engine = { onPanelOpen, onPanelClose, blocks(): [{id,name}], drawBlock(canvas,id), getHotSel(): number, setHotSel(i) }
 */
export class InventoryUI {
  constructor({ inventory, progression, quests, academy, achievements, save, bus, getLang, engine }) {
    Object.assign(this, { inventory, progression, quests, academy, achievements, save, bus, getLang, engine });
    this.open = false; this.tab = 'blocks';
  }
  mount() {
    this.el = document.createElement('div'); this.el.id = 'vx-inventory'; this.el.className = 'vx-overlay hidden';
    this.el.innerHTML = `<div class="vx-sheet"><header><h2></h2><span class="vx-hint"></span><button class="vx-x" aria-label="close">✕</button></header><nav></nav><section></section></div>`;
    document.body.appendChild(this.el);
    this.el.querySelector('.vx-x').addEventListener('click', () => this.toggle(false));
    this.el.addEventListener('click', e => { if (e.target === this.el) this.toggle(false); });
    for (const e of ['appearance:change', 'hotbar:change', 'inventory:bought', 'xp:gain', 'theme:change']) this.bus.on(e, () => { if (this.open) this.render(); });
    return this;
  }
  toggle(force, tab) {
    const want = force ?? !this.open;
    if (tab) this.tab = tab;
    if (want === this.open) { if (want) this.render(); return; }
    this.open = want; this.el.classList.toggle('hidden', !want);
    if (want) { this.engine.onPanelOpen(); this.render(); } else this.engine.onPanelClose();
  }

  render() {
    const lang = this.getLang(), L = uiObj(lang), I = L.inv;
    this.el.querySelector('h2').textContent = '🎒 ' + I.title;
    this.el.querySelector('.vx-hint').textContent = `🪙 ${this.progression.coins}`;
    const nav = this.el.querySelector('nav'); nav.innerHTML = '';
    for (const t of TABS) {
      const b = document.createElement('button'); b.className = 'vx-tab' + (t === this.tab ? ' on' : ''); b.textContent = I['tab_' + t];
      b.addEventListener('click', () => { this.tab = t; this.render(); }); nav.appendChild(b);
    }
    const sec = this.el.querySelector('section'); sec.innerHTML = '';
    ({ blocks: () => this.#blocks(sec, I, lang), wardrobe: () => this.#wardrobe(sec, I, lang), style: () => this.#style(sec, I, lang), profile: () => this.#profile(sec, I, L, lang) })[this.tab]();
  }

  /* ---- blocks ---- */
  #blocks(sec, I, lang) {
    const hot = this.inventory.hotbar(), sel = this.engine.getHotSel();
    const hint = document.createElement('p'); hint.className = 'vx-dim'; hint.textContent = I.blockHint; sec.appendChild(hint);
    const bar = document.createElement('div'); bar.className = 'vx-hotrow';
    hot.forEach((id, i) => {
      const s = document.createElement('button'); s.className = 'vx-slot' + (i === sel ? ' sel' : ''); s.title = this.engine.blocks().find(b => b.id === id)?.name(lang) ?? '';
      const c = document.createElement('canvas'); c.width = c.height = 16; this.engine.drawBlock(c, id); s.appendChild(c);
      const n = document.createElement('i'); n.textContent = i + 1; s.appendChild(n);
      s.addEventListener('click', () => { this.engine.setHotSel(i); this.render(); }); bar.appendChild(s);
    });
    sec.appendChild(bar);
    const grid = document.createElement('div'); grid.className = 'vx-blockgrid';
    for (const b of this.engine.blocks()) {
      const cell = document.createElement('button'); cell.className = 'vx-block' + (hot.includes(b.id) ? ' used' : '');
      const c = document.createElement('canvas'); c.width = c.height = 16; this.engine.drawBlock(c, b.id); cell.appendChild(c);
      const t = document.createElement('span'); t.textContent = b.name(lang); cell.appendChild(t);
      cell.addEventListener('click', () => this.inventory.setHotbarSlot(this.engine.getHotSel(), b.id)); grid.appendChild(cell);
    }
    sec.appendChild(grid);
    const reset = document.createElement('button'); reset.className = 'vx-btn ghost'; reset.textContent = I.resetHotbar; reset.addEventListener('click', () => this.inventory.resetHotbar()); sec.appendChild(reset);
  }

  /* ---- wardrobe ---- */
  #wardrobe(sec, I, lang) {
    const ap = this.save.data.appearance, wrap = document.createElement('div'); wrap.className = 'vx-ward';
    const prev = document.createElement('div'); prev.className = 'vx-prev';
    prev.innerHTML = `<canvas width="96" height="96"></canvas><div class="vx-body"><i></i><b></b><s></s></div><small></small>`;
    drawFace(prev.querySelector('canvas'), ap);
    prev.querySelector('.vx-body i').style.background = hex(ap.shirt); prev.querySelector('.vx-body s').style.background = '#3a4a6a';
    prev.querySelector('b').style.background = hex(ap.skin);
    prev.querySelector('small').textContent = I.wardHint;
    wrap.appendChild(prev);
    const opts = document.createElement('div'); opts.className = 'vx-wopts';
    for (const slot of ['shirt', 'skin', 'hair', 'style', 'acc']) {
      const row = document.createElement('div'); row.className = 'vx-wrow'; row.innerHTML = `<h4>${I['slot_' + slot]}</h4><div></div>`;
      for (const it of WARDROBE[slot]) {
        const owned = this.inventory.isOwned(slot, it.id), eq = this.inventory.isEquipped(slot, it.id);
        const b = document.createElement('button'); b.className = 'vx-sw' + (eq ? ' on' : '') + (owned ? '' : ' locked');
        if (slot === 'style') b.textContent = (it.id === 'm' ? '👦 ' : '👧 ') + tr(it.name, lang); else if (slot === 'acc') b.textContent = it.icon + ' ' + tr(it.name, lang); else b.style.background = hex(it.hex);
        if (slot !== 'style' && slot !== 'acc') b.title = it.name ? tr(it.name, lang) : '';
        if (!owned) { const pr = document.createElement('u'); pr.textContent = `🪙${it.cost}`; b.appendChild(pr); }
        b.addEventListener('click', () => {
          if (!owned) { const r = this.inventory.buy(slot, it.id); if (r === 'poor') { this.#flash(I.poor); return; } if (r !== 'ok') return; }
          this.inventory.equip(slot, it.id);
        });
        row.lastChild.appendChild(b);
      }
      opts.appendChild(row);
    }
    wrap.appendChild(opts); sec.appendChild(wrap);
  }
  #flash(msg) { const n = document.createElement('div'); n.className = 'vx-flash'; n.textContent = msg; this.el.querySelector('.vx-sheet').appendChild(n); setTimeout(() => n.remove(), 1800); }

  /* ---- visual style ---- */
  #style(sec, I, lang) {
    const hint = document.createElement('p'); hint.className = 'vx-dim'; hint.textContent = I.styleHint; sec.appendChild(hint);
    const grid = document.createElement('div'), cur = this.save.data.theme; grid.className = 'vx-themes';
    for (const th of THEMES) {
      const b = document.createElement('button'); b.className = 'vx-theme' + (th.id === cur ? ' on' : ''); b.dataset.theme = th.id;
      b.innerHTML = `<i></i><b></b><span></span>${th.id === cur ? '<u></u>' : ''}`;
      b.querySelector('i').textContent = th.icon; b.querySelector('b').textContent = tr(th.name, lang); b.querySelector('span').textContent = tr(th.desc, lang);
      if (th.id === cur) b.querySelector('u').textContent = I.styleActive;
      b.addEventListener('click', () => this.engine.setTheme(th.id)); grid.appendChild(b);
    }
    sec.appendChild(grid);
  }

  /* ---- profile ---- */
  #profile(sec, I, L, lang) {
    const d = this.save.data, li = levelFromXp(d.xp), q = this.quests.progressSummary(), ac = this.academy.overall();
    const rows = [
      [L.level, `${li.level} · ${tr(titleForLevel(li.level), lang)}`], [L.xp, d.xp], [L.coins, '🪙 ' + d.coins],
      [I.stat_quests, `${q.done} / ${q.total}`], [I.stat_labs, `${ac.done} / ${ac.total}`], [I.stat_correct, `${ac.correct} / ${ac.questions}`],
      [I.stat_ach, `${Object.keys(d.achievements).length} / ${this.achievements.defs.length}`],
      [I.stat_places, Object.keys(d.seen['location:enter'] || {}).length], [I.stat_npcs, Object.keys(d.seen['npc:talk'] || {}).length],
    ];
    const grid = document.createElement('div'); grid.className = 'vx-stats';
    for (const [k, v] of rows) { const c = document.createElement('div'); c.className = 'vx-stat'; c.innerHTML = '<small></small><b></b>'; c.querySelector('small').textContent = k; c.querySelector('b').textContent = v; grid.appendChild(c); }
    sec.appendChild(grid);
  }
}
