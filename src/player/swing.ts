import * as THREE from 'three';
import type { World } from '../world/world';
import { makeHit } from '../world/collision';

const hit = makeHit();
const D = new THREE.Vector3();
const Q = new THREE.Vector3();
const dir = new THREE.Vector3();
const list: import('../world/collision').Box[] = [];

/**
 * Pick a silk anchor ahead of and above the hero: the closest point on a tall building to an
 * ideal point ~45 degrees up-forward. Edges and roof corners win naturally (closest-point on AABB).
 */
export function findAnchor(world: World, c: THREE.Vector3, fwd: THREE.Vector3, out: THREE.Vector3): boolean {
  let best = Infinity, found = false;
  for (const reach of [17, 26]) {
    D.copy(c).addScaledVector(fwd, reach).y += reach * 1.25;
    world.query(D.x - 24, D.z - 24, D.x + 24, D.z + 24, list);
    for (const b of list) {
      if (!b.climb || b.maxY < c.y + 4) continue;
      Q.set(THREE.MathUtils.clamp(D.x, b.minX, b.maxX), THREE.MathUtils.clamp(D.y, b.minY, b.maxY), THREE.MathUtils.clamp(D.z, b.minZ, b.maxZ));
      // anchor on the surface: if D is inside the volume use the top face
      if (Q.x === D.x && Q.z === D.z) Q.y = b.maxY;
      const up = Q.y - c.y;
      if (up < 3.5) continue;
      dir.subVectors(Q, c);
      const dist = dir.length();
      if (dist < 7 || dist > 46) continue;
      const ahead = (dir.x * fwd.x + dir.z * fwd.z) / Math.max(1e-3, Math.hypot(dir.x, dir.z));
      if (ahead < 0.15 && Math.hypot(dir.x, dir.z) > 4) continue;
      const score = Q.distanceTo(D) + (1 - ahead) * 6 + Math.max(0, 9 - up) * 0.8;
      if (score >= best) continue;
      // silk must have a clear line to the anchor
      dir.multiplyScalar(1 / dist);
      if (world.raycast(c, dir, dist - 0.6, hit)) continue;
      best = score; out.copy(Q); found = true;
    }
    if (found) return true;
  }
  return found;
}
