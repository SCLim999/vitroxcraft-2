import { bus } from './EventBus.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { ProgressionSystem } from '../systems/ProgressionSystem.js';
import { QuestSystem } from '../systems/QuestSystem.js';
import { AchievementSystem } from '../systems/AchievementSystem.js';
import { LocationSystem } from '../systems/LocationSystem.js';
import { QUESTS, ACHIEVEMENTS, LOCATIONS, NPC_TAGS } from '../config/QuestConfig.js';
import { PlayerProfile } from '../ui/PlayerProfile.js';
import { QuestUI } from '../ui/QuestUI.js';
import { LearningAcademy } from '../learning/LearningAcademy.js';
import { LearningUI } from '../ui/LearningUI.js';
import { LABS } from '../config/LearningConfig.js';
import { InventorySystem } from '../systems/InventorySystem.js';
import { InventoryUI } from '../ui/InventoryUI.js';

/** Convert pre-progression saves into activities (silently), so nobody loses what they already did. Runs once. */
function migrateLegacy(save, prog) {
  const lp = save.data.legacyPending;
  if (!lp) return;
  for (const i of lp.visited) prog.reportActivity('info:read', i, { label: 'legacy' }, { silent: true });
  for (const id of lp.dmDone) prog.reportActivity('dm:correct', id, { label: 'legacy' }, { silent: true });
  if (lp.gmMet) prog.reportActivity('npc:talk', 'Game Master', { tags: [] }, { silent: true });
  if (lp.egg) { prog.reportActivity('secret:found', 'egg', {}, { silent: true }); prog.reportActivity('npc:talk', '???', { tags: [] }, { silent: true }); }
  if (lp.name && !save.data.name) save.data.name = lp.name;
  save.data.legacyPending = null;
  save.flush();
}

/**
 * Wires the systems and UI together and returns the small API the engine uses:
 *   svc.report(type, key, payload)   — "the player did X"  (XP, history, quest progress, events: all in one call)
 *   svc.offerFor(npcName)            — a quest that NPC can hand out right now
 *   svc.tickLocation(x,y,z)          — call a few times a second
 *   svc.refreshLang()  svc.closeTopPanel()  svc.toggleJournal()
 * `engine` = { getLang, getName, onPanelOpen, onPanelClose, onLocation } supplied by index.html.
 */
export function createServices(engine) {
  const save = new SaveSystem();
  const progression = new ProgressionSystem(save, bus);
  migrateLegacy(save, progression);
  const quests = new QuestSystem({ save, bus, progression, defs: QUESTS });
  const achievements = new AchievementSystem(save, bus, progression, ACHIEVEMENTS);
  quests.init(); achievements.init();                       // retroactive progress is applied here, before any UI exists (no notification spam)

  const getLang = engine.getLang;
  const profile = new PlayerProfile({ save, progression, bus, getLang, getName: () => engine.getName() || save.data.name }).mount();
  const questUI = new QuestUI({ quests, achievements, save, bus, getLang, engine }).mount();
  questUI.bindNotifications(profile);
  const academy = new LearningAcademy({ save, bus, progression });
  const learningUI = new LearningUI({ academy, bus, getLang, engine, labs: LABS }).mount();

  const inventory = new InventorySystem(save, bus, progression, engine.defaultHotbar || []);
  inventory.sanitize();
  const inventoryUI = new InventoryUI({ inventory, progression, quests, academy, achievements, save, bus, getLang, engine }).mount();

  const report = (type, key, payload = {}) => {
    if (type === 'npc:talk') payload = { tags: NPC_TAGS[key] || [], ...payload };
    return progression.reportActivity(type, key, payload);
  };
  const locations = new LocationSystem(LOCATIONS, report);
  let lastZone = null;

  addEventListener('beforeunload', () => save.flush());
  document.addEventListener('visibilitychange', () => { if (document.hidden) save.flush(); });

  return {
    bus, save, progression, quests, achievements, profile, questUI, locations, academy, learningUI, inventory, inventoryUI,
    report,
    offerFor: npcName => quests.availableFrom(npcName)[0] ?? null,
    tickLocation(x, y, z) {
      const zone = locations.update(x, y, z);
      if (zone !== lastZone) { lastZone = zone; engine.onLocation?.(zone); }
    },
    refreshLang() { profile.refresh(); questUI.renderTracker(); if (questUI.open) questUI.renderJournal(); if (learningUI.open) learningUI.render(); if (inventoryUI.open) inventoryUI.render(); },
    toggleInventory(v, tab) { if (questUI.open) questUI.toggle(false); inventoryUI.toggle(v, tab); },
    openLab(id) { if (questUI.open) questUI.toggle(false); learningUI.show(id); },
    toggleJournal(v) { questUI.toggle(v); },
    isPanelOpen: () => questUI.open || learningUI.open || inventoryUI.open,
    /** Close whichever new panel is open. `code` = the key pressed (Enter never closes the academy). */
    closeTopPanel(code) {
      if (learningUI.open) { if (code !== 'Enter') learningUI.close(); return true; }
      if (inventoryUI.open) { inventoryUI.toggle(false); return true; }
      if (questUI.open) { questUI.toggle(false); return true; }
      return false;
    },
  };
}
