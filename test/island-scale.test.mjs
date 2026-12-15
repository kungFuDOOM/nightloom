import test from 'node:test'
import assert from 'node:assert/strict'
import {heightAt,scaleAt,storeys} from '../src/island/scale.js'

test('the island is built taller than the data, most of all downtown, and order is kept in every place',() => {
  // Walk-ups stand as tall as today's mid-rise streets; downtown towers more than double.
  assert.ok(heightAt(17) > 55 && heightAt(17) < 65)
  assert.ok(heightAt(100,-5200,0) > 1.9*100)
  assert.ok(heightAt(100,-5200,0) > heightAt(100,400,90)*1.3)
  // The very tallest keep only part of the gain.
  assert.ok(heightAt(541,-5000,0) < 541*1.6 && heightAt(541,-5000,0) > 541*1.4)
  for (const [x,z] of [[-5800,0],[-3600,500],[-2400,0],[400,90],[10650,-1630]]) {
    let last = -Infinity
    for (let h = 0; h <= 600; h += .25) { const v = heightAt(h,x,z); assert.ok(v > last,`${h} at ${x}`); last = v }
  }
  // Smooth along the island: a few per cent a hundred metres at most.
  for (let x = -6000; x < 15000; x += 10) assert.ok(Math.abs(scaleAt(x+100)-scaleAt(x)) < .07)
})

test('a part of a building keeps its share of the building\'s height, in its own place',() => {
  for (const [x,z] of [[-5200,0],[400,90],[10650,-1630]]) {
    const y = storeys(381,x,z)
    assert.ok(Math.abs(y(381)-heightAt(381,x,z)) < 1e-9)
    assert.ok(Math.abs(y(190.5)/y(381)-.5) < 1e-9)
  }
  // Downtown, the same tower's parts stand taller than in Midtown.
  assert.ok(storeys(200,-5200,0)(100) > storeys(200)(100)*1.2)
})

test('a building\'s parts start at the street, rise, and meet its lifted top',() => {
  for (const top of [5,16,28,45.8,68,90,120,381]) {
    const at = storeys(top)
    assert.equal(at(0),0)
    assert.ok(Math.abs(at(top)-heightAt(top)) < 1e-9,`${top}`)
    for (let h = .5; h <= top; h += .5) assert.ok(at(h) > at(h-.5),`${top}: rises at ${h}`)
  }
})

test('the lift grows in from 4 m real, so kiosks and sheds keep about their own size',() => {
  for (const h of [1,2.5,4]) assert.ok(Math.abs(heightAt(h)-h*scaleAt()) < 1e-9,String(h))
  assert.ok(heightAt(6) < 6*scaleAt()+24*scaleAt()*.5)
  // From 9 m the walk-ups get the whole lift, as before.
  assert.ok(Math.abs(heightAt(10)-(10+24)*scaleAt()) < 1e-9)
})
