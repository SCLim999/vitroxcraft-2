import { THEME_IDS } from '../config/ThemeConfig.js';
import { STORAGE } from '../config/GameConfig.js';

/** localStorage with guards (private mode / blocked storage must never crash the game) and an in-memory fallback. */
export function safeStorage() {
  const mem = new Map();
  let ls = null;
  try { ls = globalThis.localStorage; ls?.getItem('vitroxcraft_probe'); } catch (e) { ls = null; }
  return {
    getItem: k => { try { return ls ? ls.getItem(k) : (mem.get(k) ?? null); } catch (e) { return mem.get(k) ?? null; } },
    setItem: (k, v) => { try { ls ? ls.setItem(k, v) : mem.set(k, v); } catch (e) { mem.set(k, v); } },
    removeItem: k => { try { ls ? ls.removeItem(k) : mem.delete(k); } catch (e) { mem.delete(k); } },
  };
}

export const SCHEMA_VERSION = 1;

export function defaultProfile() {
  return {
    v: SCHEMA_VERSION,
    created: Date.now(),
    name: '',
    xp: 0,
    coins: 0,
    completed: {},           // activityId -> timestamp (idempotency ledger for rewards)
    seen: {},                // eventName -> { key: payloadSubset }  (lets quests count things done before they were accepted)
    quests: {},              // questId -> { status, accepted, done, progress:{objId:{n,keys:[]}} }
    tracked: null,
    achievements: {},        // id -> timestamp
    learning: {},            // labId -> { answered:{qid:{ok,tries}}, completed:ts|null }
    daily: { date: '', ids: [] },
    appearance: { shirt: 0x0074ba, skin: 0xf0c8a0, hair: 0x4a3220, style: 'm', acc: 'none' },
    hotbar: null,
    theme: 'adaptive',
    inventory: { owned: {} },     // cosmetics bought with coins: 'slot:id' -> timestamp
    stats: { playSeconds: 0 },
    legacyPending: null,     // read-once data from pre-progression saves
  };
}

/** Versioned profile persisted under one key. Systems mutate `data` and call `touch()`. */
export class SaveSystem {
  constructor(storage = safeStorage(), key = STORAGE.profile) {
    this.storage = storage;
    this.key = key;
    this.data = this.#load();
    this._timer = null;
  }

  #load() {
    let raw = null;
    try { raw = JSON.parse(this.storage.getItem(this.key) || 'null'); } catch (e) { raw = null; }
    if (raw && typeof raw === 'object' && raw.v === SCHEMA_VERSION) {
      return { ...defaultProfile(), ...raw, theme: THEME_IDS.includes(raw.theme) ? raw.theme : 'adaptive', daily: { ...defaultProfile().daily, ...(raw.daily || {}) },
               appearance: { ...defaultProfile().appearance, ...(raw.appearance || {}) },
               inventory: { ...defaultProfile().inventory, ...(raw.inventory || {}) },
               stats: { ...defaultProfile().stats, ...(raw.stats || {}) } };
    }
    const fresh = defaultProfile();
    fresh.legacyPending = this.#readLegacy();
    return fresh;
  }

  /** Pull progress out of the pre-progression keys so nothing a player already earned is lost. Never deletes them. */
  #readLegacy() {
    const L = STORAGE.legacy, out = { visited: [], dmDone: [], gmMet: false, egg: false, name: '' };
    try { const v = JSON.parse(this.storage.getItem(L.visited) || '[]'); if (Array.isArray(v)) out.visited = v.filter(Number.isInteger); } catch (e) {}
    try { const v = JSON.parse(this.storage.getItem(L.codingmine) || '{}'); if (Array.isArray(v?.done)) out.dmDone = v.done.map(String); } catch (e) {}
    out.gmMet = this.storage.getItem(L.gmMet) === '1';
    out.egg = this.storage.getItem(L.egg) === '1';
    out.name = this.storage.getItem(L.name) || '';
    const any = out.visited.length || out.dmDone.length || out.gmMet || out.egg;
    return any ? out : null;
  }

  /** Mark dirty; writes are coalesced. */
  touch() {
    if (this._timer) return;
    this._timer = setTimeout(() => { this._timer = null; this.flush(); }, 250);
  }
  flush() {
    if (this._timer) { clearTimeout(this._timer); this._timer = null; }
    try { this.storage.setItem(this.key, JSON.stringify(this.data)); } catch (e) { /* storage full: keep playing */ }
  }
  /** Wipe progression only (never block edits or settings). Used by tests and the "reset progress" button. */
  reset() { this.data = defaultProfile(); this.flush(); }
}
