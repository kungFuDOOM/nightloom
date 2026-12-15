// The walk-up districts' avenue corners, built a band taller.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {decodeFar} from '../src/island/format.js'
import {IDS,LIFTS,CAPPED,CAPS} from '../src/island/corners-data.js'
import {heightAt,cornerLift,heightCap} from '../src/island/scale.js'
import {SMALL} from '../src/island/classify.js'

const dir = new URL('../data/island/',import.meta.url)
const index = JSON.parse(readFileSync(new URL('index.json',dir)))
let raw = readFileSync(new URL(index.files.far,dir))
try { raw = gunzipSync(raw) } catch {}
const far = decodeFar(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength))

test('the raised corners are low buildings in the walk-up districts, a band taller', () => {
  assert.ok(IDS.length > 2000 && IDS.length === LIFTS.length)
  for (const l of LIFTS) assert.ok(l >= 18 && l <= 38)
  const walkups = new Set(['Village and Lower East Side','Upper East and West Side','Harlem','Washington Heights and Inwood'])
  const band = x => { let k = 0; for (let i = 1; i < index.bands.length; i++) if (x >= index.bands[i].from) k = i; return index.bands[k].name }
  const raised = new Set(IDS)
  let seen = 0
  for (let b = 0; b < far.count; b++) {
    if (!raised.has(far.id[b])) continue
    seen++
    const real = far.height[b]/10, [x,z] = far.rings[b]
    assert.ok(real < 40,`${far.id[b]}: ${real}`)
    // (a corner at a district's edge may reach a little past it)
    assert.ok([0,60,-60].some(d => walkups.has(band(x+d))),`${far.id[b]} at ${x}`)
    assert.equal(heightAt(real,x,z,far.id[b]),heightAt(real,x,z)+cornerLift(far.id[b]))
  }
  assert.ok(seen > IDS.length*.9)
  // Without an id nothing is added; each building still rises with its height.
  assert.equal(cornerLift(undefined),0)
  const id = IDS[0]
  let last = -Infinity
  for (let h = 0; h < 200; h += .5) { const v = heightAt(h,7000,-230,id); assert.ok(v > last); last = v }
})

test('the corners are what the tool makes from the island\'s data', () => {
  const out = join(tmpdir(),`corners-${process.pid}.js`)
  execFileSync(process.execPath,[new URL('../tools/island/corners.mjs',import.meta.url).pathname,'--out',out])
  assert.equal(readFileSync(out,'utf8'),readFileSync(new URL('../src/island/corners-data.js',import.meta.url),'utf8'))
})

test('kiosks and sheds are held to about twice their lot\'s width', () => {
  assert.ok(CAPPED.length > 50 && CAPPED.length === CAPS.length)
  const capped = new Set(CAPPED)
  let tall = 0
  for (let b = 0; b < far.count; b++) {
    if (far.family[b] !== SMALL) continue
    const real = far.height[b]/10, [x,z] = far.rings[b], built = heightAt(real,x,z,far.id[b])
    if (capped.has(far.id[b])) assert.ok(built <= heightCap(far.id[b]) && built < heightAt(real,x,z))
    if (built > 30) tall++
  }
  // Hardly any stands as a tower any more.
  assert.ok(tall < 25,String(tall))
})
