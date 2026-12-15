import test from 'node:test'
import assert from 'node:assert/strict'
import {encodeTile,decodeTile} from '../src/island/format.js'
import {PREWAR,WALKUP} from '../src/island/classify.js'
import {buildTile,buildFar,buildBase} from '../src/island/build.js'
import {suppressor,parkFilter,dressTile} from '../src/island/seams.js'
import {landmarks} from '../src/island/landmarks/index.js'
import {dressers,kinds} from '../src/island/dress/index.js'
import {grounds} from '../src/island/ground/index.js'
import {heightAt} from '../src/island/scale.js'

const buffer = bytes => bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
const square = (x,z,s) => [x,z,x+s,z,x+s,z+s,x,z+s]
const tile = () => decodeTile(buffer(encodeTile(0,0,[
  {id:1,bin:1015862,height:380,floors:102,year:1931,family:PREWAR,cls:'O4',rings:[square(10,10,40)]},
  {id:2,bin:1000002,height:12,floors:3,year:1900,family:WALKUP,cls:'C0',rings:[square(100,100,10)]},
  {id:3,bin:1000003,height:15,floors:4,year:1900,family:WALKUP,cls:'C0',rings:[square(150,150,10)]}])))
const bands = [{name:'all',from:null}]
const boxes = r => r.shapes.length/8
// These tests fill the registries themselves: set aside what the island
// registers, and put it back after.
function bare(run) {
  const kept = [landmarks.splice(0),dressers.splice(0),grounds.splice(0),{...kinds}]
  for (const k in kinds) delete kinds[k]
  try { return run() } finally {
    landmarks.push(...kept[0]); dressers.push(...kept[1]); grounds.push(...kept[2]); Object.assign(kinds,kept[3])
  }
}

test('with empty registries the island builds from the data alone',() => bare(() => {
  assert.equal(suppressor([]),null)
  assert.equal(parkFilter([]),null)
  const r = buildTile(tile(),bands)
  if (!dressers.length) assert.deepEqual(r.dress,{kinds:[],matrices:[],colors:[]})
  assert.ok(heightAt(120) > 120)
}))

test('a landmark drops the data buildings it names, by BIN or by footprint',() => bare(() => {
  const plain = boxes(buildTile(tile(),bands))
  landmarks.push({id:'test',at:[30,30],bins:[1015862],contains:(x,z) => x > 140 && z > 140})
  try {
    const skip = suppressor()
    assert.ok(skip(1015862,square(0,0,1)))
    assert.ok(skip(5,square(150,150,10)))
    assert.ok(!skip(5,square(100,100,10)))
    const r = buildTile(tile(),bands)
    assert.ok(boxes(r) < plain && boxes(r) >= 1,'only the walk-up at 100,100 is left')
    // The far tier leaves them out too.
    const far = {count:2,id:[1,2],bin:[1015862,1000002],height:[3800,120],family:[PREWAR,WALKUP],floors:[102,3],tile:[0,0],
      rings:[new Float32Array(square(10,10,40)),new Float32Array(square(100,100,10))]}
    const f = buildFar(far,{i0:0,j0:0,cols:1,rows:1},bands,[0,1,0,1])
    const heights = new Set()
    const p = f.walls.attributes.position
    for (let k = 0; k < p.count; k++) heights.add(Math.round(p.getY(k)))
    assert.ok(!heights.has(Math.round(-19.2+380)),'no far wall reaches the landmark\'s roof')
  } finally { landmarks.pop() }
}))

test('dressers place props by kind and add colliders, the same every time',() => bare(() => {
  dressers.push((t,{rnd,heightAt,STREET}) => {
    const matrices = new Float32Array(16*3)
    for (let k = 0; k < 3; k++) matrices.set([1,0,0,0, 0,1,0,0, 0,0,1,0, 20+k*30*rnd(),STREET,5,1],16*k)
    return {instances:[{kind:'lamp',matrices},{kind:'tree',matrices:matrices.slice(0,16),colors:new Float32Array([.5,1,.5])}],
      colliders:[[20,STREET+heightAt(3),5,.3,6,.3,0,0]]}
  })
  try {
    const a = dressTile(tile(),{bands}), b = dressTile(tile(),{bands})
    assert.deepEqual(a.dress.kinds,['lamp','tree'])
    assert.equal(a.dress.matrices[0].length,48)
    assert.deepEqual([...a.dress.matrices[0]],[...b.dress.matrices[0]])
    assert.deepEqual([...a.dress.colors[1]],[.5,1,.5])
    assert.equal(a.dress.colors[0],null)
    const plain = dressers.length
    const r = buildTile(tile(),bands)
    assert.equal(r.dress.kinds.length,2)
    assert.ok(plain && boxes(r) >= 4)
  } finally { dressers.pop() }
}))

test('a ground takes over the parks whose middle it contains',() => bare(() => {
  const land = {kind:0,rings:[square(-500,-500,1000)]}
  const park = s => ({kind:1,rings:[square(s,s,100)]})
  const before = buildBase([land,park(0),park(300)]).parks.attributes.position.count
  grounds.push({id:'test',contains:(x,z) => x < 200 && z < 200})
  try {
    assert.ok(parkFilter()([square(0,0,100)]))
    const after = buildBase([land,park(0),park(300)]).parks.attributes.position.count
    assert.equal(after*2,before)
  } finally { grounds.pop() }
}))
