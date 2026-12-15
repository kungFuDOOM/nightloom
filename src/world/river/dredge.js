import { Batch, rng } from '../batch.js'
import { workFloat } from './dredge/float.js'
import { cableLayer } from './dredge/cable.js'
import { pileRig } from './dredge/pile.js'
import { machinery } from './dredge/machinery.js'

// Mooring spuds lock each float to the bed. Heights are above the working deck,
// local X along the keel, local Z towards the Brooklyn shore.
const sites = [
  { x:-51, z:-330.6, y:-19.74, yaw:.105, l:27, w:9, bow:1, build:cableLayer },
  { x:35, z:-402, y:-19.4, yaw:-.14, l:28.5, w:10, bow:-1, build:pileRig }
]

export function dredge(ctx) {
  if (!ctx.crossing) return
  const b = new Batch(), n = new Batch(), {live,move,finish} = machinery()
  for (const site of sites) {
    const {x,y,z,yaw,bow,build} = site
    const c = Math.cos(yaw), s = Math.sin(yaw)
    const at = (u,h,v) => [x+c*u+s*v, y+h, z-s*u+c*v]
    function solid(u,h,v,dx,dy,dz,grip=false,r=0,tag='barge') {
      ctx.solid(...at(u,h,v),dx,dy,dz,{yaw,grip,r,tag,camera:tag!=='rail'})
    }
    function light(u,h,v,r,tint) {
      ctx.light(...at(u,h,v),r,tint,.86)
    }
    function foot(u,h,v,rx,rz,a=.53) {
      ctx.contact(...at(u,h,v),rx,rz,a,yaw)
    }
    for (const layer of [b,n,live]) layer.push(x,y,z,yaw)
    const rig = { ...site, solid, foot, light, b, n, move, rand:rng(608+bow) }
    workFloat(rig)
    build(rig)
    for (const layer of [b,n,live]) layer.pop()
  }
  b.build(ctx,{name:'Spud barges · cranes'})
  const close = n.build(ctx,{name:'Spud barges · deck fittings'})
  close.userData.noReflect=true
  finish(ctx,sites)
  ctx.tick((t,dt,camera) => {
    const {x,y,z} = camera.position
    close.visible = sites.some(p => (x-p.x)**2+(z-p.z)**2+(y-6)**2 < 200**2)
  })
}
