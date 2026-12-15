import {rng} from '../../batch.js'
import {ink,iron,steel,brass,flash,zinc,turn,post,panel,plinth,lid,ring,wash,patch,scuff,dusk} from './metal.js'

const patina={kind:'zinc',color:0x467471}
const green={kind:'paint',color:0x345965}
const cream={kind:'paint',color:0xffdfa6}
const rust={kind:'paint',color:0xa44b37}
const light={kind:'glass',color:0xffb663,glow:-1.32}
const sides=[-1,1]

// The snow crystal spans two adjacent sheets. Bend it over the seam
// between them so every stroke lies flat against the painted steel.
function crystal(b,r) {
  const point=(x,y)=>[x,4.63+y,r+.016-Math.abs(x)*Math.tan(turn/24)]
  function dash(a,c,w) {
    const l=Math.hypot(c[0]-a[0],c[1]-a[1])
    const dx=(c[1]-a[1])*w/l,dz=(a[0]-c[0])*w/l
    const edge=([x,y],s)=>point(x+s*dx,y+s*dz)
    b.quad(edge(a,1),edge(c,1),edge(c,-1),edge(a,-1),cream)
  }
  for(let i=0;i<6;i++){
    const s=Math.sin(i*turn/6),c=Math.cos(i*turn/6)
    if(i%3)dash([0,0],[s,c],.073)
    else for(const j of sides)dash([j*.039,0],[j*.039,c],.039)
    for(const j of sides)dash([s*.52,c*.52],[s*.81+j*c*.23,c*.81-j*s*.23],.057)
  }
}

function tank({draw,solid,contact}) {
  const r=2.02,cap=6.39,foot=1.355
  for(const x of sides)for(const z of sides){
    solid(x*foot,z*foot,.24,.24,0,2.66,0,'prop')
    contact(x*foot,z*foot,.71,.71,.68)
  }
  solid(0,0,.36,.36,0,2.66,.18,'prop')
  solid(0,0,4.38,4.38,2.66,2.99,2.19)
  solid(0,0,2*r,2*r,2.99,cap,r)
  for(let j=0;j<4;j++){
    const a=1.61-j*.45
    solid(0,0,2*a,2*a,cap+j*.18,cap+(j+1)*.18,a)
  }
  solid(0,-2.18,.61,.1,0,6.73,0,'prop')
  draw(Infinity,b=>{
    post(b,0,0,0,2.66,.18,steel)
    for(const x of sides)for(const z of sides)b.box(x*foot,1.33,z*foot,.24,2.66,.24,iron)
    post(b,0,0,2.66,2.99,2.19,iron,12,2.19,true)
    for(let j=0;j<12;j++){
      const a=j*turn/12,c=(j+1)*turn/12
      b.quad(ring(a,2.99,r),ring(c,2.99,r),ring(c,cap,r),ring(a,cap,r),
        {...green,ao:[1.05,.96,.78,1][j%4]})
      wash(b,.54,1.17)
      b.tri(ring(a,cap,2.14),ring(c,cap,2.14),[0,7.11,0],patina)
    }
    post(b,0,0,6.24,cap,2.14,iron,12,2.14,true)
  })
  draw(227,b=>{
    post(b,0,0,3.17,3.39,2.043,brass,12)
    post(b,0,0,5.86,6.09,2.043,cream,12)
    b.push(0,0,0,turn/3)
    crystal(b,r)
    b.pop()
    for(const s of sides)post(b,s*.257,-2.18,0,6.73,.049,iron,4,.049,true)
    for(let j=0;j<4;j++){
      b.push(0,0,0,j*turn/4)
      for(const s of sides)b.rod([s*foot,1.9,foot],[s*.34,2.68,foot],.075,steel,4,.075,false)
      plinth(b,foot,0,foot,.56,.23,.56,iron,steel)
      b.pop()
    }
  })
  draw(96,b=>{
    for(let j=0;j<19;j++)b.rod([-.25,.35*j+.3,-2.18],[.25,.35*j+.3,-2.18],.034,zinc,3,.034,false)
    for(const y of [2.78,6.3])b.box(0,y,-2.06,.56,.071,.35,steel)
    for(const s of sides)plinth(b,s*.257,0,-2.18,.234,.083,.297,iron,zinc)
    const u=rng(339)
    for(let j=0;j<12;j++){
      b.push(0,0,0,(j+.5)*turn/12)
      const z=r*Math.cos(turn/24)
      scuff(b,u,0,5.86,z+.014,.98,j===3||j===4?.14:.92,4)
      if(j!==3)panel(b,.49,3.39,z+.011,.035,2.47,patina)
      panel(b,-.39,3.37,z+.038,.043,.069,rust)
      b.tri([-.041,cap+.008,2.073],[.042,cap+.008,2.073],[0,7.122,0],j%4?steel:flash)
      b.pop()
    }
  })
}

// Intake louvres on both long sides. The inspection cover still
// wears its red primer. A bent pipe feeds the little pressure gauge.
function condenser({draw,solid,contact}) {
  const w=4.88,d=1.83
  solid(0,0,w,d,0,1.52)
  contact(0,0,w*.85,d,.61)
  for(const x of [-1.18,1.18])solid(x,0,1.32,1.32,1.52,2.04,.66)
  draw(310,b=>{
    patch(b,w,d)
    plinth(b,0,0,0,w,.24,d,iron)
    plinth(b,0,.24,0,w,1.28,d,patina,steel)
    for(const x of [-1.18,1.18]){
      post(b,x,0,1.52,2.04,.71,steel,10,.643,true)
      post(b,x,0,2.04,2.052,.56,ink,10,.56,true)
    }
    for(const s of sides){
      b.push(0,0,0,s<0?Math.PI:0)
      panel(b,0,.39,d/2+.016,w-.34,.91,ink)
      panel(b,0,1.32,d/2+.022,w,.13,cream)
      b.pop()
    }
  })
  draw(129,b=>{
    for(const s of sides){
      b.push(0,0,0,s<0?Math.PI:0)
      for(let j=0;j<4;j++)panel(b,0,.51+j*.205,d/2+.03,w-.42,.089,steel)
      panel(b,.1,.34,d/2+.048,.169,.99,patina)
      b.pop()
      b.push(0,0,0,s*turn*.25)
      panel(b,0,.41,w/2+.021,1.38,.96,iron)
      panel(b,0,.47,w/2+.034,1.25,.866,s<0?patina:rust,.58)
      panel(b,-.25,1.13,w/2+.056,.53,.116,cream)
      panel(b,.4,.91,w/2+.065,.091,.193,light)
      b.pop()
      const x=s*1.18
      for(let j=-2;j<=2;j++)lid(b,x+.19*j,2.069,0,.057,2*Math.sqrt(.304-.0361*j*j),steel)
    }
    b.push(0,0,0,turn*.25)
    const z=w/2
    scuff(b,rng(208),0,1.122,z+.056,1.17,.34,6)
    panel(b,-.23,1.17,z+.068,.36,.041,iron)
    panel(b,0,.516,z+.058,.92,.042,iron)
    for(const y of [.63,.92])panel(b,-.59,y,z+.059,.114,.078,brass)
    b.rod([.26,.027,z+.115],[.26,.711,z+.115],.041,brass,5,.041,false)
    b.rod([.26,.711,z+.115],[.26,.711,z],.041,brass,5,.041,false)
    b.rod([.26,.717,z+.045],[.26,.717,z+.15],.122,ink,8,.122,true)
    b.rod([.26,.717,z+.15],[.26,.717,z+.166],.089,cream,8,.089,true)
    b.tri([.24,.71,z+.178],[.278,.70,z+.178],[.283,.792,z+.178],ink)
    b.pop()
  })
}

// A copper winding room beside the clock. The hinged upper lights
// catch the sun across the water, with old umber blinds on one side.
function windingRoom({draw,solid,contact}) {
  const w=5.18,d=5.56
  solid(0,0,w,d,0,3.53)
  solid(0,0,w-1.08,d-1.08,3.53,4.03)
  solid(0,0,w-2.04,d-2.04,4.03,4.52)
  contact(0,0,w,d,.48)
  draw(Infinity,b=>{
    plinth(b,0,0,0,w,3.28,d,green)
    b.box(0,3.385,0,w+.32,.29,d+.32,patina)
    plinth(b,0,3.53,0,w-1.08,.5,d-1.08,steel,patina)
    plinth(b,0,4.03,0,w-2.04,.49,d-2.04,green,patina)
    for(let j=0;j<4;j++){
      b.push(0,0,0,j*turn*.25)
      const a=j%2?d:w,z=(j%2?w:d)/2
      panel(b,0,1.38,z+.024,a-.72,1.53,ink)
      panel(b,0,1.49,z+.035,a-.99,1.29,j===2||j===1?light:steel,.63)
      dusk(b)
      panel(b,0,3.32,z+.182,a+.28,.117,brass)
      b.pop()
    }
  })
  draw(208,b=>{
    patch(b,w,d)
    for(let j=0;j<4;j++){
      b.push(0,0,0,j*turn*.25)
      const a=j%2?d:w,z=(j%2?w:d)/2
      for(let k=-2;k<=2;k++){
        const x=k*(a-.99)/5
        if((j+k)%3===0)panel(b,x,2.11,z+.045,(a-.99)/5,.67,rust)
        if(k<2)panel(b,x+(a-.99)/10,1.39,z+.06,.088,1.49,iron)
      }
      panel(b,0,2.34,z+.072,a-.93,.064,iron)
      panel(b,0,1.31,z+.088,a-.49,.104,brass)
      for(const s of sides)panel(b,s*(a/2-.24),.34,z+.088,.167,2.81,patina)
      b.pop()
    }
    b.box(0,.221,0,w+.07,.442,d+.07,iron)
    panel(b,-.57,.081,d/2+.102,1.39,2.44,ink)
    panel(b,-.57,.112,d/2+.117,1.2,2.31,rust,.61)
    panel(b,-.57,1.47,d/2+.127,.84,.65,light)
  })
  draw(106,b=>{
    const u=rng(734)
    for(let j=0;j<4;j++){
      b.push(0,0,0,j*turn*.25)
      const a=j%2?d:w,z=(j%2?w:d)/2
      scuff(b,u,0,1.32,z+.018,a-.63,.81,7)
      panel(b,0,4.11,z-1.007,a-2.46,.26,ink)
      panel(b,0,4.214,z-.99,a-2.46,.062,steel)
      for(const s of sides){
        panel(b,s*(a*.5-1.62),4.09,z-.986,.088,.301,patina)
        panel(b,s*(a*.5-.24),2.92,z+.095,.204,.12,brass)
      }
      b.pop()
    }
    for(let i=-2;i<=2;i++)lid(b,i*.62,4.535,0,.042,d-2.04,steel)
    panel(b,-.57,1.77,d/2+.136,.859,.077,iron)
    panel(b,-.187,.923,d/2+.136,.092,.28,brass)
  })
}

export function dockWorks(kit,r) {
  function place(fn,x,z) {
    const draw=(range,make)=>kit.draw(range,b=>{
      b.push(x,r.top,z)
      make(b)
      b.pop()
    })
    const solid=(a,c,w,d,lo,hi,radius=0,tag='building')=>{
      kit.ctx.solid(x+a,r.top+(lo+hi)*.5,z+c,w,hi-lo,d,{r:radius,grip:tag!=='prop',tag})
    }
    const contact=(a,c,w,d,k)=>kit.ctx.contact?.(x+a,r.top,z+c,w,d,k)
    fn({draw,solid,contact})
  }
  if(r.x===-216){
    place(tank,-221.51,-89.47)
    place(condenser,-216.82,-107.356)
  }else place(windingRoom,-235.24,-100.58)
}
