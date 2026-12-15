import {
  around, pair, panel, floor, ink, mulberry, blue, pearl, brass, rose, copper,
  honey, gold, teal, buff
} from './trim.js'

const oak={color:0x995043,kind:'wood'}
const pine={color:0xb7654c,kind:'wood'}
const green={color:0x467774,kind:'iron'}
const foot={color:0x46394c,kind:'iron'}
const black={color:0x181629,kind:'paint'}
const optic={color:0x356387,kind:'glass'}
const paper={color:0xffecd1,kind:'paper'}
const vermilion={color:0xe44535,kind:'paper'}
const skyline={color:0x244158,kind:'stone',ao:.76}
const hull={color:0x375672,kind:'paint',ao:.72}

// Back from the lip, outside the main lines of travel.
const viewers = [
  [-5.38,352,13.47,-.34],
  [6.9,406,-13.55,Math.PI-.19],
  [13.37,406,6.7,Math.PI/2+.43]
]
const seatZ=7.58, seatW=2.86, seatH=.395

export function fixtures(ctx,x,z) {
  const prop={grip:false,tag:'prop'}
  for(const [dx,y,dz] of viewers) {
    ctx.solid(x+dx,y+.758,z+dz,.42,1.516,.428,prop)
  }
  for(let i=0;i<4;i++) {
    const yaw=i*Math.PI/2, c=Math.cos(yaw), s=Math.sin(yaw)
    ctx.solid(x-10*c+seatZ*s,352+seatH/2,z+10*s+seatZ*c,seatW,seatH,.63,{...prop,yaw})
  }
}

function telescope(b,close) {
  if(!close) {
    // Cast base, spindle and fork.
    b.rod([0,.022,0],[0,.117,0],.281,foot,8,.23,false)
    b.rod([0,.117,0],[0,.184,0],.23,green,8,.101,false)
    b.rod([0,.184,0],[0,.988,0],.101,green,8,.079,false)
    b.rod([0,.988,0],[0,1.11,0],.119,brass,8,.138,false)
    b.box(0,1.11,0,.47,.108,.182,green)
    b.box(0,1.349,-.014,.379,.275,.319,green)
    pair(b,()=>{
      b.box(.21,1.25,0,.052,.32,.176,green)
      b.rod([.093,1.388,.084],[.093,1.388,.242],.083,brass,7,.104,false)
      b.rod([.093,1.388,.232],[.093,1.388,.246],.099,optic,7,.093)
      b.rod([.069,1.389,-.16],[.069,1.389,-.226],.069,black,6,.063)
    })
    return
  }
  pair(b,()=>{
    b.rod([.23,1.344,0],[.254,1.344,0],.059,copper,6,.052)
    b.tri([.006,1.394,.25],[.155,1.424,.25],[.099,1.461,.25],teal)
    b.tri([.033,1.394,.252],[.085,1.412,.252],[.063,1.427,.252],pearl)
    b.tri([.032,1.002,-.078],[.038,.23,-.095],[.024,.28,-.101],teal)
  })
  // Coin slide and the scalloped lip of the eyepiece.
  b.push(0,0,0,Math.PI)
  panel(b,-.144,1.204,.144,1.276,.181,brass)
  panel(b,-.067,1.228,.069,1.246,.188,ink)
  panel(b,-.167,1.45,.167,1.469,.18,teal)
  b.box(-.108,1.239,.2,.031,.043,.071,copper)
  b.pop()
  b.rod([0,.87,0],[0,.914,0],.091,rose,7,.091,false)
  floor(b,-.265,-.259,.265,.259,.018,foot)
}

// A low bench between the fluted piers. The enamel frieze is a small
// harbour view, cut into alternating slashes of light and shadow.
function bench(b) {
  b.box(0,.167,0,2.38,.334,.44,ink)
  b.box(0,.326,0,seatW,.058,.63,green)
  b.box(0,.375,0,seatW,.04,.6,oak)
  panel(b,-1.43,.48,1.43,3.35,-.343,brass)
  panel(b,-1.37,.556,1.37,3.274,-.317,skyline)
  for(const x of [-1.14,1.14]) panel(b,x-.08,.019,x+.08,.31,.237,copper)
}

function handwork(b,j) {
  for(const z of [-.205,0,.205]) {
    floor(b,-1.418,z-.087,1.418,z+.087,.403,z ? oak : pine)
    for(const x of [-1.12,1.12]) floor(b,x-.021,z-.021,x+.021,z+.021,.408,brass)
  }
  panel(b,-1.406,.327,1.406,.353,.329,brass)
  panel(b,-1.363,3.16,1.363,3.23,-.279,honey)
  // A sun and a few distant masts above the wake.
  const sunX=.79-j*.48
  for(let k=0;k<14;k++) {
    const sun=a=>[sunX+.4*Math.cos(a),2.375+.4*Math.sin(a),-.304]
    b.tri([sunX,2.375,-.304],sun(k*Math.PI/7),sun((k+1)*Math.PI/7),gold)
  }
  for(let i=0;i<13;i++) {
    const x=(i-6)*.208, dx=.092+.009*Math.sin(i+j)
    const h=1.79+.41*Math.sin(3*i+3.2*j)+.31*Math.cos(1.5*i-j)
    panel(b,x-dx,1.01,x+dx,h,-.284,i%3 ? hull : green)
    b.tri([x-.024,h,-.283],[x+.034,h,-.283],[x+.01,h+.26,-.283],buff)
  }
  for(let k=0;k<7;k++) {
    const y=.62+.073*k
    b.tri([-1.31,y,-.265],[1.31,y,-.265],[(k%2 ? -.76 : .38),y+.061,-.265],k%3?teal:rose)
  }
  if(j===0) {
    b.push(.966,.407,.04)
    b.rod([0,0,0],[0,.133,0],.036,vermilion,7,.045,false)
    b.rod([0,.13,0],[0,.147,0],.049,paper,7,.046)
    b.pop()
  }
  if(j===2 || j===0) {
    b.push(j===0?.58:-.89,.413,.06,j===0?-.34:.38)
    floor(b,-.12,-.091,.118,.09,0,paper)
    floor(b,-.1,-.074,.023,.073,.004,j ? mulberry:teal)
    for(let i=0;i<3;i++) {
      const x=.044+.022*i
      floor(b,x,-.067,x+.009,.068,.005,blue)
    }
    b.pop()
  }
}

export function lookout(draw) {
  for(const [x,y,z,yaw] of viewers) {
    for(const range of [48,103]) draw(range,b=>{
      b.push(x,y,z,yaw)
      telescope(b,range===48)
      b.pop()
    })
  }
  for(const range of [57,122]) draw(range,b=>around(b,j=>{
    b.push(-10,352,seatZ,Math.PI)
    if(range===57) handwork(b,j)
    else bench(b)
    b.pop()
  }))
}
