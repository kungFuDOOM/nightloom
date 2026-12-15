import { rng } from '../../batch.js'
import { bone, brass, bronze, deep, glaze, mix, panel, paving, sides } from './parcel.js'

const wood={kind:'wood',color:0xb78157}
const zinc={kind:'zinc',color:0x8b9696}
const shadow={kind:'tar',color:0x352e40}
const leaf=[0x9a743a,0xb95533,0x5c7849,0xd46a32,0x9a4935,0x3d654f]

function coping(b,m) {
  const factor=1-.62/Math.min(m.w,m.d)
  const hue={kind:'stone',color:mix(m.cornice,0x553f4a,.32)}
  const rear={kind:'iron',color:mix(m.accent,0x332b42,.65)}
  const y=m.top
  const point=(q,t,h)=>[m.x+(q[0]-m.x)*t,y+h,m.z+(q[1]-m.z)*t]
  for(let i=0; i<m.points.length; i++) {
    const q=m.points[i], r=m.points[(i+1)%m.points.length]
    const a=point(q,.997,.289), c=point(r,.997,.289)
    const u=point(q,factor,.289), v=point(r,factor,.289)
    b.quad(a,c,point(r,.997,-.03),point(q,.997,-.03),hue)
    b.quad(u,v,point(r,factor,-.03),point(q,factor,-.03),rear)
    b.quad(a,u,v,c,bone)
  }
}

function plants(b,n,seed,detail) {
  const rand=rng(seed)
  for(let j=0;j<n;j++){
    const x=(j+.5-n*.5)*1.14
    const tint=leaf[Math.floor(rand()*leaf.length)]
    const h=.81+rand()*.64, v=(rand()-.5)*.42
    if(!detail) {
      b.sphere(x,h*.83,v,.55,h*.37,.38,{kind:'leaf',color:tint},5,3)
      b.sphere(x-.3,h*.91,v*.6,.39,h*.24,.38,{kind:'leaf',color:mix(tint,0xf28f35,.28)},4,3)
    }else{
      const draw=rng(seed+j*17)
      for(let k=0;k<16;k++){
        const dx=draw()-.5, dz=(draw()-.5)*.8
        const p=[x+dx,h+.42*draw(),v+dz]
        const style={kind:'leaf',color:mix(tint,leaf[k%leaf.length],draw())}
        b.tri([x+dx*.52,.54,v+dz*.4],p,[x+dx-.13,h*.79,v+dz+.11],style)
      }
    }
  }
}

function border(b,n,tint) {
  const width=n*1.14+.28
  b.box(0,.32,0,width,.54,.98,tint)
  b.box(0,.535,0,width+.09,.097,1.07,bone)
  paving(b,0,.622,0,width-.19,.89,shadow)
}

function canopy(b,n,seed) {
  const width=n*1.14+.67
  const tint=[0x4b8179,0xcb704d,0xd9a457,0x8b555e][seed%4]
  for(const s of sides) {
    b.box(0,2.63,.86*s,width,.124,.11,deep)
    b.box(s*(width*.5-.33),1.52,0,.126,2.48,.155,bronze)
    b.beam([s*(width*.5-.33),2.61,-.95],[s*(width*.5-.33),2.6,1.03],.116,.131,deep)
    b.beam([s*(width*.5-.33),1.98,0],[s*(width*.5-.33),2.67,.8],.078,.089,brass)
  }
  const left=-width/2,step=width/14
  for(let i=0;i<14;i++) {
    const l=left+step*i, r=l+step
    const shade={kind:'cloth',color:i%2?tint:mix(tint,0xffe5bc,.65)}
    b.quad([l,2.71,-1],[r,2.71,-1],[r,2.836,0],[l,2.836,0],shade)
    b.quad([l,2.836,0],[r,2.836,0],[r,2.71,1],[l,2.71,1],shade)
    b.quad([l,2.71,1],[r,2.71,1],[r,2.49,1],[l,2.49,1],shade)
  }
}

// Cooling plant and the short sections of duct between its modules.
// Slightly different sizes keep the grilles legible through foreshortening.
function grille(b,n,detail) {
  const size=n*1.14
  if(!detail) {
    b.box(0,.37,0,size,.72,1.62,zinc)
    b.box(0,.738,0,size+.14,.107,1.72,deep)
    panel(b,0,.391,.865,size-.23,.43,deep)
    for(let j=0;j<n;j++){
      const x=(j-(n-1)*.5)*1.14
      b.rod([x,.77,0],[x,.913,0],.5,zinc,9)
      b.rod([x,.91,0],[x,.962,0],.424,shadow,9)
    }
  }else{
    for(let j=0;j<5;j++) panel(b,0,.224+.086*j,.884,size-.3,.034,zinc)
    for(let j=0;j<n;j++){
      const x=(j-(n-1)*.5)*1.14
      for(let k=-3;k<=3;k++)paving(b,x,.98,k*.101,.83-Math.abs(k)*.082,.034,zinc)
      b.box(x,.36,.91,.081,.54,.095,zinc)
    }
  }
}

function seat(b,side) {
  b.push(0,0,side*1.09,side<0?0:Math.PI)
  for(const s of sides)b.box(s*1.06,.219,0,.19,.44,.57,deep)
  for(let j=-2;j<=2;j++)b.box(0,.442,.118*j,2.72,.095,.094,wood)
  b.box(.78,.536,-.086,.49,.096,.268,glaze,.043)
  b.pop()
}

function plan(p,m,upper) {
  // A strip entirely outside the upper footprint, measured from a
  // straight face. A clear band remains along the outer parapet.
  let best=0, edge=null
  for(const f of m.faces){
    if(f.width<8||f.arcWidth)continue
    const gap=Math.min(...upper.points.map(([x,z])=>(f.x-x)*f.nx+(f.z-z)*f.nz))
    if(gap<3.45)continue
    const score=gap*Math.min(19,f.width)
    if(score>best){
      edge={f,gap}
      best=score
    }
  }
  if(!edge)return
  const {f,gap}=edge
  const seed=m.seed, rand=rng(seed+410)
  const plant=(m.type==='office'||m.type==='mill') && rand()<.68
  const n=Math.min(plant?4:6,Math.floor(f.width/1.61),3+Math.floor(rand()*4))
  const awning=!plant&&gap>6.68&&rand()<.37
  const width=n*1.14
  const u=(f.width*.72-width)*(.5-rand())
  const d=Math.min(gap*.52,5.7)
  const x=f.x+f.nz*u-f.nx*d, z=f.z-f.nx*u-f.nz*d
  const h=plant?.92:.68
  p.solid(x,m.top+h*.5,z,width+.17,h,plant?1.72:1.03,{yaw:f.yaw,tag:'prop',grip:false})
  if(awning) p.solid(x,m.top+2.704,z,width+.67,.213,1.96,{yaw:f.yaw})
  const tint={kind:'ceramic',color:mix(m.accent,seed%2?0x1d605d:0x873834,.48)}
  return {x,z,y:m.top,yaw:f.yaw,plant,awning,n,tint,seed,gap}
}

function draw(b,item,fine) {
  const {n,tint,plant,awning,seed,gap}=item
  b.push(item.x,item.y,item.z,item.yaw)
  if (!fine) {
    paving(b,0,.056,0,n*1.14+.84,2.12,shadow)
    if(!plant) {
      border(b,n,tint)
      if(awning)canopy(b,n,seed)
      if(gap>6.48)seat(b,-1)
      if(gap>10.5)seat(b,1)
    }
  }else{
    if(!plant) {
      for(let i=0;i<n;i++){
        const x=(i+.5-n*.5)*1.14
        for(const s of sides) {
          b.push(x,.278,s*.532,s===1?0:Math.PI)
          b.quad([0,.156,0],[.19,0,0],[0,-.156,0],[-.19,0,0],brass)
          b.pop()
        }
      }
    }
  }
  if(plant)grille(b,n,fine)
  else plants(b,n,seed,fine)
  b.pop()
}

export function setbacks(p) {
  for (const m of p.masses) {
    if(m.roof || !m.ledge || m.top>158)continue
    const above=p.masses.filter(q=>q.base===m.top&&m.familySeed===q.familySeed)
    if(!above.length)continue
    const item=above.length===1&&plan(p,m,above[0])
    p.draw(125,b=>{
      coping(b,m)
      if(item)draw(b,item,false)
    })
    if(item)p.draw(70,b=>draw(b,item,true))
  }
}
