import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {packer,unpacker,Unsendable} from '../src/world/parcel.js'

// What a district builder makes in a worker must come back the same: shared
// pieces still shared, linked values still linked, and made in the same order.
function roundTrip(parts,shared=new Map()){
  const {pack,transfer}=packer(shared)
  const packed=parts.map((p,i)=>pack(p,'part'+i))
  const unpack=unpacker(new Map([...shared].map(([o,name])=>[name,o])))
  unpack.prepare(packed)
  return {parts:packed.map(unpack),transfer:transfer()}
}

test('meshes keep their shared geometry and materials, and their draw order',()=>{
  const early=new T.MeshStandardMaterial({roughness:.3}),late=new T.MeshBasicMaterial({color:'red'})
  const box=new T.BoxGeometry(1,2,3)
  const first=new T.Mesh(box,early),second=new T.Mesh(box,late)
  first.position.set(1,2,3)
  first.rotation.set(.1,.2,.3)
  second.add(new T.Mesh(box,early))
  second.renderOrder=4
  // Packed out of creation order, as a scene's children may be.
  const {parts:[b,a],transfer}=roundTrip([second,first])
  assert.equal(a.geometry,b.geometry)
  assert.equal(b.children[0].material,a.material)
  assert.equal(b.children[0].parent,null,'parents are set by the stage')
  assert.ok(a.material.id<b.material.id,'materials are made in the order the builder made them')
  assert.ok(a.id<b.id,'objects are made in the order the builder made them')
  assert.deepEqual(a.position.toArray(),[1,2,3])
  assert.ok(Math.abs(a.quaternion.x-first.quaternion.x)<1e-12,'rotation and quaternion stay linked')
  a.rotation.x=1
  assert.notEqual(a.quaternion.x,first.quaternion.x)
  assert.equal(b.material.color.getHexString(),'ff0000')
  assert.equal(a.material.roughness,.3)
  assert.equal(b.renderOrder,4)
  assert.deepEqual([...a.geometry.attributes.position.array],[...box.attributes.position.array])
  assert.ok(transfer.includes(box.attributes.position.array.buffer),'vertex arrays move rather than copy')
})

test('shared objects travel by name',()=>{
  const uniform={value:new T.Vector3(1,2,3)}
  const material=new T.ShaderMaterial({uniforms:{sun:uniform,own:{value:2}}})
  const {parts:[m]}=roundTrip([material],new Map([[uniform,'u:sun']]))
  assert.equal(m.uniforms.sun,uniform)
  assert.notEqual(m.uniforms.own,material.uniforms.own)
  assert.equal(m.uniforms.own.value,2)
})

test('plain data, maps and sets come back whole',()=>{
  const point=new T.Vector3(4,5,6)
  const data={list:[1,'two',null],map:new Map([['a',point]]),set:new Set([point]),again:point}
  const {parts:[d]}=roundTrip([data])
  assert.deepEqual(d.list,[1,'two',null])
  assert.equal(d.map.get('a'),d.again)
  assert.ok(d.set.has(d.again))
  assert.deepEqual(d.again.toArray(),[4,5,6])
})

test('a function or a foreign instance cannot be sent',()=>{
  const mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial())
  mesh.onBeforeRender=()=>{}
  assert.throws(()=>packer().pack(mesh,'mesh'),Unsendable)
  class Own{}
  assert.throws(()=>packer().pack({own:new Own()},'data'),Unsendable)
})
