import { BufferAttribute, DataTexture, NearestFilter, RGBAIntegerFormat, StaticDrawUsage, UnsignedIntType } from 'three'

// One table holds the exact packed normal, surface and tint of each corner.
// Adjacent faces repeat these far more often than they repeat a position.
function eligible(o, shader) {
  if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.userData.dynamic ||
      o.customDepthMaterial || o.customDistanceMaterial) return false
  const g = o.geometry, m = o.material
  if (!m?.isShaderMaterial || !m.vertexColors || m.defines.IN_MOTION || m.defines.PIGMENT_TABLE ||
      m.vertexShader !== shader.vertexShader || m.onBeforeCompile !== shader.onBeforeCompile ||
      !g.index || g.isInstancedBufferGeometry || Object.keys(g.morphAttributes).length) return false
  const {position, normal, surface, color, uv} = g.attributes
  if (!(position?.array instanceof Float32Array) || !(normal?.array instanceof Int16Array) ||
      !normal.normalized || !surface?.isFloat16BufferAttribute ||
      !(color?.array instanceof Uint8Array) || !color.normalized ||
      Object.keys(g.attributes).length !== (uv ? 5 : 4)) return false
  return Object.values(g.attributes).every(a => a.usage === StaticDrawUsage && !a.version &&
    !a.isInterleavedBufferAttribute && !a.isInstancedBufferAttribute &&
    !Object.hasOwn(a, 'onUploadCallback') && a.count === position.count && a.itemSize === (a === uv ? 2 : 3))
}

// Use one 16-bit address range per material. Compare all four words on a
// hash collision. An overfull group simply keeps its original attributes.
function encode(meshes, slots, table) {
  const keys = []
  slots.fill(0)
  let count = 0, points = 0
  for (const {geometry} of meshes) {
    const {normal, surface, color} = geometry.attributes
    const a = normal.array, b = surface.array, c = color.array
    const ids = new Uint16Array(normal.count)
    for (let i = 0, j = 0; i < a.length; i += 3, j++) {
      const x = ((a[i] & 65535) | (a[i+1] << 16)) >>> 0
      const y = ((a[i+2] & 65535) | (b[i] << 16)) >>> 0
      const z = (b[i+1] | (b[i+2] << 16)) >>> 0
      const w = c[i] | (c[i+1] << 8) | (c[i+2] << 16)
      let p = (Math.imul(x, 287017745) ^ Math.imul(y, 2246822519) ^
        Math.imul(z, 3266489917) ^ Math.imul(w, 2654435761)) >>> 15
      let id
      while (true) {
        id = slots[p] - 1
        if (id < 0) {
          if (count === 65536) return
          id = count++
          slots[p] = count
          table[4*id] = x
          table[4*id+1] = y
          table[4*id+2] = z
          table[4*id+3] = w
          break
        }
        if (table[4*id] === x && table[4*id+1] === y && table[4*id+2] === z && table[4*id+3] === w) break
        p = (p + 1) & 131071
      }
      ids[j] = id
    }
    points += ids.length
    keys.push(ids)
  }
  if (16 * count < 13 * points) return {keys, count}
}

function discard(texture) {
  texture.image.data = null
  texture.onUpdate = null
}

// Districts finish their materials before prewarming. Keep one texture across
// them all, filled just once when the last district has finished.
export function palette(ctx) {
  const shader = ctx.material(), ref = {value:null}, pages = []
  const slots = new Uint32Array(131072), table = new Uint32Array(4 * 65536)
  const limit = 512 * (ctx.renderer?.capabilities.maxTextureSize ?? 2048)
  let size = 0
  function add() {
    const groups = new Map(), seen = new Set(), shared = new Set()
    ctx.scene.traverse(o => {
      if (!o.geometry) return
      if (seen.has(o.geometry)) shared.add(o.geometry)
      seen.add(o.geometry)
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if (!groups.has(m)) groups.set(m, [])
        groups.get(m).push(o)
      }
    })
    for (const [m, meshes] of groups) {
      // An unmodified material is still needed by any moving or shared mesh.
      if (meshes.some(o => shared.has(o.geometry) || !eligible(o, shader))) continue
      const result = encode(meshes, slots, table)
      if (!result || size + result.count > limit) continue
      m.defines.PIGMENT_TABLE = 1
      m.uniforms.pigmentTable = ref
      m.uniforms.pigmentOffset = {value:size}
      m.needsUpdate = true
      pages.push(table.slice(0, 4 * result.count))
      size += result.count
      for (let i = 0; i < meshes.length; i++) {
        const g = meshes[i].geometry
        g.setAttribute('pigmentKey', new BufferAttribute(result.keys[i], 1))
        g.deleteAttribute('normal')
        g.deleteAttribute('color')
        g.deleteAttribute('surface')
      }
    }
  }
  function finish() {
    shader.dispose()
    if (!size) return
    const height = Math.ceil(size / 512), data = new Uint32Array(512 * height * 4)
    let offset = 0
    for (const page of pages) {
      data.set(page, offset)
      offset += page.length
    }
    pages.length = 0
    const texture = new DataTexture(data, 512, height, RGBAIntegerFormat, UnsignedIntType)
    texture.name = 'Surface pigments'
    texture.minFilter = texture.magFilter = NearestFilter
    texture.onUpdate = discard
    texture.needsUpdate = true
    ref.value = texture
  }
  return {add, finish}
}
