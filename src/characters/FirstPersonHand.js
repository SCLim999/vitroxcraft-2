import * as THREE from 'three';

/** The player's arm in first person: wears the chosen shirt + skin, bobs while walking, swings when you break/place. */
export class FirstPersonHand {
  constructor(camera) {
    this.group = new THREE.Group();
    this.sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.17, 0.5), new THREE.MeshBasicMaterial({ color: 0x0074ba }));
    this.hand = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.17, 0.2), new THREE.MeshBasicMaterial({ color: 0xf0c8a0 }));
    this.sleeve.position.set(0, 0, 0.1); this.hand.position.set(0, 0, -0.25);
    this.group.add(this.sleeve, this.hand);
    this.group.position.set(0.34, -0.32, -0.52); this.group.rotation.set(-0.15, 0.22, 0);
    for (const m of [this.sleeve, this.hand]) { m.material.depthTest = false; m.renderOrder = 999; }    // never clipped by nearby walls
    camera.add(this.group);
    this.t = 0; this.swing = 0; this.bob = 0;
  }
  setColors({ shirt, skin }) { this.sleeve.material.color.setHex(shirt); this.hand.material.color.setHex(skin); }
  punch() { this.swing = 1; }
  update(dt, speed, visible = true) {
    this.group.visible = visible;
    if (!visible) return;
    this.t += dt * Math.min(speed, 6) * 1.7; this.bob += (Math.min(speed, 6) / 6 - this.bob) * Math.min(1, dt * 8);
    this.swing = Math.max(0, this.swing - dt * 4.2);
    const s = Math.sin(this.swing * Math.PI);
    this.group.position.set(0.34 + Math.sin(this.t) * 0.018 * this.bob, -0.32 + Math.abs(Math.sin(this.t)) * 0.025 * this.bob - s * 0.05, -0.52 - s * 0.12);
    this.group.rotation.x = -0.15 - s * 0.9; this.group.rotation.y = 0.22 - s * 0.25;
  }
  dispose() { this.group.parent?.remove(this.group); for (const m of [this.sleeve, this.hand]) { m.geometry.dispose(); m.material.dispose(); } }
}
