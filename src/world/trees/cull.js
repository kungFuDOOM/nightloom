import { Box3, DynamicDrawUsage, Frustum, Matrix4, Vector3 } from 'three'
import { coreRange, overlap } from './profiles.js'

// From high in the city, span pairs of segments directly. Use the same
// rings and UV seams, so that even the smallest bough ends at its leaves.
function distantWood(index,limbs) {
  const count = limbs.reduce((n,b)=>n+b.sides*6*Math.ceil(b.segments/2),0)
  const far = new index.constructor(count)
  let n = 0
  for (const {start,sides,segments} of limbs) {
    const stride = 6*sides
    for (let i=0;i<segments;i+=2) {
      const gap = i+1<segments ? stride : 0
      for (let j=0;j<sides;j++) {
        const a = start+i*stride+j*6, b = a+gap
        // Batch.quad emits ABC ACD, with A and B on the lower ring.
        far[n++] = index[a]
        far[n++] = index[a+1]
        far[n++] = index[b+2]
        far[n++] = index[a]
        far[n++] = index[b+2]
        far[n++] = index[b+5]
      }
    }
  }
  return far
}

// Shadows see all trees before the first simulation frame. Subsequent
// frames update the affected part of either index buffer only when a
// tree changes detail or visibility. The tail holds the drifting leaves.
export function cullTrees(ctx, meshes, ends) {
  const trees = ends.map(()=>({detail:4, bounds:new Box3()}))
  const point = new Vector3()
  const layers = meshes.map(({geometry},layer)=>{
    const index = geometry.index.setUsage(DynamicDrawUsage)
    const original = index.array.slice()
    const {position} = geometry.attributes
    let start = 0
    const pieces = ends.map(({core,end,limbs},i)=>{
      const piece = original.subarray(start,end[layer])
      const main = core[layer]===end[layer] ? piece : piece.subarray(0,core[layer]-start)
      const {bounds} = trees[i]
      for (const vertex of piece) bounds.expandByPoint(point.fromBufferAttribute(position,vertex))
      start = end[layer]
      return layer===0 ? [null,distantWood(original,limbs),main,piece,piece] :
        [null,main,main,main,piece]
    })
    const tail = original.subarray(start)
    const active = pieces.map(parts=>parts[4])
    let loose = tail.length
    return local=>{
      let n = 0, first = -1
      for (let i=0;i<trees.length;i++) {
        const piece = pieces[i][trees[i].detail]
        if (active[i]!==piece) {
          active[i] = piece
          if (first<0) first = n
        }
        if (!piece) continue
        if (first>=0) index.array.set(piece,n)
        n += piece.length
      }
      const count = local ? tail.length : 0
      if (first<0 && loose===count) return
      if (first<0) first=n
      loose = count
      if (loose) index.array.set(tail,n)
      n += loose
      geometry.setDrawRange(0,n)
      index.clearUpdateRanges()
      if (n>first) {
        index.addUpdateRange(first,n-first)
        index.needsUpdate = true
      }
    }
  })
  // Include the outermost wind-driven motion in every box.
  for (const tree of trees) tree.bounds.expandByScalar(.7)
  const view = new Frustum(), vp = new Matrix4()
  let local = true
  ctx.tick((t,dt,camera)=>{
    camera.updateWorldMatrix(true,false)
    view.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    let changed = false, nearby = false
    for (const tree of trees) {
      // Keep the outline of each canopy in the distance. Below a pixel,
      // first let go of the individual leaves, then the slender laterals.
      let detail = 0
      const d = tree.bounds.distanceToPoint(camera.position)
      if (d<96) nearby = true
      if (view.intersectsBox(tree.bounds)) {
        if (d<coreRange+overlap) detail = d>238 ? 1 : d>161 ? 2 : d>66 ? 3 : 4
      }
      if (detail===tree.detail) continue
      tree.detail = detail
      changed = true
    }
    if (changed || local!==nearby) for (const refresh of layers) refresh(nearby)
    local = nearby
  })
  return trees.map(tree=>tree.bounds)
}
