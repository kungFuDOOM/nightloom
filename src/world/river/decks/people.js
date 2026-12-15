import { cast, palette } from '../../sidewalk/wardrobe.js'
import * as city from '../lines.js'
import { seats } from './rig.js'
import { patch } from './paint.js'

// Keep the companionways clear. The wake is as popular a view as the bow.
function occupied(index,chair,offset,design) {
  const [x,y,z,yaw]=seats[index][chair]
  return [x+Math.cos(yaw)*offset,y,z-Math.sin(yaw)*offset,yaw,design,'sit']
}
const company = [
  [occupied(0,0,-.57,20),occupied(0,0,.51,0),occupied(0,1,-.42,7),
    [-18.5,5.462,-1.65,.04,18,'talk'],[-18.37,5.462,-.41,-2.83,13,'talk'],
    [-12.14,5.462,-4.04,3.01,6],[-6.33,8.6,3.62,.24,5],
    [7.68,8.6,-3.56,2.87,3],[-18.65,2.317,.54,-1.97,10]],
  [occupied(1,0,.53,14),occupied(1,1,.43,2),occupied(1,1,-.55,17),
    [-12.42,6.014,-1.86,-1.92,12],[2.13,6.014,4.15,-.32,8],
    [2.97,6.014,-4.08,-2.04,11,'talk'],[1.85,6.014,-4.09,1.96,1,'talk'],
    [-16.82,2.54,-1.71,-1.76,4]],
  [[-11.59,2.15,2.61,1.95,9],[5.68,5.31,-4,2.84,23]],
  [[-11.99,2.16,-2.08,.94,11]]
]

// Passengers ride the vessel with no ground decal from the sidewalk pool.
// These small, broken marks sit between the shoes and the deck paint.
export function contacts(b,index) {
  for (const [x,y,z,yaw,,role] of company[index]) {
    const sitting=role==='sit', apron=index===0&&y<8
    const h=sitting ? .037:y<3&&index>=2 ? .006 : .021
    const foot=sitting ? .467 : .067
    b.push(x,y+h,z,yaw)
    patch(b,0,0,foot,.382,.256,apron?0x855049:0x4a4f6a)
    patch(b,-.014,.006,foot+.02,.269,.192,apron?0x543846:0x35374e)
    b.pop()
  }
}

// Reuse the walkers' animation and LOD pools. Offset each cast's colours
// and breathing phase so passing sailings have their own passengers.
export function passengers(ctx,lines=city) {
  const {sailings} = lines
  if (lines.turned) return aboard(ctx,lines)
  const traffic = sailings(0)
  const cabins = traffic.map(({id,index,vx,z,scale})=>{
    if (!company[index]) return []
    const sign = Math.sign(vx)
    return company[index].map(([u,y,v,yaw,design,role='wait'],i)=>({
      design,role,dx:u*sign*scale,x:0,y:y*scale-22.2,z:z+v*sign*scale,
      yaw:yaw+(vx<0?Math.PI:0),scale:cast[design].height,
      side:(i+id)%2?1:-1, phase:0, seed:(i*3.729+id*4.1)%16, stride:1.25,
      dyes:palette(design,(i+id)%4), aside:0,glance:0,noShadow:true,alpha:1,
      seatHeight:role==='sit' ? .466:undefined
    }))
  })
  const visitors=ctx.sidewalkGuests??=[]
  visitors.push((t,dt,camera,player,visible)=>{
    const p=camera.position
    if (p.z< -790 || p.z>15 || p.y>130) return
    for(const ship of sailings(t,traffic)){
      if (Math.abs(ship.x-p.x)>152 || Math.abs(ship.z-p.z)>136) continue
      for(const a of cabins[ship.id]){
        a.x=ship.x+a.dx
        const gap=Math.hypot(a.x-player.x,a.z-player.z,a.y-player.y)
        a.alpha=Math.min(1,Math.max(0,(gap-.21)*2.6))
        visible.push(a)
      }
    }
  })
}

// On a map's own lanes (lines.js lanes) the cast turns with the ship.
function aboard(ctx,{sailings}) {
  const traffic = sailings(0)
  const cabins = traffic.map(({id,hull,scale})=>(company[hull] ?? []).map(([u,y,v,yaw,design,role='wait'],i)=>({
    design,role,u:u*scale,v:v*scale,turn:yaw,x:0,y:y*scale-22.2,z:0,
    yaw,scale:cast[design].height,
    side:(i+id)%2?1:-1, phase:0, seed:(i*3.729+id*4.1)%16, stride:1.25,
    dyes:palette(design,(i+id)%4), aside:0,glance:0,noShadow:true,alpha:1,
    seatHeight:role==='sit' ? .466:undefined
  })))
  const visitors=ctx.sidewalkGuests??=[]
  visitors.push((t,dt,camera,player,visible)=>{
    const p=camera.position
    if (p.y>130) return
    for(const ship of sailings(t,traffic)){
      if (Math.abs(ship.x-p.x)>152 || Math.abs(ship.z-p.z)>152) continue
      const c=Math.cos(ship.yaw), n=Math.sin(ship.yaw)
      for(const a of cabins[ship.id]){
        a.x=ship.x+c*a.u+n*a.v
        a.z=ship.z-n*a.u+c*a.v
        a.yaw=ship.yaw+a.turn
        const gap=Math.hypot(a.x-player.x,a.z-player.z,a.y-player.y)
        a.alpha=Math.min(1,Math.max(0,(gap-.21)*2.6))
        visible.push(a)
      }
    }
  })
}
