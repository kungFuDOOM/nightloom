import { makeKit } from './uptown/kit.js'
import { foundations } from './uptown/foundations.js'
import { shells } from './uptown/shells.js'
import { mills } from './uptown/mills.js'
import { highRoofs } from './uptown/beacons.js'
import { masonry } from './uptown/masonry.js'
import { sidings } from './uptown/sidings.js'
import { residents } from './uptown/residents.js'
import { galleries } from './uptown/passages.js'
import { apex } from './uptown/apex.js'
import { coronet } from './uptown/coronet.js'
import { summit } from './uptown/summit.js'
import { roofline } from './uptown/roofline.js'
import { market } from './uptown/market.js'
import { marks } from './uptown/marks.js'
import { yards } from './uptown/yards.js'
import { avenue } from './uptown/avenue.js'
import { alleys } from './uptown/alleys.js'

export function uptown(ctx) {
  const kit=makeKit(ctx)
  foundations(ctx,kit.lots)
  // Lettering reserves the old solid party walls and selects the shop
  // below a projecting sign. The rest of the masonry grows around it.
  marks(kit)
  shells(mills(kit))
  masonry(kit)
  sidings(kit)
  residents(kit)
  market(kit)
  roofline(kit)
  highRoofs(kit.lots,kit)
  galleries(kit)
  apex(kit)
  coronet(kit)
  summit(kit)
  yards(kit)
  avenue(kit)
  alleys(kit)
  kit.build()
}
