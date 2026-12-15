import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {shed} from '../src/render/trickle.js'
import {release} from '../src/render/release.js'
import {watch} from '../src/world/bridge/visibility.js'

// A strip of quads along x, 400 m long, indexed: a wide mesh whose
// triangles fall in many of watch()'s chunks.
function strip() {
  const quads = 400, position = new Float32Array(quads*4*3), index = new Uint32Array(quads*6)
  for (let q = 0; q < quads; q++) {
    const x = q-200
    position.set([x,0,-1, x+1,0,-1, x+1,0,1, x,0,1],q*12)
    index.set([4*q,4*q+1,4*q+2, 4*q,4*q+2,4*q+3],q*6)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(position,3))
  g.setIndex(new T.BufferAttribute(index,1))
  return new T.Mesh(g,new T.MeshBasicMaterial())
}

// The card's first upload of each buffer, as the renderer reports it.
const upload = mesh => {
  const g = mesh.geometry
  for (const a of [...Object.values(g.attributes),g.index]) a.onUploadCallback()
}

function camera(x,yaw) {
  const c = new T.PerspectiveCamera(50,1,.1,2000)
  c.position.set(x,2,0)
  c.rotation.set(0,yaw,0)
  c.updateMatrixWorld()
  return c
}

// Every buffer the renderer will upload again must still hold its array:
// three reads it (WebGLAttributes.update) and throws on null.
function assertUpdatable(mesh) {
  const g = mesh.geometry
  for (const [name,a] of [...Object.entries(g.attributes),['index',g.index]])
    if (a.version > 0) assert.ok(a.array,name+' was written again after its array was let go')
}

test('a view-culled mesh keeps its index through the phone tier\'s shed',() => {
  const scene = new T.Scene(), mesh = strip(), ticks = []
  scene.add(mesh)
  watch({tick:f => ticks.push(f)},mesh)
  // The phone tier: drawn-only arrays go once on the card.
  shed(scene)
  upload(mesh)
  // The camera turns: chunks leave the view and come back.
  for (const [x,yaw] of [[0,0],[0,Math.PI/2],[-150,-Math.PI/2],[150,Math.PI/2],[0,Math.PI]])
    for (const f of ticks) f(0,0,camera(x,yaw))
  assert.ok(mesh.geometry.index.version > 0,'the turn changed what is drawn')
  assertUpdatable(mesh)
})

test('a view-culled mesh keeps its index through release',() => {
  const scene = new T.Scene(), mesh = strip(), ticks = []
  scene.add(mesh)
  watch({tick:f => ticks.push(f)},mesh)
  release({scene},scene)
  upload(mesh)
  for (const [x,yaw] of [[0,0],[0,Math.PI/2],[150,Math.PI/2]])
    for (const f of ticks) f(0,0,camera(x,yaw))
  assertUpdatable(mesh)
})
