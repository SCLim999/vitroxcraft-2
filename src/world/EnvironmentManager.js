import * as THREE from 'three';

/** Tiny seeded RNG (mulberry32) so the decoration is identical on every machine and every reload. */
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Merge axis-aligned boxes [x,y,z,w,h,d] into one BufferGeometry (avoids pulling in the addons bundle). */
function mergeBoxes(boxes) {
  const pos = [], nor = [], idx = []; let base = 0;
  for (const [cx, cy, cz, w, h, d] of boxes) {
    const g = new THREE.BoxGeometry(w, h, d); g.translate(cx, cy, cz);
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    idx.push(...Array.from(g.index.array, i => i + base)); base += g.attributes.position.count; g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setIndex(idx); return out;
}

/**
 * Atmosphere and decoration that is not part of the voxel mesh:
 *   soft layered clouds (2 draw calls) · night stars (1) · swaying grass tufts and flowers (3) — all instanced, all cheap.
 * `uTime` is the shared time uniform the chunk shader also uses.
 */
export class EnvironmentManager {
  constructor({ scene, uTime }) { this.scene = scene; this.uTime = uTime; this.clouds = null; this.stars = null; this.veg = []; }

  /* ---------------- clouds ---------------- */
  buildClouds(count = 22) {
    const r = rng(777), puffs = [], halos = [];
    for (let i = 0; i < count; i++) {
      const cx = (r() * 2 - 1) * 160, cy = 48 + r() * 14, cz = (r() * 2 - 1) * 140, n = 3 + Math.floor(r() * 4);
      const speed = 0.9 + r() * 1.1;
      for (let k = 0; k < n; k++) {
        const w = 7 + r() * 11, d = 6 + r() * 8, h = 1.6 + r() * 1.8;
        puffs.push({ x: cx + (k - n / 2) * 6 + (r() - .5) * 4, y: cy + (r() - .5) * 1.5, z: cz + (r() - .5) * 7, w, h, d, speed });
      }
    }
    const geo = new THREE.BoxGeometry(1, 1, 1);
    this.cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92, depthWrite: false, fog: false });
    this.haloMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.30, depthWrite: false, fog: false });
    this.cloudCore = new THREE.InstancedMesh(geo, this.cloudMat, puffs.length);
    this.cloudHalo = new THREE.InstancedMesh(geo, this.haloMat, puffs.length);
    this.cloudCore.frustumCulled = this.cloudHalo.frustumCulled = false;
    this.puffs = puffs; this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._s = new THREE.Vector3(); this._p = new THREE.Vector3();
    this.scene.add(this.cloudCore, this.cloudHalo);
    this.#placeClouds(0);
  }
  #placeClouds(t) {
    const m = this._m, q = this._q, s = this._s, p = this._p;
    this.puffs.forEach((c, i) => {
      let x = c.x + t * c.speed; x = ((x + 190) % 380 + 380) % 380 - 190;            // drift east, wrap around
      const bob = Math.sin(t * 0.15 + i) * 0.4;
      p.set(x, c.y + bob, c.z); s.set(c.w, c.h, c.d); m.compose(p, q, s); this.cloudCore.setMatrixAt(i, m);
      s.set(c.w * 1.28, c.h * 1.5, c.d * 1.28); p.y -= 0.35; m.compose(p, q, s); this.cloudHalo.setMatrixAt(i, m);
    });
    this.cloudCore.instanceMatrix.needsUpdate = this.cloudHalo.instanceMatrix.needsUpdate = true;
  }

  /* ---------------- stars ---------------- */
  buildStars(count = 420) {
    const r = rng(2468), a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const th = r() * Math.PI * 2, ph = Math.acos(0.05 + r() * 0.95), R = 285;      // upper hemisphere only
      a[i * 3] = R * Math.sin(ph) * Math.cos(th); a[i * 3 + 1] = R * Math.cos(ph); a[i * 3 + 2] = R * Math.sin(ph) * Math.sin(th);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    this.starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false });
    this.stars = new THREE.Points(g, this.starMat); this.stars.frustumCulled = false; this.stars.renderOrder = -1;
    this.scene.add(this.stars);
  }

  /* ---------------- grass tufts + flowers ---------------- */
  /** `isFree(x,z)` → true if (x,3,z) is grass with open sky/air above. */
  buildVegetation({ minX, maxX, minZ, maxZ, isFree, density = 0.05, flowerDensity = 0.007 }) {
    const r = rng(9001), tufts = [], flowers = [];
    for (let x = minX; x <= maxX; x++) for (let z = minZ; z <= maxZ; z++) {
      if (!isFree(x, z)) continue;
      const v = r();
      if (v < flowerDensity) flowers.push([x + 0.2 + r() * 0.6, z + 0.2 + r() * 0.6, r()]);
      else if (v < flowerDensity + density) tufts.push([x + 0.15 + r() * 0.7, z + 0.15 + r() * 0.7, r()]);
    }
    const sway = mat => {
      mat.onBeforeCompile = sh => {
        sh.uniforms.uTime = this.uTime;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vec3 ip = instanceMatrix[3].xyz;\n  float sw = sin(uTime*2.1 + ip.x*0.7 + ip.z*0.55) * 0.07 * (position.y + 0.1);\n  transformed.x += sw; transformed.z += sw*0.6;');
      };
      return mat;
    };
    const tuftGeo = mergeBoxes([[0, 0.17, 0, 0.05, 0.34, 0.05], [0.07, 0.12, 0.03, 0.045, 0.24, 0.045], [-0.06, 0.14, -0.04, 0.045, 0.28, 0.045], [0.02, 0.1, -0.08, 0.04, 0.2, 0.04]]);
    const stemGeo = mergeBoxes([[0, 0.14, 0, 0.04, 0.28, 0.04]]), headGeo = mergeBoxes([[0, 0.3, 0, 0.15, 0.12, 0.15]]);
    const green = new THREE.Color(), tmp = new THREE.Color(), m = new THREE.Matrix4();
    // Split into 64x64-cell tiles so each InstancedMesh has a real bounding sphere and is frustum-culled (one big mesh was always drawn in full).
    const TILE = 64;
    const mk = (geo, list, colorFn, ypos = 4, yaw = true) => {
      const mat = sway(new THREE.MeshBasicMaterial({ color: 0xffffff })), tiles = new Map();
      for (const e of list) { const key = Math.floor(e[0] / TILE) + ',' + Math.floor(e[1] / TILE); (tiles.get(key) || tiles.set(key, []).get(key)).push(e); }
      for (const part of tiles.values()) {
        const im = new THREE.InstancedMesh(geo, mat, part.length);
        part.forEach(([x, z, k], i) => {
          m.makeRotationY(yaw ? k * 6.28 : 0); m.setPosition(x, ypos, z); im.setMatrixAt(i, m); im.setColorAt(i, colorFn(k, tmp));
        });
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
        im.computeBoundingSphere(); this.scene.add(im); this.veg.push(im);
      }
    };
    mk(tuftGeo, tufts, (k, c) => c.setHSL(0.27 + k * 0.05, 0.55, 0.30 + k * 0.12));
    mk(stemGeo, flowers, (k, c) => c.setHSL(0.30, 0.5, 0.32));
    const FLOWER = [0xffffff, 0xffd84a, 0xff8fb8, 0xb58cff, 0xff7a5a];
    mk(headGeo, flowers, (k, c) => c.setHex(FLOWER[Math.floor(k * 997) % FLOWER.length]));
    return { tufts: tufts.length, flowers: flowers.length };
  }

  /** night: 0 (noon) … 1 (midnight) */
  update(dt, elapsed, night, camera) {
    if (this.cloudCore) {
      this.#placeClouds(elapsed);
      const day = 1 - night, c = this.cloudMat.color; c.setRGB(0.28 + 0.72 * day, 0.32 + 0.68 * day, 0.46 + 0.54 * day);
      this.haloMat.color.copy(c); this.cloudMat.opacity = 0.55 + 0.37 * day; this.haloMat.opacity = 0.14 + 0.16 * day;
    }
    if (this.stars) { this.starMat.opacity = Math.max(0, Math.min(1, (night - 0.4) * 2.2)); this.stars.visible = this.starMat.opacity > 0.01; if (camera) this.stars.position.copy(camera.position); }
  }

  clearVegetation() { for (const o of this.veg) { this.scene.remove(o); o.geometry.dispose(); o.material.dispose(); o.dispose(); } this.veg = []; }

  dispose() {
    for (const o of [this.cloudCore, this.cloudHalo, this.stars, ...this.veg]) if (o) { this.scene.remove(o); o.geometry?.dispose(); o.material?.dispose(); o.dispose?.(); }
    this.veg = [];
  }
}
