import { BufferAttribute, BufferGeometry, DoubleSide, Matrix3, Matrix4, Mesh, Vector3 } from 'three'

const kinds = Object.fromEntries(
  'plain brick stone paint iron zinc wood tar glass cloth leaf paper asphalt sand ceramic light'
    .split(' ').map((name, index) => [name, index])
)

export function rng(seed) {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), s | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function read(v, point) {
  return point.isVector3 ? v.copy(point) : v.fromArray(point)
}

// Scratch vectors only live for the duration of a single drawing command.
const X = new Vector3(), Y = new Vector3(), Z = new Vector3()
const A = new Vector3(), B = new Vector3(), C = new Vector3(), D = new Vector3()
const P = new Vector3(), N = new Vector3(), T = new Vector3()
const corners = Array.from({ length: 8 }, () => new Vector3())
const rectUV = [[0, 0], [1, 0], [1, 1], [0, 1]]
const triUV = [[0, 0], [1, 0], [0, 1]]

// Reuse the same samples on both ends and both caps, including at the UV seam.
const circles = []
function circle(m) {
  if (circles[m]) return circles[m]
  const samples = new Float64Array(2 * (m + 1))
  for (let j = 0; j < m; j++) {
    const angle = j * 2 * Math.PI / m
    samples[2 * j] = Math.sin(angle)
    samples[2 * j + 1] = Math.cos(angle)
  }
  samples[2 * m + 1] = 1
  if (m <= 64) circles[m] = samples
  return samples
}

function axes(a, b, up) {
  read(A, a)
  read(B, b)
  const height = Y.subVectors(B, A).length()
  if (!height) return 0
  Y.multiplyScalar(1 / height)
  if (up) read(Z, up)
  else Z.set(0, 1, 0)
  X.crossVectors(Y, Z)
  if (X.lengthSq() < 1e-12) {
    Z.set(0, 0, 1)
    if (Math.abs(Y.z) > .99) Z.set(1, 0, 0)
    X.crossVectors(Y, Z)
  }
  X.normalize()
  Z.crossVectors(X, Y)
  return height
}

// Keep finished chunks while drawing so an expanding batch never copies its prefix.
// Only the final, exactly sized geometry has contiguous attributes.
function makeChunk(verts, indices, IndexArray = Uint32Array) {
  return {
    pos: new Float32Array(3 * verts),
    normal: new Int16Array(3 * verts),
    uv: new Float32Array(2 * verts),
    color: new Float32Array(3 * verts),
    surface: new Float32Array(3 * verts),
    index: new IndexArray(indices),
    count: 0, size: 0
  }
}

export class Batch {
  get indexCount() { return this._size }
  constructor() {
    this._count = this._size = 0
    this._chunks = []
    this._chunk = null
    this._stack = []
    this._depth = 0
    this._transform = null
    this._reverse = false
  }

  push(x = 0, y = 0, z = 0, yaw = 0) {
    const state = this._stack[this._depth] ??= { model: new Matrix4(), normal: new Matrix3() }
    const m = state.model
    if (x.isMatrix4) m.copy(x)
    else m.makeRotationY(yaw).setPosition(x, y, z)
    if (this._transform) m.premultiply(this._transform.model)
    state.normal.getNormalMatrix(m)
    state.reverse = m.determinant() < 0
    this._transform = state
    this._reverse = state.reverse
    this._depth++
    return this
  }

  pop() {
    if (!this._depth) throw new Error('Unbalanced Batch.pop()')
    this._depth--
    this._transform = this._stack[this._depth - 1] ?? null
    this._reverse = this._transform?.reverse ?? false
    return this
  }

  _reserve(n, indices, style) {
    // The entire primitive goes into one chunk. Indices are global across chunks.
    const c = this._chunk
    if (!c || (c.count + n) * 3 > c.pos.length || c.size + indices > c.index.length) {
      const capacity = 64 << Math.min(this._chunks.length, 7)
      this._chunk = makeChunk(Math.max(n, capacity), Math.max(indices, 3 * capacity))
      this._chunks.push(this._chunk)
    }
    let color = style?.color ?? style ?? 0xffffff
    if (typeof color === 'string') {
      if (color.length === 4) color = '#' + color[1].repeat(2) + color[2].repeat(2) + color[3].repeat(2)
      color = parseInt(color.slice(1), 16)
    }
    if (typeof color === 'number') {
      this._r = ((color >> 16) & 255) / 255
      this._g = ((color >> 8) & 255) / 255
      this._b = (color & 255) / 255
    } else {
      this._r = color[0] ?? color.r ?? 1
      this._g = color[1] ?? color.g ?? 1
      this._b = color[2] ?? color.b ?? 1
    }
    this._kind = typeof style?.kind === 'number' ? style.kind : kinds[style?.kind] ?? 0
    this._glow = style?.glow ?? 0
    this._ao = style?.ao ?? 1
  }

  // Quantize once per normal, after the inverse-transpose transform.
  _normal(n) {
    if (this._transform) n = T.copy(n).applyNormalMatrix(this._transform.normal)
    this._nx = Math.round(n.x * 32767)
    this._ny = Math.round(n.y * 32767)
    this._nz = Math.round(n.z * 32767)
  }

  _vertex(p, u, v) {
    const c = this._chunk, i = c.count++, k = 3 * i
    this._count++
    if (this._transform) p = T.copy(p).applyMatrix4(this._transform.model)
    c.pos[k] = p.x
    c.pos[k + 1] = p.y
    c.pos[k + 2] = p.z
    c.normal[k] = this._nx
    c.normal[k + 1] = this._ny
    c.normal[k + 2] = this._nz
    c.uv[2 * i] = u
    c.uv[2 * i + 1] = v
    c.color[k] = this._r
    c.color[k + 1] = this._g
    c.color[k + 2] = this._b
    c.surface[k] = this._kind
    c.surface[k + 1] = this._glow
    c.surface[k + 2] = this._ao
  }

  _face(a, b, c) {
    const chunk = this._chunk
    chunk.index[chunk.size++] = a
    chunk.index[chunk.size++] = this._reverse ? c : b
    chunk.index[chunk.size++] = this._reverse ? b : c
    this._size += 3
  }

  tri(a, b, c, style, uv = triUV) {
    this._reserve(3, 3, style)
    read(A, a)
    read(B, b)
    read(C, c)
    N.subVectors(B, A).cross(T.subVectors(C, A)).normalize()
    this._normal(N)
    const i = this._count
    this._vertex(A, uv[0][0], uv[0][1])
    this._vertex(B, uv[1][0], uv[1][1])
    this._vertex(C, uv[2][0], uv[2][1])
    this._face(i, i + 1, i + 2)
    return this
  }

  _quad(a, b, c, d, uv = rectUV) {
    N.subVectors(c, a).cross(T.subVectors(d, b)).normalize()
    this._normal(N)
    const i = this._count
    this._vertex(a, uv[0][0], uv[0][1])
    this._vertex(b, uv[1][0], uv[1][1])
    this._vertex(c, uv[2][0], uv[2][1])
    this._vertex(d, uv[3][0], uv[3][1])
    this._face(i, i + 1, i + 2)
    this._face(i, i + 2, i + 3)
  }

  quad(a, b, c, d, style, uv) {
    this._reserve(4, 6, style)
    this._quad(read(A, a), read(B, b), read(C, c), read(D, d), uv)
    return this
  }

  _cuboid(x, y, z, w, h, d, style) {
    this._reserve(24, 36, style)
    for (let i = 0; i < 8; i++) {
      corners[i].set(x, y, z)
        .addScaledVector(X, (i & 1 ? .5 : -.5) * w)
        .addScaledVector(Y, (i & 2 ? .5 : -.5) * h)
        .addScaledVector(Z, (i & 4 ? .5 : -.5) * d)
    }
    // Each corner index uses bit 0 for +X, bit 1 for +Y and bit 2 for +Z.
    const q = corners
    this._quad(q[4], q[5], q[7], q[6])  // +Z
    this._quad(q[1], q[0], q[2], q[3])  // -Z
    this._quad(q[0], q[4], q[6], q[2])  // -X
    this._quad(q[5], q[1], q[3], q[7])  // +X
    this._quad(q[6], q[7], q[3], q[2])  // +Y
    this._quad(q[0], q[1], q[5], q[4])  // -Y
    return this
  }

  box(x, y, z, w, h, d, style, yaw = 0) {
    const s = Math.sin(yaw), c = Math.cos(yaw)
    X.set(c, 0, -s)
    Y.set(0, 1, 0)
    Z.set(s, 0, c)
    return this._cuboid(x, y, z, w, h, d, style)
  }

  beam(a, b, w, d, style, up) {
    const h = axes(a, b, up)
    if (!h) return this
    P.lerpVectors(A, B, .5)
    return this._cuboid(P.x, P.y, P.z, w, h, d, style)
  }

  rod(a, b, radius, style, segments = 8, topRadius = radius, cap = true) {
    const height = axes(a, b)
    if (!height || !(radius || topRadius)) return this
    const m = Math.max(3, Math.floor(segments))
    this._reserve(2 * (m + 1) + (cap ? 2 * m : 0), (cap ? 12 : 6) * m, style)
    const ring = circle(m)
    // Add the axial component so each side normal is perpendicular to the taper.
    const slope = (radius - topRadius) / height
    for (let j = 0; j <= m; j++) {
      T.copy(X).multiplyScalar(ring[2 * j]).addScaledVector(Z, ring[2 * j + 1])
      N.copy(T).addScaledVector(Y, slope).normalize()
      C.copy(A).addScaledVector(T, radius)
      D.copy(B).addScaledVector(T, topRadius)
      this._normal(N)
      const i = this._count
      this._vertex(C, j / m, 0)
      this._vertex(D, j / m, 1)
      if (j < m) {
        if (radius) this._face(i, i + 2, i + 3)
        if (topRadius) this._face(i, i + 3, i + 1)
      }
    }
    if (cap && radius) this._cap(A, radius, ring, -1)
    if (cap && topRadius) this._cap(B, topRadius, ring, 1)
    return this
  }

  _cap(center, radius, ring, sign) {
    const m = ring.length / 2 - 1
    const base = this._count
    this._normal(N.copy(Y).multiplyScalar(sign))
    for (let j = 0; j < m; j++) {
      const u = ring[2 * j], v = ring[2 * j + 1]
      T.copy(X).multiplyScalar(u).addScaledVector(Z, v)
      P.copy(center).addScaledVector(T, radius)
      this._vertex(P, .5 + u * .5, .5 - sign * v * .5)
      if (j >= 2) {
        if (sign > 0) this._face(base, base + j - 1, base + j)
        else this._face(base, base + j, base + j - 1)
      }
    }
  }

  line(points, radius, style, segments = 6) {
    for (let j = 1; j < points.length; j++) this.rod(points[j - 1], points[j], radius, style, segments)
    return this
  }

  sphere(x, y, z, rx, ry, rz, style, segments = 10, rings = 6) {
    const m = Math.max(3, Math.floor(segments)), n = Math.max(2, Math.floor(rings))
    this._reserve((m + 1) * (n + 1), m * (n - 1) * 6, style)
    const ring = circle(m)
    for (let row = 0; row <= n; row++) {
      const v = row / n, lat = (v - .5) * Math.PI
      const r = row === 0 || row === n ? 0 : Math.cos(lat)
      const py = Math.sin(lat)
      for (let j = 0; j <= m; j++) {
        const px = r * ring[2 * j], pz = r * ring[2 * j + 1]
        P.set(x + px * rx, y + py * ry, z + pz * rz)
        N.set(px / rx, py / ry, pz / rz).normalize()
        this._normal(N)
        const i = this._count
        this._vertex(P, j / m, v)
        if (row < n && j < m) {
          if (row > 0) this._face(i, i + 1, i + m + 2)
          if (row < n - 1) this._face(i, i + m + 2, i + m + 1)
        }
      }
    }
    return this
  }

  mesh(geometry, style, matrix) {
    const pos = geometry.getAttribute('position'), uv = geometry.getAttribute('uv'), index = geometry.index
    let normals = geometry.getAttribute('normal')
    if (!normals) {
      const copy = new BufferGeometry().setAttribute('position', pos).setIndex(index)
      copy.computeVertexNormals()
      normals = copy.getAttribute('normal')
    }
    if (matrix) this.push(matrix)
    const base = this._count, size = index ? index.count : pos.count
    this._reserve(pos.count, size, style)
    for (let i = 0; i < pos.count; i++) {
      P.fromBufferAttribute(pos, i)
      this._normal(N.fromBufferAttribute(normals, i).normalize())
      this._vertex(P, uv?.getX(i) ?? 0, uv?.getY(i) ?? 0)
    }
    for (let i = 0; i + 2 < size; i += 3) {
      if (index) this._face(base + index.getX(i), base + index.getX(i + 1), base + index.getX(i + 2))
      else this._face(base + i, base + i + 1, base + i + 2)
    }
    if (matrix) this.pop()
    return this
  }

  geometry() {
    const geo = new BufferGeometry(), n = this._count
    // WebGL2 reserves the all-ones index for primitive restart.
    const { pos, normal, uv, color, surface, index } = makeChunk(n, this._size, n <= 65535 ? Uint16Array : Uint32Array)
    let base = 0, at = 0
    for (const c of this._chunks) {
      const length = c.count * 3
      pos.set(c.pos.subarray(0, length), base * 3)
      normal.set(c.normal.subarray(0, length), base * 3)
      color.set(c.color.subarray(0, length), base * 3)
      surface.set(c.surface.subarray(0, length), base * 3)
      uv.set(c.uv.subarray(0, c.count * 2), base * 2)
      index.set(c.index.subarray(0, c.size), at)
      base += c.count
      at += c.size
    }
    geo.setAttribute('position', new BufferAttribute(pos, 3))
    geo.setAttribute('normal', new BufferAttribute(normal, 3, true))
    geo.setAttribute('color', new BufferAttribute(color, 3))
    geo.setAttribute('surface', new BufferAttribute(surface, 3))
    geo.setAttribute('uv', new BufferAttribute(uv, 2))
    geo.setIndex(new BufferAttribute(index, 1))
    return geo
  }

  build(ctx, options = {}) {
    const { transparent = false, dynamic = false } = options
    const material = options.material ?? ctx.material({
      ...options,
      side: options.side ?? DoubleSide,
      opacity: options.opacity ?? 1,
      transparent,
      depthWrite: options.depthWrite ?? !transparent,
      alphaTest: options.alphaTest ?? .42
    })
    const mesh = new Mesh(this.geometry(), material)
    mesh.name = options.name ?? ''
    mesh.castShadow = options.shadow !== false && !dynamic
    mesh.userData.dynamic = dynamic
    const parent = options.parent ?? ctx.scene
    parent.add(mesh)
    return mesh
  }
}
