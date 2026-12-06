/**
 * Visual themes. Every theme is just a small set of numbers fed to one shared shader pass (saturation, contrast, tint, posterise),
 * plus a few switches (flat atlas, character head size, neon holograms, fairy-light particles). No geometry is duplicated.
 * `adaptive` is the default: Premium Voxel RPG everywhere, with the zone styles of docs/ART_DIRECTION.md blended in as you walk.
 */
const T = (zh, en, ms) => ({ zh, en, ms });

const base = { sat: 1.05, contrast: 1.04, tint: [1, 1, 1], tintAmt: 0, poster: 0, flat: false, head: 1, skin: [1, 1, 1], skyAmt: 0, glow: 0, spores: 0 };
export const STYLE_PARAMS = {
  voxel:     { ...base },
  lowpoly:   { ...base, sat: 1.18, contrast: 1.0, tint: [0.98, 1.02, 1.08], tintAmt: 0.1, flat: true },
  cartoon:   { ...base, sat: 1.38, contrast: 1.1, poster: 5, head: 1.3 },
  cyberpunk: { ...base, sat: 0.9, contrast: 1.22, tint: [0.42, 0.88, 1.35], tintAmt: 0.66, skin: [0.8, 1.0, 1.2], skyAmt: 0.65, glow: 1 },
  fantasy:   { ...base, sat: 1.3, contrast: 1.03, tint: [1.12, 0.98, 1.25], tintAmt: 0.4, skyAmt: 0.35, spores: 1 },
  realism:   { ...base, sat: 0.96, contrast: 1.12, tint: [0.96, 1.0, 1.07], tintAmt: 0.12 },   // zone overlay only
};
export const SKY_TINT = { cyberpunk: [0.35, 0.55, 1.1], fantasy: [1.1, 0.95, 1.2] };

export const THEMES = [
  { id: 'adaptive',  icon: '🎛️', params: 'voxel',     name: T('自适应（推荐）', 'Adaptive (recommended)', 'Adaptif (disyorkan)'),
    desc: T('主画风是精致体素，走进实验室变赛博朋克，走进花园变奇幻，进大楼变写实。', 'Premium Voxel everywhere; labs turn cyberpunk, gardens turn fantasy, buildings turn realistic.', 'Voxel premium di mana-mana; makmal jadi cyberpunk, taman jadi fantasi, bangunan jadi realistik.') },
  { id: 'voxel',     icon: '🧱', params: 'voxel',     name: T('精致体素', 'Premium Voxel', 'Voxel Premium'),
    desc: T('经典主画风，适合整个校园。', 'The classic main style for the whole campus.', 'Gaya utama klasik untuk seluruh kampus.') },
  { id: 'lowpoly',   icon: '🏢', params: 'lowpoly',   name: T('现代低多边形', 'Modern Low Poly', 'Low Poly Moden'),
    desc: T('去掉贴图噪点，纯色大色块，简洁现代。', 'Texture noise removed: clean flat colours, simple and modern.', 'Hingar tekstur dibuang: warna rata yang bersih dan moden.') },
  { id: 'cartoon',   icon: '🎨', params: 'cartoon',   name: T('卡通 3D', 'Cartoon 3D', 'Kartun 3D'),
    desc: T('更鲜艳的色阶、更大的脑袋，角色超可爱。', 'Punchy colour bands and bigger heads — very friendly characters.', 'Jalur warna terang dan kepala lebih besar — watak yang mesra.') },
  { id: 'cyberpunk', icon: '🌌', params: 'cyberpunk', name: T('赛博朋克', 'Cyberpunk', 'Cyberpunk'),
    desc: T('青蓝霓虹、全息屏幕，未来感实验室。', 'Cyan neon, holographic screens, a futuristic lab mood.', 'Neon sian, skrin holografik, suasana makmal futuristik.') },
  { id: 'fantasy',   icon: '🌳', params: 'fantasy',   name: T('奇幻冒险', 'Fantasy Adventure', 'Pengembaraan Fantasi'),
    desc: T('梦幻色调和漂浮的萤火光点，适合花园探索。', 'Dreamy colours and floating fairy lights for garden exploring.', 'Warna impian dan cahaya pari-pari terapung untuk meneroka taman.') },
];
export const THEME_IDS = THEMES.map(t => t.id);
export const themeById = id => THEMES.find(t => t.id === id) ?? THEMES[0];

/** Which style a place gets in Adaptive mode, from the LOCATIONS tags (priority: tech > green > building). */
export function zoneStyleFor(zone) {
  if (!zone) return null;
  const tags = zone.tags || [];
  if (tags.includes('tech')) return 'cyberpunk';
  if (tags.includes('green')) return 'fantasy';
  if (tags.includes('building')) return 'realism';
  return null;
}
