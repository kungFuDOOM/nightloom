import { court, exchange } from './gardens/court.js'
import { library, school, theatre } from './gardens/quay.js'
import { arboretum } from './gardens/grovehouse.js'
import { lunch } from './gardens/pool.js'
import { concerts } from './gardens/stage.js'

export { gardensMaterial } from './gardens/atlas.js'

export function gardens(p) {
  if(p.k===1) arboretum(p)
  if(p.k===8) lunch(p)
  if(p.k===11) library(p)
  if(p.k===12) (p.n===1?school:theatre)(p)
  if(p.k===13) (p.n===2?court:exchange)(p)
  if(p.k===14) concerts(p)
}
