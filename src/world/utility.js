// The sheet-metal work on the three accessible roofs.
import { Batch } from './batch.js'
import { Decals } from './utility/decals.js'
import { duct, enamel, flue, iron, zinc } from './utility/sheet.js'
import { condenser } from './utility/cooling.js'
import { turbine } from './utility/whirly.js'
import { skylight } from './utility/sky.js'
import { cowl, plenum } from './utility/plenum.js'

export function utility(ctx) {
  const labels = new Decals()
  const a = new Batch(), b = new Batch(), d = new Batch()
  condenser(ctx,labels,a,-10.755,0,12.975,1.77,1.27,2.65,enamel(0x737981),57)
  duct(ctx,labels,a,-9.87,0,11.928,3.925,.247,.786,zinc(0x88919a))
  duct(ctx,labels,a,-9.87,0,13.02,3.19,.213,.685,zinc(0x697988))
  flue(ctx,labels,a,-8.33,0,14.21,.132,.89,iron(0x694d54))
  turbine(ctx,labels,a,3.8,0,14.9,1.045,zinc(0x737380),15,1.37)
  skylight(ctx,labels,a,6.395,0,17.576,4.12,1.67,.846,5,true)
  a.build(ctx,{name:'Sheet metal • studio'})

  condenser(ctx,labels,b,-12.805,0,-14.9,1.81,1.55,3.4,enamel(0x56716f),-79)
  duct(ctx,labels,b,-11.9,0,-16.02,3.19,.31,1.04,zinc(0x818b92))
  plenum(ctx,labels,b,-11.9,-14.815)
  flue(ctx,labels,b,-8.56,0,-20.25,.182,1.1,zinc(0x858a8b))
  flue(ctx,labels,b,6.15,0,-13.28,.164,.72,zinc(0x658393))
  skylight(ctx,labels,b,8.45,0,-11.38,4.23,1.98,1.01,4,false)
  turbine(ctx,labels,b,10.23,0,-25.72,.894,enamel(0x8a635c),12,1.071)
  flue(ctx,labels,b,11.18,0,-25.25,.123,.469,iron(0x684a55))
  flue(ctx,labels,b,11.97,0,-25.25,.105,.369,zinc(0x738393))
  b.build(ctx,{name:'Sheet metal • overlook'})

  const y = -2.55
  skylight(ctx,labels,d,25.45,y,19.72,3.92,1.93,.78,4,true,Math.PI*.5)
  cowl(ctx,labels,d,27.13,y,18.689)
  condenser(ctx,labels,d,35.25,y,-24.95,1.48,1.06,1.49,enamel(0x807878),0)
  duct(ctx,labels,d,34.51,y,-24.95,2.39,.163,.56,zinc(0x867b82),Math.PI)
  d.build(ctx,{name:'Sheet metal • garden'})
  labels.finish(ctx)
}
