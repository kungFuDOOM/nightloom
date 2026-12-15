// Walk, run and swing into the walls of buildings in every district, with
// the game's own collision, and judge each against the drawn wall.
//
//   node tools/island/hits/into.mjs [--tiles 8] [--each 4] [--seed 1] [--out file.json]
//
// In each district: `--tiles` of its tiles at random, `--each` buildings on
// each (half of them walk-ups the height lift raised, when there are), and
// every landmark standing in it. On each building, a point of its drawn
// wall, and three bodies sent at it:
//   walk    on the street, from 3 m out, straight in
//   run     at the point's height, from 2 m out, straight in
//   swing   from 14 m out and 4 m above, diving through the point
// Each must stop where it meets the drawn wall (within half a metre).
// "through" counts a body that passed more than a metre into the drawn
// mass: a building it could walk or swing into; "deep" one that stopped
// half a metre to a metre in, "early" one stopped by nothing drawn. Heights
// come from the tile build itself.
import {writeFileSync} from 'node:fs'
import {Vector3} from 'three'
import {island,STREET,TILE} from './gather.mjs'
import {sampleDrawn} from './measure.mjs'
import {setup} from './touch.mjs'
import {district} from './solid.mjs'
import {inside} from '../../../src/island/polygon.js'
import {heightAt,cornerLift} from '../../../src/island/scale.js'

const arg = (name,fallback) => { const k = process.argv.indexOf('--'+name); return k > 0 ? process.argv[k+1] : fallback }
const R = .35, H = 1.69

function random(seed) {
  let s = seed >>> 0 || 1
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s/4294967296 }
}

// The first collider face a body meets moving from a to b: the fraction of
// the way, or null.
function sweep(geo,a,b) {
  let best = null
  for (const s of geo.query(Math.min(a.x,b.x)-R,Math.min(a.z,b.z)-R,Math.max(a.x,b.x)+R,Math.max(a.z,b.z)+R,[],Math.min(a.y,b.y)-H,Math.max(a.y,b.y)+H)) {
    const hit = geo.sweep(s,a,b,R,H)
    if (hit && (!best || hit.t < best.t)) best = hit
  }
  return best
}

// Sends the three bodies at the drawn wall point p (x, y, z) facing out
// along (ux, uz); returns {walk, run, swing}: 'ok', 'through', 'early',
// 'inside' or null (not tried: something else drawn in the way).
export function into(set,p,ux,uz) {
  const {geo,drawn,all} = set
  const [x,y,z] = p
  // Inside one of the tile's buildings below its top (a neighbour built
  // against the wall): no body can start or pass there.
  const tt = set.t.tile
  const inMass = (qx,qy,qz) => {
    for (let b = 0; b < tt.count; b++) if (qy < STREET+heightAt(tt.height[b]/10,tt.rings[b][0][0],tt.rings[b][0][1],tt.id[b]) && inside(tt.rings[b],qx,qz)) return true
    return drawn.enclosed(qx,qy,qz)
  }
  const clear = (a,b,until) => {
    // Nothing else drawn along the way, up to `until` of it.
    const n = Math.ceil(a.distanceTo(b))
    for (let k = 0; k <= n*until; k++) {
      const q = a.clone().lerp(b,k/n)
      if (drawn.within(q.x,q.y+.85,q.z,R+.3) || inMass(q.x,q.y+.85,q.z)) return false
    }
    return true
  }
  const judge = (a,b,expect,len) => {
    if (all.sdf(a.x,a.y+.85,a.z,.5) < R) return 'inside'
    const hit = sweep(geo,a,b)
    if (!hit) return 'through'
    const d = hit.t*len
    if (d > expect+1) return 'through'
    if (d > expect+.5) return 'deep'
    if (d < expect-.5) return 'early'
    return 'ok'
  }
  const out = {walk:null,run:null,swing:null}
  // Walk: on the street, if the wall comes down to it here.
  if (drawn.within(x,STREET+1,z,.6)) {
    const a = new Vector3(x+ux*3,STREET+.05,z+uz*3), b = new Vector3(x-ux*2,STREET+.05,z-uz*2)
    if (clear(a,b,.4)) out.walk = judge(a,b,3-R,5)
  }
  // Run: straight in at the point's height.
  {
    const a = new Vector3(x+ux*2,y-.85,z+uz*2), b = new Vector3(x-ux*2,y-.85,z-uz*2)
    if (y-.85 > STREET+.1 && clear(a,b,.3)) out.run = judge(a,b,2-R,4)
  }
  // Swing: diving in from out and above, through the point.
  {
    const a = new Vector3(x+ux*14,y-.85+4,z+uz*14), b = new Vector3(x-ux*2,y-.85-4*2/14,z-uz*2)
    // Measured along the horizontal: the body meets the wall R short of it.
    if (y-.85 > STREET+.1 && clear(a,b,.8)) {
      if (all.sdf(a.x,a.y+.85,a.z,.5) < R) out.swing = 'inside'
      else {
        const hit = sweep(geo,a,b)
        const d = hit ? hit.t*16 : Infinity
        out.swing = d > 14-R+1 ? 'through' : d > 14-R+.5 ? 'deep' : d < 14-R-.5 ? 'early' : 'ok'
      }
    }
  }
  return out
}

// Drawn wall points on a building: tile walls within half a metre of its
// outline, facing out of it, between the street and its top.
function wallPoints(set,rings,top) {
  const pts = []
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
  for (const r of rings) for (let k = 0; k < r.length; k += 2) { x0 = Math.min(x0,r[k]); x1 = Math.max(x1,r[k]); z0 = Math.min(z0,r[k+1]); z1 = Math.max(z1,r[k+1]) }
  const walls = set.owners.indexOf('tile:walls')
  sampleDrawn(set.drawn,6,(x,y,z,nx,ny,nz,area,k) => {
    if (k < 0 || set.drawn.owner[k] !== walls || Math.abs(ny) > .1 || y < STREET+2 || y > top-1.5) return
    if (x < x0-.6 || x > x1+.6 || z < z0-.6 || z > z1+.6) return
    const n = Math.hypot(nx,nz)
    if (inside(rings,x+nx/n,z+nz/n) || !inside(rings,x-nx/n,z-nz/n)) return
    pts.push([x,y,z,nx/n,nz/n])
  })
  return pts
}

function landmarkPoints(set,owner) {
  const pts = [], o = set.owners.indexOf(owner), [X0,Z0,X1,Z1] = set.t.box
  sampleDrawn(set.drawn,6,(x,y,z,nx,ny,nz,area,k) => {
    // On the tile only: its colliders are the ones set up here.
    if (k < 0 || set.drawn.owner[k] !== o || Math.abs(ny) > .1 || y < STREET+2) return
    if (x < X0+16 || x > X1-16 || z < Z0+16 || z > Z1-16) return
    const n = Math.hypot(nx,nz)
    // Facing out: nothing drawn just in front of it.
    if (set.drawn.enclosed(x+nx/n*.6,y,z+nz/n*.6)) return
    pts.push([x,y,z,nx/n,nz/n])
  })
  return pts
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const isle = island()
  const rnd = random(+arg('seed',1))
  const perDistrict = +arg('tiles',8), each = +arg('each',4)
  const sum = {}
  const row = (d,kind) => (sum[d] ??= {})[kind] ??= {walk:{},run:{},swing:{}}
  const count = (r,k,v) => { if (v) r[k][v] = (r[k][v] ?? 0)+1 }
  const byDistrict = new Map()
  for (const e of isle.tiles) {
    const d = district((e.i+.5)*TILE,(e.j+.5)*TILE)
    ;(byDistrict.get(d) ?? byDistrict.set(d,[]).get(d)).push(e)
  }
  const pick = list => list[Math.floor(rnd()*list.length)]
  const failed = []
  for (const [d,list] of byDistrict) {
    const tiles = list.slice().sort(() => rnd()-.5).slice(0,perDistrict)
    for (const e of tiles) {
      let set
      // A tile the island cannot build never shows: all it holds is drawn
      // from afar with nothing to stop a body.
      try { set = setup(isle,e.i,e.j) } catch { failed.push(e.i+','+e.j); continue }
      if (!set) continue
      const tt = set.t.tile
      const ids = Array.from({length:tt.count},(_,b) => b).filter(b => district(tt.rings[b][0][0],tt.rings[b][0][1]) === d)
      const lifted = ids.filter(b => tt.height[b]/10 < 30), other = ids.filter(b => tt.height[b]/10 >= 30)
      const chosen = []
      for (let k = 0; k < each; k++) {
        const from = (k%2 === 0 && lifted.length) ? lifted : other.length ? other : lifted
        if (from.length) chosen.push([pick(from),false])
      }
      // Avenue corners raised above their row: struck in the raised storeys.
      const corners = ids.filter(b => cornerLift(tt.id[b]) > 0)
      for (let k = 0; k < Math.min(corners.length,+arg('corners',2)); k++) chosen.push([pick(corners),true])
      for (const [b,corner] of chosen) {
        const real = tt.height[b]/10, built = heightAt(real,tt.rings[b][0][0],tt.rings[b][0][1],tt.id[b]), top = STREET+built
        let pts = wallPoints(set,tt.rings[b],top)
        if (corner) pts = pts.filter(q => q[1] > top-cornerLift(tt.id[b]))
        if (!pts.length) continue
        const [x,y,z,ux,uz] = pick(pts)
        const r = into(set,[x,y,z],ux,uz)
        const kind = corner ? 'raised corner' : real < 30 ? 'lifted walk-up' : 'building'
        if (process.env.INTO_WHERE) for (const k of ['walk','run','swing']) if (r[k] && r[k] !== 'ok') console.error(k,r[k],d,kind,tt.id[b],[x,y,z,ux,uz].map(v => +v.toFixed(2)).join(','))
        for (const k of ['walk','run','swing']) count(row(d,kind),k,r[k])
      }
    }
    // Every landmark standing in the district, a few wall points each.
    for (const g of isle.globals) {
      if (!g.owner.startsWith('landmark:') || !g.at || district(g.at[0],g.at[1]) !== d) continue
      let set
      try { set = setup(isle,Math.floor(g.at[0]/TILE),Math.floor(g.at[1]/TILE)) } catch { continue }
      if (!set) continue
      const pts = landmarkPoints(set,g.owner)
      for (let k = 0; k < Math.min(each,pts.length); k++) {
        const [x,y,z,ux,uz] = pick(pts)
        const r = into(set,[x,y,z],ux,uz)
        if (process.env.INTO_WHERE) for (const q of ['walk','run','swing']) if (r[q] && r[q] !== 'ok') console.error(q,r[q],d,g.owner,[x,y,z,ux,uz].map(v => +v.toFixed(2)).join(','))
        for (const q of ['walk','run','swing']) count(row(d,'landmark'),q,r[q])
      }
    }
  }
  const order = ['FiDi','Tribeca/SoHo','Village','LES','Chelsea-Gramercy','Midtown','UWS','UES','Harlem','Washington Heights']
  const fmt = c => { const n = Object.values(c).reduce((a,b) => a+b,0); return n ? `${c.ok ?? 0}/${n}`+(c.through ? ` through ${c.through}` : '')+(c.deep ? ` deep ${c.deep}` : '')+(c.early ? ` early ${c.early}` : '')+(c.inside ? ` inside ${c.inside}` : '') : '-' }
  console.log('district            kind             walk                  run                   swing')
  for (const d of order) for (const [kind,c] of Object.entries(sum[d] ?? {}))
    console.log(`${d.padEnd(20)}${kind.padEnd(17)}${fmt(c.walk).padEnd(22)}${fmt(c.run).padEnd(22)}${fmt(c.swing)}`)
  const total = {walk:{},run:{},swing:{}}
  for (const d in sum) for (const c of Object.values(sum[d])) for (const k in total) for (const [v,n] of Object.entries(c[k])) total[k][v] = (total[k][v] ?? 0)+n
  console.log(`${'all'.padEnd(37)}${fmt(total.walk).padEnd(22)}${fmt(total.run).padEnd(22)}${fmt(total.swing)}`)
  if (failed.length) console.log(`tiles that fail to build (never shown, never solid): ${failed.length}: ${failed.join(' ')}`)
  if (arg('out',null)) writeFileSync(arg('out'),JSON.stringify({sum,total,failed}))
}
