import { annex } from '../street/map.js'
import { rooms } from './park/site.js'
import { terrain } from './park/terrain.js'
import { ground } from './park/ground.js'
import { features } from './park/features.js'
export { parkGrove } from './park/plan.js'

// A raised park, four blocks by three. The through streets carry on
// underneath, so the lawns, the lake and the wood are one piece of ground.
export function* park(ctx) {
  const site = rooms(ctx,annex.park.west,annex.park.north)
  site.ctx = ctx
  terrain(site)
  ground(site)
  features(site)
  yield* site.finish()
}
