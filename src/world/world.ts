import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Box, RayHit, makeHit, rayBox } from './collision';
import { makeWindowTextures } from './textures';
import type { QualitySettings } from '../quality/quality';

export interface Vent {
  x: number; z: number; baseY: number; height: number; radius: number;
}

function mulberry32(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class World {
  boxes: Box[] = [];
  vents: Vent[] = [];
  group = new THREE.Group();
  spawn = new THREE.Vector3(5, 0, 4);
  private tmp = makeHit();

  addBox(minX: number, minY: number, minZ: number, maxX: number, maxY: number, maxZ: number, climb: boolean): Box {
    const b: Box = { minX, minY, minZ, maxX, maxY, maxZ, climb };
    this.boxes.push(b);
    return b;
  }

  /** Nearest ray hit against all colliders (ground included). */
  raycast(o: THREE.Vector3, d: THREE.Vector3, maxT: number, out: RayHit): boolean {
    let best = maxT, found = false;
    const t = this.tmp;
    for (const b of this.boxes) {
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

const W = 56, D = 36, STREET = 14;
const BLOCKS: [number, number][] = [[-35, -25], [35, -25], [-35, 25], [35, 25]];
const BROWN = [0x7a4f40, 0x8a5a48, 0x66483f, 0x6a5560, 0x575a6c, 0x7d6250];
const MID = [0x4a5870, 0x3e4b61, 0x5a6075];

export function buildWorld(q: QualitySettings): World {
  const world = new World();
  const rng = mulberry32(1987);
  const tex = makeWindowTextures();

  const matCache = new Map<number, THREE.Material>();
  const wallMat = (color: number): THREE.Material => {
    let m = matCache.get(color);
    if (!m) {
      const opts = {
        color,
        map: tex?.map ?? null,
        emissive: new THREE.Color(0xffc27a),
        emissiveMap: tex?.emissive ?? null,
        emissiveIntensity: 0.9,
      };
      m = q.standardMaterials
        ? new THREE.MeshStandardMaterial({ ...opts, roughness: 0.92, metalness: 0 })
        : new THREE.MeshLambertMaterial(opts);
      matCache.set(color, m);
    }
    return m;
  };
  const plain = (color: number, emissive = 0) =>
    q.standardMaterials
      ? new THREE.MeshStandardMaterial({ color, roughness: 1, emissive })
      : new THREE.MeshLambertMaterial({ color, emissive });

  // ground
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), plain(0x15171f));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  world.group.add(ground);
  world.addBox(-400, -10, -400, 400, 0, 400, false);

  // sidewalks (one plane per block, slightly raised visually only)
  const swGeo: THREE.BufferGeometry[] = [];
  for (const [cx, cz] of BLOCKS) {
    const g = new THREE.PlaneGeometry(W + 6, D + 6);
    g.rotateX(-Math.PI / 2);
    g.translate(cx, 0.04, cz);
    swGeo.push(g);
  }
  const sw = new THREE.Mesh(mergeGeometries(swGeo)!, plain(0x3a3d4b));
  sw.receiveShadow = true;
  world.group.add(sw);

  // buildings
  const stoopGeo: THREE.BufferGeometry[] = [];
  const addBuilding = (x0: number, x1: number, z0: number, z1: number, h: number, color: number, frontDir: number, stoop: boolean) => {
    const w = x1 - x0, d = z1 - z0;
    const g = new THREE.BoxGeometry(w, h, d);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let face = 0; face < 6; face++) {
      for (let k = 0; k < 4; k++) {
        const i = face * 4 + k;
        if (face === 2 || face === 3) { uv.setXY(i, 0.01, 0.01); continue; }
        const ext = face < 2 ? d : w;
        uv.setXY(i, uv.getX(i) * ext / 16, uv.getY(i) * h / 14);
      }
    }
    const m = new THREE.Mesh(g, wallMat(color));
    m.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2);
    m.castShadow = q.shadows; m.receiveShadow = q.shadows;
    world.group.add(m);
    world.addBox(x0, 0, z0, x1, h, z1, true);

    if (stoop && w >= 6) {
      const sx = x0 + 1.6 + rng() * (w - 3.8);
      const zf = frontDir < 0 ? z0 : z1;
      // lower step, upper step against the wall
      const lo = new THREE.BoxGeometry(2.2, 0.45, 1.6);
      lo.translate(sx + 1.1, 0.225, zf + frontDir * 0.8 + frontDir * 0.8);
      const hi = new THREE.BoxGeometry(2.2, 0.9, 0.8);
      hi.translate(sx + 1.1, 0.45, zf + frontDir * 0.4);
      stoopGeo.push(lo, hi);
      const zl = zf + frontDir * 0.8;
      const zl0 = Math.min(zl, zl + frontDir * 1.6), zl1 = Math.max(zl, zl + frontDir * 1.6);
      world.addBox(sx, 0, zl0, sx + 2.2, 0.45, zl1, false);
      const zh0 = Math.min(zf, zf + frontDir * 0.8), zh1 = Math.max(zf, zf + frontDir * 0.8);
      world.addBox(sx, 0, zh0, sx + 2.2, 0.9, zh1, false);
    }
    return m;
  };

  const fillRun = (x0: number, x1: number, z0: number, z1: number, frontDir: number) => {
    let x = x0;
    while (x1 - x > 0.5) {
      let w = 6 + rng() * 3;
      if (x1 - x - w < 5) w = x1 - x;
      const h = 12 + rng() * 4;
      addBuilding(x, x + w, z0, z1, h, BROWN[Math.floor(rng() * BROWN.length)], frontDir, rng() < 0.6);
      x += w;
    }
  };

  let rooftopVent = false;
  BLOCKS.forEach(([cx, cz], bi) => {
    const rows: { z0: number; z1: number; front: number }[] = [
      { z0: cz - D / 2, z1: cz - 4, front: -1 },
      { z0: cz + 4, z1: cz + D / 2, front: 1 },
    ];
    rows.forEach((row, ri) => {
      const xs = cx - W / 2, xe = cx + W / 2;
      const hasMid = ri === bi % 2;
      if (hasMid) {
        const ms = xs + 8 + Math.floor(rng() * 4) * 8;
        fillRun(xs, ms, row.z0, row.z1, row.front);
        const mh = 30 + rng() * 20;
        addBuilding(ms, ms + 14, row.z0, row.z1, mh, MID[(bi + ri) % MID.length], row.front, false);
        if (!rooftopVent && mh > 38) {
          rooftopVent = true;
          world.vents.push({ x: ms + 7, z: (row.z0 + row.z1) / 2, baseY: mh, height: 15, radius: 2.6 });
        }
        fillRun(ms + 14 + 4, xe, row.z0, row.z1, row.front); // 4m N-S alley beside the tower
      } else {
        const gs = xs + 20 + Math.floor(rng() * 3) * 6;
        fillRun(xs, gs, row.z0, row.z1, row.front);
        fillRun(gs + 4, xe, row.z0, row.z1, row.front);
      }
    });
  });

  if (stoopGeo.length) {
    const sm = new THREE.Mesh(mergeGeometries(stoopGeo)!, plain(0x5b4a47));
    sm.castShadow = q.shadows; sm.receiveShadow = q.shadows;
    world.group.add(sm);
  }

  // vents: streets + one alley (+ rooftop added above)
  const streetVents: [number, number][] = [
    [0, 0], [0, 27], [0, -27], [35, 0], [-35, 0], [70, 25], [-70, -25], [35, 25],
  ];
  for (const [x, z] of streetVents) {
    world.vents.push({ x, z, baseY: 0, height: 30, radius: 3.0 });
  }

  const padMat = new THREE.MeshBasicMaterial({ color: 0xffa21a });
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x4a2a08 });
  const barGeos: THREE.BufferGeometry[] = [];
  for (const v of world.vents) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 0.1, 28), ringMat);
    ring.position.set(v.x, v.baseY + 0.05, v.z);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.14, 28), padMat);
    pad.position.set(v.x, v.baseY + 0.09, v.z);
    world.group.add(ring, pad);
    for (let i = -3; i <= 3; i++) {
      const b = new THREE.BoxGeometry(3.8, 0.1, 0.16);
      b.translate(v.x, v.baseY + 0.19, v.z + i * 0.55);
      barGeos.push(b);
    }
    if (q.ventLights) {
      const l = new THREE.PointLight(0xff8a1f, 40, 16, 2);
      l.position.set(v.x, v.baseY + 1.4, v.z);
      world.group.add(l);
    }
  }
  const bars = new THREE.Mesh(mergeGeometries(barGeos)!, new THREE.MeshBasicMaterial({ color: 0x2a1604 }));
  world.group.add(bars);

  void STREET;
  return world;
}
