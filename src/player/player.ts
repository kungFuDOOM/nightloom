import * as THREE from 'three';
import type { World } from '../world/world';
import type { Box } from '../world/collision';
import { makeHit } from '../world/collision';
import type { Input } from '../input/input';
import type { Silk } from './silk';
import { R, H, ZipLock } from './zipAim';
import { findAnchor } from './swing';

export type PState = 'ground' | 'air' | 'glide' | 'crawl' | 'wallrun' | 'swing' | 'zip' | 'mantle' | 'dive';

// ── tuning ──
const RUN_MAX = 9.5;
const GROUND_ACCEL = 40, GROUND_DECEL = 32, MOMENTUM_DECAY = 8;
const AIR_ACCEL = 18;
const JUMP = 10.2;
const G_UP = 25, G_CUT = 52, G_DOWN = 34, MAX_FALL = 55;
const STEP = 0.55;
const CRAWL = 6.2;
const ZIP_SPEED = 48;
const EPS = 1e-4;
const GLIDE_SPEED = 11, GLIDE_FALL = -2.4;
const SWING_G = 30, SWING_MAX = 44;
const COYOTE = 0.12, JUMP_BUFFER = 0.15;

const approach = (v: number, t: number, d: number) => (v < t ? Math.min(t, v + d) : Math.max(t, v - d));
const lerpAngle = (a: number, b: number, t: number) => {
  const d = Math.atan2(Math.sin(b - a), Math.cos(b - a));
  return a + d * Math.min(1, t);
};
const ease = (t: number) => t * t * (3 - 2 * t);

interface Tween {
  kind: 'zip' | 'mantle' | 'wrap';
  t: number; dur: number; arc: number;
  start: THREE.Vector3; end: THREE.Vector3;
  wall: boolean; nx: number; nz: number; box: Box | null;
  // wrap around an outer corner
  pivot: THREE.Vector2; a0: number; a1: number; rad: number; resume: 'crawl' | 'wallrun'; vy: number;
}

const UP = new THREE.Vector3(0, 1, 0);

export class Player {
  pos = new THREE.Vector3();          // feet position
  vel = new THREE.Vector3();
  state: PState = 'air';
  grounded = false;
  yaw = 0;
  wallN = { x: 0, z: 1 };
  wallBox: Box | null = null;
  liftActive = false;
  anchor = new THREE.Vector3();
  events: string[] = [];
  readonly group = new THREE.Group();     // at feet, yaw + tilt applied to pivot
  readonly pivot = new THREE.Group();     // rotates around the body centre
  readonly model = new THREE.Group();     // hero model goes here
  impact = 0;

  private visQ = new THREE.Quaternion();
  private coyote = 0;
  private jumpBuf = 0;
  private zipBuffer = 0;
  private noAttach = 0;
  private pushTime = 0;
  private swingCd = 0;
  private ropeL = 10;
  private swingDir = new THREE.Vector2(0, 1);
  private ropeL0 = 10;
  private wrT = { x: 1, z: 0 };
  private wrS = 0;
  private wrTime = 0;
  private cu = 0; private cv = 0;          // crawl velocity (right, up)
  private glideDir = new THREE.Vector2(0, 1);
  private glideS = GLIDE_SPEED;
  private hitClimb = false;
  private hitFlag = false;
  private hitN = { x: 0, z: 0 };
  private hitBox: Box | null = null;
  private hitSpeed = 0;
  private near: Box[] = [];
  private tween: Tween = {
    kind: 'zip', t: 0, dur: 1, arc: 0, start: new THREE.Vector3(), end: new THREE.Vector3(),
    wall: false, nx: 0, nz: 0, box: null, pivot: new THREE.Vector2(), a0: 0, a1: 0, rad: 0, resume: 'crawl', vy: 0,
  };
  private tmpC = new THREE.Vector3();
  private tmpV = new THREE.Vector3();
  private down = makeHit();
  private handFn: ((out: THREE.Vector3) => THREE.Vector3) | null = null;

  constructor(private world: World, private silk: Silk, scene: THREE.Scene) {
    this.pivot.position.y = H / 2;
    this.model.position.y = -H / 2;
    this.pivot.add(this.model);
    this.group.add(this.pivot);
    scene.add(this.group);
    this.respawn();
  }

  setHand(fn: (out: THREE.Vector3) => THREE.Vector3) { this.handFn = fn; }

  respawn() {
    this.pos.copy(this.world.spawn); this.pos.y = Math.max(0.5, this.world.spawn.y);
    this.vel.set(0, 0, 0);
    this.state = 'air'; this.yaw = this.world.spawnYaw;
    this.visQ.setFromAxisAngle(UP, this.yaw);
  }

  get stateLabel(): string {
    switch (this.state) {
      case 'ground': return 'Grounded';
      case 'air': return 'Airborne';
      case 'glide': return this.liftActive ? 'Vent lift' : 'Gliding';
      case 'crawl': return 'Climbing';
      case 'wallrun': return 'Wall-run';
      case 'swing': return 'Swinging';
      case 'zip': return 'Zipping';
      case 'mantle': return 'Mantling';
      case 'dive': return 'Diving';
    }
  }

  get center(): THREE.Vector3 { return this.tmpC.set(this.pos.x, this.pos.y + H / 2, this.pos.z); }
  get speed(): number { return this.vel.length(); }
  get hSpeed(): number { return Math.hypot(this.vel.x, this.vel.z); }
  get crawlSpeed(): number { return Math.hypot(this.cu, this.cv); }

  // ───────── collision helpers ─────────
  private refreshNear(extra: number) {
    const r = 4 + extra;
    this.world.query(this.pos.x - r, this.pos.z - r, this.pos.x + r, this.pos.z + r, this.near);
  }
  private overlap(b: Box) {
    const p = this.pos;
    return p.x - R < b.maxX && p.x + R > b.minX && p.z - R < b.maxZ && p.z + R > b.minZ && p.y < b.maxY && p.y + H > b.minY;
  }
  private anyOverlap(): Box | null {
    for (const b of this.near) if (this.overlap(b)) return b;
    return null;
  }

  private moveH(dx: number, dz: number, canStep: boolean) {
    this.hitFlag = false; this.hitClimb = false; this.hitBox = null;
    const p = this.pos;
    for (let axis = 0; axis < 2; axis++) {
      const d = axis === 0 ? dx : dz;
      if (d === 0) continue;
      if (axis === 0) p.x += d; else p.z += d;
      for (const b of this.near) {
        if (!this.overlap(b)) continue;
        if (canStep && b.maxY > p.y && b.maxY - p.y <= STEP) {
          const oy = p.y; p.y = b.maxY;
          if (!this.anyOverlap()) continue;
          p.y = oy;
        }
        if (axis === 0) {
          p.x = d > 0 ? b.minX - R - EPS : b.maxX + R + EPS;
          this.hitSpeed = Math.abs(this.vel.x); this.vel.x = 0;
          this.hitN.x = d > 0 ? -1 : 1; this.hitN.z = 0;
        } else {
          p.z = d > 0 ? b.minZ - R - EPS : b.maxZ + R + EPS;
          this.hitSpeed = Math.abs(this.vel.z); this.vel.z = 0;
          this.hitN.x = 0; this.hitN.z = d > 0 ? -1 : 1;
        }
        this.hitFlag = true;
        if (b.climb) { this.hitClimb = true; this.hitBox = b; }
      }
    }
  }

  /** returns true if landed on something */
  private moveY(dy: number): boolean {
    const p = this.pos;
    let landed = false;
    p.y += dy;
    for (const b of this.near) {
      if (!this.overlap(b)) continue;
      if (dy <= 0) { p.y = b.maxY; this.vel.y = 0; landed = true; }
      else { p.y = b.minY - H - EPS; this.vel.y = 0; }
    }
    return landed;
  }

  // ───────── wall probing ─────────
  private probeWall(nx: number, nz: number, slack: number, cyOff = 0): Box | null {
    const p = this.pos, cy = p.y + H / 2 + cyOff;
    let best: Box | null = null, bestGap = Infinity;
    for (const b of this.near) {
      if (!b.climb || cy < b.minY || cy > b.maxY) continue;
      let gap: number, within: boolean;
      if (nz === 1) { gap = p.z - R - b.maxZ; within = p.x >= b.minX && p.x <= b.maxX; }
      else if (nz === -1) { gap = b.minZ - (p.z + R); within = p.x >= b.minX && p.x <= b.maxX; }
      else if (nx === 1) { gap = p.x - R - b.maxX; within = p.z >= b.minZ && p.z <= b.maxZ; }
      else { gap = b.minX - (p.x + R); within = p.z >= b.minZ && p.z <= b.maxZ; }
      if (within && gap >= -0.15 && gap <= slack && gap < bestGap) { best = b; bestGap = gap; }
    }
    return best;
  }

  private static readonly NORMALS = [[0, 1], [0, -1], [1, 0], [-1, 0]];

  private findNearestWall(wx: number, wz: number) {
    let best: { b: Box; nx: number; nz: number } | null = null, bs = -Infinity;
    for (const [nx, nz] of Player.NORMALS) {
      const b = this.probeWall(nx, nz, 0.8);
      if (!b) continue;
      const gap = nz === 1 ? this.pos.z - R - b.maxZ : nz === -1 ? b.minZ - this.pos.z - R : nx === 1 ? this.pos.x - R - b.maxX : b.minX - this.pos.x - R;
      const s = -(nx * wx + nz * wz) * 0.3 - gap;
      if (s > bs) { bs = s; best = { b, nx, nz }; }
    }
    return best;
  }

  private snapToWall() {
    const b = this.wallBox!, n = this.wallN, p = this.pos;
    if (n.z === 1) p.z = b.maxZ + R + 0.02;
    else if (n.z === -1) p.z = b.minZ - R - 0.02;
    else if (n.x === 1) p.x = b.maxX + R + 0.02;
    else p.x = b.minX - R - 0.02;
  }

  private attach(b: Box, nx: number, nz: number, upBoost = 0) {
    this.state = 'crawl';
    this.wallBox = b; this.wallN.x = nx; this.wallN.z = nz;
    this.cu = 0; this.cv = upBoost;
    this.vel.set(0, 0, 0);
    this.grounded = false; this.liftActive = false;
    this.yaw = Math.atan2(-nx, -nz);
    this.pushTime = 0;
    this.snapToWall();
  }

  private startWallrun(b: Box, nx: number, nz: number, tx: number, tz: number, speed: number) {
    this.state = 'wallrun';
    this.wallBox = b; this.wallN.x = nx; this.wallN.z = nz;
    this.wrT.x = tx; this.wrT.z = tz;
    this.wrS = Math.min(24, Math.max(10, speed));
    this.wrTime = 0;
    this.vel.y = Math.max(this.vel.y, 3.5);
    this.grounded = false; this.liftActive = false;
    this.yaw = Math.atan2(tx, tz);
    this.snapToWall();
    this.events.push('wallrun');
  }

  /** Decide what touching a climbable wall does: wall-run if moving fast along it, otherwise climb. */
  private wallContact(preVx: number, preVz: number, preVy: number) {
    if (!this.hitBox || this.noAttach > 0) return false;
    const nx = this.hitN.x, nz = this.hitN.z;
    const tx = nz !== 0 ? Math.sign(preVx) || 1 : 0, tz = nx !== 0 ? Math.sign(preVz) || 1 : 0;
    const tang = Math.abs(nz !== 0 ? preVx : preVz);
    const into = Math.abs(nx !== 0 ? preVx : preVz);
    if (tang > 7 && tang > into * 0.75) {
      this.startWallrun(this.hitBox, nx, nz, tx, tz, tang);
    } else {
      const hs = Math.hypot(preVx, preVz);
      this.attach(this.hitBox, nx, nz, Math.min(17, hs * 0.65 + Math.max(0, preVy) * 0.5));
    }
    return true;
  }

  private detachToAir(vx: number, vy: number, vz: number, lock = 0.3) {
    this.state = 'air';
    this.vel.set(vx, vy, vz);
    this.noAttach = lock;
    this.wallBox = null;
  }

  // ───────── zip ─────────
  private startZip(lock: ZipLock) {
    const t = this.tween;
    t.kind = 'zip'; t.t = 0;
    t.start.copy(this.pos); t.end.copy(lock.endFeet);
    const dist = t.start.distanceTo(t.end);
    t.dur = Math.max(0.18, dist / ZIP_SPEED);
    t.arc = Math.min(2, dist * 0.04);
    t.wall = lock.wall; t.nx = lock.normal.x; t.nz = lock.normal.z; t.box = lock.box;
    this.state = 'zip'; this.zipBuffer = 0;
    this.vel.set(0, 0, 0); this.grounded = false; this.wallBox = null; this.liftActive = false;
    this.yaw = Math.atan2(t.end.x - t.start.x, t.end.z - t.start.z);
    this.silk.begin(lock.point, this.handPos());
    this.events.push('zip');
  }

  handPos(out = this.tmpV) {
    if (this.handFn) return this.handFn(out);
    return out.set(this.pos.x, this.pos.y + 1.6, this.pos.z);
  }

  private startMantle(end: THREE.Vector3) {
    const t = this.tween;
    t.kind = 'mantle'; t.t = 0; t.dur = 0.34; t.arc = 0.45;
    t.start.copy(this.pos); t.end.copy(end); t.box = null;
    this.state = 'mantle';
    this.vel.set(0, 0, 0);
    this.events.push('mantle');
  }

  /** Smooth arc around an outer corner; keeps climbing / wall-running on the next face. */
  private startWrap(b: Box, oldN: { x: number; z: number }, dir: { x: number; z: number }, resume: 'crawl' | 'wallrun') {
    const t = this.tween;
    // corner edge (x,z) shared by the face with normal oldN and the face with normal dir
    const cx = dir.x > 0 ? b.maxX : dir.x < 0 ? b.minX : oldN.x > 0 ? b.maxX : b.minX;
    const cz = dir.z > 0 ? b.maxZ : dir.z < 0 ? b.minZ : oldN.z > 0 ? b.maxZ : b.minZ;
    t.kind = 'wrap'; t.t = 0; t.box = b;
    t.pivot.set(cx, cz);
    t.rad = R + 0.02;
    t.a0 = Math.atan2(oldN.z, oldN.x);
    t.a1 = Math.atan2(dir.z, dir.x);
    const da = Math.atan2(Math.sin(t.a1 - t.a0), Math.cos(t.a1 - t.a0));
    t.a1 = t.a0 + da;
    t.nx = dir.x; t.nz = dir.z;
    t.resume = resume;
    t.vy = resume === 'wallrun' ? this.vel.y : this.cv;
    t.dur = resume === 'wallrun' ? Math.max(0.08, 0.9 / Math.max(6, this.wrS)) : 0.24;
    t.start.copy(this.pos);
    this.state = 'mantle';
  }

  private updateTween(dt: number, inp: Input) {
    const t = this.tween;
    if (t.kind === 'zip' && inp.jumpPressed) {
      const dir = this.tmpV.subVectors(t.end, t.start).normalize();
      this.silk.release();
      this.detachToAir(dir.x * 18, dir.y * 12 + 6, dir.z * 18, 0.25);
      this.events.push('jump');
      return;
    }
    t.t = Math.min(1, t.t + dt / t.dur);
    if (t.kind === 'wrap') {
      const a = t.a0 + (t.a1 - t.a0) * ease(t.t);
      this.pos.x = t.pivot.x + Math.cos(a) * t.rad;
      this.pos.z = t.pivot.y + Math.sin(a) * t.rad;
      this.pos.y += t.vy * dt * 0.6;
      this.yaw = Math.atan2(-Math.cos(a), -Math.sin(a)) + (t.resume === 'wallrun' ? 0 : 0);
      if (t.resume === 'wallrun') {
        // facing along travel: tangent of the arc
        const s = Math.sign(t.a1 - t.a0) || 1;
        this.yaw = Math.atan2(-Math.sin(a) * s, Math.cos(a) * s);
      }
      if (t.t < 1) return;
      this.refreshNear(1);
      const nb = this.probeWall(t.nx, t.nz, 0.5);
      if (!nb) { this.detachToAir(t.nx * 2, 0, t.nz * 2, 0.2); return; }
      if (t.resume === 'wallrun') {
        const oldN = { x: -this.wrT.x, z: -this.wrT.z };
        void oldN;
        // after an outer corner the new tangent is the reverse of the old normal
        const tx = -this.wallN.x, tz = -this.wallN.z;
        this.wallBox = nb; this.wallN.x = t.nx; this.wallN.z = t.nz;
        this.wrT.x = tx; this.wrT.z = tz;
        this.state = 'wallrun';
        this.yaw = Math.atan2(tx, tz);
        this.snapToWall();
      } else {
        const keepU = this.cu, keepV = this.cv;
        this.attach(nb, t.nx, t.nz);
        this.cu = keepU; this.cv = keepV;
      }
      return;
    }
    const e = t.kind === 'zip' ? t.t * t.t * (2.2 - 1.2 * t.t) : ease(t.t);
    this.pos.lerpVectors(t.start, t.end, e);
    this.pos.y += Math.sin(Math.PI * t.t) * t.arc;
    if (t.t < 1) return;
    this.pos.copy(t.end);
    if (t.kind === 'zip') {
      this.silk.release();
      if (t.wall && t.box) this.attach(t.box, t.nx, t.nz, 3);
      else {
        const d = this.tmpV.subVectors(t.end, t.start).normalize();
        this.state = 'air'; this.vel.set(d.x * 12, Math.max(2, d.y * 8), d.z * 12);
      }
    } else {
      // mantle finished: step forward onto the roof with a bit of momentum
      this.state = 'ground'; this.grounded = true;
      this.vel.set(Math.sin(this.yaw) * 3.5, 0, Math.cos(this.yaw) * 3.5);
    }
  }

  // ───────── main update ─────────
  update(dt: number, inp: Input, camYaw: number, lock: ZipLock, camFwd: THREE.Vector3) {
    this.coyote = Math.max(0, this.coyote - dt);
    this.jumpBuf = Math.max(0, this.jumpBuf - dt);
    this.zipBuffer = Math.max(0, this.zipBuffer - dt);
    this.noAttach = Math.max(0, this.noAttach - dt);
    this.swingCd = Math.max(0, this.swingCd - dt);
    if (inp.zipPressed) this.zipBuffer = 0.45;
    if (inp.jumpPressed) this.jumpBuf = JUMP_BUFFER;
    this.refreshNear(this.vel.length() * dt + 2);

    const mv = inp.getMove();
    const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
    const wx = rx * mv.x + fx * mv.y, wz = rz * mv.x + fz * mv.y;
    const mlen = Math.hypot(wx, wz);

    // fire zip (also chains from the tail of a zip)
    if (this.zipBuffer > 0 && lock.valid && this.state !== 'mantle' && this.state !== 'swing' && (this.state !== 'zip' || this.tween.t >= 0.55)) {
      if (this.state === 'zip') this.silk.release();
      this.startZip(lock);
    }

    // silk swing: hold to attach ahead and above
    if (inp.isSwingHeld() && this.swingCd <= 0 && (this.state === 'air' || this.state === 'glide' || this.state === 'dive' ||
      this.state === 'wallrun' || this.state === 'crawl' || (this.state === 'ground' && inp.swingPressed))) {
      this.tryStartSwing(camFwd, inp.swingPressed);
    }

    switch (this.state) {
      case 'zip': case 'mantle': this.updateTween(dt, inp); break;
      case 'crawl': this.updateCrawl(dt, inp, mv.x, mv.y); break;
      case 'wallrun': this.updateWallrun(dt, inp, wx, wz); break;
      case 'glide': this.updateGlide(dt, inp, wx, wz, mlen); break;
      case 'swing': this.updateSwing(dt, inp, wx, wz); break;
      case 'dive': this.updateDive(dt, inp, wx, wz); break;
      default: this.updateFree(dt, inp, wx, wz, mlen); break;
    }

    const lim = this.world.bounds;
    this.pos.x = THREE.MathUtils.clamp(this.pos.x, -lim, lim);
    this.pos.z = THREE.MathUtils.clamp(this.pos.z, -lim, lim);
    if (this.pos.y < -5) this.respawn();
    this.syncVisual(dt);
  }

  // ───────── swing ─────────
  private tryStartSwing(camFwd: THREE.Vector3, pressed: boolean) {
    const c = this.center;
    const hv = this.hSpeed > 4 ? this.tmpV.set(this.vel.x, 0, this.vel.z).normalize() : null;
    const fwd = new THREE.Vector3(camFwd.x, 0, camFwd.z).normalize();
    if (hv) fwd.lerp(hv, 0.35).normalize();
    if (!findAnchor(this.world, c, fwd, this.anchor)) {
      if (pressed) this.events.push('swing-miss');
      return;
    }
    if (this.state === 'ground') { this.vel.y = 9; this.pos.y += 0.05; }
    if (this.state === 'crawl' || this.state === 'wallrun') {
      const n = this.wallN;
      this.vel.x += n.x * 4; this.vel.z += n.z * 4; this.vel.y = Math.max(this.vel.y, 4);
      if (this.state === 'wallrun') { this.vel.x += this.wrT.x * this.wrS; this.vel.z += this.wrT.z * this.wrS; }
      this.noAttach = 0.3;
      this.wallBox = null;
    }
    const d = this.anchor.distanceTo(c);
    this.ropeL = d;
    this.ropeL0 = Math.max(5, Math.min(d * 0.97, this.anchor.y - 5.2));
    this.state = 'swing'; this.grounded = false; this.liftActive = false;
    this.swingDir.set(fwd.x, fwd.z).normalize();
    this.silk.begin(this.anchor, this.handPos());
    this.events.push('swing');
  }

  private releaseSwing(jump: boolean) {
    this.silk.release();
    const sp = this.speed;
    if (sp > 8) this.vel.multiplyScalar(1.07);
    this.vel.y += (this.vel.y > -2 ? 4.5 : 1.5) + (jump ? 5 : 0);
    this.state = 'air';
    this.swingCd = 0.12;
    this.noAttach = 0.2;
    this.events.push(sp > 14 ? 'launch' : 'release');
  }

  private updateSwing(dt: number, inp: Input, wx: number, wz: number) {
    if (!inp.isSwingHeld() || inp.jumpPressed) { this.releaseSwing(inp.jumpPressed); return; }
    const A = this.anchor, v = this.vel;
    v.y -= SWING_G * dt;
    v.x += wx * 9 * dt; v.z += wz * 9 * dt;
    // steer the swing heading with input; damp sideways drift so arcs run along the street
    if (wx * wx + wz * wz > 0.01) {
      const cur = Math.atan2(this.swingDir.x, this.swingDir.y), want = Math.atan2(wx, wz);
      const a = lerpAngle(cur, want, dt * 1.6);
      this.swingDir.set(Math.sin(a), Math.cos(a));
    }
    const px = -this.swingDir.y, pz = this.swingDir.x;
    const lat = v.x * px + v.z * pz;
    v.x -= px * lat * Math.min(1, 1.6 * dt); v.z -= pz * lat * Math.min(1, 1.6 * dt);
    const c = this.center;
    const rel = this.tmpV.subVectors(c, A);
    const d = rel.length();
    const n = rel.multiplyScalar(1 / d);
    const cosB = -n.y;  // 1 at the bottom of the arc
    const hs = Math.hypot(v.x, v.z);
    if (cosB > 0.75 && hs > 2) {
      const boost = 17 * (cosB - 0.75) / 0.25;
      v.x += (v.x / hs) * boost * dt; v.z += (v.z / hs) * boost * dt;
    }
    v.multiplyScalar(1 - 0.03 * dt);
    const sp = v.length();
    if (sp > SWING_MAX) v.multiplyScalar(SWING_MAX / sp);
    // reel the rope in toward its working length (keeps arcs clear of the street)
    this.ropeL = approach(this.ropeL, this.ropeL0, 24 * dt);

    const pvx = v.x, pvz = v.z, pvy = v.y;
    this.moveH(v.x * dt, v.z * dt, false);
    const landed = this.moveY(v.y * dt);
    // pendulum constraint (inextensible silk)
    const c2 = this.center;
    const r2 = this.tmpV.subVectors(c2, A);
    const d2 = r2.length();
    if (d2 > this.ropeL) {
      r2.multiplyScalar(1 / d2);
      this.pos.x = A.x + r2.x * this.ropeL; this.pos.y = A.y + r2.y * this.ropeL - H / 2; this.pos.z = A.z + r2.z * this.ropeL;
      if (this.anyOverlap()) { this.pos.set(c2.x, c2.y - H / 2, c2.z); }
      const vr = v.dot(r2);
      if (vr > 0) v.addScaledVector(r2, -vr);
    }
    if (hs > 1) this.yaw = lerpAngle(this.yaw, Math.atan2(v.x, v.z), dt * 8);
    if (landed && this.ropeL <= this.ropeL0 + 0.3 && v.y <= 0.1) { this.silk.release(); this.state = 'ground'; this.grounded = true; this.events.push('land'); return; }
    if (this.hitClimb && this.wallContact(pvx, pvz, pvy)) { this.silk.release(); return; }
    // swung over the top: let go
    if (this.center.y > A.y - 0.4) this.releaseSwing(false);
  }

  // ───────── ground / air ─────────
  private updateFree(dt: number, inp: Input, wx: number, wz: number, mlen: number) {
    const world = this.world;
    const wasAir = !this.grounded;
    if (inp.glidePressed) {
      if (this.state === 'air') { this.enterGlide(); return this.updateGlide(dt, inp, wx, wz, mlen, true); }
      if (this.state === 'ground' && world.ventAt(this.pos.x, this.pos.y, this.pos.z) > 0.05) {
        this.vel.y = 5; this.grounded = false; this.enterGlide();
        return this.updateGlide(dt, inp, wx, wz, mlen, true);
      }
    }
    if (this.state === 'air' && inp.isDiveHeld() && this.pos.y > 4) { this.state = 'dive'; this.events.push('dive'); return; }
    if (inp.crawlPressed) {
      const w = this.findNearestWall(wx, wz);
      if (w) { this.attach(w.b, w.nx, w.nz); return; }
    }
    // ledge mantle from the air: hands reach a roof edge in front
    if (this.state === 'air' && this.vel.y < 5 && mlen > 0.3) {
      const fxn = Math.abs(wx) > Math.abs(wz) ? Math.sign(wx) : 0, fzn = fxn === 0 ? Math.sign(wz) : 0;
      const b = this.probeWall(-fxn, -fzn, 0.4, 0.4);
      if (b && b.maxY - this.pos.y > 0.5 && b.maxY - this.pos.y < 2.0 && this.tryMantle(b, -fxn, -fzn)) return;
    }

    const hv = this.tmpV.set(this.vel.x, 0, this.vel.z);
    const hs = hv.length();
    const ix = wx * RUN_MAX, iz = wz * RUN_MAX;
    if (this.grounded) {
      if (hs > RUN_MAX + 0.5) {
        // carry landing momentum: steer, then bleed off toward run speed
        if (mlen > 0.1) {
          const cur = Math.atan2(this.vel.x, this.vel.z), want = Math.atan2(wx, wz);
          const a = lerpAngle(cur, want, dt * 4.5);
          const ns = Math.max(RUN_MAX, hs - MOMENTUM_DECAY * dt);
          this.vel.x = Math.sin(a) * ns; this.vel.z = Math.cos(a) * ns;
        } else {
          const ns = Math.max(0, hs - MOMENTUM_DECAY * 2.2 * dt);
          this.vel.x *= ns / hs; this.vel.z *= ns / hs;
        }
      } else {
        const acc = mlen > 0.1 ? GROUND_ACCEL : GROUND_DECEL;
        const dvx = ix - this.vel.x, dvz = iz - this.vel.z;
        const dl = Math.hypot(dvx, dvz), st = acc * dt;
        if (dl <= st) { this.vel.x = ix; this.vel.z = iz; } else { this.vel.x += dvx / dl * st; this.vel.z += dvz / dl * st; }
      }
    } else {
      // air control that never kills momentum
      const cap = Math.max(hs, RUN_MAX);
      this.vel.x += wx * AIR_ACCEL * dt; this.vel.z += wz * AIR_ACCEL * dt;
      const ns = Math.hypot(this.vel.x, this.vel.z);
      if (ns > cap) { this.vel.x *= cap / ns; this.vel.z *= cap / ns; }
      if (ns > RUN_MAX) { const k = 1 - 0.04 * dt; this.vel.x *= k; this.vel.z *= k; }
    }

    if (this.jumpBuf > 0 && (this.grounded || this.coyote > 0)) {
      this.vel.y = JUMP + Math.min(3, hs * 0.08);
      this.grounded = false; this.coyote = 0; this.jumpBuf = 0;
      this.events.push('jump');
    }
    const g = this.vel.y > 0 ? (inp.isJumpHeld() ? G_UP : G_CUT) : G_DOWN;
    this.vel.y = Math.max(-MAX_FALL, this.vel.y - g * dt);

    const pvx = this.vel.x, pvz = this.vel.z, pvy = this.vel.y;
    this.moveH(this.vel.x * dt, this.vel.z * dt, this.grounded);
    const landed = this.moveY(this.vel.y * dt);
    if (landed && wasAir) {
      this.impact = -pvy;
      if (-pvy > 17) this.events.push('land-hard'); else if (-pvy > 7) this.events.push('land');
    }
    if (!landed && this.grounded) this.coyote = COYOTE;
    this.grounded = landed;
    this.state = landed ? 'ground' : 'air';

    // walls: airborne contact attaches (wall-run if fast & glancing), on the ground push into it briefly
    if (this.hitClimb) {
      if (this.state === 'air' && (mlen > 0.2 || Math.hypot(pvx, pvz) > 7)) { if (this.wallContact(pvx, pvz, pvy)) return; }
      if (this.state === 'ground' && mlen > 0.5) {
        this.pushTime += dt;
        if (this.pushTime > 0.18 || Math.hypot(pvx, pvz) > RUN_MAX * 0.85) {
          if (this.wallContact(pvx, pvz, 4)) return;
        }
      }
    } else this.pushTime = 0;

    if (mlen > 0.15 && this.grounded) this.yaw = lerpAngle(this.yaw, Math.atan2(wx, wz), dt * 12);
    else if (Math.hypot(this.vel.x, this.vel.z) > 2) this.yaw = lerpAngle(this.yaw, Math.atan2(this.vel.x, this.vel.z), dt * 6);
  }

  private tryMantle(b: Box, nx: number, nz: number): boolean {
    const tgt = new THREE.Vector3(this.pos.x - nx * 0.7, b.maxY, this.pos.z - nz * 0.7);
    const save = this.pos.clone();
    this.pos.set(tgt.x, tgt.y + 0.02, tgt.z);
    const blocked = this.anyOverlap();
    this.pos.copy(save);
    if (blocked) return false;
    this.yaw = Math.atan2(-nx, -nz);
    this.startMantle(tgt);
    return true;
  }

  // ───────── dive ─────────
  private updateDive(dt: number, inp: Input, wx: number, wz: number) {
    const v = this.vel;
    let hs = Math.hypot(v.x, v.z);
    const fx = hs > 0.5 ? v.x / hs : Math.sin(this.yaw), fz = hs > 0.5 ? v.z / hs : Math.cos(this.yaw);
    // how close is the ground (or a roof) below?
    const o = this.center;
    const below = this.world.raycast(o, this.tmpV.set(0, -1, 0), 40, this.down) ? this.down.t : 40;
    const pull = !inp.isDiveHeld() || (below < 4.5 + Math.max(0, -v.y) * 0.12);
    if (pull || inp.glidePressed) {
      // convert height (vertical speed) into forward speed
      hs = Math.min(42, hs + Math.max(0, -v.y) * 0.75);
      v.x = fx * hs; v.z = fz * hs; v.y = 2.5;
      if (inp.glidePressed) { this.enterGlide(); this.glideS = Math.max(GLIDE_SPEED, hs * 0.8); }
      else this.state = 'air';
      this.events.push('pullout');
      return;
    }
    v.y = Math.max(-62, v.y - 46 * dt);
    v.x += (fx * 7 + wx * 10) * dt; v.z += (fz * 7 + wz * 10) * dt;
    const pvx = v.x, pvz = v.z, pvy = v.y;
    this.moveH(v.x * dt, v.z * dt, false);
    const landed = this.moveY(v.y * dt);
    if (hs > 1) this.yaw = lerpAngle(this.yaw, Math.atan2(v.x, v.z), dt * 5);
    if (landed) { this.state = 'ground'; this.grounded = true; this.impact = -pvy; this.events.push('land-hard'); return; }
    if (this.hitClimb) this.wallContact(pvx, pvz, pvy);
  }

  // ───────── glide ─────────
  private enterGlide() {
    this.state = 'glide';
    const hs = this.hSpeed;
    if (hs > 1) this.glideDir.set(this.vel.x / hs, this.vel.z / hs); else this.glideDir.set(Math.sin(this.yaw), Math.cos(this.yaw));
    this.glideS = Math.max(GLIDE_SPEED * 0.8, hs);
    this.events.push('glide');
  }

  private updateGlide(dt: number, inp: Input, wx: number, wz: number, mlen: number, fresh = false) {
    if (!fresh && (inp.jumpPressed || inp.glidePressed)) { this.state = 'air'; this.liftActive = false; return; }
    if (!fresh && inp.isDiveHeld()) { this.state = 'dive'; this.liftActive = false; this.events.push('dive'); return; }
    const lift = this.world.ventAt(this.pos.x, this.pos.y, this.pos.z);
    this.liftActive = lift > 0.05;
    if (mlen > 0.1) {
      const cur = Math.atan2(this.glideDir.x, this.glideDir.y), want = Math.atan2(wx, wz);
      const a = lerpAngle(cur, want, dt * 2.6);
      this.glideDir.set(Math.sin(a), Math.cos(a));
    }
    const colSlow = 1 - 0.72 * Math.min(1, lift * 1.4);
    const target = (mlen < 0.1 ? GLIDE_SPEED * 0.75 : GLIDE_SPEED) * colSlow;
    this.glideS = approach(this.glideS, target, (this.glideS > target ? 3 : 8) * dt);
    let tx = this.glideDir.x * this.glideS, tz = this.glideDir.y * this.glideS;
    if (mlen < 0.1 && this.liftActive) {
      const v = this.world.ventNear(this.pos.x, this.pos.z);
      if (v) { tx += (v.x - this.pos.x) * 1.2; tz += (v.z - this.pos.z) * 1.2; }
    }
    const dvx = tx - this.vel.x, dvz = tz - this.vel.z, dl = Math.hypot(dvx, dvz), st = 20 * dt;
    if (dl <= st) { this.vel.x = tx; this.vel.z = tz; } else { this.vel.x += dvx / dl * st; this.vel.z += dvz / dl * st; }
    const vt = this.liftActive ? Math.max(GLIDE_FALL, 9.5 * lift) : GLIDE_FALL;
    this.vel.y = approach(this.vel.y, vt, (this.vel.y > vt ? 9 : 26) * dt);

    const pvx = this.vel.x, pvz = this.vel.z, pvy = this.vel.y;
    this.moveH(this.vel.x * dt, this.vel.z * dt, false);
    const landed = this.moveY(this.vel.y * dt);
    this.yaw = lerpAngle(this.yaw, Math.atan2(this.vel.x, this.vel.z), dt * 6);
    if (landed) { this.grounded = true; this.state = 'ground'; this.liftActive = false; this.events.push('land'); return; }
    if (this.hitClimb && this.wallContact(pvx, pvz, pvy)) { this.liftActive = false; return; }
    if (this.hitFlag) { this.state = 'air'; this.liftActive = false; }
  }

  // ───────── wall-run ─────────
  private updateWallrun(dt: number, inp: Input, wx: number, wz: number) {
    const n = this.wallN, t = this.wrT;
    this.wrTime += dt;
    if (inp.jumpPressed) {
      this.detachToAir(n.x * 7 + t.x * this.wrS * 0.85, 10, n.z * 7 + t.z * this.wrS * 0.85, 0.3);
      this.yaw = Math.atan2(this.vel.x, this.vel.z);
      this.events.push('walljump');
      return;
    }
    if (wx * n.x + wz * n.z > 0.7) { this.detachToAir(t.x * this.wrS + n.x * 3, this.vel.y, t.z * this.wrS + n.z * 3, 0.3); return; }
    const along = wx * t.x + wz * t.z;
    this.wrS = along > 0.3 ? Math.max(this.wrS - 1.0 * dt, 10.5) : this.wrS - 5 * dt;
    if (along < -0.5) this.wrS -= 10 * dt;
    this.vel.y = Math.max(-5, this.vel.y - 10 * dt);
    if (this.wrS < 5 || this.wrTime > 3.2) { this.attach(this.wallBox!, n.x, n.z, Math.max(0, this.vel.y)); return; }

    const prev = this.wallBox!;
    this.vel.x = t.x * this.wrS; this.vel.z = t.z * this.wrS;
    this.moveH(this.vel.x * dt, this.vel.z * dt, false);
    // inside corner: a wall ahead becomes the new running wall
    if (this.hitClimb && this.hitBox && (this.hitN.x !== n.x || this.hitN.z !== n.z)) {
      const nn = { x: this.hitN.x, z: this.hitN.z };
      this.wallBox = this.hitBox; this.wrT.x = n.x; this.wrT.z = n.z; this.wallN.x = nn.x; this.wallN.z = nn.z;
      this.yaw = Math.atan2(this.wrT.x, this.wrT.z);
      return;
    }
    const landed = this.moveY(this.vel.y * dt);
    if (landed) { this.state = 'ground'; this.grounded = true; this.wallBox = null; return; }
    const nb = this.probeWall(n.x, n.z, 0.35);
    if (nb) { this.wallBox = nb; this.snapToWall(); }
    else {
      // outer corner: wrap around and keep running on the next face
      this.refreshNear(2);
      if (this.pos.y + H / 2 < prev.maxY - 0.3) { this.startWrap(prev, { x: n.x, z: n.z }, { x: t.x, z: t.z }, 'wallrun'); return; }
      this.detachToAir(t.x * this.wrS, Math.max(this.vel.y, 3), t.z * this.wrS, 0.2);
      return;
    }
    // mantle if running past the top of a lower wall
    if (this.pos.y + 0.6 > nb.maxY) this.tryMantle(nb, n.x, n.z);
  }

  // ───────── wall climb ─────────
  private updateCrawl(dt: number, inp: Input, mx: number, my: number) {
    const n = this.wallN;
    if (inp.jumpPressed) {
      const rx = n.z, rz = -n.x;
      this.detachToAir(n.x * 6.5 + rx * mx * 6, 9.5 + Math.max(0, my) * 1.5, n.z * 6.5 + rz * mx * 6, 0.3);
      this.yaw = Math.atan2(this.vel.x, this.vel.z);
      this.events.push('walljump');
      return;
    }
    if (inp.crawlPressed) { this.detachToAir(n.x * 1.5, 0, n.z * 1.5, 0.3); return; }
    if (inp.glidePressed) {
      this.detachToAir(n.x * 4, 1, n.z * 4, 0.3);
      this.yaw = Math.atan2(n.x, n.z);
      this.enterGlide();
      return;
    }
    const rx = n.z, rz = -n.x;
    // momentum on the wall: run-up boost decays toward the input-driven climb speed
    const tu = mx * CRAWL, tv = my * CRAWL;
    this.cu = approach(this.cu, tu, 16 * dt);
    this.cv = approach(this.cv, tv, (this.cv > CRAWL ? 9 : 16) * dt);

    // mantle onto the roof when the hands reach the ledge
    if (this.cv > 0.5 && this.wallBox && this.wallBox.maxY - this.pos.y <= 1.4) {
      if (this.tryMantle(this.wallBox, n.x, n.z)) return;
    }

    const prevBox = this.wallBox;
    this.moveH(rx * this.cu * dt, rz * this.cu * dt, false);
    // inside corner: slide onto the adjacent wall
    if (this.hitClimb && this.hitBox && (this.hitN.x !== n.x || this.hitN.z !== n.z) && Math.abs(this.hitN.x) + Math.abs(this.hitN.z) > 0) {
      const ku = this.cu, kv = this.cv;
      this.attach(this.hitBox, this.hitN.x, this.hitN.z);
      this.cu = -ku; this.cv = kv;
      return;
    }
    const landed = this.moveY(this.cv * dt);
    if (landed && this.cv < 0) { this.grounded = true; this.state = 'ground'; this.wallBox = null; this.noAttach = 0.25; return; }

    const nb = this.probeWall(n.x, n.z, 0.3);
    if (nb) { this.wallBox = nb; this.snapToWall(); return; }

    // lost the wall sideways: wrap smoothly around the outer corner
    if (Math.abs(this.cu) > 0.3 && prevBox) {
      const s = this.cu > 0 ? 1 : -1;
      this.startWrap(prevBox, { x: n.x, z: n.z }, { x: rx * s, z: rz * s }, 'crawl');
      return;
    }
    this.detachToAir(0, 0, 0, 0.2);
  }

  // ───────── visuals ─────────
  private qa = new THREE.Quaternion();
  private qy = new THREE.Quaternion();
  private upT = new THREE.Vector3();
  private syncVisual(dt: number) {
    this.group.position.copy(this.pos);
    const up = this.upT.set(0, 1, 0);
    const f = { x: Math.sin(this.yaw), z: Math.cos(this.yaw) };
    switch (this.state) {
      case 'glide': up.set(f.x * 0.93, 0.36, f.z * 0.93); break;
      case 'dive': {
        const hs = this.hSpeed, a = THREE.MathUtils.clamp(Math.atan2(hs, this.vel.y), 1.0, 2.8);
        up.set(f.x * Math.sin(a), Math.cos(a), f.z * Math.sin(a));
        break;
      }
      case 'swing': up.subVectors(this.anchor, this.center).normalize().lerp(UP, 0.25); break;
      case 'zip': up.set(f.x * 0.6, 0.8, f.z * 0.6); break;
      case 'wallrun': up.set(this.wallN.x * 0.55, 1, this.wallN.z * 0.55); break;
      case 'crawl': up.set(-this.wallN.x * 0.12, 1, -this.wallN.z * 0.12); break;
      case 'air': up.set(this.vel.x * 0.012, 1, this.vel.z * 0.012); break;
      case 'ground': { const hs = this.hSpeed; up.set(f.x * hs * 0.008, 1, f.z * hs * 0.008); break; }
    }
    up.normalize();
    this.qy.setFromAxisAngle(UP, this.yaw);
    this.qa.setFromUnitVectors(UP, up).multiply(this.qy);
    this.visQ.slerp(this.qa, Math.min(1, dt * (this.state === 'swing' ? 9 : 12)));
    this.pivot.quaternion.copy(this.visQ);
    this.silk.update(dt, this.handPos());
  }
}
