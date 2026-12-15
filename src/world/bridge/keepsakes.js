import { Matrix4, Vector3 } from 'three'
import { Batch, rng } from '../batch.js'
import { enamel, uv } from './keepsakes/enamel.js'
import { bench, gallery, scope } from './keepsakes/lookouts.js'
import { marker, mementos, painters } from './keepsakes/hardware.js'

const sides=[-1,1], quarter=Math.PI/2

// A separate little impression on each plank. Follow the actual pitch of
// the timber, including the shorter bays where the footway starts to rise.
function paint(a,path,s,dir,fork,random) {
  const long=fork?2.33:1.81, wide=fork?1.42:1.028
  const x=dir*path.walkX(s), start=s-long/2,end=s+long/2
  const c=.83+random()*.16
  const style={kind:'paint',color:[c,c*.949,c*.92],glow:.065}
  function plank(t,h,w,r) {
    const p=(v,y,k)=>[x+k*wide*.5*dir,y+.008,-v]
    const v=q=>.5+(q-s)*dir/long
    if (dir<0) { [t,h,w,r]=[w,r,t,h] }
    a.quad(p(t,h,-1),p(t,h,1),p(w,r,1),p(w,r,-1),style,
      uv(fork?'bend':'walk',0,v(t),1,v(w)))
  }
  if (fork) {
    const center=s<path.span*.5?0:path.span
    for (let i=Math.floor((start-center)*4);i<(end-center)*4;i++) {
      const t=center+i*.25
      const u=Math.max(t,start),v=Math.min(t+.235,end)
      if (u<v) plank(u,path.walkHeight(u),v,path.walkHeight(v))
    }
  } else for (const [,y,t,,rise,scale] of path.boardSlots) {
    if (t>end || t+6.25*scale<start) continue
    const h=u=>y+rise*(u-t)/scale
    for (let i=0;i<25;i++) {
      const p=t+i*.25*scale
      const u=Math.max(p,start),v=Math.min(p+.233*scale,end)
      if (u<v) plank(u,h(u),v,h(v))
    }
  }
}

function fork(b,path,center,dir) {
  // The solid amber stripe ends as the boards open out. Short dashes
  // round the nose of the pier on the inside edge of the walking line.
  const p=(d,k,u)=>{
    const s=center-d*dir
    return [k*(path.walkX(s)-1.126+u),path.walkHeight(s)+.012,-s]
  }
  for (const k of sides) for (let i=0;i<12;i++) {
    const d=12.63+i*1.83, e=d+1.085
    b.quad(p(d,k,-.036),p(d,k,.036),p(e,k,.036),p(e,k,-.036),
      {kind:'paint',color:i%3===0?0xbf864d:0xdeb16a})
  }
}

// Chainage increases toward Manhattan, along the promenade's negative Z.
export function keepsakes(ctx,path) {
  if (ctx.crossing !== true) return
  const {frame,span,walkHeight,boardSlots}=path
  const random=rng(7531),jobs=[],b=new Batch(),a=new Batch()
  const axis=Math.atan2(frame.elements[8],frame.elements[10])
  const add=(s,draw)=>jobs.push({s,draw})
  function place(x,s,turn,draw,variant) {
    add(s,()=>{
      const y=walkHeight(s)
      const pose=new Matrix4().makeRotationY(turn).setPosition(x,y,-s)
      b.push(pose)
      a.push(pose)
      const world=pose.clone().premultiply(frame)
      const point=(u,v,w)=>new Vector3(u,v,w).applyMatrix4(world)
      const ground=(u,w)=>walkHeight(s+Math.sin(turn)*u-Math.cos(turn)*w)-y
      function solid(u,v,w,width,height,depth,grip=true,r=0) {
        const p=point(u,v,w)
        ctx.solid(p.x,p.y,p.z,width,height,depth,{yaw:axis+turn,tag:'bridge',r,grip})
      }
      function shade(u,w,width,depth,weight) {
        const p=point(u,ground(u,w),w)
        ctx.contact(p.x,p.y,p.z,width,depth,weight,axis+turn)
      }
      function light(u,v,w,radius,color,power) {
        const p=point(u,v,w)
        ctx.light?.(p.x,p.y,p.z,radius,color,power)
      }
      draw({b,a,ground,solid,shade,light,random},variant)
      a.pop()
      b.pop()
    })
  }

  // The readers and sightseers share these seat and eyepiece heights.
  place(10.68,-5.2,-quarter,bench,0)
  place(-10.68,4.8,quarter,bench,1)
  place(10.68,span+6.15,-quarter,bench,2)
  place(-10.68,span-5.45,quarter,bench,3)
  place(-10.71,-.7,-quarter,scope,0)
  place(10.71,6.2,quarter,scope,1)
  place(-10.71,span+5.85,-quarter,scope,2)
  place(-10.794,-5.16,quarter,gallery,'heron')
  place(10.794,span+.31,-quarter,gallery,'packet')
  place(10.14,span-5.18,-quarter,painters)

  for (const [s,k] of [[-147,1],[106,-1],[382,1],[631,-1]])
    place(k*1.808,s,0,marker,k)
  for (const [s,k,n] of [[-185,-1,0],[-146.6,1,2],[-87,1,0],[111,-1,3],
    [139.3,-1,0],[197,1,4],[240.45,-1,6],[242.57,1,5],[244.6,1,4],
    [295.62,1,3],[359,-1,0],[382.2,1,4],[574,-1,0],[629,-1,2],[688,1,0]]) {
    const slot=boardSlots.find(p=>s>=p[2] && s<p[2]+p[5]*6.25)
    if (!slot) continue
    const pitch=slot[5]*6.25/9
    const bay=Math.floor((s-slot[2])/pitch)
    place(k*2.25,slot[2]+(bay+.5)*pitch,-k*quarter,mementos,n)
  }
  for (const s of [-193,-114,-44,51,128,217,288,369,441,529,617,712])
    add(s,()=>{for (const d of sides) paint(a,path,s,d,false,random)})
  for (const center of [0,span]) for (const d of sides) {
    const s=center-d*23
    add(s,()=>{
      fork(b,path,center,d)
      paint(a,path,s,d,true,random)
    })
  }
  // Keeping each pair of batches in chainage order gives a single
  // contiguous draw for the nearby furniture, and one for all its print.
  b.push(frame)
  a.push(frame)
  const slices=jobs.sort((p,q)=>p.s-q.s).map(({s,draw})=>{
    draw()
    return {s,iron:b.indexCount,ink:a.indexCount}
  })
  const iron=b.pop().build(ctx,{name:'East River · viewing galleries and handrail fittings'})
  const ink=a.pop().build(ctx,{name:'East River · enamel, engraving and paint',map:enamel(ctx.low),shadow:false})
  showNearby(ctx,frame,slices,iron,ink)
}

// Keep the tick separate from the build so its closure retains no batches.
function showNearby(ctx,frame,slices,iron,ink) {
  const eye=new Vector3(),inverse=frame.clone().invert()
  function trim(mesh,key,radius,off) {
    let first=0,last=0
    if (off<radius*radius) {
      const reach=Math.sqrt(radius*radius-off)
      for (const cut of slices) {
        if (cut.s>-eye.z+reach) break
        if (cut.s<-eye.z-reach) first=cut[key]
        last=cut[key]
      }
    }
    mesh.visible=last>first
    if (mesh.visible) mesh.geometry.setDrawRange(first,last-first)
  }
  ctx.tick((time,dt,camera)=>{
    eye.copy(camera.position).applyMatrix4(inverse)
    const off=Math.max(0,Math.abs(eye.x)-12)**2+Math.max(0,Math.abs(eye.y-12)-9)**2
    trim(iron,'iron',194,off)
    trim(ink,'ink',98,off)
  })
}
