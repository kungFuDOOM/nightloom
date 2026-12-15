import test from 'node:test'
import assert from 'node:assert/strict'
import {dressTile} from '../src/island/seams.js'

test('dressers learn the graphics setting',() => {
  const seen = []
  const tile = {i:0,j:0,count:0,streets:[]}
  for (const low of [false,true]) dressTile(tile,{low},[(t,o) => { seen.push(o.low); return {} }])
  assert.deepEqual(seen,[false,true])
})

import {encodeTile,decodeTile} from '../src/island/format.js'
import {kerbs,PAVEMENT} from '../src/island/seams.js'

test('tiles keep which streets are their own and where their fronts stand',() => {
  const streets = [{kind:1,width:16,points:[10,10,200,10],faces:[15.25,0]},
    {kind:2,width:10,points:[0,-20,250,-20],own:false,faces:[9.5,40]}]
  const bytes = encodeTile(0,0,[],streets)
  const t = decodeTile(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
  assert.deepEqual(t.streets.map(s => [s.kind,s.own,s.width,s.faces]),[[1,true,16,[15.25,0]],[2,false,10,[9.5,40]]])
  assert.deepEqual(kerbs(t.streets[0]),[15.25-PAVEMENT,8])
  assert.deepEqual(kerbs(t.streets[1]).map(v => +v.toFixed(2)),[9.5-PAVEMENT,40-PAVEMENT])
})

import {fillTier} from '../src/island/far.js'

test('land with no buildings fills with the same blocks every time, and none where it is skipped',() => {
  const land = [[0,0,600,0,600,400,0,400]]
  const a = fillTier(land,{seed:3}), b = fillTier(land,{seed:3})
  assert.ok(a.walls.attributes.position.count > 400)
  assert.deepEqual(Array.from(a.walls.attributes.position.array.slice(0,30)),Array.from(b.walls.attributes.position.array.slice(0,30)))
  const p = a.walls.attributes.position
  for (let k = 0; k < p.count; k++) assert.ok(p.getX(k) >= 0 && p.getX(k) <= 600 && p.getZ(k) >= 0 && p.getZ(k) <= 400)
  assert.equal(fillTier(land,{skip:() => true}).walls,null)
})
