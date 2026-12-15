// The tall anchors over the low districts: placed by rule from a tile,
// the same every time, standing on their roofs, with colliders to swing
// from, and light enough models.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {decodeTile} from '../src/island/format.js'
import {placeAnchors,ANCHOR_KINDS} from '../src/island/anchors/place.js'
import {dresser,kinds} from '../src/island/anchors/index.js'
import {LINES} from '../src/island/anchors/lines-data.js'
import {heightAt} from '../src/island/scale.js'
import {dressers,kinds as registry} from '../src/island/dress/index.js'

const dir = new URL('../data/island/',import.meta.url)
const index = JSON.parse(readFileSync(new URL('index.json',dir)))
const tile = (i,j) => {
  const f = readdirSync(dir).find(n => n.startsWith(`t${i}_${j}-`))
  const u = gunzipSync(readFileSync(new URL(f,dir)))
  return decodeTile(u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength))
}

test('the anchors dress through the seam and every kind has a model', () => {
  assert.ok(dressers.includes(dresser))
  for (const k of ANCHOR_KINDS) assert.ok(registry[k],k)
  for (const [name,k] of Object.entries(kinds)) {
    const g = k.geometry(), n = g.index.count/3
    assert.ok(n > 4 && n < 2500,name+' '+n)
    for (const l of k.lods ?? []) assert.ok(l.geometry().index.count/3 < n,name)
  }
})

test('a Harlem tile gets tall anchors above its roofs, the same every time', () => {
  const t = tile(26,0)
  const a = placeAnchors(t,index.bands,{heightAt}), b = placeAnchors(t,index.bands,{heightAt})
  assert.deepEqual(a.shapes,b.shapes)
  const counts = Object.fromEntries(Object.entries(a.out).map(([k,v]) => [k,v.count]))
  assert.ok(counts['tank-stand'] + counts.steeple + counts['sign-frame'] + counts['crane-mast'] > 5,JSON.stringify(counts))
  // Colliders are [x,y,z,w,h,d,yaw,r], inside or near the tile, and some
  // stand well above the walk-ups' lifted roofs.
  assert.equal(a.shapes.length % 8,0)
  let tall = 0
  for (let k = 0; k < a.shapes.length; k += 8) {
    const [x,y,z,w,h,d] = a.shapes.slice(k,k+8)
    assert.ok(w > 0 && h > 0 && d > 0)
    assert.ok(x > 26*256-80 && x < 27*256+80 && z > -80 && z < 256+80)
    if (y+h/2 > -19.2+44) tall++
  }
  assert.ok(tall > 3,String(tall))
  const r = dresser(t,{bands:index.bands,heightAt})
  assert.equal(r.colliders.length,a.shapes.length/8)
})

test('the raised lines run where the city has them', () => {
  const byName = Object.fromEntries(LINES.map(l => [l.name,l]))
  // The avenue's rail viaduct through East Harlem: some 3 km up the island.
  const v = byName['avenue viaduct'].points
  assert.ok(v.at(-2)-v[0] > 2500)
  for (const l of LINES) for (let k = 2; k < l.points.length; k += 2) {
    const step = Math.hypot(l.points[k]-l.points[k-2],l.points[k+1]-l.points[k-1])
    assert.ok(step < 45,l.name+' '+step)
  }
})

test('the Village gets clock towers over its roofs and cranes clear their tiles', () => {
  let towers = 0
  for (const [i,j] of [[-10,-1],[-8,-1],[-8,-2],[-9,-1]]) {
    const a = placeAnchors(tile(i,j),index.bands,{heightAt})
    const m = a.out['clock-tower']
    for (let k = 0; k < m.count; k++) {
      const [,y,,,w,h] = m.data.subarray(k*8,k*8+8)
      assert.ok(w >= 4.5 && w <= 9 && h > 16,String([w,h]))
      // The tip stands well over the Village's lifted roof line.
      assert.ok(y+h > -19.2+80,String(y+h))
      towers++
    }
  }
  assert.ok(towers >= 3,String(towers))
})

test('the viaduct runs clear of the avenue fronts, no blocks on it', async () => {
  const {underViaduct} = await import('../src/island/anchors/median.js')
  const {landmarks} = await import('../src/island/landmarks/index.js')
  assert.ok(landmarks.some(l => l.contains === underViaduct))
  const v = LINES.find(l => l.name === 'avenue viaduct').points
  // The median's own structures go; the avenue's fronts stay.
  assert.ok(underViaduct(v[40],v[41]+3))
  assert.ok(!underViaduct(v[40],v[41]+20) && !underViaduct(v[40],v[41]-20))
})

test('the city\'s elevated line runs the island\'s lines, bay by bay, trains on its tracks', async () => {
  const {straighten} = await import('../src/island/anchors/median.js')
  const {along,line} = await import('../src/world/el/plan.js')
  const lines = along(LINES.map(l => straighten(l.points)))
  assert.equal(lines.length,LINES.length)
  for (const [k,p] of lines.entries()) {
    // Straightened within a couple of metres of the data, ends kept.
    const raw = LINES[k].points, s = p.points
    assert.deepEqual([s[0],s[1],s.at(-2),s.at(-1)],[raw[0],raw[1],raw.at(-2),raw.at(-1)])
    // Bays a bay apart, end to end, none longer than the city's.
    for (const [i,b] of p.bays.entries()) {
      assert.ok(b.length <= line.bay+1e-6 && b.length > line.bay-.5,`${LINES[k].name} bay ${i} ${b.length}`)
      if (i) assert.ok(Math.hypot(b.x-p.bents[i].x,b.z-p.bents[i].z) < 1e-6)
    }
    assert.ok(p.bays.length*line.bay > p.length-line.bay)
    // Two trains to a track; a running one sits beside the line, turned to it.
    for (const t of [0,31,77.5,400]) {
      const boxes = p.trains(t)
      assert.equal(boxes.length,4)
      for (const b of boxes) {
        assert.ok(Number.isFinite(b.x+b.z+b.yaw+b.vx+b.vz))
        if (!b.inside) { assert.equal(b.y,-400); continue }
        let best = Infinity
        for (let i = 0; i+3 < s.length; i += 2) {
          const ax = s[i], az = s[i+1], dx = s[i+2]-ax, dz = s[i+3]-az
          // Past either end, straight on: a train runs half into its barn.
          const raw = ((b.x-ax)*dx+(b.z-az)*dz)/(dx*dx+dz*dz)
          const f = Math.max(i ? 0 : -Infinity,Math.min(i+4 < s.length ? 1 : Infinity,raw))
          best = Math.min(best,Math.hypot(b.x-ax-dx*f,b.z-az-dz*f))
        }
        assert.ok(best < line.tracks+3,`${LINES[k].name} train ${best}`)
        assert.ok(Math.abs(Math.hypot(b.vx,b.vz)-line.speed) < 1e-9)
      }
    }
  }
})
