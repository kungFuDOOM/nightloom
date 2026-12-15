// Grounds: supplied terrain that replaces the island's plain ground over
// an area (Central Park's lawns, paths, rock and lakes, a plaza), and
// water bodies. With the list empty the parks are flat lawns.
//
// An entry:
//   {
//     id: 'central-park', name: 'Central Park',
//     contains(x, z) { return bool },  parks from the data whose centroid passes
//                                      are not drawn: the entry draws them
//     build(api) {                     called once on the page, when the island loads
//       return {
//         items: [...],                always shown (give them their own distance
//                                      detail if they are large); items as for landmarks
//         colliders: [[x,y,z,w,h,d,yaw,r,slope], ...],   always live
//         sea: item or [...items] or null,   optional: replaces the island's water
//         water: [{rings: [[x,z,...], ...], y}],   ponds and lakes, drawn as still
//                                      water at height y (visual: the body does not
//                                      swim in them; the rivers stay the only water)
//         land: [[[x,z,...], ...], ...],   optional: areas (each a list of rings)
//                                      drawn at the street; any that reach past the
//                                      island's own land are stood on as land there
//       }
//     }
//   }
// The street-level land stays under a ground: keep its surface at or above
// api.STREET. An entry may also carry holes, as landmarks do. The module is
// loaded by the base worker too (only id, contains and holes are read there): no page globals at its top level. api as for landmarks.
import {ground as parks} from '../park/ground.js'

export const grounds = [parks]
