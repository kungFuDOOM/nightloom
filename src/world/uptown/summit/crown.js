import {
  pi4, ink, blue, rose, pearl, copper, brass, amber, gold, mulberry, teal,
  pair, around, ribbon, mould, panel, capFace, floor
} from './trim.js'
import { entrances } from './landing.js'
import { beacon } from './beacon.js'

const terrazzo={color:0xab8372,kind:'stone'}
const plating={color:0xb97253,kind:'ceramic',ao:.82}
const gilt={color:0xffbb66,kind:'zinc',glow:-1.1}
const shade={color:0xe6996a,kind:'iron',glow:-.42}
const corona={color:0xffd783,kind:'ceramic',glow:-2.2}
const enamel={color:0x763e53,kind:'ceramic'}

// Intrados, lit edge, two planes of folded metal and the spandrel.
// These follow the same arches inside and out. The archway is open
// across the width of the tower, in both directions.
function pier(b,arch) {
  const archPath = [[8,352],...arch]
  const edge = (z,w=0)=>archPath.map(([x,y],i)=>[
    x*(1+w/8),y+[0,0,.2,.6,1.17,1.56][i]*w,z
  ])
  const foot=edge(12)
  const step=edge(15.025)
  const gilded=edge(15.13,.78)
  const rolled=edge(15.23,1.74)
  const margin=edge(15,2.29)
  const outside=[
    [12,352,15],[12,373,15],[12,386,15],
    [12,392,15],[10,396,15],[0,396,15]
  ]
  ribbon(b,foot,step,rose)
  ribbon(b,step,gilded,corona)
  ribbon(b,gilded,rolled,gilt)
  ribbon(b,rolled,margin,copper)
  ribbon(b,margin,outside,mulberry)
  b.tri(outside[3],[12,396,15],outside[4],mulberry)

  // The inner faces of a corner pier and the back of the arch.
  b.quad([8,352,8],[8,352,12],[8,390,12],[8,390,8],blue)
  for(let i=2;i<foot.length;i++) b.tri(foot[i-1],foot[i],[8,390,12],blue)
}

// The shoulders are a continuation of the corner piers below the arch.
// Long opposing folds catch the sky on one edge and the sun on the other.
function standards(draw) {
  draw(Infinity,b=>around(b,()=>{
    panel(b,-1.35,352,1.35,405,.12,ink)
    pair(b,()=>{
      const heights=[262,341,356,386,406]
      const reed=(offset,z)=>heights.map((y,i)=>[
        [2.12,2.04,1.8,1.62,2.06][i]-offset*[.06,.79,1.14,1.52,1][i],y,z
      ])
      const ridge=reed(.44,.24)
      ribbon(b,reed(.99,.15),ridge,brass)
      ribbon(b,ridge,reed(0,.14),shade)
    })
    panel(b,-.28,352,.28,406,.232,amber)
  },27*Math.SQRT1_2,true))
  draw(Infinity,b=>around(b,()=>{
    pair(b,()=>{
      const foot=[10.33,314,.08], knee=[11.19,373,.26], cap=[11.97,406,.09]
      b.tri(foot,knee,[8,352,.23],copper)
      b.tri(foot,[12,352,.14],knee,shade)
      b.tri(knee,[12,352,.14],cap,shade)
      b.quad([6.2,396,.12],knee,cap,[9.43,405,.217],plating)
      b.tri([0,394.02,.17],[6.2,396,.12],[9.43,405,.217],enamel)
    })
    b.rod([0,395.54,.182],[0,395.54,.282],1.33,gilt,12,1.21)
  },15))
  draw(317,b=>around(b,()=>{
    for(let i=0;i<16;i++) {
      const screen=(j,r)=>[r*Math.cos(j*Math.PI/8),395.54+r*Math.sin(j*Math.PI/8),.298]
      b.quad(screen(i,1.035),screen(i+1,1.035),screen(i+1,.68),screen(i,.68),i%2?enamel:plating)
    }
    pair(b,()=>{
      // The fanlight in the lobby becomes a row of gilded sunbeams
      // across two storeys of the restaurant above the open arch.
      for(const [x,width,finish] of [[.8,.63,gilt],[2.85,.46,rose],[5.15,.58,gilt]]) {
        b.tri([.07,395.65,.113],[x+width,404,.13],[x,404,.13],finish)
      }
      b.quad([0,394.28,.237],[.65,394.84,.237],[9.94,404,.24],[8.5,404,.24],copper)
      b.tri([.54,395.36,.253],[8,404,.253],[7.4,404,.253],gold)
      b.tri([8.79,380,.163],[10.75,391.6,.235],[6.41,392.64,.19],copper)
      b.tri([8.83,382,.23],[9.58,391.21,.253],[8.6,390.91,.23],rose)
      b.tri([11.24,352,.235],[11.71,388.61,.227],[10.85,384,.23],gold)
    })
  },15))
}

function lining(draw,arch) {
  const path=[[8,352],...arch]
  const reveal=(z,step)=>path.map(([x,y],i)=>[
    x*(1-step/8),y-[0,0,.2,.5,.8,1][i]*step,z
  ])
  draw(317,b=>around(b,()=>pair(b,()=>{
    ribbon(b,reveal(12.06,0),reveal(12.42,.163),blue)
    ribbon(b,reveal(12.42,.163),reveal(12.67,.16),gold)
    ribbon(b,reveal(12.67,.16),reveal(13.13,0),brass)
    ribbon(b,reveal(14.22,0),reveal(14.65,.192),copper)
    ribbon(b,reveal(14.65,.192),reveal(14.95,0),pearl)
    const rod=(z,dx,top,color)=>{
      const x=8-dx
      b.quad([8,352,z-.22],[x,352,z],[x,top,z],[8,top,z-.22],color)
      b.quad([x,352,z],[8,352,z+.22],[8,top,z+.22],[x,top,z],rose)
    }
    rod(8.31,.187,390,brass)
    rod(11.56,.17,390,teal)
  })))
  draw(126,b=>around(b,()=>pair(b,()=>{
    const wire=(z,w,finish)=>{
      ribbon(b,reveal(z,.032),reveal(z+w,.032),finish)
    }
    wire(13.19,.08,ink)
    wire(13.54,.17,mulberry)
    wire(14.03,.1,brass)
    for(const [y,t] of [[352,.45],[354.52,.13],[359,.21],[370,.54]]) {
      b.quad([7.936,y,8],[7.936,y,15],[7.936,y+t,15],[7.936,y+t,8],y===352 ? ink : copper)
    }
    for(const z of [8.76,11.08]) {
      b.tri([7.945,355.25,z],[7.945,386.8,z+.49],[7.945,386.8,z-.47],blue)
      b.tri([7.917,358,z],[7.917,388,z+.18],[7.917,388,z-.18],gold)
    }
  })))
}

function vault(draw,wall,arch) {
  draw(Infinity,b=>{
    around(b,()=>pair(b,()=>pier(b,arch)))
    around(b,()=>panel(b,-1.5*Math.SQRT2,352,1.5*Math.SQRT2,404,0,rose),
      27*Math.SQRT1_2,true)
    capFace(b,15,27,390,ink,true)
  })
  wall(15,0,0,24,396,404,{type:'glass',color:0x593855,cols:12,rows:2,xFill:.9,yFill:.81})
  draw(Infinity,b=>{
    mould(b,[
      [15,27,349],[15.22,27.31,349.67,blue],
      [15.22,27.31,351.07,copper],[15.22,27.31,351.53,gold],[15,27,352,brass]
    ])
    mould(b,[
      [15,27,404],[15.23,27.32,404.75,copper],
      [15.23,27.32,405.44,corona],[15,27,406,pearl]
    ])
    capFace(b,15,27,406,terrazzo)
  })
}

function shoulders(draw,ribs) {
  draw(Infinity,b=>around(b,()=>{
    for(let i=1;i<ribs.length;i++) {
      const [lo,z,back,w]=ribs[i-1], [hi,next,end,u]=ribs[i]
      const inner=(back+end)/2
      if(i>1) {
        const lip=(back+ribs[i-2][2])/2
        b.quad([-w,lo,inner],[w,lo,inner],[w,lo,lip],[-w,lo,lip],blue)
      }
      b.quad([-w,lo,z],[w,lo,z],[u,hi,z],[-u,hi,z],i%2 ? shade : plating)
      b.quad([w,lo,inner],[-w,lo,inner],[-u,hi,inner],[u,hi,inner],blue)
      b.quad([-u,hi,z],[u,hi,z],[u,hi,next],[-u,hi,next],pearl)
      pair(b,()=>{
        b.quad([w,lo,z],[w,lo,inner],[u,hi,inner],[u,hi,z],i<3 ? copper : mulberry)
        b.quad([w+.07,lo,z],[w+.07,lo,z-.69],[u+.07,hi,next-.69],[u+.07,hi,next],corona)
      })
    }
  },0,true))
  draw(302,b=>around(b,()=>{
    for(let i=1;i<ribs.length;i++) {
      const [lo,z,,w]=ribs[i-1], [hi,next,,u]=ribs[i]
      panel(b,-u*.77,lo,u*.77,hi-.28,z+.058,ink)
      panel(b,-u*.139,lo,u*.139,hi-.28,z+.119,i>4?amber:gold)
      panel(b,-u,hi-.29,u,hi-.05,z+.152,brass)
      pair(b,()=>{
        b.tri([.17*w,lo,z+.12],[u*.84,hi-.28,z+.14],[.38*u,hi-.28,z+.12],rose)
        b.quad([w+.06,lo,z-.81],[w+.06,lo,z-1.63],[u+.06,hi,next-1.63],[u+.06,hi,next-.81],rose)
      })
    }
  },0,true))
  draw(149,b=>around(b,()=>{
    for(let i=1;i<ribs.length;i++) {
      const [lo,z,back,w]=ribs[i-1], [hi,next,end,u]=ribs[i]
      const inner=(back+end)/2, rise=hi-lo
      const tread=u*.82
      floor(b,-tread,next+.14,tread,z-.19,hi+.022,blue)
      floor(b,-tread,z-.32,tread,z-.26,hi+.036,brass)
      panel(b,u,lo+rise*.32,-u,hi-.47,inner-.1,ink)
      b.quad([u,hi-.56,inner-.137],[-u,hi-.56,inner-.137],
        [-u,hi-.37,inner-.137],[u,hi-.37,inner-.137],gold)
      pair(b,()=>{
        const edge=(v,y,t)=>[v+.025,y,t]
        b.quad(edge(w,lo,inner+.61),edge(w,lo,inner+.22),
          edge(u,hi,inner+.22),edge(u,hi,inner+.61),teal)
        b.tri(edge(w,lo,z-.81),edge(w,lo,z-1.56),edge(u,hi,next-.76),plating)
        b.quad([u*.48,hi-.67,z+.156],[u*.79,hi-.67,z+.156],
          [u*.79,hi-.54,z+.156],[u*.48,hi-.54,z+.156],brass)
      })
    }
  },0,true))
}

function towerTop(draw,wall) {
  for(const diag of [false,true]) {
    const w=diag ? 3.2*Math.SQRT2 : 5.2
    wall(diag ? 8.4*Math.SQRT1_2 : 5.8,diag ? pi4 : 0,0,w,406,414.75,
      {type:'glass',color:0x46384e,cols:3,rows:2,xFill:.77,yFill:.71})
  }
  draw(Infinity,b=>{
    mould(b,[
      [5.8,8.4,414.75],[6,8.68,415.6,amber],[5.7,8.26,416,brass]
    ])
    capFace(b,5.7,8.26,416,copper)
    mould(b,[
      [2.28,3.66,416],[1.86,3.12,429.5,brass],
      [2.02,3.22,430,gold],[2,2*Math.SQRT2,430,rose]
    ])
  })
  beacon(draw)
}

export function crown(wall,draw,arch,ribs) {
  vault(draw,wall,arch)
  lining(draw,arch)
  standards(draw)
  towerTop(draw,wall)
  shoulders(draw,ribs)
  entrances(draw,352,8,false,true)
  entrances(draw,406,5.8)
}
