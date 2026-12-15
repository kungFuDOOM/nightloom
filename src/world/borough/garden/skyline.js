import { around, brass, bronze, deep, lamp, mix, panel, parcel, sides } from './parcel.js'

// The tiled stair housings on the avenue keep the setting-out of the
// regular storeys below. The glass houses further inland have long
// service galleries and metal awnings running the other way.
const oxide={kind:'zinc',color:0x2a857d}
const lemon={kind:'zinc',color:0xffc96e}
const copper={kind:'iron',color:0xc66b48}
const night={kind:'iron',color:0x27394a}
const honey={kind:'glass',color:0xe69243,glow:-.86}
const frosted={kind:'glass',color:0x569497,glow:-.34}

function trim(p,m,tint,cap,flute) {
  const n=m.points.length, y=m.top, h=y-m.base
  const bevel=flute?.31:.24
  const edge=(i,k,up)=>{
    const [x,z]=m.points[i%n]
    return [m.x+(x-m.x)*k,y+up,m.z+(z-m.z)*k]
  }
  p.draw(Infinity,b=>{
    // Broad facets alternate with slim moving reflections. An uninterrupted
    // seam and an inset ridge of contrasting enamel outline the top.
    for(let i=0;i<n;i++){
      const a=edge(i,1,.038),c=edge(i+1,1,.038)
      const u=edge(i,.724,bevel),v=edge(i+1,.724,bevel)
      b.quad(a,c,v,u,tint)
      b.tri(u,v,[m.x,y+.197,m.z],cap)
    }
    around(b,m,f=>{
      panel(b,0,y-.76,.104,f.width,1.18,tint)
      panel(b,0,y-.295,.233,f.width,.193,lemon)
      if(f.width>1.2&&flute){
        for(const s of sides) {
          const a=f.width*.5*s
          b.quad([a,y,.18],[a*.39,y,.18],[a*.78,y-h,.18],[a,y-h,.18],cap)
        }
      }
    })
  })
  p.draw(240,b=>{
    around(b,m,f=>{
      const u=f.width*.5
      if(u>1){
        for(const s of sides){
          const t=(u-.153)*s
          panel(b,t,y-h*.5,.268,.192,h,flute?brass:deep)
          b.tri([t,y-1.42,.292],[s*u*.51,y-.44,.292],[t,y-.44,.292],flute?honey:bronze)
        }
      }
    })
  })
  p.draw(125,b=>{
    around(b,m,f=>{
      const n=Math.floor(f.width/.76), pitch=f.width/Math.max(1,n)
      for(let j=0;j<n;j++) {
        const x=pitch*(j+.5-.5*n)
        panel(b,x,y-.85,.247,pitch*.65,.52,night)
        panel(b,x,y-.85,.311,pitch*.39,.34,j%2?cap:honey)
      }
    })
    for(let i=0;i<n;i++){
      b.beam(edge(i,1,.118),edge(i,.724,bevel+.054),.091,.087,flute?brass:bronze)
      b.beam(edge(i,.724,bevel+.054),edge(i+1,.724,bevel+.054),.17,.146,deep)
    }
  })
}

function upper(p,m,name,x,z,w,d,h,shape) {
  m.roof=false
  const o={base:m.top,trim:false,roof:false,mural:false,
    familySeed:m.familySeed,...shape}
  const a=parcel(p,name,x-w*.5,z-d*.5,x+w*.5,z+d*.5,m.top+h,o)
  a.rows=Math.max(1,Math.round(h/4.25))
  return a
}

function pin(p,m,h) {
  const {x,z,top:y}=m
  p.solid(x,y+h*.5,z,1.18,h,1.18,{r:.59})
  p.draw(Infinity,b=>{
    b.rod([x,y,z],[x,y+h,z],.89,brass,7,.25)
    b.rod([x,y+h,z],[x,y+h+.26,z],.324,lamp,6,.094)
    const count=m.round?12:8
    const r=Math.min(m.d,m.w)*.312
    const rays=(i,r)=>[x+r*Math.sin(i*Math.PI*2/count),y+.34,z+r*Math.cos(i*Math.PI*2/count)]
    for(let j=0;j<count;j++) {
      b.tri(rays(j+.16,.736),rays(j+.5,r),rays(j+.84,.736),m.round?oxide:copper)
    }
  })
  p.draw(125,b=>{
    for(const t of [.113,.24,.45,.57,.89]){
      const r=1.17-t*.63
      b.rod([x,y+h*t,z],[x,y+h*t+.38,z],r,oxide,8,r*.81)
    }
  })
}

function lights(p,m) {
  // Pairs of sloping panes form shallow roof lights over the galleries.
  const w=m.w*.474, d=m.d*.39, n=Math.max(3,Math.round(w/1.72))
  const step=w/n
  const pt=(a,v,q=0)=>[a,.439-.16*Math.abs(v)+q,v*d*.5]
  p.draw(Infinity,b=>{
    b.push(m.x,m.top,m.z,m.yaw)
    for(const s of sides){
      for(let i=0;i<n;i++){
        const a=-w*.5+i*step,c=a+step
        const tint=((m.seed+3*i+s)%5===0)?honey:frosted
        b.quad(pt(a,0),pt(c,0),pt(c,s),pt(a,s),tint)
      }
      b.tri(pt(w*.5*s,-1),pt(w*.5*s,1),pt(w*.5*s,0),bronze)
    }
    b.pop()
  })
  p.draw(240,b=>{
    b.push(m.x,m.top,m.z,m.yaw)
    for(const k of [-1,0,1])b.beam(pt(-w*.51,k,.019),pt(w*.51,k,.019),.099,.127,deep)
    for(let i=0;i<=n;i++){
      const a=-w*.5+i*step
      for(const s of sides) {
        b.quad(pt(a-.052,s,.049),pt(a+.052,s,.049),pt(a+.052,0,.049),pt(a-.052,0,.049),brass)
      }
    }
    b.pop()
  })
}

function bell(p,m,shape) {
  const {x,z}=m
  if(shape==='square'){
    const base=upper(p,m,'copper',x,z,13.4,18,9.5,{cut:2.33})
    const neck=upper(p,base,'fern',x,z,9.5,12.3,8.2,{cut:2})
    const peak=upper(p,neck,'umber',x,z,6.54,7.79,5.8,{cut:1.74})
    trim(p,base,oxide,copper,true)
    trim(p,neck,copper,oxide,true)
    trim(p,peak,lemon,oxide,true)
    pin(p,peak,10.46)
  }else{
    const base=upper(p,m,'fern',x,z,16,16,9.43,{round:8})
    const neck=upper(p,base,'bronzed',x,z,11.5,11.5,12.7,{round:5.75})
    trim(p,base,copper,oxide,false)
    trim(p,neck,oxide,lemon,false)
    pin(p,neck,7.19)
  }
}

function lift(p,m,finish,u,v,w,d,h,cut,tint,cap) {
  const c=Math.cos(m.yaw),s=Math.sin(m.yaw)
  const a=upper(p,m,finish,m.x+c*u+s*v,m.z+c*v-s*u,w,d,h,
    {yaw:m.yaw,...(cut>0?{cut}:{round:-cut})})
  trim(p,a,tint,cap,cut>0)
  if(w>18&&cut<0)lights(p,a)
  return a
}

export function skyline(p) {
  for(const m of p.masses){
    // Orange quarry tiles on old terraces, lead-green coping on hotels
    // and cold, nearly blue, felt on the flat roofs of the glass offices.
    if(m.top<41)continue
    const material=m.type==='glass'||m.type==='office'?0x235369:
      m.type==='suite'?0x42716d:m.type==='deco'?0x9c5642:0x85574e
    m.tar=mix(m.tar,material,m.roof?.42:.61)
  }
  const tallest=p.masses.reduce((a,b)=>a.top>b.top?a:b)
  switch (p.k+','+p.n) {
    case '5,1': bell(p,tallest,'square');break
    case '5,3':
      lift(p,tallest,'lagoon',-1.4,-4.68,21.3,6.72,20,-3.36,oxide,lemon)
      lift(p,tallest,'mist',1.74,4.68,21.3,6.72,11,-3.36,lemon,oxide)
      break
    case '5,5': lift(p,tallest,'apricot',0,3.3,13.4,17.8,7.4,2.2,copper,night);break
    case '5,6': {
      const fin=lift(p,tallest,'bottle',-3.7,0,9.5,14.3,19.7,-4.75,oxide,lemon)
      pin(p,fin,14)
      break
    }
    case '6,6': bell(p,tallest,'round');break
    case '7,3': lift(p,tallest,'bronzed',0,-4,16.5,19.2,13.7,4.07,oxide,copper);break
    case '7,5': lift(p,tallest,'ecru',0,4.23,14,19.2,15,1.58,lemon,oxide);break
    case '8,3': lift(p,tallest,'lagoon',1,0,27.7,14.6,16.4,-7.3,copper,oxide);break
    case '8,4': lift(p,tallest,'coral',0,-6.71,12.1,15.6,11.1,-3,oxide,copper);break
    case '9,2': lift(p,tallest,'ash',6.67,0,16,13,8.6,2.8,oxide,night);break
    case '9,7': lift(p,tallest,'copper',0,2.9,11,14,11.8,2.91,copper,lemon);break
  }
}
