import { parksPlan } from './parks/locations.js'
import { site } from './parks/site.js'
import { stadium } from './parks/stadium.js'
import { pickup, tennis, littleLeague } from './parks/courts.js'
import { meridian, cascade, orbits } from './parks/civic.js'
import { dryDock, harvest } from './parks/market.js'
import { allotments, winterGarden } from './parks/gardens.js'
import { tide, rookery } from './parks/water.js'
import { stoop, bandshell } from './parks/press.js'

export { makePark } from './parks/atlas.js'

const squares = {
  dryDock, pickup, allotments, tide, winterGarden, rookery, stoop, bandshell,
  littleLeague, meridian, cascade, harvest, orbits, stadium, tennis
}

export function parks(p) {
  const [name, grove] = parksPlan[p.k+','+p.n]
  const s = site(p, grove)
  squares[name](s)
  s.finish()
}
