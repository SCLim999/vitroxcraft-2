import * as THREE from 'three';

/** Shared blob shadow: one geometry + one material for every character in the world. */
let _shadowGeo = null, _shadowMat = null;
export function createBlobShadow() {
  _shadowGeo ??= new THREE.CircleGeometry(0.46, 16).rotateX(-Math.PI / 2);
  _shadowMat ??= new THREE.MeshBasicMaterial({ color: 0x0b1a2a, transparent: true, opacity: 0.28, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const m = new THREE.Mesh(_shadowGeo, _shadowMat); m.position.y = 0.025; m.renderOrder = 1; return m;
}

/**
 * Pose helpers for the blocky rigs ({head, body?, armL, armR, legL, legR}) — pure maths on rotations, no allocation.
 *  idle   : slow breathing sway, head glances around, relaxed arms
 *  walk   : swing arms/legs with the walk phase
 *  wave   : right arm raised and waving (interaction greeting)
 *  talk   : small head nods + occasional hand gesture while a dialogue is open
 */
export function poseIdle(rig, t, seed = 0) {
  const s = Math.sin(t * 1.4 + seed * 1.7) * 0.07;
  rig.armL.rotation.x = s; rig.armR.rotation.x = -s; rig.armL.rotation.z = 0.04; rig.armR.rotation.z = -0.04;
  rig.legL.rotation.x = 0; rig.legR.rotation.x = 0;
  const look = Math.sin(t * 0.45 + seed * 2.3);                       // glance left/right for a moment, then back
  rig.head.rotation.y = Math.abs(look) > 0.8 ? Math.sign(look) * (Math.abs(look) - 0.8) * 2.2 : 0;
  rig.head.rotation.x = Math.sin(t * 0.7 + seed) * 0.03;
  if (rig.body) rig.body.scale.y = 1 + Math.sin(t * 1.9 + seed) * 0.012;      // breathing
}
export function poseWalk(rig, phase, amount = 1) {
  const sw = Math.sin(phase) * 0.55 * amount;
  rig.armL.rotation.x = sw; rig.armR.rotation.x = -sw; rig.legL.rotation.x = -sw; rig.legR.rotation.x = sw;
  rig.armL.rotation.z = 0; rig.armR.rotation.z = 0; rig.head.rotation.y = 0;
  if (rig.body) rig.body.scale.y = 1;
}
export function poseWave(rig, t) {
  rig.armR.rotation.x = Math.PI * 0.82; rig.armR.rotation.z = -0.25 + Math.sin(t * 9) * 0.35;
}
export function poseTalk(rig, t, seed = 0) {
  rig.head.rotation.x = 0.04 + Math.sin(t * 5 + seed) * 0.06; rig.head.rotation.y = 0;
  rig.armL.rotation.x = -0.15 + Math.sin(t * 2.2 + seed) * 0.35; rig.armR.rotation.x = 0.1;
}
