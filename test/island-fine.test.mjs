import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {refine,FINE,MID,MID_LINGER,EXTRAS,LINGER,NEAR_RING} from '../src/island/index.js'
import {REACH as TIER,LOW as TIER_LOW} from '../src/island/facade/kit.js'

test('a tile asks for its fine layers when near and lets them go well past',() => {
  for (const low of [false,true]) {
    const near = low ? FINE.low : FINE.high
    assert.equal(refine(0,null,low),'ask')
    assert.equal(refine(near,null,low),'ask')
    assert.equal(refine(near+1,null,low),null)
    const job = {state:'shown'}
    assert.equal(refine(near+1,job,low),null,'kept while lingering')
    assert.equal(refine(near+LINGER,job,low),null)
    assert.equal(refine(near+LINGER+1,job,low),'drop')
  }
  // The near ring is drawn alike on both settings.
  assert.equal(FINE.low,FINE.high)
})

test('the mid tier is asked for before it shows and before the finest',() => {
  for (const low of [false,true]) {
    const near = low ? MID.low : MID.high
    assert.equal(refine(near,null,low,MID,MID_LINGER),'ask')
    assert.equal(refine(near+1,null,low,MID,MID_LINGER),null)
    assert.equal(refine(near+MID_LINGER,{state:'shown'},low,MID,MID_LINGER),null)
    assert.equal(refine(near+MID_LINGER+1,{state:'shown'},low,MID,MID_LINGER),'drop')
    assert.ok(near > (low ? FINE.low : FINE.high))
  }
  // Asked for well before the layer's own reach (300 m, or 200 m on the light setting).
  assert.ok(MID.high >= TIER.mid+80 && MID.low >= TIER_LOW.mid+80)
  assert.deepEqual(EXTRAS.map(e => e[0]),['mid','fine'])
})

test('the worker passes the detail asked for to the tile builder',() => {
  const src = readFileSync(new URL('../src/island/worker.js',import.meta.url),'utf8')
  assert.match(src,/detail:data\.detail/)
})

test('the light setting draws the facades\' tiers as the full one within the near ring',() => {
  for (const name of ['near','close']) assert.equal(TIER_LOW[name],TIER[name],name)
  for (const name of Object.keys(TIER)) assert.ok(TIER_LOW[name] >= Math.min(TIER[name],NEAR_RING),name)
  // The fine part brings both of its tiers on either setting.
  const src = readFileSync(new URL('../src/island/build.js',import.meta.url),'utf8')
  assert.match(src,/detail === 'fine' \? \['near','close'\]/)
})
