// What stands on the street fronts: lit shopfronts with a sign band and
// canvas awnings where the ground floor trades, and brownstone stoops up
// to the parlour floor (the walk-ups' fire escapes are the block engine's,
// facade/blocks.js). Only faces that look onto a street are dressed:
// a face's middle, carried a few metres out, must come near a centreline.
import {WALKUP,PREWAR,LOFT,MODERN,HOUSING,SMALL} from '../classify.js'
import {dressed} from '../facade/index.js'
import {PARTY} from '../format.js'
import {random} from '../style.js'
import {BAND} from './common.js'
import {widthOf,STREET} from './streets.js'

// The distance from a point to the nearest street's kerb (negative inside
// the carriageway), over the tile's streets.
export function kerbDistance(streets,x,z) {
  let best = Infinity
  for (const s of streets) {
    if (s.kind !== STREET) continue
    const p = s.points, half = widthOf(s)/2
    for (let i = 2; i < p.length; i += 2) {
      const ax = p[i-2], az = p[i-1], dx = p[i]-ax, dz = p[i+1]-az, len = dx*dx+dz*dz
      const t = len ? Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/len)) : 0
      best = Math.min(best,Math.hypot(x-ax-t*dx,z-az-t*dz)-half)
    }
  }
  return best
}

// The faces of a building that front a street: [{ax,az,bx,bz,len,nx,nz}].
// A tile knows only its own streets; near its border a face that looks
// out over open ground (no footprint 4, 9 or 14 m out) counts as well.
export function fronts(b,{streets,footprints,bounds},least=4) {
  const out = [], ring = b.rings[0], flags = b.edges?.[0], n = ring.length/2
  for (let k = 0; k < n; k++) {
    if (flags && flags[k] & PARTY) continue
    const q = (k+1)%n
    const ax = ring[2*k], az = ring[2*k+1], bx = ring[2*q], bz = ring[2*q+1]
    const len = Math.hypot(bx-ax,bz-az)
    if (len < least) continue
    const nx = (bz-az)/len, nz = -(bx-ax)/len
    const mx = (ax+bx)/2, mz = (az+bz)/2
    // The street is out in front of the face, and close.
    const d = kerbDistance(streets,mx+nx*3,mz+nz*3)
    let street = d <= 7 && kerbDistance(streets,mx-nx*3,mz-nz*3) >= d
    if (!street && footprints && bounds) {
      const [x0,z0,x1,z1] = bounds, ox = mx+nx*14, oz = mz+nz*14
      const border = Math.min(ox-x0,x1-ox,oz-z0,z1-oz) < 20
      street = border && [4,9,14].every(r => footprints.at(mx+nx*r,mz+nz*r) < 0)
    }
    if (street) out.push({ax,az,bx,bz,len,nx,nz})
  }
  return out
}

const at = (f,u) => [f.ax+(f.bx-f.ax)*u,f.az+(f.bz-f.az)*u]
// Model +z out of the face, +x along it.
const facing = f => Math.atan2(f.nx,f.nz)

// b: a building record; st: its style; band; near: {streets, footprints,
// bounds} of the tile.
export function dressFronts(b,st,band,near,street,out,shapes,{low = false} = {}) {
  const fancy = dressed(b,b.family) && b.family !== SMALL
  // h: as built, to stack the storeys on; real: the data's, for what the
  // building is (a brownstone), as style.js reads it.
  const f = b.family, h = b.height, real = b.real ?? h
  if (h < 5 || b.area < 30) return
  const rnd = random((b.id ^ 0x27d4eb2f) >>> 0)
  const homes = /^[ABCDRS]/.test(b.cls || 'C')
  const shops = b.landuse === 4 || b.landuse === 5 || /^[KS]/.test(b.cls || '')
  const brownstone = f === WALKUP && real < 21 && b.floors >= 3 && b.floors <= 5 && b.landuse <= 2 && homes &&
    [BAND.village,BAND.chelsea,BAND.upper,BAND.harlem].includes(band)
  const trading = shops && (f === WALKUP || f === LOFT || f === PREWAR || f === MODERN && real < 120 || f === HOUSING) && rnd() < .9
  if (!trading && !brownstone) return
  const faces = fronts(b,near)
  if (!faces.length) return
  for (const face of faces) {
    const yaw = facing(face)
    if (brownstone && face.len >= 4.2 && face.len <= 10) {
      const [x,z] = at(face,rnd() < .5 ? .25 : .75)
      const sy = .9+.2*rnd(), sz = .9+.2*rnd()
      out.stoop.push(x,street,z,yaw,1,sy,sz,rnd())
      // The flight collides as four blocks stepping down from the door, each
      // as high as the model's step at its back (rise 1.65 m over a 3 m run,
      // eleven steps, between walls 2.1 m apart).
      for (let q = 0; q < 4; q++) {
        const top = 1.65*sy*(11-Math.floor(q*2.75))/11, mid = (q+.5)*.75*sz
        shapes.push(x+face.nx*mid,street+top/2,z+face.nz*mid,2.1,top,.75*sz,yaw,0)
      }
    }
    // Buildings the facade generators draw have their own shopfronts and
    // awnings: these are only for the rest.
    if (trading && face.len >= 4 && !low && !fancy) {
      // The shop windows and the band above them, the full front.
      const [x,z] = at(face,.5)
      out.shopfront.push(x+face.nx*.04,street,z+face.nz*.04,yaw,face.len-.5,.95+.15*rnd(),1,rnd())
      // Awnings over some of the shops, one per shop of five to eight metres.
      const bays = Math.max(1,Math.round(face.len/(5+3*rnd())))
      for (let k = 0; k < bays; k++) {
        if (rnd() > .55) continue
        const [ax,az] = at(face,(k+.5)/bays)
        out.awning.push(ax+face.nx*.05,street,az+face.nz*.05,yaw,face.len/bays-.6,1,.9+.4*rnd(),rnd())
      }
    }
  }
}
