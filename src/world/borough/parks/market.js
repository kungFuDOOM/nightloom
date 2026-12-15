import { Matrix4 } from 'three'
import { drain, circular } from './traces.js'
import { rng } from '../../batch.js'
import { ground, pi, tau, turn, coal, iron, chalk, brass, patina, steel, timber, stone, warm,
  flat, wall, oval, arc, pole, clump, pave, understory, bed } from './site.js'
import { bench, bin, lamp, fence, board, sign, bunting } from './furniture.js'

const red=0xb64b37
const cream=0xebcf99
const oldIron=steel(0x394854)

function keg(b,x,y,z) {
  pole(b,x,z,y,.68,.208,steel(0x8d8583),9)
  for(const h of [.019,.307,.635]) pole(b,x,z,y+h,.04,.223,steel(0x5f666e),9,.223,false)
}

function parasol(s,x,z,color) {
  s.disc(x,z,1.34,1.14)
  // The outer disc follows the cloth hem. Inset the inner steps by the
  // foot radius so contact moves up the cone just under each footfall.
  for (let i=0;i<4;i++) {
    const r=i===0?2.16:1.78-.55*i
    s.p.solid(x,ground+2.45+.19*i,z,2*r,.1,2*r,{r,tag:'awning',grip:false})
  }
  s.contact(x,z,2.48,2.43,0,.03,.628)
  s.view(240,b=>{
    pole(b,x,z,2.39,.71,2.236,{kind:'cloth',color},10,.108,false)
    pole(b,x,z,.031,3.2,.053,timber(0x855238),5)
  })
  s.view(99,b=>{
    pole(b,x,z,.81,.107,1.05,timber(0xbc7f52),10)
    pole(b,x,z,.06,.75,.21,steel(coal),7)
    for(let i=0;i<10;i++) {
      const a=tau*i/10, t=tau*(i+1)/10
      const at=(theta,h,r)=>[x+r*Math.sin(theta),h,z+r*Math.cos(theta)]
      const c={kind:'cloth',color:i%2?cream:color}
      if (i%2) b.quad(at(a,2.43,2.236),at(t,2.43,2.236),at(t,3.137,.105),at(a,3.137,.105),c)
      b.quad(at(a,2.404,2.236),at(t,2.404,2.236),at(t,2.15,2.236),at(a,2.15,2.236),c)
    }
    for(let i=0;i<4;i++) {
      b.push(x,0,z,i*turn+.31)
      b.box(0,.482,1.347,.481,.069,.477,timber(0xad7648))
      b.box(0,.832,1.534,.487,.257,.074,timber(0x965e3f))
      b.box(0,.267,1.347,.156,.41,.164,oldIron)
      b.pop()
    }
  })
  s.view(70,b=>{
    for(let i=0;i<10;i++) {
      const a=tau*i/10
      b.rod([x,3.049,z],[x+Math.sin(a)*2.22,2.375,z+Math.cos(a)*2.22],.022,oldIron,4,.022,false)
    }
    for (let i=0;i<4;i++) {
      b.push(x,0,z,i*turn+.31)
      for(const side of [-1,1]) b.box(.202*side,.626,1.534,.038,.48,.039,oldIron)
      b.box(0,.914,1.534,.465,.03,.081,timber(0xc4915a))
      if(i===0 || i===1) {
        oval(b,.024,.93,.613,.228,.228,0xf4dcb0,10)
        b.box(.017,.989,.624,.24,.093,.132,0xe5a05b,.36)
        b.box(.015,.989,.621,.263,.041,.149,0x9d4536,.36)
        pole(b,.382,.527,.92,.224,.064,0xc64e3d,7,.087)
        pole(b,.382,.527,1.138,.023,.094,cream,8)
        b.rod([.382,1.15,.527],[.397,1.253,.563],.009,0xf6dfac,4)
      }
      b.pop()
    }
  })
}

function crane(s) {
  const beam=steel(0x3a4555), wear=steel(0x985135), yellow=steel(0xc9833b)
  for (const x of [14,42]) {
    s.solid(x,16.67,26,.981,1.21,27.94)
    s.view(Infinity,b=>b.box(x,16.67,26,.981,1.21,27.94,beam))
    s.view(125,b=>{
      for (const v of [-.52,.52]) {
        b.box(x+v,17.14,26,.154,.19,28.23,wear)
        b.box(x+v,16.21,26,.153,.15,28.21,steel(0x715157))
      }
      b.box(x,17.47,26,.118,.262,28.02,steel(0x796f61))
      for(let j=0;j<14;j++) b.box(x,16.65,13.4+1.949*j,1.16,.853,.117,oldIron)
    })
    s.view(70,b=>{
      for(let j=0;j<39;j++) b.box(x,.06,1.57+j*1.346,1.92,.071,.289,timber(0x77594a))
    })
    for (const u of [-.536,.536]) {
      s.view(240,b=>b.box(x+u,.098,27,.114,.074,53,steel(0x6a5a51)))
      s.view(70,b=>{
        for(let j=0;j<39;j++) b.box(x+u*1.452,.12,1.57+j*1.346,.123,.049,.136,steel(coal))
      })
    }
    for(const z of [13.5,38.5]) {
      s.solid(x,8.35,z,1.162,16.53,1.33)
      s.view(Infinity,b=>{
        b.box(x,8.418,z,1.161,16.38,1.329,beam)
        b.box(x,1.164,z,1.758,2.21,1.897,stone(0x875952))
      })
      s.view(125,b=>{
        for(const u of [-.541,.541]) for (const v of [-.621,.621]) b.box(x+u,8.98,z+v,.188,13.966,.188,wear)
        for (const h of [2.08,4.13,8.27,12.41,15.684]) b.box(x,h,z,1.36,.193,1.485,beam)
        b.box(x,2.37,z,1.536,.239,1.689,yellow)
        b.box(x,2.576,z,1.393,.208,1.588,oldIron)
        const sx=x===14?1:-1, sz=z===13.5?1:-1
        b.beam([x,12.512,z],[x+sx*4.684,16.111,z],.322,.422,wear)
        b.beam([x,12.512,z],[x,16.03,z+sz*4.29],.321,.413,wear)
        b.box(x,4.34,z+sz*.764,.302,.288,.215,steel(0x394451))
        b.box(x,4.282,z+sz*.88,.214,.154,.123,warm)
      })
      s.view(70,b=>{
        const sz=z===13.5?1:-1
        for(const u of [-.281,.281]) b.box(x+u,9.46,z+sz*.892,.048,12.39,.06,oldIron)
        for(let j=0;j<33;j++) wall(b,x,3.447+j*.365,z+sz*.909,.54,.051,steel(0x87664b))
        for(let i=0;i<4;i++) {
          b.push(x,0,z,i*turn)
          for(const h of [1.92,4.13,8.29]) for(const u of [-.413,.413]) {
            wall(b,u,h,h<2?.978:.764,.089,.086,steel(0xb98b63))
          }
          b.pop()
        }
      })
    }
  }
  for(const z of [13.5,38.5]) {
    s.p.solid(28,ground+18.749,z,30.2,2.962,2.24,{tag:'crane'})
    s.view(Infinity,b=>{
      for(const y of [17.82,20.16]) b.box(28,y,z,30.36,.67,2.23,wear)
      for(let i=0;i<8;i++) {
        const u=13.24+i*3.67,v=u+3.67
        for(const d of [-1,1]) {
          const h=i%2===0?17.83:20.115
          const q=i%2===0?20.115:17.83
          b.quad([u,h-.223,z+d],[v,q-.223,z+d],[v,q+.223,z+d],[u,h+.223,z+d],beam)
        }
      }
    })
    s.view(125,b=>{
      for(const y of [17.484,18.19,19.91,20.471]) b.box(28,y,z,30.58,.104,2.438,steel(0x5b4646))
      for(let i=0;i<=8;i++) {
        const x=13.24+i*3.67
        for(const d of [-1,1]) {
          b.box(x,18.94,z+1.017*d,.183,2.416,.228,beam)
          b.box(x,20.942,z+1.035*d,.057,1.15,.06,steel(iron))
        }
        if(i<8) b.box(x+1.81,17.419,z,3.03,.084,.146,steel(0xc68245))
      }
      for(const d of [-1,1]) b.box(28,21.462,z+1.035*d,29.38,.062,.063,steel(iron))
    })
  }
  // The shuttle is parked out of the center. The empty cables are doubled
  // back around the guide sheaves and lashed clear of the tables.
  s.solid(20.784,20.941,13.5,4.23,1.32,3.097)
  s.solid(20.784,22.17,13.49,3.16,1.42,2.613)
  s.solid(20.82,14.012,13.501,3.33,.727,3.477)
  s.view(Infinity,b=>b.box(20.784,20.941,13.5,4.23,1.32,3.097,yellow))
  s.view(125,b=>{
    for(const x of [19.556,22.054]) {
      b.rod([x,20.671,11.66],[x,20.671,15.395],.51,steel(coal),10)
      b.rod([x,20.671,11.627],[x,20.671,15.445],.236,yellow,10)
      for(const z of [11.876,15.134]) b.rod([x,20.663,z],[x,13.989,z],.044,oldIron,5)
    }
    b.box(20.82,14.012,13.501,3.33,.727,3.477,wear)
    for(let i=0;i<8;i++) b.beam([19.242+i*.381,13.746,11.751],[19.502+i*.381,14.325,11.751],.143,.045,yellow)
    b.box(20.784,22.092,13.49,3.16,1.344,2.613,steel(0x7a513a))
    b.box(20.784,22.804,13.49,3.576,.163,3.045,steel(iron))
    for (const v of [-1.353,1.353]) {
      for(let i=-1;i<=1;i++) b.box(20.784+i*.919,22.167,13.49+v,.798,.827,.101,{kind:'glass',color:0x638e99})
    }
  })
  sign(s,29.45,18.96,12.096,pi,11.2,2.87,'dock',true)
  sign(s,28,18.94,39.927,0,9.78,2.8,'dock',true)
}

function trolley(s,x,z,angle) {
  s.block(x,1.12,z,2.8,2.15,1.4,angle)
  s.block(x,2.537,z,3.16,.135,2.046,angle)
  s.contact(x,z,2.41,1.31,angle)
  s.view(125,b=>{
    b.push(x,0,z,angle)
    b.box(0,.812,0,2.73,.923,1.335,steel(0xb7583d))
    b.box(0,1.299,0,2.98,.1,1.511,steel(0xb1a483))
    for (const u of [-1.037,1.037]) {
      b.box(u,1.902,0,.055,1.287,.057,steel(iron))
      b.rod([u,.352,-.739],[u,.352,.736],.301,0x322d35,9)
    }
    for(let j=0;j<8;j++) b.box((j-3.5)*.395,2.537,0,.394,.135,2.046,j%2===0?red:cream)
    b.box(-.597,1.633,-.147,.992,.602,.792,steel(0x84675b))
    b.pop()
  })
  s.paint(125,b=>{
    b.push(x,0,z,angle)
    wall(b,0,.846,.691,1.952,.706,0xffffff,x<28?'line':'soda')
    b.pop()
  })
  s.view(70,b=>{
    b.push(x,0,z,angle)
    for (let j=0;j<4;j++) {
      const u=.172+j*.183
      pole(b,u,.46,1.366,.247,.061,j%2?0xdba129:red,7)
      pole(b,u,.46,1.608,.089,.045,cream,6,.009)
    }
    for(let j=0;j<6;j++) b.rod([-.95+j*.132,1.951,-.394],[-.95+j*.132,1.951,.094],.047,0xb65a37,6)
    b.box(.887,1.453,-.28,.455,.26,.382,steel(iron))
    b.box(.887,1.593,-.28,.413,.102,.204,warm)
    b.pop()
  })
}

export function dryDock(s) {
  pave(s,0x866f6a)
  understory(s)
  s.p.mass(.66,26.2,10.78,42.99,ground+11.8,'mill',0x8b4d41,{shop:false,roof:false,mural:false,trim:false})
  s.p.mass(.88,27.82,3.27,30.5,ground+22.85,'blank',0x7e4036,{kind:'brick',base:ground+11.8,roof:false,mural:false,trim:false})
  sign(s,10.97,5.52,34.59,turn,8.69,1.844,'dock',true)
  s.view(125,b=>{
    for(let i=0;i<4;i++) {
      b.box(10.927,2.18,29.98+i*3.114,.315,4.19,.339,steel(iron))
      b.box(11.527,4.388,29.98+i*3.114,1.98,.122,3.114,steel(0x47615e))
    }
    b.box(2.074,22.72,29.16,2.728,.513,3.033,stone(0xa06f5b))
    for (const z of [26.68,27.22,41.8]) keg(b,11.34,.05,z)
  })
  s.zone('gantry')
  crane(s)
  s.zone()
  for(const z of [13.5,38.5]) {
    bunting(s,[14,6.55,z],[42,6.55,z])
    bunting(s,[14,8.95,z],[42,8.95,z],true)
  }
  bunting(s,[14,6.55,13.5],[42,6.55,38.5])
  bunting(s,[14,7.26,38.5],[42,7.26,13.5])
  for(const x of [20.34,35.66]) {
    s.zone(x)
    parasol(s,x,19.39,x<28?red:patina)
    parasol(s,x,30.18,x>28?red:0xc68642)
  }
  s.zone('trucks')
  trolley(s,34.76,43.73,pi)
  trolley(s,21.16,43.73,pi)
  s.zone('beds')
  // Flax beds and a low screen keep the grit off the tables when the
  // cranes on the adjacent waterfront are still working.
  for (const x of [20.24,35.76]) {
    bed(s,x,5.656,8.582,1.776,0x738a52,'reed',1.17,0x9f593e)
    bed(s,x,49.32,8.582,1.949,0x809451,'wild',.85,0x985d45)
    bench(s,x,7.578,0,false,0x946043)
  }
  s.zone()
  for(const z of [20,31]) bench(s,45.71,z,-turn,z===20)
  for(const z of [6,47]) lamp(s,43.14,z)
  bench(s,11.45,7.77,turn)
  fence(s,1.21,2.51,1.21,24,.94)
  bin(s,9.13,22.49)
  bin(s,40.88,42.18)
  s.walk([[17.15,9.42],[39.01,9.42],[39.01,35.47],[17.15,35.47]],3)
  s.talk(23.97,40.26,.92)
  s.person(34.29,42.17,0)
  s.person(13.04,33.03,-turn)
  drain(s,18.49,24.787)
  drain(s,37.42,27.49,turn)
  circular(s,24.78,41.48,.36)
  circular(s,36.59,29.51,-.76)
  s.view(95,b=>{
    // A reclaimed sliding door and a narrow hatch in the old mill.
    b.push(10.806,0,33.092,turn)
    b.box(0,1.872,0,3.389,3.693,.214,timber(0x514238))
    for(const u of [-1.885,1.885]) {
      b.box(u,1.952,.073,.235,3.746,.311,stone(0xae805d))
      b.box(u,3.602,.261,.402,.116,.638,steel(iron))
    }
    for(const u of [-.747,.747]) {
      b.box(u,1.842,.127,1.381,3.224,.117,steel(0x3e6264))
      b.box(u,2.402,.204,1.117,1.848,.071,{kind:'glass',color:0x587981})
      b.box(u,1.483,.286,1.262,.05,.13,steel(brass))
      b.box(u*.34,1.612,.292,.044,.832,.092,steel(0xd39452))
    }
    b.box(0,3.875,.633,4.516,.161,1.682,steel(0x9a673d))
    b.box(0,3.776,1.21,3.612,.052,.091,warm)
    b.pop()
  })
  // Short remnants of the old painted loading gauge on the paving.
  s.view(95,b=>{
    const rand=rng(8862)
    for(const x of [15.418,40.582]) for(let i=0;i<21;i++) {
      const z=2.834+i*2.476
      if(rand()<.19)continue
      flat(b,x,.07,z,.162,.65+rand()*.775,{kind:'paint',color:0xd39b57,ao:.71+rand()*.31})
    }
    for(const x of [14,42]) for(const z of [13.5,38.5]) {
      b.push(x,0,z)
      for(let j=0;j<4;j++) {
        b.push(0,0,0,j*turn)
        for(const u of [-.529,.529]) {
          wall(b,u,1.837,.954,.142,.132,steel(0x503e3c))
          wall(b,u,1.533,.955,.076,.476,0x824939)
        }
        b.pop()
      }
      b.pop()
    }
  })
}

const cloth = [0xb8513e,0x427765,0xd7914c,0x566d89,0xa34456]
const labels = [
  ['pear','pippin','cider'], ['veg','dill','farm'],
  ['bread','roll','grain'], ['jam','plum','fig']
]

function flowers(s,x,z) {
  s.block(x,.563,z,1.225,1.074,2.846)
  s.contact(x,z,1.409,2.413)
  s.view(95,b=>{
    b.push(x,0,z,turn)
    b.box(0,.616,0,2.716,.575,1.158,timber(0x8d4c3a))
    for (const edge of [-1,1]) {
      for(const h of [.369,.924]) b.box(0,h,edge*.582,2.797,.098,.073,timber(0xbf915c))
      b.rod([edge*1.016,.311,-.63],[edge*1.016,.311,.639],.302,steel(coal),9)
      b.box(edge*1.035,1.351,.419,.049,2.306,.071,steel(iron))
    }
    b.box(0,2.519,.419,2.216,.087,.105,steel(iron))
    for(let i=-2;i<=2;i++) pole(b,i*.515,.012,.938,.337,.161,steel(0x557876),7,.213)
    b.pop()
  })
  s.paint(95,b=>{
    for(let i=-2;i<=2;i++) {
      clump(b,x,1.21,z+i*.521,.523,.808,i%2?0x859653:0x68904c,i===0?'wild':'aster',i*2.41)
    }
    b.push(x,0,z,-turn)
    wall(b,0,2.267,-.393,1.91,.479,0xfff4d2,'flowers')
    b.pop()
  })
  s.view(70,b=>{
    const r=rng(11294)
    for(let i=0;i<28;i++) {
      const h=1.706+r()*.392
      const u=x+(r()-.5)*.609,v=z+(r()-.5)*2.416
      b.rod([x,1.187,v],[u,h,v],.012,0x5c7439,3,.012,false)
      b.sphere(u,h,v,.107,.106,.099,[0xc54241,0xefa436,0xf0c283,0xd66f43][i%4],6,3)
    }
  })
  s.person(x+1.024,z,-turn,'florist')
}

// The price list follows the four crates on each counter. The same
// seed places the ink and its backing on a clip or a small raised stake.
const prices = {
  pear:[3,0,'pair',4], pippin:[4,3,0,5], cider:[0,3,4,0],
  veg:[2,'pair',0,3], dill:[3,0,2,0], farm:[0,4,2,3],
  bread:[6,0,4,'last'], roll:[0,4,'last',5], grain:[6,5,0,7],
  jam:[6,0,8,7], plum:[7,8,0,'last'], fig:[0,6,8,0]
}

function tickets(b,w,label,ink) {
  const list=prices[label], r=rng(3017+label.charCodeAt(0)*2269+label.charCodeAt(1))
  const pose=new Matrix4()
  for (let i=0;i<list.length;i++) {
    const price=list[i]
    if (!price) continue
    const note=typeof price==='string', last=price==='last'
    const high=note || r()<.27, dark=r()<.27
    const u=(i-1.5)*(w-.75)/4+(r()-.5)*.632
    const h=last ? .136 : note ? .239 : .124+r()*.058
    const width=last ? .517 : note ? .316 : h*(1.24+r()*.48)
    const y=(high?1.193:.951)+(r()-.5)*.074
    const color=dark?0x263e3e:last?0xf3ac56:note?0xa42d29:0xffdaa1
    const paint=dark||price==='pair'?0xffecc5:last?0x683927:0x562a30
    if (!ink && high) b.box(u,1.09,1.606,.022,.34,.026,timber(0xb4874e))
    b.push(pose.makeRotationZ((r()-.5)*.277).setPosition(u,y,1.639))
    if (ink) {
      if (note) wall(b,0,last?0:.063,.007,width*.91,last ? .075 : .069,paint,price)
      if (!last) {
        const v=note?-.045:0
        wall(b,-width*.191,v+.009,.008,width*.204,h*.49,paint,'dollar')
        wall(b,width*.077,v,.008,width*.375,h*(note ? .493 : .76),paint,note?5:price)
      }
    } else {
      wall(b,0,0,0,width,h,color)
      if (note) {
        const cut=width/7
        for(let j=-3;j<=3;j++) {
          const x=j*cut,y=-h*.5
          b.quad([x-cut*.5,y,0],[x-cut*.26,y-.014,0],[x+cut*.26,y-.014,0],[x+cut*.5,y,0],color)
        }
      }
      wall(b,0,h*.5,.009,.027,.031,steel(0xb67f4a))
    }
    b.pop()
  }
}

// The two hooks share a crossbar over the counter. Low pendants shade
// the jars and bread, while the greengrocers use a longer hooded light.
function lighting(s,x,z,yaw,w,kind,row) {
  const shade=kind>1, span=w*(shade ? .213 : .237)
  const height=side=>shade ? 2.069+row*.044+side*.037 : 2.194+row*.048
  const tint=[0x476559,0x476559,0xbc6445,0x41726e][kind]
  for(const side of [-1,1]) {
    const u=side*span, h=height(side)
    s.p.light(x+1.681*Math.sin(yaw)+u*Math.cos(yaw),ground+h-.107,
      z+1.681*Math.cos(yaw)-u*Math.sin(yaw),2.85,0xffab54,kind===2 ? 1.17 : 1.39)
  }
  s.view(70,b=>{
    b.push(x,0,z,yaw)
    b.box(0,2.519,1.524,w-.341,.052,.058,oldIron)
    const milk={kind:'light',color:0xffd68d,glow:1.28}
    for (const side of [-1,1]) {
      const u=side*span, h=height(side)
      if (shade) {
        b.box(u,(h+2.53)*.5,1.524,.023,2.54-h,.023,oldIron)
        pole(b,u,1.524,h+.112,.104,.046,steel(brass),6)
        pole(b,u,1.524,h,.164,.218,{kind:'ceramic',color:tint},9,.075)
        pole(b,u,1.524,h-.023,.026,.221,steel(0xd38e55),9)
        b.sphere(u,h-.022,1.524,.105,.093,.106,milk,7,4)
      } else {
        for(const dx of [-.55,.55]) b.box(u+dx,(h+2.53)*.5,1.524,.023,2.54-h,.023,oldIron)
        b.box(u,h+.062,1.524,1.544,.082,.209,steel(tint))
        b.box(u,h,1.524,1.443,.051,.144,{kind:'light',color:0xffd48a,glow:1.03})
      }
    }
    b.pop()
  })
}

function goods(b,type,x,z,r) {
  const wood=timber(0x94623e)
  b.box(x,1.096,z,1.129,.279,.811,wood)
  b.box(x,1.238,z,1.082,.015,.775,0x503932)
  for(const v of [-.409,.409]) b.box(x,1.207,z+v,1.147,.076,.045,timber(0xc79256))
  if(type===3) {
    for(let i=-1;i<=1;i++) {
      const u=x+i*.301+r()*.029, v=z+.063+r()*.074
      const fruit=[0x84373b,0xae4930,0x612639,0xb95732][Math.floor(4*r())]
      const lid=1.484+r()*.067
      pole(b,u,v,1.24,lid-1.221,.118,fruit,7)
      pole(b,u,v,lid,.049,.127,i===0?cream:0xd9a663,7)
      wall(b,u,lid-.115,v+.119,.147,.114,0xffdfad)
      wall(b,u,lid-.128,v+.123,.106,.015,fruit)
      wall(b,u,lid-.096,v+.122,.058,.034,fruit)
    }
  } else if(type===2) {
    for(let i=-2;i<=2;i++) {
      const u=x+i*.191, rise=.153+r()*.257, length=Math.hypot(.62,rise)
      b.rod([u,1.219,z+.29],[u,1.219+rise,z-.33],.098,i%2?0xe6a04c:0xc98337,6,.088)
      const crust=(t,w)=>{
        const h=(.106-.01*t-Math.abs(w)*.57)/length
        return [u+w,1.219+t*rise+h*.62,z+.29-t*.62+h*rise]
      }
      for(const t of [.244,.475,.713]) {
        b.tri(crust(t-.057,-.071),crust(t+.043,0),crust(t-.017,0),0xf8ce85)
        b.tri(crust(t+.057,.071),crust(t-.017,0),crust(t+.043,0),0xf8ce85)
      }
    }
  } else if(type===0) {
    for(let j=-1;j<=1;j++) for(let i=-2;i<=2;i++) {
      if (j<1 && i!==0 && r()<.135) continue
      const u=x+i*.193+j*.028,v=z+j*.212+r()*.038
      const hue=[0xb54437,0xda8442,0xbb4834,0xe2b138][Math.floor(r()*4)]
      b.sphere(u,1.318+r()*.039,v,.094,.094,.093,hue,5,3)
      if(i===0) b.tri([u,1.364,v],[u+.061,1.477,v],[u-.044,1.422,v+.049],0x697839)
    }
  }
}

function booth(s,x,z,yaw,tint,kind,row) {
  const label=labels[kind][row], dim=row===1
  const w=dim?5.36:6.08,d=3.63
  lighting(s,x,z,yaw,w,kind,row)
  s.block(x,1.256,z,w-.36,2.516,d-.26,yaw)
  s.contact(x,z,w*.892,d*.884,yaw,.03,.693)
  // Deliberately different creases on adjacent canopies.
  const h=dim?3.203:3.41
  // The contact plane follows the two pitches midway between base
  // canvas and raised stripes.
  for (const side of [-1,1]) {
    const v=side*d*.25
    s.p.solid(x+v*Math.sin(yaw),ground+h-.375,z+v*Math.cos(yaw),w,.08,d*.5,
      {tag:'building',grip:false,yaw,slope:-side*1.42/d})
  }
  s.view(Infinity,b=>{
    b.push(x,0,z,yaw)
    for (const side of [-1,1]) {
      b.quad([-w*.5,h-.71,side*d*.5],[w*.5,h-.71,side*d*.5],[w*.5,h,0],[-w*.5,h,0],{kind:'cloth',color:tint})
      b.tri([side*w*.5,h-.71,-d*.5],[side*w*.5,h-.71,d*.5],[side*w*.5,h,0],{kind:'cloth',color:tint})
    }
    b.box(0,.42,1.04,w-.44,.744,1.067,timber(0x86513d))
    b.pop()
  })
  s.view(125,b=>{
    b.push(x,0,z,yaw)
    for (const side of [-1,1]) {
      for(const v of [-1.58,1.58]) b.box(side*(w*.5-.192),1.293,v,.074,2.536,.082,oldIron)
      b.box(side*(w*.5-.19),.748,-.149,.104,1.469,3.12,timber(0x9b6646))
      b.box(side*(w*.5-.192),2.381,0,.114,.094,3.228,oldIron)
      b.rod([side*(w*.5-.187),2.124,-1.581],[side*(w*.5-.187),2.124,1.581],.018,oldIron,4,.018,false)
      b.box(side*(w*.5-.192),(h+2.319)*.5,0,.081,h-2.307,.079,oldIron)
    }
    for(let i=0;i<11;i++) {
      const left=-w*.5+w*i/11, right=left+w/11
      const style={kind:'cloth',color:i%2===kind%2?tint:cream}
      if(i%2!==kind%2) for(const side of [-1,1]) {
        b.quad([left,h-.673,side*d*.5],[right,h-.673,side*d*.5],[right,h+.039,0],[left,h+.039,0],style)
      }
      wall(b,(left+right)*.5,h-.817,d*.5,w/11,.278,style)
      b.tri([left,h-.95,d*.5],[right,h-.95,d*.5],[(left+right)*.5,h-1.043,d*.5+.029],style)
    }
    wall(b,0,(h-.91)*.5+.05,-1.58,w-.387,h-.914,{kind:'cloth',color:tint,ao:.58})
    b.box(0,.786,1.119,w-.26,.105,1.1,timber(0xc48856))
    b.box(0,.426,1.61,w-.65,.609,.031,{kind:'cloth',color:tint})
    // Two narrow bindings and pieced diamonds on the counter skirt.
    // Keep the merchant's painted name on the boards above the produce.
    for (const y of [.192,.625]) wall(b,0,y,1.641,w-.66,.03,cream)
    for (let i=-2;i<=2;i++) {
      const u=.42*i, dy=Math.abs(i)%2===kind%2 ? .158 : .088
      b.quad([u-dy,.41,1.642],[u,.41-dy,1.642],[u+dy,.41,1.642],[u,.41+dy,1.642],cream)
    }
    b.box(0,2.715,-.341,w-.392,.059,.081,oldIron)
    // Aprons of board and batten wrap around the part customers see when
    // walking behind the stalls.
    for(const side of [-1,1]) {
      for(const y of [.293,1.32]) b.box(side*(w*.5-.321),y,-.042,.066,.106,3.211,timber(0xbb814e))
      b.beam([side*(w*.5-.303),.314,-1.512],[side*(w*.5-.303),1.313,1.323],.064,.1,timber(0x71422f))
      b.box(side*(w*.5-.193),1.883,-.012,.071,.095,3.22,steel(iron))
      for (let j=-2;j<=2;j++) b.box(side*(w*.5-.187),2.124,.493+j*.445,.151,.089,.136,warm)
    }
    b.box(0,.308,-1.586,w-.365,.395,.101,timber(0x795039))
    b.box(0,1.993,-1.627,w-.392,.064,.086,timber(0xad7e4b))
    b.pop()
  })
  s.view(70,b=>{
    b.push(x,0,z,yaw)
    for(let j=0;j<4;j++) {
      const u=(j-1.5)*(w-.75)/4
      b.box(u,.96,1.164,1.09,.24,.79,timber(0xae7745))
      b.box(u,1.035,1.165,.938,.138,.598,kind===2?0xcd8f43:kind===1?0x6d864b:0xaa4838)
    }
    b.pop()
  })
  s.paint(125,b=>{
    b.push(x,0,z,yaw)
    b.push(0,1.259,-1.672,pi)
    wall(b,0,0,0,2.783,1.067,{color:0xfffbe3,glow:-.223},label)
    b.pop()
    if(kind===1) for(let j=0;j<4;j++) for(let i=-1;i<=1;i++) {
      const u=(j-1.5)*(w-.75)/4
      clump(b,u+i*.304,1.05,1.129,.288,.31,i===0?0x768237:0x5f965b,j%2===0?'nettle':'fern',j)
    }
    b.pop()
  })
  s.view(42,b=>{
    b.push(x,0,z,yaw)
    const r=rng(13797+Math.floor(x*711+z*141))
    b.push(0,-.184,0)
    for(let i=0;i<4;i++) goods(b,kind,(i-1.5)*(w-.75)/4,1.172,r)
    b.pop()
    for (let i=0;i<3;i++) b.box((i-1)*1.212,.446,-.965,1.068,.756,.732,timber(0x7e5130))
    tickets(b,w,label,false)
    for (let i=0;i<3;i++) {
      const u=-2.113+i*.248
      b.box(u,.84,.641,.179,.328,.162,timber(i===0?0x84543b:0xb68c59))
      b.box(u,1.014,.641,.186,.038,.183,0xd8b782)
    }
    // The second clipboard is the stallholder's pencil tally.
    const tally=(kind+row)%2===0?-1.66:1.66
    wall(b,tally,1.826,-1.52,.56,.756,0xeabf8e)
    wall(b,tally,2.112,-1.509,.459,.075,tint)
    for(let j=0;j<6;j++) {
      const y=1.992-.084*j
      wall(b,tally-.091,y,-1.509,.165+r()*.143,.021,0x795342)
      wall(b,tally+.17,y,-1.509,.084,.024,0x664334)
    }
    for(const u of [-1.66,1.66]) {
      b.box(u,1.826,-1.559,.626,.846,.041,timber(0x754937))
      b.box(u,2.237,-1.521,.103,.083,.063,steel(brass))
    }
    b.pop()
  })
  s.paint(42,b=>{
    b.push(x,0,z,yaw)
    tickets(b,w,label,true)
    const side=(kind+row)%2===0?1:-1
    wall(b,side*1.66,1.826,-1.52,.559,.773,0xffffff,kind===0||kind===3?'apples':'stems')
    wall(b,0,1.931,-1.529,1.693,.59,{kind:'paper',color:0xffe5ba,glow:-.197},label)
    b.pop()
  })
}

export function harvest(s) {
  pave(s,0x997968)
  understory(s)
  s.p.mass(6.14,43.03,49.86,54,ground+10.23,'arc',0x964a3b,{mural:false,shop:false,roof:false,trim:false})
  s.p.mass(20.43,43.08,35.57,53.92,ground+15.67,'arc',0xa35b43,
    {base:ground+10.23,shop:false,roof:false,trim:false,mural:false})
  s.p.solid(28,ground+4.94,41.892,43.39,.326,2.888,{tag:'awning',grip:false})
  s.solid(28,15.986,48.59,15.57,.426,11.218)
  sign(s,28,7.514,42.749,pi,10.968,3.942,'harvest',true)
  s.view(Infinity,b=>{
    b.box(28,4.94,41.892,43.39,.326,2.888,steel(0x48786e))
    b.box(28,15.986,48.59,15.57,.426,11.218,steel(patina))
  })
  s.view(125,b=>{
    for(let i=-4;i<=4;i++) {
      const u=28+i*4.623
      b.beam([u,3.249,43.046],[u,4.866,40.585],.21,.198,oldIron)
      b.box(u,5.099,41.789,.103,.123,2.88,steel(0x79a186))
      b.box(u,4.724,41.19,.181,.087,.95,warm)
    }
    for(const x of [12.53,28,43.47]) {
      b.box(x,2.27,42.926,4.54,4.517,.18,timber(0x454044))
      for(const side of [-1,1]) {
        b.box(x+side*1.093,2.42,42.804,1.87,2.831,.104,{kind:'glass',color:0x728387})
        b.box(x+side*.355,1.325,42.721,.061,.508,.067,steel(brass))
      }
    }
    for(let j=-2;j<=2;j++) {
      b.box(28+j*1.488,16.431,49.45,.986,.671,1.582,steel(0x3e5153))
      b.box(28+j*1.488,16.814,49.45,1.176,.182,1.718,steel(0x547b76))
    }
  })
  for (const [i,x] of [10.28,20.51,35.49,45.72].entries()) {
    s.zone(x)
    for (let j=0;j<3;j++) {
      const k=3*i+j
      const yaw=i%2===0?turn:-turn
      booth(s,x,11.67+11.01*j,yaw,cloth[(k+2*j)%5],(k+2*j)%4,j)
      if([0,2,4,6,10].includes(k)) s.person(x+.143*Math.sin(yaw),11.67+11.01*j,yaw,'newsstand')
    }
  }
  s.zone()
  for(const x of [8.1,47.9]) for(const z of [5.65,17.2,28.34,39.92]) lamp(s,x,z)
  for (const z of [5.65,17.2,28.34,39.92]) {
    bunting(s,[8.1,4.73,z],[47.9,4.73,z],z<6||z>39)
  }
  for (const x of [23.69,32.31]) {
    bench(s,x,23.15,x<28?turn:-turn,x<28)
    bin(s,x,36.72)
    bed(s,x,6.25,2.14,3.74,0x719052,'wild',.66)
  }
  board(s,32.26,12.34,-turn,'pear')
  flowers(s,30.881,17.838)
  circular(s,27.921,23.52,.918)
  circular(s,31.739,25.633,-.27)
  drain(s,27.911,4.914)
  drain(s,16.332,36.73,turn)
  s.view(95,b=>{
    // The stone drain down each selling lane was set at a different angle
    // from the old loading blocks. A dark channel runs between pale curbs.
    for(const x of [17.468,38.532]) {
      flat(b,x,.064,23.739,.207,36.571,0x735953)
      for(const side of [-1,1]) flat(b,x+side*.182,.065,23.739,.12,36.571,0xad8869)
    }
    for(let j=0;j<35;j++) {
      const u=24.971+(j%3)*3.028
      flat(b,u,.061,3.881+j*1.096,.056,.468,0x997762)
    }
  })
  s.walk([[15.63,5.42],[15.63,39.2],[40.37,39.2],[40.37,5.42]],3)
  s.talk(26.74,31.55,.6)
  s.person(13.09,33.7,-turn)
  s.person(42.53,12.57,turn)
}
