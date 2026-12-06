import * as THREE from 'three';
import { STYLE_PARAMS, SKY_TINT, themeById, zoneStyleFor } from '../config/ThemeConfig.js';

const lerp = (a, b, t) => a + (b - a) * t;
const NUM = ['sat', 'contrast', 'tintAmt', 'poster', 'head', 'skyAmt', 'glow', 'spores'];

/**
 * Runs the visual theme: blends parameters smoothly, feeds the shared shader uniforms, swaps the atlas for the flat one (low poly),
 * resizes character heads (cartoon), and drives two cheap effects (neon holograms in the labs, fairy-light particles).
 * `engine` = { uniforms, setFlat(bool), setHeadScale(s), zoneAt(x,y,z), scene, labStations[], holoText(i) }
 */
export class ThemeManager {
  constructor(engine, bus) {
    this.e = engine; this.bus = bus; this.id = 'adaptive';
    this.cur = this.#params('voxel'); this.target = this.cur;
    this.zone = null; this.flat = false; this.headApplied = 1; this.t = 0;
    this.skyTint = new THREE.Color(1, 1, 1);
    this.#buildHolos(); this.#buildSpores();
  }
  #params(style) { const p = STYLE_PARAMS[style] ?? STYLE_PARAMS.voxel; return { ...p, tint: [...p.tint], skin: [...p.skin] }; }

  setTheme(id, instant = false) {
    this.id = themeById(id).id;
    this.#retarget();
    if (instant) this.cur = { ...this.target, tint: [...this.target.tint], skin: [...this.target.skin] };
    this.bus?.emit('theme:change', { id: this.id });
  }
  /** The style whose numbers we are heading to right now (the theme, or the zone style in Adaptive mode). */
  get styleNow() { return this.id === 'adaptive' ? (zoneStyleFor(this.zone) ?? 'voxel') : themeById(this.id).params; }
  #retarget() { this.target = this.#params(this.styleNow); if (this.id === 'adaptive') this.target.head = Math.max(this.target.head, 1.15); }   // friendly cartoon proportions for characters everywhere
  setZone(zone) { if (zone === this.zone) return; this.zone = zone; if (this.id === 'adaptive') this.#retarget(); }

  update(dt, camera) {
    this.t += dt;
    const k = 1 - Math.exp(-dt * 2.2), c = this.cur, g = this.target;
    for (const n of NUM) c[n] = lerp(c[n], g[n], k);
    for (let i = 0; i < 3; i++) { c.tint[i] = lerp(c.tint[i], g.tint[i], k); c.skin[i] = lerp(c.skin[i], g.skin[i], k); }
    const u = this.e.uniforms;
    u.uSat.value = c.sat; u.uContrast.value = c.contrast; u.uTintAmt.value = c.tintAmt; u.uPoster.value = c.poster > 1 ? Math.round(c.poster) : 0;
    u.uTint.value.set(c.tint[0], c.tint[1], c.tint[2]);
    // discrete switches follow the target immediately (a flat atlas cannot be half-applied)
    if (g.flat !== this.flat) { this.flat = g.flat; this.e.setFlat(g.flat); }
    const head = Math.round(c.head * 100) / 100;
    if (head !== this.headApplied) { this.headApplied = head; this.e.setHeadScale(head); }
    // neon holograms
    const showH = c.glow > 0.03; this.holoGroup.visible = showH;
    if (showH) {
      this.holoMat.opacity = 0.75 * c.glow;
      this.holos.forEach((h, i) => { h.position.y = h.userData.y + Math.sin(this.t * 1.6 + i) * 0.06; if (camera) h.rotation.y = Math.atan2(camera.position.x - h.position.x, camera.position.z - h.position.z); });
    }
    // fairy lights
    const showS = c.spores > 0.03; this.spores.visible = showS;
    if (showS) { this.sporeU.uOpacity.value = c.spores; this.sporeU.uTime.value = this.t; if (camera) this.sporeU.uCam.value.copy(camera.position); }
  }

  /** Call after the day/night code has set the sky colours: pulls them towards the theme's sky tint. */
  tintSky(...colors) {
    const style = this.styleNow, tint = SKY_TINT[style];
    if (!tint || this.cur.skyAmt < 0.01) return;
    this.skyTint.setRGB(tint[0], tint[1], tint[2]);
    for (const col of colors) col.lerp(new THREE.Color().copy(col).multiply(this.skyTint), this.cur.skyAmt);
  }

  /* ---- neon holograms above the five lab terminals ---- */
  #buildHolos() {
    this.holoGroup = new THREE.Group(); this.holoGroup.visible = false; this.holos = [];
    const c = document.createElement('canvas'); c.width = 128; c.height = 80; const g = c.getContext('2d');
    g.fillStyle = 'rgba(0,40,70,.55)'; g.fillRect(0, 0, 128, 80);
    g.strokeStyle = '#22d3ee'; g.lineWidth = 3; g.strokeRect(2, 2, 124, 76);
    g.fillStyle = 'rgba(34,211,238,.35)'; for (let y = 6; y < 76; y += 4) g.fillRect(6, y, 116, 1);
    g.fillStyle = '#9ff3ff'; for (let i = 0; i < 5; i++) g.fillRect(14, 14 + i * 12, 20 + ((i * 37) % 70), 4);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    this.holoMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const geo = new THREE.PlaneGeometry(1.3, 0.82);
    const ringGeo = new THREE.RingGeometry(0.55, 0.65, 24).rotateX(-Math.PI / 2), ringMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false });
    for (const st of this.e.labStations) {
      const h = new THREE.Mesh(geo, this.holoMat); h.position.set(st.x + 0.5, st.floorY + 2.7, st.z + 0.5); h.userData.y = h.position.y; this.holoGroup.add(h); this.holos.push(h);
      const ring = new THREE.Mesh(ringGeo, ringMat); ring.position.set(st.x + 0.5, st.floorY + 0.06, st.z + 0.5); this.holoGroup.add(ring);
    }
    this.e.scene.add(this.holoGroup);
  }

  /* ---- fairy lights: 360 additive points wrapped around the camera, animated entirely on the GPU ---- */
  #buildSpores() {
    const n = 360, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), ph = new Float32Array(n), C = [[1, .85, .4], [.6, 1, .9], [1, .6, .9]];
    let s = 12345; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < n; i++) { pos[i * 3] = r() * 60; pos[i * 3 + 1] = 0.5 + r() * 9; pos[i * 3 + 2] = r() * 60; const c = C[i % 3]; col.set(c, i * 3); ph[i] = r() * 6.28; }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('phase', new THREE.BufferAttribute(ph, 1));
    this.sporeU = { uTime: { value: 0 }, uOpacity: { value: 0 }, uCam: { value: new THREE.Vector3() } };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.sporeU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute float phase; attribute vec3 color; uniform float uTime; uniform vec3 uCam; varying vec3 vC; varying float vA;
        void main(){ vec3 p = position; p.x = mod(p.x - uCam.x + 30.0, 60.0) - 30.0 + uCam.x; p.z = mod(p.z - uCam.z + 30.0, 60.0) - 30.0 + uCam.z;
          p.y += sin(uTime*0.8 + phase) * 0.5; p.x += sin(uTime*0.5 + phase*2.0) * 0.4;
          vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = 90.0 / -mv.z; vC = color; vA = 0.55 + 0.45*sin(uTime*2.0 + phase*3.0); }`,
      fragmentShader: `uniform float uOpacity; varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); if(d > 0.5) discard; gl_FragColor = vec4(vC, (1.0 - d*2.0) * vA * uOpacity); }`,
    });
    this.spores = new THREE.Points(geo, mat); this.spores.frustumCulled = false; this.spores.visible = false; this.e.scene.add(this.spores);
  }
}
