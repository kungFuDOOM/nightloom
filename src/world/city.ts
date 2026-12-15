import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { World } from './world';
import type { QualitySettings } from '../quality/quality';
import { toon, windowMaterial, outlineMaterial, hullGeometry } from '../render/toon';

interface PieceMeta { size: [number, number, number]; climb: boolean[]; colliders: number[][] }
interface KitMeta { pieces: Record<string, PieceMeta> }

export interface KitAssets { kit: THREE.Object3D; props: THREE.Object3D; meta: KitMeta }

export async function loadKit(base: string): Promise<KitAssets> {
  const loader = new GLTFLoader();
  const [kit, props, meta] = await Promise.all([
    loader.loadAsync(base + 'models/kit.glb'),
    loader.loadAsync(base + 'models/props.glb'),
    fetch(base + 'models/kit.json').then((r) => r.json()),
  ]);
  return { kit: kit.scene, props: props.scene, meta };
}

function mulberry32(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ───────── materials by name ─────────
const hdr = (r: number, g: number, b: number) => new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace);
function makeMaterials(): Map<string, THREE.Material> {
  const m = new Map<string, THREE.Material>();
  m.set('brick', toon(0xffffff));            // tinted per instance
  m.set('stone', toon(0x9a7a66));
  m.set('trim', toon(0x3a2f34));
  m.set('window', windowMaterial());
  m.set('frame', toon(0xd8cdb8));
  m.set('door', toon(0x5a2a18));
  m.set('iron', toon(0x1a1a22));
  m.set('roof', toon(0x34303a));
  m.set('concrete', toon(0x8a8890));
  m.set('metal', toon(0x2a2c34));
  m.set('bark', toon(0x4a3428));
  m.set('leaf', toon(0x3f6a4a));
  m.set('wood', toon(0x7a6250));
  m.set('glow', new THREE.MeshBasicMaterial({ color: hdr(1.8, 1.2, 0.6) }));
  m.set('sign', new THREE.MeshBasicMaterial({ color: 0xffffff }));   // instance colored (HDR)
  return m;
}

interface Placement { m: THREE.Matrix4; p: THREE.Vector3; r: number; c: THREE.Color | null }

class LodSet {
  meshes: THREE.InstancedMesh[] = [];
  matrix: THREE.InstancedBufferAttribute;
  color: THREE.InstancedBufferAttribute | null = null;
  count = 0;
  constructor(root: THREE.Object3D, cap: number, mats: Map<string, THREE.Material>, scene: THREE.Scene,
    hull: number, shadows: boolean, tintNames: string[]) {
    this.matrix = new THREE.InstancedBufferAttribute(new Float32Array(cap * 16), 16);
    this.matrix.setUsage(THREE.DynamicDrawUsage);
    root.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
    const geos: THREE.BufferGeometry[] = [];
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const g = mesh.geometry.clone();
      g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, mesh.matrixWorld));
      const name = (mesh.material as THREE.Material).name;
      const mat = mats.get(name) ?? mats.get('concrete')!;
      const im = new THREE.InstancedMesh(g, mat, cap);
      im.instanceMatrix = this.matrix;
      im.frustumCulled = false;
      im.castShadow = shadows && name !== 'glow' && name !== 'sign' && name !== 'window';
      im.receiveShadow = shadows;
      if (tintNames.includes(name)) {
        if (!this.color) { this.color = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3); }
        im.instanceColor = this.color;
      }
      im.count = 0;
      scene.add(im);
      this.meshes.push(im);
      const p = new THREE.BufferGeometry();
      p.setAttribute('position', g.getAttribute('position'));
      if (g.index) p.setIndex(g.index);
      geos.push(p);
    });
    if (hull > 0 && geos.length) {
      const merged = mergeGeometries(geos.map((g) => (g.index ? g.toNonIndexed() : g)))!;
      const hg = hullGeometry(merged, mergeVertices);
      const hm = new THREE.InstancedMesh(hg, outlineMaterial(hull, 0.01, 4), cap);
      hm.instanceMatrix = this.matrix;
      hm.frustumCulled = false; hm.count = 0;
      scene.add(hm);
      this.meshes.push(hm);
    }
  }
  begin() { this.count = 0; }
  push(pl: Placement) {
    pl.m.toArray(this.matrix.array as Float32Array, this.count * 16);
    if (this.color) {
      const c = pl.c ?? WHITE;
      (this.color.array as Float32Array).set([c.r, c.g, c.b], this.count * 3);
    }
    this.count++;
  }
  end() {
    for (const m of this.meshes) m.count = this.count;
    this.matrix.needsUpdate = true;
    if (this.color) this.color.needsUpdate = true;
  }
}
const WHITE = new THREE.Color(1, 1, 1);

class Piece {
  placements: Placement[] = [];
  lod0: LodSet; lod1: LodSet | null;
  constructor(public name: string, r0: THREE.Object3D, r1: THREE.Object3D | null, cap: number, mats: Map<string, THREE.Material>,
    scene: THREE.Scene, q: QualitySettings, hull: number, public lodDist: number, public farDist: number, tint: string[]) {
    this.lod0 = new LodSet(r0, cap, mats, scene, q.outlinesWorld ? hull : 0, q.shadows, tint);
    this.lod1 = r1 ? new LodSet(r1, cap, mats, scene, q.outlinesWorld ? hull * 1.4 : 0, false, tint) : null;
  }
  add(x: number, y: number, z: number, rot: number, r: number, c: THREE.Color | null = null) {
    const m = new THREE.Matrix4().makeRotationY(rot).setPosition(x, y, z);
    this.placements.push({ m, p: new THREE.Vector3(x, y + r * 0.55, z), r, c });
  }
  update(fr: THREE.Frustum, cam: THREE.Vector3, sph: THREE.Sphere) {
    this.lod0.begin(); this.lod1?.begin();
    for (const pl of this.placements) {
      const d = pl.p.distanceTo(cam) - pl.r;
      if (d > this.farDist) continue;
      sph.center.copy(pl.p); sph.radius = pl.r;
      if (!fr.intersectsSphere(sph)) continue;
      if (d < this.lodDist || !this.lod1) this.lod0.push(pl); else this.lod1.push(pl);
    }
    this.lod0.end(); this.lod1?.end();
  }
}

export class City {
  pieces: Piece[] = [];
  private fr = new THREE.Frustum();
  private pm = new THREE.Matrix4();
  private sph = new THREE.Sphere();
  update(camera: THREE.Camera) {
    this.pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.fr.setFromProjectionMatrix(this.pm);
    for (const p of this.pieces) p.update(this.fr, camera.position, this.sph);
  }
}

// ───────── layout ─────────
const COLS = 4, ROWS = 4;
const BLOCK_W = 72, ROW_D = 14, YARD = 6, FRONT_SW = 5, SIDE_SW = 3, ROAD = 10;
const PITCH_X = BLOCK_W + 2 * SIDE_SW + ROAD;           // 88
const PITCH_Z = 2 * ROW_D + YARD + 2 * FRONT_SW + ROAD;  // 54
const BROWN_TINTS = [0x8a5440, 0x7a4a3c, 0x96604a, 0x6e4a44, 0x8c6a58, 0x9a4e3a, 0x7c5a52, 0x6a5060];

export function buildCity(world: World, a: KitAssets, q: QualitySettings, scene: THREE.Scene): City {
  const city = new City();
  const mats = makeMaterials();
  const rng = mulberry32(1987);
  const get = (root: THREE.Object3D, n: string) => {
    const o = root.getObjectByName(n);
    if (!o) throw new Error('kit piece missing: ' + n);
    return o;
  };
  const far = q.drawDist;
  const BS = ['brownstone_a', 'brownstone_b', 'brownstone_c'];
  const bp: Record<string, Piece> = {};
  for (const n of BS) bp[n] = new Piece(n, get(a.kit, n), get(a.kit, n + '_lod1'), 400, mats, scene, q, 0.05, q.lodDist, far, ['brick']);
  const deco = new Piece('tower_deco', get(a.kit, 'tower_deco'), get(a.kit, 'tower_deco_lod1'), 16, mats, scene, q, 0.09, q.lodDist * 1.6, far + 200, []);
  const brick = new Piece('tower_brick', get(a.kit, 'tower_brick'), get(a.kit, 'tower_brick_lod1'), 16, mats, scene, q, 0.08, q.lodDist * 1.4, far + 150, ['brick', 'sign']);
  const propFar = q.tier === 'high' ? 170 : 100;
  const tree = new Piece('tree', get(a.props, 'tree'), get(a.props, 'tree_lod1'), 500, mats, scene, q, 0.03, 60, propFar, []);
  const lamp = new Piece('lamp', get(a.props, 'lamp'), null, 300, mats, scene, q, 0.025, 999, propFar * 0.8, []);
  const ac = new Piece('ac_unit', get(a.props, 'ac_unit'), null, 400, mats, scene, q, 0.025, 999, propFar * 0.7, []);
  const wt = new Piece('water_tower', get(a.props, 'water_tower'), get(a.props, 'water_tower_lod1'), 60, mats, scene, q, 0.04, 90, far, []);
  const sign = new Piece('shop_sign', get(a.kit, 'shop_sign'), null, 120, mats, scene, q, 0.02, 999, propFar, ['sign']);
  city.pieces.push(...Object.values(bp), deco, brick, tree, lamp, ac, wt, sign);

  // colliders from kit.json, rotated by 0 or PI
  const addCols = (name: string, x: number, y: number, z: number, rot: number) => {
    const meta = a.meta.pieces[name];
    meta.colliders.forEach((c, i) => {
      const flip = Math.abs(rot) > 1;
      const [x0, y0, z0, x1, y1, z1] = flip ? [-c[3], c[1], -c[5], -c[0], c[4], -c[2]] : c;
      world.addBox(x + x0, y + y0, z + z0, x + x1, y + y1, z + z1, meta.climb[i] ?? false);
    });
  };
  const signColors = [hdr(3.2, 0.5, 1.6), hdr(0.4, 2.6, 2.8), hdr(3.0, 1.6, 0.3), hdr(2.8, 0.6, 0.4)];

  // ground + sidewalks + lane paint
  const asphalt = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), toon(0x3c3a4c));
  asphalt.rotation.x = -Math.PI / 2; asphalt.receiveShadow = q.shadows;
  scene.add(asphalt);
  world.addBox(-700, -10, -700, 700, 0, 700, false);
  const swGeos: THREE.BufferGeometry[] = [], paint: THREE.BufferGeometry[] = [], curb: THREE.BufferGeometry[] = [];
  const extX = (COLS * PITCH_X) / 2, extZ = (ROWS * PITCH_Z) / 2;
  world.bounds = Math.max(extX, extZ) + 40;

  const roofTops: { x: number; z: number; y: number; rot: number; w: number }[] = [];
  const fillRow = (x0: number, x1: number, cz: number, face: 1 | -1) => {
    let x = x0;
    const zc = cz + face * (YARD / 2 + ROW_D / 2);
    while (x1 - x > 5.9) {
      let n = BS[Math.floor(rng() * BS.length)];
      let w = a.meta.pieces[n].size[0];
      if (x + w > x1) { n = 'brownstone_a'; w = a.meta.pieces[n].size[0]; if (x + w > x1 + 0.01) break; }
      const xc = x + w / 2;
      const rot = face > 0 ? 0 : Math.PI;
      const tint = new THREE.Color(BROWN_TINTS[Math.floor(rng() * BROWN_TINTS.length)]);
      bp[n].add(xc, 0, zc, rot, 13, tint);
      addCols(n, xc, 0, zc, rot);
      const h = a.meta.pieces[n].size[1];
      roofTops.push({ x: xc, z: zc, y: h, rot, w });
      if (rng() < 0.16) {
        // blade shop sign on the facade at parlor level
        sign.add(xc + (rng() < 0.5 ? -1 : 1) * (w / 2 - 0.4), 4.4, zc + face * 7.0, rot + Math.PI, 2, signColors[Math.floor(rng() * signColors.length)]);
      }
      x += w;
    }
  };

  for (let i = 0; i < COLS; i++) {
    for (let j = 0; j < ROWS; j++) {
      const cx = (i - (COLS - 1) / 2) * PITCH_X, cz = (j - (ROWS - 1) / 2) * PITCH_Z;
      const bx0 = cx - BLOCK_W / 2, bx1 = cx + BLOCK_W / 2;
      const halfD = ROW_D + YARD / 2;
      // sidewalk slab with curb
      const sw = new THREE.BoxGeometry(BLOCK_W + 2 * SIDE_SW, 0.16, 2 * halfD + 2 * FRONT_SW);
      sw.translate(cx, 0.08, cz); swGeos.push(sw);
      world.addBox(cx - BLOCK_W / 2 - SIDE_SW, 0, cz - halfD - FRONT_SW, cx + BLOCK_W / 2 + SIDE_SW, 0.16, cz + halfD + FRONT_SW, false);
      const cb = new THREE.BoxGeometry(BLOCK_W + 2 * SIDE_SW + 0.3, 0.2, 2 * halfD + 2 * FRONT_SW + 0.3);
      cb.translate(cx, 0.05, cz); curb.push(cb);

      const district = j === 0 || (i === 3 && j === 1);
      if (district) {
        // DUMBO / Downtown block: a tower through the block, brownstones either side
        const useDeco = (i + j) % 2 === 0;
        const tw = useDeco ? 18.6 : 20;
        const tx = cx + (i % 2 === 0 ? -12 : 12);
        const piece = useDeco ? deco : brick;
        piece.add(tx, 0, cz, 0, useDeco ? 36 : 22, useDeco ? null : new THREE.Color(0x9a5a48));
        addCols(useDeco ? 'tower_deco' : 'tower_brick', tx, 0, cz, 0);
        if (useDeco) {
          world.vents.push({ x: tx + 5, z: cz + 5, baseY: 36, height: 16, radius: 2.4 });
        } else {
          wt.add(tx - 5, 30, cz - 2, 0.4, 7);
          world.addBox(tx - 6.8, 30 + 2.6, cz - 3.8, tx - 3.2, 30 + 6.4, cz - 0.2, true);
          for (let k = 0; k < 3; k++) { const ax = tx + 2 + k * 2.2, az = cz - 5; ac.add(ax, 30, az, 0, 1.2); world.addBox(ax - 0.8, 30, az - 0.55, ax + 0.8, 31, az + 0.55, false); }
        }
        const gap = 4;
        for (const face of [1, -1] as const) {
          fillRow(bx0, tx - tw / 2 - gap, cz, face);
          fillRow(tx + tw / 2 + gap, bx1, cz, face);
        }
      } else {
        // Park Slope block: brownstone rows, some with a mid-block alley
        const alley = (i + j) % 2 === 1;
        for (const face of [1, -1] as const) {
          if (alley) {
            const ax = cx - 6 + Math.floor(rng() * 3) * 6;
            fillRow(bx0, ax - 2, cz, face);
            fillRow(ax + 2, bx1, cz, face);
          } else fillRow(bx0, bx1, cz, face);
        }
      }
      // street trees and lamps on the front sidewalks
      for (const face of [1, -1]) {
        const sz = cz + face * (halfD + FRONT_SW - 0.9);
        for (let x = bx0 + 4; x < bx1 - 2; x += 12) {
          if ((Math.round((x - bx0) / 12)) % 2 === 0) {
            lamp.add(x, 0.16, sz, face > 0 ? Math.PI : 0, 3);
            world.addBox(x - 0.15, 0, sz - 0.15, x + 0.15, 5.2, sz + 0.15, false);
          } else if (rng() < 0.85) {
            tree.add(x + (rng() - 0.5) * 2, 0.16, sz, rng() * 6.28, 4.5);
            world.addBox(x - 0.25, 0, sz - 0.25, x + 0.25, 2.6, sz + 0.25, false);
          }
        }
      }
    }
  }

  // rooftop clutter on brownstones
  for (const r of roofTops) {
    const s = Math.abs(r.rot) > 1 ? -1 : 1;
    if (rng() < 0.55) {
      const lx = (rng() - 0.5) * (r.w - 2.6), lz = 2.2 + rng() * 2;
      const x = r.x + s * lx, z = r.z + s * lz;
      ac.add(x, r.y, z, r.rot + (rng() < 0.5 ? 0 : Math.PI / 2), 1.2);
      world.addBox(x - 0.8, r.y, z - 0.8, x + 0.8, r.y + 1.0, z + 0.8, false);
    }
    if (r.y > 15 && rng() < 0.3) {
      const x = r.x, z = r.z - s * 4.5;
      wt.add(x, r.y, z, rng() * 6.28, 7);
      world.addBox(x - 1.8, r.y + 2.6, z - 1.8, x + 1.8, r.y + 6.4, z + 1.8, true);
    }
  }

  // lane paint + crosswalks
  for (let i = 0; i <= COLS; i++) {
    const x = (i - COLS / 2) * PITCH_X;
    for (let z = -extZ - 30; z < extZ + 30; z += 6) {
      const g = new THREE.PlaneGeometry(0.22, 2.8); g.rotateX(-Math.PI / 2); g.translate(x, 0.02, z); paint.push(g);
    }
  }
  for (let j = 0; j <= ROWS; j++) {
    const z = (j - ROWS / 2) * PITCH_Z;
    for (let x = -extX - 30; x < extX + 30; x += 6) {
      const g = new THREE.PlaneGeometry(2.8, 0.22); g.rotateX(-Math.PI / 2); g.translate(x, 0.02, z); paint.push(g);
    }
    for (let i = 0; i <= COLS; i++) {
      const x = (i - COLS / 2) * PITCH_X;
      for (let k = -4; k <= 4; k++) {
        for (const sgn of [-1, 1]) {
          const g = new THREE.PlaneGeometry(0.5, 3.2); g.rotateX(-Math.PI / 2); g.translate(x + k * 1.0, 0.025, z + sgn * 7.2); paint.push(g);
          const g2 = new THREE.PlaneGeometry(3.2, 0.5); g2.rotateX(-Math.PI / 2); g2.translate(x + sgn * 8.2, 0.025, z + k * 1.0); paint.push(g2);
        }
      }
    }
  }
  const swMesh = new THREE.Mesh(mergeGeometries(swGeos)!, toon(0x6a6670));
  swMesh.receiveShadow = q.shadows;
  const curbMesh = new THREE.Mesh(mergeGeometries(curb)!, toon(0x8e8a94));
  const paintMesh = new THREE.Mesh(mergeGeometries(paint)!, new THREE.MeshBasicMaterial({ color: 0xd8c890 }));
  scene.add(swMesh, curbMesh, paintMesh);

  // heat vents: intersections + mid-street grates + alleys
  for (let i = 0; i <= COLS; i += 1) {
    for (let j = 0; j <= ROWS; j += 1) {
      if ((i + j) % 2) continue;
      world.vents.push({ x: (i - COLS / 2) * PITCH_X, z: (j - ROWS / 2) * PITCH_Z, baseY: 0, height: 30, radius: 3.0 });
    }
  }
  for (let i = 0; i < COLS; i++) {
    const x = (i - (COLS - 1) / 2) * PITCH_X;
    world.vents.push({ x: x + 20, z: (1 - ROWS / 2) * PITCH_Z, baseY: 0, height: 28, radius: 3.0 });
    world.vents.push({ x: x - 14, z: (3 - ROWS / 2) * PITCH_Z, baseY: 0, height: 28, radius: 3.0 });
  }
  buildVentPads(world, q, scene);

  // spawn: on a street near the centre, facing north toward the towers
  world.spawn.set(-PITCH_X / 2 + 14, 0.2, 0);
  world.spawnYaw = -Math.PI / 2;
  return city;
}

function buildVentPads(world: World, _q: QualitySettings, scene: THREE.Scene) {
  const padMat = new THREE.MeshBasicMaterial({ color: hdr(2.2, 1.0, 0.2) });
  const ringMat = toon(0x3a2a20);
  const barGeos: THREE.BufferGeometry[] = [], padGeos: THREE.BufferGeometry[] = [], ringGeos: THREE.BufferGeometry[] = [];
  for (const v of world.vents) {
    const ring = new THREE.CylinderGeometry(2.5, 2.6, 0.12, 28); ring.translate(v.x, v.baseY + 0.06, v.z); ringGeos.push(ring);
    const pad = new THREE.CylinderGeometry(2.1, 2.1, 0.14, 28); pad.translate(v.x, v.baseY + 0.09, v.z); padGeos.push(pad);
    for (let i = -3; i <= 3; i++) {
      const b = new THREE.BoxGeometry(3.8, 0.1, 0.16);
      b.translate(v.x, v.baseY + 0.19, v.z + i * 0.55);
      barGeos.push(b);
    }
  }
  scene.add(new THREE.Mesh(mergeGeometries(ringGeos)!, ringMat));
  scene.add(new THREE.Mesh(mergeGeometries(padGeos)!, padMat));
  scene.add(new THREE.Mesh(mergeGeometries(barGeos)!, new THREE.MeshBasicMaterial({ color: 0x1a0e04 })));
}
