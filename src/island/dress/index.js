// Street and roof dressing: props scattered by rule, one instanced mesh per
// kind per near tile. With both lists empty the island has none.
//
// `dressers` run in the tile workers, once per tile as it is built:
//   (tile, {bands, band, parks, low, rnd, heightAt, STREET, TILE}) => {
//     instances: [{kind: 'tree', matrices: Float32Array(16*n), colors?: Float32Array(3*n)}, ...],
//     colliders?: [[x,y,z,w,h,d,yaw,r], ...]
//   }
// tile is the decoded tile (src/island/format.js): count, i, j, id, bin,
// height (decimetres, real), floors, year, family, landuse, cls, flags,
// rings (per building, Float32Array [x,z,...] in the island frame),
// edges, streets [{kind, width, points, own, faces}] (own is false for a
// neighbour's street passing within 30 m; kerbs(street) from ../seams.js
// gives where its kerbs stand, as the island draws them). parks are the rings of the parks
// that touch the tile; low is the low graphics setting. rnd() is seeded by the tile, so a tile always dresses
// the same. matrices are column-major world matrices (Matrix4.elements);
// colors multiply the kind's own colours. Colliders as for landmarks.
//
// `kinds` are the models, made once on the page:
//   kinds.tree = {
//     geometry: () => BufferGeometry,   position, normal, color, surface, uv
//     material: 'trim',                 a shared name (see landmarks) or a Material
//     reach: 400,                       metres (or {high, low} by setting): shown only while the tile is this near
//     shadow: false                     casts into the baked light (default false)
//   }
// Dressers must be worker-safe (no page globals at the top level).
import * as city from './city.js'
import * as anchors from '../anchors/index.js'

export const dressers = [city.dresser,anchors.dresser]
export const kinds = {...city.kinds,...anchors.kinds}
