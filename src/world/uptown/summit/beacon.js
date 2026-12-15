import { mastScale } from './perch.js'
import {
  ink, blue, brass, copper, rose, pearl, teal, gold, honey,
  around, pair, mould, panel, floor
} from './trim.js'

const nickel={kind:'iron',color:0xd9af92}
const coal={kind:'iron',color:0x342b41}

// The service ladder breaks at each collar. Its stiles follow the
// slight taper of the steel housing.
function ladder(b,base,height,r,fall,steps) {
  const spacing=height/steps
  const at=(x,i)=>[x,base+i*spacing,r-fall*i/steps]
  for(const x of [-.254,.254]) {
    b.rod(at(x,0),at(x,steps),.037,brass,5,.037,false)
  }
  for(let i=1;i<=steps;i++) b.rod(at(-.254,i),at(.254,i),.019,i%7?nickel:rose,4,.019,false)
}

function aerial(draw) {
  draw(92,b=>{
    ladder(b,416.23,13.24,2.32,.32,39)
    ladder(b,430.14,14.819,2.05*mastScale+.108,.047*mastScale,44)
    ladder(b,446.072,13.169,2.05*mastScale+.109,.037*mastScale,39)
  })
}

function base(draw) {
  draw(291,b=>{
    around(b,()=>{
      b.quad([-1.15,416,2.306],[1.15,416,2.306],[.9,429.32,1.938],[-.9,429.32,1.938],ink)
      pair(b,()=>{
        b.quad([.81,416,2.315],[1.17,416,2.315],[.927,429.34,1.97],[.61,429.34,1.97],rose)
        b.tri([.72,416.36,2.317],[.632,429.24,1.982],[.45,429.24,1.982],gold)
      })
    })
    around(b,()=>{
      b.quad([-.38,416,2.431],[.38,416,2.431],[.21,428,2.33],[-.21,428,2.33],copper)
    },0,true)
  })
  draw(129,b=>{
    around(b,()=>{
      for(let i=0;i<9;i++) {
        const y=417.1+i*.26, r=2.314-i*.0064
        panel(b,-.776,y,.776,y+.107,r,blue)
      }
      const l=[-.603,421,2.185], r=[.603,421,2.185], p=[0,427.93,2.007]
      b.tri(l,r,p,copper)
      b.tri([-.31,421.2,2.19],[.31,421.2,2.19],[0,427,2.038],brass)
    })
    mould(b,[
      [4.9,7.15,416.027],[4.45,6.54,416.033,blue],[4.29,6.3,416.041,brass],
      [2.4,3.91,416.039,coal]
    ])
    around(b,()=>floor(b,-.68,2.5,.68,4.18,416.054,copper))
  })
}

function lantern(draw) {
  draw(281,b=>{
    mould(b,[
      [5.8,8.4,409.98],[6.018,8.71,410.21,blue],
      [6.018,8.71,410.54,copper],[5.8,8.4,410.73,brass]
    ])
    for(const diag of [false,true]) around(b,()=>pair(b,()=>{
      const w=diag?2.23:2.56
      b.quad([w-.35,406,.05],[w-.14,406,.22],[w-.14,415,.22],[w-.35,415,.05],diag ? teal : pearl)
      b.quad([w-.14,406,.22],[w,406,.03],[w,415,.03],[w-.14,415,.22],copper)
      panel(b,w-.31,411.25,w-.18,414.04,.234,gold)
    }),diag?8.4*Math.SQRT1_2:5.8,diag)
  })
  draw(120,b=>around(b,()=>{
    panel(b,-1.84,406.12,1.84,406.36,.104,blue)
    pair(b,()=>{
      panel(b,.707,406,.843,414.92,.137,rose)
      panel(b,.72,411.9,.778,414.53,.16,honey)
      b.tri([0,410.71,.148],[1.64,414.72,.149],[1.32,414.76,.148],brass)
    })
  },8.4*Math.SQRT1_2,true))
}

export function beacon(draw) {
  lantern(draw)
  base(draw)
  aerial(draw)
}
