// Street furniture by neighbourhood, on the pavement by the kerb: fire
// hydrants everywhere, litter bins and news boxes at the corners, mail
// boxes at some, newsstands and bus shelters on the avenues, bike racks
// downtown and in the Village, subway stairs at avenue corners from the
// Village up, and sidewalk sheds along some fronts (a deck to land on).
// Models and their collision boxes: fixtures.js.
import {inPlaza} from './plaza.js'
import {BAND} from './common.js'
import {STREET,avenue,walkSide,widthOf} from './streets.js'
import {fixture,mailboxSolids,subwaySolids} from './fixtures.js'

export const FURNITURE = ['hydrant','bin','rack','bench','shelter','newsstand','newsbox','mailbox','subway','shed','scaffold']

const solidsOf = kind => kind === 'mailbox' ? mailboxSolids : kind === 'subway' ? subwaySolids :
  kind === 'shed' ? [] : fixture(kind).solids

// Each kind's chance a side of a block, by band: fidi tribeca village
// chelsea midtown upper harlem heights.
const odds = {
  bin:     [.7,.4,.6,.5,.8,.4,.4,.3],
  newsbox: [.4,.2,.35,.3,.5,.15,.1,.05],
  mailbox: [.25,.15,.2,.2,.3,.15,.15,.1],
  rack:    [.2,.4,.45,.35,.15,.25,.15,.1],
  newsstand:[.12,.03,.06,.06,.18,.04,.03,.02],
  shelter: [.15,.1,.12,.15,.2,.2,.2,.15],
  subway:  [.45,.15,.2,.2,.3,.18,.15,.12],
  shed:    [.2,.15,.3,.15,.22,.12,.3,.3],
  // Of the sheds, the share with scaffolding up the front above.
  scaffold:[.3,.4,.6,.4,.3,.35,.65,.65]
}

function place(out,shapes,kind,x,y,z,yaw,sx = 1,seed = 0) {
  if (inPlaza(x,z,1)) return
  out[kind].push(x,y,z,yaw,sx,1,1,seed)
  const c = Math.cos(yaw), s = Math.sin(yaw)
  for (const [u,y0,v,w,h,d,a] of solidsOf(kind))
    shapes.push(x+c*u*sx+s*v,y+y0,z-s*u*sx+c*v,w*sx,h,d,yaw+a,0)
}

export function furnish(streets,band,footprints,y,rnd,out,shapes,{low = false,heights = []} = {}) {
  const chance = kind => (odds[kind][band] ?? .1)*(low ? .5 : 1)
  for (const s of streets) {
    if (s.kind !== STREET) continue
    // Downtown's streets run every way: a wide one counts as an avenue.
    const wide = avenue(s) || (band <= BAND.tribeca && widthOf(s) >= 12)
    for (const side of [1,-1]) {
      // Facing the street: the model's +z toward the roadway.
      const spots = []
      walkSide(s,side,.75,6,() => 9,(x,z,ux,uz,along,nx,nz) => spots.push([x,z,Math.atan2(-nx,-nz),along,ux,uz,nx,nz]))
      if (spots.length < 2) continue
      const free = (x,z,r) => footprints.clear(x,z,r)
      const used = new Set()
      const take = (k,kind,sx = 1) => {
        if (k < 0 || k >= spots.length || used.has(k)) return false
        const [x,z,yaw] = spots[k]
        if (!free(x,z,.9)) return false
        used.add(k)
        place(out,shapes,kind,x,y,z,yaw,sx,rnd())
        return true
      }
      const last = spots.length-1
      // A hydrant near one end of every block side, another on a long one.
      take(rnd() < .5 ? 0 : last,'hydrant')
      if (spots.length > 9) take(last >> 1,'hydrant')
      if (rnd() < chance('bin')) take(rnd() < .5 ? 1 : last-1,'bin')
      if (rnd() < chance('newsbox')) take(rnd() < .5 ? 0 : last,'newsbox') || take(1,'newsbox')
      if (rnd() < chance('mailbox')) take(rnd() < .5 ? 1 : last-1,'mailbox') || take(2,'mailbox')
      if (rnd() < chance('rack')) take(2+Math.floor(rnd()*Math.max(1,last-3)),'rack')
      if (wide && rnd() < chance('newsstand')) take(2,'newsstand') || take(last-2,'newsstand')
      if (wide && rnd() < chance('shelter')) take(Math.floor(last*.6),'shelter')
      if (wide && !low && rnd() < chance('subway')) {
        // The stair runs along the kerb: the model's length is its z.
        const k = rnd() < .5 ? 1 : last-1, [x,z,,,ux,uz,nx,nz] = spots[k] ?? []
        if (x !== undefined && !used.has(k) && free(x+nx*.35,z+nz*.35,2.4)) {
          used.add(k)
          place(out,shapes,'subway',x+nx*.35,y,z+nz*.35,Math.atan2(ux,uz),1,rnd())
        }
      }
      if (rnd() < odds.shed[band] && spots.length > 5) {
        // A shed along a third of the block, its posts at the kerb side.
        const a = 1+Math.floor(rnd()*(last-4)), n = 3
        const [x0,z0,,,ux,uz,nx,nz] = spots[a], [x1,z1] = spots[a+n]
        const length = Math.hypot(x1-x0,z1-z0)
        const mx = (x0+x1)/2+nx*.6, mz = (z0+z1)/2+nz*.6, depth = 2.6
        out.shed.push(mx,y,mz,Math.atan2(-uz,ux),length,1,depth,rnd())
        // Its deck, to land on and swing from.
        shapes.push(mx,y+3.33,mz,length,.2,depth,Math.atan2(-uz,ux),0)
        // Scaffolding up the front behind it, to the roof or 24 m: its
        // frame is a wall of poles and ledgers to swing from.
        const home = footprints.at(mx+nx*(depth/2+1.2),mz+nz*(depth/2+1.2))
        const tall = home >= 0 ? Math.min(24,heights[home]-.5) : 0
        if (tall > 7 && rnd() < odds.scaffold[band]) {
          const sx = mx+nx*(depth/2-.55), sz = mz+nz*(depth/2-.55)
          out.scaffold.push(sx,y+3.45,sz,Math.atan2(-uz,ux),length,tall-3.45,1.1,rnd())
          shapes.push(sx,y+3.45+(tall-3.45)/2,sz,length,tall-3.45,1.1,Math.atan2(-uz,ux),0)
        }
      }
    }
  }
}
