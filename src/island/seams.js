// What the tile, far and base builders ask of the registries (landmarks,
// dressing, grounds): which data buildings and parks to leave out, and the
// props a tile carries. Runs in the workers and in tests.
import {landmarks} from './landmarks/index.js'
import {dressers} from './dress/index.js'
import {grounds} from './ground/index.js'
import {heightAt} from './scale.js'
import {centroid} from './polygon.js'
import {parkEdge} from './park/shapes.js'
import {OPEN,PAVEMENT,keepsWidth,widthOf} from './dress/streets.js'
import {random} from './style.js'
import {TILE} from './format.js'

export const STREET_LEVEL = -19.2

// The registries are read when asked, so a test can fill them first.
export function suppressor(list = landmarks) {
  const active = list.filter(l => l.suppress !== false)
  const bins = new Set(active.flatMap(l => l.bins ?? []).map(Number))
  const tests = active.filter(l => typeof l.contains === 'function').map(l => l.contains)
  if (!bins.size && !tests.length) return null
  return (bin,ring) => {
    if (bins.has(bin)) return true
    if (!tests.length) return false
    const [x,z] = centroid(ring)
    return tests.some(t => t(x,z))
  }
}

export function parkFilter(list = grounds) {
  const tests = list.filter(g => typeof g.contains === 'function').map(g => g.contains)
  if (!tests.length) return null
  return rings => {
    const [x,z] = centroid(rings[0])
    return tests.some(t => t(x,z))
  }
}

// Props for one tile, grouped by kind: {kinds:[name], matrices:[Float32Array],
// colors:[Float32Array|null]} and their colliders as [x,y,z,w,h,d,yaw,r] lists.
// The buildings the landmarks leave out (see suppressor) are not drawn, so
// nothing is dressed on them: the dressers are told their ids (suppressed),
// and still see their footprints, which keep the streets' kerbs where the
// landmarks' own fronts stand.
export function dressTile(tile,{bands = [],band = null,parks = [],low = false,plan = null} = {},list = dressers,skip = suppressor()) {
  const out = {kinds:[],matrices:[],colors:[]}, colliders = []
  if (!list.length) return {dress:out,colliders}
  const suppressed = new Set()
  if (skip) for (let b = 0; b < tile.count; b++) if (skip(tile.bin[b],tile.rings[b][0])) suppressed.add(tile.id[b])
  const byKind = new Map()
  list.forEach((dresser,k) => {
    const rnd = random(((tile.i*73856093)^(tile.j*19349663)^(k*83492791))>>>0)
    const r = dresser(tile,{bands,band,parks,low,rnd,heightAt,STREET:STREET_LEVEL,TILE,suppressed,plan}) || {}
    for (const group of r.instances ?? []) {
      if (!group?.matrices?.length) continue
      const n = group.matrices.length/16
      let entry = byKind.get(group.kind)
      if (!entry) byKind.set(group.kind,entry = {matrices:[],colors:[],n:0,colored:false})
      entry.matrices.push(group.matrices)
      entry.colors.push(group.colors ?? null)
      entry.colored ||= !!group.colors
      entry.n += n
    }
    for (const c of r.colliders ?? []) colliders.push(c)
  })
  for (const [kind,e] of byKind) {
    const matrices = new Float32Array(16*e.n), colors = e.colored ? new Float32Array(3*e.n).fill(1) : null
    let at = 0
    e.matrices.forEach((m,k) => {
      matrices.set(m,16*at)
      if (colors && e.colors[k]) colors.set(e.colors[k],3*at)
      at += m.length/16
    })
    out.kinds.push(kind)
    out.matrices.push(matrices)
    out.colors.push(colors)
  }
  return {dress:out,colliders}
}

// The pavement the island lays between the fronts and the kerb.
export {PAVEMENT}
// Where a street's kerbs stand, in metres left and right of its centreline
// (left of the direction of its points first): the building fronts less
// the pavement, or half the street's data width where no front stands. A
// park between the street and the fronts stops the kerb at the park's
// edge, less the pavement. In the bands whose streets keep their width
// (downtown's), a front standing more than OPEN past the street's own
// half width leaves the kerb there: the ground between is paved as a
// plaza (plazas.js), as the dressing measures it (s.lot).
export function kerbs(street,{band = -1} = {}) {
  const half = (street.width || 0)/2
  return [0,1].map(k => {
    const face = street.faces?.[k] || 0
    if (!face) return half
    const own = widthOf(street)/2
    if (keepsWidth(band) && face-PAVEMENT > own+OPEN) return Math.max(half,Math.min(own,face-PAVEMENT))
    const kerb = Math.max(half,face-PAVEMENT)
    if (kerb <= half+.5 || !street.points) return kerb
    const edge = parkEdge(street.points,k ? 1 : -1,half,face)
    return isFinite(edge) ? Math.max(half,edge-PAVEMENT) : kerb
  })
}

