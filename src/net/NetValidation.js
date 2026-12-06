/** Network input is untrusted: every incoming message field is validated here before the engine touches it. */
export const isNum = v => typeof v === 'number' && isFinite(v);
export function cleanName(n, fallback) { return (typeof n === 'string' ? n.replace(/[\u0000-\u001f]/g, '').trim().slice(0, 12) : '') || fallback; }
export function validPos(d) { return !!d && isNum(d.x) && isNum(d.y) && isNum(d.z) && isNum(d.yaw); }
export function validSet(d) { return !!d && Number.isInteger(d.x) && Number.isInteger(d.y) && Number.isInteger(d.z) && Number.isInteger(d.b); }
export function cleanCM(d) { return { score: isNum(d?.score) ? d.score : 0, doneCount: isNum(d?.doneCount) ? d.doneCount : 0 }; }
