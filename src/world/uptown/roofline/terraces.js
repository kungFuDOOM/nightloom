import {turn,choose,post,panel,plinth,lid,patch,scuff,wash,dusk,stripe,ridge,ink,steel,iron,brass,bulb,wood} from './metal.js'

const cream={kind:'cloth',color:0xf4d9b6}
const ruby={kind:'cloth',color:0xbc4053}
const berry={kind:'glass',color:0xff608f,glow:-1.49}
const blue={kind:'cloth',color:0x4b7090}

// Rounded lantern roof over a private dining room. Vary the blind heights
// so that a few pools of pink light interrupt the wall of gold.
export function supper({sky,mid,near,fine,w,d,u,solid,p}) {
  const x=w*.5,z=d*.5,h=3.46+u()*.84,rise=1.16+u()*1.27
  const canopy=u()<.6?ruby:p.enamel
  const inside={kind:'glass',color:choose(u,[0xffb678,0xed7763,0xe99572]),glow:-1.12,ao:.76}
  const point=(s,j,extra=0)=>{
    const a=j*Math.PI/6
    return [s*(x*.85+extra),h+.24+(rise+extra)*Math.sin(a),(z*.81+extra)*Math.cos(a)]
  }
  solid(0,0,w,d,h+.244)
  solid(0,z+.33,2.46,.81,.145)
  solid(0,z+.43,w-.83,1.18,3.045,2.775)
  ridge(solid,w*.85,0,d*.81,h+.244,h+.24+rise,0,true)
  sky(b=>{
    plinth(b,0,0,0,w,h,d,p.plaster)
    b.box(0,h+.082,0,w+.43,.324,d+.43,p.copper)
    for(let i=0;i<6;i++) {
      b.quad(point(-1,i),point(1,i),point(1,i+1),point(-1,i+1),i%2?p.copper:steel)
      for(const s of [-1,1]) {
        const a=point(s,s<0?i:i+1),c=point(s,s<0?i+1:i)
        b.tri(a,c,[s*x*.85,h+.24,0],i%3===1 ? p.lamp:p.pane)
      }
    }
    for(let j=0;j<4;j++){
      b.push(0,0,0,j*turn*.25)
      const a=(j%2?z:x), depth=j%2?x:z
      panel(b,0,.47,depth+.051,a*2-.63,h-1.29,iron)
      panel(b,0,.6,depth+.084,a*2-.84,h-1.57,j===2?p.pane:inside,.46)
      dusk(b,.72)
      panel(b,0,h-.26,depth+.069,a*2,.092,j%2?p.lamp:berry)
      b.pop()
    }
    b.box(0,2.91,z+.43,w-.83,.27,1.18,canopy)
    panel(b,0,2.76,z+1.055,w-.814,.084,bulb)
  })
  mid(b=>{
    patch(b,w,d)
    for(let j=0;j<4;j++){
      b.push(0,0,0,j*turn*.25)
      const a=j%2?d:w, depth=j%2?x:z
      const n=Math.ceil((a-.67)/1.07),sx=(a-.81)/n
      for(let i=0;i<n;i++){
        const c=(i+.5-n*.5)*sx
        panel(b,c-sx*.5,.58,depth+.147,.093,h-1.46,iron)
        if(u()<.58){
          const height=.22+u()*.98
          panel(b,c,h-.92-height,depth+.116,sx-.064,height,u()<.73?p.enamel:{...berry,glow:-.64})
        }
      }
      panel(b,0,h-1.47,depth+.146,a-.77,.083,iron)
      panel(b,0,.36,depth+.07,a,.063,brass)
      b.pop()
    }
    for(let j=1;j<6;j++){
      for(const s of [-1,1]) b.rod(point(s,j,.032),[s*(x*.85+.032),h+.24,0],.049,brass,4,.049,false)
    }
  })
  near(b=>{
    for(let i=-2;i<=2;i++){
      const l=point(-1,i+3,.044),r=point(1,i+3,.044)
      b.rod(l,r,.048,i===0?brass:iron,4,.048,false)
    }
    panel(b,0,0,z+.162,2.18,2.61,iron)
    for(const s of [-1,1]) {
      panel(b,s*.516,.12,z+.184,.92,2.36,p.enamel,.62)
      panel(b,s*.516,.45,z+.202,.71,1.93,p.pane,.44)
      panel(b,s*.516,.88,z+.234,.71,.084,brass)
    }
    plinth(b,0,0,z+.33,2.46,.145,.81,iron,p.trim)
    const n=Math.floor((w-.83)/.7)
    for(let i=0;i<n;i++){
      const a=(i+.5-n*.5)*(w-.83)/n
      lid(b,a,3.074,z+.49,.176,1.032,cream)
      panel(b,a,2.859,z+1.039,.176,.179,cream)
    }
  })
  fine(b=>{
    for(const s of [-1,1]){
      b.box(.156*s,1.18,z+.31,.06,.51,.086,brass)
      panel(b,1.19*s,.78,z+.19,.14,.26,brass)
      stripe(b,s*.52-.32,1.64,z+.233,.51,.54,{...p.pane,ao:1.36})
    }
    for(let j=0;j<4;j++){
      b.push(0,0,0,j*turn*.25)
      const a=j%2?d:w, depth=j%2?x:z
      scuff(b,u,0,.35,depth+.019,a-.24,.28,9)
      stripe(b,-.41*a,h+.2,depth+.232,a*.47,.052,p.trim)
      // Edges of the booths beyond the sill, pendant shades and light.
      for(const s of [-1,1]){
        const c=a*s*.297
        panel(b,c,.60,depth+.098,a*.214,.357,iron)
        panel(b,c,.96,depth+.101,a*.216,.061,p.copper)
        panel(b,c,1.52,depth+.104,.031,h-2.51,iron)
        b.quad([c-.26,1.48,depth+.109],[c+.26,1.48,depth+.109],[c+.104,1.76,depth+.109],
          [c-.104,1.76,depth+.109],p.enamel)
        panel(b,c,1.443,depth+.11,.457,.058,bulb)
      }
      b.pop()
    }
  })
}

function bistroSeat(b,x,y,z,m) {
  b.box(x,y+.43,z,.412,.072,.44,m)
  b.box(x,y+.67,z+.2,.38,.42,.069,m)
  for(const t of [-1,1])b.box(x+t*.16,y+.19,z,.053,.41,.38,iron)
}

export function umbrella({sky,mid,near,fine,p,w,d,u,solid,contact}) {
  // Leave standing room above the tabletop, even at the hanging hem.
  const r=Math.min(w,d)*.473, table=.83, hem=.156
  const y=table+1.73+hem+u()*.17
  const stripe=choose(u,[p.enamel,ruby,ruby,blue])
  solid(0,0,1.38,1.38,table,0,.69)
  solid(0,0,.11,.11,y,table)
  solid(0,0,r*1.92,r*1.92,y+.36,y-hem,.96*r)
  contact(0,0,0,1.19,1.19,.52)
  const point=(i,delta=0)=>[Math.sin(turn*i/10)*r,y+delta,Math.cos(turn*i/10)*r]
  sky(b=>{
    post(b,0,0,0,y+.64,.071,iron,5,.054,true)
    post(b,0,0,.74,table,.689,p.copper,8,.71,true)
    for(let i=0;i<10;i++) {
      const m=i%2===0 ? cream:stripe
      b.tri(point(i),point(i+1),[0,y+.56,0],m)
      b.tri(point(i+1),point(i),[0,y+.56,0],m)
    }
  })
  mid(b=>{
    for(let i=0;i<10;i++){
      const m=i%2===0?cream:stripe
      b.quad(point(i,-hem),point(i+1,-hem),point(i+1),point(i),m)
      b.quad(point(i+1,-hem),point(i,-hem),point(i),point(i+1),m)
    }
    post(b,0,0,0,.183,.37,iron,6,.24,true)
  })
  const t=u()*.81
  for(let j=0;j<2;j++){
    const a=j*Math.PI+t
    solid(Math.sin(a)*.92,Math.cos(a)*.92,.47,.47,.76)
    contact(Math.sin(a)*.92,0,Math.cos(a)*.92,.53,.53,.54)
    near(b=>{
      b.push(0,0,0,a)
      bistroSeat(b,0,0,.92,p.enamel)
      b.pop()
    })
  }
  fine(b=>{
    lid(b,.224,.856,.283,.27,.32,cream)
    post(b,-.318,.157,.836,1.021,.067,brass,6,.086,true)
    post(b,.13,-.228,.835,1.09,.058,p.copper,6,.043,true)
    for(let i=0;i<10;i++){
      const v=point(i,-.027)
      b.rod(v,[0,y+.51,0],.021,iron,3,.021,false)
    }
  })
}

// A handful of wind-bent shirts and towels, pinned at different heights.
// Each cloth has a lit side and a darker lining, with a loose corner.
function linen(b,x,y,w,h,slope,c,j,type) {
  const drape=(a,q,r,t)=>{
    b.quad(a,q,r,t,c)
    wash(b,.65)
    b.quad(q,a,t,r,{...c,ao:.86})
    wash(b,.69)
  }
  const hem=(v,s,f)=>[x+v*w+s*j,y-s*h+v*slope,-s*f]
  const a=hem(-.5,0,0),d=hem(.5,0,0)
  if(type===0) {
    // Rolled trousers
    drape(hem(-.48,.96,.305),hem(-.07,.998,.28),hem(.042,0,0),a)
    drape(hem(.16,1,.37),hem(.53,.988,.252),d,hem(-.062,0,0))
  } else {
    const t=hem(0,type===1?.054:0,.11),q=hem(0,1,.349)
    drape(hem(-.44,.964,.21),q,t,a)
    drape(q,hem(.47,.985,.28),d,t)
    if(type===1){
      drape(hem(-.835,.41,.226),hem(-.486,.292,.22),a,hem(-.839,.166,.19))
      drape(hem(.482,.29,.261),hem(.866,.372,.194),hem(.81,.18,.18),d)
    }
  }
}

export function washday({sky,mid,near,fine,w,p,u,solid,contact}) {
  const x=w*.5-.24, y=3.57+u()*.33,n=Math.floor((w-.83)/1.153)
  const sag=t=>y-.05-.36*(1-4*t*t)
  const pile=[cream,cream,blue,ruby,{kind:'cloth',color:0xd5a373}]
  for(const s of [-1,1])solid(x*s,0,.137,.137,y+.13,0,.0685)
  sky(b=>{
    for(const s of [-1,1]) {
      post(b,x*s,0,0,y+.12,.074,iron,5,.057,true)
      plinth(b,x*s,0,0,.432,.28,.49,steel)
    }
    for(let i=0;i<n;i++){
      const t=(i+.5)/n-.5, a=2*x*t
      const type=i===1?1:i===3?0:choose(u,[1,2,2])
      const w=type===0?.55:type===1?.56:.65+u()*.23
      const h=type===0?1.13:type===1?.75:.69+u()*.43
      linen(b,a,sag(t)+.015,w,h,2.88*t*w/(2*x),type===0?blue:choose(u,pile),u()*.17,type)
    }
  })
  mid(b=>{
    for(let i=0;i<n;i++){
      const v=i/n-.5,t=(i+1)/n-.5
      b.rod([2*x*v,sag(v),0],[2*x*t,sag(t),0],.022,iron,3,.022,false)
    }
    for(const s of [-1,1]) {
      lid(b,x*s,.03,0,.63,.68,ink)
      post(b,x*s,0,y,y+.13,.097,p.trim,5,.093,true)
    }
  })
  fine(b=>{
    for(let i=0;i<n;i++){
      const t=(i+.5)/n-.5
      for(const s of [-1,1])post(b,t*2*x+s*.21,0,sag(t)-.076,sag(t)+.076,.034,wood,3,.017,false)
    }
  })
  solid(x-.593,.564,.62,.62,.75,0,.31)
  contact(x-.593,0,.564,.591,.568,.71)
  near(b=>{
    const a=x-.593
    post(b,a,.564,0,.56,.274,p.enamel,8,.33,true)
    post(b,a,.564,.55,.59,.353,iron,8,.34,true)
  })
  fine(b=>{
    const a=x-.593
    b.box(a+.032,.6,.522,.53,.14,.34,cream,.092)
    b.box(a-.043,.688,.554,.519,.082,.325,blue,-.03)
    b.box(a+.027,.738,.644,.421,.047,.293,cream,.12)
    // Pulley above and cleat within reach below.
    b.rod([x-.078,y-.089,-.053],[x-.078,y-.089,.059],.134,iron,7,.134,true)
    b.rod([x-.175,y-.058,0],[x-.107,1.14,0],.017,cream,3,.017,false)
    b.box(x-.039,1.15,0,.37,.065,.135,steel)
  })
}


// The late-season plantings have an underlayer of sage green and upright
// copper-coloured flower spikes. The blades fold back into the trough.
export function orchard({sky,mid,near,fine,w,d,p,u,solid}) {
  const z=d*.5,y=.63, n=Math.ceil(w/1.31)
  const flower=choose(u,[0xd66b49,0xf1b842,0xdc6447,0xd5a15c])
  const leaves=choose(u,[0x628257,0x697c41,0x486459])
  const bed=choose(u,[wood,p.plaster,p.enamel])
  const shade={kind:'leaf',color:leaves}
  const tufts=Array.from({length:n},(_,i)=>({
    x:(i+.5-n*.5)*w/n,z:(u()-.5)*.45,h:.45+.36*u(),angle:turn*u()
  }))
  const blade=(b,x,offset,h,angle,q,color)=>{
    b.push(x,.61,offset,angle)
    const a=[-.165,0,0],c=[.139,.014,0]
    const tip=[.128,h*.79,q], ridge=[.012,h*.59,q*.42]
    b.tri(a,c,tip,color)
    b.tri(c,a,ridge,shade)
    b.tri(ridge,a,tip,color)
    b.tri(c,ridge,tip,color)
    b.pop()
  }
  solid(0,0,w,d,y+.06)
  sky(b=>{
    plinth(b,0,0,0,w,y,d,bed,ink,.51)
    for(const t of tufts) {
      for(let j=0;j<3;j++){
        blade(b,t.x,t.z,t.h+.17,t.angle+j*turn/3,.396+u()*.216,
          {kind:'leaf',color:leaves,ao:.93+u()*.32})
      }
    }
  })
  mid(b=>{
    patch(b,w,d)
    b.box(0,y-.081,0,w+.124,.15,d+.088,p.copper)
    for(const t of tufts) {
      for(const s of [-1,1]){
        blade(b,t.x+s*.2,t.z,t.h+.175,t.angle+s*1.21,.276,
          {kind:'leaf',color:0x94a04a})
      }
    }
  })
  fine(b=>{
    for(const t of tufts){
      for(let j=0;j<2;j++){
        const x=t.x-.146+.297*j, a=t.h+.055
        b.push(x,y,t.z,t.angle+j*2.4)
        b.rod([0,0,0],[.12,a,.08],.021,shade,3,.013,false)
        const m={kind:'leaf',color:flower,ao:.94+u()*.34}
        b.rod([.105,t.h-.039,.07],[.22,t.h+.235,.11],.086,m,3,0,false)
        b.pop()
      }
    }
    for(const s of [-1,1]) {
      b.push(0,0,0,s>0?0:Math.PI)
      scuff(b,u,0,.47,z+.017,w,.37,5)
      stripe(b,-.46*w,y-.051,z+.054,w*.61,.038,p.trim)
      b.pop()
    }
  })
}
