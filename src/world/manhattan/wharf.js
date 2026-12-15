import { Site,coat,granite } from './wharf/kit.js'
import { piers } from './wharf/layout.js'
import { freight } from './wharf/cargo.js'
import { promenade } from './wharf/promenade.js'
import { caisson,pierLights } from './wharf/quay.js'
import { ferry,packet } from './wharf/stations.js'
import { market,nets,boatyard } from './wharf/market.js'
import { dance,courts } from './wharf/play.js'
import { park,launch } from './wharf/grounds.js'
import { aprons,visitors } from './wharf/aprons.js'

export { wharfMaterial } from './wharf/press.js'
export { quayMaterial } from './wharf/glaze.js'

export function wharf(ctx,make){
  promenade(make)
  for(const [x,w,d,n,trade,light] of piers){
    const pier=new Site(make(x-w/2,-662,w,d),w/2,-19.05,0)
    const surface=trade==='yard'||trade==='freight'?granite:
      trade==='dance'||trade==='launch'?coat(0xa37258,'wood'):coat(0x9e8982,'stone')
    caisson(pier,w,d,surface,n)
    aprons(pier,w,d,n)
    visitors(pier,x,n)
    pierLights(pier,w,d,n,light)
    if(trade==='yard'||trade==='freight')freight(pier,trade==='yard')
    if(trade==='ferry')ferry(pier,w,d)
    if(trade==='packet')packet(pier,w,d)
    if(trade==='market')market(pier,w,d)
    if(trade==='net')nets(pier,w,d)
    if(trade==='boat')boatyard(pier,w,d)
    if(trade==='court')courts(pier,w,d,n)
    if(trade==='dance')dance(pier,w,d)
    if(trade==='launch')launch(pier,w,d,n)
    if(trade==='garden'||trade==='grove'||trade==='winter')park(pier,w,d,n,x)
  }
}
