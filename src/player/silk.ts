import * as THREE from 'three';

interface Seg { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; a: THREE.Vector3; b: THREE.Vector3; life: number; following: boolean; }

const UP = new THREE.Vector3(0, 1, 0);

/** Temporary silk lines drawn during a zip; they fade after release. */
export class Silk {
  private segs: Seg[] = [];
  private active: Seg | null = null;
  private tmpDir = new THREE.Vector3();
  private geo = new THREE.CylinderGeometry(0.05, 0.05, 1, 6, 1, true);

  constructor(private scene: THREE.Scene) {
    for (let i = 0; i < 4; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.4, 1.9, 1.1, THREE.LinearSRGBColorSpace), transparent: true, opacity: 0, depthWrite: false });
      const mesh = new THREE.Mesh(this.geo, mat);
      mesh.visible = false; mesh.frustumCulled = false;
      scene.add(mesh);
      this.segs.push({ mesh, mat, a: new THREE.Vector3(), b: new THREE.Vector3(), life: 0, following: false });
    }
  }

  begin(anchor: THREE.Vector3, hand: THREE.Vector3) {
    if (this.active) this.release();
    const s = this.segs.find((x) => x.life <= 0) ?? this.segs[0];
    s.a.copy(hand); s.b.copy(anchor); s.life = 1; s.following = true;
    s.mesh.visible = true;
    this.active = s;
  }

  release() {
    if (this.active) { this.active.following = false; this.active.life = Math.min(this.active.life, 0.35); this.active = null; }
  }

  update(dt: number, hand: THREE.Vector3) {
    for (const s of this.segs) {
      if (s.life <= 0) continue;
      if (s.following) s.a.copy(hand); else s.life -= dt * 2.2;
      if (s.life <= 0) { s.mesh.visible = false; continue; }
      const d = this.tmpDir.subVectors(s.b, s.a);
      const len = d.length();
      if (len < 0.01) continue;
      s.mesh.position.copy(s.a).addScaledVector(d, 0.5);
      s.mesh.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / len));
      s.mesh.scale.set(1, len, 1);
      s.mat.opacity = Math.min(1, s.life) * 0.9;
    }
  }
}
