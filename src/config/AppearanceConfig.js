/** Character wardrobe. `cost` is in coins; cost 0 = free from the start. Colours are 0xRRGGBB. */
const T = (zh, en, ms) => ({ zh, en, ms });

export const WARDROBE = {
  shirt: [
    { id: 'blue',   hex: 0x0074ba, cost: 0,  name: T('ViTrox 蓝', 'ViTrox Blue', 'Biru ViTrox') },
    { id: 'white',  hex: 0xe8eef5, cost: 0,  name: T('云白', 'Cloud White', 'Putih Awan') },
    { id: 'green',  hex: 0x3fae5a, cost: 0,  name: T('草绿', 'Grass Green', 'Hijau Rumput') },
    { id: 'red',    hex: 0xe5484d, cost: 40, name: T('活力红', 'Vivid Red', 'Merah Cerah') },
    { id: 'purple', hex: 0x8e5bd9, cost: 60, name: T('紫罗兰', 'Violet', 'Ungu') },
    { id: 'cyan',   hex: 0x22b8cf, cost: 60, name: T('青色', 'Cyan', 'Sian') },
    { id: 'gold',   hex: 0xffc83d, cost: 90, name: T('黄金', 'Gold', 'Emas') },
    { id: 'black',  hex: 0x2b2f36, cost: 90, name: T('墨黑', 'Ink Black', 'Hitam Dakwat') },
  ],
  skin: [
    { id: 's1', hex: 0xf8d9b8, cost: 0 }, { id: 's2', hex: 0xf0c8a0, cost: 0 }, { id: 's3', hex: 0xd9a577, cost: 0 },
    { id: 's4', hex: 0xb27a4f, cost: 0 }, { id: 's5', hex: 0x7d5233, cost: 0 },
  ],
  hair: [
    { id: 'brown',  hex: 0x4a3220, cost: 0,  name: T('棕色', 'Brown', 'Perang') },
    { id: 'black',  hex: 0x15120f, cost: 0,  name: T('黑色', 'Black', 'Hitam') },
    { id: 'chest',  hex: 0x7a4a2a, cost: 0,  name: T('栗色', 'Chestnut', 'Berangan') },
    { id: 'blonde', hex: 0xd4aa3c, cost: 30, name: T('金色', 'Blonde', 'Perang Keemasan') },
    { id: 'red',    hex: 0xa63d2f, cost: 30, name: T('红色', 'Ginger', 'Merah') },
    { id: 'blue',   hex: 0x4c7be6, cost: 60, name: T('蓝色', 'Blue', 'Biru') },
  ],
  style: [
    { id: 'm', cost: 0, name: T('短发', 'Short hair', 'Rambut pendek') },
    { id: 'f', cost: 0, name: T('长发', 'Long hair', 'Rambut panjang') },
  ],
  acc: [
    { id: 'none',    cost: 0,   icon: '✖',  name: T('无', 'None', 'Tiada') },
    { id: 'glasses', cost: 50,  icon: '👓', name: T('眼镜', 'Glasses', 'Cermin mata') },
    { id: 'phones',  cost: 70,  icon: '🎧', name: T('耳机', 'Headphones', 'Fon kepala') },
    { id: 'cap',     cost: 90,  icon: '🧢', name: T('蓝色棒球帽', 'Blue cap', 'Topi biru') },
    { id: 'crown',   cost: 150, icon: '👑', name: T('金色王冠', 'Gold crown', 'Mahkota emas') },
  ],
};
export const ACCESSORIES = WARDROBE.acc.map(a => a.id);

/** Which wardrobe slot each appearance field comes from. */
export const SLOT_OF = { shirt: 'shirt', skin: 'skin', hair: 'hair', style: 'style', acc: 'acc' };

export const itemKey = (slot, id) => `${slot}:${id}`;
export const findItem = (slot, id) => WARDROBE[slot]?.find(i => i.id === id) ?? null;
/** Find the wardrobe item matching a stored hex / style id. */
export const itemByValue = (slot, value) => WARDROBE[slot]?.find(i => (slot === 'style' || slot === 'acc' ? i.id === value : i.hex === value)) ?? null;
export const valueOf = item => item.hex ?? item.id;

/** Remote-player look validation (network input is untrusted). */
export function sanitizeLook(look, fallback) {
  const col = (v, d) => (Number.isInteger(v) && v >= 0 && v <= 0xffffff ? v : d);
  const L = look && typeof look === 'object' ? look : {};
  return { shirt: col(L.shirt, fallback.shirt), skin: col(L.skin, fallback.skin), hair: col(L.hair, fallback.hair), style: L.style === 'f' ? 'f' : 'm', acc: ACCESSORIES.includes(L.acc) ? L.acc : 'none' };
}
