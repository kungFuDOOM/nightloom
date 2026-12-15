import { metalwork, slab, place, panel, mast, plain, parapet, both, tin, ink, seal,
  copper, brass, honey, blue, coral } from './metal.js'
import { entrance } from './lobby.js'
import { service, lounge } from './terrace.js'

const pale={color:0xffb391,kind:'zinc',glow:-.77}
const vermilion={color:0xed7858,kind:'iron'}
const oxide={color:0x44777c,kind:'iron'}
const bronze={color:0xa66669,kind:'zinc'}
const sunlit={color:0xffaf85,kind:'zinc',glow:.61}
const rose={color:0xe5796a,kind:'zinc',glow:.42}
const dusk={color:0x89556a,kind:'zinc'}

// The east face folds at x=53. A rectangular core and a strip at the
// angle of the front cover the tapered wing right out to its acute corner.
// The rear of the strip finishes inside the adjoining rectangular wing.
function fold(p,a,b,base,top) {
  const f=66, z=f-12*(b-a)/33, depth=f-z
  const angle=Math.atan2(depth,b-a)
  const d=depth/Math.cos(angle)
  return p.poly([[a,f],[b,z],[b,6],[a,6]],top,'glass',0x333754,{
    ...plain,base,accent:0x394c6d,familySeed:1972,
    proxies:[
      [(a+b)*.5,(6+z)*.5,b-a,z-6],
      [(a+b-d*Math.sin(angle))*.5,z,Math.hypot(b-a,depth),d,angle]
    ]
  })
}

// Baked copper fins on the warm wing, knife thin mullions of aluminium
// beyond the crease. All mechanical courses fall on real window divisions.
function curtains(p,m,warm) {
  const {base:y,top:t}=m
  const h=t-y
  const n=Math.max(1,Math.round(h/3.98))
  m.rows=n
  const back=warm?bronze:seal, metal=warm?brass:oxide
  for(const f of m.faces) {
    if(warm?f.nx>.94:f.nx<-.94) continue
    const w=f.width
    const cols=f.cols=Math.round(w/2.64)
    metalwork(p,f,b=>{
      if(f.hidden)return
      for(let j=1;j<cols;j++){
        const x=(j/cols-.5)*w
        if(j%4===0) b.box(x,(t+y)*.5,.074,.23,h,.24,warm?pale:metal)
      }
      for(let i=13;i<n;i+=13){
        b.box(0,y+h*i/n,.054,w,.64,.23,back)
        panel(b,0,y+h*i/n+.23,.31,w,.137,metal)
      }
      b.box(0,t-.24,.066,w,.44,.17,back)
      if(warm){
        const level=h/n
        for(let i=1;i<=n;i++) {
          const a=y+level*i-.14
          const color=i>n*.71?sunlit:i>n*.34?rose:dusk
          b.quad([-w/2,a-.535,.026],[w/2,a-.535,.026],[w/2,a-.535,.18],[-w/2,a-.535,.18],back)
          panel(b,0,a-.21,.182,w,.65,color)
          b.quad([-w/2,a+.12,.18],[w/2,a+.12,.18],[w/2,a+.12,0],[-w/2,a+.12,0],brass)
        }
      }
    })
    p.face(f,191,b=>{
      if(f.hidden)return
      for(let j=1;j<cols;j++){
        const x=(j/cols-.5)*w
        if(j%4) b.box(x,(t+y)*.5,.053,.096,h,.12,back)
        else panel(b,x+.043,(t+y)*.5,.22,.057,h,warm?pale:tin)
      }
    })
    if(n>5) p.face(f,91,b=>{
      if(f.hidden)return
      for(let j=1;j<n;j++){
        if(j%13) panel(b,0,y+h*j/n-.22,.042,w,.09,metal)
      }
    })
  }
}

function sailRoof(p,y,span) {
  const warm=span<0
  const colour=warm?0xffa875:0x5a6379
  const m=warm?p.mass(53+span,6,53,66,y+3,'glass',colour,{...plain,base:y,accent:0xb36f62,familySeed:1988}):
    fold(p,53,53+span,y,y+3)
  m.tar=warm?0x8f7371:0x636678
  for(const f of m.faces){
    if(warm?f.nx>.94:f.nx<-.94) continue
    const w=f.width
    p.face(f,195,b=>{
      if(f.hidden)return
      b.box(0,y+2.73,.078,w,.45,.245,warm?bronze:seal)
      b.box(0,y+2.96,.126,w,.08,.293,warm?brass:tin)
    })
    if(Math.abs(f.nz)>.82){
      const outer=Math.sign(span*f.nz)
      const x=outer*(f.width/2-(warm?4.5:4.39))
      parapet(p,f,x,y+3,warm?8.86:8.55)
    } else if(Math.abs(f.nx)>.97){
      parapet(p,f,0,y+3,w-.44)
    }
  }
  return m
}

function yardarm(p) {
  // Set the mast back from the crease so a climber reaches the open
  // terrace without striking the underside of the cable shoe.
  const x=53,z=62.72,front=66
  mast(p,x,z,[[279,2.74,vermilion],[287,1.86,pale],[306,1.03,seal],[314,.66,ink],[323.32,.4]],blue)
  metalwork(p,null,b=>{
    b.box(x,200.775,front+.16,1.92,156.45,.71,vermilion)
    b.box(x,200.775,front+.58,1.06,156.45,.26,pale)
    b.box(x,199.65,front+.76,.26,154.2,.14,honey)
    b.beam([x,279,z+2.65],[x,306,z+.93],.56,.33,coral)
    for(const s of both){
      b.beam([x+s*3.39,274,z-.6],[x+s*.97,295,z-.6],.33,.34,brass)
      b.beam([x+s*2,279,z+.57],[x+s*.57,307,z+.57],.66,.78,pale)
    }
  })
  p.solid(x,200.775,front+.3,1.92,156.45,.98)
  p.draw(185,b=>{
    for(let j=0;j<17;j++){
      const y=122.75+9.71*j
      b.box(x,y,front+.21,2.28,.19,1.46,copper)
      b.box(x,y+.22,front+.63,1.63,.14,.31,tin)
    }
    for(const s of both){
      for(let j=0;j<4;j++){
        const y=280+3*j
        b.box(x+s*(2.49-j*.31),y,z-.6,.72,.18,.35,ink)
      }
    }
  })
  mast(p,29,30,[[273,.66,tin],[279,.42,seal],[284,.21]])
}

export function sail(p){
  p.paving=0x827782
  const lobby=slab(p,86,66,-19.25,-9,4,'blank',0x6b6d78)
  entrance(p,lobby,2)
  const lower=slab(p,86,66,-9,115,4,'office',0x484a63)
  lower.rows=31
  for(const f of lower.faces){
    const w=f.width
    const n=f.cols=2*Math.round(w/7.8)
    metalwork(p,f,b=>{
      for(let i=0;i<6;i++){
        const y=115-4*(5*i+.09)
        b.box(0,y,.079,w,.58,.31,oxide)
        panel(b,0,y+.21,.32,w,.14,tin)
      }
      if(n>8) for(let j=1;j<n;j+=4) b.box(w*(j/n-.5),53,.067,.36,124,.23,seal)
    })
    p.face(f,125,b=>{
      for(let j=1;j<n;j++){
        const x=w*(j/n-.5)
        b.box(x,53,.12,.11,124,.23,oxide)
        if(j%4===1) panel(b,x+.085,53,.238,.042,123.6,tin)
      }
    })
  }
  const podium=slab(p,85,65,115,122.55,4,'blank',0x4a4258)
  for(const f of podium.faces){
    p.face(f,176,b=>{
      for(let i=1;i<=12;i++) b.box(0,115.25+.53*i,.076,f.width,.22,.31,i%3?seal:oxide)
      b.box(0,122,.078,f.width,.33,.48,copper)
    })
  }
  const left=p.mass(8,6,53,66,264,'glass',0xffab64,{...plain,base:122.55,accent:0xe28057,familySeed:1988})
  const right=fold(p,53,86,122.55,267)
  curtains(p,left,true)
  curtains(p,right,false)
  service(p,podium,left,4)
  for(let i=0;i<5;i++){
    const west=sailRoof(p,264+i*3,-45+i*9)
    if(i===2) service(p,west,null,2)
    if(i<4) sailRoof(p,267+i*3,33-i*8.25)
  }
  // One continuous folded seam across the head of the building. Its
  // shadow comes and goes as the upper terraces cross it from behind.
  metalwork(p,null,b=>{
    for(const [z,c] of [[66,-12],[6,0]]){
      const q=z>36?.48:-.48
      b.beam([8,264,z+q],[53,279,z+q],.85,.7,sunlit)
      b.beam([53,279,z+q],[86,267,z+q+c],.73,.61,tin)
      b.beam([8,263.34,z+q],[53,278.34,z+q],.19,.24,honey)
      b.box(8.08,194.55,z+q*.28,.55,143.64,.54,bronze)
      b.box(85.84,194.55,z+c+q*.28,.55,143.64,.54,oxide)
    }
  })
  lounge(p)
  yardarm(p)
}
