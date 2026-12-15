import { build } from './borough/build.js'
import { Block } from './borough/plan.js'
import { atlas } from './borough/atlas.js'
import { fronts } from './borough/fronts.js'
import { shop } from './borough/shop.js'
import { makeLetter } from './borough/letter.js'
import { iron, makeIron } from './borough/iron.js'
import { attic } from './borough/attic.js'
import { yards } from './borough/yards.js'
import { makePark } from './borough/parks.js'
import { annex, avenue } from './street/map.js'
import { block } from './heights/plan.js'
import { raise } from './heights/houses.js'
import { gardens } from './heights/gardens.js'
import { church } from './heights/church.js'
import { school } from './heights/school.js'
import { square } from './heights/square.js'

// Low row houses west of the towers: brownstone and brick terraces on
// the cross streets, shops along the avenues, gardens behind. The roofs
// sit low enough for fast swinging between the trees and water tanks.
const {west, east} = annex.heights
export const bounds = {
  left: avenue(west), right: avenue(east+1),
  near: annex.top, far: annex.bottom, ceiling: 52
}

// The avenues trade, the side streets are almost all front doors.
const activity = (f, avenue) => avenue ? .74 : .05

function* sites(ctx) {
  for (let n = annex.north; n <= annex.south; n++) {
    for (let k = west; k <= east; k++) {
      const plan = block(k,n)
      const p = new Block(ctx,k,n,plan.square ? 'parks' : 'garden')
      p.activity = activity
      if (plan.square) square(p,plan)
      else {
        raise(p,plan)
        if (plan.church) church(p,plan)
        if (plan.school) school(p,plan)
        gardens(p,plan)
      }
      yield p
    }
  }
}

export function heights(ctx) {
  if (ctx.borough !== true) return
  build(ctx,{
    name:'Heights', coarse:true, sites, fronts, shop, iron, attic, yards, makeIron,
    makeLetter:() => atlas(ctx,makeLetter), makePark:() => atlas(ctx,makePark)
  })
}
