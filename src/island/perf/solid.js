// The far tier's collision boxes for one tile's buildings: what keeps a
// tile solid when the tile itself cannot be built (perf/sure.js). Made in
// a worker, from the far outlines alone: none of the tile's own file, its
// facades or its dressing is touched.
import {buildFarBlocks} from '../farCity.js'
import {bandAt} from '../build.js'
import {heightAt} from '../scale.js'
import {suppressor} from '../seams.js'
import {TILE} from '../format.js'

// far: the decoded far outlines; grid, bands: as the far tier is built
// with. Returns 7 numbers a box (x, y, z, w, h, d, yaw), cut from the
// rings each tier of the far drawing stands on, from the street up.
export function farSolids(far,grid,bands,i,j) {
  const cell = (j-grid.j0)*grid.cols+(i-grid.i0), skip = suppressor(), list = []
  for (let b = 0; b < far.count; b++) {
    if (far.tile[b] !== cell || skip?.(far.bin[b],far.rings[b])) continue
    const ring = far.rings[b]
    list.push({id:far.id[b],ring,height:heightAt(far.height[b]/10,ring[0],ring[1],far.id[b]),real:far.height[b]/10,family:far.family[b],floors:far.floors[b]})
  }
  return buildFarBlocks(list,{band:bandAt(bands,(i+.5)*TILE),simple:false,solid:true}).shapes
}
