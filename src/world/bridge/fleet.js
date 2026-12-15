import { Batch, rng } from '../batch.js'
import { motor } from '../street/motors.js'
import { landmarkAir } from './wires.js'

// A single trajectory drives all distance levels, moving contact patches,
// rideable hoods and cabin roofs. Traffic turns over inside each portal.
const profiles={
  sedan:[1.88,1.46,4.6,.946,1.53,2.19,-.283],
  taxi:[1.88,1.52,4.6,.934,1.55,2.12,-.263],
  wagon:[1.88,1.64,4.6,.981,1.52,2.63,-.595],
  van:[2.12,2.27,5.5,1.046,1.805,4.18,-.376]
}
const paints=[0x35405c,0xa39e97,0x522d42,0x314552,0xe8dec7,0x622442,0x6787a2,0xb85139]
const diagonal=Math.SQRT1_2

function box(i,w,h,d,vx,vz) {
  return {id:250000+i,x:0,y:0,z:0,w,h,d,vx,vz,yaw:Math.atan2(vx,vz),
    tag:'car',roof:true,camera:true,player:true,grip:false,slope:0,portal:0}
}

export function bridgeTraffic(ctx,path,start,west) {
  const {frame,span,grade,end,landing,exitGrade}=path
  const random=rng(111), fleet=[], poses=[], bodies=[], cabins=[]
  const loop=landing-west, startHeight=grade(start), westHeight=grade(west)
  const westSlope=(startHeight-westHeight)/(start-west)
  const westWall=start-32.98, eastWall=landing-3.65
  const road=s=>s<start ? westHeight+westSlope*(s-west) : s>end ? exitGrade(s) : grade(s)
  // The deck's direction on the map and the first tower's foot: the
  // city's own diagonal, or wherever a map has put the crossing.
  const home=!frame.moved, c=Math.cos(frame.yaw), n=Math.sin(frame.yaw)
  const ox=frame.elements[12], oz=frame.elements[14]
  const b=new Batch().push(frame)
  for (const lane of [-12.71,-6.33,6.33,12.71]) {
    const dir=Math.sign(lane), dx=home ? diagonal*dir : -n*dir, dz=home ? -dx : -c*dir
    const speed=Math.abs(lane)<9?13.1:9.7
    for (let s=-460;s<landing-10;s+=10*(1+Math.round(8*random()**2))) {
      const r=random(), id=fleet.length
      const type=r<.12?'van':r<.24?'taxi':r<.46?'wagon':'sedan'
      const paint=type==='taxi' ? 0xffb22b : paints[Math.floor(random()*paints.length)]
      const [w,h,length,hood,width,cabin]=profiles[type]
      fleet.push({id,type,paint,lane,s,speed})
      poses.push({x:0,y:0,z:0,dx,dz,rise:0,travel:0,brake:0,turn:0,portal:0})
      bodies.push(box(id*2,w,hood,length,speed*dx,speed*dz))
      cabins.push(box(id*2+1,width,h-hood,cabin,speed*dx,speed*dz))
      b.push(lane,0,-s,dir===1?Math.PI:0)
      motor(b,type,paint,3)
      b.pop()
    }
  }
  let last=-Infinity
  function update(t) {
    if (t===last) return
    last=t
    for (let i=0;i<fleet.length;i++) {
      const f=fleet[i], p=poses[i], dir=Math.sign(f.lane)
      p.travel=t*f.speed
      let s=f.s+p.travel*dir
      s-=loop*Math.floor((s-west)/loop)
      if (home) {
        p.x=-70+(f.lane+s)*diagonal
        p.z=-182+(f.lane-s)*diagonal
      } else {
        p.x=ox+c*f.lane-n*s
        p.z=oz-n*f.lane-c*s
      }
      p.y=road(s)
      p.rise=dir*(road(s+.5)-road(s-.5))
      // The centre refuge runs between the two lanes of each tunnel.
      // A roof rider can step off the vehicle before the closing wall.
      const left=dir>0 ? eastWall-s : s-westWall
      p.portal=left>10 && left<17 ? (Math.abs(f.lane)>9 ? 1 : -1) : 0
    }
  }
  // Street traffic owns the near models so that paint, wheel motion and
  // windows match the cars in both districts. Keep the same slot indices.
  ctx.roadFleet=fleet
  const visible=new Array(fleet.length)
  ctx.roadPoses=(t,view)=>{
    update(t)
    const eye=view?.position??view
    for (let i=0;i<poses.length;i++) {
      const p=poses[i]
      visible[i]=eye && (eye.x-p.x)**2+(eye.z-p.z)**2>320*320 ? null : p
    }
    return visible
  }
  const near=[]
  ctx.bridgeCars=(t,eye)=>{
    update(t)
    near.length=0
    for (let i=0;i<poses.length;i++) {
      const p=poses[i]
      if (eye && (eye.x-p.x)**2+(eye.z-p.z)**2>108*108) continue
      const base=bodies[i], cabin=cabins[i]
      const offset=profiles[fleet[i].type][6]
      base.x=p.x
      base.z=p.z
      base.y=p.y+base.h*.5
      cabin.x=p.x+p.dx*offset
      cabin.z=p.z+p.dz*offset
      cabin.y=p.y+p.rise*offset+base.h+cabin.h*.5
      base.slope=cabin.slope=p.rise
      base.portal=cabin.portal=p.portal
      near.push(base,cabin)
    }
    return near
  }

  // At skyline distances a few silhouettes and lights replace the cabins.
  const cutoff={value:0}
  const delta=landing-end, slope=-.000082*(end-span/2)
  const bend=(grade(end)+delta*slope-exitGrade(landing))/(delta*delta)
  const f=v=>v.toFixed(6)
  const along=home ? '.70710678,-.70710678' : f(-n)+','+f(-c)
  const across=home ? 'vec2(.70710678)' : 'vec2('+f(c)+','+f(-n)+')'
  const foot=home ? ['70.,182.','-70.,-182.'] : [f(-ox)+','+f(-oz),f(ox)+','+f(oz)]
  b.pop().build(ctx,{
    name:'East River · distant traffic',dynamic:true,aerial:landmarkAir,
    uniforms:{bridgeRange:cutoff},bendDecl:'uniform float bridgeRange;',
    bend:`
      vec2 direction=vec2(${along});
      vec2 local=wp.xz+vec2(${foot[0]});
      float lane=dot(local,${across});
      float center=sign(lane)*(abs(lane)<9.?6.33:12.71);
      float t=dot(local,direction);
      float turn=floor(.1*t+.5)*10.;
      float s=${west.toFixed(1)}+mod(turn+time*sign(lane)*(abs(lane)<9.?13.1:9.7)-(${west.toFixed(1)}),${loop.toFixed(1)});
      float d=s-${span/2}, exitDistance=s-${end};
      float y=13.-.000041*d*d;
      if(s<${start.toFixed(1)}) y=${westHeight}+${westSlope}*(s-(${west.toFixed(1)}));
      if(s>${end}) y=${grade(end)}+exitDistance*(${slope}-${bend}*exitDistance);
      vec2 co=vec2(${foot[1]})+${across}*center+direction*s;
      vec3 pivot=vec3(co.x,y+1.,co.y);
      if(distance(cameraPosition,pivot)<bridgeRange) wp=pivot;
      else {wp.xz+=direction*(s-turn);wp.y+=y;}
    `
  })
  ctx.tick(()=>{cutoff.value=ctx.roadVehicles?310:0})
}
