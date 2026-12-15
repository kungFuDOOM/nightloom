import { rng } from '../../batch.js'
import { uv } from './atlas.js'

export const ground = -19.06
export const pi = Math.PI, tau = 2*pi, turn = pi*.5
export const coal = 0x313342, iron = 0x374557, patina = 0x477574, chalk = 0xf8dcb0, brass = 0xc18b4c
export const steel = color => ({kind:'iron',color})
export const stone = color => ({kind:'stone',color})
export const timber = color => ({kind:'wood',color})
export const warm = {kind:'light',color:0xffbf76,glow:-1.8}
const low = {tag:'park',grip:false,roof:false}

export function site(p, grove) {
  // Stream a small number of contiguous batches. Each callback works in
  // metres measured from the paving and gets the same seed on re-entry.
  const groups = new Map()
  let section=''
  function add(layer, range, draw) {
    const key = layer+range+(range<150?'/'+section:'')
    if (!groups.has(key)) groups.set(key,{layer,range,parts:[]})
    groups.get(key).parts.push(draw)
  }
  return {
    p, grove,
    // Partition busy grounds by aisle or wing for the time-sliced builder.
    zone(name='') { section=name },
    view: (range,fn) => add('solid',range,fn),
    paint: (range,fn) => add('park',range,fn),
    finish() {
      for (const {layer,range,parts} of groups.values()) p.draw(range,b=>{
        b.push(0,ground,0)
        for (const fn of parts) fn(b)
        b.pop()
      },layer)
    },
    court(x,z,w,d,h=.117) {
      p.solid(x,ground+h*.5,z,w,h,d,{tag:'paving',grip:false})
    },
    block(x,y,z,w,h,d,yaw=0) {
      p.solid(x,y+ground,z,w,h,d,{...low,yaw})
    },
    contact(x,z,rx,rz,yaw=0,y=.03,strength=.57) {
      p.contact(x,ground+y,z,rx,rz,strength,yaw)
    },
    disc(x,z,r,h) {
      p.solid(x,ground+h*.5,z,2*r,h,2*r,{...low,r})
    },
    solid(x,y,z,w,h,d,yaw=0) {
      p.solid(x,y+ground,z,w,h,d,{yaw})
    },
    person(x,z,yaw,role='wait',y=.045,extra) {
      p.parkLife.push({x:p.x+x,z:p.z+z,y:ground+y,yaw,role,...extra})
    },
    walk(loop,count=2,role='stroll',y=.045) {
      p.parkLife.push({role,y:ground+y,count,loop:loop.map(([x,z])=>[p.x+x,p.z+z])})
    },
    talk(x,z,yaw=0,y=.045) {
      const u=Math.sin(yaw)*.69, v=Math.cos(yaw)*.69
      this.person(x-u,z-v,yaw,'talk',y)
      this.person(x+u,z+v,yaw+pi,'talk',y)
    }
  }
}

export function flat(b,x,y,z,w,d,color,plate) {
  b.quad([x-w*.5,y,z+d*.5],[x+w*.5,y,z+d*.5],[x+w*.5,y,z-d*.5],[x-w*.5,y,z-d*.5],color,uv[plate])
}
export function wall(b,x,y,z,w,h,color,plate) {
  b.quad([x-w*.5,y-h*.5,z],[x+w*.5,y-h*.5,z],[x+w*.5,y+h*.5,z],[x-w*.5,y+h*.5,z],color,uv[plate])
}
export function stripe(b,x1,z1,x2,z2,y,w,color) {
  const k=w*.5/Math.max(.0001,Math.hypot(x2-x1,z2-z1))
  const u=(z1-z2)*k, v=(x2-x1)*k
  b.quad([x1+u,y,z1+v],[x2+u,y,z2+v],[x2-u,y,z2-v],[x1-u,y,z1-v],color)
}

export function oval(b,x,y,z,rx,rz,color,n=20) {
  for (let j=0;j<n;j++) {
    const a=tau*j/n, t=tau*(j+1)/n
    b.tri([x,y,z],[x+rx*Math.sin(a),y,z+rz*Math.cos(a)],[x+rx*Math.sin(t),y,z+rz*Math.cos(t)],color)
  }
}

export function arc(b,x,y,z,r,w,color,n=36,start=0,end=tau) {
  const at = (a,d)=>[x+d*Math.sin(a),y,z+d*Math.cos(a)]
  for (let j=0;j<n;j++) {
    const a=start+(end-start)*j/n, u=start+(end-start)*(j+1)/n
    b.quad(at(a,r-w),at(a,r),at(u,r),at(u,r-w),color)
  }
}

export function pole(b,x,z,base,h,r,color,sides=6,top=r,cap=true) {
  b.rod([x,base,z],[x,base+h,z],r,color,sides,top,cap)
}

export function tiles(b,x,y,z,w,d,color,name,size=6) {
  const nx=Math.ceil(w/size), nz=Math.ceil(d/size)
  for (let i=0;i<nx;i++) for (let j=0;j<nz;j++) {
    flat(b,x+((i+.5)/nx-.5)*w,y,z+((j+.5)/nz-.5)*d,w/nx,d/nz,color,name)
  }
}

export function pave(s,color,style='slab',size=6.6) {
  s.p.paving = color
  s.paint(125,b=>{
    const {depth} = s.p
    tiles(b,28,.028,depth*.5,56,depth,stone(color),style,size)
  })
}

export function lawn(s,x1,z1,x2,z2,color=0x798852) {
  const x=(x1+x2)*.5, z=(z1+z2)*.5, w=x2-x1, d=z2-z1
  s.view(Infinity,b=>flat(b,x,.077,z,w,d,color))
  s.paint(125,b=>tiles(b,x,.105,z,w,d,{color,kind:'leaf'},'lawn',6.5))
  s.view(125,b=>{
    const r=rng(s.p.seed+Math.round(x*297+z*801))
    for (let i=0;i<(w+d)*.45;i++) {
      const side=i%2===0?-1:1, u=r()-.5, v=.04+r()*.22
      const leaf={kind:'leaf',color,ao:.66+r()*.4}
      if (i%4<2) b.tri([x+u*w-.5,.089,z+side*(d*.5-.25)],[x+u*w,.07,z+side*(d*.5+v)],[x+u*w+.16,.087,z+side*(d*.5-.24)],leaf)
      else b.tri([x+side*(w*.5-.25),.09,z+u*d-.2],[x+side*(w*.5+v),.069,z+u*d],[x+side*(w*.5-.23),.087,z+u*d+.52],leaf)
    }
  })
}

// A clump has an upright core and two lower fans tipping out into the light.
export function clump(b,x,y,z,r,h,color,name,angle=0) {
  const style={kind:'leaf',color,glow:.045}
  for (let i=0;i<3;i++) {
    const a=angle+tau*i/3
    b.push(x,y,z,a)
    const top=h*(i===0?1.08:i===1?.91:.84)
    b.quad([-r*.77,0,0],[r*.77,0,0],[r,top,r*.55],[-r,top,r*.6],style,uv[name])
    b.pop()
  }
}

const leaves=[0xeeae4e,0xd87441,0xad4740,0x8b4758,0xa8a740,0x71844a]
const garden=[0x738143,0x7c924d,0x8d7c49,0xa1934c,0x748e66]
export function understory(s,mode='pit') {
  const formal=mode==='grate', wild=mode==='wild'
  const {grove,p}=s
  s.view(125,b=>{
    for (const [x,z,h,d,hue] of grove) {
      const r=Math.min(1.8,d*.16)
      if (formal) {
        flat(b,x,.071,z,2.2,2.2,0x625758)
        flat(b,x,.094,z,2,2,0x35313b)
      } else {
        if (!wild) oval(b,x,.086,z,r+.52,r+.45,0x797848,10)
        oval(b,x,.125,z,r,r*.95,0x60493d,9)
        oval(b,x,.132,z,r*.63,r*.61,0x47353e,7)
      }
    }
  })
  s.paint(wild?105:70,b=>{
    const rand=rng(p.seed+5373)
    for (const [x,z,h,d,hue] of grove) {
      if (formal) flat(b,x,.117,z,2.14,2.14,steel(0x928171),'grate')
      for (let i=0;i<(formal ? 1 : wild ? 6 : 3);i++) {
        const a=i*2.4+rand(), radius=(.36+rand()*.54)*(formal?.72:wild?1.55:1.12)
        const h=(.23+.39*rand())*(formal?.54:wild?1.52:1)
        clump(b,x+radius*Math.sin(a),.105,z+radius*Math.cos(a),.4+h*.48,h,garden[(i+hue)%5],['sedge','wild','nettle','reed'][i%4],a)
      }
    }
  })
  s.view(70,b=>{
    const r=rng(p.seed+85)
    for (const [x,z,h,d,hue] of grove) {
      const n=Math.floor((wild?28:18)+r()*11)
      for(let i=0;i<n;i++) {
        const a=r()*tau
        const spread=(i%3===2?3.4:1.7)
        const u=x+Math.cos(a)*r()*spread, v=z+Math.sin(a)*r()*spread*.8
        if (u<.1 || v<.1 || u>55.9 || v>p.depth-.1) continue
        const size=.052+r()*.09, t=r()*tau
        const ax=size*Math.cos(t), az=size*Math.sin(t)
        const y=formal?.127:.139
        const style={kind:'leaf',color:i%4===1?leaves[(hue+1)%6]:leaves[hue],ao:.63+r()*.5}
        b.quad([u-ax,y,v-az],[u+az*.55,y-.012,v-ax*.55],[u+ax,y+r()*.045,v+az],[u-az*.36,y-.009,v+ax*.36],style)
      }
    }
  })
}

export function bed(s,x,z,w,d,tint=0x799453,flock='wild',height=.78,frame=0xb59777) {
  const seed=s.p.seed + Math.round(x*721+z*123)
  const lip=.29
  s.view(125,b=>{
    b.box(x,lip*.5,z,w,lip,d,stone(frame))
    flat(b,x,lip+.031,z,w-.27,d-.27,0x5e4641)
  })
  s.view(70,b=>{
    const r=rng(seed)
    for (let i=0;i<Math.max(w,d)*1.5;i++) {
      const u = (r()-.5)*(w-.38), v=(r()-.5)*(d-.38)
      const h=height*(.3+r()*.31)
      b.sphere(x+u,.29+h*.42,z+v,.48,h*.7,.48,{kind:'leaf',color:tint,ao:.54+.21*r()},5,2)
    }
  })
  s.paint(108,b=>{
    const r=rng(seed+123)
    const rows=Math.ceil(w/.95), cols=Math.ceil(d/.95)
    for (let i=0;i<rows;i++) for(let j=0;j<cols;j++) {
      const u=(i+.5)/rows-.5, v=(j+.5)/cols-.5
      const h=height*(.63+r()*.56)
      clump(b,x+u*(w-.24),.26,z+v*(d-.24),.62+r()*.26,h,(i+j)%5===1?0xb3a55a:tint,(i+j)%3===1?'sedge':flock,r()*tau)
    }
  })
}
