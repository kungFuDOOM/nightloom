// Buildings in the footprint data that stand where a park's open ground
// is (a small block on Bryant Park's lawn edge): left out of the island
// as a landmark entry that replaces them with nothing, and not counted
// as built ground when the park is planted.
import {centroid} from '../polygon.js'

const LIFTED = [{bin:1089784,at:[573,-51]}]

// Whether a park's built ring is one of them, by where it stands.
export const lifted = ring => {
  const [x,z] = centroid(ring)
  return LIFTED.some(({at}) => Math.hypot(x-at[0],z-at[1]) < 3)
}

export const entry = {
  id:'park-lawns',
  name:'Open park ground',
  at:LIFTED[0].at,
  bins:LIFTED.map(l => l.bin),
  build:() => ({})
}
