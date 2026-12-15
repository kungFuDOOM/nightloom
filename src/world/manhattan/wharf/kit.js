// Heights throughout the waterfront are relative to the top of the quay.
// Set out the drawing and the physical model from the same local axes.
export class Site {
  constructor(block,x,y,z,bearing=0){
    this.block=block
    this.x=x
    this.y=y
    this.z=z
    this.bearing=bearing
    this.s=Math.sin(bearing)
    this.c=Math.cos(bearing)
  }
  at(x,y,z,angle=0){
    return new Site(this.block,this.x+x*this.c+z*this.s,this.y+y,this.z-x*this.s+z*this.c,this.bearing+angle)
  }
  draw(range,paint,layer){
    this.block.draw(range,b=>{
      b.push(this.x,this.y,this.z,this.bearing)
      paint(b)
      b.pop()
    },layer??(range===Infinity?'quay':'solid'))
  }
  solid(x,y,z,w,h,d,options={}){
    this.block.solid(this.x+x*this.c+z*this.s,this.y+y,this.z-x*this.s+z*this.c,w,h,d,
      {tag:'pier',...options,yaw:this.bearing+(options.yaw||0)})
  }
  prop(x,y,z,w,h,d,options){
    this.solid(x,y,z,w,h,d,{tag:'prop',grip:false,roof:false,...options})
  }
  light(x,y,z,r,color,power){
    this.block.light(this.x+x*this.c+z*this.s,this.y+y,this.z-x*this.s+z*this.c,r,color,power)
  }
}

export const coat=(color,kind='paint',ao=1)=>({color,kind,ao})
export const lamp=(color=0xffce93,glow=-1.65)=>({color,kind:'light',glow})
export const black=coat(0x242237,'iron')
export const ink=coat(0x35374c,'iron')
export const iron=coat(0x49536a,'iron')
export const steel=coat(0x778697,'zinc')
export const edge=coat(0xb4aa98,'zinc')
export const brass=coat(0xe5af64,'zinc')
export const pine=coat(0x346066,'iron')
export const copper=coat(0x65988c,'iron')
export const canvas=coat(0xe6ceb0,'cloth')
export const paper=coat(0xf7dcbe,'paper')
export const stone=coat(0xa99790,'stone')
export const granite=coat(0x776974,'stone')
export const planks=coat(0xb37758,'wood')
export const waterline=coat(0x443751,'stone',.76)
export const tar=coat(0x625362,'tar')
export const wine=coat(0x80364a)
export const ruby=coat(0xe35742)
export const sunlight=lamp(0xffd49a,1.43)
export const cabin=lamp(0xffab68,-1.37)
export const lens=lamp(0xff4531,2.3)
export const navy=coat(0x345273,'glass')
export const shade=coat(0x313046,'tar',.77)

export function flat(b,x,y,z,w,d,m,uv){
  const a=w/2,e=d/2
  b.quad([x-a,y,z+e],[x+a,y,z+e],[x+a,y,z-e],[x-a,y,z-e],m,uv)
}
export function pane(b,x,y,z,w,h,m,uv){
  const a=w/2,e=h/2
  b.quad([x-a,y-e,z],[x+a,y-e,z],[x+a,y+e,z],[x-a,y+e,z],m,uv)
}
// Place a strip on the paving between two points in plan.
export function stripe(b,x0,z0,x1,z1,y,w,m){
  const n=w*.5/Math.hypot(x1-x0,z1-z0), dx=(z0-z1)*n, dz=(x1-x0)*n
  b.quad([x0+dx,y,z0+dz],[x1+dx,y,z1+dz],[x1-dx,y,z1-dz],[x0-dx,y,z0-dz],m)
}
// Flat strokes pick up a sharp rim of light on the second face.
// Useful for cables and distant braces. Width is perpendicular to ray.
export function stroke(b,a,c,w,m){
  const x=c[0]-a[0], y=c[1]-a[1], z=c[2]-a[2]
  const f=Math.hypot(x,z), len=Math.hypot(f,y)
  if(!len)return
  const u=(f?z/f:1)*w*.5,v=(f?-x/f:0)*w*.5
  const h=f/len*w*.5,p=-v*y/len,q=u*y/len
  function cut(dx,dy,dz){
    b.quad([a[0]-dx,a[1]-dy,a[2]-dz],[a[0]+dx,a[1]+dy,a[2]+dz],
      [c[0]+dx,c[1]+dy,c[2]+dz],[c[0]-dx,c[1]-dy,c[2]-dz],m)
  }
  cut(u,0,v)
  cut(-p,h,-q)
}
export function oval(b,x,y,z,w,d,m,n=10){
  let prev=[x+w*.5,y,z]
  for(let i=1;i<=n;i++){
    const t=i*Math.PI*2/n, p=[x+Math.cos(t)*w*.5,y,z+Math.sin(t)*d*.5]
    b.tri(prev,[x,y,z],p,m)
    prev=p
  }
}
// A broken outline in plan. Short straight runs keep hand-painted
// faceting even on the bleached stripes around a smooth cylinder.
export function arc(b,x,y,z,r,w,from,to,m,n=16){
  const point=(a,s)=>[x+s*Math.cos(a),y,z+s*Math.sin(a)]
  for(let i=0;i<n;i++){
    const a=from+(to-from)*i/n,d=from+(to-from)*(i+1)/n
    b.quad(point(a,r),point(d,r),point(d,r+w),point(a,r+w),m)
  }
}
