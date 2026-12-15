// A building a landmark leaves out is not drawn, so nothing is dressed on
// it: no shopfronts or stoops, no anchors floating where it stood.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {decodeTile} from '../src/island/format.js'
import {suppressor,dressTile} from '../src/island/seams.js'
import {bandAt,buildTile} from '../src/island/build.js'
import {medianPieces,COLUMNS} from '../src/island/dress/median.js'

const dir = new URL('../data/island/',import.meta.url)
const index = JSON.parse(readFileSync(new URL('index.json',dir)))
const tile = (i,j) => {
  const f = readdirSync(dir).find(n => n.startsWith(`t${i}_${j}-`))
  const u = gunzipSync(readFileSync(new URL(f,dir)))
  return decodeTile(u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength))
}
// What is dressed onto a building: its fronts' things and the anchors set
// on roofs (its roof's own things and fire escapes are the block engine's,
// built only for the buildings drawn) (the raised lines' own decks and stations stand
// over the median by design).
const ON_BUILDINGS = new Set(['stoop','shopfront','awning','nameplate','tank-raised','tank-stand','steeple','sign-frame','clock-tower'])

// Distance from a point to a ring (0 inside).
function distance(ring,x,z) {
  let inside = false, best = Infinity
  for (let i = 0, j = ring.length-2; i < ring.length; j = i, i += 2) {
    const ax = ring[j], az = ring[j+1], bx = ring[i], bz = ring[i+1]
    if ((az > z) !== (bz > z) && x < ax+(z-az)*(bx-ax)/(bz-az)) inside = !inside
    const dx = bx-ax, dz = bz-az, f = Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz || 1)))
    best = Math.min(best,Math.hypot(x-ax-dx*f,z-az-dz*f))
  }
  return inside ? 0 : best
}

test('nothing is dressed on a footprint the landmarks leave out', () => {
  const skip = suppressor()
  // The tiles under the avenue viaduct, where its median's sheds are left out.
  let checked = 0
  for (const [i,j] of [[24,1],[25,1],[28,1],[29,1]]) {
    const t = tile(i,j), band = bandAt(index.bands,(i+.5)*256)
    const gone = []
    for (let b = 0; b < t.count; b++) if (skip(t.bin[b],t.rings[b][0])) gone.push(t.rings[b][0])
    assert.ok(gone.length,`${i},${j}`)
    const {dress} = dressTile(t,{bands:index.bands,band})
    for (const [n,m] of dress.matrices.entries()) for (let k = 0; k < m.length; k += 16) {
      if (!ON_BUILDINGS.has(dress.kinds[n])) continue
      const x = m[k+12], y = m[k+13], z = m[k+14]
      // Above the street: on a roof or a wall, not the pavement's own things.
      if (y < -19.2+2) continue
      checked++
      for (const ring of gone) assert.ok(distance(ring,x,z) > 1.2,`tile ${i},${j}: a ${dress.kinds[n]} at ${x|0},${y|0},${z|0} on a left-out footprint`)
    }
  }
  assert.ok(checked > 50)
})

test('the block engine builds nothing on a footprint the landmarks leave out', () => {
  const skip = suppressor()
  let checked = 0
  for (const [i,j] of [[24,1],[25,1],[28,1],[29,1]]) {
    const t = tile(i,j)
    const gone = []
    for (let b = 0; b < t.count; b++) if (skip(t.bin[b],t.rings[b][0])) gone.push(t.rings[b][0])
    // Its roofs' tanks and fittings and its escapes all collide: no
    // building's or facade's collider stands over a left-out footprint
    // above the street (the dressing's raised lines do, by design).
    const {shapes,owners} = buildTile(t,index.bands,{detail:'all'})
    for (let k = 0; k < shapes.length; k += 8) {
      if (owners[k/8] === 3) continue
      const x = shapes[k], y = shapes[k+1]-shapes[k+4]/2, z = shapes[k+2]
      if (y < -19.2+2) continue
      checked++
      for (const ring of gone) assert.ok(distance(ring,x,z) > 1.2,`tile ${i},${j}: a collider at ${x|0},${y|0},${z|0} on a left-out footprint`)
    }
  }
  assert.ok(checked > 100,String(checked))
})

test('the median under the viaduct is a kerbed island, open at the cross streets, and lit', () => {
  const skip = suppressor()
  let lamps = 0, islands = 0
  // Whether x,z stands on one of the island's pieces, and how far inside.
  const on = (pieces,x,z) => pieces.some(q => {
    const u = (x-q.ax)*q.ux+(z-q.az)*q.uz, o = (x-q.ax)*q.nx+(z-q.az)*q.nz
    return u >= 0 && u <= Math.hypot(q.bx-q.ax,q.bz-q.az) && o <= q.half[0] && -o <= q.half[1]
  })
  for (const [i,j] of [[24,1],[25,1],[29,1]]) {
    const t = tile(i,j), band = bandAt(index.bands,(i+.5)*256)
    const pieces = medianPieces(t)
    assert.ok(pieces.length >= 6,`${i},${j}`)
    // Every cleared shed's place is on the island.
    for (let b = 0; b < t.count; b++) if (skip(t.bin[b],t.rings[b][0])) {
      islands++
      const ring = t.rings[b][0]
      let x = 0, z = 0
      for (let k = 0; k < ring.length; k += 2) { x += ring[k]; z += ring[k+1] }
      assert.ok(on(pieces,x/(ring.length/2),z/(ring.length/2)),`${i},${j} shed ${b}`)
    }
    // Its columns stand on it, clear of its kerbs.
    for (const q of pieces) assert.ok(q.half[0] > COLUMNS+.5 && q.half[1] > COLUMNS+.5)
    const {dress,colliders} = dressTile(t,{bands:index.bands,band})
    const n = dress.kinds.indexOf('lamp'), m = dress.matrices[n]
    for (let k = 0; k < m.length; k += 16) {
      const x = m[k+12], y = m[k+13], z = m[k+14]
      if (!on(pieces,x,z)) continue
      lamps++
      // On the street, its post one to swing from.
      assert.ok(Math.abs(y+19.2) < .01)
      assert.ok(colliders.some(c => Math.abs(c[0]-x) < .01 && Math.abs(c[2]-z) < .01 && c[4] > 7),`${x|0},${z|0}`)
    }
  }
  assert.equal(islands,6)
  assert.ok(lamps >= 24,String(lamps))
  // The cross street at 6590 comes through with room for its crosswalks.
  const pieces = medianPieces(tile(25,1))
  for (const q of pieces) assert.ok(Math.max(q.ax,q.bx) < 6590-7.5-3 || Math.min(q.ax,q.bx) > 6590+7.5+3)
  // The tile builder lays the island's paving and its lit kerbs.
  const {solid} = buildTile(tile(25,1),index.bands,{plain:true})
  const p = solid.attributes.position.array
  let paved = 0, kerbs = 0
  for (let k = 0; k < p.length; k += 3) {
    if (p[k] < 6440 || p[k] > 6660) continue
    if (Math.abs(p[k+1]-(-19.2+.1)) < .005 && p[k+2] > 392 && p[k+2] < 411) paved++
    if (Math.abs(p[k+1]-(-19.2+.12)) < .005 && (Math.abs(p[k+2]-392.4) < 1 || Math.abs(p[k+2]-410.6) < 1)) kerbs++
  }
  assert.ok(paved >= 24,String(paved))
  assert.ok(kerbs >= 24,String(kerbs))
})
