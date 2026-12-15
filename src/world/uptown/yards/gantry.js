import {signs,iron,ink,rim,sea,red,yellow,bulb,paper,face,flat} from './shop.js'
import {uv} from './paint.js'

const shade={kind:'iron',color:0x843b43}, tangerine={kind:'iron',color:0xef753c}
const sun={kind:'paint',color:0xffda78}, cocoa={kind:'iron',color:0x694755}
const glass={kind:'glass',color:0xffac6a,glow:-.89}
const z0=22.52, span=14.75
const service=[11.2,21.8]

function guard(b,mid,y,z,width,divisions) {
  for(let i=0;i<=divisions;i++) b.box(mid+width*(i/divisions-.5),y+.51,z,.058,1.04,.058,iron)
  b.box(mid,y+1.04,z,width+.067,.067,.068,sun)
  b.box(mid,y+.51,z,width,.041,.049,shade)
}

function legs({draw,solid,shade:contact,light}) {
  for(const s of signs) {
    const foot=span*s
    contact(foot,z0,2.46,7.1,.74)
    solid(foot,.34,z0,2.65,.68,8.75)
    solid(foot,1.18,z0,2.2,1,8.34)
    solid(foot,25.91,z0,1.34,7.98,2.61,0,false)
    // Service balconies double as the lateral ties of each A frame.
    for(const y of service) {
      const w=y<15?6.2:5.8,d=y<15?7.4:5.15
      solid(foot,y-.31,z0,w,.62,d)
      draw(Infinity,b=>{
        b.box(foot,y-.32,z0,w,.58,d,shade)
        b.box(foot,y-.057,z0,w+.04,.124,d+.06,tangerine)
      })
      draw(90,b=>{
        b.push(foot+s*(w/2-.09),y,z0,Math.PI*.5)
        guard(b,0,0,0,d-.22,3)
        b.pop()
        for(const q of signs){
          const v=z0+q*(d/2-.08)
          guard(b,foot+s*.77,y,v,w-1.68,2)
          b.box(foot,y-.467,v, w+.05,.127,.22,ink)
          b.box(foot+s*(w/2-.13),y-.256,v+.135*q,.311,.126,.077,bulb)
        }
        for(let i=0;i<8;i++)flat(b,foot+(i-3.5)*.68,y+.028,z0,.076,d-.23,cocoa)
        const hatch=foot-s*.948
        b.box(hatch,y+.046,z0-.11*s,1.118,.079,1.119,ink)
        for(let i=-3;i<=3;i++)flat(b,hatch+i*.132,y+.106,z0-.11*s,.035,.976,rim)
      })
    }
    // Two raked legs meet above the travelling rails. Fit the thin end
    // frames in short collision segments, keeping the arch beneath clear.
    const offset=y=>3.54-.092*y
    for(const sign of signs) {
      const z=y=>z0+sign*offset(y)
      draw(Infinity,b=>{
        b.beam([foot,1.56,z(1.56)],[foot,30.95,z(30.95)],1.36,.89,red)
        b.beam([foot,1.56,z(1.56)+sign*.44],[foot,30.95,z(30.95)+sign*.44],1.68,.137,tangerine)
        b.beam([foot,19.6,z(19.6)],[foot-4.22*s,30.64,z0+.67*sign],.51,.54,yellow)
      })
      draw(165,b=>{
        b.beam([foot-.64*s,1.65,z(1.65)],[foot-.64*s,30.75,z(30.75)],.23,1.07,shade)
        for(const y of [2.53,10.24,20.83,29.53]) {
          b.box(foot,y,z(y),1.58,.55,1.29,shade)
          b.box(foot,y+.235,z(y),1.66,.1,1.35,tangerine)
        }
        b.beam([foot,1.94,z(1.94)],[foot,10.6,z0-sign*offset(10.6)],.28,.32,shade)
        b.beam([foot,11.2,z(11.2)],[foot,21.4,z0-sign*offset(21.4)],.29,.32,cocoa)
      })
      draw(87,b=>{
        b.push(foot,0,z0,sign===1?0:Math.PI)
        for(const y of [3.5,7.5,12.5,16.5,22,26]){
          const length=3.79, a=y+length
          b.quad([-.64,y,offset(y)+.531],[.64,y,offset(y)+.531],
            [.64,a,offset(a)+.531],[-.64,a,offset(a)+.531],tangerine,uv.plate)
        }
        b.pop()
      },true)
      for(let i=0;i<5;i++) {
        const y=1.68+5.84*(i+.5)
        solid(foot,y,z(y),1.48,5.84,.99,0,false)
      }
    }
    draw(Infinity,b=>{
      b.box(foot,.34,z0,2.65,.68,8.75,{kind:'stone',color:0x8c7677})
      b.box(foot,1.13,z0,2.1,.93,8.24,ink)
      b.box(foot,1.57,z0,2.24,.22,8.45,red)
      b.box(foot,25.91,z0,1.34,7.98,2.61,tangerine)
    })
    draw(145,b=>{
      b.push(foot,0,z0,Math.PI*.5*s)
      face(b,0,1.094,1.071,7.91,.62,paper,uv.stripe)
      face(b,0,25.96,.712,2.18,4.07,paper,uv.number)
      b.pop()
      b.push(foot,0,z0,-Math.PI*.5*s)
      face(b,0,25.96,.712,2.14,3.95,paper,uv.number)
      b.pop()
    },true)
    draw(87,b=>{
      for(const side of signs) {
        b.push(foot,0,z0,Math.PI*.5*side)
        for(const x of [-3.2,3.2]) {
          b.rod([x,1.14,.91],[x,1.14,1.151],.44,iron,8)
          b.rod([x,1.14,1.14],[x,1.14,1.23],.21,cocoa,7)
        }
        b.box(0,10.457,.932,1.72,.24,.66,ink)
        b.box(0,10.343,.934,1.51,.062,.53,bulb)
        b.pop()
      }
      // Access ladders are offset to one side of the lift path.
      b.push(foot,0,z0,Math.PI*.5*s)
      for(const y of [1.73,11.28,21.84]){
        const x=y>20?1.54:.11
        const n=y>20?21:25
        for(const k of signs)b.box(x+k*.33,y+n*.19,-.934,.071,n*.38,.061,yellow)
        for(let i=0;i<n;i++)b.rod([x-.33,y+i*.38,-.94],[x+.33,y+i*.38,-.94],.037,rim,3,.037,false)
      }
      b.pop()
    })
    solid(foot-s*.934,11.56,z0-.11*s,.085,19.75,.731,0,false)
    light(foot,9.6,z0,12,0xffae65,.84)
  }
}

function girder({draw,solid}) {
  solid(0,31.9,z0,39.6,2.8,1.98)
  draw(Infinity,b=>{
    b.box(0,31.93,z0,39.5,2.65,1.79,tangerine)
    b.box(0,30.65,z0,39.6,.33,2.02,shade)
    b.box(0,33.16,z0,39.6,.28,2.01,yellow)
    for(const x of [-15.42,15.42])b.box(x,30.11,z0,3.51,.87,2.9,red)
  })
  draw(Infinity,b=>{
    for(const s of signs) {
      b.push(0,0,z0,s===1?0:Math.PI)
      for(let i=0;i<10;i++) {
        face(b,3.926*(i-4.5),31.95,.932,3.928,2.365,
          i===0||i===9?tangerine:i===1||i===8?sun:yellow,uv.plate)
      }
      b.pop()
    }
  },true)
  draw(165,b=>{
    for(const s of signs){
      b.box(0,30.95,z0+s*.958,39.4,.104,.106,red)
      b.box(0,32.983,z0+s*.962,39.45,.103,.11,sun)
      for(let i=0;i<11;i++)b.box(3.926*(i-5),31.88,z0+.966*s,.13,2.44,.164,tangerine)
      b.box(19.37*s,33.62,z0,.55,.62,1.62,red)
      b.box(19.37*s,33.99,z0,.27,.26,.37,{color:0xff3d36,kind:'light',glow:1.26})
    }
  })
  draw(94,b=>{
    guard(b,0,33.3,z0-.91,38.6,18)
    for(const side of signs) {
      const z=z0+side*.677
      b.box(0,33.319,z,39.04,.066,.146,iron)
      flat(b,0,33.366,z,38.96,.059,rim)
      b.box(side*18.84,33.396,z0,.211,.196,1.566,cocoa)
      for(let i=0;i<8;i++){
        const x=side*(i+1)*2.119
        flat(b,x,33.32,z0,.026,1.261,cocoa)
        b.box(x,33.355,z,.085,.062,.221,ink)
      }
    }
    for(const x of [-17,3,12]) {
      b.box(x,30.22,z0,.95,.56,.65,iron)
      b.box(x,29.93,z0,.83,.097,.54,bulb)
    }
  })
}

// The bent mast and its running stays break away from the bridge skyline.
function mast({draw,solid}) {
  const x=-10.91
  draw(Infinity,b=>{
    b.beam([-14.52,33.3,z0],[x,43.8,z0],.433,1.54,tangerine,[0,0,1])
    b.beam([-6.69,33.3,z0],[x,43.8,z0],.422,1.54,shade,[0,0,1])
    for(const s of signs) {
      const z=z0+s*.729
      b.beam([-14.52,33.3,z],[x,43.8,z],.58,.68,yellow,[0,0,1])
      b.beam([-6.69,33.3,z],[x,43.8,z],.51,.57,tangerine,[0,0,1])
      b.box(-10.72,37.71,z,4.83,.34,.56,red)
      for(const q of [-19.43,5,18.63]) {
        b.beam([x,44.03,z],[q,33.33,z],.126,.128,ink)
      }
    }
    b.box(x,43.76,z0,3.37,1.09,2.58,shade)
    b.box(x,44.35,z0,3.56,.14,2.83,sun)
    b.box(x,44.67,z0,1.93,.59,1.53,tangerine)
    b.box(x,37.89,z0,5.39,.33,2.46,shade)
  })
  solid(x,44.09,z0,3.5,1.08,2.68)
  solid(x,44.78,z0,1.93,.36,1.53)
  solid(x,38.026,z0,5.39,.551,2.46)
  draw(142,b=>{
    for(const u of signs) {
      const z=z0+u*.73
      b.beam([-14.5,33.37,z],[-8.56,37.71,z],.155,.194,shade)
      b.beam([-8.56,37.71,z],[-12.16,40.91,z],.157,.219,red)
      b.box(x,44.53,z+u*.44,3.69,.25,.28,yellow)
      b.box(x-.86,44.67,z+u*.46,.18,.38,.21,{kind:'light',color:0xff5447,glow:1.54})
    }
    for(const u of [-.56,.56]) {
      b.rod([x+u,43.96,z0-1.31],[x+u,43.96,z0+1.31],.493,iron,8)
    }
    b.box(x,38.18,z0,4.96,.24,2.21,tangerine)
  })
  for(const side of signs)for(let i=0;i<8;i++) {
    const dx=side<0?-3.61:4.22
    solid(x+dx*(1-(i+.5)/8),33.3+1.3125*(i+.5),z0,.66,1.3125,1.96,0,false)
  }
}

// The cab sits to one side so the operator can look straight down the fall.
function carriage({draw,solid}) {
  const x=-6.35,z=22.9
  draw(Infinity,b=>{
    b.push(x,0,z)
    b.box(0,29.82,0,4.74,1.36,3.46,red)
    b.box(0,29.29,0,4.93,.34,3.64,shade)
    b.box(0,29.22,1.79,3.61,.54,2.81,yellow)
    b.box(0,27.92,2.06,2.95,2.24,2.09,sea)
    b.box(0,26.76,2.06,3.26,.26,2.41,red)
    for(const s of signs) {
      b.box(s*1.492,28.19,2.13,.097,1.51,1.72,glass)
      for(const side of signs) {
        b.beam([s*1.56,29.14,side*.68],[s*2.59,14.79,side*.956],.075,.075,ink)
      }
    }
    b.box(0,28.21,3.13,2.64,1.42,.118,glass)
    b.box(0,14.55,0,5.91,.5,2.21,yellow)
    b.pop()
  })
  solid(x,29.82,z,4.83,1.36,3.54)
  solid(x,28.06,z+2.06,3.12,2.86,2.36)
  solid(x,14.55,z,5.91,.5,2.21)
  draw(157,b=>{
    b.push(x,0,z)
    b.box(0,29.01,3.05,3.54,.15,1.04,tangerine)
    b.box(0,27.43,3.132,2.95,.137,.24,iron)
    b.box(0,28.91,-.38,3.76,.71,1.82,iron)
    for(const s of signs) {
      b.box(s*.69,28.21,3.207,.087,1.47,.15,iron)
      b.box(s*1.49,28.21,2.31,.135,1.46,.116,iron)
      b.box(s*2.53,14.9,0,.34,.24,2.24,tangerine)
      b.box(s*2.13,29.04,1.53,.43,.22,.43,bulb)
    }
    b.pop()
  })
  draw(165,b=>{
    for(const s of signs){
      face(b,x,14.55,z+s*1.13,s*5.72,.412,paper,uv.stripe)
      face(b,x,29.92,z+s*1.762,s*3.54,.644,paper,uv.stripe)
    }
  },true)
  draw(85,b=>{
    b.push(x,0,z)
    for(const s of signs){
      b.box(s*1.12,28.59,3.201,.36,.45,.014,{kind:'glass',color:0xffd7a0,glow:-1.15})
      b.rod([s*.93,28.84,-.52],[s*1.97,28.84,-.52],.556,shade,8)
      b.box(s*1.643,28.23,1.42,.069,1.39,.089,rim)
      b.box(s*1.06,26.61,2.02,.694,.13,.21,bulb)
      b.beam([s*1.22,28.7,-.79],[s*2.62,14.98,-.87],.041,.039,rim)
      b.box(s*2.55,14.84,0,.66,.24,.62,iron)
    }
    b.pop()
  })
}

export function gantry(yard) {
  legs(yard)
  girder(yard)
  mast(yard)
  carriage(yard)
}
