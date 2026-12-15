// Whether every building a player can reach is solid where it is drawn:
// for each building of the data a near tile draws, and each landmark, the
// space inside its drawn mass against what the player collides with.
//
//   node tools/island/hits/solid.mjs [--tiles all|i,j;i,j...] [--jobs N] [--out file.json] [--list 20]
//
// Method. Columns 2 m apart (1 m for small buildings) inside the
// building's footprint, kept a metre in from its outline; up each column
// the heights where it meets the building's drawn shell (walls and roofs,
// or the landmark's own parts); a point is inside the mass where an odd
// number of those lie above it (a shell open below, as the buildings are
// drawn, counts as closed by the street). Points 1.5 m apart up the inside
// of each column, from the street up, are measured against the union of
// the colliders: a point more than 1 m from any collider (and shut in by
// the drawing seen from above and both sides) is mass a player could walk,
// fall or swing into. Every height comes from the drawing as the tile
// builds it, so it follows whatever the build does to heights.
//
//   none     a drawn building with no collider within the body's radius
//            (.35 m) of any point inside its mass
//   smaller  one with 8 m² or more of its footprint, at some height, more
//            than a metre from any collider (shorter, narrower or hollow)
//
// Also counted: the far tier's buildings standing in cells with no near
// tile (drawn from afar only, and never solid), and buildings the
// landmarks suppress.
import {fork} from 'node:child_process'
import {writeFileSync,readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {cpus} from 'node:os'
import {island,tile,globalsNear,read,STREET,TILE} from './gather.mjs'
import {decodeFar} from '../../../src/island/format.js'
import {Drawn,Colliders} from './measure.mjs'
import {inside} from '../../../src/island/polygon.js'
import {heightAt} from '../../../src/island/scale.js'
import {suppressor} from '../../../src/island/seams.js'

const arg = (name,fallback) => { const k = process.argv.indexOf('--'+name); return k > 0 ? process.argv[k+1] : fallback }

// The island's districts, by its bands up the avenues (x) and, where a
// band holds two, by the side of the island (z, toward the East River).
const BANDS = [[-Infinity,'FiDi'],[-4156,'Tribeca/SoHo'],[-2600,'Village|LES'],[-1530,'Chelsea-Gramercy'],[47,'Midtown'],
  [2057,'UWS|UES'],[6192,'Harlem'],[9822,'Washington Heights']]
export function district(x,z) {
  let name = BANDS[0][1]
  for (const [from,n] of BANDS) if (x >= from) name = n
  if (name === 'Village|LES') return z < 700 ? 'Village' : 'LES'
  if (name === 'UWS|UES') return z < -340 ? 'UWS' : 'UES'
  return name
}

const edgeDistance = (rings,x,z) => {
  let best = Infinity
  for (const r of rings) for (let k = 0, n = r.length/2; k < n; k++) {
    const ax = r[2*k], az = r[2*k+1], bx = r[2*((k+1)%n)], bz = r[2*((k+1)%n)+1]
    const dx = bx-ax, dz = bz-az, l2 = dx*dx+dz*dz
    const t = l2 ? Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2)) : 0
    best = Math.min(best,Math.hypot(x-ax-t*dx,z-az-t*dz))
  }
  return best
}

// Measures one mass: columns at the points given, up its drawn shell.
function measure(points,shell,colliders) {
  let samples = 0, solid = 0, top = -Infinity, gap = 0
  const cols = new Set(), cols5 = new Set(), worst = []
  for (const [x,z,area] of points) {
    const hs = shell.column(x,z), n = hs.length
    if (!n) continue
    top = Math.max(top,hs[n-1])
    for (let k = -1; k < n-1; k++) {
      if ((n-k-1)%2 === 0) continue
      const lo = Math.max(k < 0 ? -Infinity : hs[k],STREET+.3), hi = hs[k+1]
      if (hi-lo < .8) continue
      const steps = Math.max(1,Math.floor((hi-lo-.8)/1.5)+1)
      for (let s = 0; s < steps; s++) {
        const y = steps === 1 ? (lo+hi)/2 : lo+.4+s*(hi-lo-.8)/(steps-1)
        samples++
        const d = colliders.sdf(x,y,z,1.5)
        // Within the body's radius of a collider: no place for the player.
        if (d <= .35) { solid++; continue }
        if (d <= .5) continue
        if (!shell.enclosed(x,y,z)) continue
        cols5.add(x+','+z)
        if (d > 1) {
          cols.add(x+','+z)
          gap = Math.max(gap,d)
          if (worst.length < (process.env.SOLID_ALL ? 5000 : 3)) worst.push([+x.toFixed(1),+y.toFixed(1),+z.toFixed(1)])
        }
      }
    }
  }
  const area = points.length ? points[0][2] : 4
  return {samples,solid,top,gap,hollow:cols.size*area,hollow5:cols5.size*area,worst}
}

export function solidTile(isle,i,j) {
  const t = tile(isle,i,j)
  const near = globalsNear(isle,i,j)
  const X0 = i*TILE, Z0 = j*TILE
  const colliders = new Colliders([...(t?.colliders ?? []),...near.flatMap(g => g.colliders)])
  const out = {i,j,buildings:[],landmarks:[],suppressed:0,undrawn:0}
  if (t) {
    const shell = new Drawn()
    for (const d of t.drawn) if (d.owner === 'tile:walls' || d.owner === 'tile:roofs') shell.add(d.pos,d.index,0,d.matrix)
    shell.index([X0-160,Z0-160,X0+TILE+160,Z0+TILE+160])
    const skip = suppressor(), tt = t.tile
    for (let b = 0; b < tt.count; b++) {
      const rings = tt.rings[b]
      if (skip?.(tt.bin[b],rings[0])) { out.suppressed++; continue }
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
      for (const r of rings) for (let k = 0; k < r.length; k += 2) { x0 = Math.min(x0,r[k]); x1 = Math.max(x1,r[k]); z0 = Math.min(z0,r[k+1]); z1 = Math.max(z1,r[k+1]) }
      const grid = (step,inset) => {
        const pts = []
        for (let x = Math.floor(x0/step)*step+step/2; x < x1; x += step) for (let z = Math.floor(z0/step)*step+step/2; z < z1; z += step)
          if (inside(rings,x,z) && edgeDistance(rings,x,z) >= inset) pts.push([x,z,step*step])
        return pts
      }
      let pts = grid(2,1)
      if (pts.length < 4) pts = grid(1,.5)
      if (!pts.length) pts = grid(.5,.3)
      const m = measure(pts,shell,colliders)
      if (!m.samples) { out.undrawn++; continue }
      const real = tt.height[b]/10
      out.buildings.push({id:tt.id[b],x:Math.round((x0+x1)/2),z:Math.round((z0+z1)/2),real,height:+heightAt(real,rings[0][0],rings[0][1],tt.id[b]).toFixed(1),
        top:+(m.top-STREET).toFixed(1),samples:m.samples,solid:m.solid,hollow:m.hollow,hollow5:m.hollow5,gap:+m.gap.toFixed(2),worst:m.worst,
        district:district((x0+x1)/2,(z0+z1)/2)})
    }
  }
  // Landmarks, once each, with the tile they live on.
  for (const g of near) {
    if (!g.owner.startsWith('landmark:') || !g.home) continue
    const full = isle.globals.find(x => x.owner === g.owner)
    const shell = new Drawn()
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
    for (const p of full.tris) {
      shell.add(p.pos,p.index,0,p.matrix)
      x0 = Math.min(x0,p.box[0]); z0 = Math.min(z0,p.box[1]); x1 = Math.max(x1,p.box[2]); z1 = Math.max(z1,p.box[3])
    }
    shell.index()
    const own = new Colliders([...full.colliders,...(t?.colliders ?? [])])
    const pts = []
    for (let x = Math.floor(x0/2)*2+1; x < x1; x += 2) for (let z = Math.floor(z0/2)*2+1; z < z1; z += 2) pts.push([x,z,4])
    const m = measure(pts,shell,own)
    out.landmarks.push({owner:g.owner,colliders:full.colliders.length,samples:m.samples,solid:m.solid,hollow:m.hollow,hollow5:m.hollow5,
      gap:+m.gap.toFixed(2),worst:m.worst,top:+(m.top-STREET).toFixed(1),district:district((x0+x1)/2,(z0+z1)/2)})
  }
  return out
}

// The far tier's buildings in cells no near tile replaces.
export function farOnly(isle) {
  const far = decodeFar(read(isle.index.files.far))
  const g = isle.index.grid, have = new Set(isle.tiles.map(e => e.i+','+e.j)), skip = suppressor()
  const list = []
  for (let b = 0; b < far.count; b++) {
    const cell = far.tile[b], i = g.i0+cell%g.cols, j = g.j0+Math.floor(cell/g.cols)
    if (have.has(i+','+j) || skip?.(far.bin[b],far.rings[b])) continue
    const r = far.rings[b]
    list.push({id:far.id[b],i,j,x:Math.round(r[0]),z:Math.round(r[1]),height:+heightAt(far.height[b]/10,r[0],r[1],far.id[b]).toFixed(1)})
  }
  return {count:far.count,list}
}

export const NONE = b => b.samples > 0 && b.solid === 0
export const SMALLER = b => b.solid > 0 && b.hollow >= 8

function summarise(results,far) {
  const by = {}, bad = []
  const row = d => by[d] ??= {buildings:0,lifted:0,none:0,smaller:0,landmarks:0,lmNone:0,lmSmaller:0}
  let suppressed = 0, undrawn = 0
  for (const r of results) {
    if (r.error) continue
    suppressed += r.suppressed; undrawn += r.undrawn
    for (const b of r.buildings) {
      const o = row(b.district)
      o.buildings++
      if (b.real < 30) o.lifted++
      if (NONE(b)) { o.none++; bad.push({kind:'none',...b}) }
      else if (SMALLER(b)) { o.smaller++; bad.push({kind:'smaller',...b}) }
    }
    for (const l of r.landmarks) {
      const o = row(l.district)
      o.landmarks++
      if (NONE(l)) { o.lmNone++; bad.push({kind:'landmark none',...l}) }
      else if (SMALLER(l)) { o.lmSmaller++; bad.push({kind:'landmark smaller',...l}) }
    }
  }
  return {by,bad,suppressed,undrawn,far:far ? {count:far.count,only:far.list.length,list:far.list.slice(0,40)} : null,
    errors:results.filter(r => r.error).map(r => [r.i,r.j,r.error.split('\n')[0]])}
}

function print(s,list) {
  const order = ['FiDi','Tribeca/SoHo','Village','LES','Chelsea-Gramercy','Midtown','UWS','UES','Harlem','Washington Heights']
  console.log('district            buildings walk-ups  none  smaller>1m   landmarks  none  smaller>1m')
  const total = {buildings:0,lifted:0,none:0,smaller:0,landmarks:0,lmNone:0,lmSmaller:0}
  for (const d of [...order,...Object.keys(s.by).filter(d => !order.includes(d))]) {
    const o = s.by[d]
    if (!o) continue
    for (const k in total) total[k] += o[k]
    console.log(`${d.padEnd(20)}${String(o.buildings).padStart(8)}${String(o.lifted).padStart(8)}${String(o.none).padStart(7)}${String(o.smaller).padStart(12)}${String(o.landmarks).padStart(12)}${String(o.lmNone).padStart(6)}${String(o.lmSmaller).padStart(12)}`)
  }
  const o = total
  console.log(`${'all'.padEnd(20)}${String(o.buildings).padStart(8)}${String(o.lifted).padStart(8)}${String(o.none).padStart(7)}${String(o.smaller).padStart(12)}${String(o.landmarks).padStart(12)}${String(o.lmNone).padStart(6)}${String(o.lmSmaller).padStart(12)}`)
  console.log(`suppressed by landmarks ${s.suppressed}; with no drawn mass ${s.undrawn}`+(s.far ? `; far tier ${s.far.count}, of them in cells with no near tile ${s.far.only}` : ''))
  if (s.errors.length) console.log('tiles that failed',s.errors.length,JSON.stringify(s.errors.slice(0,5)))
  for (const b of s.bad.sort((a,b) => b.hollow-a.hollow).slice(0,list))
    console.log(`  ${b.kind.padEnd(17)} ${(b.owner ?? 'building '+b.id).padEnd(26)} ${b.district.padEnd(18)} at ${b.x ?? ''},${b.z ?? ''} top ${b.top} m, ${b.hollow} m² > 1 m off, gap ${b.gap} m, e.g. ${JSON.stringify(b.worst[0] ?? null)}`)
}

if (process.env.SOLID_WORKER) {
  const isle = island()
  process.on('message',({i,j}) => {
    let r
    try { r = solidTile(isle,i,j) } catch (e) { r = {i,j,error:String(e.stack || e)} }
    process.send(r)
  })
  process.send({ready:true})
} else if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  if (process.argv.includes('--help')) {
    console.log(readFileSync(fileURLToPath(import.meta.url),'utf8').split('\n').filter(l => l.startsWith('//')).map(l => l.slice(3)).join('\n'))
    process.exit(0)
  }
  const isle = island()
  const which = arg('tiles','all')
  const tiles = which === 'all' ? isle.tiles.map(e => [e.i,e.j]) : which.split(';').map(s => s.split(',').map(Number))
  const jobs = Math.max(1,Math.min(tiles.length,+arg('jobs',Math.max(1,Math.min(6,cpus().length-1)))))
  const queue = tiles.slice(), results = [], began = Date.now()
  await Promise.all(Array.from({length:jobs},() => new Promise(resolve => {
    const w = fork(fileURLToPath(import.meta.url),process.argv.slice(2),{env:{...process.env,SOLID_WORKER:'1'}})
    const next = () => { const t = queue.shift(); if (!t) { w.kill(); resolve(); return } w.send({i:t[0],j:t[1]}) }
    w.on('message',m => {
      if (!m.ready) {
        results.push(m)
        if (m.error) console.error('tile',m.i,m.j,m.error.split('\n')[0])
        if (results.length%100 === 0) console.error(`${results.length}/${tiles.length} tiles, ${((Date.now()-began)/1000).toFixed(0)} s`)
      }
      next()
    })
    w.on('exit',code => { if (code) console.error('worker exited',code); resolve() })
  })))
  const s = summarise(results,which === 'all' ? farOnly(isle) : null)
  s.seconds = (Date.now()-began)/1000
  if (arg('out',null)) writeFileSync(arg('out'),JSON.stringify({summary:s,tiles:results}))
  print(s,+arg('list',20))
}
