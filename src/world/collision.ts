export interface Box {
  minX: number; minY: number; minZ: number;
  maxX: number; maxY: number; maxZ: number;
  /** true for tall building volumes that can be wall-crawled */
  climb: boolean;
}

export interface RayHit {
  t: number;
  nx: number; ny: number; nz: number;
  box: Box | null;
}

export function makeHit(): RayHit {
  return { t: 0, nx: 0, ny: 0, nz: 0, box: null };
}

/** Slab ray/AABB test. Returns false if the origin is inside the box. */
export function rayBox(
  ox: number, oy: number, oz: number,
  dx: number, dy: number, dz: number,
  b: Box, maxT: number, out: RayHit,
): boolean {
  let tmin = -Infinity, tmax = Infinity;
  let nx = 0, ny = 0, nz = 0;

  if (Math.abs(dx) < 1e-9) {
    if (ox < b.minX || ox > b.maxX) return false;
  } else {
    let t1 = (b.minX - ox) / dx, t2 = (b.maxX - ox) / dx, n = -1;
    if (t1 > t2) { const s = t1; t1 = t2; t2 = s; n = 1; }
    if (t1 > tmin) { tmin = t1; nx = n; ny = 0; nz = 0; }
    if (t2 < tmax) tmax = t2;
    if (tmin > tmax) return false;
  }
  if (Math.abs(dy) < 1e-9) {
    if (oy < b.minY || oy > b.maxY) return false;
  } else {
    let t1 = (b.minY - oy) / dy, t2 = (b.maxY - oy) / dy, n = -1;
    if (t1 > t2) { const s = t1; t1 = t2; t2 = s; n = 1; }
    if (t1 > tmin) { tmin = t1; nx = 0; ny = n; nz = 0; }
    if (t2 < tmax) tmax = t2;
    if (tmin > tmax) return false;
  }
  if (Math.abs(dz) < 1e-9) {
    if (oz < b.minZ || oz > b.maxZ) return false;
  } else {
    let t1 = (b.minZ - oz) / dz, t2 = (b.maxZ - oz) / dz, n = -1;
    if (t1 > t2) { const s = t1; t1 = t2; t2 = s; n = 1; }
    if (t1 > tmin) { tmin = t1; nx = 0; ny = 0; nz = n; }
    if (t2 < tmax) tmax = t2;
    if (tmin > tmax) return false;
  }
  if (tmin < 0 || tmin > maxT || !isFinite(tmin)) return false;
  out.t = tmin; out.nx = nx; out.ny = ny; out.nz = nz; out.box = b;
  return true;
}
