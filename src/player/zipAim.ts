import * as THREE from 'three';
import type { World } from '../world/world';
import { Box, makeHit } from '../world/collision';

export const R = 0.4;          // capsule radius
export const H = 1.8;          // capsule height
export const ZIP_RANGE = 48;
export const ZIP_MIN = 3;

export interface ZipLock {
  hasHit: boolean;
  inRange: boolean;
  valid: boolean;
  wall: boolean;
  point: THREE.Vector3;
  normal: THREE.Vector3;
  endFeet: THREE.Vector3;
  box: Box | null;
}

export function makeLock(): ZipLock {
  return {
    hasHit: false, inRange: false, valid: false, wall: false,
    point: new THREE.Vector3(), normal: new THREE.Vector3(), endFeet: new THREE.Vector3(), box: null,
  };
}

const hit = makeHit();
const los = makeHit();
const origin = new THREE.Vector3();
const toEnd = new THREE.Vector3();
const endCenter = new THREE.Vector3();

/** Aim ray from the camera through screen center; validates range, surface and line of sight. */
export function computeLock(world: World, camPos: THREE.Vector3, camDir: THREE.Vector3, pc: THREE.Vector3, lock: ZipLock) {
  lock.hasHit = lock.inRange = lock.valid = lock.wall = false;
  lock.box = null;
  const proj = Math.max(0, toEnd.subVectors(pc, camPos).dot(camDir));
  origin.copy(camPos).addScaledVector(camDir, proj);
  if (!world.raycast(origin, camDir, 160, hit) || !hit.box) return;
  lock.hasHit = true;
  lock.point.copy(origin).addScaledVector(camDir, hit.t);
  lock.normal.set(hit.nx, hit.ny, hit.nz);
  lock.box = hit.box;
  const dist = lock.point.distanceTo(pc);
  lock.inRange = dist >= ZIP_MIN && dist <= ZIP_RANGE;
  if (!lock.inRange || hit.ny < -0.5) return;

  if (hit.ny > 0.5) {
    lock.wall = false;
    lock.endFeet.copy(lock.point);
  } else {
    if (!hit.box.climb) return;
    lock.wall = true;
    lock.endFeet.set(lock.point.x + hit.nx * (R + 0.02), Math.max(0, lock.point.y - 0.9), lock.point.z + hit.nz * (R + 0.02));
  }
  // straight path must be clear
  endCenter.set(lock.endFeet.x, lock.endFeet.y + 0.9, lock.endFeet.z);
  toEnd.subVectors(endCenter, pc);
  const len = toEnd.length();
  if (len < 0.5) return;
  toEnd.multiplyScalar(1 / len);
  if (world.raycast(pc, toEnd, len, los) && los.t < len - 0.45) return;
  lock.valid = true;
}
