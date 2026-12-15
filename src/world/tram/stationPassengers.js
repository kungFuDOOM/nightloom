import {cast,palette} from '../sidewalk/wardrobe.js'

// Keep each group in the sidewalk portrait pool. Use the same fade at
// very close range as the people on the ferry deck.
export function stationPassengers(ctx,seats,x,z,yaw) {
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const actors=seats.map((a,i)=>({
    ...a,x:x+c*a.x+s*a.z,z:z+c*a.z-s*a.x,yaw:a.yaw+yaw,
    scale:cast[a.design].height,dyes:palette(a.design,(i+1)%4),
    side:i%2?1:-1,phase:0,seed:(i*3.727+z*.1)%16,stride:1.25,
    aside:0,glance:0,noShadow:true,alpha:1,
    seatHeight:a.role==='sit'?.474:undefined
  }))
  const visitors=ctx.sidewalkGuests??=[]
  visitors.push((time,dt,camera,player,visible)=>{
    const p=camera.position
    if(Math.abs(p.x-x)>143||Math.abs(p.z-z)>143)return
    for(const a of actors) {
      const gap=Math.hypot(a.x-player.x,a.z-player.z,a.y-player.y)
      a.alpha=Math.min(1,Math.max(0,(gap-.21)*2.6))
      visible.push(a)
    }
  })
}
