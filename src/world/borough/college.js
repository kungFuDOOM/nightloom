import { campus } from './college/campus.js'
import { districtLots } from './college/streets.js'
import { skyline } from './college/skyline.js'
import { courts } from './college/courts.js'

export function college(p) {
  const school=campus[p.n]?.[p.k-5]
  if (school) school(p)
  else districtLots(p)
  courts(p)
  skyline(p)
}
