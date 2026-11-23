import * as THREE from 'three';
import type { World } from '../world/world';
import type { Box } from '../world/collision';
import type { Input } from '../input/input';
import type { Silk } from './silk';
import { R, H, ZipLock } from './zipAim';

export type PState = 'ground' | 'air' | 'glide' | 'crawl' | 'zip' | 'mantle';

const RUN = 8.5;
const JUMP = 9.2;
const GRAV = 26;
const STEP = 0.55;
const CRAWL = 5.5;
const ZIP_SPEED = 46;
const EPS = 1e-4;
const GLIDE_SPEED = 10.5;
const GLIDE_FALL = -2.4;

const approach = (v: number, t: number, d: number) => (v < t ? Math.min(t, v + d) : Math.max(t, v - d));
const lerpAngle = (a: number, b: number, t: number) => {
  let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  return a + d * Math.min(1, t);
};

interface Tween {
  kind: 'zip' | 'mantle' | 'wrap';
  t: number; dur: number; arc: number;
  start: THREE.Vector3; end: THREE.Vector3;
  wall: boolean; nx: number; nz: number; box: Box | null;
}

export class Player {
  pos = new THREE.Vector3();          // feet position
  vel = new THREE.Vector3();
  state: PState = 'air';
  grounded = false;
  yaw = 0;
  wallN = { x: 0, z: 1 };
  wallBox: Box | null = null;
  liftActive = false;
  readonly group = new THREE.Group();
  private body: THREE.Mesh;
  private bodyMat: THREE.MeshStandardMaterial;
  private tilt = 0;
  private coyote = 0;
  private zipBuffer = 0;
  private noAttach = 0;
  private pushTime = 0;
  private hitClimb = false;
  private hitFlag = false;
  private tween: Tween = {
    kind: 'zip', t: 0, dur: 1, arc: 0, start: new THREE.Vector3(), end: new THREE.Vector3(),
    wall: false, nx: 0, nz: 0, box: null,
  };
  private tmpHand = new THREE.Vector3();
  private time = 0;

  constructor(private world: World, private silk: Silk, scene: THREE.Scene) {
    this.bodyMat = new THREE.MeshStandardMaterial({ color: 0x0a0e24, roughness: 0.55, metalness: 0.2, emissive: 0x000000 });
    this.body = new THREE.Mesh(new THREE.CapsuleGeometry(R, H - 2 * R, 4, 10), this.bodyMat);
    this.body.position.y = H / 2;
    this.body.castShadow = true;
    // violet visor / facing marker (+Z is forward)
    const accent = new THREE.MeshBasicMaterial({ color: 0xa066ff });
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.13, 0.2), accent);
    visor.position.set(0, 0.5, R - 0.06);
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.1), accent);
    chest.position.set(0, 0.05, R - 0.01);
    this.body.add(visor, chest);
    this.group.add(this.body);
    scene.add(this.group);
    this.respawn();
  }

  respawn() {
    this.pos.copy(this.world.spawn); this.pos.y = 0.5;
    this.vel.set(0, 0, 0);
    this.state = 'air'; this.yaw = Math.PI;
  }

  get stateLabel(): string {
    switch (this.state) {
      case 'ground': return 'Grounded';
      case 'air': return 'Airborne';
      case 'glide': return this.liftActive ? 'Vent lift' : 'Gliding';
      case 'crawl': return 'Crawling';
      case 'zip': return 'Zipping';
      case 'mantle': return 'Mantling';
    }
  }

  get center(): THREE.Vector3 { return this.tmpHand.set(this.pos.x, this.pos.y + H / 2, this.pos.z); }

  // ───────── collision helpers ─────────
  private overlap(b: Box) {
    const p = this.pos;
    return p.x - R < b.maxX && p.x + R > b.minX && p.z - R < b.maxZ && p.z + R > b.minZ && p.y < b.maxY && p.y + H > b.minY;
  }
  private anyOverlap(): Box | null {
    for (const b of this.world.boxes) if (this.overlap(b)) return b;
    return null;
  }

  private moveH(dx: number, dz: number, canStep: boolean) {
    this.hitFlag = false; this.hitClimb = false;
    const p = this.pos;
    for (let axis = 0; axis < 2; axis++) {
      const d = axis === 0 ? dx : dz;
      if (d === 0) continue;
      if (axis === 0) p.x += d; else p.z += d;
      for (const b of this.world.boxes) {
        if (!this.overlap(b)) continue;
        if (canStep && b.maxY > p.y && b.maxY - p.y <= STEP) {
          const oy = p.y; p.y = b.maxY;
          if (!this.anyOverlap()) continue;
          p.y = oy;
        }
        if (axis === 0) { p.x = d > 0 ? b.minX - R - EPS : b.maxX + R + EPS; this.vel.x = 0; }
        else { p.z = d > 0 ? b.minZ - R - EPS : b.maxZ + R + EPS; this.vel.z = 0; }
        this.hitFlag = true;
        if (b.climb) this.hitClimb = true;
      }
    }
  }

  /** returns true if landed on something */
  private moveY(dy: number): boolean {
    const p = this.pos;
    let landed = false;
    p.y += dy;
    for (const b of this.world.boxes) {
      if (!this.overlap(b)) continue;
      if (dy <= 0) { p.y = b.maxY; this.vel.y = 0; landed = true; }
      else { p.y = b.minY - H - EPS; this.vel.y = 0; }
    }
    return landed;
  }

  // ───────── wall probing ─────────
  private probeWall(nx: number, nz: number, slack: number): Box | null {
    const p = this.pos, cy = p.y + H / 2;
    let best: Box | null = null, bestGap = Infinity;
    for (const b of this.world.boxes) {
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

  /** Wall the player is pushing into (wx,wz = world move vector). */
  private findPushWall(wx: number, wz: number, minDot: number, slack: number) {
    const l = Math.hypot(wx, wz);
    if (l < 0.2) return null;
    let best: { b: Box; nx: number; nz: number } | null = null, bd = minDot;
    for (const [nx, nz] of Player.NORMALS) {
      const d = (-nx * wx - nz * wz) / l;
      if (d <= bd) continue;
      const b = this.probeWall(nx, nz, slack);
      if (b) { best = { b, nx, nz }; bd = d; }
    }
    return best;
  }

  private findNearestWall(wx: number, wz: number) {
    let best: { b: Box; nx: number; nz: number } | null = null, bs = -Infinity;
    for (const [nx, nz] of Player.NORMALS) {
      const b = this.probeWall(nx, nz, 0.7);
      if (!b) continue;
      const score = -(nx * wx + nz * wz) * 0.3 + Math.random() * 1e-6;
      const gap = nz === 1 ? this.pos.z - R - b.maxZ : nz === -1 ? b.minZ - this.pos.z - R : nx === 1 ? this.pos.x - R - b.maxX : b.minX - this.pos.x - R;
      const s = score - gap;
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

  private attach(b: Box, nx: number, nz: number) {
    this.state = 'crawl';
    this.wallBox = b; this.wallN.x = nx; this.wallN.z = nz;
    this.vel.set(0, 0, 0);
    this.grounded = false; this.liftActive = false;
    this.yaw = Math.atan2(-nx, -nz);
    this.pushTime = 0;
    this.snapToWall();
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
    t.dur = Math.max(0.16, dist / ZIP_SPEED);
    t.arc = Math.min(2, dist * 0.04);
    t.wall = lock.wall; t.nx = lock.normal.x; t.nz = lock.normal.z; t.box = lock.box;
    this.state = 'zip'; this.zipBuffer = 0;
    this.vel.set(0, 0, 0); this.grounded = false; this.wallBox = null; this.liftActive = false;
    this.yaw = Math.atan2(t.end.x - t.start.x, t.end.z - t.start.z);
    this.silk.begin(lock.point, this.handPos());
  }

  private handPos() { return new THREE.Vector3(this.pos.x, this.pos.y + 1.3, this.pos.z); }

  private startTween(kind: 'mantle' | 'wrap', end: THREE.Vector3, dur: number, arc: number, nx: number, nz: number, box: Box | null) {
    const t = this.tween;
    t.kind = kind; t.t = 0; t.dur = dur; t.arc = arc;
    t.start.copy(this.pos); t.end.copy(end);
    t.wall = kind === 'wrap'; t.nx = nx; t.nz = nz; t.box = box;
    this.state = 'mantle';
    this.vel.set(0, 0, 0);
  }

  private updateTween(dt: number, inp: Input) {
    const t = this.tween;
    if (t.kind === 'zip' && inp.jumpPressed) {
      // jump cancels a zip and keeps the momentum
      const dir = new THREE.Vector3().subVectors(t.end, t.start).normalize();
      this.silk.release();
      this.detachToAir(dir.x * 16, dir.y * 12 + 5, dir.z * 16, 0.25);
      return;
    }
    t.t = Math.min(1, t.t + dt / t.dur);
    this.pos.lerpVectors(t.start, t.end, t.t);
    this.pos.y += Math.sin(Math.PI * t.t) * t.arc;
    if (t.t < 1) return;
    this.pos.copy(t.end);
    if (t.kind === 'zip') {
      this.silk.release();
      if (t.wall && t.box) this.attach(t.box, t.nx, t.nz);
      else {
        const dx = t.end.x - t.start.x, dz = t.end.z - t.start.z, l = Math.hypot(dx, dz) || 1;
        this.state = 'air'; this.vel.set(dx / l * 4, 0, dz / l * 4);
      }
    } else if (t.kind === 'wrap' && t.box) {
      this.attach(t.box, t.nx, t.nz);
    } else {
      this.state = 'air'; this.vel.set(0, 0, 0);
    }
  }

  // ───────── main update ─────────
  update(dt: number, inp: Input, camYaw: number, lock: ZipLock) {
    this.time += dt;
    this.coyote = Math.max(0, this.coyote - dt);
    this.zipBuffer = Math.max(0, this.zipBuffer - dt);
    this.noAttach = Math.max(0, this.noAttach - dt);
    if (inp.zipPressed) this.zipBuffer = 0.45;

    const mv = inp.getMove();
    const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
    const wx = rx * mv.x + fx * mv.y, wz = rz * mv.x + fz * mv.y;
    const mlen = Math.hypot(wx, wz);

    // fire zip (also chains from the tail of a zip)
    if (this.zipBuffer > 0 && lock.valid && this.state !== 'mantle' && (this.state !== 'zip' || this.tween.t >= 0.55)) {
      if (this.state === 'zip') this.silk.release();
      this.startZip(lock);
    }

    switch (this.state) {
      case 'zip': case 'mantle': this.updateTween(dt, inp); break;
      case 'crawl': this.updateCrawl(dt, inp, mv.x, mv.y); break;
      case 'glide': this.updateGlide(dt, inp, wx, wz, mlen); break;
      default: this.updateFree(dt, inp, wx, wz, mlen); break;
    }

    // keep inside the playable plate
    this.pos.x = THREE.MathUtils.clamp(this.pos.x, -280, 280);
    this.pos.z = THREE.MathUtils.clamp(this.pos.z, -280, 280);
    this.syncVisual(dt);
  }

  private updateFree(dt: number, inp: Input, wx: number, wz: number, mlen: number) {
    const world = this.world;
    // glide toggle
    if (inp.glidePressed) {
      if (this.state === 'air') { this.state = 'glide'; return this.updateGlide(dt, inp, wx, wz, mlen, true); }
      if (this.state === 'ground' && world.ventAt(this.pos.x, this.pos.y, this.pos.z) > 0.05) {
        this.vel.y = 5; this.grounded = false; this.state = 'glide';
        return this.updateGlide(dt, inp, wx, wz, mlen, true);
      }
    }
    // manual grab
    if (inp.crawlPressed) {
      const w = this.findNearestWall(wx, wz);
      if (w) { this.attach(w.b, w.nx, w.nz); return; }
    }
    // jump into wall / auto-attach in air
    if (this.noAttach <= 0 && mlen > 0.3) {
      const w = this.findPushWall(wx, wz, 0.6, this.state === 'air' ? 0.3 : 0.2);
      if (w && (this.state === 'air' || inp.jumpPressed || this.pushTime > 0.3)) { this.attach(w.b, w.nx, w.nz); return; }
    }

    const accel = this.grounded ? 75 : 26;
    const dvx = wx * RUN - this.vel.x, dvz = wz * RUN - this.vel.z;
    const dl = Math.hypot(dvx, dvz), st = accel * dt;
    if (dl <= st) { this.vel.x = wx * RUN; this.vel.z = wz * RUN; }
    else { this.vel.x += dvx / dl * st; this.vel.z += dvz / dl * st; }

    if (inp.jumpPressed && (this.grounded || this.coyote > 0)) {
      this.vel.y = JUMP; this.grounded = false; this.coyote = 0;
    }
    const g = !inp.isJumpHeld() && this.vel.y > 0 ? GRAV * 2.2 : GRAV;
    this.vel.y = Math.max(-45, this.vel.y - g * dt);

    this.moveH(this.vel.x * dt, this.vel.z * dt, this.grounded);
    const landed = this.moveY(this.vel.y * dt);
    this.grounded = landed;
    if (landed) this.coyote = 0.1;
    this.state = landed ? 'ground' : 'air';

    // pushing into a climbable wall on the ground builds up auto-attach
    if (this.hitClimb && mlen > 0.5) this.pushTime += dt; else this.pushTime = 0;

    if (mlen > 0.15) this.yaw = lerpAngle(this.yaw, Math.atan2(wx, wz), dt * 14);
  }

  private updateGlide(dt: number, inp: Input, wx: number, wz: number, mlen: number, fresh = false) {
    if (!fresh && (inp.jumpPressed || inp.glidePressed)) {
      this.state = 'air'; this.liftActive = false; return;
    }
    const lift = this.world.ventAt(this.pos.x, this.pos.y, this.pos.z);
    this.liftActive = lift > 0.05;
    // inside a heat column the hero slows down so they can ride it up; outside, full glide speed
    const colSlow = 1 - 0.72 * Math.min(1, lift * 1.4);
    let dx = wx, dz = wz, sp = GLIDE_SPEED * colSlow;
    if (mlen < 0.1) {
      dx = Math.sin(this.yaw); dz = Math.cos(this.yaw); sp = GLIDE_SPEED * 0.6 * (1 - Math.min(1, lift * 1.4));
    } else { dx /= mlen; dz /= mlen; }
    let tx = dx * sp, tz = dz * sp;
    if (mlen < 0.1 && this.liftActive) {
      // gentle pull toward the column center when hands-off
      const v = this.world.ventNear(this.pos.x, this.pos.z);
      if (v) { tx += (v.x - this.pos.x) * 1.2; tz += (v.z - this.pos.z) * 1.2; }
    }
    const dvx = tx - this.vel.x, dvz = tz - this.vel.z, dl = Math.hypot(dvx, dvz), st = 16 * dt;
    if (dl <= st) { this.vel.x = tx; this.vel.z = tz; } else { this.vel.x += dvx / dl * st; this.vel.z += dvz / dl * st; }

    const target = this.liftActive ? Math.max(GLIDE_FALL, 9 * lift) : GLIDE_FALL;
    this.vel.y = approach(this.vel.y, target, (this.vel.y > target ? 14 : 30) * dt);

    this.moveH(this.vel.x * dt, this.vel.z * dt, false);
    const landed = this.moveY(this.vel.y * dt);
    this.yaw = lerpAngle(this.yaw, Math.atan2(this.vel.x, this.vel.z), dt * 6);
    if (landed) { this.grounded = true; this.state = 'ground'; this.liftActive = false; return; }
    if (this.hitFlag) { this.state = 'air'; this.liftActive = false; }
  }

  private updateCrawl(dt: number, inp: Input, mx: number, my: number) {
    const n = this.wallN;
    if (inp.jumpPressed) {
      this.detachToAir(n.x * 6.5, 9, n.z * 6.5, 0.3);
      this.yaw = Math.atan2(n.x, n.z);
      return;
    }
    if (inp.crawlPressed) { this.detachToAir(n.x * 1.5, 0, n.z * 1.5, 0.3); return; }
    if (inp.glidePressed) {
      this.detachToAir(n.x * 4, 1, n.z * 4, 0.3);
      this.state = 'glide';
      this.yaw = Math.atan2(n.x, n.z);
      return;
    }

    // wall frame: right = (-n) x up = (nz, 0, -nx)
    const rx = n.z, rz = -n.x;
    const vx = rx * mx * CRAWL, vz = rz * mx * CRAWL, vy = my * CRAWL;

    // mantle onto the roof when the hands reach the ledge
    if (my > 0.2 && this.wallBox && this.wallBox.maxY - this.pos.y <= 1.4) {
      const tgt = new THREE.Vector3(this.pos.x - n.x * 0.65, this.wallBox.maxY, this.pos.z - n.z * 0.65);
      const save = this.pos.clone();
      this.pos.set(tgt.x, tgt.y + 0.02, tgt.z);
      const blocked = this.anyOverlap();
      this.pos.copy(save);
      if (!blocked) { this.startTween('mantle', tgt, 0.3, 0.35, n.x, n.z, null); return; }
    }

    const prevBox = this.wallBox;
    this.moveH(vx * dt, vz * dt, false);
    const landed = this.moveY(vy * dt);
    if (landed && my < 0) { this.grounded = true; this.state = 'ground'; this.wallBox = null; this.noAttach = 0.25; return; }

    const nb = this.probeWall(n.x, n.z, 0.3);
    if (nb) { this.wallBox = nb; this.snapToWall(); return; }

    // lost the wall: try to wrap around the end of the face
    if (Math.abs(mx) > 0.1 && prevBox) {
      const s = mx > 0 ? 1 : -1;
      const tx = rx * s, tz = rz * s;
      const b = prevBox;
      const faceN = n.z === 1 ? b.maxZ : n.z === -1 ? b.minZ : n.x === 1 ? b.maxX : b.minX;
      const tgt = this.pos.clone();
      if (n.x !== 0) tgt.x = faceN - n.x * 0.1; else tgt.z = faceN - n.z * 0.1;
      if (tx !== 0) tgt.x = (tx > 0 ? b.maxX : b.minX) + tx * (R + 0.02);
      else tgt.z = (tz > 0 ? b.maxZ : b.minZ) + tz * (R + 0.02);
      const save = this.pos.clone();
      this.pos.copy(tgt);
      const blocked = this.anyOverlap();
      const ok = !blocked && this.probeWall(tx, tz, 0.3) !== null;
      this.pos.copy(save);
      if (ok) { this.startTween('wrap', tgt, 0.16, 0, tx, tz, this.probeWallAt(tgt, tx, tz)); return; }
    }
    this.detachToAir(0, 0, 0, 0.2);
  }

  private probeWallAt(p: THREE.Vector3, nx: number, nz: number): Box | null {
    const save = this.pos.clone();
    this.pos.copy(p);
    const b = this.probeWall(nx, nz, 0.3);
    this.pos.copy(save);
    return b;
  }

  // ───────── visuals ─────────
  private syncVisual(dt: number) {
    this.group.position.copy(this.pos);
    this.group.rotation.y = this.yaw;
    const targetTilt = this.state === 'glide' ? 1.15 : this.state === 'zip' ? 0.7 : this.state === 'crawl' ? -0.25 : 0;
    this.tilt += (targetTilt - this.tilt) * Math.min(1, dt * 12);
    this.body.rotation.x = this.tilt;
    const em = this.state === 'crawl' ? 0x2a1466 : this.state === 'glide' ? (this.liftActive ? 0x6a3a00 : 0x1a2a5a) : this.state === 'zip' ? 0x3a2a88 : 0x000000;
    this.bodyMat.emissive.setHex(em);
    this.silk.update(dt, this.handPos());
  }
}
