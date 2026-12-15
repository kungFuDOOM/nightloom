// The parks' share of a tile's dressing, worked out in the tile worker:
// the park trees (the same tree kind as the streets', so the city's tree
// studies draw them), lamps along the paths, rock outcrops, and the
// collision of the rocks, the big park's wall and the arch. Streamed and
// shown by distance like the rest of the dressing.
import {parks} from './shapes.js'
import {plantPark,wallStretches,archBlocks,WALL,SPANS} from './plant.js'
import {treeTone} from '../dress/trees.js'
import {features,cleared,PROMENADE} from './features.js'
import {ARCHWAY} from '../dress/kit.js'

// A tone in [0, 1) from any number (the swatches index by it).
const frac = v => v-Math.floor(v)

export const PARK_KINDS = ['park-lamp','rock','fountain','bow-bridge','shrub','bed','bloom','park-arch','promenade','stairs','barrier',
  'garden-lamp','garden-lamp-tall','garden-bench','garden-bin','garden-shrub','drift','drift-bloom','drift-leaves','litter','bandstand','garden-picnic']

// Fallen leaves under a tree, by its hue (swatches.js 'litter'): a tone in
// the middle of the hue's tenth.
const fallen = hue => (hue % 10+.5)/10

export function dressParks(bounds,street,out,shapes,{low = false} = {}) {
  const {list,central,arch} = parks()
  const [x0,z0,x1,z1] = bounds
  const mine = (x,z) => x >= x0 && x < x1 && z >= z0 && z < z1
  for (const park of list) {
    const [a,b,c,d] = park.box
    if (c < x0 || a >= x1 || d < z0 || b >= z1) continue
    const isCentral = park === central
    const plan = plantPark(park,{central:isCentral,low,box:bounds})
    for (const t of plan.trees) {
      out.tree.push(t.x,street,t.z,t.yaw,t.width,t.height,t.width,treeTone(t.form,t.hue,t.light))
      shapes.push(t.x,street+t.height*.38,t.z,.7,t.height*.76,.7,0,.35)
      // Leaf fall in the crown's colour, as wide as the crown (a model ten
      // metres across).
      const s = (t.crown ?? 12)/10
      out.litter.push(t.x,street,t.z,t.yaw,s,1,s,fallen(t.hue))
    }
    // The home map's park lamps, benches and bins (kit.js), its colliders.
    for (const l of plan.lamps) {
      out[l.tall ? 'garden-lamp-tall' : 'garden-lamp'].push(l.x,street,l.z,l.yaw,1,1,1,0)
      shapes.push(l.x,street+2.6,l.z,.36,5.2,.36,0,.18)
      const r = 4.2+(l.x*3.7+l.z) % 1.5
      out.pool.push(l.x,street+.12,l.z,l.yaw,r,1,r,frac(l.x+l.z*1.3))
    }
    for (const b of plan.benches) {
      out['garden-bench'].push(b.x,street,b.z,b.yaw,1,1,1,b.tone)
      shapes.push(b.x,street+.47,b.z,2.45,.92,.68,b.yaw,0)
    }
    for (const b of plan.bins) {
      out['garden-bin'].push(b.x,street,b.z,b.yaw,1,1,1,0)
      shapes.push(b.x,street+.51,b.z,.66,1.02,.66,0,.33)
    }
    // Drifts: a patch of green (4 by 3 m as drawn), its blooms and plants.
    for (const d of plan.drifts) {
      const sx = d.rx/4, sz = d.rz/3
      out.drift.push(d.x,street,d.z,d.yaw,sx,1,sz,d.green)
      out['drift-bloom'].push(d.x,street,d.z,d.yaw,sx,1,sz,d.bloom)
      out['drift-leaves'].push(d.x,street,d.z,d.yaw,sx,1,sz,d.green)
    }
    for (const b of plan.shrubs) out['garden-shrub'].push(b.x,street,b.z,b.yaw,b.size,b.size,b.size,b.tone)
    // People out walking along the paths.
    for (const w of plan.walkers) out.walk.push(w.x,street,w.z,w.yaw,w.length,w.count,1,w.seed)
    for (const r of plan.rocks) {
      out.rock.push(r.x,street-.3,r.z,r.yaw,r.w,r.h,r.d,(r.x*13.1+r.z*7.7) % 1)
      shapes.push(r.x,street+r.h*.35-.3,r.z,r.w*.8,r.h*.7,r.d*.8,r.yaw,0)
    }
    // Each tile collides the part of each stretch of wall that runs through it
    // (a stretch can be most of a kilometre long; its far end must be solid
    // while only the tiles there are near).
    if (isCentral) for (const [ax,az,bx,bz,ix,iz] of wallStretches(park)) {
      const ox = ax+ix/2, oz = az+iz/2, dx = bx-ax, dz = bz-az
      let t0 = 0, t1 = 1
      for (const [p,q] of [[-dx,ox-x0],[dx,x1-ox],[-dz,oz-z0],[dz,z1-oz]]) {
        if (p === 0) { if (q < 0) t1 = -1; continue }
        const r = q/p
        if (p < 0) t0 = Math.max(t0,r); else t1 = Math.min(t1,r)
      }
      const len = (t1-t0)*Math.hypot(dx,dz)
      if (len < .05) continue
      const tm = (t0+t1)/2
      shapes.push(ox+dx*tm,street+WALL/2,oz+dz*tm,len,WALL,Math.hypot(ix,iz),Math.atan2(-dz,dx),0)
    }
  }
  const f = features()
  for (const e of f.elms) if (mine(e.x,e.z)) {
    // (the home map's mall elms: honey and saffron, crowns .63 of their height)
    const hue = [7,0,7][Math.abs(Math.round(e.x+e.z))%3], crown = e.height*.63
    out.tree.push(e.x,street,e.z,e.yaw,crown/SPANS[0],e.height,crown/SPANS[0],treeTone(8,hue,1))
    shapes.push(e.x,street+e.height*.38,e.z,.8,e.height*.76,.8,0,.4)
    out.litter.push(e.x,street,e.z,e.yaw,crown/10,1,crown/10,fallen(hue))
  }
  // The home map's bandstand, picnics on the lawns, people crossing them,
  // cafe tables under Bryant Park's planes.
  for (const s of f.stands) if (mine(s.x,s.z)) {
    out.bandstand.push(s.x,street,s.z,s.yaw,1,1,1,0)
    shapes.push(s.x,street+.55,s.z,14,1.1,14,0,7)
    shapes.push(s.x,street+6.6,s.z,14,2.6,14,0,7)
  }
  for (const p of f.picnics) if (mine(p.x,p.z) && !cleared(p.x,p.z)) out['garden-picnic'].push(p.x,street,p.z,p.yaw,1,1,1,p.tone)
  for (const w of f.strolls) if (mine(w.x,w.z) && !cleared(w.x,w.z)) out.walk.push(w.x,street,w.z,w.yaw,w.length,w.count,1,w.seed)
  for (const t of f.tables) if (mine(t.x,t.z)) out.cafe.push(t.x,street,t.z,t.yaw,1,1,1,frac(t.x*.31+t.z*.17))
  for (const o of f.fountains) if (mine(o.x,o.z)) {
    out.fountain.push(o.x,street,o.z,0,o.r,o.tall ? 1 : .55,o.r,0)
    // The basin's rim to stand on, the middle to climb.
    shapes.push(o.x,street+.35,o.z,o.r*1.6,.7,o.r*1.6,0,0)
    shapes.push(o.x,street+(o.tall ? 3 : 1.5),o.z,2,o.tall ? 6 : 3,2,0,1)
  }
  // Local (u along, v across) to world, for a piece turned by yaw.
  const put = (x,z,yaw,u,v) => [x+Math.cos(yaw)*u+Math.sin(yaw)*v,z-Math.sin(yaw)*u+Math.cos(yaw)*v]
  for (const b of f.beds) if (mine(b.x,b.z)) {
    const tone = ((b.x*.37+b.z*.11) % 1+1) % 1
    out.bed.push(b.x,street,b.z,b.yaw,b.w,1,b.d,0)
    out.bloom.push(b.x,street,b.z,b.yaw,b.w,1,b.d,tone)
    shapes.push(b.x,street+.15,b.z,b.w,.3,b.d,b.yaw,0)
  }
  for (const a of f.arches) if (mine(a.x,a.z)) {
    const A = ARCHWAY
    out['park-arch'].push(a.x,street,a.z,a.yaw,1,1,a.width,0)
    // The hump in half-metre steps, solid over the opening only above its
    // crown, and the abutments either side of the path.
    for (let u = -A.half+.5; u < A.half; u += 1) {
      const top = Math.abs(u) <= A.crown ? A.top : A.top*(A.half-Math.abs(u))/(A.half-A.crown)
      if (top < .2) continue
      const [x,z] = put(a.x,a.z,a.yaw,u,0)
      const bottom = Math.abs(u) < A.open ? A.height : 0
      shapes.push(x,street+(top+bottom)/2,z,1.02,top-bottom,a.width,a.yaw,0)
    }
  }
  for (const p of f.promenade) if (mine(p.x,p.z)) {
    const R = PROMENADE, y = street+R.rise
    out.promenade.push(p.x,street,p.z,p.yaw,p.length,1,1,0)
    shapes.push(p.x,street+R.rise/2,p.z,p.length,R.rise,R.width,p.yaw,0)
    const [bx,bz] = put(p.x,p.z,p.yaw,0,-4.35)
    shapes.push(bx,y+.45,bz,p.length,.9,.34,p.yaw,0)
    // People strolling, and a lamp every few stretches on the Drive side.
    const [wx,wz] = put(p.x,p.z,p.yaw,-p.length/2,0)
    out.walk.push(wx,y,wz,p.yaw,p.length,Math.max(1,Math.round(p.length/9)),1,frac(p.x*.13))
    if (Math.round(p.x/10) % 3 === 0) {
      const [lx,lz] = put(p.x,p.z,p.yaw,0,3.6)
      out['park-lamp'].push(lx,y,lz,p.yaw,1,1,1,0)
      out.pool.push(lx,y+.05,lz,p.yaw,4.5,1,4.5,frac(p.x*.07))
      shapes.push(lx,y+2.2,lz,.3,4.4,.3,0,.15)
    }
  }
  for (const s of f.stairs) if (mine(s.x,s.z)) {
    out.stairs.push(s.x,street,s.z,s.yaw,1,1,1,0)
    for (let k = 0; k < 10; k++) {
      const top = 2.6*(1-(k+1)/10)+.26
      const [x,z] = put(s.x,s.z,s.yaw,0,-2.5+(k+.5)*.5)
      shapes.push(x,street+top/2,z,6,top,.5,s.yaw,0)
    }
  }
  for (const b of f.bridges) if (mine(b.x,b.z)) {
    out['bow-bridge'].push(b.x,street,b.z,b.yaw,b.length,1,1,0)
    // The deck in steps up to the crown and down.
    for (let k = 0; k < 5; k++) {
      const t = (k+.5)/5-.5, lift = 1.2*(1-4*t*t)
      shapes.push(b.x+t*b.length,street+.3+lift,b.z,b.length/5+.4,.3,4.2,0,0)
    }
  }
  if (arch && mine(arch[0],arch[1])) for (const [x,y,z,w,h,d] of archBlocks(arch)) shapes.push(x,street+y,z,w,h,d,0,0)
}
