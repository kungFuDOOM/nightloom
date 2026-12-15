// The downtown towers that stand against the evening sun from the bridge,
// as the island's air takes them (look/keep.js): each a plan centre, a
// radius in metres and how much of the haze and the sun's burn it keeps
// off, so the crowns read as dark shapes with lit edges instead of pale
// boxes in the glare. Island data only: the old city's air is untouched.
import {ONE_WTC} from './down-onewtc.js'
import {WOOLWORTH} from './down-woolworth.js'
import {WALL40,PINE70} from './down-crowns.js'

// Every tall wall far off toward the sun keeps this share too, so the
// skyline behind the landmarks is a row of shapes, not a pale wall.
export const FAR = .55

export const CLEAR = [
  {at:ONE_WTC.centre,r:46,keep:.8},
  {at:WOOLWORTH.centre,r:40,keep:.72},
  {at:WALL40.centre,r:42,keep:.72},
  {at:PINE70.centre,r:44,keep:.72},
  // The rippled steel tower on Spruce Street.
  {at:[-4462.5,546.2],r:44,keep:.8}
]
