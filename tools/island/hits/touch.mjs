// A touch test with the game's own collision: on tiles across the island,
// land on drawn roofs and terraces, run at drawn walls and cast for swing
// anchors, using the movement code's sweeps and anchor search against the
// colliders the island would have live, and judge each touch against what
// is drawn.
//
//   node tools/island/hits/touch.mjs [--tiles 60] [--each 12] [--seed 1] [--out file.json]
//
//   land    drop the body from 3 m above a drawn roof point: it must come
//           to rest within half a metre of the drawn surface
//   wall    run at a drawn wall from 2 m out: the body must meet a collider
//           face within half a metre of the drawn wall, facing the same way
//   anchor  from open air above a street, ask the anchor search for a swing
//           line: the anchor must lie within half a metre of a drawn surface
import {writeFileSync} from 'node:fs'
import {island,tile,globalsNear,STREET,TILE} from './gather.mjs'
import {Drawn,Colliders,sampleDrawn} from './measure.mjs'
import {inside} from '../../../src/island/polygon.js'
import {heightAt} from '../../../src/island/scale.js'
import {LOOSE} from './check.mjs'
import {geometry,prepare} from '../../../src/game/motion/geometry.js'
import {hooks} from '../../../src/game/motion/hooks.js'
import {Vector3} from 'three'

const arg = (name,fallback) => { const k = process.argv.indexOf('--'+name); return k > 0 ? process.argv[k+1] : fallback }
const R = .35, H = 1.69

function random(seed) {
  let s = seed >>> 0 || 1
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s/4294967296 }
}

// What a touch needs on a tile: its drawing (owners by index), the game's
// geometry over its colliders as the island has them live, and the colliders.
export function setup(isle,i,j) {
  const t = tile(isle,i,j)
  if (!t) return null
  const near = globalsNear(isle,i,j)
  const drawn = new Drawn(), owners = []
  const own = name => { let k = owners.indexOf(name); if (k < 0) { k = owners.length; owners.push(name) } return k }
  for (const d of t.drawn) { if (!LOOSE.has(d.owner)) drawn.add(d.pos,d.index,own(d.owner),d.matrix) }
  for (const g of near) { if (LOOSE.has(g.owner)) continue; for (const p of g.tris) drawn.add(p.pos,p.index,own(g.owner),p.matrix); for (const [a,b,r] of g.cables) drawn.cable(a,b,r,own(g.owner)) }
  drawn.index([i*TILE-96,j*TILE-96,(i+1)*TILE+96,(j+1)*TILE+96])
  // The game's collision as the island has it live: the tile's shapes and
  // the landmarks' as admit() makes them, the crossings' as the stage's.
  const streamed = [], statics = []
  let id = 1 << 26
  for (const c of t.colliders) streamed.push(prepare({},{x:c.x,y:c.y,z:c.z,w:c.w,h:c.h,d:c.d,yaw:c.yaw,r:c.r,slope:c.slope,tag:'building',grip:true,roof:true},id++,false))
  for (const g of near) for (const c of g.colliders) {
    if (g.owner.startsWith('water:')) statics.push({x:c.x,y:c.y,z:c.z,w:c.w,h:c.h,d:c.d,yaw:c.yaw,r:c.r,slope:c.slope,tag:c.tag,grip:c.grip,roof:true})
    else streamed.push(prepare({},{x:c.x,y:c.y,z:c.z,w:c.w,h:c.h,d:c.d,yaw:c.yaw,r:c.r,slope:c.slope,tag:'building',grip:true,roof:true},id++,false))
  }
  const ctx = {shapes:statics,streamed:{query(x0,z0,x1,z1,collect) { collect(streamed) }}}
  const geo = geometry(ctx,new Vector3(i*TILE,0,j*TILE))
  const all = new Colliders([...t.colliders,...near.flatMap(g => g.colliders)])
  return {t,near,drawn,owners,geo,all}
}

export function touchTile(isle,i,j,each,rnd) {
  const set = setup(isle,i,j)
  if (!set) return null
  const {t,drawn,owners,geo,all} = set
  const hook = hooks(geo)
  const [X0,Z0] = [i*TILE,j*TILE]
  // Inside one of the tile's buildings, below its top: a point there is in
  // the building's mass, whatever of it is drawn (walls between two
  // buildings are drawn once, for one side).
  const tt = t.tile, inMass = (x,y,z) => {
    for (let b = 0; b < tt.count; b++) if (y < STREET+heightAt(tt.height[b]/10,tt.rings[b][0][0],tt.rings[b][0][1],tt.id[b]) && inside(tt.rings[b],x,z)) return true
    return false
  }
  const inTile = (x,z) => x >= X0 && x < X0+TILE && z >= Z0 && z < Z0+TILE
  // Candidate surfaces from the drawing, sampled evenly by area.
  const tops = [], sides = []
  sampleDrawn(drawn,4,(x,y,z,nx,ny,nz,area,k) => {
    if (k < 0 || !inTile(x,z) || y < STREET+2.5) return
    if (ny > .95) tops.push([x,y,z,owners[drawn.owner[k]]])
    else if (Math.abs(ny) < .1 && Math.hypot(nx,nz) > .99) sides.push([x,y,z,nx,nz,owners[drawn.owner[k]]])
  })
  const pick = list => list[Math.floor(rnd()*list.length)]
  const sweepDown = (a,b) => {
    let best = null
    for (const s of geo.query(Math.min(a.x,b.x)-R,Math.min(a.z,b.z)-R,Math.max(a.x,b.x)+R,Math.max(a.z,b.z)+R,[],Math.min(a.y,b.y)-H,Math.max(a.y,b.y)+H)) {
      const hit = geo.sweep(s,a,b,R,H)
      if (hit && (!best || hit.t < best.t)) best = hit
    }
    return best
  }
  const out = {land:{ok:0,n:0,fail:{},by:{}},wall:{ok:0,n:0,fail:{},by:{}},anchor:{ok:0,n:0,none:0,fail:{},by:{}}}
  // By the owner of the drawn surface tried: [tried, passed].
  const by = (test,owner,ok) => { const b = out[test].by[owner] ??= [0,0]; b[0]++; if (ok) b[1]++ }
  const fail = (test,why) => { out[test].fail[why] = (out[test].fail[why] ?? 0)+1 }
  // Landings: a clear drop onto a drawn roof.
  for (let k = 0, tries = 0; k < each && tries < each*20 && tops.length; tries++) {
    const [x,y,z,owner] = pick(tops)
    // Room above for the body: nothing drawn within a metre of the fall.
    if (drawn.within(x,y+1.6,z,1.2) || drawn.within(x,y+3,z,1.2) || drawn.enclosed(x,y+3,z) || inMass(x,y+3,z)) continue
    k++
    out.land.n++
    const a = new Vector3(x,y+3,z), b = new Vector3(x,y-3,z)
    if (all.sdf(x,y+3,z,.5) < 0) {
      const c = all.list[all.nearest]
      fail('land','starts inside a collider'); by('land',owner,false)
      fail('land','  inside: '+(c?.owner ?? '?')); continue
    }
    const hit = sweepDown(a,b)
    const at = hit ? a.y+hit.t*(b.y-a.y) : -Infinity
    by('land',owner,Math.abs(at-y) <= .5)
    if (Math.abs(at-y) <= .5) out.land.ok++
    else fail('land',!hit ? 'falls through' : at > y ? 'stops above the drawn roof' : 'sinks below the drawn roof')
  }
  // Walls: run at a drawn wall.
  for (let k = 0, tries = 0; k < each && tries < each*20 && sides.length; tries++) {
    const [x,y,z,nx,nz,owner] = pick(sides)
    const n = Math.hypot(nx,nz), ux = nx/n, uz = nz/n
    const ax = x+ux*2, az = z+uz*2, foot = y-.85
    // (Not a wall turned into a neighbour drawn against it: one that cannot be met.)
    if (foot < STREET+.1 || drawn.within(ax,y,az,1.5) || drawn.enclosed(ax,y,az) || inMass(ax,y,az)) continue
    k++
    out.wall.n++
    if (all.sdf(ax,y,az,.5) < R) {
      const c = all.list[all.nearest]
      fail('wall','an invisible wall in front'); by('wall',owner,false)
      fail('wall','  in front: '+(c?.owner ?? '?'))
      if (process.env.HITS_WHERE) console.error('front',i,j,[x,y,z,ax,az].map(v => +v.toFixed(2)).join(','),owner,c && [c.x,c.y,c.z,c.w,c.h,c.d,c.yaw].map(v => +(+v).toFixed(2)).join(','))
      continue
    }
    const a = new Vector3(ax,foot,az), b = new Vector3(x-ux,foot,z-uz)
    let best = null
    for (const s of geo.query(Math.min(a.x,b.x)-R,Math.min(a.z,b.z)-R,Math.max(a.x,b.x)+R,Math.max(a.z,b.z)+R,[],foot,foot+H)) {
      const hit = geo.sweep(s,a,b,R,H)
      if (hit && (!best || hit.t < best.t)) best = hit
    }
    if (!best) { fail('wall','runs through the wall'); by('wall',owner,false); continue }
    const travel = best.t*3
    const facing = best.nx*ux+best.nz*uz
    by('wall',owner,Math.abs(travel-(2-R)) <= .5 && facing > .7)
    if (Math.abs(travel-(2-R)) <= .5 && facing > .7) out.wall.ok++
    else fail('wall',travel < 2-R-.5 ? 'stopped short (invisible wall)' : travel > 2-R+.5 ? 'passes into the drawn wall' : 'meets a face turned away')
  }
  // Anchors: open air over the street, a swing cast down the street.
  for (let k = 0, tries = 0; k < each && tries < each*40; tries++) {
    const x = X0+rnd()*TILE, z = Z0+rnd()*TILE, y = STREET+12+rnd()*60
    if (!isle.onLand(x,z)) continue
    if (all.sdf(x,y,z,4) < 4 || drawn.within(x,y,z,3)) continue
    k++
    out.anchor.n++
    const angle = rnd()*2*Math.PI, dir = new Vector3(Math.cos(angle),-.05,Math.sin(angle)).normalize()
    const velocity = dir.clone().multiplyScalar(24).setY(-6)
    const p = hook.pick(new Vector3(x,y,z),dir,velocity,null,rnd() < .5 ? 1 : -1,false,y-STREET)
    if (!p) { out.anchor.none++; continue }
    if (drawn.within(p.x,p.y,p.z,.5)) out.anchor.ok++
    else fail('anchor',drawn.within(p.x,p.y,p.z,1.5) ? 'within 1.5 m of the drawing' : 'in the air')
  }
  return out
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const isle = island()
  const rnd = random(+arg('seed',1))
  const each = +arg('each',12), count = +arg('tiles',60)
  // Tiles spread along the island: sorted by x, every k-th, plus the crossings' landings.
  const list = isle.tiles.slice().sort((a,b) => a.i-b.i || a.j-b.j)
  const chosen = []
  for (let k = 0; k < count; k++) chosen.push(list[Math.floor((k+rnd())*list.length/count)])
  const sum = {land:{ok:0,n:0,fail:{},by:{}},wall:{ok:0,n:0,fail:{},by:{}},anchor:{ok:0,n:0,none:0,fail:{},by:{}}}
  let failed = 0
  for (const t of chosen) {
    // A tile the island cannot build never loads near: nothing to touch there.
    let r = null
    try { r = touchTile(isle,t.i,t.j,each,rnd) } catch { failed++ }
    if (!r) continue
    for (const k of Object.keys(sum)) {
      sum[k].ok += r[k].ok; sum[k].n += r[k].n
      if (r[k].none) sum[k].none += r[k].none
      for (const [why,n] of Object.entries(r[k].fail)) sum[k].fail[why] = (sum[k].fail[why] ?? 0)+n
      for (const [o,[n,ok]] of Object.entries(r[k].by)) { const b = sum[k].by[o] ??= [0,0]; b[0] += n; b[1] += ok }
    }
  }
  for (const [k,v] of Object.entries(sum)) {
    const tried = v.n-(v.none ?? 0)
    console.log(`${k.padEnd(7)} ${v.ok}/${tried} ${(100*v.ok/Math.max(1,tried)).toFixed(1)}%`+(v.none != null ? ` (no anchor found ${v.none})` : ''),JSON.stringify(v.fail))
    for (const [o,[n,ok]] of Object.entries(v.by).sort((a,b) => b[1][0]-a[1][0]).slice(0,12)) console.log(`   ${o.padEnd(28)} ${ok}/${n}`)
  }
  if (failed) console.log(`${failed} of ${chosen.length} tiles failed to build`)
  if (arg('out',null)) writeFileSync(arg('out'),JSON.stringify({...sum,failed}))
}
