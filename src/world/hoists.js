import {Batch} from './batch.js'
import {aerial} from './hoists/aerial.js'
import {crane} from './hoists/crane.js'

export function hoists(ctx) {
  const lights=new Batch()
  aerial(ctx,lights)
  crane(ctx,lights,0,-83,-62,-99,18,36)
  crane(ctx,lights,1,114,65,-81,22,32)
  crane(ctx,lights,2,169,190,-99,19,46)
  lights.build(ctx,{name:'Obstruction lamps',shadow:false,bend:`
    float pulse = cos(2.96*time + floor((wp.x+31.)*.017)*2.1);
    pigment *= .28 + .72 * smoothstep(.46,.95,pulse);
  `})
}
