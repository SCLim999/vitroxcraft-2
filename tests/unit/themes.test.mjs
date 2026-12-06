import test from 'node:test';
import assert from 'node:assert/strict';
import { THEMES, THEME_IDS, STYLE_PARAMS, themeById, zoneStyleFor } from '../../src/config/ThemeConfig.js';
import { LOCATIONS } from '../../src/config/QuestConfig.js';

test('every theme has a name and description in three languages and valid params', () => {
  for (const t of THEMES) {
    for (const l of ['zh', 'en', 'ms']) { assert.ok(t.name[l], t.id + ' name ' + l); assert.ok(t.desc[l], t.id + ' desc ' + l); }
    const p = STYLE_PARAMS[t.params]; assert.ok(p, t.id);
    assert.ok(p.sat > 0 && p.contrast > 0 && p.tint.length === 3 && p.tintAmt >= 0 && p.tintAmt <= 1 && p.head >= 1 && p.head <= 1.5);
  }
  assert.equal(THEME_IDS[0], 'adaptive');
});
test('unknown theme falls back to adaptive', () => { assert.equal(themeById('nope').id, 'adaptive'); });
test('zone styles: labs cyberpunk, gardens fantasy, buildings realism, plain outdoors none', () => {
  const by = id => LOCATIONS.find(l => l.id === id);
  assert.equal(zoneStyleFor(by('loc_academy')), 'cyberpunk'); assert.equal(zoneStyleFor(by('loc_datamine')), 'cyberpunk');
  assert.equal(zoneStyleFor(by('loc_sakura')), 'fantasy'); assert.equal(zoneStyleFor(by('loc_fishpond')), 'fantasy');
  assert.equal(zoneStyleFor(by('loc_atrium')), 'realism'); assert.equal(zoneStyleFor(by('loc_court')), null);
  assert.equal(zoneStyleFor(null), null);
});
