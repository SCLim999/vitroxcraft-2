import test from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../../src/core/EventBus.js';
import { SaveSystem } from '../../src/systems/SaveSystem.js';
import { ProgressionSystem } from '../../src/systems/ProgressionSystem.js';
import { InventorySystem } from '../../src/systems/InventorySystem.js';
import { WARDROBE, sanitizeLook, itemByValue } from '../../src/config/AppearanceConfig.js';

const mem = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) }; };
const rig = () => { const bus = new EventBus(), save = new SaveSystem(mem()), prog = new ProgressionSystem(save, bus); return { bus, save, prog, inv: new InventorySystem(save, bus, prog, [1, 2, 3, 4, 5, 6, 7, 8, 9]) }; };

test('wardrobe data: ids unique, first item of every slot is free, hex values valid', () => {
  for (const [slot, list] of Object.entries(WARDROBE)) {
    assert.equal(new Set(list.map(i => i.id)).size, list.length); assert.equal(list[0].cost, 0, slot);
    for (const it of list) { assert.ok(it.cost >= 0); if (slot !== 'style' && slot !== 'acc') assert.ok(Number.isInteger(it.hex) && it.hex <= 0xffffff); }
  }
});
test('free items are owned from the start, paid ones are not', () => {
  const { inv } = rig();
  assert.ok(inv.isOwned('shirt', 'blue')); assert.ok(!inv.isOwned('shirt', 'gold'));
  assert.equal(inv.equip('shirt', 'gold'), false);
});
test('buying spends coins once, then the item can be equipped', () => {
  const { inv, prog, bus } = rig(); const seen = []; bus.on('appearance:change', a => seen.push(a));
  assert.equal(inv.buy('shirt', 'red'), 'poor');
  prog.award('x', { coins: 100 });
  assert.equal(inv.buy('shirt', 'red'), 'ok'); assert.equal(prog.coins, 60);
  assert.equal(inv.buy('shirt', 'red'), 'owned'); assert.equal(prog.coins, 60);
  assert.equal(inv.equip('shirt', 'red'), true); assert.equal(inv.appearance.shirt, 0xe5484d);
  assert.equal(seen.length, 1); assert.equal(inv.isEquipped('shirt', 'red'), true);
  assert.equal(inv.buy('nope', 'x'), 'unknown');
});
test('purchases persist', () => {
  const st = mem(); const a = new SaveSystem(st); const bus = new EventBus(); const p = new ProgressionSystem(a, bus);
  const inv = new InventorySystem(a, bus, p); p.award('c', { coins: 50 }); inv.buy('hair', 'blonde'); inv.equip('hair', 'blonde'); a.flush();
  const b = new SaveSystem(st), inv2 = new InventorySystem(b, new EventBus(), new ProgressionSystem(b, new EventBus()));
  assert.ok(inv2.isOwned('hair', 'blonde')); assert.equal(inv2.appearance.hair, 0xd4aa3c);
});
test('sanitize repairs an appearance that was not paid for', () => {
  const { inv, save } = rig(); save.data.appearance.shirt = 0xffc83d; save.data.appearance.hair = 0x123456;
  inv.sanitize(); assert.equal(inv.appearance.shirt, 0x0074ba); assert.equal(itemByValue('hair', inv.appearance.hair).id, 'brown');
});
test('hotbar: default, assignment, persistence, bounds', () => {
  const { inv, save } = rig();
  assert.deepEqual(inv.hotbar(), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.equal(inv.setHotbarSlot(2, 20), true); assert.equal(inv.hotbar()[2], 20);
  assert.equal(inv.setHotbarSlot(9, 1), false); assert.equal(inv.setHotbarSlot(-1, 1), false);
  save.data.hotbar = [1, 2]; assert.equal(inv.hotbar().length, 9, 'wrong-length saved hotbar is ignored');
  inv.resetHotbar(); assert.deepEqual(inv.hotbar(), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
});
test('sanitizeLook rejects hostile network data', () => {
  const fb = { shirt: 1, skin: 2, hair: 3, style: 'm', acc: 'none' };
  assert.deepEqual(sanitizeLook(null, fb), fb);
  assert.deepEqual(sanitizeLook({ shirt: '<script>', skin: -5, hair: 1e12, style: { x: 1 } }, fb), fb);
  assert.deepEqual(sanitizeLook({ shirt: 0xff0000, skin: 0x00ff00, hair: 0x0000ff, style: 'f', acc: 'cap' }, fb), { shirt: 0xff0000, skin: 0x00ff00, hair: 0x0000ff, style: 'f', acc: 'cap' });
});
