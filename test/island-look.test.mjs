import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {raised,islandLook,settings} from '../src/island/look/index.js'
import {lenses,tint,WARM,COLD,LENS} from '../src/island/look/lights.js'
import {fit} from '../src/render/shadows.js'

const sun = () => new Vector3(.26,.225,-.94).normalize()
const degrees = v => Math.asin(v.y/v.length())*180/Math.PI

test('a raised sun keeps its bearing and takes the asked height', () => {
  const s = sun(), r = raised(s,24)
  assert.ok(Math.abs(degrees(r)-24) < 1e-6)
  assert.ok(Math.abs(Math.atan2(r.x,r.z)-Math.atan2(s.x,s.z)) < 1e-9)
  assert.ok(Math.abs(r.length()-1) < 1e-9)
})

test('along the cross streets the sun has no uptown part and keeps its side', () => {
  const r = raised(sun(),13,true)
  assert.equal(r.x,0)
  assert.ok(r.z < 0)
  assert.ok(Math.abs(degrees(r)-13) < 1e-6)
})

test('by default the island keeps the city sun and casts its shadows from higher, a few degrees off the cross streets', () => {
  assert.equal(settings.sun,null)
  const u = {sun:{value:sun()}}
  islandLook({u})
  assert.ok(u.sun.value.equals(sun()))
  assert.ok(Math.abs(degrees(u.shadowSun.value)-settings.shadowSun) < 1e-6)
  assert.ok(Math.abs(Math.atan2(u.shadowSun.value.x,-u.shadowSun.value.z)*180/Math.PI-settings.bearing) < 1e-9)
  assert.equal(Math.sign(u.shadowSun.value.x),Math.sign(sun().x))
  const plain = {sun:{value:sun()}}
  islandLook(plain,{shadowSun:null})
  assert.equal(plain.shadowSun,undefined)
})

test('a shadow sun is used to fit the baked maps, and only when set', () => {
  const lo = new Vector3(-100,-20,-100), hi = new Vector3(100,300,100)
  const u = {sun:{value:sun()},solar_skew:{value:0}}
  const a = fit(lo.clone(),hi.clone(),u)
  u.shadowSun = {value:raised(sun(),40,true)}
  const b = fit(lo.clone(),hi.clone(),u)
  assert.notDeepEqual([a.width,a.height],[b.width,b.height])
  delete u.shadowSun
  assert.deepEqual(fit(lo.clone(),hi.clone(),u),a)
})

test('lamp lenses stand over the pools the street dresser marks', () => {
  const m = new Float32Array(32)
  m.set([1,0,0,0,0,1,0,0,0,0,1,0,10,-19.14,20,1],0)
  m.set([1,0,0,0,0,1,0,0,0,0,1,0,-5,-19.14,7,1],16)
  const p = lenses({kinds:['lamp','pool'],matrices:[new Float32Array(16),m]})
  assert.equal(p.length,6)
  assert.ok(Math.abs(p[1]-(-19.2+LENS)) < 1e-4)
  assert.deepEqual([p[0],p[2],p[3],p[5]],[10,20,-5,7])
  assert.deepEqual(lenses({kinds:['lamp'],matrices:[m]}),[])
  assert.deepEqual(lenses(undefined),[])
})

test('a lamp keeps its colour, and most are sodium', () => {
  assert.equal(tint(12.5,-40),tint(12.5,-40))
  let warm = 0
  for (let i = 0; i < 400; i++) warm += tint(i*31.7,i*-17.3) === WARM ? 1 : 0
  assert.ok(warm > 300 && warm < 400)
  assert.ok([WARM,COLD].includes(tint(3,4)))
})
