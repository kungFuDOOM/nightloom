import { rose, buff, chalk, plinth, slate, iron, pitch, blue, green, copper,
  brass, gold, milk, glass, inset, slash, ring, heron, lettering, both } from './relief.js'
import { gate } from './tubes.js'
import { fanlight } from './pavilion.js'

const street=-19.05
const canvas={kind:'cloth',color:0xce633d}
const faded={kind:'cloth',color:0xd6ae78}
const shade={kind:'cloth',color:0x3a6d6f}
const paper={kind:'paper',color:0xe2bea1}
const mint={kind:'paint',color:0x7d9b83}
const covers=[paper,chalk,canvas,green,rose,mint,brass]
const lamp={kind:'glass',color:0xf3ae68,glow:-1.103,ao:.71}

// The counter still has fresh broadsheets on one side. Across the path,
// a tea window is just closing and its striped blind is halfway down.
function counter(d,news,random) {
  inset(d,0,-16.4,.382,9.46,3.271,blue)
  for (let k=-1;k<=1;k++) {
    const x=k*3.072
    inset(d,x,-16.64,.426,2.98,2.687,k===0?lamp:glass)
    inset(d,x,-16.143,.452,2.89,.103,copper)
    for (const h of [-16.42,-17.204]) {
      d.box(x,h,.563,2.983,.098,.339,brass)
      for (let j=0;j<(news?6:4);j++) {
        const px=x+(j-(news?2.5:1.5))*(news ? .455 : .59)
        const w=news ? .396 : .27+random()*.156, height=.293+random()*.348
        const y=h+.062+height*.5
        const ink=covers[Math.floor(random()*covers.length)]
        inset(d,px,y,.616,w,height,ink)
        if (news) {
          inset(d,px,y+height*.283,.637,w*.932,.077,k===-1?rose:blue)
          const hand=j%3===0?-1:1
          inset(d,px-w*.145*hand,y-height*.077,.658,w*.517,height*.372,random()>.49?mint:brass)
          slash(d,px-w*.38*hand,y-height*.19,px+w*.095*hand,y-height*.065,.669,.039,blue,.016)
          for (let row=-2;row<=2;row++)
            inset(d,px+w*.289*hand,y-height*(.082+.073*row),.667,w*.224,.012,slate)
          inset(d,px,y-height*.356,.67,w*.813,.017,plinth)
        } else {
          inset(d,px,y+height*.493,.657,w*1.11,.068,iron)
          inset(d,px,y,.664,w*.78,height*.477,paper)
          inset(d,px,y,.675,w*.652,.062,rose)
        }
      }
    }
    if (!news&&k!==0) {
      const count=k===-1?6:11
      for (let i=0;i<count;i++) inset(d,x,-15.138-i*.172,.75,2.862,.117,k===1?green:copper)
    }
  }
  for (let j=0;j<4;j++) d.box((j-1.5)*3.071,-16.25,.651,.116,2.777,.354,green)
  for (let i=0;i<6;i++) {
    const u=(i-2.5)*1.488
    inset(d,u,-18.46,.757,1.346,.759,green)
    inset(d,u,-18.46,.792,1.11,.59,copper)
  }
  const text=news?'PAPERS':'TEA'
  inset(d,0,-15.148,.889,4.017,.921,green)
  inset(d,0,-15.148,.906,3.782,.754,pitch)
  lettering(d,text,0,-15.154,.923,.529,gold,.93)
  for (let j=0;j<(news?3:1);j++) {
    const x=news?-2.674+j*.828:1.77
    if (news) {
      for (let i=0;i<3;i++) d.box(x+random()*.087,-17.618+i*.078,.86,.659,.076,.383,
        i===1?buff:paper,(random()-.5)*.16)
    } else {
      d.rod([x,-17.661,.921],[x,-17.053,.921],.185,copper,9)
      d.rod([x,-17.09,.921],[x,-17.01,.921],.196,brass,9)
      for (let k=0;k<5;k++) d.rod([x+.51,-17.661+.049*k,.942],
        [x+.51,-17.537+.049*k,.942],.071,paper,6,.092)
    }
  }
}

function kiosk(site,side,random) {
  const {b,d,place}=site
  const u=9.565*side, news=side===1
  place(u,-16.8,gate+.132,9.97,4.712,.442,green)
  place(u,-18.442,gate+.471,9.682,1.397,.55,plinth)
  place(u,-17.782,gate+.683,9.974,.168,.917,chalk)
  place(u,-14.452,gate+.856,10.29,.352,1.922,copper)
  place(u,-14.267,gate+.325,10.294,.522,.834,brass)
  // The canvas rises continuously above the two ledges of the counter.
  const hem=-14.278, ridge=-13.851, front=1.897, back=.198
  site.solid(u,(hem+ridge)/2-.04,gate+(front+back)/2,10.258,.08,
    front-back,true,(ridge-hem)/(front-back))
  for (const batch of [d,b]) batch.push(u,0,-gate,Math.PI)
  for (let i=0;i<17;i++) {
    const x=10.258*(i/17-.5), right=x+10.258/17
    const c=i%2===1?faded:news?shade:canvas
    b.quad([x,hem,front],[right,hem,front],[right,ridge,back],[x,ridge,back],c)
    b.quad([x,-14.777,1.897],[right,-14.777,1.897],
      [right,-14.278,1.897],[x,-14.278,1.897],c)
    d.tri([x,-14.767,1.897],[right,-14.767,1.897],[(x+right)/2,-14.924,1.897],c)
  }
  d.box(0,-14.686,1.237,7.81,.14,.187,milk)
  counter(d,news,random)
  d.pop()
  b.pop()
}

function marquee({b,d,place,light}) {
  // The broad blades carry over the open stairwell. Stepped shoulders
  // behind the sign leave sky over the lower landing.
  // Keep the reverse flush all the way to the top for the climb out.
  const slab=(y,w,h,lip,c)=>place(0,y,gate+(lip-.71)*.5,w,h,lip+.71,c)
  slab(-13.394,8.623,.578,1.647,green)
  slab(-13.122,8.904,.128,1.789,brass)
  slab(-12.533,7.959,1.291,1.719,blue)
  slab(-11.744,7.361,1.171,.41,copper)
  slab(-10.968,5.976,.412,.414,brass)
  for (let j=0;j<5;j++) {
    const w=4.987-j*.799
    slab(-10.499+j*.386,w,.558,.383,j%2?green:copper)
  }
  // The stepped back carries the bird in silhouette above the exit.
  d.push(0,0,-gate+.766,0)
  inset(d,0,-13.173,0,8.627,.197,brass)
  inset(d,0,-12.007,0,7.353,.271,green)
  inset(d,0,-11.11,0,5.94,.231,brass)
  for (let j=0;j<4;j++) inset(d,0,-10.71+j*.386,0,4.98-j*.799,.236,copper)
  inset(d,0,-11.859,.028,3.348,1.815,brass)
  inset(d,0,-11.856,.046,3.173,1.689,green)
  heron(d,0,-12.031,.064,.943,1,gold,brass)
  d.pop()
  b.push(0,0,-gate,Math.PI)
  d.push(0,0,-gate,Math.PI)
  b.box(0,-12.526,1.788,7.921,1.289,.226,pitch)
  for (const side of both) {
    d.box(0,-12.526+side*.609,1.921,7.792,.084,.08,brass)
    for (let i=0;i<3;i++) {
      inset(d,side*(3.409+.107*i),-12.526,1.951,.064,.531+i*.147,brass)
      slash(d,0,-11.483,side*(1.139+.472*i),-9.398-i*.529,.44,.19,chalk,.226)
    }
  }
  lettering(b,'BROOKLYN',0,-12.526,1.935,.811,milk,.963)
  ring(d,0,-10.791,.469,.701,0,green)
  ring(d,0,-10.791,.484,.557,0,gold)
  heron(d,0,-10.846,.516,.416,-1,green,slate)
  d.box(0,-13.718,1.28,3.89,.103,.423,milk)
  b.pop()
  d.pop()
  light(0,-13.991,gate+.914,7.46,0xffb366,1.17)
}

function entry(site,random) {
  const {b,d,place}=site
  for (const side of both) {
    for (const x of [3.314,15.851]) {
      const u=side*x
      place(u,-10.291,gate+.221,1.509,17.496,.715,buff)
      place(u,-17.81,gate+.498,1.774,2.492,.863,plinth)
      place(u,-16.529,gate+.514,1.814,.293,.886,chalk)
      place(u,-3.031,gate+.452,1.796,1.85,.961,rose)
      place(u,-2.063,gate+.391,1.96,.269,1.114,brass)
      d.box(u,-10.33,-gate-.611,.946,12.481,.131,rose)
      for (const k of [-1,0,1]) d.box(u+k*.29,-10.012,-gate-.682,.127,12.251,.133,copper)
      d.box(u,-15.315,-gate-.749,.83,2.291,.433,green)
      b.box(u,-15.26,-gate-1.013,.521,1.926,.162,milk)
      d.box(u,-14.091,-gate-.88,1.143,.249,.686,brass)
      d.box(u,-16.439,-gate-.919,.83,.171,.58,copper)
    }
    const u=side*9.565
    place(u,-9.168,gate+.043,11.111,12.06,.178,rose)
    place(u,-3.446,gate+.202,11.926,.813,.644,copper)
    b.box(u,-3.922,-gate-.264,12.01,.242,.806,chalk)
    for (let k=-6;k<=6;k++) d.box(u+k*.845,-4.221,-gate-.317,.436,.41,.592,plinth)
    for (const batch of [b,d]) batch.push(u,0,-gate,Math.PI)
    fanlight(b,d,0,-8.515,.153,4.872,random,side)
    d.pop()
    b.pop()
    site.solid(u,-8.72,gate+.534,3.419,2.414,.657)
    kiosk(site,side,random)
  }
  marquee(site)
}

// A wayfinding panel and the old dedication plate. Polished bolts and the
// offset at the foot of each frame are just visible from the top step.
function directory(d,side) {
  d.push(side*3.314,-17.437,-gate-.955,Math.PI)
  d.box(0,0,0,1.114,1.226,.089,brass)
  inset(d,0,0,.052,1.031,1.142,green)
  for (const x of both) for (const y of both)
    ring(d,x*.447,y*.506,.068,.026,0,brass,6)
  if (side===1) {
    inset(d,0,.074,.074,.814,.741,{kind:'paper',color:0xe2c69c})
    for (let k=-2;k<=2;k++) {
      inset(d,k*.15,.074,.08,.017,.716,mint)
      inset(d,0,.074+k*.151,.08,.794,.012,mint)
    }
    slash(d,-.129,-.293,.083,.439,.089,.139,copper)
    slash(d,-.342,-.221,.234,.341,.097,.037,canvas)
    for (const t of [-.197,-.086,.159,.286])
      ring(d,t-.115,t,.102,.028,0,rose,8)
    lettering(d,'EAST',0,-.406,.086,.091,chalk,.956)
  } else {
    // The suspension profile is cut into the bronze as a continuous line.
    for (const x of both) {
      inset(d,x*.218,.245,.072,.049,.354,brass)
      inset(d,x*.218,.427,.072,.076,.042,chalk)
      slash(d,x*.408,.131,x*.218,.393,.075,.02,brass)
      slash(d,x*.218,.396,x*.093,.222,.081,.021,brass)
      slash(d,x*.093,.222,0,.194,.083,.019,brass)
    }
    inset(d,0,.111,.073,.864,.048,brass)
    for (let k=0;k<7;k++)
      inset(d,0,-.025-k*.059,.076,k===6?.382:k%3?.743:.789,.019,k%3?brass:buff)
  }
  d.pop()
}

function court({d,place,bulb},random) {
  // A flush brass sunburst at the foot of the stairs.
  const at=(a,r,h)=>[Math.sin(a)*r,street+h,-gate-4.813-Math.cos(a)*r]
  for (let i=0;i<36;i++) {
    const a=i*Math.PI/18,c=a+Math.PI/18
    d.tri(at(a,0,.021),at(a,2.628,.021),at(c,2.628,.021),i%3?green:copper)
    d.quad(at(a,2.652,.023),at(c,2.652,.023),at(c,2.782,.023),at(a,2.782,.023),brass)
    d.tri(at(a,.504,.037),at(c,.504,.037),at((a+c)*.5,i%2?1.579:2.47,.037),i%3?brass:buff)
  }
  for (const side of both) {
    directory(d,side)
    const x=side*3.79,q=gate+5.123
    place(x,street+.414,q,.879,.899,.879,plinth)
    place(x,street+.846,q,.928,.16,.926,buff)
    place(x,street+2.483,q,.349,3.127,.349,green)
    place(x,street+3.87,q,.712,.346,.724,copper)
    place(x,street+4.496,q,.641,1.057,.664,milk)
    place(x,street+5.083,q,1.037,.241,1.04,green)
    place(x,street+5.236,q,.641,.139,.644,brass)
    for (const a of both) for (const c of both)
      d.box(x+a*.3,street+4.511,-q+c*.314,.063,1.051,.063,green)
    bulb(x,street+4.459,q,.423,0xffad55,.384)
    d.box(side*2.112,street+.02,-gate-1.42,.158,.024,3.084,copper)
    // Leaves collect at the lamp plinth and against the booth shutters.
    for (let i=0;i<47;i++) {
      const x=side*(i<16?4.31+random()*1.37:6.43+random()*8.621)
      const q=gate+(i<16?3.513+random()*2.13:1.114+random()**2*2.18)
      const yaw=random()*Math.PI*2, size=.037+random()*.061
      const u=size*Math.cos(yaw), v=size*Math.sin(yaw), y=street+.025
      const l=[x-u,y,-q-v], r=[x+u,y+.011,-q+v]
      d.tri(l,r,[x-v*.49,y+.031,-q+u*.49],i%3?buff:rose)
      d.tri(l,r,[x+v*.54,y+.024,-q-u*.54],i%2?canvas:brass)
    }
  }
}

export function plaza(site,random) {
  entry(site,random)
  court(site,random)
}
