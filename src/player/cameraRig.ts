import * as THREE from 'three';
import type { World } from '../world/world';
import { makeHit } from '../world/collision';

export interface CamCtx {
  speed: number;          // hero speed m/s
  swinging: boolean;
  fast: boolean;          // zip / dive
  vel: THREE.Vector3;
  idleLook: boolean;      // no recent mouse/touch look input
}

/** Damped-spring third-person camera: FOV kick with speed, wide framing while swinging, alley pull-back. */
export class CameraRig {
  yaw = 0.0;
  pitch = 0.3;
  curDist = 6;
  target = new THREE.Vector3();
  private tv = new THREE.Vector3();     // target velocity (spring)
  private hit = makeHit();
  private dir = new THREE.Vector3();
  private side = new THREE.Vector3();
  private first = true;
  private distS = 6;
  private fovS = 68;
  private alley = 0;
  private shake = 0;
  private tmp = new THREE.Vector3();

  constructor(public camera: THREE.PerspectiveCamera) {}

  kick(amount: number) { this.shake = Math.min(1, this.shake + amount); }

  update(dt: number, focus: THREE.Vector3, look: { dx: number; dy: number }, world: World, ctx: CamCtx) {
    this.yaw -= look.dx * 0.0025;
    this.pitch = THREE.MathUtils.clamp(this.pitch + look.dy * 0.0025, -0.5, 1.3);

    // gentle auto-follow behind fast motion when the player isn't steering the camera
    const hs = Math.hypot(ctx.vel.x, ctx.vel.z);
    if (ctx.idleLook && hs > 7) {
      const want = Math.atan2(-ctx.vel.x, -ctx.vel.z);
      let d = want - this.yaw;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      this.yaw += d * Math.min(1, dt * 0.9 * Math.min(1, (hs - 7) / 10));
    }

    // critically damped spring on the follow target (stiffer vertically when fast)
    if (this.first) { this.target.copy(focus); this.first = false; }
    const k = ctx.fast ? 260 : 140, c = 2 * Math.sqrt(k);
    const sub = Math.max(1, Math.ceil(dt / 0.008));
    const h = dt / sub;
    for (let i = 0; i < sub; i++) {
      this.tmp.subVectors(focus, this.target).multiplyScalar(k).addScaledVector(this.tv, -c);
      this.tv.addScaledVector(this.tmp, h);
      this.target.addScaledVector(this.tv, h);
    }
    // never lag too far behind
    const lag = this.tmp.subVectors(focus, this.target).length();
    if (lag > 3.5) this.target.addScaledVector(this.tmp.normalize(), lag - 3.5);

    // alley detection: walls close on both sides
    this.side.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const l = world.raycast(this.target, this.side, 5, this.hit) ? this.hit.t : 5;
    this.side.negate();
    const r = world.raycast(this.target, this.side, 5, this.hit) ? this.hit.t : 5;
    const inAlley = l + r < 7.5 && this.target.y < 14 ? 1 : 0;
    this.alley += (inAlley - this.alley) * Math.min(1, dt * 2.5);

    const want = 5.6 + Math.min(hs, 40) * 0.05 + (ctx.swinging ? 1.4 : 0) + this.alley * 2.0;
    this.distS += (want - this.distS) * Math.min(1, dt * 2.2);
    const fov = 66 + Math.min(1, Math.max(0, (hs - 9) / 26)) * 20 + (ctx.fast ? 5 : 0);
    this.fovS += (fov - this.fovS) * Math.min(1, dt * 3);
    if (Math.abs(this.camera.fov - this.fovS) > 0.01) { this.camera.fov = this.fovS; this.camera.updateProjectionMatrix(); }

    const pitch = this.pitch + this.alley * 0.25 + (ctx.swinging ? 0.06 : 0);
    const cp = Math.cos(pitch);
    this.dir.set(Math.sin(this.yaw) * cp, Math.sin(pitch), Math.cos(this.yaw) * cp);
    let d = this.distS;
    if (world.raycast(this.target, this.dir, this.distS + 0.4, this.hit)) d = Math.max(0.35, this.hit.t - 0.4);
    // pull in instantly, ease back out
    this.curDist = d < this.curDist ? d : this.curDist + (d - this.curDist) * (1 - Math.exp(-5 * dt));
    this.camera.position.copy(this.target).addScaledVector(this.dir, this.curDist);
    // framing: look slightly above the hero
    this.tmp.copy(this.target); this.tmp.y += 0.35 + (ctx.swinging ? 0.6 : 0);
    if (this.shake > 0) {
      this.shake = Math.max(0, this.shake - dt * 2.5);
      const s = this.shake * this.shake * 0.25;
      this.camera.position.x += (Math.random() - 0.5) * s; this.camera.position.y += (Math.random() - 0.5) * s;
    }
    this.camera.lookAt(this.tmp);
  }
}
