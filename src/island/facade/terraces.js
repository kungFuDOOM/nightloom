// Life on the terraces a building's setbacks leave open: planters, garden
// umbrellas, laundry lines, supper tables and glasshouses, the high
// quarter's own roof terraces (world/uptown/roofline/terraces.js and
// houses.js), set out along each strip of open roof between a tier's
// parapet and the wall of the tier above. The tops of the buildings are
// left to the street dressing; the terraces are the massing's.
import {rng} from '../../world/batch.js'
import {palette} from '../../world/uptown/roofline/metal.js'
import {glasshouse} from '../../world/uptown/roofline/houses.js'
import {supper,washday,umbrella,orchard} from '../../world/uptown/roofline/terraces.js'

// The roof uses' four distances, drawn nearer than the city draws them:
// the bulk of each use in the middle distance, its parts only near by
// (a planter is a few pixels past 300 m; the facades' middle-distance
// layer has a budget of 30 k triangles a tile).
const ranges = [300,150,110,78]

// Width along the strip and depth across it, as the city sizes them.
function size(fn,u) {
  const a = u(), b = u()
  switch (fn) {
    case orchard: return [3.76+2.48*a,1.74]
    case umbrella: return [3.8+a,3.8+a]
    case washday: return [6.5+3.29*a,1.51]
    case supper: return [7.15+2.92*a,4.85+1.26*b]
    case glasshouse: return [6.36+4.06*a,4.08+2.41*b]
  }
}

// What a terrace holds, by the lot's type.
function program(r) {
  if (r.type === 'home' || r.type === 'mill') return [orchard,washday,umbrella,orchard]
  if (r.type === 'suite' || r.type === 'deco') return [orchard,supper,umbrella,orchard,glasshouse]
  return [orchard,umbrella,glasshouse,supper]
}

// The open strips of r's roof around the lot above: centre, length along,
// depth across and the way in (towards the upper wall), in the lot frame.
function strips(r) {
  const q = r.upper, out = []
  const x0 = r.x-r.w/2, x1 = r.x+r.w/2, z0 = r.z-r.d/2, z1 = r.z+r.d/2
  const u0 = q.x-q.w/2, u1 = q.x+q.w/2, v0 = q.z-q.d/2, v1 = q.z+q.d/2
  out.push({x:(x1+u1)/2,z:q.z,along:q.d,across:x1-u1,nx:-1,nz:0})
  out.push({x:(x0+u0)/2,z:q.z,along:q.d,across:u0-x0,nx:1,nz:0})
  out.push({x:q.x,z:(z1+v1)/2,along:q.w,across:z1-v1,nx:0,nz:-1})
  out.push({x:q.x,z:(z0+v0)/2,along:q.w,across:v0-z0,nx:0,nz:1})
  return out.filter(s => s.across >= 2.4 && s.along >= 4)
}

export function terraces(kit,lots) {
  for (const r of lots) {
    if (!r.upper || r.low) continue
    const u = rng(r.seed^0x3c6ef372), p = palette(r,u), uses = program(r)
    const layers = ranges.map(() => [])
    for (const s of strips(r)) {
      // Clear of the parapet and of the wall above.
      const room = s.across-1.1
      let at = -s.along/2+1.2, k = Math.floor(u()*uses.length)
      while (at < s.along/2-1.2) {
        const fn = uses[k++%uses.length]
        const [w,d] = size(fn,u)
        const depth = Math.min(d,room)
        if (depth < d*.76 || at+w > s.along/2-1.2) { at += 1.5; continue }
        const t = at+w/2
        // Along the strip is local x; the use faces in, towards the wall.
        const x = s.x+(s.nx ? 0 : t), z = s.z+(s.nx ? t : 0)
        const yaw = Math.atan2(s.nx,s.nz), nx = s.nx, nz = s.nz
        const add = i => draw => layers[i].push({x,z,yaw,draw})
        const solid = (dx,dz,sw,sd,top,base = 0,radius = 0,tag = 'building') => {
          const grip = top > .6 && Math.min(sw,sd) > .27 && tag !== 'prop'
          kit.ctx.solid(x+dx*nz+dz*nx,r.top+(base+top)*.5,z+dz*nz-dx*nx,
            nx ? sd : sw,top-base,nx ? sw : sd,{r:radius,grip,tag})
        }
        fn({sky:add(0),mid:add(1),near:add(2),fine:add(3),solid,light() {},contact() {},r,p,
          w,d:depth,u:rng(r.seed*139+Math.round(t*31)+k*2801)})
        at += w+1.4+u()*2.2
      }
    }
    for (let i = 0; i < layers.length; i++) {
      if (!layers[i].length) continue
      kit.draw(ranges[i],b => {
        for (const {x,z,yaw,draw} of layers[i]) {
          b.push(x,r.top,z,yaw)
          draw(b)
          b.pop()
        }
      })
    }
  }
}
