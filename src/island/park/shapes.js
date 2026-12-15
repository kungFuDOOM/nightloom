// The parks as plain shapes: outlines, lakes, paths, the buildings that
// stand in them, from the generated data module. Worker-safe: the base
// worker asks only which parks are ours (contains).
import {Q,data} from './data.js'
import {inside,area,centroid} from '../polygon.js'

const decode = list => {
  const out = new Float32Array(list.length)
  let x = 0, z = 0
  for (let i = 0; i < list.length; i += 2) {
    x += list[i]; z += list[i+1]
    out[i] = x/Q; out[i+1] = z/Q
  }
  return out
}
function bounds(ring) {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
  for (let i = 0; i < ring.length; i += 2) {
    x0 = Math.min(x0,ring[i]); x1 = Math.max(x1,ring[i]); z0 = Math.min(z0,ring[i+1]); z1 = Math.max(z1,ring[i+1])
  }
  return [x0,z0,x1,z1]
}

// The open lawns of the big park, by the streets they lie between and
// how far across the park (west to east) they reach.
export const meadows = [
  [66,69.5,.3,.62],   // the meadow where the sheep once grazed
  [79,85,.36,.72],    // the great lawn below the reservoir
  [97,102,.22,.78],   // the north meadow's fields
  [62,64.5,.42,.7]    // the ball fields by the dairy
]
// The island's x of a numbered street above 59th, about 81 m a block.
export const streetX = n => 2057+(n-59)*81.08

export function across(ring,x) {
  // The park's west and east edges at this x.
  let lo = Infinity, hi = -Infinity
  for (let i = 0, n = ring.length, j = n-2; i < n; j = i, i += 2) {
    const xa = ring[j], xb = ring[i]
    if ((xa > x) === (xb > x)) continue
    const z = ring[j+1]+(x-xa)/(xb-xa)*(ring[i+1]-ring[j+1])
    lo = Math.min(lo,z); hi = Math.max(hi,z)
  }
  return [lo,hi]
}


// The walk round the great lawn: a loop just inside its rim, in from the
// meadow's ends and sides, with its lamps (see plant.js) and its trees
// round the outside.
function lawnLoop(central) {
  const [a,b,f0,f1] = meadows[1], inset = 9
  const west = [], east = []
  for (let k = 0; k <= 16; k++) {
    const x = streetX(a)+inset+(streetX(b)-streetX(a)-2*inset)*k/16
    const [lo,hi] = across(central.rings[0],x)
    if (!isFinite(lo)) continue
    west.push(x,lo+(hi-lo)*f0+inset)
    east.unshift(x,lo+(hi-lo)*f1-inset)
  }
  const points = [...west,...east,west[0],west[1]]
  return {kind:0,width:4.5,points:Float32Array.from(points)}
}

let cache = null
export function parks() {
  if (cache) return cache
  const list = data.parks.map((p,k) => {
    const rings = p.rings.map(decode)
    return {index:k,name:p.name,acres:p.acres,rings,box:bounds(rings[0]),area:Math.abs(area(rings[0])),
      water:[],paths:[],built:[]}
  })
  for (const w of data.water) {
    const rings = w.rings.map(decode)
    list[w.park].water.push({name:w.name,rings,box:bounds(rings[0])})
  }
  for (const [park,kind,width,points] of data.paths) list[park].paths.push({kind,width,points:decode(points)})
  for (const [park,ring] of data.built ?? []) list[park].built.push(decode(ring))
  const central = list.reduce((a,b) => b.area > a.area ? b : a)
  central.paths.push(lawnLoop(central))
  return cache = {list,central,arch:data.arch}
}

// Whether a point is in one of the parks this module draws.
export function contains(x,z) {
  for (const p of parks().list) {
    const [x0,z0,x1,z1] = p.box
    if (x < x0 || x > x1 || z < z0 || z > z1) continue
    if (inside(p.rings,x,z)) return true
  }
  return false
}

export {centroid}

// Whether x,z is in a park; the parks by 64 m cells, built once.
let cells = null
export function inPark(x,z) {
  if (!cells) {
    cells = new Map()
    for (const q of parks().list) {
      const [a,b,c,d] = q.box
      for (let i = Math.floor(a/64); i <= Math.floor(c/64); i++) for (let j = Math.floor(b/64); j <= Math.floor(d/64); j++) {
        const key = i*65536+j
        if (!cells.has(key)) cells.set(key,[])
        cells.get(key).push(q)
      }
    }
  }
  for (const q of cells.get(Math.floor(x/64)*65536+Math.floor(z/64)) ?? []) {
    const [a,b,c,d] = q.box
    if (x >= a && x <= c && z >= b && z <= d && inside(q.rings,x,z)) return true
  }
  return false
}

// How far out from a street's centreline a park begins on one side
// (side +1: right of the direction of its points), looking from `near` to
// `far` metres at a quarter, half and three quarters along; Infinity when
// no park is there.
export function parkEdge(points,side,near,far) {
  const p = points, n = p.length
  const dx = p[n-2]-p[0], dz = p[n-1]-p[1], len = Math.hypot(dx,dz)
  if (len < 1) return Infinity
  const ux = dx/len, uz = dz/len
  let best = Infinity
  for (const f of [.25,.5,.75]) {
    const cx = p[0]+dx*f, cz = p[1]+dz*f
    for (let d = near; d < Math.min(far,best); d += .5) if (inPark(cx-uz*side*d,cz+ux*side*d)) { best = d; break }
  }
  return best
}
