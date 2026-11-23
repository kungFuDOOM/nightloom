import * as THREE from 'three';
import type { World } from '../world/world';

/** Translucent heat columns + rising ember particles above vents. */
export class VentFx {
  private points: THREE.Points;
  private pos: THREE.BufferAttribute;
  private seeds: { v: number; a: number; r: number; p: number; s: number }[] = [];

  constructor(private world: World, scene: THREE.Scene, perVent: number) {
    const colMat = new THREE.MeshBasicMaterial({
      color: 0xff9a2a, transparent: true, opacity: 0.07, depthWrite: false,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
    world.vents.forEach((v, i) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(v.radius * 0.8, v.radius, v.height, 20, 1, true), colMat);
      m.position.set(v.x, v.baseY + v.height / 2, v.z);
      scene.add(m);
      for (let k = 0; k < perVent; k++) {
        this.seeds.push({ v: i, a: Math.random() * 6.283, r: Math.random() * v.radius * 0.85, p: Math.random(), s: 0.05 + Math.random() * 0.06 });
      }
    });
    const g = new THREE.BufferGeometry();
    this.pos = new THREE.BufferAttribute(new Float32Array(this.seeds.length * 3), 3);
    g.setAttribute('position', this.pos);
    this.points = new THREE.Points(g, new THREE.PointsMaterial({
      color: 0xffb347, size: 0.45, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    this.points.frustumCulled = false;
    scene.add(this.points);
  }

  update(time: number) {
    for (let i = 0; i < this.seeds.length; i++) {
      const s = this.seeds[i], v = this.world.vents[s.v];
      const f = (s.p + time * s.s) % 1;
      const a = s.a + time * 0.6;
      this.pos.setXYZ(i, v.x + Math.cos(a) * s.r, v.baseY + 0.3 + f * v.height * 0.9, v.z + Math.sin(a) * s.r);
    }
    this.pos.needsUpdate = true;
  }
}
