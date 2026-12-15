import { bag, drain, circular } from './traces.js'
import { ground, pi, tau, turn, iron, coal, brass, steel, stone, timber, warm,
  flat, oval, arc, pole, wall, pave, lawn, bed, understory } from './site.js'
import { bench, lamp, board, bin, bubbler, sign, bunting, chalkArt, fence, picnic } from './furniture.js'

const honey = steel(0xd7974c)
const coral = steel(0xbf563f)
const jade = steel(0x417975)
const dull = steel(iron)
const ivory=stone(0xe1bd91)

function chess(s,x,z,live) {
  s.block(x,.443,z,1.35,.821,2.183)
  s.contact(x,z,1.377,1.925)
  s.view(125,b=>{
    b.box(x,.412,z,.444,.739,.473,stone(0x887569))
    b.box(x,.826,z,1.174,.157,1.053,stone(0xbea182))
    for(const side of [-1,1]) {
      b.box(x,.266,z+side*.909,.42,.411,.34,stone(0x85685b))
      b.box(x,.469,z+side*.909,.891,.117,.445,stone(0xb49373))
    }
  })
  s.view(70,b=>{
    flat(b,x,.916,z,.866,.866,0xe6c299)
    for(let i=0;i<8;i++) for(let j=0;j<8;j++) {
      if((i+j)%2) flat(b,x+(i-3.5)*.108,.927,z+(j-3.5)*.108,.108,.108,0x503d42)
    }
  })
  if(!live) return
  for (const side of [-1,1]) s.person(x,z+side*.912,side===1?pi:0,'sit',.046,{seatHeight:.481})
  s.view(42,b=>{
    for(const side of [-1,1]) {
      const color=side===-1?0x383340:0xf5d79e
      for(const [i,j,h] of [[-3,3,1],[-2,1,.69],[-1,4,1.34],[0,2,.63],[2,2,.63],[3,1,1.13]]) {
        const u=x+(i-.5)*.108*side, v=z+(j-.5)*.108*side
        pole(b,u,v,.931,.064*h,.038,color,6,.016)
        b.sphere(u,.938+.065*h,v,.026,.028,.026,color,6,3)
      }
    }
    b.box(x+.504,1.017,z,.143,.178,.34,timber(0x974735))
    for(const side of [-1,1]) pole(b,x+.504,z+side*.087,1.099,.046,.029,steel(brass),5)
    b.box(x-.528,.942,z+.178,.096,.045,.318,0xe7c39f)
  })
}

function swings(s,x,z) {
  const h=3.813
  s.solid(x,h,z,9.79,.235,.196)
  s.view(Infinity,b=>b.box(x,h,z,9.79,.235,.196,jade))
  for(const u of [-4.44,0,4.44]) {
    s.block(x+u,h*.5,z,.23,h,2.477)
    s.view(125,b=>{
      for (const side of [-1,1]) {
        b.rod([x+u,.11,z+side*1.273],[x+u,h+.155,z-side*.09],.095,jade,7)
        pole(b,x+u,z+side*1.276,.1,.317,.147,honey,6)
      }
      b.rod([x+u,1.428,z-.838],[x+u,1.428,z+.838],.061,honey,5)
    })
  }
  s.view(125,b=>{
    for(const u of [-3.313,-1.11,1.11,3.313]) {
      const v=z+Math.sin(u)*.114
      b.box(x+u,.731,v,.731,.109,.394,steel(coal))
      for(const side of [-1,1]) {
        b.rod([x+u+side*.343,.723,v],[x+u+side*.479,h,z],.021,steel(0xbfa66f),5)
        b.box(x+u+side*.479,h,z,.116,.29,.262,honey)
      }
      oval(b,x+u,.164,z,.662,1.093,0x683c42,12)
    }
  })
  s.view(42,b=>{
    for (const u of [-3.313,-1.11,1.11,3.313]) for(const side of [-1,1]) for(let j=0;j<13;j++) {
      const t=j/13
      b.box(x+u+side*(.343+t*.136),.734+t*3.079,z+(1-t)*Math.sin(u)*.114,.061,.056,.049,steel(0xe2b675))
    }
  })
}

function playTower(s,x,z) {
  for(const side of [-1,1]) for(const edge of [-1,1]) {
    s.block(x+1.53*side,2.43,z+1.51*edge,.137,4.836,.155)
    s.view(Infinity,b=>b.box(x+1.53*side,2.43,z+1.51*edge,.137,4.836,.155,jade))
  }
  // The landing overlaps the top tread and the slide lip. The contact
  // footprint stops short of both, so the cylinder's leading edge reaches
  // the flat section once its center has finished the climb.
  s.p.solid(x,ground+1.978,z,2.663,.134,3.4,{tag:'prop'})
  s.solid(x,5.135,z,3.729,.42,3.684)
  s.view(Infinity,b=>{
    b.box(x,1.978,z,3.44,.134,3.4,steel(0xa8523a))
    b.box(x,4.93,z,3.793,.216,3.776,coral)
    for(let i=0;i<4;i++) {
      b.push(x,0,z,i*turn)
      b.tri([-1.884,5.021,1.884],[1.884,5.021,1.884],[0,6.272,0],i%2?coral:honey)
      b.pop()
    }
  })
  s.view(125,b=>{
    b.box(x,6.624,z,.071,1.592,.07,dull)
    b.tri([x,7.041,z],[x,7.473,z],[x+1.22,7.26,z+.23],0xe9bc63)
    for(const edge of [-1,1]) {
      b.box(x,2.576,z+edge*1.502,3.01,1.076,.161,honey)
      for(let i=0;i<7;i++) b.box(x+(i-3)*.392,2.77,z+edge*1.502,.13,1.267,.208,timber(0xb34536))
      b.box(x,3.398,z+edge*1.5,3.115,.132,.213,jade)
    }
    for(let j=0;j<7;j++) {
      const y=.242+j*.264, u=x-3.574+j*.296
      b.box(u,y,z,.325,.165,1.61,timber(0xc07743))
    }
    for(const side of [-1,1]) {
      for(const h of [.104,.918]) b.beam([x-3.711,h,z+side*.781],[x-1.644,h+1.873,z+side*.781],.102,.118,jade)
      b.box(x-3.68,.613,z+side*.781,.113,1.067,.11,jade)
    }
  })
  s.p.solid(x-2.729,ground+1.065,z,1.647,.173,2.027,{yaw:turn,slope:.946,tag:'prop'})
  const height=t=>1.149+.95*Math.cos(t*pi)
  for(let j=0;j<4;j++) {
    const h=height(j/4), end=height((j+1)/4)
    s.p.solid(x+2.282+j*1.32,ground+(h+end)*.5-.051,z,1.422,.102,1.32,
      {yaw:turn,slope:(end-h)/1.32,tag:'building',grip:false})
  }
  s.view(125,b=>{
    const at=(t,d,h)=>[x+1.622+5.28*t,height(t)+h,z+d]
    for(let j=0;j<10;j++) {
      const t=j/10,v=(j+1)/10
      b.quad(at(t,-.669,0),at(t,.669,0),at(v,.669,0),at(v,-.669,0),steel(0xa7a8a2))
      for(const d of [-.704,.704]) {
        b.beam(at(t,d,.086),at(v,d,.086),.119,.458,coral)
        b.beam(at(t,d,.31),at(v,d,.31),.12,.065,honey)
      }
    }
    for(const u of [2.51,4.1]) for(const d of [-1,1]) pole(b,x+u,z+d*.63,.13,u<3?1.856:1.086,.056,jade,5)
    // The slide dips below headroom over this pair of cross-braced legs.
    b.box(x+2.51,1.692,z,.123,.151,1.375,jade)
    for(const d of [-1,1]) b.beam([x+2.51,.233,z+d*.61],[x+2.51,1.621,z-d*.614],.087,.087,honey)
  })
}

function jungleGym(s,x,z) {
  s.disc(x,z,2.651,2.587)
  const at=(i,j)=>{
    const a=(i+(j%2)*.5)*pi/5,r=[2.917,2.73,1.947,.909][j]
    return [x+r*Math.sin(a),.128+j*.868,z+r*Math.cos(a)]
  }
  s.view(125,b=>{
    for(let i=0;i<10;i++) {
      for(let j=0;j<3;j++) {
        b.rod(at(i,j),at(i,j+1),.048,j===0?jade:coral,5,.048,false)
        b.rod(at(i,j),at(i+(j%2?1:-1),j+1),.048,honey,5,.048,false)
        b.rod(at(i,j+1),at(i+1,j+1),.048,j===1?coral:jade,5,.048,false)
      }
      b.rod(at(i,3),[x,3.071,z],.046,jade,5,.046,false)
    }
  })
  s.view(70,b=>{
    for(let i=0;i<10;i++) for(let j=1;j<=3;j++) b.sphere(...at(i,j),.101,.106,.098,j===1?coral:honey,5,3)
  })
}

export function stoop(s) {
  pave(s,0x938179)
  understory(s)
  for(const [x,w,c,h] of [[.14,6.284,0x9c4b40,23],[6.424,5.59,0x814b43,25],[12.014,5.61,0x956354,22.7]]) {
    s.p.mass(x,40.33,x+w,53.965,ground+h,'home',c,{shop:false,mural:false})
  }
  const blue=0x507779
  s.court(32.446,22.213,31.437,29.556)
  s.view(Infinity,b=>{
    flat(b,32.446,.079,22.213,31.437,29.556,blue)
    oval(b,27.663,.113,16.547,9.413,7.771,0xae5341,20)
    oval(b,41.333,.119,26.1,6.793,9.561,0xc68347,20)
    oval(b,23.6,.126,29.6,5.361,5.36,0x4f6577,16)
  })
  s.view(125,b=>{
    for(let j=0;j<16;j++) {
      b.push(23.6,0,29.6,j*tau/16)
      b.tri([-.135,.146,3.471],[.198,.146,3.471],[0,.149,4.795],0xf8bd65)
      b.pop()
    }
    arc(b,41.333,.15,26.1,5.81,.195,0xdcb17e,24)
    for(let j=0;j<10;j++) {
      const a=j*pi*.318
      oval(b,29.6+Math.sin(a)*2.57,.156,24.67+Math.cos(a)*2.856,.235,.235,j%2?0xead095:0xea745a,8)
    }
  })
  swings(s,26.087,15.892)
  playTower(s,36.89,22.51)
  jungleGym(s,23.6,29.6)
  chalkArt(s,32.994,40.855,.235)
  chalkArt(s,10.149,9.554,-.14)
  chess(s,9.56,16.571,false)
  chess(s,9.56,22.978,true)
  chess(s,9.56,29.38,false)
  for(const z of [13,21,29.4,35.5]) bench(s,14.8,z,turn,z===21||z===35.5)
  for(const z of [12.4,26.9]) bench(s,49.64,z,-turn)
  for(const z of [7.4,36.8]) for(const x of [17.388,48.17]) lamp(s,x,z)
  for(const x of [19.516,42.168]) bed(s,x,40.03,2.77,3.93,0x95544e,'aster')
  fence(s,17.271,7.28,26.43,7.28,.916)
  fence(s,34.68,7.28,48.28,7.28,.916)
  fence(s,48.28,7.28,48.28,16.38,.916)
  fence(s,17.271,7.28,17.271,14.59,.916)
  bin(s,13.89,17.473)
  bubbler(s,44.352,38.721)
  s.talk(38.727,13.388,.33,.12)
  s.person(11.722,23.71,-turn)
}

function drumKit(s,x,z) {
  const y=1.29
  s.block(x,y+.78,z+.222,2.524,1.521,1.291)
  s.contact(x,z,2.34,1.77,0,1.311)
  s.view(125,b=>{
    b.push(x,y,z)
    flat(b,0,.037,0,3.47,2.329,0x603744)
    b.rod([0,.413,-.527],[0,.413,.284],.412,coral,12)
    b.rod([0,.413,-.554],[0,.413,-.532],.394,0xf1daba,12)
    b.rod([0,.413,-.579],[0,.413,-.556],.266,dull,10)
    for(const [u,v,h,r] of [[-.726,.14,.687,.259],[.716,-.056,.844,.284],[-.183,.063,1.091,.227]]) {
      pole(b,u,v,.033,h-.216,.039,dull)
      pole(b,u,v,h-.243,.261,r,steel(0xac4433),9)
      pole(b,u,v,h,.04,r+.011,ivory,9)
    }
    for(const u of [-1.035,.984]) {
      pole(b,u,.163,.036,1.568,.029,dull)
      pole(b,u,.163,1.489,.072,.378,honey,11,.074)
      for(let j=-1;j<=1;j++) {
        const a=j*tau/3
        b.rod([u,.208,.163],[u+Math.sin(a)*.278,.043,.163+Math.cos(a)*.278],.021,dull,4)
      }
    }
    pole(b,0,.782,.073,.556,.053,dull)
    pole(b,0,.782,.625,.081,.227,steel(coal),8)
    b.pop()
  })
  s.paint(125,b=>{
    b.push(x,y,z,pi)
    wall(b,0,.413,.59,.49,.49,0xf4d085,'rose')
    b.pop()
  })
}

function piano(s,x,z) {
  s.block(x-.043,1.948,z+.133,2.753,1.396,.971,-.31)
  s.contact(x,z,2.51,1.537,-.31,1.311)
  s.view(125,b=>{
    b.push(x,1.283,z,-.31)
    b.box(0,.891,0,2.765,1.007,.653,timber(0x553532))
    b.box(0,1.38,0,2.826,.138,.744,timber(0x915f3e))
    b.box(0,.753,.364,2.69,.176,.56,timber(0x946346))
    b.box(0,.847,.481,2.535,.063,.311,0xeddfbc)
    for(const u of [-1.251,1.251]) b.box(u,.339,.141,.156,.674,.634,timber(0x795042))
    b.box(.034,.536,1.223,1.133,.106,.467,timber(0x745047))
    for(const u of [-.431,.431]) b.box(u,.29,1.223,.102,.503,.359,timber(0x784941))
    b.box(0,1.273,.395,.653,.521,.053,0xf0d29a,.027)
    b.pop()
  })
  s.view(42,b=>{
    b.push(x,1.283,z,-.31)
    for(let j=0;j<43;j++) {
      const u=(j-21)*.057
      if (j%7!==2 && j%7!==6) b.box(u,.894,.461,.024,.052,.197,coal)
      flat(b,u,.883,.574,.006,.138,0x6e5141)
    }
    for(let j=0;j<8;j++) for(const u of [-.143,.143]) wall(b,u,1.096+j*.045,.441,.172+(j%3)*.022,.009,coal)
    b.pop()
  })
}

function conch(s) {
  // The cornice, ribs and copper soffit all follow one ellipse.
  const x=28, z=34.928, deck=1.271
  const at=(a,rx,ry,v)=>[x+Math.cos(a)*rx,deck+2.943+Math.sin(a)*ry,z+v]
  const shade=steel(0x385c61)
  s.solid(x,deck*.5,z+6.416,25.197,deck,16.277)
  s.solid(x,6.93,z+13.01,17.434,11.367,.527)
  s.solid(x,12.535,z+6.253,17.514,.466,13.54)
  for(const side of [-1,1]) {
    const u=x+side*10.904
    s.p.mass(u-2.19,z+.163,u+2.19,z+14.85,ground+10.9,'deco',0x934734,
      {shop:false,mural:false,trim:false,roof:false})
    s.view(125,b=>{
      for(const d of [-1.904,1.904]) {
        b.box(u+d,5.859,z-.069,.367,10.51,.618,ivory)
        b.box(u+d,10.823,z-.094,.481,.635,.644,honey)
      }
      b.box(u,8.288,z-.096,3.96,.291,.645,ivory)
      b.box(u,10.399,z-.094,4.571,.585,.94,shade)
      b.box(u,8.502,z-.244,3.57,.096,.638,warm)
    })
    s.paint(125,b=>{
      b.push(u,5.794,z-.224,pi)
      wall(b,0,0,0,2.661,2.661,0xf1ca7a,'rose')
      b.pop()
    })
  }
  s.view(Infinity,b=>{
    b.box(x,deck*.5,z+6.416,25.197,deck,16.277,stone(0x824638))
    b.box(x,6.93,z+13.01,17.434,11.367,.527,timber(0x653643))
    b.box(x,12.528,z+6.253,17.514,.466,13.54,shade)
    for(let j=0;j<16;j++) {
      const a=pi*j/16,t=pi*(j+1)/16
      b.quad(at(a,8.73,7.88,-.045),at(t,8.73,7.88,-.045),at(t,8.73,7.88,13.08),at(a,8.73,7.88,13.08),timber(j%2?0xa25b40:0xb5794c))
      const [u,,v]=at(a,8.73,7.88,0), [w]=at(t,8.73,7.88,0)
      b.quad(at(t,8.73,7.88,0),at(a,8.73,7.88,0),[u,12.55,v],[w,12.55,v],stone(0xa66942))
      b.quad(at(t,8.73,7.88,12.982),at(a,8.73,7.88,12.982),[u,12.56,z+12.982],[w,12.56,z+12.982],timber(0x68383c))
    }
  })
  s.view(240,b=>{
    for(let j=0;j<24;j++) {
      const a=pi*j/24,t=pi*(j+1)/24
      b.quad(at(a,9.345,8.42,-.378),at(t,9.345,8.42,-.378),at(t,8.107,7.05,-.378),at(a,8.107,7.05,-.378),honey)
    }
    for(const u of [-8.491,8.491]) b.box(x+u,2.587,z-.273,1.241,3.371,.963,honey)
    for(let j=0;j<3;j++) b.box(x,.177+j*.351,z-2.959+j*.587,14.91,.354,.621,ivory)
  })
  for(let j=0;j<3;j++) s.p.solid(x,ground+.177+j*.351,z-2.959+j*.587,14.91,.354,.621,{tag:'prop',grip:false})
  s.view(125,b=>{
    for(let j=0;j<18;j++) {
      const a=pi*j/18,t=pi*(j+1)/18
      for(const v of [-.469,3.55,7.88,12.22]) {
        const dir=[Math.cos((a+t)*.5),Math.sin((a+t)*.5),0]
        b.beam(at(a,8.356,7.492,v),at(t,8.356,7.492,v),.372,.329,v<0?shade:honey,dir)
      }
      b.sphere(...at((a+t)*.5,8.892,7.956,-.541),.121,.121,.107,warm,6,3)
    }
    for(const u of [-7.71,7.71]) {
      for(let i=0;i<6;i++) {
        const v=z+1.717+i*.496
        pole(b,x+u,v,deck,4.754,.326,{kind:'cloth',color:i%2?0xa43b32:0x772e38},7)
      }
    }
    for(let j=0;j<34;j++) flat(b,28,deck+.031,z+4.88+j*.234,17.45,.225,timber(j%3?0xad724a:0x9c6348))
    for(let j=0;j<9;j++) {
      b.box(x+(j-4)*1.875,deck+.122,z-1.37,.89,.133,.441,dull)
      b.box(x+(j-4)*1.875,deck+.203,z-1.37,.639,.103,.141,warm)
    }
  })
  sign(s,x,6.86,z+12.652,pi,9.17,3.426,'tin',true)
  sign(s,x,6.86,z+13.433,0,9.17,3.426,'tin',true)
  drumKit(s,26.66,41.179)
  piano(s,32.356,40.628)
  for(const side of [-1,1]) {
    s.block(x+side*6.365,2.228,z+.213,1.081,1.954,1.043)
    s.view(125,b=>{
      const u=x+side*6.367
      b.box(u,2.228,z+.213,1.081,1.954,1.043,steel(coal))
      for (const y of [1.882,2.674]) b.rod([u,y,z-.319],[u,y,z-.372],.348,steel(0x494754),10)
      b.rod([u,1.882,z-.377],[u,1.882,z-.387],.217,steel(0x292636),10)
    })
  }
  circular(s,29.066,37.629,.45,1.29)
  circular(s,24.872,38.436,-.38,1.29)
  s.view(85,b=>{
    // Three leads share one socket in the rear wall. A short strip of tape
    // secures each lead where it crosses the traffic line behind the stands.
    for(const [x,v] of [[26.7,36.47],[29.44,37.36],[24.4,38.117]]) {
      pole(b,x,v,deck,.119,.256,dull,8)
      pole(b,x,v,deck+.09,1.468,.033,dull,6)
      b.rod([x,2.763,v-.221],[x,2.997,v+.25],.048,steel(coal),6)
      b.sphere(x,3.015,v+.25,.076,.083,.077,steel(0xa8987c),7,4)
      const cable=steel(0x2e2b35)
      const at=t=>{
        const bend=.487*Math.sin(t*8.1+x)*Math.sin(pi*t)
        const u=x+(22.19-x)*t*t+bend
        const z=v+(47.57-v)*t+.419*Math.sin(t*8)*Math.sin(pi*t)
        return [u,deck+(z>39.5?.053:.026),z]
      }
      for(let i=0;i<27;i++) b.rod(at(i/27),at((i+1)/27),.018,cable,4,.018,false)
      const [u,h,w]=at(.39)
      b.box(u,h+.018,w,.289,.019,.059,0xb58e6d,-.4)
      b.rod(at(1),[22.19,1.68,47.58],.022,cable,4)
    }
    b.box(22.19,1.712,47.581,.431,.201,.191,dull)
    for(const u of [-.084,.084]) {
      b.box(22.19+u,1.733,47.472,.085,.091,.037,steel(0x8d7462))
    }
  })
}

export function bandshell(s) {
  pave(s,0xab8772)
  lawn(s,11.14,7.11,44.86,29.463,0x76854c)
  for(const side of [-1,1]) {
    s.zone(side)
    const x=28+side*18.779
    for (const z of [10.09,17.65,25.633,33.53]) bench(s,x,z,-side*turn,z===25.633)
    for (const z of [4.871,21.613,31.656,46.16]) lamp(s,28+side*15.331,z)
    bed(s,28+side*14.741,37.143,2.54,5.37,0x847742,'aster')
    fence(s,x,39.717,x,49.356,.91)
    bunting(s,[28+side*15.331,4.728,4.871],[28+side*15.331,4.728,21.613])
    bunting(s,[28+side*15.331,4.728,21.613],[28+side*10.131,8.276,34.556])
    bin(s,x,37.21)
  }
  s.zone()
  understory(s,'wild')
  s.zone('stage')
  conch(s)
  s.zone()
  picnic(s,18.646,20.574,.216,0xb65341)
  picnic(s,35.102,12.436,-.818,0x486b75)
  picnic(s,29.41,23.829,-.544,0x8c453d)
  board(s,15.849,3.821,pi,'tin')
  s.walk([[10.81,6.809],[10.81,29.966],[45.19,29.966],[45.19,6.809]],2)
  s.talk(31.416,17.282,.612)
  s.person(24.461,26.828,-.081,'wait',.112)
  s.person(29.518,37.98,pi,'busker',1.304)
  circular(s,15.981,4.539,-.224)
  drain(s,14.047,31.776)
  bag(s,22.968,36.747,.747,1.289)
}
