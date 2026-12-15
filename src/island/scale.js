// Every height on the island passes through here: the data's buildings,
// their far outlines, landmarks and props. Heights are metres above the
// street from the city's data; what comes back is the height the game
// builds. The street plan itself stays at real scale.
//
// The island is built much taller than the data, as today's city is
// taller than any real one, so its streets are canyons to swing in:
// - every building is raised by a factor of the place it stands in, 1.45
//   across the island, rising to 2 through the Financial District and the
//   Lower Manhattan south of about Chambers Street (smoothly, over 2.5 km);
// - the low ones are lifted first, up to 24 m, easing to nothing by 90 m,
//   so walk-up streets stand as tall as mid-rise ones; the lift itself
//   grows in from 4 m to 9 m real, so a kiosk, a shed or a one-storey
//   shop is not drawn as a tower on its tiny lot;
// - the tallest keep half of the factor's gain from 150 m to 450 m, so a
//   supertall is not drawn kilometres high.
// For any one place the result rises with the real height, so no building
// is drawn below a lower neighbour standing beside it.
// With these, measured on the data: the lower side of a street is 55 to
// 65 m in the walk-up districts, about 90 m in Midtown and 130 m
// downtown, against about 45 m in today's city.
import {IDS,LIFTS,CAPPED,CAPS} from './corners-data.js'

const LIFT = 24, GROWS = 4, GROWN = 9, LOW = 12, HIGH = 90
const BASE = 1.45, DOWN = 2, DOWN_FROM = -4900, DOWN_TO = -2400
const TALL_FROM = 150, TALL_TO = 450, TALL_KEEP = .5
// Where a height is asked for without a place: Midtown.
export const MIDTOWN = [400,90]

const ease = (a,b,v) => { const t = Math.min(1,Math.max(0,(v-a)/(b-a))); return t*t*(3-2*t) }

// The factor of a place (x along the island, z across it).
export function scaleAt(x = MIDTOWN[0],z = MIDTOWN[1]) {
  return DOWN+(BASE-DOWN)*ease(DOWN_FROM,DOWN_TO,x)
}

// The walk-up districts' avenue corners, a band taller (corners-data.js,
// from tools/island/corners.mjs): metres added to a building's built
// height, by its id. Each corner's buildings are raised together, and
// never past a taller neighbour on the same block corner.
let corners = null
export function cornerLift(id) {
  if (id == null) return 0
  if (!corners) { corners = new Map(); IDS.forEach((k,i) => corners.set(k,LIFTS[i])) }
  return corners.get(id) ?? 0
}
// The small family's buildings (kiosks, sheds, booths) held to about
// twice their lot's width (from the same tool), never below a lower
// neighbour on their block: the most a building's built height may be.
let caps = null
export function heightCap(id) {
  if (id == null) return Infinity
  if (!caps) { caps = new Map(); CAPPED.forEach((k,i) => caps.set(k,CAPS[i]/10)) }
  return caps.get(id) ?? Infinity
}

// real: metres above the street in the data; x, z: where the building
// stands (any point of its footprint); id: the building's, where there is
// one (its corner lift or its cap).
export function heightAt(real,x = MIDTOWN[0],z = MIDTOWN[1],id) {
  const s = scaleAt(x,z)
  const h = real+LIFT*ease(GROWS,GROWN,real)*(1-ease(LOW,HIGH,real))
  return Math.min(h*(1+(s-1)*(1-TALL_KEEP*ease(TALL_FROM,TALL_TO,h))),heightCap(id))+cornerLift(id)
}

// Heights inside one building whose real top is `top`, standing at x, z.
// The lift belongs to the building's top: its parts (a door, a cornice, a
// setback) are spread evenly over the built height, so the street stays
// at 0, the top meets heightAt(top,x,z), and its storeys, setbacks and
// crown stay in proportion. Heights are above the street, as heightAt's.
export function storeys(top,x = MIDTOWN[0],z = MIDTOWN[1]) {
  const k = top > 0 ? heightAt(top,x,z)/top : 1
  return h => h*k
}
