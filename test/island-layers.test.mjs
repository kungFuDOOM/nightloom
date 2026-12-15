import test from 'node:test'
import assert from 'node:assert/strict'
import {BoxGeometry} from 'three'
import {packer,unpacker} from '../src/world/parcel.js'
import {facadeMaterials} from '../src/island/facade/materials.js'
import {blankly} from '../src/island/facade/blank.js'

test('a tile result carries extra layers through the parcel',() => {
  const geometry = new BoxGeometry(1,1,1)
  const {pack} = packer()
  const parcel = pack({layers:[{name:'fine',geometry,reach:250}]},'island')
  const u = unpacker()
  u.prepare(parcel)
  const r = u(parcel)
  assert.equal(r.layers.length,1)
  assert.equal(r.layers[0].name,'fine')
  assert.equal(r.layers[0].reach,250)
  assert.equal(r.layers[0].geometry.attributes.position.count,geometry.attributes.position.count)
})

test('the extra layer materials are a plain map from name to material',() => {
  const m = blankly(() => facadeMaterials({material:o => o},{air:'',low:false}))
  assert.equal(typeof m,'object')
})
