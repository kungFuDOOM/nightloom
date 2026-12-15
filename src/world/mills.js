import { build } from './borough/build.js'
import { Block } from './borough/plan.js'
import { atlas } from './borough/atlas.js'
import { fronts } from './borough/fronts.js'
import { shop } from './borough/shop.js'
import { makeLetter } from './borough/letter.js'
import { iron, makeIron } from './borough/iron.js'
import { attic } from './borough/attic.js'
import { yards } from './borough/yards.js'
import { parks, makePark } from './borough/parks.js'
import { row, printYard, court, hotel, hall, parkWall } from './borough/press/streets.js'
import { shaft, curve, parallels } from './borough/press/slabs.js'
import { mills as area, avenue } from './street/map.js'

// The mills: the inland blocks between the row houses and the old western
// edge. Lofts, print works and their chimneys, a few tall loft towers to
// swing from and a ball court, all from the same lot plans as the print
// district below them. Rows run inland from the old edge, columns west to
// east; each entry is a whole block.
const plan = [
  [hall(0,'oak',64,1), printYard(0,'print',58,0), shaft(0,'bottle',148,1), printYard(1,'apricot',72,3), row(0,'cane',42,2)],
  [parallels(1,'dusk',118,0), court(0,'currant',61,1,'ALDER'), printYard(2,'oak',66,1), hotel(1,'lilac',92,0), row(1,'bay',38,4)],
  [shaft(3,'print',162,0), null, printYard(0,'currant',81,2), curve(1,'bay',136,0), hall(3,'cane',57,0)],
  [printYard(3,'bottle',74,0), parkWall(1,'oak',46,'playground'), hotel(2,'apricot',104,1), printYard(1,'dusk',61,1), court(2,'lilac',58,3,'ROWAN')],
  [hotel(0,'cane',96,2), row(2,'print',33,1), shaft(2,'lilac',171,3), parallels(3,'oak',112,2), row(3,'currant',36,0)],
  [curve(2,'apricot',128,1), printYard(2,'bay',69,3), hall(1,'bottle',78,2), printYard(0,'cane',52,0), shaft(1,'dusk',139,2)]
]

export const bounds = {
  left: avenue(area.west), right: avenue(area.east+1),
  near: area.top, far: area.bottom, ceiling: 190
}

function* sites(ctx) {
  for (let n = area.north; n <= area.south; n++) {
    for (let k = area.west; k <= area.east; k++) {
      const lot = plan[n-area.north][k-area.west]
      const p = new Block(ctx,k,n,lot ? 'press' : 'parks')
      if (lot) lot(p)
      else parks(p)
      yield p
    }
  }
}

export function mills(ctx) {
  if (ctx.borough !== true) return
  build(ctx,{
    // Built as the camera comes within a few blocks: see borough/later.js.
    name:'Mills', coarse:true, later:{wake:650, sleep:820, near:420},
    sites, fronts, shop, iron, attic, yards, makeIron,
    makeLetter:() => atlas(ctx,makeLetter), makePark:() => atlas(ctx,makePark)
  })
}
