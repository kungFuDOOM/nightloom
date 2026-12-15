import { tower } from './apex/tower.js'
import { crown, beaconSolids } from './apex/crown.js'
import { terraces, terraceSolids } from './apex/terraces.js'
import { square, squareSolids } from './apex/plaza.js'
import { arcade } from './apex/podium.js'

// Four interlocked flights of curtain wall. The outer corners step around
// the lift core so each setback has its own view and a clear running lane.
const street = -19.05
const plaza = [230,286,341,351,-19.28,street]
const podium = [230,286,351,395,-19.28,2.95]
const flights = [
  [251,277,358,382,2.95,344.95],
  [239,251,362,387,2.95,292.95],
  [251,282,382,391,2.95,236.95],
  [245,269,351,358,2.95,180.95]
]
const lantern = [259,271,366,378,344.95,352.95]
const canopy = [249.5,265.5,345,351,-13.90,-13.30]

function volume([x0,x1,z0,z1,y0,y1]) {
  return [(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0]
}

export function solids(ctx) {
  ctx.solid(...volume(plaza), {grip:false,tag:'paving'})
  for (const mass of [podium,...flights,lantern,canopy]) ctx.solid(...volume(mass))
  squareSolids(ctx,street)
  beaconSolids(ctx,lantern[5])
  terraceSolids(ctx)
}

export function apex(kit) {
  tower(kit,flights)
  crown(kit,lantern)
  terraces(kit)
  square(kit,street)
  arcade(kit,podium,canopy)
}
