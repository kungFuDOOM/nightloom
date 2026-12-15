import { walk } from './curbs.js'
import { uv } from './print.js'

export const pi=Math.PI
export const metal=color=>({kind:'iron',color})
export const enamel=color=>({kind:'paint',color})
export const ink=metal(0x282c43), bronze=metal(0x95715b), gold=metal(0xd5a269)
export const rim=metal(0xb4ac9f), cream=enamel(0xf7dcb1), iron=metal(0x485565)
export const mint=enamel(0x367671), vermilion=enamel(0xc64142), teak={kind:'wood',color:0xb46c45}

// One orthogonal frame for the solids, the passengers, and the streamed
// geometry of a prop. Collision and seating data live outside draw closures.
export function object(p,q) {
  const {x,z,yaw}=q, c=Math.cos(yaw), s=Math.sin(yaw)
  const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
  function draw(range,make,print=false) {
    p.draw(range,b=>{
      b.push(x,walk,z,yaw)
      make(b,q)
      b.pop()
    },print?'fixtures':'solid')
  }
  function solid(u,y,v,w,h,d,opts={}) {
    const [a,b]=at(u,v)
    p.solid(a,walk+y,b,w,h,d,{grip:false,tag:'fixture',...opts,yaw:yaw+(opts.yaw??0)})
  }
  function seat(u,v,angle=0,cafe=false) {
    const [a,b]=at(u,v)
    const list=cafe?p.cafe:p.benches
    list?.push([p.x+a,walk,p.z+b,yaw+angle,.461])
  }
  function lamp(u,y,v,r,color,weight) {
    const [a,b]=at(u,v)
    p.light(a,walk+y,b,r,color,weight)
  }
  function shade(u,v,w,d,power=.53) {
    const [a,b]=at(u,v)
    p.contact?.(a,walk,b,w,d,power,yaw)
  }
  return {draw,solid,seat,lamp,shade}
}

export function cap(b,y0,r0,y1,r1,style,n=7,x=0,z=0) {
  b.rod([x,y0,z],[x,y1,z],r0,style,n,r1,false)
}
export function panel(b,x,y,z,w,h,style,key) {
  const l=x-w*.5,r=x+w*.5,f=y-h*.5,t=y+h*.5
  b.quad([l,f,z],[r,f,z],[r,t,z],[l,t,z],style,key==null?undefined:uv(key))
}
export function paving(b,x,y,z,w,d,style,key) {
  const l=x-w*.5,r=x+w*.5,a=z+d*.5,c=z-d*.5
  b.quad([l,y,a],[r,y,a],[r,y,c],[l,y,c],style,key==null?undefined:uv(key))
}
// Thin polygonal disks, horizontal or front-facing. Omit the centre hub
// and fan directly from one edge to keep the cost low.
export function disk(b,x,y,z,rx,ry,style,n=8,ground=false) {
  function at(a) {
    return ground ? [x+rx*Math.cos(a),y,z-ry*Math.sin(a)] :
      [x+rx*Math.cos(a),y+ry*Math.sin(a),z]
  }
  const start=at(0), step=2*pi/n
  let end=at(step)
  for(let i=2;i<n;i++) {
    const v=at(step*i)
    b.tri(start,end,v,style)
    end=v
  }
}
export function foot(b,x,z,rx,rz) {
  disk(b,x,.012,z,rx*1.3,rz*1.3,0x6c5b66,7,true)
  disk(b,x,.018,z,rx,rz,0x473b4d,7,true)
}
export function tubing(b,points,r,col,n=4) {
  for(let i=1;i<points.length;i++)
    b.rod(points[i-1],points[i],r,col,n,r,false)
}
