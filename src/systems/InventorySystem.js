import { WARDROBE, SLOT_OF, itemKey, findItem, itemByValue, valueOf } from '../config/AppearanceConfig.js';

/** Cosmetics the player owns / wears, and which blocks sit on the hotbar. Coins are spent through ProgressionSystem. */
export class InventorySystem {
  constructor(save, bus, progression, defaultHotbar = []) {
    Object.assign(this, { save, bus, progression, defaultHotbar });
    save.data.inventory ??= { owned: {} };
  }
  get appearance() { return this.save.data.appearance; }
  get owned() { return this.save.data.inventory.owned; }

  isOwned(slot, id) { const it = findItem(slot, id); return !!it && (it.cost === 0 || !!this.owned[itemKey(slot, id)]); }
  isEquipped(slot, id) { const it = findItem(slot, id); return !!it && this.appearance[SLOT_OF[slot]] === valueOf(it); }

  /** @returns {'ok'|'owned'|'poor'|'unknown'} */
  buy(slot, id) {
    const it = findItem(slot, id); if (!it) return 'unknown';
    if (this.isOwned(slot, id)) return 'owned';
    if (!this.progression.spend(it.cost)) return 'poor';
    this.owned[itemKey(slot, id)] = Date.now(); this.save.touch();
    this.bus.emit('inventory:bought', { slot, id, cost: it.cost });
    return 'ok';
  }
  equip(slot, id) {
    const it = findItem(slot, id); if (!it || !this.isOwned(slot, id)) return false;
    this.appearance[SLOT_OF[slot]] = valueOf(it); this.save.touch();
    this.bus.emit('appearance:change', { ...this.appearance });
    return true;
  }
  /** Repair a saved appearance that refers to something that is not owned (e.g. hand-edited storage). */
  sanitize() {
    for (const slot of Object.keys(WARDROBE)) {
      const it = itemByValue(slot, this.appearance[slot]);
      if (!it || !this.isOwned(slot, it.id)) this.appearance[slot] = valueOf(WARDROBE[slot][0]);
    }
  }

  hotbar() {
    const h = this.save.data.hotbar;
    return Array.isArray(h) && h.length === this.defaultHotbar.length ? h : [...this.defaultHotbar];
  }
  setHotbarSlot(slot, blockId) {
    const h = this.hotbar(); if (slot < 0 || slot >= h.length) return false;
    h[slot] = blockId; this.save.data.hotbar = h; this.save.touch();
    this.bus.emit('hotbar:change', { hotbar: h }); return true;
  }
  resetHotbar() { this.save.data.hotbar = null; this.save.touch(); this.bus.emit('hotbar:change', { hotbar: this.hotbar() }); }
}
