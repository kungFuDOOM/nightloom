import { StaticDrawUsage } from 'three'
import { ensureBounds } from './bounds.js'
import { isKept } from './keep.js'

// These byte fields are painted once. Traffic, skeletons and pedestrians
// keep their pose textures on the CPU and update them during play.
const plates = new Set(['weave', 'strokeSheet', 'glass', 'plates', 'tide', 'boroughLight'])

function afterUpload(texture) {
  const {image, version} = texture
  texture.onUpdate = () => {
    texture.onUpdate = null
    if (texture.image !== image || texture.version !== version || !texture.source.dataReady ||
        texture.userData.dynamic || image.isConnected) return
    if (image.close) image.close()
    else if (texture.isCanvasTexture) image.width = image.height = 1
    else image.data = null
  }
}

function discardArray() {
  if (this.version === 0 && this.usage === StaticDrawUsage && !isKept(this)) this.array = null
}

function staticBatch(mesh, shared) {
  if (!mesh.isMesh || mesh.isSkinnedMesh || mesh.isInstancedMesh || mesh.userData.dynamic ||
      mesh.customDepthMaterial || mesh.customDistanceMaterial || Array.isArray(mesh.material) ||
      mesh.material?.defines?.IN_MOTION) return
  const g = mesh.geometry
  if (!g.index || g.isInstancedBufferGeometry || Object.keys(g.morphAttributes).length) return
  const {position, normal, color, surface, uv, pigmentKey} = g.attributes
  if (!position) return
  let attributes
  if (mesh.material?.defines?.PIGMENT_TABLE && pigmentKey?.array instanceof Uint16Array) {
    attributes = [position, pigmentKey]
  } else {
    if (!color || !surface || !(normal?.array instanceof Int16Array)) return
    // Loose tree leaves rewrite position and normal despite default usage.
    if (g.index.usage !== StaticDrawUsage && !surface.isFloat16BufferAttribute) return
    attributes = [position, normal, color, surface]
  }
  if (uv) attributes.push(uv)
  if (attributes.some(a => a.usage !== StaticDrawUsage || a.version || a.isInterleavedBufferAttribute ||
      a.isInstancedBufferAttribute || shared.has(a) || Object.hasOwn(a, 'onUploadCallback') || isKept(a))) return
  // The renderer may request the sort centre after it has uploaded a mesh.
  ensureBounds(g)
  for (const a of attributes) a.onUpload(discardArray)
  return true
}

// Register before the shadow bake, then separately for the new actor root.
// Each source stays alive until its own first upload, including hidden LODs.
// Editable atlases and meshes must set userData.dynamic or use DynamicDrawUsage,
// or keep their buffers (render/keep.js).
// The scene has one renderer. Context loss requires rebuilding it on reload.
// Returns the meshes whose vertex sources are now dropped on upload. With
// textures: false, atlases wait for a later call; with meshes: false, only
// the atlases are let go.
export function release(ctx, root = ctx.scene, {textures = true, meshes: vertices = true} = {}) {
  const images = new Map(), meshes = [], seen = new Set(), shared = new Set()
  function register(texture, key) {
    if (!texture?.isTexture || texture.isRenderTargetTexture || texture.isDepthTexture) return
    const image = texture.image
    if (!image) return
    // Distinct textures can share a source but upload on different frames.
    if (images.has(image) && images.get(image) !== texture) {
      images.set(image, null)
      return
    }
    const atlas = (texture.isCanvasTexture && !image.isConnected) ||
      (typeof ImageBitmap !== 'undefined' && image instanceof ImageBitmap) ||
      (plates.has(key) && image.data instanceof Uint8Array)
    images.set(image, atlas && !texture.onUpdate && !texture.userData.dynamic ? texture : null)
  }
  root.traverse(o => {
    if (o.geometry) {
      meshes.push(o)
      for (const a of Object.values(o.geometry.attributes)) {
        if (seen.has(a)) shared.add(a)
        seen.add(a)
      }
    }
    if (!o.material || !textures) return
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      register(m.map)
      for (const [key, u] of Object.entries(m.uniforms ?? {})) register(u?.value, key)
    }
  })
  for (const texture of images.values()) if (texture) afterUpload(texture)
  return vertices ? meshes.filter(mesh => staticBatch(mesh, shared)) : []
}
