import { ground, pi, turn, steel, iron, brass, coal, warm, stone,
  pole, flat, wall, arc, oval, pave, understory } from './site.js'
import { rng } from '../../batch.js'
import { uv } from './atlas.js'
import { bag, cones, drain, chalkMarks } from './traces.js'
import { fence, sign, bin, bunting } from './furniture.js'

const white=0xf3dfbf
const homeRed=0x9e4738
const blue=0x34757c

function pitch(s) {
  s.view(Infinity,b=>{
    flat(b,28,.076,27,30,44,0x517e56)
    for(let i=0;i<10;i++) flat(b,28,.124,9+i*4,25,4,i%2===0?0x6d914f:0x5e8956)
  })
  s.paint(125,b=>{
    for(let i=0;i<10;i++) for(let j=0;j<5;j++) flat(b,18+j*5,.146,9+i*4,5,4,i%2===0?0x779e5c:0x679660,'lawn')
  })
  s.view(240,b=>{
    for(const x of [15.5,40.5]) flat(b,x,.178,27,.149,40,white)
    for(const z of [7,27,47]) flat(b,28,.179,z,25,.144,white)
    arc(b,28,.182,27,3.24,.147,white,24)
    for(const side of [-1,1]) {
      const z=27+side*20
      for(const x of [22,34]) flat(b,x,.178,z-side*2.8,.14,5.6,white)
      flat(b,28,.179,z-side*5.6,12,.141,white)
      for(const x of [26,30]) b.box(x,1.226,z,.144,2.28,.142,white)
      b.box(28,2.4,z,4.16,.15,.146,white)
    }
  })
  s.view(125,b=>{
    oval(b,28,.209,27,.157,.157,white,8)
    for(const side of [-1,1]) {
      const z=27+side*20
      oval(b,28,.201,z-side*4.15,.156,.156,white,8)
      arc(b,28,.186,z-side*4.15,3.15,.129,white,16,side===1?pi-1.06:-1.06,side===1?pi+1.06:1.06)
      for(const x of [15.5,40.5]) {
        const inward=side===-1 ? x>28 : x<28
        const a=(side===-1 ? 0 : pi) - (inward?turn:0)
        arc(b,x,.19,z,.85,.113,white,7,a,a+turn)
      }
      for (const x of [26,30]) {
        b.beam([x,2.36,z],[x,2.31,z+side*.8],.052,.061,white)
        b.beam([x,2.31,z+side*.8],[x,.18,z+side*1.43],.052,.061,white)
      }
    }
  })
  for(const side of [-1,1]) {
    const z=27+side*20
    s.block(28,1.25,z+side*1.22,4.11,2.35,.48)
    for(const x of [26,30]) s.block(x,1.25,z+side*.53,.13,2.35,1.23)
    s.paint(125,b=>{
      b.push(28,0,z,side===1 ? 0 : pi)
      // Fold the rear mesh down the diagonals from the hoop to the turf.
      for(let j=0;j<4;j++) {
        const x=j-2
        b.quad([x,.173,1.423],[x+1,.173,1.423],[x+1,2.315,.802],[x,2.315,.802],0xe9e0bf,uv.fence)
        flat(b,x+.5,2.322,.4,1,.8,0xe9e0bf,'fence')
      }
      for(const x of [-2,2]) b.quad([x,.171,0],[x,.171,1.425],[x,2.315,.803],[x,2.315,0],0xe9e0bf,uv.fence)
      b.pop()
    })
  }
}

// The same seven rakes and pitch are used for the concrete, seats, collision
// and occupied spaces. Three gangways climb between two banks of folded seats.
function stand(s,side) {
  const x=28+side*21.4, z=27, yaw=-side*turn
  const accent=side===-1?homeRed:blue
  const rear = side===-1 ? [.45,3.78] : [52.22,55.55]
  s.p.mass(rear[0],10.7,rear[1],43.3,ground+7.42,'mill',0x894838,
    {roof:false,trim:false,mural:false,shop:false,ledge:false,accent})
  const rowDepth=.88, rise=.355
  for (let j=0;j<7;j++) {
    const h=.147+(j+1)*rise
    s.p.solid(x-side*(3.05-j*rowDepth),ground+h*.5,z,30,h,rowDepth,{yaw,tag:'prop',grip:false})
  }
  s.solid(x-side*.1,8.21,z,32.85,.38,9.9,yaw)
  for (const u of [-14.6,0,14.6]) s.block(x+side*2.45,4.9,z+side*u,.24,6.65,.24)
  for (const [row,u,count] of side===-1 ? [[2,6.54,6],[4,-8.55,4]] : [[1,-5.87,3],[4,9.22,5]]) {
    const h=.147+(row+1)*rise
    s.person(x-side*(3.05-row*rowDepth),z+side*u,yaw,'spectators',h,{seatHeight:.435,spacing:.67,count})
  }
  s.view(Infinity,b=>{
    b.push(x,0,z,yaw)
    for(let j=0;j<7;j++) {
      const h=.147+(j+1)*rise, v=3.05-j*rowDepth
      wall(b,0,h*.5,v+rowDepth*.5,30,h,stone(0x88776f))
      flat(b,0,h,v,30,rowDepth,stone(0xb59b7e))
      for(const u of [-15,15]) {
        b.push(u,0,v,turn)
        wall(b,0,h*.5,0,rowDepth,h,0x73605c)
        b.pop()
      }
    }
    b.box(0,8.22,.1,32.88,.33,9.9,steel(0x587372))
    b.box(0,7.896,4.76,32.88,.42,.28,steel(accent))
    b.pop()
  })
  s.view(240,b=>{
    b.push(x,0,z,yaw)
    for(let j=0;j<7;j++) {
      const h=.147+(j+1)*rise, v=3.05-j*rowDepth
      for (const u of [-7.88,7.88]) {
        flat(b,u,h+.435,v,12.73,.452,accent)
        wall(b,u,h+.654,v-.23,12.73,.44,accent)
      }
    }
    b.pop()
  })
  s.view(87,b=>{
    b.push(x,0,z,yaw)
    for(let j=0;j<7;j++) {
      const h=.147+(j+1)*rise, v=3.05-j*rowDepth
      for (const u of [-7.88,7.88]) {
        b.box(u,h+.326,v-.107,12.68,.204,.193,steel(coal))
        flat(b,u,h+.019,v-.06,12.68,.68,0x635562)
        for(let i=-9;i<=9;i++) {
          const center=u+i*.67
          const style = {kind:'paint',color:accent,ao:.75+((i+j+10)%4)*.086}
          wall(b,center,h+.645,v-.186,.581,.411,style)
          flat(b,center,h+.458,v,.571,.457,style)
          wall(b,center,h+.433,v+.226,.557,.062,style)
        }
      }
      for (const u of [-14.56,0,14.56]) {
        b.box(u,h-.088,v+.66,u===0?2.74:1.07,.17,.427,stone(0xb6997c))
        flat(b,u,h+.036,v+.397,u===0?2.74:1.07,.063,0xe8b85e)
      }
    }
    b.pop()
  })
  s.view(125,b=>{
    b.push(x,0,z,yaw)
    for(let j=-4;j<=4;j++) {
      const u=j*3.99
      b.box(u,7.81,.04,.16,.47,9.71,steel(iron))
      b.beam([u,6.24,-2.71],[u,7.72,4.76],.14,.15,steel(accent))
      for(let i=0;i<5;i++) {
        b.beam([u,6.29+i*.29,-2.69+i*1.49],[u,7.71,-1.93+i*1.49],.07,.073,steel(iron))
      }
      if (j%2===0) b.box(u,7.498,3.4,.151,.09,1.76,warm)
      flat(b,u,8.41,.11,.095,9.82,steel(0x738681))
    }
    for(const u of [-14.6,0,14.6]) {
      b.box(u,5.28,-2.45,.23,5.55,.24,steel(patinaTrim))
      for (const edge of [-1,1]) {
        b.beam([u+edge*.44,1.31,3.31],[u+edge*.44,3.43,-2.39],.076,.076,steel(iron))
        for(let j=0;j<4;j++) b.box(u+edge*.44,.841+j*.706,3.07-j*1.76,.062,.99,.066,steel(iron))
      }
    }
    b.pop()
  })
  s.view(70,b=>{
    b.push(x,0,z,yaw)
    for(let j=0;j<7;j++) {
      const h=.147+(j+1)*rise,v=3.05-j*rowDepth
      for(const u of [-7.88,7.88]) for(let i=-9;i<=9;i++) {
        const center=u+i*.67
        wall(b,center,h+.764,v-.173,.163,.052,0x2c3442)
        wall(b,center+.244,h+.624,v-.163,.023,.29,0xc28d70)
      }
    }
    // The occasional coat and snack carton are still on the benches.
    for(const [row,u] of [[0,-8.31],[2,3.18],[5,7.9],[6,-5.4]]) {
      const h=.147+(row+1)*rise,v=3.05-row*rowDepth
      b.box(u,h+.532,v,.34,.184,.383,{kind:'cloth',color:row===5?0xd0a445:0x353647})
      pole(b,u+.44,v+.24,h,.19,.057,0xbd4a3c,6,.063)
    }
    b.pop()
  })
}
const patinaTrim=0x42656b

function lights(s,x,z) {
  const yaw=Math.atan2(28-x,27-z)
  const head=25.1
  s.solid(x,head*.5,z,.51,head,.51,yaw)
  s.solid(x,head,z,4.77,2.16,.72,yaw)
  s.view(Infinity,b=>{
    b.push(x,0,z,yaw)
    pole(b,0,0,.05,head,.342,steel(0x756d6b),6,.13,false)
    b.box(0,head,0,4.77,2.16,.52,steel(coal))
    b.pop()
  })
  s.view(240,b=>{
    b.push(x,0,z,yaw)
    for(let i=-2;i<=2;i++) for(const j of [-.5,.5]) {
      wall(b,i*.897,head+j,.312,.716,.728,{kind:'light',color:0xf1d7a1,glow:-1.84})
    }
    b.pop()
  })
  s.view(125,b=>{
    b.push(x,0,z,yaw)
    pole(b,0,0,.05,1.12,.52,stone(0x8a7973),8,.46)
    pole(b,0,0,1.12,.22,.439,steel(iron),7,.4)
    b.box(0,head-1.21,-.64,5.11,.161,1.58,steel(iron))
    for(const u of [-1.98,1.98]) b.beam([0,head-3.2,0],[u,head-1.24,-.92],.107,.11,steel(iron))
    b.pop()
  })
  s.view(70,b=>{
    b.push(x,0,z,yaw)
    for(let i=-2;i<=2;i++) for(const j of [-.5,.5]) {
      b.rod([i*.897,head+j,.36],[i*.897,head+j,.578],.351,steel(0x938979),8,.407,false)
      b.rod([i*.897,head+j,.38],[i*.897,head+j,.473],.325,warm,8)
    }
    for (const u of [-.206,.206]) b.box(u,(head+2.4)*.5,-.38,.032,head-5.21,.036,steel(coal))
    for(let j=0;j<56;j++) wall(b,0,5.28+j*.332,-.38,.451,.034,steel(iron))
    b.pop()
  })
}

function gameDay(s) {
  // Rolled banners at the gate are nested inside the rigid scoreboard gantry.
  // One side still wears the home colors after full time.
  s.view(125,b=>{
    for(const y of [6.064,11.284]) {
      b.box(28,y,51,14.272,.195,.844,steel(0x516064))
      b.box(28,y,50.523,14.375,.086,.178,steel(0xc98349))
    }
    for(const side of [-1,1]) {
      b.beam([28+side*5.5,3.89,51],[28+side*2.179,6.14,51],.182,.213,steel(iron))
      b.box(28+side*6.747,8.756,50.543,.197,5.197,.39,steel(0x96513c))
      for(const u of [-.46,.46]) b.box(28+side*5.5+u,4.758,51.398,.047,2.468,.08,steel(iron))
      for(let j=0;j<=6;j++) b.box(28+side*5.5,3.687+.361*j,51.41,.927,.036,.074,steel(iron))
      b.box(28+side*5.5,.635,51,.724,1.168,.626,stone(0x8c6d5b))
      for(let i=0;i<6;i++) {
        b.box(28+side*(.462+i*1.109),11.289,50.401,.434,.116,.077,warm)
      }
      b.box(28+side*2.19,4.899,51.114,4.44,.148,.387,steel(0x985344))
    }
    for(let j=0;j<8;j++) {
      const u=23.921+j*1.173
      b.tri([u,4.858,51.142],[u+.79,4.858,51.142],[u+.358,4.04,51.05],j%2?0xc55339:0xf7ca81)
    }
  })
  for(const side of [-1,1]) {
    const x=28+side*21.4,yaw=-side*turn
    s.paint(125,b=>{
      b.push(x,0,27,yaw)
      for(const [i,u] of [-11.24,-3.65,4.44,11.49].entries()) {
        // Cloth strips span the upper windows and sag on their own ties.
        const w=i%2?3.96:4.27
        const fleece={color:0xffecd4,kind:'cloth',glow:-.49}
        const name=side===-1?['league','line','tin','pear'][i]:['club','bread','dock','league'][i]
        b.quad([u-w*.5,4.348,-2.639],[u+w*.5,4.199,-2.57],[u+w*.515,5.671,-2.678],[u-w*.515,5.736,-2.678],fleece,uv[name])
      }
      b.pop()
    })
    s.view(95,b=>{
      b.push(x,0,27,yaw)
      for(const u of [-11.24,-3.65,4.44,11.49]) {
        b.box(u,5.778,-2.669,4.673,.067,.084,steel(brass))
        b.box(u,6.261,-2.392,1.244,.141,.189,warm)
      }
      const random=rng(47+side)
      for(let j=0;j<20;j++) {
        const u=-15.86+j*1.624
        flat(b,u,8.435,.061,.066,9.831,steel(j%2?0x778783:0x486162))
        const v=random()*7-3.71
        if(j%4===0) {
          flat(b,u+.61,8.437,v,1.047,1.948,steel(0x506669))
          flat(b,u+.612,8.454,v,.986,1.87,steel(0x6a817d))
        }
        for(const z of [-4.663,4.774]) flat(b,u,8.482,z,.139,.137,steel(0xb48f6a))
      }
      b.box(0,8.428,4.998,32.893,.213,.183,steel(iron))
      for(let j=0;j<12;j++) {
        const u=-14.335+j*2.599
        wall(b,u,7.823,4.929,1.596,.062,side===-1?0xd88752:0x9cc2ac)
      }
      b.pop()
    })
  }
  for (const side of [-1,1]) {
    const z=27+18.871*side
    chalkMarks(s,28,z,5.823,2.304,.169,0x82714a,74)
    s.view(70,b=>{
      const r=rng(11763+side)
      for (let j=0;j<19;j++) {
        const x=26.138+r()*3.76,v=z+.492-r()*1.2
        b.tri([x,.158,v],[x+.526,.158,v+.17],[x+.132,.159,v+.31],j%2?0x8c8d52:0x82844c)
      }
    })
  }
  bag(s,14.09,21.871,1.4,.094)
  bag(s,41.888,33.454,-1.67,.094)
  cones(s,14.184,20.69,1.47)
  cones(s,41.591,34.66,-1.404)
  drain(s,11.69,35.22,turn,.128)
  drain(s,44.24,20.82,turn,.128)
}

export function stadium(s) {
  for(const [x,z] of [[22.14,17.04],[33.86,36.96]]) s.p.light(x,ground+10.4,z,26.7,0xffedc3,.76)
  s.court(28,27,36.82,44,.138)
  s.view(125,b=>{
    for(const x of [11.3,44.7]) {
      flat(b,x,.122,27,3.421,44,stone(0x95796b))
      for(let j=-10;j<=10;j++) flat(b,x,.132,27+j*2.092,3.421,.033,stone(0x705a53))
      for(const v of [11.7,27,42.3]) flat(b,x,.149,v,2.717,.138,0xebbb66)
    }
  })
  pave(s,0x897569)
  understory(s,'grate')
  pitch(s)
  gameDay(s)
  for(const side of [-1,1]) {
    s.zone(side)
    stand(s,side)
  }
  s.zone()
  for(const x of [11,45]) for(const z of [4.2,49.8]) {
    s.zone(x<28?-1:1)
    lights(s,x,z)
  }
  s.zone()
  for(const x of [13,43]) {
    fence(s,x,5,x,24.8,2.05,0x374856,true)
    fence(s,x,29.2,x,49,2.05,0x374856,true)
  }
  for(const z of [5,49]) fence(s,13,z,43,z,3.65,0x31404f,true)
  for(const x of [22.5,33.5]) {
    s.solid(x,5.07,51,.3,10.11,.3)
    s.view(Infinity,b=>b.box(x,5.07,51,.306,10.11,.306,steel(iron)))
  }
  s.solid(28,8.65,51,13.9,5,.64)
  s.view(Infinity,b=>b.box(28,8.65,51,13.9,5,.64,steel(coal)))
  sign(s,28,8.68,50.56,pi,11.9,4.29,'score',true)
  sign(s,28,8.61,51.45,0,11.6,4.15,'league',true)
  sign(s,28,2.34,4.87,pi,4.61,1.88,'league')
  bunting(s,[11,13.5,4.2],[45,13.5,4.2],true)
  bin(s,10.81,8.5)
  bin(s,45.57,45.7)
  s.person(30.6,32.12,pi,'football',.146)
  s.person(25.7,20.65,.4,'football',.146)
  s.talk(18,2.31,turn)
}
