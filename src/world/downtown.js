import { build } from './borough/build.js'
import { Block } from './borough/plan.js'
import { atlas } from './borough/atlas.js'
import { fronts } from './borough/fronts.js'
import { shop } from './borough/shop.js'
import { makeLetter } from './borough/letter.js'
import { iron, makeIron } from './borough/iron.js'
import { attic } from './borough/attic.js'
import { yards } from './borough/yards.js'
import { annex, avenue, inPark } from './street/map.js'
import { parcel, ward } from './downtown/plan.js'
import { park } from './downtown/park.js'
import { makePark } from './borough/parks.js'

// The high-rise quarter inland of the old boundary. Every block is drawn
// from one plan: the towers and their crowns are part of the solar bake,
// the smaller rooftop and street fittings arrive with the camera.
const {west, east} = annex.downtown
export const bounds = {
  left: avenue(west), right: avenue(east+1),
  near: annex.top, far: annex.bottom, ceiling: 470
}

function* sites(ctx) {
  for (let n = annex.north; n <= annex.south; n++) {
    for (let k = west; k <= east; k++) {
      if (inPark(k,n)) continue
      const p = new Block(ctx,k,n,ward(k,n))
      parcel(p)
      yield p
    }
  }
  yield* park(ctx)
}

export function downtown(ctx) {
  if (ctx.borough !== true) return
  build(ctx,{
    name:'Downtown', sites, fronts, shop, iron, attic, yards, makeIron,
    makeLetter:() => atlas(ctx,makeLetter), makePark:() => atlas(ctx,makePark)
  })
}
