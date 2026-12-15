// The little squares where Broadway crosses Fifth Avenue: the plaza at
// the Flatiron's point and Worth Square with its obelisk. Their paving,
// kerbs and monument are their landmark's (landmarks/flatiron.js); here, in the
// tile worker, the city's own street things are set on them: trees in
// their pits, post lamps and the light they throw, café tables, planters,
// benches, a cart, bollards at the points, and people crossing them.
import {treeTone} from './trees.js'

// Each square: its outline [x,z,...] (for the tiles to share it out) and
// what stands on it, placed by hand. lamps, trees, benches, planters,
// carts: [x,z,yaw]; cafes: [x,z]; bollards: [x,z]; walks: [x0,z0,x1,z1,people].
export const SQUARES = [
  {name:'Flatiron plaza',
    ring:[-819,92,-819,119.8,-773,106.8,-761,103,-750,95.5,-749,92],
    lamps:[[-815,95,0],[-815,117,0],[-795,95,0],[-790,111.5,0],[-768,95,0],[-765,103.5,0]],
    trees:[[-808,97.5],[-800,97.5],[-783,97.5],[-776,97.5],[-806,113.5],[-797,111.2]],
    cafes:[[-811,104],[-806,107],[-811,110],[-803,102.5],[-799,106],[-793,103],[-788,106.5],[-784,102.5],[-779,104.5]],
    planters:[[-816,106,0],[-771,99,0],[-758,97.6,0]],
    benches:[[-792,96.2,Math.PI],[-770,96.2,Math.PI]],
    carts:[[-814,100.5,Math.PI/2]],
    bollards:[[-752,93.5],[-755,94.5],[-758,95.3],[-818.5,93.5],[-818.5,118.5]],
    walks:[[-817,100,-752,94,7],[-817,115,-765,101,6],[-818,108,-790,108,4]]},
  {name:'Worth Square',
    ring:[-716,78.3,-713.6,60,-700,54.5,-672,42.6,-672,78.3],
    lamps:[[-712,76,0],[-676,76,0],[-676,46,0],[-708,61,0]],
    trees:[[-704,75],[-683,75],[-679,52],[-689,50.5]],
    benches:[[-686,76.4,Math.PI],[-698,76.4,Math.PI]],
    bollards:[[-714.5,76.5],[-714,73],[-713.2,69]],
    walks:[[-713,72,-674,72,4],[-674,46,-708,59,3]]}
]

const frac = v => v-Math.floor(v)
// The paving's rise over the road (landmarks/paving.js).
export const RISE = .15

// The squares' share of a tile's dressing, by the tile's bounds.
export function dressSquares(bounds,street,rnd,out,shapes) {
  // On the paving, a step above the road.
  const y = street+RISE, [x0,z0,x1,z1] = bounds
  const mine = (x,z) => x >= x0 && x < x1 && z >= z0 && z < z1
  for (const s of SQUARES) {
    for (const [x,z,yaw] of s.lamps ?? []) {
      if (!mine(x,z)) continue
      out['park-lamp'].push(x,y,z,yaw,1,1,1,0)
      out.pool.push(x,y+.12,z,yaw,5,1,5,frac(x*.37+z*.11))
      shapes.push(x,y+2.2,z,.3,4.4,.3,0,.15)
    }
    s.trees?.forEach(([x,z],i) => {
      if (!mine(x,z)) return
      // Honey locusts and planes, mostly still green, a few turned.
      const form = [13,15,12,13][i%4], hue = [4,0,4,1,5][i%5], tall = 13+((i*7)%5)
      out.tree.push(x,y,z,i*1.7,.9+(i%3)*.08,tall,.9,treeTone(form,hue,.98))
      shapes.push(x,y+tall*.38,z,.6,tall*.76,.6,0,.3)
    })
    for (const [x,z] of s.cafes ?? []) {
      if (!mine(x,z)) continue
      out.cafe.push(x,y,z,frac(x*.13+z*.29)*6.283,1,1,1,frac(x*.71+z*.53))
      shapes.push(x,y+.37,z,.9,.74,.9,0,.45)
    }
    for (const [x,z,yaw] of s.planters ?? []) {
      if (!mine(x,z)) continue
      out.planter.push(x,y,z,yaw,1,1,1,frac(x+z))
      shapes.push(x,y+.45,z,1.6,.9,4,yaw,0)
    }
    for (const [x,z,yaw] of s.benches ?? []) {
      if (!mine(x,z)) continue
      out['garden-bench'].push(x,y,z,yaw,1,1,1,frac(x*.3+z*.7))
      shapes.push(x,y+.47,z,2.45,.92,.68,yaw,0)
    }
    for (const [x,z,yaw] of s.carts ?? []) {
      if (!mine(x,z)) continue
      out.cart.push(x,y,z,yaw,1,1,1,frac(x*.19+z*.41))
      shapes.push(x,y+.75,z,1.1,1.5,2.2,yaw,0)
      // Its umbrella.
      shapes.push(x,y+2.7,z,2.6,.5,2.6,0,1.3)
    }
    for (const [x,z] of s.bollards ?? []) {
      if (!mine(x,z)) continue
      out.bollard.push(x,y,z,0,1,1,1,0)
      shapes.push(x,y+.45,z,.3,.9,.3,0,.15)
    }
    for (const [ax,az,bx,bz,n] of s.walks ?? []) {
      if (!mine(ax,az)) continue
      const len = Math.hypot(bx-ax,bz-az), ux = (bx-ax)/len, uz = (bz-az)/len
      out.walk.push(ax,y,az,Math.atan2(-uz,ux),len,n,1,rnd())
    }
  }
}
