import * as THREE from 'three';
import { Box, RayHit, makeHit, rayBox } from './collision';

export interface Vent {
  x: number; z: number; baseY: number; height: number; radius: number;
}

const CELL = 16;

/** Collision world: AABB colliders in a uniform grid, plus heat vents. */
export class World {
  boxes: Box[] = [];
  vents: Vent[] = [];
  group = new THREE.Group();
  spawn = new THREE.Vector3(0, 0, 0);
  spawnYaw = Math.PI;
  bounds = 300;
  private always: Box[] = [];
  private grid = new Map<number, Box[]>();
  private stamp = new Map<Box, number>();
  private qid = 0;
  private tmp = makeHit();
  private qbuf: Box[] = [];

  private key(ix: number, iz: number) { return (ix + 512) * 1024 + (iz + 512); }

  addBox(minX: number, minY: number, minZ: number, maxX: number, maxY: number, maxZ: number, climb: boolean): Box {
    const b: Box = { minX, minY, minZ, maxX, maxY, maxZ, climb };
    this.boxes.push(b);
    if (maxX - minX > 200 || maxZ - minZ > 200) { this.always.push(b); return b; }
    for (let ix = Math.floor(minX / CELL); ix <= Math.floor(maxX / CELL); ix++) {
      for (let iz = Math.floor(minZ / CELL); iz <= Math.floor(maxZ / CELL); iz++) {
        const k = this.key(ix, iz);
        let l = this.grid.get(k);
        if (!l) { l = []; this.grid.set(k, l); }
        l.push(b);
      }
    }
    return b;
  }

  /** Boxes overlapping an XZ rectangle (shared buffer unless `out` is given). */
  query(minX: number, minZ: number, maxX: number, maxZ: number, out: Box[] = this.qbuf): Box[] {
    out.length = 0;
    const id = ++this.qid;
    for (const b of this.always) out.push(b);
    const x0 = Math.floor(minX / CELL), x1 = Math.floor(maxX / CELL);
    const z0 = Math.floor(minZ / CELL), z1 = Math.floor(maxZ / CELL);
    for (let ix = x0; ix <= x1; ix++) {
      for (let iz = z0; iz <= z1; iz++) {
        const l = this.grid.get(this.key(ix, iz));
        if (!l) continue;
        for (const b of l) {
          if (this.stamp.get(b) === id) continue;
          this.stamp.set(b, id);
          if (b.maxX < minX || b.minX > maxX || b.maxZ < minZ || b.minZ > maxZ) continue;
          out.push(b);
        }
      }
    }
    return out;
  }

  /** Nearest ray hit against all colliders (ground included). */
  raycast(o: THREE.Vector3, d: THREE.Vector3, maxT: number, out: RayHit): boolean {
    const ex = o.x + d.x * maxT, ez = o.z + d.z * maxT;
    const list = this.query(Math.min(o.x, ex) - 0.5, Math.min(o.z, ez) - 0.5, Math.max(o.x, ex) + 0.5, Math.max(o.z, ez) + 0.5);
    let best = maxT, found = false;
    const t = this.tmp;
    for (const b of list) {
      if (rayBox(o.x, o.y, o.z, d.x, d.y, d.z, b, best, t)) {
        best = t.t; found = true;
        out.t = t.t; out.nx = t.nx; out.ny = t.ny; out.nz = t.nz; out.box = b;
      }
    }
    return found;
  }

  /** Vent whose column footprint contains (x,z), if any. */
  ventNear(x: number, z: number): Vent | null {
    for (const v of this.vents) {
      const dx = x - v.x, dz = z - v.z;
      if (dx * dx + dz * dz <= v.radius * v.radius) return v;
    }
    return null;
  }

  /** 0..1 rising-air strength at a point. */
  ventAt(x: number, y: number, z: number): number {
    for (const v of this.vents) {
      const dx = x - v.x, dz = z - v.z;
      const d2 = dx * dx + dz * dz;
      if (d2 > v.radius * v.radius) continue;
      const h = y - v.baseY;
      if (h < -1 || h > v.height) continue;
      const radial = 1 - 0.45 * (d2 / (v.radius * v.radius));
      const f = THREE.MathUtils.smoothstep(h, v.height * 0.62, v.height);
      return radial * (1 - f);
    }
    return 0;
  }
}
