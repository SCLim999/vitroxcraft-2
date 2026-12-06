import test from 'node:test';
import assert from 'node:assert/strict';
import { isNum, cleanName, validPos, validSet, cleanCM } from '../../src/net/NetValidation.js';
import { NPCS } from '../../src/config/NpcConfig.js';

test('isNum rejects NaN, Infinity and strings', () => { assert.ok(isNum(1.5)); for (const v of [NaN, Infinity, '1', null, undefined]) assert.ok(!isNum(v)); });
test('cleanName strips control chars, trims, caps at 12, falls back', () => {
  assert.equal(cleanName('  Ann\u0000\n  ', 'P'), 'Ann');
  assert.equal(cleanName('x'.repeat(40), 'P').length, 12);
  assert.equal(cleanName(42, 'P'), 'P'); assert.equal(cleanName('   ', 'P'), 'P');
});
test('validPos / validSet / cleanCM', () => {
  assert.ok(validPos({ x: 1, y: 2, z: 3, yaw: 0 })); assert.ok(!validPos({ x: 1, y: 2, z: 3 })); assert.ok(!validPos(null));
  assert.ok(validSet({ x: 1, y: 2, z: 3, b: 4 })); assert.ok(!validSet({ x: 1.5, y: 2, z: 3, b: 4 }));
  assert.deepEqual(cleanCM({ score: 'x', doneCount: 3 }), { score: 0, doneCount: 3 }); assert.deepEqual(cleanCM(null), { score: 0, doneCount: 0 });
});
test('every NPC has a name, position and three-language dialogue', () => {
  assert.ok(NPCS.length >= 20);
  for (const n of NPCS) { assert.ok(n.name && Number.isFinite(n.x) && Number.isFinite(n.z)); for (const l of ['zh', 'en', 'ms']) assert.ok(n.dialog[l], n.name + ' ' + l); }
});
