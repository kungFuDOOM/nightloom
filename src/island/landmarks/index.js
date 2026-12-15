// Landmarks: hand-shaped stand-ins for particular buildings, placed by the
// island's core. Add an entry to `landmarks` (import it from its own module
// in this folder) and the core does the rest. With the list empty the island
// is built from the data alone.
//
// An entry:
//   {
//     id: 'empire-state',              unique, short
//     name: 'Empire State Building',
//     at: [x, z],                      a point on it, in the island frame (metres;
//                                      x up the avenues, z toward the East River,
//                                      the Empire State Building's centre at 0,0)
//     bins: [1015862],                 the data buildings it replaces, by BIN, and/or
//     contains(x, z) { return bool },  a footprint test: data buildings whose
//                                      centroid passes are replaced too
//     suppress: true,                  drop those data buildings, near and far (default true)
//     holes: [[x,z,...], ...],         optional: rings cut out of the island's land (a
//                                      sunken plaza, a pool); the cut shows stone walls
//                                      down to below the water line
//     build(api) {                     called once on the page, when the island loads
//       return {
//         near: [...items],            shown while the tile holding `at` is near
//         far: [...items],             shown otherwise (a cheap silhouette)
//         colliders: [[x,y,z,w,h,d,yaw,r,slope], ...],   live while near (see below)
//         live: [[x,y,z,w,h,d,yaw,r,slope], ...],        live wherever the player is
//         sea: item or [...items] or null,   optional: replaces the island's own water
//                                      (null: no water drawn at all); the rivers still
//                                      act as water below api.WATER
//         land: [[[x,z,...], ...], ...],   optional: areas drawn at the street past the
//                                      island's outline, stood on as land (as for grounds)
//         start: {position: [x,y,z], yaw},          optional: the player starts here
//       }
//     }
//   }
//
// An item is either a three.js Object3D, added as it is, or
// {geometry, material}, where material is a three.js Material or one of the
// island's shared material names: 'walls' (needs the bay, house, coat and
// family attributes the core's walls carry), 'decks' (roof membrane), 'trim'
// (plain painted surfaces), 'ground'. A geometry for a shared material needs
// position, normal, color (0..1, linear) and surface (kind, glow, ao): see
// api.paint. Positions are in the island frame, y up, the street at
// api.STREET. Use api.heightAt(realMetres) for every height above the street.
//
// A collider is an oriented box: centre x,y,z, size w (along local x), h, d
// (along local z), turned by yaw (local +z toward +x for positive yaw), or a
// cylinder when r > 0 (w and d ignored). slope (optional) makes a box a ramp
// rising along its local +z by slope metres a metre, h its thickness; its
// centre y is the middle of the ramp. Every collider is solid, can be
// climbed and its faces can be swung from.
//
// The module is also loaded by the tile workers, which read only id, at,
// bins, contains, suppress and holes: keep its top level free of page globals
// (document, window, canvas); do page work inside build.
//
// api: {T (three.js), ctx, STREET, WATER, heightAt, materials, paint(geometry, color, kind, glow)}
import {entries as midtown} from './mid.js'
import {entries as downtown} from './down.js'
import {entry as lawns} from '../park/lifted.js'
import {entry as viaductMedian} from '../anchors/median.js'

export const landmarks = [...midtown,...downtown,lawns,viaductMedian]
