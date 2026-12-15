import { rng } from '../../batch.js'
import { uv } from './atlas.js'

export const Y=-19.06, pi=Math.PI, turn=pi*.5, tau=2*pi
export const ink=0x323143, lead=0x384358, gold=0xd59254, shell=0xffda9f
export const stone=color=>({color,kind:'stone'})
export const metal=color=>({color,kind:'iron'})
export const lamp={color:0xffc575,kind:'light',glow:-2.12}
export const glow={color:0xf9c681,kind:'glass',glow:-1.33}

export function point(x,z,a,u,v=0) {
  return [x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v]
}

// Detail ranges are spatially clipped, so keep assemblies next to their own site.
export function place(p,range,x,z,a,draw,layer='solid') {
  p.draw(range,b=>{
    b.push(x,Y,z,a)
    draw(b)
    b.pop()
  },layer)
}
export function plate(p,range,x,z,a,draw) {
  place(p,range,x,z,a,draw,'gardens')
}

export function prop(p,x,z,w,h,d,yaw=0,base=0) {
  p.solid(x,Y+base+h*.5,z,w,h,d,{yaw,tag:'prop',grip:false,roof:false})
}
export function trunk(p,x,z,r,h,base=0,grip=false) {
  p.solid(x,Y+base+h*.5,z,r*2,h,r*2,{r,tag:'prop',grip,roof:grip})
}
export function guest(p,x,z,yaw,role='wait',options={}) {
  p.parkLife.push({x:p.x+x,z:p.z+z,y:Y+.03,yaw,role,...options})
}
export function pair(p,x,z,yaw=0) {
  const u=Math.sin(yaw)*.79, v=Math.cos(yaw)*.79
  guest(p,x-u,z-v,yaw,'talk')
  guest(p,x+u,z+v,yaw+pi,'talk')
}
export function walk(p,loop,count=3,role='stroll') {
  p.parkLife.push({loop:loop.map(([x,z])=>[x+p.x,z+p.z]),y:Y+.032,count,role})
}

export function flat(b,x,y,z,w,d,color,tag) {
  const l=x-w/2, r=x+w/2, a=z+d/2, e=z-d/2
  b.quad([l,y,a],[r,y,a],[r,y,e],[l,y,e],color,uv[tag])
}
export function panel(b,x,y,z,w,h,color,tag) {
  const l=x-w/2, r=x+w/2, a=y-h/2, e=y+h/2
  b.quad([l,a,z],[r,a,z],[r,e,z],[l,e,z],color,uv[tag])
}
export function strip(b,x,z,u,v,y,w,color) {
  const f=.5*w/Math.hypot(u-x,v-z)
  const m=(z-v)*f,n=(u-x)*f
  b.quad([x+m,y,z+n],[u+m,y,v+n],[u-m,y,v-n],[x-m,y,z-n],color)
}
export function arc(b,x,y,z,r,w,color,n=36,start=0,end=tau) {
  const at=(a,k)=>[x+k*Math.sin(a),y,z+k*Math.cos(a)]
  for(let i=0;i<n;i++){
    const t=start+(end-start)*i/n,e=start+(end-start)*(i+1)/n
    b.quad(at(t,r-w),at(t,r),at(e,r),at(e,r-w),color)
  }
}
export function disc(b,x,y,z,r,color,n=16) {
  for(let i=0;i<n;i++){
    const t=tau*i/n,e=tau*(i+1)/n
    b.tri([x,y,z],[x+r*Math.sin(t),y,z+r*Math.cos(t)],[x+r*Math.sin(e),y,z+r*Math.cos(e)],color)
  }
}
export function tile(b,x,z,w,d,y,size,tint,tag) {
  const nx=Math.ceil(w/size),nz=Math.ceil(d/size)
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
    flat(b,x+((i+.5)/nx-.5)*w,y,z+((j+.5)/nz-.5)*d,w/nx,d/nz,tint,tag)
}
export function pave(p,color,extra=0) {
  p.paving=color
  if(extra){
    // The closed cross street under the stair is part of this square.
    place(p,Infinity,47,-extra/2,0,b=>b.box(0,-.11,0,94,.24,extra,stone(color)))
    p.near=Math.min(p.near,-extra)
  }
  // Accent the edge of the old curbstone; flagstones in the city layer
  // supply the smaller joints on the rest of the block.
  place(p,125,47,36,0,b=>{
    for (const edge of [-1,1]) {
      if(!extra || edge>0) flat(b,0,.024,edge*34.7,91.8,.32,stone(0x886f67))
      flat(b,edge*45.75,.024,-extra/2,.32,69.15+extra,stone(0x886f67))
    }
    if(extra)flat(b,0,.026,-36-extra*.5,94,extra,stone(color))
  })
}
export function path(p,x,z,w,d,a=0,color=0xcda890) {
  plate(p,150,x,z,a,b=>tile(b,0,0,w,d,.044,8.5,stone(color),'flags'))
  place(p,150,x,z,a,b=>{
    for (const side of [-1,1]) {
      flat(b,0,.053,side*(d*.5-.21),w,.27,stone(0x775558))
      flat(b,0,.054,side*(d*.5-.45),w,.068,metal(0xba8552))
    }
  })
}

export function lawn(p,x,z,w,d,a=0,color=0x849052) {
  place(p,Infinity,x,z,a,b=>flat(b,0,.036,0,w,d,{color,kind:'leaf'}))
  plate(p,150,x,z,a,b=>tile(b,0,0,w,d,.059,9.8,{color,kind:'leaf',ao:1.08},'meadow'))
  place(p,70,x,z,a,b=>{
    const r=rng(p.seed+~~(x*3457+z*970))
    for(let j=0;j<Math.round((w+d)*.64);j++) {
      const edge=j%2===0?-1:1, t=r()-.5, h=.1+r()*.36
      const turf={kind:'leaf',color,ao:.69+r()*.34}
      if(j%4<2)b.tri([w*t-.42,.07,edge*(d*.5-.12)],[w*t,.038,edge*(d*.5+h)],[w*t+.16,.058,edge*(d*.5-.09)],turf)
      else b.tri([edge*(w*.5-.23),.069,d*t-.42],[edge*(w*.5+h),.04,d*t],[edge*(w*.5-.25),.08,d*t+.21],turf)
    }
    for(let i=0;i<w*d*.047;i++) {
      const u=(r()-.5)*w,v=(r()-.5)*d,h=.08+r()*.15
      b.tri([u-.064,.051,v],[u+.035,.054,v+.053],[u+.07,h,v-.046],
        {color:r()>.67?0xa3a960:0x6a784c,kind:'leaf'})
    }
  })
}

export function flowers(p,x,z,w,d=1.24,a=0,tint=0x829456) {
  prop(p,x,z,w,.32,d,a)
  place(p,155,x,z,a,b=>{
    b.box(0,.14,0,w,.31,d,stone(0x997460))
    b.box(0,.286,0,w+.055,.084,d+.055,stone(0xd4ad88))
    flat(b,0,.335,0,w-.22,d-.22,0x4a3c41)
  })
  plate(p,125,x,z,a,b=>{
    const r=rng(p.seed+~~(1871*x+z*71))
    for(let i=0;i<Math.ceil(w*1.32);i++)for(let j=0;j<2;j++) {
      const t=i/Math.ceil(w*1.32)
      const h=.42+r()*.54
      b.push((t-.5)*(w-.95)+.14,.31,d*((j-.5)*.41+.18*r()-.09),r()-.5)
      const bloom=(i+j)%4===0
      b.quad([-.6,0,0],[.6,0,0],[.75,h,.26],[-.75,h,.26],
        {kind:'leaf',color:bloom?0xf0ce87:tint,glow:.067},uv[bloom?'flowers':'fern'])
      b.pop()
    }
  })
}
