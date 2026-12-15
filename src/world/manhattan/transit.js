import { vehicleMaterial } from '../street/fleet.js'
import { islandEmit } from './fixtures/curbs.js'
import { routes, islandPhase } from './transit/routes.js'
import { brougham } from './transit/brougham.js'
import { coach } from './transit/coach.js'
import { livery, letteringBend } from './transit/livery.js'

export function transit(ctx) {
  const material=vehicleMaterial(ctx,livery(),letteringBend)
  ctx.islandTraffic={
    ...routes(),
    emit:lights=>islandEmit(lights,islandPhase),
    models:{
      coach:{size:[2.403,3.066,10.24],axle:2.73,lamp:[.846,.748],draw:coach,material},
      brougham:{size:[1.943,1.627,5.12],cabin:[.972,1.602,2.273,-.333],
        axle:1.58,lamp:[.703,.714],draw:brougham,material}
    }
  }
}
