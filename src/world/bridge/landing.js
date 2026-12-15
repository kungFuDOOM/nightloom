import { Vector3 } from 'three'
import { Batch, rng } from '../batch.js'
import { landmarkAir } from './wires.js'
import { watch } from './visibility.js'
import { anchorage } from './landing/anchorage.js'
import { viaduct } from './landing/viaduct.js'
import { tubes, gate } from './landing/tubes.js'
import { walk } from './landing/walk.js'
import { pavilion } from './landing/pavilion.js'
import { plaza } from './landing/plaza.js'

// The same frame places the masonry, the collision surfaces and the lamps.
// Each site measures q inland from its own datum. Positive q is local -Z.
function site(ctx,path,structure,origin) {
  const {frame,wire}=path
  const b=structure.push(0,0,-origin)
  const d=new Batch().push(frame).push(0,0,-origin)
  const point=(x,y,q)=>new Vector3(x,y,-origin-q).applyMatrix4(frame)
  const grade=q=>path.grade(origin+q)
  function solid(x,y,q,w,h,depth,grip=true,slope=0) {
    const p=point(x,y,q)
    ctx.solid(p.x,p.y,p.z,w,h,depth,{yaw:frame.yaw,slope,tag:'bridge',grip})
  }
  function place(x,y,q,w,h,depth,style,grip=true) {
    b.box(x,y,-q,w,h,depth,style)
    solid(x,y,q,w,h,depth,grip)
  }
  function light(x,y,q,radius,color,power) {
    const p=point(x,y,q)
    ctx.light?.(p.x,p.y,p.z,radius,color,power)
  }
  function bulb(x,y,q,radius,color,brightness,phase) {
    wire.bulb([x,y,-origin-q],radius,color,brightness,phase)
  }
  function finish(name,q,range) {
    b.pop()
    const mesh=d.pop().pop().build(ctx,{name})
    const center=point(0,-5,q)
    ctx.tick((t,dt,camera)=>{
      mesh.visible=center.distanceToSquared(camera.position)<range*range
    })
  }
  return {b,d,place,solid,grade,light,bulb,finish}
}

export function landing(ctx,path) {
  if (ctx.crossing!==true) return
  const {frame,anchor,end}=path
  const structure=new Batch().push(frame)
  const piers=site(ctx,path,structure,anchor)
  anchorage(piers,rng(1897))
  viaduct(piers,anchor,end)
  piers.finish('East River · clock face, arch rings and foundry details',90,242)
  const station=site(ctx,path,structure,end)
  tubes(station,path.landing-end,q=>path.exitGrade(end+q))
  walk(station,gate,rng(3108))
  if (path.civic) {
    pavilion(station,rng(712))
    plaza(station,rng(1117))
  }
  station.finish('East River · lanterns and flight mosaics',22,176)
  const approach=structure.pop().build(ctx,{name:'East River · island approach and civic steps',aerial:landmarkAir})
  watch(ctx,approach)
}
