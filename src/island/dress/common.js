// What the street and roof dressing shares: the instance record every kind
// is placed as, a footprint's own frame, a quick test for "inside some
// building", and the island's bands. Everything here is plain arithmetic,
// so it runs in the tile worker and in tests alike.
import {area,centroid,grain,inside,reverse} from '../polygon.js'
import {massing} from '../facade/massing.js'

// One placed thing: position, turn about y, scale on its own three axes,
// and a tone in [0,1) that picks its colour from the kind's swatches.
export const STRIDE = 8

export class Instances {
  constructor() { this.data = new Float32Array(64); this.count = 0; this.extra = null }
  // Up to three more numbers an instance may carry.
  push(x,y,z,yaw=0,sx=1,sy=1,sz=1,tone=0,...more) {
    if (more.length) (this.extra ??= []).push(more[0] ?? 0,more[1] ?? 0,more[2] ?? 0)
    if ((this.count+1)*STRIDE > this.data.length) {
      const grown = new Float32Array(this.data.length*2)
      grown.set(this.data)
      this.data = grown
    }
    this.data.set([x,y,z,yaw,sx,sy,sz,tone],this.count*STRIDE)
    this.count++
  }
  array() { return this.data.slice(0,this.count*STRIDE) }
  extras() { return this.extra ? Float32Array.from(this.extra) : null }
}

// The island's bands, as the index lists them (0 the Financial District
// ... 7 the far north).
export const BAND = {fidi:0,tribeca:1,village:2,chelsea:3,midtown:4,upper:5,harlem:6,heights:7}

export function bandAt(bands,x) {
  let k = 0
  for (let i = 1; i < bands.length; i++) if (bands[i].from != null && x >= bands[i].from) k = i
  return k
}

// The footprint's own frame and extent: yaw (as the collision shapes),
// then the bounds in the turned frame and the way back to the world.
export function frame(ring) {
  const yaw = -grain(ring), c = Math.cos(yaw), s = Math.sin(yaw)
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity
  for (let i = 0; i < ring.length; i += 2) {
    const u = ring[i]*c-ring[i+1]*s, v = ring[i]*s+ring[i+1]*c
    u0 = Math.min(u0,u); u1 = Math.max(u1,u); v0 = Math.min(v0,v); v1 = Math.max(v1,v)
  }
  const toWorld = (u,v) => [u*c+v*s,-u*s+v*c]
  return {yaw,u0,u1,v0,v1,toWorld,fill:Math.abs(area(ring))/((u1-u0)*(v1-v0) || 1)}
}

export function rectangle(f,du,dv=du) {
  const {u0,u1,v0,v1,toWorld} = f
  const ring = [toWorld(u0+du,v0+dv),toWorld(u1-du,v0+dv),toWorld(u1-du,v1-dv),toWorld(u0+du,v1-dv)].flat()
  return area(ring) > 0 ? ring : reverse(ring)
}

// The roof a building ends in, following the tile builder's own rule for
// towers that step back: the rings of the top tier and its height above
// the street. st is the building's style.
export function roofOf(b,st) {
  // The facade generators' massing: tiers from the street up, the last the
  // roof. Each lower tier's terrace is the part of it the next leaves open.
  const tiers = massing(b,st)
  const terraces = tiers.slice(0,-1).map((t,k) => ({rings:t.rings,height:t.height,above:tiers[k+1].rings}))
  return {rings:tiers.at(-1).rings,height:b.height,stepped:tiers.length > 1,terraces}
}

// Footprints of a tile in coarse cells, to ask whether a point on the
// pavement stands in some building.
export class Footprints {
  constructor(list,cell=16) {
    this.cell = cell
    this.cells = new Map()
    this.list = list
    list.forEach((rings,k) => {
      const r = rings[0]
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
      for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0,r[i]); x1 = Math.max(x1,r[i]); z0 = Math.min(z0,r[i+1]); z1 = Math.max(z1,r[i+1]) }
      for (let i = Math.floor(x0/cell); i <= Math.floor(x1/cell); i++)
        for (let j = Math.floor(z0/cell); j <= Math.floor(z1/cell); j++) {
          const key = i*65536+j
          let bucket = this.cells.get(key)
          if (!bucket) this.cells.set(key,bucket = [])
          bucket.push(k)
        }
    })
  }
  // The index of a building whose footprint holds the point, or -1.
  at(x,z) {
    const bucket = this.cells.get(Math.floor(x/this.cell)*65536+Math.floor(z/this.cell))
    if (bucket) for (const k of bucket) if (inside(this.list[k],x,z)) return k
    return -1
  }
  // Whether a disc of radius r around the point is clear of footprints.
  clear(x,z,r) {
    if (this.at(x,z) >= 0) return false
    for (let a = 0; a < 6; a++) if (this.at(x+r*Math.cos(a*1.047),z+r*Math.sin(a*1.047)) >= 0) return false
    return true
  }
}

export {area,centroid,inside}
