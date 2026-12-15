import {lots,passages} from './plan.js'
import {highRoofs} from './beacons.js'
import {solids as summit} from './summit.js'
import {solids as apex} from './apex.js'
import {solids as coronet} from './coronet.js'

export function foundations(ctx,sites=lots()) {
  const coping = {tag:'parapet',grip:false}
  for (const {x,z,w,d,base,top} of sites) {
    ctx.solid(x,(base+top)*.5,z,w,top-base,d)
    for(const side of [-1,1]) {
      ctx.solid(x+side*(w*.5-.14),top+.2,z,.28,.4,d,coping)
      ctx.solid(x,top+.2,z+side*(d*.5-.14),w,.4,.28,coping)
    }
  }
  for (const {x,z,w,d,base,top} of passages) {
    ctx.solid(x,(base+top)*.5,z,w,top-base,d)
    for(const side of [-1,1]) {
      if (d>w) ctx.solid(x+side*(w*.5-.1),top+.19,z,.2,.38,d,coping)
      else ctx.solid(x,top+.19,z+side*(d*.5-.1),w,.38,.2,coping)
    }
  }
  highRoofs(sites,null,ctx)
  apex(ctx)
  summit(ctx)
  coronet(ctx)
}
