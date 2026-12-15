import { BufferAttribute, DataUtils, Float16BufferAttribute, StaticDrawUsage } from 'three'

// Restrict packing to the unmodified world shader and the original Batch layout.
// Custom vertex shaders can use UVs even without a map, or encode IDs in surface.
// loose: the world's vertex shader with a fragment shader of its own (its
// own finish or air), which reads the same colour and surface.
function eligible(mesh, standard, loose) {
  if (!mesh.isMesh || mesh.isSkinnedMesh || mesh.userData.dynamic ||
      mesh.customDepthMaterial || mesh.customDistanceMaterial) return false
  const m = mesh.material
  if (!m?.isShaderMaterial || !m.vertexColors || m.defines.IN_MOTION ||
      m.vertexShader !== standard.vertexShader) return false
  if (!loose && (m.fragmentShader !== standard.fragmentShader ||
      m.onBeforeCompile !== standard.onBeforeCompile)) return false
  const g = mesh.geometry
  if (!g.index || Object.keys(g.morphAttributes).length) return false
  const {position, normal, color, surface, uv} = g.attributes
  return position?.array instanceof Float32Array && normal?.array instanceof Int16Array &&
    normal.normalized && color?.array instanceof Float32Array && surface?.array instanceof Float32Array &&
    uv?.array instanceof Float32Array && Object.keys(g.attributes).length === 5 &&
    Object.values(g.attributes).every(a => a.usage === StaticDrawUsage && !a.version &&
      !a.isInterleavedBufferAttribute && !a.isInstancedBufferAttribute &&
      a.count === position.count && a.itemSize === (a === uv ? 2 : 3))
}

function packColor(g, values) {
  // A single overbright channel means the whole mesh keeps its floating point colors.
  for (let i = 0; i < values.length; i++) {
    if (!(values[i] >= 0 && values[i] <= 1)) return
  }
  const bytes = new Uint8Array(values.length)
  for (let i = 0; i < values.length; i++) bytes[i] = Math.round(values[i] * 255)
  g.setAttribute('color', new BufferAttribute(bytes, 3, true))
}

function packSurface(g, values) {
  for (let i = 0; i < values.length; i += 3) {
    const kind = values[i], glow = values[i + 1], ao = values[i + 2]
    if (!(Number.isInteger(kind) && kind >= 0 && kind <= 15 && Math.abs(glow) <= 8 && ao >= 0 && ao <= 2)) return
    // For a light, zero means full brightness. Avoid rounding a dim light down to zero.
    if (kind === 15 && glow !== 0 && Math.abs(glow) < 2 ** -14) return
  }
  // Three expects the raw half-float bits in a Uint16Array. Its attribute
  // accessors decode them on the CPU as well as in the vertex shader.
  const packed = new Float16BufferAttribute(values.length, 3)
  if (typeof Float16Array === 'function') {
    new Float16Array(packed.array.buffer).set(values)
  } else {
    for (let i = 0; i < values.length; i++) packed.array[i] = DataUtils.toHalfFloat(values[i])
  }
  g.setAttribute('surface', packed)
}

// After every district has finished merging and before the first shadow upload.
// Visibility culling can still rewrite the separate index buffer each frame.
// loose: also meshes with a fragment shader of their own; their UVs stay, as
// their own finish may read them.
export function pack(ctx, {loose = false} = {}) {
  const unique = new Map()
  ctx.scene.traverse(o => {
    if (o.geometry) unique.set(o.geometry, unique.has(o.geometry) ? null : o)
  })
  const standard = ctx.material()
  for (const [g, mesh] of unique) {
    if (!mesh || !eligible(mesh, standard, loose)) continue
    const m = mesh.material
    if (!loose && !('CARD' in m.defines) && !m.userData.cutoutMap && !m.uniforms.card?.value && !m.map) g.deleteAttribute('uv')
    packColor(g, g.attributes.color.array)
    packSurface(g, g.attributes.surface.array)
  }
  standard.dispose()
}
