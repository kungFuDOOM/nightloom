// The avenue corners of the walk-up districts, built a band taller. In
// the real city the corner lots on the avenues are where the taller
// elevator buildings stand; here they are raised further so a swing up an
// avenue through Harlem, the Village or the Upper West Side has something
// above it to catch. Reads the island's own tiles (data/island) and writes
// the raised buildings' ids and their added height (built metres) to
// src/island/corners-data.js, which scale.js adds to heightAt.
//
// At each crossing of an avenue (a street up the island) and a cross
// street, in each of its four corners: the building nearest the crossing,
// and any within REACH m of it, form a group, raised together by one
// amount so their own order is kept. Neighbours are the buildings within
// NEAR m on the same block (no street between). A low neighbour the group
// would pass joins it; any other taller neighbour bounds the amount, so
// no building is drawn below a lower one on its own block. The amount is
// LIFT at most; a corner that would gain less than LEAST, or whose group
// grows past GROUP buildings, is left as it is. Only low buildings (real
// height under LOW m) are raised, and only whole houses: a kiosk, shed or
// sliver of a lot (the small family, or under FIT m² or 7.5 m: what the
// facades leave as a plain block) is never raised, nor anchors a corner.
// No building is raised past SLENDER times the width of its lot (the
// square root of its area), so a narrow lot does not become a column.
// The same file holds the small family's caps: a kiosk, shed or booth is
// drawn no taller than WIDE times its lot's width (see below).
//
// node tools/island/corners.mjs [--out FILE]
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {parseArgs} from 'node:util'
import {decodeTile} from '../../src/island/format.js'
import {heightAt,scaleAt} from '../../src/island/scale.js'
import {centroid,area} from '../../src/island/polygon.js'
import {SMALL} from '../../src/island/classify.js'

const {values:arg} = parseArgs({options:{help:{type:'boolean'},
  out:{type:'string',default:new URL('../../src/island/corners-data.js',import.meta.url).pathname}}})
if (arg.help) { console.log('node tools/island/corners.mjs [--out FILE]'); process.exit(0) }

// Walk-up districts, by the index's band names.
const DISTRICTS = ['Village and Lower East Side','Upper East and West Side','Harlem','Washington Heights and Inwood']
const LIFT = 38, LEAST = 18, LOW = 40, REACH = 12, NEAR = 60, GROUP = 8, FIT = 60, SLENDER = 8, WIDE = 2

const dir = new URL('../../data/island/',import.meta.url)
const index = JSON.parse(readFileSync(new URL('index.json',dir)))
const bandOf = x => { let k = 0; for (let i = 1; i < index.bands.length; i++) if (x >= index.bands[i].from) k = i; return index.bands[k].name }
const files = readdirSync(dir).filter(n => /^t-?\d+_-?\d+-/.test(n)).sort()
const tiles = files.map(f => { const u = gunzipSync(readFileSync(new URL(f,dir))); return decodeTile(u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength)) })

// Every building once, with its place and built height; every street
// segment, to tell a neighbour across a street from one on the block.
const CELL = 50
const buildings = new Map(), grid = new Map(), segments = new Map()
const into = (map,i,j,v) => { const k = i+','+j; if (!map.has(k)) map.set(k,[]); map.get(k).push(v) }
for (const t of tiles) {
  for (const s of t.streets ?? []) {
    if (s.own === false) continue
    const p = s.points
    for (let k = 2; k < p.length; k += 2) {
      const seg = [p[k-2],p[k-1],p[k],p[k+1]]
      for (let i = Math.floor(Math.min(seg[0],seg[2])/CELL); i <= Math.floor(Math.max(seg[0],seg[2])/CELL); i++)
        for (let j = Math.floor(Math.min(seg[1],seg[3])/CELL); j <= Math.floor(Math.max(seg[1],seg[3])/CELL); j++) into(segments,i,j,seg)
    }
  }
  for (let b = 0; b < t.count; b++) {
    if (buildings.has(t.id[b])) continue
    const ring = t.rings[b][0], real = t.height[b]/10, [cx,cz] = centroid(ring)
    const size = Math.abs(area(ring))
    const o = {id:t.id[b],ring,real,cx,cz,built:heightAt(real,ring[0],ring[1]),size,
      fit:t.family[b] !== SMALL && size >= FIT && real >= 7.5,small:t.family[b] === SMALL}
    buildings.set(o.id,o)
    into(grid,Math.floor(cx/CELL),Math.floor(cz/CELL),o)
  }
}
const around = (x,z,r) => {
  const out = []
  for (let i = Math.floor((x-r)/CELL); i <= Math.floor((x+r)/CELL); i++)
    for (let j = Math.floor((z-r)/CELL); j <= Math.floor((z+r)/CELL); j++)
      for (const b of grid.get(i+','+j) ?? []) if (Math.hypot(b.cx-x,b.cz-z) <= r) out.push(b)
  return out
}
const side = (ax,az,bx,bz,x,z) => Math.sign((bx-ax)*(z-az)-(bz-az)*(x-ax))
function streetBetween(a,b) {
  const seen = new Set()
  for (let k = 0; k <= 8; k++) {
    const x = a.cx+(b.cx-a.cx)*k/8, z = a.cz+(b.cz-a.cz)*k/8, key = Math.floor(x/CELL)+','+Math.floor(z/CELL)
    if (seen.has(key)) continue
    seen.add(key)
    for (const [px,pz,qx,qz] of segments.get(key) ?? [])
      if (side(a.cx,a.cz,b.cx,b.cz,px,pz)*side(a.cx,a.cz,b.cx,b.cz,qx,qz) < 0 &&
        side(px,pz,qx,qz,a.cx,a.cz)*side(px,pz,qx,qz,b.cx,b.cz) < 0) return true
  }
  return false
}
const blockOf = new Map()
const block = b => {
  if (!blockOf.has(b.id)) blockOf.set(b.id,around(b.cx,b.cz,NEAR).filter(n => n !== b && !streetBetween(b,n)))
  return blockOf.get(b.id)
}

// The crossings of an avenue and a cross street, by their ends.
const nodes = new Map()
for (const t of tiles) for (const s of t.streets ?? []) {
  if (s.kind !== 1 || s.own === false) continue
  const p = s.points, n = p.length
  for (const [x,z,ox,oz] of [[p[0],p[1],p[2],p[3]],[p[n-2],p[n-1],p[n-4],p[n-3]]]) {
    const key = Math.round(x/3)+','+Math.round(z/3)
    if (!nodes.has(key)) nodes.set(key,{x,z,ways:[]})
    const len = Math.hypot(ox-x,oz-z) || 1
    nodes.get(key).ways.push({ux:(ox-x)/len,uz:(oz-z)/len})
  }
}

// The small family (kiosks, sheds, booths) held to WIDE times its lot's
// width, or its real height at the place's factor if that is more, and
// never below a lower neighbour on its block: lowest first, so a capped
// neighbour counts at its capped height.
const cap = new Map()
for (const b of [...buildings.values()].filter(b => b.small).sort((a,b) => a.real-b.real || a.id-b.id)) {
  let most = Math.max(WIDE*Math.sqrt(b.size),b.real*scaleAt(b.ring[0],b.ring[1]))
  for (const n of block(b)) if (n.real < b.real) most = Math.max(most,n.built)
  if (most < b.built) { cap.set(b.id,Math.ceil(most*10)); b.built = Math.ceil(most*10)/10 }
}

const lift = new Map(), raisedBy = b => lift.get(b.id) ?? 0
let corners = 0, raised = 0
const skipped = {tall:0,order:0,empty:0,large:0,outside:0}
for (const node of [...nodes.values()].sort((a,b) => a.x-b.x || a.z-b.z)) {
  if (!DISTRICTS.includes(bandOf(node.x))) continue
  if (!node.ways.some(w => Math.abs(w.ux) > .9) || !node.ways.some(w => Math.abs(w.uz) > .7)) continue
  for (const su of [1,-1]) for (const sv of [1,-1]) {
    corners++
    const quarter = around(node.x,node.z,60).filter(b => b.fit && (b.cx-node.x)*su > 0 && (b.cz-node.z)*sv > 0)
    const reach = b => { let d = Infinity; for (let i = 0; i < b.ring.length; i += 2) d = Math.min(d,Math.hypot(b.ring[i]-node.x,b.ring[i+1]-node.z)); return d }
    const first = Math.min(...quarter.map(reach))
    const group = first < 48 ? quarter.filter(b => reach(b) < first+REACH) : []
    if (!group.length) { skipped.empty++; continue }
    if (group.some(b => b.real >= LOW || lift.has(b.id))) { skipped.tall++; continue }
    // A low neighbour on the block that the raised group would pass joins it.
    const passes = n => group.some(m => n.real > m.real && n.built+raisedBy(n)-m.built < LIFT)
    for (let grew = true; grew && group.length <= GROUP;) {
      grew = false
      for (const m of [...group]) for (const n of block(m))
        if (n.fit && !group.includes(n) && !lift.has(n.id) && n.real < LOW && passes(n)) { group.push(n); grew = true }
    }
    if (group.some(b => !DISTRICTS.includes(bandOf(b.cx)))) { skipped.outside++; continue }
    if (group.length > GROUP) { skipped.large++; continue }
    let most = LIFT
    for (const m of group) most = Math.min(most,SLENDER*Math.sqrt(m.size)-m.built)
    for (const m of group) for (const n of block(m))
      if (!group.includes(n) && n.real > m.real) most = Math.min(most,n.built+raisedBy(n)-m.built)
    if (most < LEAST) { skipped.order++; continue }
    for (const m of group) lift.set(m.id,Math.floor(most))
    raised++
  }
}
const ids = [...lift.keys()].sort((a,b) => a-b), capped = [...cap.keys()].sort((a,b) => a-b)
writeFileSync(arg.out,`// Generated by tools/island/corners.mjs: the walk-up districts' avenue
// corner buildings raised a band taller, by id, and the metres added to
// their built height (see scale.js).
export const IDS = new Uint32Array(${JSON.stringify(ids)})
export const LIFTS = new Uint8Array(${JSON.stringify(ids.map(id => lift.get(id)))})
// The small family's capped heights (built, decimetres), by id.
export const CAPPED = new Uint32Array(${JSON.stringify(capped)})
export const CAPS = new Uint16Array(${JSON.stringify(capped.map(id => cap.get(id)))})
`)
console.log({nodes:nodes.size,corners,raised,buildings:ids.length,skipped,capped:capped.length})
