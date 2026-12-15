import {elevations} from './dye/architecture.js'
import {mill} from './dye/mill.js'
import {carbon} from './dye/carbon.js'
import {january} from './dye/january.js'

const drawing = {'The dye works':mill, Carbon:carbon, January:january}

export function dye(ctx,r,b,kit) {
  const house = elevations(ctx,r,b,kit)
  drawing[r.id](house)
  for(const f of kit.faces) if(f.store || f.letter) kit.signsAndStores(f)
  kit.cut()
}
