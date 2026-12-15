// Scenery that is drawn from everywhere (the far shores, the cables of
// every bridge) is one mesh kilometres wide: all of it is sent to the card
// in every frame, whichever way the camera looks. Here such a mesh is cut
// into squares of ground, each a mesh of its own that is left out when it
// is behind the camera. What is drawn is the same, triangle for triangle.
import {BufferAttribute,BufferGeometry,Mesh,MeshBasicMaterial,StaticDrawUsage} from 'three'

// Meshes with fewer triangles, or narrower than two squares, stay whole.
// A square is a draw of its own, worth about five thousand triangles.
// Where asked, a mesh is cut into squares that hold `each` triangles or
// more on average (twice that, as a wide view takes in about half of
// them), the square doubled until they do.
export const CHUNK = {size:2500,triangles:20000,each:10000}

// How many squares of `size` metres the geometry's triangles lie in.
export function spread(geometry,size = CHUNK.size) {
  const index = geometry.index?.array, position = geometry.attributes.position?.array
  if (!index || !position) return 0
  const cells = new Set()
  for (let t = 0; t < index.length; t += 3) {
    const a = 3*index[t], b = 3*index[t+1], c = 3*index[t+2]
    cells.add(Math.floor((position[a]+position[b]+position[c])/3/size)+','+Math.floor((position[a+2]+position[b+2]+position[c+2])/3/size))
  }
  return cells.size
}

// The geometry as one geometry a square of `size` metres (by where each
// triangle's centre lies), every attribute kept. An indexed geometry with
// plain (not interleaved) attributes; null if it does not span two squares.
export function split(geometry,size = CHUNK.size) {
  const index = geometry.index?.array, position = geometry.attributes.position?.array
  if (!index || !position || geometry.attributes.position.isInterleavedBufferAttribute) return null
  const cells = new Map()
  for (let t = 0; t < index.length; t += 3) {
    const a = 3*index[t], b = 3*index[t+1], c = 3*index[t+2]
    const key = Math.floor((position[a]+position[b]+position[c])/3/size)+','+Math.floor((position[a+2]+position[b+2]+position[c+2])/3/size)
    let list = cells.get(key)
    if (!list) cells.set(key,list = [])
    list.push(t)
  }
  if (cells.size < 2) return null
  const names = Object.keys(geometry.attributes)
  if (names.some(n => geometry.attributes[n].isInterleavedBufferAttribute || !geometry.attributes[n].array)) return null
  const out = []
  for (const list of cells.values()) {
    // The vertices this square uses, in the order they are met.
    const remap = new Map(), order = []
    const corners = new (list.length*3 > 65535 ? Uint32Array : Uint16Array)(list.length*3)
    list.forEach((t,k) => {
      for (let v = 0; v < 3; v++) {
        const old = index[t+v]
        let at = remap.get(old)
        if (at === undefined) { at = order.length; remap.set(old,at); order.push(old) }
        corners[3*k+v] = at
      }
    })
    const g = new BufferGeometry()
    for (const name of names) {
      const src = geometry.attributes[name], n = src.itemSize
      const array = new src.array.constructor(order.length*n)
      order.forEach((old,k) => { for (let c = 0; c < n; c++) array[k*n+c] = src.array[old*n+c] })
      const attribute = new src.constructor(array,n,src.normalized)
      attribute.gpuType = src.gpuType
      g.setAttribute(name,attribute)
    }
    g.setIndex(new BufferAttribute(corners,1))
    g.computeBoundingSphere()
    out.push(g)
  }
  return out
}

// A layer drawn only close by, sorted so it can be drawn by the square.
// A tile's detail layer is 256 m across but seen within 50 to 300 m: drawn
// whole, most of its triangles are past the distance they were made for.
// Here the triangles are put in order of the ground square their centre
// lies in (the index is rewritten in place; nothing else changes), and the
// squares come back ten numbers each: where the square's run starts in the
// index and how long it is, the centre and radius of a sphere round its
// triangles (for the view), and the ground they stand on, x0 z0 x1 z1 (for
// the reach). The page draws each run as a mesh of its own on the same
// buffers, within the layer's reach of the player and inside the view.
// Null when one square holds everything, or the layer is small.
// A square is a draw of its own, which costs about as much as five
// thousand triangles, so a layer is cut only where that pays: the farther
// a layer is seen from, the more of its squares are in reach at once and
// the heavier it must be to be worth cutting.
export const CELLS = {triangles:1500}
// The square for a layer of so many triangles seen within `reach` metres:
// 0 leaves it whole. Within 120 m about a third of a tile's half-tile
// squares are in reach at a time (a quarter of its 64 m squares, worth
// their sixteen draws only for the heaviest layers); within 200 m about
// two thirds; within 320 m most.
export function cellFor(reach,triangles = Infinity) {
  if (reach <= 120) return triangles >= 140e3 ? 64 : triangles >= 6e3 ? 128 : 0
  if (reach <= 200) return triangles >= 20e3 ? 128 : 0
  if (reach <= 320) return triangles >= 50e3 ? 128 : 0
  return 0
}

// Numbers a square in what cells() returns.
export const SQUARE = 10

export function cells(geometry,size,least = CELLS.triangles) {
  const index = geometry.index?.array, position = geometry.attributes.position?.array
  if (!index || !position || !(size > 0) || index.length/3 < least) return null
  const n = index.length/3, runs = new Map()
  for (let t = 0; t < n; t++) {
    const a = 3*index[3*t], b = 3*index[3*t+1], c = 3*index[3*t+2]
    const key = Math.floor((position[a]+position[b]+position[c])/3/size)+','+Math.floor((position[a+2]+position[b+2]+position[c+2])/3/size)
    let list = runs.get(key)
    if (!list) runs.set(key,list = [])
    list.push(t)
  }
  if (runs.size < 2) return null
  const sorted = new index.constructor(index.length), out = new Float32Array(SQUARE*runs.size)
  let at = 0, k = 0
  for (const list of runs.values()) {
    const start = at
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity
    for (const t of list) for (let v = 0; v < 3; v++) {
      const i = index[3*t+v], x = position[3*i], y = position[3*i+1], z = position[3*i+2]
      sorted[at++] = i
      if (x < x0) x0 = x; if (x > x1) x1 = x
      if (y < y0) y0 = y; if (y > y1) y1 = y
      if (z < z0) z0 = z; if (z > z1) z1 = z
    }
    out.set([start,at-start,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,Math.hypot(x1-x0,y1-y0,z1-z0)/2,x0,z0,x1,z1],SQUARE*k++)
  }
  index.set(sorted)
  return out
}

const unseen = new MeshBasicMaterial({visible:false})
function discard() { this.array = null }

// Cut every wide, heavy mesh under `root` into squares. The mesh itself
// stays where it is, drawing nothing, with the squares as its children:
// whoever shows or hides it still does. margin: metres the mesh's
// material may move a vertex by, added to each square's bounds.
// only(mesh): which meshes may be cut (default: all).
// free: let the squares' arrays go once uploaded (default: keep them).
// each: triangles a square holds on average, at least (0: any).
export function chunk(root,{size = CHUNK.size,triangles = CHUNK.triangles,each = 0,margin = 0,only = null,free = false} = {}) {
  const wide = []
  root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.isBatchedMesh || Array.isArray(o.material) || o.children.length) return
    if (o.userData.dynamic === true || only && !only(o)) return
    const g = o.geometry
    if (!g?.index || g.index.count/3 < triangles || g.groups.length || Object.keys(g.morphAttributes).length) return
    // A geometry that is written again as the game runs is left alone.
    if ([g.index,...Object.values(g.attributes)].some(a => a.usage !== StaticDrawUsage)) return
    wide.push(o)
  })
  let made = 0
  for (const o of wide) {
    let square = size
    if (each > 0) for (const n = o.geometry.index.count/3; spread(o.geometry,square) > Math.max(1,n/each);) square *= 2
    const parts = split(o.geometry,square)
    if (!parts) continue
    for (const g of parts) {
      g.boundingSphere.radius += margin
      // The squares are never read again: their arrays go once they are on the card.
      if (free) for (const a of [g.index,...Object.values(g.attributes)]) a.onUpload(discard)
      const m = new Mesh(g,o.material)
      m.name = o.name
      m.castShadow = o.castShadow
      m.receiveShadow = o.receiveShadow
      m.renderOrder = o.renderOrder
      m.layers.mask = o.layers.mask
      m.matrixAutoUpdate = false
      m.userData = {...o.userData}
      m.onBeforeRender = o.onBeforeRender
      m.customDepthMaterial = o.customDepthMaterial
      o.add(m)
      made++
    }
    o.geometry.dispose()
    o.geometry = new BufferGeometry()
    o.material = unseen
    o.castShadow = false
    o.frustumCulled = false
  }
  return made
}
