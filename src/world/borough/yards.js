import {rng} from '../batch.js'
import {crossing,lanes,sites} from './yards/lanes.js'
import {far,grade,middle,near,pick} from './yards/ink.js'
import {notices} from './yards/notices.js'
import {rig,span} from './yards/lines.js'
import {drain,meter,drift,footprints} from './yards/pavement.js'
import {books,planting,screen,radio} from './yards/studios.js'
import {truck,skip,cableDrums} from './yards/works.js'

// Each district keeps a different assortment behind the same street fronts.
const trades={
  press:[books,books,radio,planting,screen,skip],
  college:[screen,screen,books,radio,planting,truck],
  mint:[truck,skip,truck,planting,books,skip],
  garden:[planting,planting,planting,radio,screen,truck],
  slip:[cableDrums,truck,cableDrums,skip,radio,screen]
}
const chance={slip:.78,press:.53,garden:.36,college:.59,mint:.38}

function load(p,site,random) {
  let options=trades[p.district]
  if (site.type==='mill' && random()<.41) options=[skip,screen,truck]
  if (site.type==='home' && random()<.56) options=[books,planting,radio]
  const {draw,w,h,d}=pick(random,options)
  const {x,z,yaw}=site
  // Keep clear of grilles and the stone sills. The largest piece reaches
  // less than a metre from the wall, leaving at least three metres to walk.
  site.x=x+.64*Math.sin(yaw)
  site.z=z+.64*Math.cos(yaw)
  p.solid(site.x,grade+h/2,site.z,w,h,d,{yaw,tag:'yard',grip:false,roof:false})
  site.draw=draw
}

export function yards(p) {
  if (!trades[p.district]) return
  const spans=lanes(p)
  if (!spans.length) return notices(p)
  const random=rng(p.seed^0xa81e3d), district=p.district
  const available=sites(spans,random)
  const parts=[]
  const spot=available.find(s=>s.gap>=3.99)
  if (spot) {
    load(p,spot,random)
    parts.push(spot)
  }
  function take(draw,test) {
    const site=available.find(s=>test(s) &&
      parts.every(t=>(s.x-t.x)**2+(s.z-t.z)**2>5.3**2))
    if (site) {
      site.draw=draw
      parts.push(site)
    }
  }
  if (random()<.84) take(meter,s=>s.pier)
  if (random()<.77) take(drain,()=>true)
  const limit=3+Math.floor(random()*3)
  for (let i=parts.length;i<limit;i++) take(drift,()=>true)
  if (random()<chance[district]) {
    const wire=crossing(spans,random)
    if (wire) {
      rig(p,wire)
      wire.draw=span
      parts.push(wire)
    }
  }
  notices(p,parts.find(part=>part.draw===meter))
  if (!parts.length) return
  for (const part of parts) part.paving=p.paving
  for (const pass of [far,middle,near]) {
    p.draw(pass,b=>{
      for (const item of parts) {
        b.push(item.x,grade,item.z,item.yaw)
        item.draw(b,pass,item,district)
        if (pass===near && item===spot) footprints(b,item,district)
        b.pop()
      }
    })
  }
}
