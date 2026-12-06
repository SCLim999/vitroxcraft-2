import programming from './learning/programming.js';
import database from './learning/database.js';
import networking from './learning/networking.js';
import ai from './learning/ai.js';
import cyber from './learning/cyber.js';

/** Computing Learning Academy content. Add a lab by creating a file in ./learning/ and listing it here. */
export const LABS = [programming, database, networking, ai, cyber];

/** Pass mark for a module (share of questions answered correctly on the first try). */
export const PASS_MARK = 0.6;

export const QUESTION_TYPES = {
  mcq:      { icon: '❓', label: { zh: '概念题', en: 'Concept', ms: 'Konsep' } },
  read:     { icon: '📖', label: { zh: '读代码', en: 'Read the code', ms: 'Baca kod' } },
  predict:  { icon: '🔮', label: { zh: '预测输出', en: 'Predict the output', ms: 'Ramal output' } },
  debug:    { icon: '🐞', label: { zh: '找 Bug', en: 'Find the bug', ms: 'Cari pepijat' } },
  scenario: { icon: '🧩', label: { zh: '情景题', en: 'Scenario', ms: 'Senario' } },
};

/**
 * Where each lab's terminal stands: computer room 2 (4th floor of the VITROX building), the row at z = 13,
 * facing north (-1). Same desk grid as the other computers (x = 41, 43, 46, 49, 52).
 */
export const LAB_STATIONS = [
  { id: 'programming', x: 41, z: 13, floorY: 16, facing: -1 },
  { id: 'database',    x: 43, z: 13, floorY: 16, facing: -1 },
  { id: 'networking',  x: 46, z: 13, floorY: 16, facing: -1 },
  { id: 'ai',          x: 49, z: 13, floorY: 16, facing: -1 },
  { id: 'cyber',       x: 52, z: 13, floorY: 16, facing: -1 },
];

export const labById = id => LABS.find(l => l.id === id);
export const moduleCount = lab => lab.modules.length;
