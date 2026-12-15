// How high the neighbour stands against each party wall of a tile's
// buildings: what part of the wall is hidden and what stands bare above it
// (where the sign painters worked). -1 where the neighbour is not in this
// tile.
import {inside} from '../polygon.js'
import {PARTY} from '../format.js'

const CELL = 16

// t: a decoded tile; height(b): metres above the street of building b.
export function covers(t,height) {
  const boxes = [], grid = new Map()
  for (let b = 0; b < t.count; b++) {
    const r = t.rings[b][0]
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
    for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0,r[i]); x1 = Math.max(x1,r[i]); z0 = Math.min(z0,r[i+1]); z1 = Math.max(z1,r[i+1]) }
    boxes.push([x0,z0,x1,z1])
    for (let i = Math.floor(x0/CELL); i <= Math.floor(x1/CELL); i++) for (let j = Math.floor(z0/CELL); j <= Math.floor(z1/CELL); j++) {
      const key = i*65536+j
      if (!grid.has(key)) grid.set(key,[])
      grid.get(key).push(b)
    }
  }
  const at = (x,z,self) => {
    let best = -1
    for (const b of grid.get(Math.floor(x/CELL)*65536+Math.floor(z/CELL)) ?? []) {
      if (b === self) continue
      const [x0,z0,x1,z1] = boxes[b]
      if (x < x0 || x > x1 || z < z0 || z > z1 || !inside(t.rings[b],x,z)) continue
      best = Math.max(best,height(b))
    }
    return best
  }
  const out = []
  for (let b = 0; b < t.count; b++) {
    const r = t.rings[b][0], edges = t.edges[b]?.[0], n = r.length/2
    const list = new Float32Array(n).fill(-1)
    for (let k = 0; k < n; k++) {
      if (!edges || !(edges[k] & PARTY)) continue
      const q = (k+1)%n, ax = r[2*k], az = r[2*k+1], bx = r[2*q], bz = r[2*q+1]
      const len = Math.hypot(bx-ax,bz-az)
      if (len < .4) continue
      // Outward: the rings run counter-clockwise.
      const nx = (bz-az)/len, nz = -(bx-ax)/len
      let cover = -1
      for (const s of [.25,.5,.75]) cover = Math.max(cover,at(ax+(bx-ax)*s+nx*.6,az+(bz-az)*s+nz*.6,b))
      list[k] = cover
    }
    out.push(list)
  }
  return out
}

// How far each outer wall of a tile's buildings stands from the kerb of
// the nearest street in front of it (Infinity where none is within 40 m,
// as on a wall into a court or a gap between buildings), so the front
// door goes where the street is.
export function gaps(t) {
  const segs = []
  for (const s of t.streets ?? []) {
    const p = s.points
    for (let i = 0; i+3 < p.length; i += 2) segs.push([p[i],p[i+1],p[i+2],p[i+3],(s.width ?? 10)/2])
  }
  const out = []
  for (let b = 0; b < t.count; b++) {
    const r = t.rings[b][0], n = r.length/2
    const list = new Float32Array(n).fill(Infinity)
    for (let k = 0; k < n; k++) {
      const q = (k+1)%n, ax = r[2*k], az = r[2*k+1], bx = r[2*q], bz = r[2*q+1]
      const len = Math.hypot(bx-ax,bz-az)
      if (len < .4) continue
      const nx = (bz-az)/len, nz = -(bx-ax)/len, mx = (ax+bx)/2, mz = (az+bz)/2
      // March out along the wall's normal until a street's paving.
      for (let d = 1; d <= 40 && list[k] === Infinity; d += 1.5) {
        const x = mx+nx*d, z = mz+nz*d
        for (const [x0,z0,x1,z1,half] of segs) {
          const ex = x1-x0, ez = z1-z0, l2 = ex*ex+ez*ez
          const u = l2 ? Math.max(0,Math.min(1,((x-x0)*ex+(z-z0)*ez)/l2)) : 0
          if (Math.hypot(x-x0-ex*u,z-z0-ez*u) <= half) { list[k] = d; break }
        }
      }
    }
    out.push(list)
  }
  return out
}
