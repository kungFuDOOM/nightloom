import {courts} from './borough/courts.js'
import {build} from './borough/build.js'
import {atlas} from './borough/atlas.js'
import {slip} from './borough/slip.js'
import {garden} from './borough/garden.js'
import {press} from './borough/press.js'
import {mint} from './borough/mint.js'
import {college} from './borough/college.js'
import {parks,makePark} from './borough/parks.js'
import {fronts} from './borough/fronts.js'
import {shop} from './borough/shop.js'
import {makeLetter} from './borough/letter.js'
import {iron,makeIron} from './borough/iron.js'
import {attic} from './borough/attic.js'
import {yards} from './borough/yards.js'
import {fresco,paintFresco} from './borough/fresco.js'

export function borough(ctx) {
  if (ctx.borough!==true) return
  let lanes
  return build(ctx,{
    materials(){
      lanes=courts(ctx)
      return {decks:lanes.material}
    },
    decorate(p){lanes.dress(p)},
    slip,garden,press,mint,college,parks,
    fronts,shop,iron,attic,yards,fresco,makeIron,paintFresco,
    // One set of printed plates serves every quarter drawn from this plan.
    makeLetter:()=>atlas(ctx,makeLetter),makePark:()=>atlas(ctx,makePark)
  })
}
