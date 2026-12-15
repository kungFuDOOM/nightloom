import * as T from 'three'
import {isKept} from './keep.js'

// Everything the scene holds reaches the card a batch a frame, before the
// first frame draws it all at once. A phone that takes the whole island's
// buffers and atlases in one frame holds every source, its own copy and
// the card's at the same moment; a batch at a time, each source can be let
// go (release) before the next lands. Each batch is drawn, hidden or not,
// into a single pixel, as the stage's own upload does for the rest.
const drawable = o => (o.isMesh || o.isLine || o.isPoints) && o.geometry && o.material

function weight(o,seen) {
  let n = 0
  const g = o.geometry
  if (!seen.has(g)) {
    seen.add(g)
    n += g.index?.array?.byteLength ?? 0
    for (const a of Object.values(g.attributes)) n += a.array?.byteLength ?? a.data?.array?.byteLength ?? 0
  }
  for (const m of [o.material].flat()) for (const t of [m.map,...Object.values(m.uniforms ?? {}).map(u => u?.value)]) {
    if (!t?.isTexture || seen.has(t)) continue
    seen.add(t)
    const image = t.image
    n += image?.data?.byteLength ?? (image?.width ?? 0)*(image?.height ?? 0)*4
  }
  return n
}

// The vertex arrays of what is only drawn, let go once on the card: a mesh
// that never moves its vertices (static, never rewritten, not instanced or
// skinned). A buffer shared between meshes (the squares chunk() cuts a
// mesh into) goes only if every mesh that draws it may let it go. What the
// game reads back, the colliders and the plan, is held apart from these.
// Bounds are found first, for the culling. Meshes that keep their arrays:
// dynamic ones, any keep(o) and any whose buffer is kept (render/keep.js).
function discard() { this.array = null }
const buffers = g => [...Object.values(g.attributes),...g.index ? [g.index] : []]
export function shed(scene,keep = () => false) {
  const meshes = []
  scene.traverse(o => { if (drawable(o)) meshes.push(o) })
  const free = o => {
    const g = o.geometry
    if (o.isInstancedMesh || o.isSkinnedMesh || o.userData.dynamic || keep(o) ||
        g.isInstancedBufferGeometry || Object.keys(g.morphAttributes).length) return false
    return !buffers(g).some(a => !a.array || a.usage !== T.StaticDrawUsage || a.version || a.isInterleavedBufferAttribute ||
      a.isInstancedBufferAttribute || Object.hasOwn(a,'onUploadCallback') || isKept(a))
  }
  // Each buffer: whether every mesh that draws it may let it go.
  const ok = new Map()
  for (const o of meshes) {
    const f = free(o)
    for (const a of buffers(o.geometry)) ok.set(a,(ok.get(a) ?? true) && f)
  }
  let bytes = 0
  const done = new Set()
  for (const o of meshes) {
    const g = o.geometry, list = buffers(g)
    if (!list.every(a => ok.get(a))) continue
    if (!g.boundingSphere) g.computeBoundingSphere()
    if (!g.boundingBox) g.computeBoundingBox()
    for (const a of list) if (!done.has(a)) { done.add(a); bytes += a.array.byteLength; a.onUpload(discard) }
  }
  return bytes
}

// `each` hears the share of the batches sent, after each one.
export async function trickle({renderer,scene,camera},{bytes,count},each) {
  const all = []
  scene.traverse(o => { if (drawable(o)) all.push(o) })
  const seen = new Set(), batches = []
  let batch = [], size = 0
  for (const o of all) {
    const w = weight(o,seen)
    if (batch.length && (size+w > bytes || batch.length >= count)) { batches.push(batch); batch = []; size = 0 }
    batch.push(o)
    size += w
  }
  if (batch.length) batches.push(batch)
  const target = new T.WebGLRenderTarget(1,1)
  let sent = 0
  try {
    for (const list of batches) {
      const on = new Set(list), up = new Set()
      for (const o of list) for (let p = o.parent; p; p = p.parent) up.add(p)
      const restore = []
      for (const o of all) {
        const v = on.has(o)
        if (o.visible !== v) { restore.push([o,'visible',o.visible]); o.visible = v }
        if (v && o.frustumCulled) { restore.push([o,'frustumCulled',true]); o.frustumCulled = false }
      }
      for (const p of up) if (!p.visible) { restore.push([p,'visible',false]); p.visible = true }
      const active = renderer.getRenderTarget()
      try {
        renderer.setRenderTarget(target)
        renderer.render(scene,camera)
      } finally {
        renderer.setRenderTarget(active)
        for (let k = restore.length-1; k >= 0; k--) { const [o,key,value] = restore[k]; o[key] = value }
      }
      await new Promise(resolve => setTimeout(resolve,0))
      await each?.(++sent/batches.length)
    }
  } finally {
    target.dispose()
  }
  return batches.length
}
