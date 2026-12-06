import { levelFromXp, titleForLevel, tr } from '../systems/ProgressionSystem.js';
import { uiObj } from './strings.js';

const hex = n => '#' + (n >>> 0).toString(16).padStart(6, '0');

/** Draw the player's blocky face (matches the in-world avatar colours). */
export function drawFace(canvas, ap) {
  const g = canvas.getContext('2d'), W = canvas.width, u = W / 8;
  g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, W);
  g.fillStyle = hex(ap.skin); g.fillRect(0, 0, W, W);
  g.fillStyle = hex(ap.hair);
  g.fillRect(0, 0, W, u * 2);                                   // fringe
  if (ap.style === 'f') { g.fillRect(0, 0, u, W); g.fillRect(W - u, 0, u, W); }
  else { g.fillRect(0, u * 2, u, u); g.fillRect(W - u, u * 2, u, u); }
  g.fillStyle = '#2b2118'; g.fillRect(u * 2, u * 3.4, u, u * 1.2); g.fillRect(u * 5, u * 3.4, u, u * 1.2);   // eyes
  g.fillStyle = '#b5654a'; g.fillRect(u * 3, u * 5.6, u * 2, u * 0.6);                                       // smile
}

/**
 * HUD: player card (face, name, level, XP bar, coins) + notification stack (XP, quests, achievements, level-ups).
 * Pure presentation over the systems' events.
 */
export class PlayerProfile {
  constructor({ save, progression, bus, getLang, getName }) {
    Object.assign(this, { save, progression, bus, getLang, getName });
    this._xpAcc = 0; this._coinAcc = 0; this._xpTimer = null;
  }

  mount() {
    this.card = document.createElement('div');
    this.card.id = 'vx-profile'; this.card.className = 'vx-card';
    this.card.innerHTML = `
      <canvas class="vx-face" width="48" height="48"></canvas>
      <div class="vx-pbody">
        <div class="vx-pname"></div>
        <div class="vx-plevel"><span class="vx-lv"></span><span class="vx-title"></span></div>
        <div class="vx-bar"><i></i><b></b></div>
        <div class="vx-pcoins"></div>
      </div>
      <div class="vx-xpfloat"></div>`;
    document.body.appendChild(this.card);
    this.stack = document.createElement('div'); this.stack.id = 'vx-notify'; document.body.appendChild(this.stack);
    this.banner = document.createElement('div'); this.banner.id = 'vx-banner'; document.body.appendChild(this.banner);

    this.bus.on('xp:gain', p => this.#onGain(p));
    this.bus.on('level:up', p => this.#levelUp(p));
    this.bus.on('level:set', () => this.refresh());
    this.refresh();
    return this;
  }

  refresh() {
    const L = uiObj(this.getLang()), d = this.save.data, li = levelFromXp(d.xp);
    this.card.querySelector('.vx-pname').textContent = this.getName() || L.you;
    this.card.querySelector('.vx-lv').textContent = `${L.level} ${li.level}`;
    this.card.querySelector('.vx-title').textContent = tr(titleForLevel(li.level), this.getLang());
    const pct = li.atMax ? 100 : Math.round(li.into / li.needed * 100);
    this.card.querySelector('.vx-bar i').style.width = pct + '%';
    this.card.querySelector('.vx-bar b').textContent = li.atMax ? 'MAX' : `${li.into} / ${li.needed} ${L.xp}`;
    this.card.querySelector('.vx-pcoins').textContent = `🪙 ${d.coins}`;
    drawFace(this.card.querySelector('.vx-face'), d.appearance);
  }

  /** Show a notification card. kind: xp | quest | done | ach | info */
  notify({ icon = '✨', title, text = '', kind = 'info', ms = 4200 }) {
    const el = document.createElement('div');
    el.className = `vx-note vx-${kind}`;
    el.innerHTML = `<span class="vx-ni"></span><div><b></b><small></small></div>`;
    el.querySelector('.vx-ni').textContent = icon;
    el.querySelector('b').textContent = title;
    el.querySelector('small').textContent = text;
    this.stack.appendChild(el);
    while (this.stack.children.length > 4) this.stack.firstChild.remove();
    requestAnimationFrame(() => el.classList.add('in'));
    setTimeout(() => { el.classList.remove('in'); setTimeout(() => el.remove(), 350); }, ms);
  }

  #onGain(p) {
    this.refresh();
    if (p.silent && p.source !== 'quest') return;
    if (p.xp <= 0 && p.coins <= 0) return;
    this._xpAcc += Math.max(0, p.xp); this._coinAcc += Math.max(0, p.coins);
    clearTimeout(this._xpTimer);
    this._xpTimer = setTimeout(() => {                         // merge a burst of rewards into one float
      const f = this.card.querySelector('.vx-xpfloat');
      f.textContent = `+${this._xpAcc} ${uiObj(this.getLang()).xpGain}` + (this._coinAcc ? `  +${this._coinAcc} 🪙` : '');
      f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
      this._xpAcc = 0; this._coinAcc = 0;
    }, 250);
  }

  #levelUp({ level, title }) {
    const L = uiObj(this.getLang());
    this.banner.innerHTML = `<div class="vx-bn"><small>${L.levelUp}</small><b>${L.level} ${level}</b><span>${L.newTitle}: ${tr(title, this.getLang())}</span></div>`;
    this.banner.classList.remove('go'); void this.banner.offsetWidth; this.banner.classList.add('go');
  }
}
