import * as THREE from 'three';
import type { World } from '../world/world';
import { makeHit } from '../world/collision';

export class CameraRig {
  yaw = 0.0;
  pitch = 0.35;
  dist = 6.5;
  curDist = 6.5;
  target = new THREE.Vector3();
  private hit = makeHit();
  private dir = new THREE.Vector3();
  private desired = new THREE.Vector3();
  private first = true;

  constructor(public camera: THREE.PerspectiveCamera) {}

  update(dt: number, focus: THREE.Vector3, look: { dx: number; dy: number }, world: World, fast: boolean) {
    this.yaw -= look.dx * 0.0025;
    this.pitch = THREE.MathUtils.clamp(this.pitch + look.dy * 0.0025, -0.45, 1.25);
    const k = this.first ? 1 : 1 - Math.exp(-(fast ? 16 : 22) * dt);
    this.first = false;
    this.target.lerp(focus, k);

    const cp = Math.cos(this.pitch);
    this.dir.set(Math.sin(this.yaw) * cp, Math.sin(this.pitch), Math.cos(this.yaw) * cp);
    let d = this.dist;
    if (world.raycast(this.target, this.dir, this.dist + 0.4, this.hit)) {
      d = Math.max(0.35, this.hit.t - 0.4);
    }
    // pull in instantly, ease back out
    this.curDist = d < this.curDist ? d : this.curDist + (d - this.curDist) * (1 - Math.exp(-6 * dt));
    this.desired.copy(this.target).addScaledVector(this.dir, this.curDist);
    this.camera.position.copy(this.desired);
    this.camera.lookAt(this.target);
  }
}
