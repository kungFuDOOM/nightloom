import {Batch,rng} from '../batch.js'
import {beacon,bone,both,iron,metal,oxide,rig,shade,stay,tin,wire} from './steel.js'

const asphalt=metal(0x373044), cable=metal(0x252538)
const quay=-19.05
const hinge=2.133, shoulder=3.703
const hazard={kind:'paint',color:0xf59e4c}
const flood={kind:'light',color:0xffb263,glow:-1.69}
const stone={color:0x967772,kind:'stone'}
const enamel=[
  [0x783f44,0xb45141,0xd6724a],
  [0x42435a,0x8c514b,0xcb7e4d],
  [0x304557,0x527075,0x86a29e]
].map(row=>row.map(metal))

function rail(b,x0,x1,y,z,coat) {
  const n=Math.ceil((x1-x0)/2.15)
  for (let i=0;i<=n;i++) b.box(x0+i*(x1-x0)/n,y+.521,z,.065,1.08,.066,coat)
  b.box((x0+x1)/2,y+1.061,z,x1-x0+.08,.068,.072,coat)
  b.box((x0+x1)/2,y+.49,z,x1-x0,.043,.052,wire)
}

function sill(b,side,random,dark,rim) {
  // Rust creeps down from the base plates, thickest below the drains.
  b.push(3.12*side,0,0)
  for (const q of both) {
    for(const z of [-2.23,-.61,1.484,2.3]) {
      b.box(q*.552,.97,z,.087,.664,.113,iron)
      for(let j=0;j<5;j++) {
        const u=z+(random()-.5)*.377,x=q*.858
        b.tri([x,.504,u-.046],[x,.495,u+.049],[x,.496-random()*.384,u-.021],
          j%2?0x74474a:0x805452)
      }
    }
    // Small splice plates on each exposed end.
    b.box(0,.963,q*2.852,.922,.569,.066,dark)
    b.box(0,1.32,q*2.936,1.17,.059,.044,rim)
    for (const s of both) {
      for (const y of [.787,1.124,1.681]) {
        b.rod([s*.342,y,q*2.824],[s*.342,y,q*2.932],.054,y>1.5 ? iron : rim,5)
      }
    }
    for(let i=0;i<4;i++) {
      const u=-.504+i*.242
      b.quad([u,1.811,q*2.869],[u+.143,1.811,q*2.869],[u+.24,1.902,q*2.869],[u+.098,1.902,q*2.869],bone)
    }
    for(let i=0;i<16;i++) {
      const u=(random()-.5)*1.6,z=q*3.146
      b.tri([u,.484,z],[u+.043,.501,z],[u-.013,.493-random()*.297,z],
        i%3?0x795557:0x685161)
    }
  }
  b.pop()
}

function base(ctx,b,x,top,[dark,paint,rim]) {
  b.push(x,quay,-130)
  const rise=top-quay
  const random=rng(x+109)
  // The quay is walkable under the trestle. Keep the low boxes on the
  // actual feet, and the transverse ties up above a pedestrian's head.
  function block(u,y,z,w,h,d,color,grip=false) {
    b.box(u,y,z,w,h,d,color)
    ctx.solid(x+u,quay+y,z-130,w,h,d,{tag:'crane',grip})
  }
  // Follow the changing footprint of each sloping leg and knee brace.
  function brace(a,c,w,d,color,n) {
    b.beam(a,c,w,d,color,[0,0,1])
    const dx=(c[0]-a[0])/n, dy=(c[1]-a[1])/n, dz=(c[2]-a[2])/n
    for (let j=.5;j<n;j++) {
      ctx.solid(x+a[0]+dx*j,quay+a[1]+dy*j,a[2]-130+dz*j,
        w+Math.abs(dx)*.46,dy,d+Math.abs(dz)*.46,{tag:'crane',grip:false})
    }
  }
  for (const i of both) {
    // A clear path for bicycles beside the railing, z < -133.13.
    ctx.contact(x+3.12*i,quay,-130,1.8,4.18,.61)
    block(3.12*i,.24,0,1.69,.53,6.26,stone)
    block(3.12*i,.526,0,1.55,.19,6.084,asphalt)
    block(3.12*i,.99,0,1.09,.78,5.69,dark)
    block(3.12*i,1.38,0,1.28,.15,5.89,paint)
    sill(b,i,random,dark,rim)
    block(0,3.28,2.252*i,5.71,.58,.42,iron)
    b.box(0,3.03,2.252*i,5.752,.098,.54,dark)
    b.box(0,3.535,2.252*i,5.752,.077,.499,rim)
    b.beam([3.12*i,1.35,2.37],[1.93*i,8.3,-1.86],.217,.21,dark)
    b.beam([3.12*i,1.35,-2.37],[1.93*i,8.3,1.86],.217,.21,iron)
    for (const k of both) {
      b.box(2.41*i,3.285,2.511*k,.495,.653,.111,dark)
      for(const h of [3.11,3.47]) b.rod([2.41*i,h,2.511*k],[2.41*i,h,2.612*k],.061,rim,6)
      block(3.12*i,1.694,2.37*k,1.16,.52,.956,oxide)
      brace([3.12*i,1.79,2.37*k],[1.93*i,8.21,1.86*k],.732,.66,paint,5)
      b.beam([3.12*i,1.79,2.69*k],[1.93*i,8.21,2.18*k],.805,.135,rim,[0,0,1])
      brace([2.63*i,4.33,2.19*k],[0,8.1,1.86*k],.43,.33,dark,5)
      b.box(3.12*i,2.11,2.37*k,.879,.19,.887,iron)
    }
  }
  block(0,8.11,0,5.21,.77,4.97,dark,true)
  block(0,8.49,0,5.39,.166,5.33,rim,true)
  // Four uprights flank a zigzag of narrow stair flights.
  const bays=Math.round((rise-9)/4)
  for (let k=0;k<4;k++) {
    b.push(0,0,0,k*Math.PI/2)
    b.box(1.823,(rise+7.8)*.5,1.823,.345,rise-8.71,.34,paint)
    b.box(1.823,(rise+7.8)*.5,2.002,.4,rise-8.75,.081,rim)
    for (let j=0;j<bays;j++) {
      const a=8.556+j*(rise-9.16)/bays, c=a+(rise-9.16)/bays
      b.beam([-1.827,a,1.82],[1.827,c,1.82],.143,.194,dark)
      b.beam([1.827,a,1.753],[-1.827,c,1.753],.12,.157,paint)
      b.box(0,c,1.832,3.72,.206,.232,dark)
      b.box(1.818,c,1.846,.484,.797,.482,paint)
      b.box(1.818,c-.237,1.846,.524,.093,.52,dark)
    }
    b.pop()
  }
  for (let i=0;i<bays*2;i++) {
    const y=8.556+i*(rise-9.16)/(bays*2), t=y+(rise-9.16)/(bays*2)
    const q=(i%2?1:-1)
    b.beam([1.29*q,y,.42*q],[-1.29*q,t,.42*q],.738,.139,iron)
    b.box(1.32*q,y,0,.743,.168,1.65,dark)
    b.beam([1.28*q,y+.88,.78*q],[-1.28*q,t+.88,.78*q],.069,.072,oxide)
    b.box(1.28*q,y+.43,.78*q,.076,.91,.077,iron)
  }
  for (const s of both) {
    rail(b,-2.47,2.47,8.54,2.472*s,dark)
    rail(b,-2.47,2.47,rise-.613,2.478*s,dark)
  }
  b.box(0,rise-.911,0,5.232,.642,5.232,dark)
  for(const [a,h,r,color] of [[-1.23,.206,2.921,shade],[-.83,.426,2.74,paint],[-.403,.282,2.443,iron]]) {
    b.rod([0,rise+a,0],[0,rise+a+h,0],r,color,16)
  }
  b.pop()
  const toe=quay+8.49
  ctx.solid(x,(toe+top)/2,-130,4.09,top-toe,4.09,{tag:'crane'})
}

function deck(b,solid,[dark,paint,rim]) {
  // The short end is a stack of iron counterweights under a railed service deck.
  b.box(-3.242,.232,0,13.884,.515,5.213,dark)
  b.box(-3.242,.557,0,13.932,.169,5.274,paint)
  solid(-3.242,.319,0,13.932,.639,5.274)
  b.box(-8.798,-1.199,0,2.941,2.794,4.008,shade)
  solid(-8.798,-1.199,0,2.941,2.794,4.008)
  for (let i=0;i<5;i++) {
    b.box(-8.891,-.259-i*.526,0,2.974,.444,4.193,i%2 ? asphalt : iron)
  }
  b.box(-10.065,1.699,0,.054,.067,5.062,dark)
  b.box(-10.065,1.303,0,.052,.065,5.062,wire)
  for (const q of both) {
    b.box(-3.25,.441,2.632*q,13.967,.091,.079,rim)
    b.box(-3.32,-.238,1.73*q,13.634,.495,.471,iron)
    b.box(-3.32,-.521,1.73*q,13.673,.121,.601,paint)
    for (const x of [-9.933,-7.872]) b.box(x,-1.12,2.14*q,.257,2.422,.185,paint)
    rail(b,-10.021,1.25,.62,2.518*q,dark)
    b.box(-9.96,.268,2.677*q,.29,.154,.103,flood)
  }
  // Machinery house and the two exposed drums.
  b.box(-6.34,1.701,0,4.542,2.147,3.399,paint)
  b.box(-6.34,2.808,0,4.763,.135,3.698,dark)
  b.box(-6.34,2.95,0,4.68,.174,3.64,rim)
  solid(-6.34,1.835,0,4.68,2.4,3.64)
  // Descending the boom puts the player next to the winch. Keep the
  // narrow gap below the drums and bevel their upper landing surface.
  solid(-3,1.576,0,1.35,1.17,2.557,{grip:false})
  solid(-3,2.252,0,.956,.211,2.557,{grip:false})
  for (const s of both) {
    b.box(-6.373,1.813,1.711*s,3.891,1.397,.105,dark)
    b.box(-7.358,1.815,1.786*s,1.598,1.319,.088,iron)
    for(let i=0;i<7;i++) b.box(-7.358,1.243+i*.177,1.879*s,1.552,.086,.114,paint)
    for (const x of [-5.949,-5.029]) {
      b.box(x,1.824,1.792*s,.859,1.266,.117,paint)
      b.box(x+.244,1.697,1.884*s,.166,.069,.089,shade)
    }
    b.box(-3.006,1.15,1.358*s,1.497,1.047,.201,dark)
    solid(-3.006,1.15,1.358*s,1.497,1.047,.201,{grip:false})
    b.rod([-3,1.663,.187*s],[-3,1.663,1.21*s],.669,cable,10)
    for(const z of [.179,1.224]) b.rod([-3,1.663,(z-.061)*s],[-3,1.663,(z+.061)*s],.829,oxide,10)
    b.rod([-3,1.663,1.273*s],[-3,1.663,1.644*s],.309,rim,10)
    for (let j=0;j<5;j++) {
      const z=(.329+j*.192)*s
      b.rod([-3,1.663,z],[-3,1.663,z+.071*s],.702,iron,10,.702,false)
    }
    b.box(-8.35,1.994,s*1.681,.299,2.799,.234,dark)
    b.beam([-8.33,3.428,1.667*s],[-9.63,.61,1.66*s],.178,.283,paint)
    b.rod([-8.35,3.404,1.452*s],[-8.35,3.404,1.86*s],.236,rim,8)
  }
}

function cabin(b,solid,[dark,paint,rim]) {
  const warm={color:0xff9141,kind:'glass',glow:-.895}
  const blue={color:0x455475,kind:'glass'}
  // Sloped forward panes look down onto the working apron.
  b.push(2.41,0,2.48)
  b.box(0,.561,0,3.28,.241,2.19,iron)
  b.box(0,1.123,0,2.832,.9,1.975,paint)
  b.box(.016,1.51,0,2.953,.161,2.053,bone)
  b.box(.18,3.196,0,3.473,.164,2.232,rim)
  b.box(.207,3.061,0,3.502,.131,2.259,dark)
  b.box(1.822,3.158,0,.944,.105,2.226,paint)
  b.box(2.28,3.152,0,.104,.181,2.252,rim)
  b.box(-.57,3.35,0,1.127,.214,.925,dark)
  b.box(-.592,3.47,0,1.209,.094,.989,paint)
  b.box(-1.378,2.118,0,.134,1.883,1.943,dark)
  for (const q of both) {
    const z=.968*q
    b.beam([1.389,1.54,z],[1.799,3.04,z],.139,.169,paint)
    b.box(-.277,2.203,z,.103,1.775,.138,paint)
    b.quad([-1.363,1.57,z],[1.416,1.57,z],[1.784,3.04,z],[-1.363,3.04,z],blue)
    b.quad([-.197,1.606,z+.048*q],[1.36,1.606,z+.048*q],[1.608,2.72,z+.048*q],[-.197,2.26,z+.048*q],warm)
    b.box(-.91,1.099,z,.183,.088,.169,shade)
    b.box(-.82,2.197,z+.047*q,.702,.079,.097,iron)
    b.beam([1.393,.493,.977*q],[.151,-.376,-.751],.15,.161,dark)
  }
  b.quad([1.398,1.56,-.973],[1.398,1.56,.973],[1.788,3.04,.973],[1.788,3.04,-.973],blue)
  b.quad([1.473,1.664,-.889],[1.473,1.664,.889],[1.68,2.438,.889],[1.58,2.074,-.889],warm)
  b.beam([1.431,1.543,0],[1.828,3.049,0],.111,.129,iron)
  b.box(1.465,1.236,0,.182,.29,.982,dark)
  b.box(1.591,1.21,0,.091,.183,.8,flood)
  b.pop()
  solid(2.549,1.864,2.48,3.423,2.807,2.232)
}

function gallows(b,lights,len,peak,head,[dark,paint,rim]) {
  // A pair of backstays anchor to the counterweight. The load lines
  // rise over the sheaves and run in a shallow catenary beside the chords.
  for (const s of both) {
    const z=s*1.246
    b.box(-3.767,.879,z,.479,.512,.639,iron)
    b.box(-3.767,.946,z,.653,.125,.716,paint)
    b.beam([2,1,z],[-1.321,head,.71*s],.322,.34,paint)
    b.beam([-3.77,1,z],[-1.321,head,.71*s],.24,.28,dark)
    const brace=[2-3.321*.2,1+(head-1)*.2,z*.914]
    b.beam(brace,[-1.031,head,.739*s],.179,.174,dark)
    b.beam([-1.44,.63,z],brace,.177,.21,iron)
    b.box(-1.44,.714,z,.485,.182,.429,dark)
    for (let i=1;i<5;i++) {
      const t=i/5, h=1+(head-1)*t
      const a=[-3.77+2.449*t,h,z*(1-.43*t)], c=[2-3.321*t,h,z*(1-.43*t)]
      b.beam(a,c,.124,.155,rim)
      b.beam(a,[c[0]-.664,h+(head-1)/5,c[2]-.108*s],.093,.109,dark)
    }
    const saddle=[-1.303,head+.36,.71*s]
    stay(b,saddle,[-8.35,3.446,s*1.659],.059,.064,wire)
    stay(b,[-3.612,1.782,.687*s],[-1.698,head+.17,.717*s],.052,.038,cable)
    // Clamps sit astride the walking strip, clear of the running surface.
    for (const [x,high] of [[len-2.13,true],[len*.61,false]]) {
      const t=(x-hinge)/(len-.85-hinge), y=shoulder+(peak-shoulder)*t
      b.box(x,y-.16,.567*s,.455,.257,.383,paint)
      b.box(x,y+.058,.627*s,.251,.334,.206,dark)
      b.rod([x,y+.128,.428*s],[x,y+.128,.826*s],.135,rim,8)
      b.rod([x,y+.128,.784*s],[x,y+.128,.88*s],.075,tin,6)
      const start=high ? saddle : [-1.303,head-.38,s*.842], end=[x,y+.128,s*.627]
      stay(b,start,end,high ? .053 : .042,high ? .297 : .152,high ? cable : wire)
      const ferrule=d=>[x-d,end[1]+d*(start[1]-end[1]-(high ? 1.19 : .608))/(x-start[0]),end[2]]
      b.rod(ferrule(.199),ferrule(.82),.089,oxide,7)
    }
    b.rod([-1.3,head,.483*s],[-1.3,head,.973*s],.552,iron,10)
    b.rod([-1.3,head,.951*s],[-1.3,head,1.113*s],.31,rim,10)
  }
  b.box(-1.266,head-.734,0,.863,.54,2.332,paint)
  b.box(-1.266,head-.118,0,.389,1.301,.52,iron)
  b.box(-1.266,head+.536,0,.64,.172,.897,rim)
  beacon(b,lights,-1.266,head+.879,0,.196)
}

function pendant(b,drop) {
  const low=-drop
  for (const s of both) {
    b.rod([.35*s,-1.252,0],[.246*s,low,0],.044,cable,5)
    b.rod([0,low,.117*s],[0,low,.433*s],.584,hazard,10)
    b.rod([0,low,.42*s],[0,low,.494*s],.268,iron,8)
    b.rod([0,low,.465*s],[0,low,.549*s],.141,tin,8)
    b.box(0,low-.51,.334*s,.763,.084,.047,hazard)
  }
  b.rod([0,low,-.126],[0,low,.126],.426,iron,10)
  b.box(0,low-.37,0,.824,.78,.664,iron)
  b.rod([0,low-.674,0],[0,low-1.006,0],.263,oxide,8)
  let last=[0,low-.998,0]
  const curve=[[-.296,1.184],[-.362,1.43],[-.278,1.697],[-.062,1.811],
    [.173,1.753],[.315,1.598],[.358,1.353]]
  for (let i=0;i<curve.length;i++) {
    const p=[curve[i][0],low-curve[i][1],0]
    b.rod(last,p,.118-i*.009,iron,7,i<6?.122-i*.009:.026)
    last=p
  }
}

function nose(b,lights,solid,len,peak,drop,[dark,paint,rim]) {
  b.push(len,peak,0)
  b.box(0,-.504,0,2.188,.749,1.873,dark)
  b.box(0,-.113,0,2.237,.222,1.996,paint)
  b.box(-.138,-.027,0,1.665,.08,1.44,dark)
  for(let i=0;i<11;i++) b.box(-.899+i*.147,.016,0,.086,.03,1.366,i%4 ? paint : rim)
  solid(len,peak-.46,0,2.232,.92,1.996)
  b.box(.081,-1.06,0,1.743,.528,1.256,iron)
  for (const s of both) {
    b.rod([0,-1.046,s*.593],[0,-1.046,s*.79],.667,rim,10)
    b.rod([0,-1.046,s*.761],[0,-1.046,s*.853],.33,asphalt,10)
    b.rod([0,-1.046,s*.827],[0,-1.046,s*.926],.184,tin,10)
    b.box(-.894,-.48,.937*s,.239,.868,.243,paint)
    b.box(-.068,-.136,.977*s,2.104,.085,.126,rim)
    b.box(-.068,-.841,.96*s,2.137,.068,.106,asphalt)
    for (const q of both) {
      const x=.929*q,z=.817*s
      if (s>0 || q<0) {
        b.rod([x,-.036,z],[x,.034,z],.101,iron,8)
        b.rod([x,.021,z],[x,.083,z],.059,tin,6)
      }
      b.rod([x,-.411,z*1.198],[x,-.411,z*1.332],.081,rim,6)
    }
    for(let i=0;i<4;i++) {
      const u=-.777+.417*i
      b.quad([u,-.837,.974*s],[u+.193,-.837,.974*s],[u+.448,-.241,.974*s],[u+.255,-.241,.974*s],bone)
    }
  }
  b.box(1.117,-.533,0,.081,.418,1.439,iron)
  for(const q of both) b.box(1.179,-.575,.403*q,.092,.151,.446,flood)
  b.box(.829,.179,-.781,.276,.356,.245,iron)
  lights.push(len,peak,0)
  beacon(b,lights,.829,.542,-.781,.154)
  lights.pop()
  pendant(b,drop)
  b.pop()
}

// Shallow cleats and rough plate joints break up the long sloping highlight.
// The variation follows the actual stretch of each truss bay.
function footway(b,point,count,[dark,paint,rim]) {
  const random=rng(1624+count)
  const tread=(u,z,lift=0)=>{
    const [x,y]=point(u,true,0)
    return [x,y+.209+lift,z]
  }
  for (let j=0;j<count;j++) {
    const joint=j%2===0
    for (let k=0;k<5;k++) {
      const u=j+k*.2
      const seam=k===0 && joint
      b.beam(tread(u,-.395,.019),tread(u,.395,.019),seam ? .129 : .042,.039,
        seam ? paint : random()>.63 ? iron : asphalt)
      const v=u+.02+random()*.113,z=(random()-.5)*.724
      b.tri(tread(v,z,.02),tread(v+.032,z+.023,.02),tread(v+.121,z-.019,.02),
        random()<.65 ? paint : rim)
    }
    for(const s of both) {
      if (joint) {
        const [x,y,z]=point(j,false,s)
        b.rod([x,y,z+s*.113],[x,y,z+s*.192],.084,rim,6)
        b.beam([x,y+.133,z],[x,y+.351,z],.18,.165,dark)
      }
      if(j%4===2) {
        const u=j+.04
        b.beam(tread(u,.428*s,.024),tread(u+.251,.428*s,.024),.124,.06,bone)
      }
    }
  }
}

function jib(b,solid,yaw,len,peak,[dark,paint,rim]) {
  const from=hinge, to=len-.85, start=shoulder
  const count=2*Math.round(Math.hypot(to-from,peak-start)/4.67)
  const top=t=>start+(peak-start)*t
  const point=(i,upper,s)=> {
    const t=i/count
    return [from+(to-from)*t,top(t)-(upper ? .209 : 2.414-.67*t),s*(upper ? .345 : 1.046-t*.369)]
  }
  // Sloped contacts run along local Z. Keep each chord separate so a
  // pedestrian on the operator's deck can pass under the raised boom.
  function span(a,c,w,h,grip=true) {
    const dx=c[0]-a[0], dz=c[2]-a[2], length=Math.hypot(dx,dz)
    const slope=(c[1]-a[1])/length
    solid(a[0]+dx/2,(a[1]+c[1])/2,a[2]+dz/2,w,h,length,
      {yaw:yaw+Math.atan2(dx,dz),slope,grip})
  }
  const foot=[from,1.386,0]
  for (const s of both) {
    const pivot=[from,foot[1],s*1.1]
    b.box(from,1.027,1.136*s,1.176,.818,.468,dark)
    solid(from,1.312,1.143*s,1.16,1.35,.74,{grip:false})
    for(const [z0,z1,r,color] of [[.771,1.299,.669,paint],[1.261,1.491,.415,dark],[1.464,1.567,.261,rim]]) {
      b.rod([from,foot[1],z0*s],[from,foot[1],z1*s],r,color,12)
    }
    b.beam(pivot,point(0,true,s),.26,.273,paint)
    b.beam(point(0,false,s),point(count,false,s),.26,.207,paint)
    span(point(0,false,s),point(count,false,s),.26,.239)
    b.beam(point(0,true,s),point(count,true,s),.174,.22,paint)
    for (let i=0;i<count;i++) {
      const hi=(i%2===1)
      const a=point(i,hi,s), c=point(i+1,!hi,s)
      b.beam(a,c,.156,.144,i%3 ? dark : paint)
      b.box(...a,.393,.256,.281,hi?rim:dark)
      if (i%4===0) {
        b.beam(point(i,false,s),point(i,true,s),.181,.169,paint)
      }
      if (i%4===2) {
        b.beam(point(i,false,s),point(i+2,true,s),.049,.059,wire)
      }
    }
  }
  for(let j=0;j<count;j+=2) {
    b.beam(point(j,false,-1),point(j,false,1),.204,.168,dark)
    b.beam(point(j,false,-1),point(j+2,false,1),.115,.083,iron)
    span(point(j,false,-1),point(j,false,1),.204,.168,false)
    span(point(j,false,-1),point(j+2,false,1),.115,.098,false)
    b.beam(point(j+1,true,-1),point(j+1,true,1),.366,.208,paint)
  }
  b.beam(point(count,false,-1),point(count,false,1),.188,.28,iron)
  for(const s of both) b.beam(point(count,false,s),[len-.481,peak-.424,.71*s],.251,.358,paint)
  b.beam([from,start-.09,0],[to,peak-.09,0],.922,.18,dark)
  for(const q of both) b.beam([from,start-.045,.431*q],[to,peak-.045,.431*q],.093,.12,rim)
  footway(b,point,count,[dark,paint,rim])
  span([from,start-.132,0],[to,peak-.132,0],.956,.286)
}

export function crane(ctx,lights,id,x,tip,z,y,height) {
  const b=new Batch(), coat=enamel[id]
  const len=Math.hypot(tip-x,z+130), yaw=Math.atan2(-130-z,tip-x)
  const rise=height-y
  base(ctx,b,x,y,coat)
  const solid=rig(ctx,b,x,-130,yaw,'crane',y)
  lights.push(x,y,-130,yaw)
  deck(b,solid,coat)
  cabin(b,solid,coat)
  gallows(b,lights,len,rise,[12.934,10.154,16.071][id],coat)
  jib(b,solid,yaw,len,rise,coat)
  nose(b,lights,solid,len,rise,[8.45,12.71,17.43][id],coat)
  b.pop()
  lights.pop()
  b.build(ctx,{name:'Pier crane '+(id+1),shadow:false})
}
