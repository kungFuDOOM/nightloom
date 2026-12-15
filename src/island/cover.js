// Collision boxes for a footprint that follow its drawn walls. The walls
// are drawn on the footprint's own edges; the boxes are cut from the same
// rings, so every wall has a box face on it:
//   - edges along the footprint's grain are met exactly by a grid of
//     rectangles whose lines are the footprint's own coordinates;
//   - each edge off the grain (a diagonal avenue, a bent street front) gets
//     a slab turned along it, its outer face on the edge, reaching inward
//     over the grid cells the edge crosses, which the grid leaves out.
// So no box stands out past a wall, and no wall stands without a box.
import {inside,rectangles} from './polygon.js'

const OFF = .3

// Boxes {x, z, w, d, yaw} in the island frame (local +x along (cos, -sin)
// turned by yaw, as the collision shapes) covering the rings (outline
// first, then its courts), on a grid turned by yaw. step: the grid's pitch
// along edges off the grain.
export function cover(rings,yaw,step = 2) {
  const c = Math.cos(yaw), s = Math.sin(yaw)
  const local = rings.map(ring => {
    const out = new Float64Array(ring.length)
    for (let i = 0; i < ring.length; i += 2) {
      out[i] = ring[i]*c-ring[i+1]*s
      out[i+1] = ring[i]*s+ring[i+1]*c
    }
    return out
  })
  // The edges off the grain, in the turned frame.
  const off = []
  for (const ring of local) {
    const n = ring.length
    for (let i = 0, j = n-2; i < n; j = i, i += 2) {
      const du = Math.abs(ring[i]-ring[j]), dv = Math.abs(ring[i+1]-ring[j+1])
      if (du > OFF && dv > OFF) off.push([ring[j],ring[j+1],ring[i],ring[i+1]])
    }
  }
  const boxes = []
  const toWorld = (u,v) => [u*c+v*s,-u*s+v*c]
  if (!off.length) {
    const r = rectangles(rings,yaw)
    for (let i = 0; i < r.length; i += 4) {
      const [x,z] = toWorld((r[i]+r[i+2])/2,(r[i+1]+r[i+3])/2)
      boxes.push({x,z,w:r[i+2]-r[i],d:r[i+3]-r[i+1],yaw})
    }
    return boxes
  }
  // The grid: the footprint's coordinates, and every step metres along
  // the edges off the grain.
  const us = new Set(), vs = new Set()
  for (const ring of local) for (let i = 0; i < ring.length; i += 2) { us.add(Math.round(ring[i]*100)/100); vs.add(Math.round(ring[i+1]*100)/100) }
  // The footprint's own coordinates win over the steps.
  const corners = new Set([...us,...vs])
  for (const [a,b,e,f] of off) {
    for (let x = Math.ceil(Math.min(a,e)/step)*step; x < Math.max(a,e); x += step) us.add(x)
    for (let z = Math.ceil(Math.min(b,f)/step)*step; z < Math.max(b,f); z += step) vs.add(z)
  }
  // Lines closer than a hand's width are one: no sliver rows between boxes.
  const merge = list => {
    const out = []
    for (const v of list.sort((a,b) => a-b)) {
      if (!out.length || v-out.at(-1) > .15) out.push(v)
      else if (corners.has(v) && !corners.has(out.at(-1))) out[out.length-1] = v
    }
    return out
  }
  const U = merge([...us]), V = merge([...vs])
  if (U.length*V.length > 160000) return rectangles(rings,yaw).reduce((out,v,i,r) => {
    if (i%4 === 0) { const [x,z] = toWorld((r[i]+r[i+2])/2,(r[i+1]+r[i+3])/2); out.push({x,z,w:r[i+2]-r[i],d:r[i+3]-r[i+1],yaw}) }
    return out
  },[])
  // Which grid cells an edge off the grain crosses: those are the slabs'.
  // (Metres of edge in each cell: a cell the edge only clips is not crossed.)
  const through = new Map()
  const col = u => { let lo = 0, hi = U.length-1; while (hi-lo > 1) { const m = (lo+hi) >> 1; if (U[m] <= u) lo = m; else hi = m } return lo }
  const row = v => { let lo = 0, hi = V.length-1; while (hi-lo > 1) { const m = (lo+hi) >> 1; if (V[m] <= v) lo = m; else hi = m } return lo }
  let longest = 0
  for (const [a,b,e,f] of off) {
    // Walk the edge finely; mark every cell it passes through.
    const len = Math.hypot(e-a,f-b), n = Math.max(2,Math.ceil(len/.1))
    // (Between its ends: a corner only touching a cell does not cross it.)
    for (let k = 0; k < n; k++) {
      const u = a+(e-a)*(k+.5)/n, v = b+(f-b)*(k+.5)/n
      const key = col(u)*65536+row(v)
      through.set(key,(through.get(key) ?? 0)+len/n)
    }
  }
  for (let i = 0; i+1 < U.length; i++) longest = Math.max(longest,U[i+1]-U[i])
  for (let j = 0; j+1 < V.length; j++) longest = Math.max(longest,V[j+1]-V[j])
  // Rows of cells inside and not crossed, merged into runs, then runs
  // repeated in the next row into boxes.
  const open = new Map(), rects = []
  for (let j = 0; j+1 < V.length; j++) {
    const vm = (V[j]+V[j+1])/2, seen = new Set()
    let start = -1
    for (let i = 0; i+1 <= U.length; i++) {
      const filled = i+1 < U.length && U[i+1]-U[i] > .02 && V[j+1]-V[j] > .02 && !((through.get(i*65536+j) ?? 0) > Math.min(.25,.4*(U[i+1]-U[i]),.4*(V[j+1]-V[j]))) && inside(local,(U[i]+U[i+1])/2,vm)
      if (filled && start < 0) start = i
      else if (!filled && start >= 0) {
        const key = U[start]+':'+U[i]
        seen.add(key)
        if (!open.has(key)) open.set(key,[U[start],V[j],U[i],V[j+1]])
        else open.get(key)[3] = V[j+1]
        start = -1
      }
    }
    for (const [key,box] of open) if (!seen.has(key)) { rects.push(box); open.delete(key) }
  }
  for (const box of open.values()) rects.push(box)
  for (const [u0,v0,u1,v1] of rects) {
    const [x,z] = toWorld((u0+u1)/2,(v0+v1)/2)
    boxes.push({x,z,w:u1-u0,d:v1-v0,yaw})
  }
  // The slabs: outer face on the edge, as deep as the cells it crosses,
  // but never through the far side of a narrow footprint.
  const reach = Math.hypot(longest,longest)+.05
  for (const [a,b,e,f] of off) {
    const len = Math.hypot(e-a,f-b), tu = (e-a)/len, tv = (f-b)/len
    // Inward: the side the footprint is on.
    let nu = -tv, nv = tu
    const mu = (a+e)/2, mv = (b+f)/2
    if (!inside(local,mu+nu*.05,mv+nv*.05)) { nu = -nu; nv = -nv }
    let depth = reach
    for (let k = 1; k < 8; k++) {
      const pu = a+(e-a)*k/8, pv = b+(f-b)*k/8
      // How far in the footprint goes from here.
      let t = .05
      while (t < depth && inside(local,pu+nu*t,pv+nv*t)) t += .1
      depth = Math.min(depth,Math.max(.3,t-.1))
    }
    // Ends: pulled back where the corner is sharp, so the inner corner
    // stays behind the next wall.
    let s0 = 0, s1 = len
    for (const k of [0,1]) {
      // Back off along the edge until the inner corner is inside.
      let back = 0
      while (back < len/2) {
        const sAt = k ? len-back : back
        const iu = a+tu*sAt+nu*depth, iv = b+tv*sAt+nv*depth
        if (inside(local,iu,iv)) break
        back += .1
      }
      if (k) s1 = len-back; else s0 = back
    }
    if (s1-s0 < .3) continue
    const cu = a+tu*(s0+s1)/2+nu*depth/2, cv = b+tv*(s0+s1)/2+nv*depth/2
    const [x,z] = toWorld(cu,cv)
    // The slab's own frame: local +z along the edge.
    const edgeYaw = yaw+Math.atan2(tu,tv)
    boxes.push({x,z,w:depth,d:s1-s0,yaw:edgeYaw})
  }
  return boxes
}
