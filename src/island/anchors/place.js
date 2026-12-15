// Where the island's tall things stand that a swing can catch above the
// low districts: water tanks raised on steel towers over the walk-ups and
// lofts, church steeples, tower cranes over a few blocks, sign frames on
// the roofs at avenue corners, and the raised railway lines (the rail
// viaduct up the avenue through East Harlem, the elevated subway over the
// Manhattanville valley and through Inwood: the city's own elevated line
// on the page, see median.js). Plain arithmetic, run in
// the tile worker: instances as the dressing lays them out (common.js)
// and collision boxes [x,y,z,w,h,d,yaw,r].
import {WALKUP,PREWAR,LOFT,HOUSING,SMALL} from '../classify.js'
import {style,random} from '../style.js'
import {TILE} from '../format.js'
import {Instances,bandAt,frame,inside,roofOf} from '../dress/common.js'
import {tankRoof} from '../facade/blocks.js'
import {crownSite} from '../facade/crowns.js'
import {area,centroid} from '../polygon.js'
import {underViaduct} from './median.js'

export const ANCHOR_KINDS = ['tank-raised','tank-stand','steeple','crane-mast','crane-top','sign-frame','clock-tower']

// The low districts (the Village and the Lower East Side, Chelsea, the
// Upper West and East Sides, Harlem, the Heights) and the rest.
const LOW_BANDS = new Set([1,2,3,5,6,7])
// The Village and the Lower East Side, where civic clock towers stand.
const VILLAGE = 2

// The tile's buildings as the roof dressing reads them (as dress/tile.js
// does; kept here so this module does not import the registry's own),
// less the structures the viaduct's clearing leaves out (median.js).
function records(t,heightAt) {
  const list = []
  for (let b = 0; b < t.count; b++) if (!underViaduct(...centroid(t.rings[b][0]))) list.push({id:t.id[b],height:heightAt(t.height[b]/10,t.rings[b][0][0],t.rings[b][0][1],t.id[b]),real:t.height[b]/10,floors:t.floors[b],year:t.year[b],
    family:t.family[b],landuse:t.landuse?.[b] ?? 0,cls:t.cls[b],area:Math.abs(area(t.rings[b][0])),
    rings:t.rings[b],edges:t.edges[b],flags:t.flags?.[b] ?? 0})
  return list
}

// A free spot for a disc of radius r on the roof rings, clear of what is
// already there (taken: [x,z,r,...]) and of the edge by `edge` metres.
function freeSpot(rings,f,rnd,r,taken,edge=.9,tries=18) {
  const reach = r+edge
  const du = f.u1-f.u0-2*reach, dv = f.v1-f.v0-2*reach
  if (du < 0 || dv < 0) return null
  for (let k = 0; k < tries; k++) {
    const [x,z] = f.toWorld(f.u0+reach+rnd()*du,f.v0+reach+rnd()*dv)
    let ok = inside(rings,x,z)
    for (let a = 0; ok && a < 8; a++) ok = inside(rings,x+reach*Math.cos(a*.785),z+reach*Math.sin(a*.785))
    for (let t = 0; ok && t < taken.length; t += 3)
      ok = Math.hypot(x-taken[t],z-taken[t+1]) > r+taken[t+2]+.6
    if (ok) return [x,z]
  }
  return null
}

// A tile's place in the district plan, the same every time.
const hash = (i,j,salt) => { const r = random(((i*73856093)^(j*19349663)^salt)>>>0); r(); return r() }

export function placeAnchors(t,bands,{street = -19.2,heightAt = h => h,suppressed = null} = {}) {
  const band = bandAt(bands,(t.i+.5)*TILE)
  const lowBand = LOW_BANDS.has(band)
  const out = Object.fromEntries(ANCHOR_KINDS.map(k => [k,new Instances()]))
  const shapes = []
  const buildings = records(t,heightAt)
  const avenues = (t.streets ?? []).filter(s => s.kind === 1 && s.width >= 15)
  let crane = null, tallest = 0
  const towers = []
  for (const b of buildings) {
    // A building a landmark leaves out is not drawn: nothing on it.
    if (suppressed?.has(b.id)) continue
    if (b.height < 6 || b.area < 60) continue
    const st = style(b,band)
    tallest = Math.max(tallest,roofOf(b,st).height)
    if (crownSite(b,st)) continue
    const rnd = random((b.id ^ 0x2f6b1a37) >>> 0)
    const roof = roofOf(b,st), top = street+roof.height
    // Which roofs are low is read at real scale (the lift differs by place):
    // the roof's height in the data's metres.
    const roofReal = b.real > 0 ? roof.height*b.real/b.height : roof.height
    const [px0,pz0] = b.rings[0]
    // A storey as the facade draws it (style.js): the lifted height over
    // the floors while that stays a likely storey, else a typical one.
    // The roof props are sized in storeys so they follow the heights.
    const perFloor = b.floors > 1 ? roof.height/b.floors : 0
    const storey = perFloor > 2.6 && perFloor < 6 ? perFloor : 3.5
    const f = frame(roof.rings[0])
    // A roof the block engine sets its own timber tanks on has no raised one.
    const tanked = !!tankRoof(b,roof.rings,frame(b.rings[0]).yaw)
    const taken = []
    // A church: a square tower at the front and its spire.
    if (b.cls?.[0] === 'M' && b.area > 140 && b.real < 66) {
      const side = Math.min(9,Math.max(4.5,Math.sqrt(b.area)*.32))
      const at = freeSpot(roof.rings,f,rnd,side*.75,taken,.3)
      if (at) {
        // The steeple's top over the street, real, through the lift.
        const real = Math.min(80,Math.max(36,22+Math.sqrt(b.area)*1.3+rnd()*12))
        const tip = street+heightAt(real,px0,pz0,b.id), h = tip-top
        if (h > 12) {
          out.steeple.push(at[0],top,at[1],f.yaw,side,h,side,rnd())
          // The tower to half way up, the spire above it.
          shapes.push(at[0],top+h*.31,at[1],side,h*.62,side,f.yaw,0)
          shapes.push(at[0],top+h*.62+h*.19,at[1],side*.45,h*.38,side*.45,f.yaw,0)
          taken.push(at[0],at[1],side*.75)
        }
      }
    }
    // A civic clock tower in the Village, as its old courthouse and halls
    // have: on the libraries, halls, schools and public buildings, and on
    // the narrow triangles where the avenue cuts across the grid. Kept
    // apart, a few to a tile.
    const civic = 'PYW'.includes(b.cls?.[0] ?? '-')
    if (band === VILLAGE && towers.length < 4 && b.real < 40 && b.area > 80 && (civic || acute(b.rings[0]) < 50)
      && (civic || nearestAvenue(avenues,f,roof.rings[0])?.distance < 20)) {
      // Its tip real, through the lift; as slender as a clock tower is,
      // so its faces stay round however tall it stands over the roof.
      const real = 44+rnd()*14
      const h = street+heightAt(real,px0,pz0)-top
      const side = Math.min(9,Math.max(4.5,h/6.5))
      const at = h > 16 ? freeSpot(roof.rings,f,rnd,side*.72,taken,.2) : null
      if (at && towers.every(([x,z]) => Math.hypot(at[0]-x,at[1]-z) > 70)) {
        out['clock-tower'].push(at[0],top,at[1],f.yaw,side,h,side,rnd())
        // The shaft to the clock stage, the belfry and its cap above.
        shapes.push(at[0],top+h*.4,at[1],side,h*.8,side,f.yaw,0)
        shapes.push(at[0],top+h*.9,at[1],side*.72,h*.2,side*.72,f.yaw,0)
        taken.push(at[0],at[1],side*.72)
        towers.push(at)
      }
    }
    const walkup = b.family === WALKUP || b.family === PREWAR || b.family === LOFT || b.family === HOUSING || b.family === SMALL
    // A tank raised on a steel tower, where the roof has none.
    if (walkup && roofReal < 55 && b.area > 110 && !tanked && rnd() < (lowBand ? .5 : .22)) {
      const r = 1.9+rnd()*1.2, stand = storey*(2+rnd()*1.6)
      const at = freeSpot(roof.rings,f,rnd,r+.4,taken)
      if (at) {
        const yaw = f.yaw, tall = .9+rnd()*.3
        out['tank-stand'].push(at[0],top,at[1],yaw,r,stand,r,rnd())
        out['tank-raised'].push(at[0],top+stand,at[1],rnd()*6.283,r,r*tall,r,rnd())
        const barrel = top+stand+2.7*r*tall*.5
        shapes.push(at[0],barrel,at[1],2*r,2.7*r*tall,2*r,0,r)
        shapes.push(at[0],top+stand/2,at[1],1.6*r,stand,1.6*r,yaw,0)
        taken.push(at[0],at[1],r+.4)
      }
    }
    // A sign frame on a low roof at an avenue corner, facing the avenue.
    if (walkup && roofReal < 35.5 && avenues.length && rnd() < (lowBand ? .3 : .15)) {
      const face = nearestAvenue(avenues,f,roof.rings[0])
      if (face && face.distance < 24) {
        // Legs to .55 of its height, the panel above (as the model).
        const w = 10+rnd()*6, H = storey*(3+rnd()*1.4), legs = .55*H, panel = .45*H
        const [x,z] = face.at
        // Set back from the parapet onto the roof.
        const px = x-face.nx*2.5, pz = z-face.nz*2.5
        let clear = true
        for (let k = 0; k < taken.length; k += 3) if (Math.hypot(px-taken[k],pz-taken[k+1]) < w/2+taken[k+2]) clear = false
        if (clear && pointIn(roof.rings,px,pz)) {
          const yaw = Math.atan2(face.nx,face.nz)
          out['sign-frame'].push(px,top,pz,yaw,w,H,1,rnd())
          shapes.push(px,top+legs+panel/2,pz,w,panel,.8,yaw,0)
          shapes.push(px,top+legs/2,pz,w*.9,legs,.6,yaw,0)
          taken.push(px,pz,w/2)
        }
      }
    }
    // The crane's site: a low block near the middle of the tile.
    if (b.area > 250 && roofReal < 45) {
      const c = centreOf(b.rings[0])
      const d = Math.hypot(c[0]-(t.i+.5)*TILE,c[1]-(t.j+.5)*TILE)
      if (!crane || d < crane.d) crane = {b,c,d,f}
    }
  }
  // A tower crane over a block on some tiles, rising from the site and
  // clearing every roof in the tile by at least 24 m. Tiles whose tallest
  // tower would need a crane over 220 m get none.
  if (crane && tallest+24 < 220 && hash(t.i,t.j,0x5ca1ab1e) < (lowBand ? .34 : .18)) {
    const rnd = random((crane.b.id ^ 0x7a3b9c11) >>> 0)
    const H = Math.max(70+rnd()*28,tallest+24+rnd()*12), yaw = rnd()*Math.PI*2, jib = 42+rnd()*16
    const [x,z] = crane.c
    out['crane-mast'].push(x,street,z,crane.f.yaw,1,H,1,rnd())
    out['crane-top'].push(x,street+H,z,yaw,jib/50,1,1,rnd())
    shapes.push(x,street+H/2,z,2.4,H,2.4,crane.f.yaw,0)
    // The jib and its counter-jib, one long box through the slewing ring.
    const c = Math.cos(yaw), s = Math.sin(yaw), mid = (jib-14)/2
    shapes.push(x+mid*c,street+H+2.2,z-mid*s,1.8,1.8,jib+14,yaw+Math.PI/2,0)
  }
  return {out,shapes,band}
}

// The sharpest corner of a footprint, in degrees (edges under 3 m are
// skipped as kinks).
function acute(ring) {
  const n = ring.length/2, pts = []
  for (let i = 0; i < n; i++) {
    const [x,z] = [ring[2*i],ring[2*i+1]], [px,pz] = pts.length ? pts[pts.length-1] : [ring[2*n-2],ring[2*n-1]]
    if (Math.hypot(x-px,z-pz) >= 3) pts.push([x,z])
  }
  let min = 180
  for (let i = 0; i < pts.length; i++) {
    const a = pts[(i+pts.length-1)%pts.length], o = pts[i], c = pts[(i+1)%pts.length]
    const ux = a[0]-o[0], uz = a[1]-o[1], vx = c[0]-o[0], vz = c[1]-o[1]
    const cos = (ux*vx+uz*vz)/(Math.hypot(ux,uz)*Math.hypot(vx,vz) || 1)
    min = Math.min(min,Math.acos(Math.max(-1,Math.min(1,cos)))*180/Math.PI)
  }
  return pts.length >= 3 ? min : 180
}

function centreOf(ring) {
  let x = 0, z = 0
  for (let i = 0; i < ring.length; i += 2) { x += ring[i]; z += ring[i+1] }
  return [x/(ring.length/2),z/(ring.length/2)]
}

function pointIn(rings,x,z) {
  let hit = false
  for (const r of rings) for (let i = 0, j = r.length-2; i < r.length; j = i, i += 2) {
    const zi = r[i+1], zj = r[j+1]
    if ((zi > z) !== (zj > z) && x < (r[j]-r[i])*(z-zi)/(zj-zi)+r[i]) hit = !hit
  }
  return hit
}

// The footprint corner nearest an avenue, the distance to it and the way
// out toward it.
function nearestAvenue(avenues,f,ring) {
  let best = null
  for (let i = 0; i < ring.length; i += 2) {
    const x = ring[i], z = ring[i+1]
    for (const s of avenues) {
      const p = s.points
      for (let k = 0; k+3 < p.length; k += 2) {
        const ax = p[k], az = p[k+1], dx = p[k+2]-ax, dz = p[k+3]-az
        const q = Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz || 1)))
        const cx = ax+dx*q, cz = az+dz*q, d = Math.hypot(x-cx,z-cz)-s.width/2
        if (!best || d < best.distance) {
          const L = Math.hypot(cx-x,cz-z) || 1
          best = {distance:d,at:[x,z],nx:(cx-x)/L,nz:(cz-z)/L}
        }
      }
    }
  }
  return best
}
