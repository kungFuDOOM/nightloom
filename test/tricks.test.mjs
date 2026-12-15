// The tucked flips a release can earn: how long they take, which way they
// go round, and when there is the air to finish one.
import test from 'node:test'
import assert from 'node:assert/strict'
import { flips, room, airLeft } from '../src/player/tricks.js'

const flying = (extra={}) => ({mode:'air', dive:false, touchdown:Infinity, clearance:150,
  velocity:{x:0,y:-10,z:20}, ...extra})

test('each flip takes between half a second and eight tenths',()=>{
  for (const {span} of Object.values(flips)) assert(span >= .5 && span <= .8)
})

test('the front flip and the back flip go round opposite ways',()=>{
  assert.equal(flips.front.side, -flips.back.side)
  assert.equal(Math.abs(flips.front.side), 1)
})

test('a flip starts only with the air to finish it',()=>{
  const {span} = flips.back
  assert(room(flying(),span))
  assert(!room(flying({touchdown:.4}),span),'contact forecast')
  // Two metres above a roof, falling: about a quarter second left.
  assert(!room(flying({clearance:2}),span))
  // Rising fast from close to a roof still gives the time.
  assert(room(flying({clearance:1, velocity:{x:0,y:12,z:10}}),span))
  assert(Math.abs(airLeft({clearance:0, velocity:{y:11.75}})-1) < 1e-9)
})
