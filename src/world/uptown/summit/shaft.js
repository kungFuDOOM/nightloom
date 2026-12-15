import {
  pi4, ink, blue, rose, buff, copper, pearl, brass, amber, gold, teal, mulberry,
  around, pair, ribbon, panel, capFace, coping, floor
} from './trim.js'
import { entrances } from './landing.js'
import { rng } from '../../batch.js'

const plates = [
  // Window type, number of bays, finish of the spandrel.
  ['glass',8,0x3e3754],
  ['glass',2,0x453755],
  ['glass',6,0x3a4457],
  ['glass',2,0x483558],
  ['glass',10,0x38334a]
]

function half(h,k,diag) {
  return diag ? (2*h-k)*Math.SQRT1_2 : k-h
}

// A broad fluted front with a pointed head. The fold gives one side a
// sunset highlight, and the opposite profile a line of reflected sky.
function archRib(b,span,base,top,detail=false) {
  const start=top-Math.min(35,(top-base)*.69)
  const path=(d,z)=>[
    [span-d,base,z],
    [span-d,start,z],
    [.95*span-d,top-17-d*.45,z],
    [.72*span-d*.8,top-7-d,z],
    [0,top-1-d*1.2,z]
  ]
  if(detail) {
    ribbon(b,path(2.43,.075),path(2.04,.22),teal)
    ribbon(b,path(1.95,.16),path(1.79,.16),gold)
    b.tri([0,top-14,.18],[1.05,top-4,.18],[0,top-3.2,.18],rose)
    b.tri([0,top-9,.21],[.37,top-4.2,.21],[0,top-4,.21],amber)
    b.tri([span-.18,start,.09],[span-.07,top-1.82,.09],[span-1.96,top-2.27,.09],mulberry)
    b.tri([span-.18,top-10,.115],[span-.13,top-2,.115],[span-1.52,top-2,.115],brass)
    return
  }
  const inner=path(1.66,.07), fold=path(.51,.245), outer=path(.03,.08)
  ribbon(b,inner,fold,buff)
  ribbon(b,fold,outer,copper)
  ribbon(b,path(2.48,.06),inner,blue)
}

function tip(b,x,base,top,wide,diag) {
  const shoulder = top-(diag?8:13)
  const lo=[x-wide,base,.015], hi=[x,base,.03]
  const fold=[x-wide*.38,base,.25]
  const point=[x-wide*.1,top,.11]
  const lip=[x-wide,shoulder,.09]
  b.quad(lo,fold,point,lip,diag ? rose : pearl)
  b.tri(fold,hi,point,diag ? blue : copper)
}

function flute(b,x,y,top,r,w,front,returnColor) {
  b.quad([x-w,y,.04],[x,y,r],[x,top,r],[x-w,top,.04],front)
  b.quad([x,y,r],[x+w,y,.04],[x+w,top,.04],[x,top,r],returnColor)
}

// Copper covers on the ends of the short wings, turned back to the
// masonry on both edges. The fluted faces of the piers run behind them.
function cover(b,l,r,top) {
  const y=top-1.4
  b.quad([l+.18,y,0],[r-.18,y,0],[r,y+.24,.19],[l,y+.24,.19],blue)
  panel(b,l,y+.24,r,top-.21,.19,copper)
  b.quad([l,top-.21,.19],[r,top-.21,.19],[r-.18,top,0],[l+.18,top,0],brass)
  b.quad([l+.18,y,0],[l,y+.24,.19],[l,top-.21,.19],[l+.18,top,0],rose)
  b.quad([r,y+.24,.19],[r-.18,y,0],[r-.18,top,0],[r,top-.21,.19],ink)
  panel(b,l+.16,top-.58,r-.16,top-.4,.226,gold)
}

// Bronze intakes share a storey with the machinery on each transfer floor.
// The longer flights of uninterrupted windows in between stay quiet.
function intakes(draw,r,diag,w,y) {
  draw(Infinity,b=>around(b,()=>{
    panel(b,-w,y-.23,w,y+3.82,.065,blue)
    panel(b,-w,y+3.52,w,y+3.92,.154,rose)
  },r,diag))
  draw(287,b=>around(b,()=>{
    panel(b,-w,y-.13,w,y+.29,.115,brass)
    panel(b,-w,y+.53,w,y+2.89,.096,ink)
    pair(b,()=>{
      panel(b,w-.7,y+.28,w,y+3.58,.147,mulberry)
      panel(b,w-1.76,y+3.15,w-.76,y+3.33,.153,gold)
    })
  },r,diag))
  draw(136,b=>around(b,()=>{
    for(let j=0;j<6;j++) {
      const p=y+j*.39+.62
      b.quad([-w+.76,p,.12],[w-.76,p,.12],[w-.76,p+.14,.19],[-w+.76,p+.14,.19],j===4 ? teal:blue)
    }
    const n=Math.ceil(w/1.63)
    for(let j=1;j<n;j++) {
      const x=(w-.7)*(2*j/n-1)
      panel(b,x-.057,y+.29,x+.057,y+3.48,.207,copper)
    }
    b.quad([-w,y+3.92,.154],[w,y+3.92,.154],[w,y+3.92,0],[-w,y+3.92,0],buff)
  },r,diag))
}

// Long glass bays run through a setback. A different tile and window
// cadence on the outer bays brings the short shoulders forward.
function bays(wall,draw,level,i,diag,next) {
  const [base,first,h,k]=level
  const top=next?.[1] ?? first
  const w=half(h,k,diag)
  const span=next ? half(next[2],next[3],diag) : w
  const r=diag ? k*Math.SQRT1_2 : h
  const yaw=diag ? pi4 : 0
  const [type,cols,color]=plates[i]
  wall(r,yaw,0,span*2,base,top,{type,color,cols,xFill:.95,yFill:.86})
  if(next) for(const s of [-1,1]) {
    wall(r,yaw,s*(span+w)/2,w-span,base,first,{
      type:diag?'suite':'deco',kind:'ceramic',cols:3,
      color:diag ? 0xb2635b : 0xac6464, xFill:.73,yFill:.75
    })
  }
  draw(Infinity,b=>around(b,()=>pair(b,()=>{
    if(diag && i!==3) tip(b,span,base,top,.95,true)
    else if(!diag && next) archRib(b,span,base,top)
    if(next) tip(b,w,base,first,1.08,diag)
    if(i===4) flute(b,7.2,314,349,.237,.68,brass,blue)
  }),r,diag))
  draw(315,b=>around(b,()=>pair(b,()=>{
    if(!diag && next) archRib(b,span,base,top,true)
    if(next) {
      const pitch=(w-span)/3
      for(let j=1;j<3;j++) {
        const x=span+pitch*j
        flute(b,x,base,first,.19,.22,j===1 ? buff : rose,blue)
        panel(b,x-.22,first-10-4*j,x+.22,first-2,.223,gold)
        b.tri([x,first-21,.223],[x+.22,first-10-4*j,.223],[x-.22,first-10-4*j,.223],brass)
      }
      cover(b,span+.16,w-.18,first)
    }
    if(!diag) {
      const pitch=2*span/cols
      for(let j=1;j<cols/2-1;j++) {
        flute(b,pitch*j,base,i===4?349:top-14,.17,.145,rose,blue)
      }
    }
  }),r,diag))
  draw(127,b=>around(b,()=>pair(b,()=>{
    const left=diag ? 1.84 : 2.44
    panel(b,left,base,w,base+.26,.137,ink)
    panel(b,left,base+.26,w,base+.41,.158,rose)
    if(next) {
      const pitch=(w-span)/3
      for(let j=1;j<3;j++) {
        const x=span+pitch*j
        panel(b,x-.28,base,x+.28,base+.77,.2,blue)
        panel(b,x-.28,base+.62,x+.28,base+.74,.228,brass)
        const stripeY=first-1.72
        b.quad([x-.3,stripeY,.225],[x+.3,stripeY,.225],
          [x+.56,stripeY+.49,.225],[x-.56,stripeY+.49,.225],rose)
      }
    }
    if(!diag && next) {
      panel(b,span-1.86,base+.53,span-.13,base+.69,.224,copper)
      panel(b,span-1.48,base+.12,span-.89,base+2.64,.212,copper)
      panel(b,span-1.31,base+.85,span-1.08,base+2.29,.236,gold)
    }
  }),r,diag))
  if(!diag && next) {
    intakes(draw,r,false,span-2.44,base+32)
    if(!i) intakes(draw,r,false,span-2.44,150)
  }
  if(diag && i===0) intakes(draw,r,true,w-1,66)
  if(next || !diag) entrances(draw,base,r,diag)
}

const terrazzo={color:0xa88782,kind:'stone'}
const soil={color:0x423732,kind:'tar'}
const plant=color=>({kind:'leaf',color})
const leaves=[0x90a651,0x33766b,0x728b4b].map(plant)
const petals=[0x883e4c,0xb45848,0xd86c34,0xefbb59].map(plant)

// Narrow planting pockets are part of the copper coping on the two
// lower galleries. The taller, exposed landings have inset lights.
function sedum(b,x,rnd,close) {
  if(!close) {
    b.box(x,.092,-.29,1.83,.184,.54,copper)
    floor(b,x-.91,-.54,x+.91,-.034,.192,brass)
    floor(b,x-.83,-.5,x+.83,-.061,.201,soil)
    return
  }
  const blade=(p,q,t,color)=>{
    b.tri(p,q,t,color)
    b.tri(t,q,p,color)
  }
  for(let i=0;i<7;i++) {
    const l=x-.651+i*.209+.06*rnd(), z=-.383+.187*rnd()
    const y=.37+.18*rnd(), end=l+.04+.12*rnd(), d=z+.17*rnd()-.085
    const a=[l-.027,.2,z-.026], t=[l+.046,.2,z+.027]
    const p=[end-.009,y,d-.01], q=[end+.009,y,d+.01]
    const color=leaves[rnd()>.5 ? 1 : 2]
    blade(a,t,q,color)
    blade(a,q,p,color)
    for(let j=0;j<3;j++) {
      const s=j===1 ? -.1 : .08, k=j===2 ? -.071 : .073
      const leaf=[l+1.34*k+.09*rnd(),.29+.108*rnd(),z+1.34*s]
      blade([l+k-.071,.199,z+s*.65],[l+k+.039,.199,z+s],leaf,leaves[j])
    }
    const red=petals[Math.floor(rnd()*3)]
    const front=[end-.079,y+.044,d+.036], back=[end-.022,y+.067,d-.06]
    const lip=[end+.063,y+.057,d-.023]
    blade(q,front,back,red)
    blade(q,back,lip,petals[1])
    blade(q,lip,[end+.08,y+.021,d+.033],petals[3])
  }
}

// A setback on one set of faces leaves the others uninterrupted. Each
// flat run widens from its coping all the way to the recessed wall.
function balcony(draw,level,i,next) {
  const [,y,h,k] = level
  const diag=i%2===0
  const z=diag ? k*Math.SQRT1_2 : h
  const depth=diag ? (k-next[3])*Math.SQRT1_2 : h-next[2]
  const w=half(h,k,diag)
  const m=w+depth
  const rim=(distance,fn)=>draw(distance,b=>around(b,j=>{
    b.push(0,y,0)
    fn(b,j)
    b.pop()
  },z,diag))
  rim(Infinity,b=>{
    b.quad([-w,0,0],[w,0,0],[m,0,-depth],[-m,0,-depth],terrazzo)
    coping(b,w,[[-1.85,0],[-1.51,.18,blue],[-.62,.18,rose],[-.33,.215,gold],[0,0,brass]])
  })
  rim(162,b=>{
    coping(b,w,[[0,.01],[.16,-.03,rose],[.16,-.29,buff],[0,-.3,copper]])
    coping(b,w,[[.024,-.3],[.024,-.48,ink],[.024,-.57,brass]])
    panel(b,-w,-1.4,w,-1.23,.217,copper)
    panel(b,-m,0,m,.31,-depth+.09,ink)
    for(const a of [-1,1]) {
      const x=a*(w-.4)
      panel(b,x-.19,-1.53,x+.19,-.65,.222,brass)
    }
    pair(b,()=>{
      b.quad([w,-1.51,.18],[w,-1.85,0],[w,0,0],[w,-.33,.215],blue)
      for(const x of [w*.27,w*.69]) {
        panel(b,x-.147,-1.67,x+.147,-.16,.235,copper)
        panel(b,x-.075,-1.42,x+.075,-.85,.242,brass)
      }
      b.quad([w-.21,.021,-.57],[w+.57,.021,-.57],[m,.021,-depth],
        [m-.78,.021,-depth],blue)
      b.quad([w-.31,.022,-.57],[w-.22,.022,-.57],[m-.79,.022,-depth],
        [m-.88,.022,-depth],brass)
      floor(b,1.48,-depth,m-.98,-depth+.34,.024,copper)
      if(i<2) sedum(b,w*.72,null,false)
      else {
        floor(b,.51,-.82,w-.35,-.53,.041,blue)
        floor(b,.73,-.692,w-.62,-.603,.053,gold)
      }
    })
  })
  rim(83,(b,j)=>{
    const rnd=rng(5993*y+j)
    for(let x=-Math.floor(w-.57);x<=w-.57;x++) {
      floor(b,x,-depth+.35,x+.022,-.57,.015,rose)
    }
    for(let d=1.37;d<depth-.35;d+=.87) {
      const run=w+d-.95
      floor(b,-run,-d,run,-d+.021,.018,rose)
    }
    floor(b,-1.17,-depth,1.17,-depth+.64,.035,blue)
    for(let k=1;k<7;k++) {
      const t=-depth+.09*k
      floor(b,-1.13,t,1.13,t+.032,.049,teal)
    }
    const hand=(j+i)%2 ? -1:1
    const x=hand*(w-.95)
    floor(b,x-.54,-1.69,x+.54,-.71,.049,ink)
    floor(b,x-.485,-1.635,x+.485,-.764,.064,blue)
    floor(b,x-.13,-.95,x+.13,-.873,.08,brass)
    floor(b,x-.49,-1.62,x-.22,-1.53,.08,amber)
    for(const dx of [-.38,.38]) floor(b,x+dx-.062,-1.72,x+dx+.062,-1.596,.076,rose)
    // A pale dry patch swept clear by the flush fitting.
    for(let k=0;k<5;k++) {
      const dx=x-.38+.19*k+.03*rnd(), dz=-1.78-rnd()*.18
      b.tri([dx-.039,.031,dz],[dx+.056,.031,dz],[dx+.08*rnd(),.031,dz-.17*rnd()-.04],k%2 ? copper:buff)
    }
    pair(b,()=>{
      if(i<2) sedum(b,w*.72,rnd,true)
      else for(let k=1;k<5;k++) {
        const x=.54+(w-1.1)*k/5
        floor(b,x-.056,-.822,x+.056,-.523,.061,brass)
      }
    })
  })
}

export function shaft(wall,draw,levels) {
  bays(wall,draw,levels[0],0,true)
  for(let i=0;i<levels.length;i++) {
    const next=levels[i+1]
    bays(wall,draw,levels[i],i,i%2===1,next)
    if(next) balcony(draw,levels[i],i,next)
  }
  draw(Infinity,b=>capFace(b,15,27,352,terrazzo))
}
