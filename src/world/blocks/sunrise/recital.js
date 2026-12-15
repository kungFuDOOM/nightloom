import { ink, iron, gold, brass, verdigris, lamp, tile, panel, fin } from './stone.js'

const black={kind:'wood',color:0x29243b}
const ivory={kind:'ceramic',color:0xffe5ae}
const curtain={kind:'cloth',color:0x992348}
const silk={kind:'cloth',color:0xe24d42}
const amber={kind:'light',color:0xffab4b,glow:1.68}
const indigo={kind:'paint',color:0x2f355d}
const varnish=[0x9e5142,0xa05d44,0x995543,0x935041,0xa9644c].map(color=>({kind:'wood',color}))

// The music room opens onto a sprung floor. Brass borders frame the
// varnished boards, which meet a record inlaid in the centre.
export function boards(b,x,y,z,w,d,count) {
  tile(b,x,y+.041,z,w,d,ink)
  for(let i=0;i<count;i++) {
    const v=z+d*((i+.5)/count-.5)
    tile(b,x,y+.047,v,w-.052,d/count-.028,varnish[(i*3)%5])
    tile(b,x+(i%3-1)*w*.28,y+.05,v,.024,d/count,0x5f3a43)
  }
  for(const s of [-1,1]) tile(b,x+s*(w/2-.14),y+.052,z,.091,d,gold)
}

function record(b,x,z,r) {
  const n=32
  const point=(i,k,h)=>[x+k*r*Math.sin(2*Math.PI*i/n),h,z+k*r*Math.cos(2*Math.PI*i/n)]
  for(let i=0;i<n;i++) {
    b.tri([x,.055,z],point(i,1,.055),point(i+1,1,.055),i%5===0?indigo:ink)
    for(const [k,w,color] of [[.96,.04,gold],[.79,.018,iron],[.72,.018,iron],[.3,.027,brass]]) {
      b.quad(point(i,k,.059),point(i,k+w,.059),point(i+1,k+w,.059),point(i+1,k,.059),color)
    }
    b.tri([x,.061,z],point(i,.3,.061),point(i+1,.3,.061),i%8<4?silk:curtain)
  }
  tile(b,x,.065,z,.14,.14,ivory)
}

// An upright piano facing the promenade. The panels beneath the keyboard
// and above it have separate footprints, leaving the knees clear.
function upright(t,x,y,z) {
  const {ctx,b}=t
  ctx.box(x,y+.729,z,1.83,1.36,.56)
  ctx.box(x,y+.726,z-.411,1.91,.14,.27)
  ctx.box(x,y+.32,z-1.05,1.03,.55,.42)
  b.push(x,y,z,Math.PI)
  tile(b,0,.058,.27,2.16,1.41,ink)
  tile(b,0,.059,1.05,1.22,.58,0x573743)
  b.box(0,.72,0,1.83,1.34,.56,black)
  b.box(0,1.419,0,1.91,.091,.6,black)
  b.box(0,1.365,0,1.87,.029,.58,brass)
  panel(b,0,.155,.296,1.51,.419,0x553041)
  for(const s of [-1,1]) {
    b.box(s*.727,.38,.31,.061,.51,.072,brass)
    b.box(s*.872,.788,.393,.139,.17,.33,black)
    b.box(s*.41,.265,1.05,.062,.46,.31,black)
  }
  b.box(0,.709,.397,1.91,.115,.29,black)
  panel(b,0,.664,.55,1.84,.04,brass)
  for(let i=0;i<52;i++) {
    const u=(i-25.5)*.03
    tile(b,u,.792,.42,.028,.242,ivory)
    panel(b,u,.764,.54,.028,.03,ivory)
    if(i%7!==1 && i%7!==4 && i<51) tile(b,u+.015,.817,.381,.019,.16,ink)
  }
  b.box(0,.524,1.05,1.03,.12,.42,curtain)
  panel(b,0,.463,1.273,1,.035,gold)
  fin(b,0,.879,.367,.83,.044,.094,brass)
  for(const s of [-1,1]) {
    const u=.153*s
    panel(b,u,.922,.327,.289,.381,ivory)
    for(let j=0;j<12;j++) panel(b,u,.987+.023*j,.341,.232,.006,ink)
    for(let j=0;j<20;j++) panel(b,u+(j%7-3)*.033,1.01+((j*3+s*j*j+100)%10)*.024,.351,.021,.019,black)
  }
  b.pop()
}

// The acoustic reflector curves across the upper half of a small outdoor
// stage. Separate curved ribs catch the sunset behind the player.
function shell(t,x,y,z) {
  const {ctx,b}=t
  const r=3.08,h=2.38,rise=2.66,d=.74
  ctx.solid(x,y+h/2,z,2*r,h,d)
  b.push(x,y,z,Math.PI)
  b.box(0,h/2,0,2*r,h,d,indigo)
  b.box(0,.19,.394,6.16,.31,.122,brass)
  for(let i=-5;i<=5;i++) {
    const u=i*.54
    panel(b,u,.24,.397,.43,2.17,i%2?0x763052:0xa54049)
    panel(b,u,.32,.425,.071,1.98,brass)
  }
  for(const s of [-1,1]) {
    for(let j=0;j<5;j++) {
      const u=s*(2.01+j*.224)
      fin(b,u,.19,.645-.044*(j%2),.232,h-.14,.329,j%2?silk:curtain)
      panel(b,u,.25,.678,.033,h-.27,j%2?0xff8751:0xd53b49)
    }
    fin(b,s*3.02,.09,.76,.19,h+.11,.63,verdigris)
    fin(b,s*3.02,.36,.81,.091,h-.14,.37,gold)
    ctx.box(x+s*2.49,y+1.27,z-.573,1.22,2.36,.43)
  }
  const n=18
  const point=(i,k,v)=>[Math.cos(Math.PI*i/n)*r*k,h+Math.sin(Math.PI*i/n)*rise*k,v]
  for(let j=0;j<n;j++) {
    const edge=(i,k)=>point(i,k,.76)
    b.tri([0,h,.76],edge(j,1),edge(j+1,1),j%2?indigo:verdigris)
    b.tri([0,h,-.37],point(j+1,1,-.37),point(j,1,-.37),iron)
    b.quad(point(j,1,-.37),point(j+1,1,-.37),edge(j+1,1),edge(j,1),brass)
    b.tri([0,h,.792],point(j,.28,.792),point(j+1,.28,.792),amber)
    b.tri(point(j+.5,.29,.81),point(j+.2,.82,.81),point(j+.8,.82,.81),j%2?gold:silk)
    for(const [inner,outer,color] of [[.942,1,gold],[.83,.85,brass],[.29,.35,curtain]]) {
      b.quad(point(j,inner,.827),point(j,outer,.827),point(j+1,outer,.827),point(j+1,inner,.827),color)
    }
    const [u,v]=point(j+.5,.897,0)
    panel(b,u,v-.056,.846,.092,.107,j%3?lamp:amber)
  }
  b.box(0,h-.027,.53,6.22,.135,.68,brass)
  panel(b,0,h-.048,.903,5.77,.056,amber)
  b.pop()
  for(let j=-6;j<=6;j++) {
    const w=2*r/13, u=w*j, high=rise*Math.sqrt(1-(u/r)**2)
    ctx.box(x+u,y+h+high/2,z-.225,w,high,1.19)
  }
  ctx.box(x,y+h-.02,z-.592,6.22,.136,.57)
}

// Armoured roof lights sit flush with the promenade. The steel diamonds
// lead back to the amber glass of the bridge above the loading dock.
function roofLights(b) {
  const x=.41,z=128.66
  tile(b,x,.045,z,7.28,2.85,ink)
  for(let j=-3;j<=3;j++) {
    const u=x+j*1.022
    for(const s of [1,-1]) {
      const c=z+s*.69
      tile(b,u,.053,c,.939,1.296,{kind:'glass',color:(s+j)%3?0x448092:0xe39660,glow:.28})
      b.quad([u-.34,.06,c],[u,.06,c+.49],[u+.34,.06,c],[u,.06,c-.49],j%2?verdigris:brass)
    }
  }
}

export function recital(t,{attic}) {
  const {b}=t
  b.push(0,attic,0)
  boards(b,-3.51,0,133.91,16.24,7.33,23)
  record(b,-.43,133.99,3.08)
  roofLights(b)
  b.pop()
  shell(t,-8.09,attic,137.58)
  upright(t,-8.09,attic,136.08)
}
