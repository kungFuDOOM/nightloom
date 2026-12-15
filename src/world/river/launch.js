import { Batch, rng } from '../batch.js'

// A yard launch in bridge colours and a fast passenger launch based on the
// same chine. The maintenance crew needs an open foredeck under the hook.
const rust=0xb94932, honey=0xf8ac31, paper=0xffebc5, navy=0x1e2b44
const ink={kind:'iron',color:0x19233b}, brass={kind:'zinc',color:0xf2a758}
const amber={kind:'light',color:0xffbb6e,glow:-1.63}
const rubber={kind:'tar',color:0x161629}, grain={kind:'wood',color:0xad7859}
const lamp=(color,glow)=>({color,kind:'light',glow})
const glass={kind:'glass',color:0x375173}
const height=1.62
const hull=[[-9.3,2.36],[-8.18,3.23],[-5.8,3.5],[3.81,3.5],[6.17,3.04],[8.09,1.93],[9.3,.42]]
const signs=[-1,1]
const wire=(b,a,c,r,style)=>b.rod(a,c,r,style,5,r,false)

function hullPlates(b, shapes, taxi) {
  const color=taxi?0xe3851a:0x2e6269
  const base=taxi?0x20334f:0x96342a
  const rngPaint=rng(taxi?6217:8956)
  const ring=hull.concat([...hull].reverse().map(([x,w])=>[x,-w]))
  const belt=[
    [-1,.87,.76,0x9b4138],[.17,.925,.84,base],[.36,.947,.87,navy],
    [.55,.96,.89,color],[1.32,.992,.98,ink],[1.42,1,1,taxi?honey:rust],
    [height,1,1,null]
  ]
  for(let i=0;i<ring.length;i++){
    const start=ring[i], end=ring[(i+1)%ring.length]
    const at=([x,z],[y,run,flare])=>[x*run,y,z*flare]
    for(let j=1;j<belt.length;j++){
      const lo=belt[j-1], hi=belt[j]
      b.quad(at(start,lo),at(end,lo),at(end,hi),at(start,hi),lo[3])
    }
    const edge=([x,z])=>[x,height,z]
    b.tri(edge(start),edge(end),[0,height,0],taxi?0x957264:0x866562)
  }
  // Narrow the draft to match the flare at swimming height. The treads
  // on the short ladder span the open slot in the port rail.
  const hit=(x,y,z,w,h,d,yaw=0,grip=false)=>shapes.push({x,y,z,w,h,d,yaw,grip})
  for(let i=1;i<hull.length;i++){
    const [x,w]=hull[i-1], [x1,w1]=hull[i]
    const n=Math.ceil(Math.abs(w-w1)/.48)||1
    for(let j=0;j<n;j++){
      const k=(j+.5)/n, center=x+(x1-x)*k, span=(x1-x)/n, depth=2*(w+(w1-w)*k)
      hit(center,1.145,0,span,.95,depth-.075,0,true)
      hit(center*.925,-.164,0,.925*span,1.67,depth*.85)
    }
  }
  const rail=(a,c)=>{
    const len=Math.hypot(a[0]-c[0],a[1]-c[1]), n=Math.ceil(len/1.84)
    const line=(u,h)=>[a[0]+(c[0]-a[0])*u,height+h,a[1]+(c[1]-a[1])*u]
    for(let j=0;j<=n;j++) wire(b,line(j/n,0),line(j/n,.91),.039,paper)
    for(const h of [.47,.91]) wire(b,line(0,h),line(1,h),h>.5?.045:.024,taxi?paper:honey)
    hit((a[0]+c[0])*.5,height+.45,(a[1]+c[1])*.5,len,.9,.08,-Math.atan2(c[1]-a[1],c[0]-a[0]))
  }
  rail([-9.13,-2.34],[-9.13,2.34])
  rail([9.14,-.44],[9.14,.44])
  for(const side of signs){
    const pt=(x,z)=>[x,side*z]
    for (let i=1;i<hull.length;i++){
      const [x,z]=hull[i-1], [x1,z1]=hull[i]
      const a=pt(x*.982,z*.967), c=pt(x1*.982,z1*.967)
      if (i===3 && side<0) {
        rail(a,pt(.27,3.38))
        rail(pt(1.66,3.38),c)
      } else rail(a,c)
    }
    for(const x of [-4.8,-2,.6,3.32]){
      const z=3.51*side
      b.rod([x,1.065,z-.08*side],[x,1.065,z+.12*side],.361,rubber,10)
      b.rod([x,1.065,z+.13*side],[x,1.065,z+.146*side],.19,color,10)
      wire(b,[x-.25,height+.48,z*.967],[x,1.145,z+.189*side],.029,grain)
      wire(b,[x+.14,height+.48,z*.967],[x,1.145,z+.17*side],.013,grain)
      b.box(x,1.51,z,.56,.09,.077,paper)
    }
    // Exposed primer follows the wet edge in gouged, horizontal streaks.
    const point=(x,y)=>[x,y,side*(3.133+(y-.55)*.41)]
    for(let i=0;i<28;i++) {
      const x=-5.32+rngPaint()*7.71, h=.625+rngPaint()*.57
      const d=.023+rngPaint()**2*.055, run=.21+.73*rngPaint()**2
      const tone=taxi ? (rngPaint()<.5?0xbc5d23:0xfca944) : (rngPaint()<.5?0x25495b:0x50787a)
      b.tri(point(x,h),point(x+run,h+.046),point(x+run*.29,h+d),tone)
    }
    // Drain ports and polished mooring bitts.
    for(const x of [-3.7,-.52,2.54]){
      b.box(x,1.22,3.399*side,.46,.083,.05,ink)
      b.box(x,1.27,3.42*side,.49,.035,.035,brass)
      for(let j=0;j<4;j++) {
        const a=x+.36*(rngPaint()-.5)
        b.tri(point(a,1.19),point(a+.03+rngPaint()*.052,1.19),
          point(a+.04,.66+rngPaint()*.44),j===1?0xaa5747:0x794143)
      }
    }
    for(const [x,z] of [[7.02,1.63],[-8.03,2.34]]){
      b.box(x,1.68,z*side,.68,.1,.34,navy)
      for(const u of [-.16,.16]) b.rod([x+u,1.69,z*side],[x+u,1.99,z*side],.084,ink,6)
      b.box(x,1.99,z*side,.74,.08,.18,0x69666b)
    }
  }
  if (taxi) {
    for(let i=0;i<7;i++) b.box(.96,.2+.224*i,-3.66,.81,.059,.19,brass)
    for(const x of [.58,1.34]) {
      wire(b,[x,0,-3.68],[x,1.66,-3.68],.035,paper)
      wire(b,[x,1.66,-3.68],[x,1.66,-3.28],.035,paper)
    }
  } else {
    // A diver's staircase is lowered while the service crew is moored.
    // One broad bottom tread sits just above the water.
    const tread=(z,y,d)=>{
      b.box(.96,y-.067,z,1.28,.134,d,ink)
      b.box(.96,y-.021,z-d*.5,1.27,.042,.063,honey)
      shapes.push({x:.96,y:y-.067,z,w:1.28,h:.134,d,tag:'pier',grip:false})
    }
    tread(-6.065,.318,.925)
    for(let i=0;i<6;i++) tread(-5.42+.354*i,.536+.216*i,.354)
    for(const x of [.312,1.608]){
      b.beam([x,.126,-5.816],[x,1.47,-3.47],.107,.153,navy)
      b.beam([x,.159,-6.47],[x,.159,-5.61],.106,.14,navy)
      wire(b,[x,.27,-5.91],[x,.94,-5.91],.047,paper)
      wire(b,[x,.94,-5.91],[x,2.41,-3.54],.048,paper)
      wire(b,[x,2.41,-3.54],[x,2.49,-3.36],.048,paper)
    }
  }
  for(const x of [-5.5,-3.3,-1.1,1.1,3.3,5.5]){
    b.box(x,height+.015,0,.022,.016,5.7,0x68434c)
    b.box(x+.029,height+.014,0,.019,.02,5.7,0xbd886c)
  }
}

// Commuters read as cut silhouettes in the sunlit cabin. Lean into the
// window on one side and turn towards the neighbours on the other side.
function rider(b,x,z,h,turn,look) {
  const side=Math.sign(z)
  const at=(u,v,f=.046)=>[x+turn*u,h+v,z+f*side]
  const coat=[0x343356,0x652e46,0x212946,0x314d5a][look]
  const head=look===0?0x7d4e47:0x422a3c
  const foot=2.911-h
  const quad=(a,c,d,e,color)=>b.quad(at(...a),at(...c),at(...d),at(...e),color)
  quad([-.32,foot],[.22,foot],[.142,-.213],[-.149,-.176],coat)
  quad([-.149,-.176],[.142,-.213],[.068,-.106],[-.104,-.115],coat)
  quad([-.079,-.198],[.04,-.17],[.052,-.069],[-.08,-.08],head)
  quad([-.114,-.072],[.073,-.123],[.13,.062],[-.114,.103],head)
  b.tri(at(.072,-.03),at(.164,-.042),at(.096,.048),head)
  quad([-.158,-.013,.068],[-.06,-.063,.068],[.11,.073,.068],[-.088,.144,.068],ink)
  quad([-.105,.068,.07],[.137,.051,.07],[.061,.135,.07],[-.078,.155,.07],ink)
  if(look===0){
    b.rod(at(-.115,.134,.059),at(-.115,.134,.104),.085,navy,7)
    b.tri(at(-.134,-.024,.066),at(-.169,-.185,.066),at(-.038,-.032,.066),navy)
  }
  if(look===2) {
    quad([-.113,.083,.09],[.215,.033,.09],[.153,.079,.09],[-.066,.162,.09],0xb86337)
    b.tri(at(-.07,.16,.09),at(.126,.074,.09),at(.018,.183,.09),rust)
  }
  if(look===1 || look===3) {
    quad([.061,-.41,.069],[.108,-.46,.069],[.326,-.227,.069],[.26,-.195,.069],coat)
    b.box(x+turn*.294,h-.163,z+side*.08,.091,.163,.045,navy)
    b.box(x+turn*.288,h-.154,z+side*.11,.06,.104,.014,lamp(0xffba73,.77))
  }
}

function glasshouse(b,side,taxi,center,half) {
  const count=taxi?7:3, pitch=(2*half-.17)/count, z=side*1.99
  const random=rng((taxi?1641:3665)+side)
  const masks=taxi ? (side>0 ? [[],[0,2],[],[1],[],[3],[2]] : [[],[],[3],[0],[],[1,2],[2]])
                   : (side>0 ? [[],[],[2]] : [[],[0],[2]])
  for(let i=0;i<count;i++) {
    const x=center+pitch*(i-(count-1)/2), morning=i===count-1
    const pearl=lamp(random()<.31?0xffae69:0xffd890,.66+.53*random())
    b.box(x,3.41,z,pitch-.108,.98,.083,!morning && random()<.31 ? glass : pearl)
    if(i===0) continue
    const edge=x-pitch*.5+.06
    const pane=(u,v)=>[edge+u,v,side*2.046]
    if(random()>.22) {
      const ht=.27+.65*random()
      b.tri(pane(.013,3.86-ht),pane(.013,3.883),pane(ht*.67,3.883),random()<.5?0x67495e:0x736080)
      b.tri(pane(.093,3.82-ht),pane(.135,3.85-ht),pane(ht*.72+.1,3.883),0x8a687a)
    }
    for(const [j,who] of masks[i].entries()){
      const dx=masks[i].length===1 ? -.17+random()*.29 : (j===0?-.29:.266)
      rider(b,x+dx,side*2.023,3.34+random()*.18,j===0?1:-1,who)
    }
    if(i===count-1 || i%3===0) b.box(x,3.719,z+side*.052,pitch-.084,.034,.026,trimColor(taxi))
  }
}

const trimColor=taxi=>taxi?navy:0x204655

function ferryTrim(b,center,side,half,taxi) {
  const x=center-half+.83, z=side*2.234
  // Corners of the sliding cabin door. Rags in the footwell, two notes
  // taped to the glass, a lever, and the narrow shadow under the runner.
  b.box(x,1.73,z,1.34,.096,.141,ink)
  for(const u of signs) b.box(x+u*.55,2.77,z,.035,2.1,.08,rubber)
  b.box(x,3.868,z,1.17,.13,.087,trimColor(taxi))
  b.box(x-.162,3.046,z+.02*side,.272,.418,.028,paper)
  b.box(x+.116,2.974,z+.016*side,.214,.244,.029,0xe3995a)
  for(let i=0;i<5;i++)
    b.box(x-.165,3.17-i*.052,z+.037*side,i===3?.11:.215,.013,.007,0x49405d)
  b.box(x-.143,3.253,z+.039*side,.131,.05,.007,0xccc3a9)
  b.tri([x-.36,1.814,z],[x+.228,1.81,z],[x-.133,1.953,z],0x315056)
  const start=center-half+1.52
  for (let i=0;i<(taxi?34:10);i++) {
    const px=start+.25*i, y=2.059+(i%2)*.139
    const at=(u,v)=>[px+u,y+v,2.013*side]
    if(taxi) b.quad(at(0,0),at(.25,0),at(.25,.14),at(0,.14),0x27324b)
    else if(i<5) b.quad(at(0,0),at(.155,0),at(.34,.127),at(.179,.127),paper)
  }
  // Weathered corner plates overlap the long rubbing strake.
  for (const sign of signs) {
    const px=center+(half-.086)*sign
    b.box(px,2.21,2.013*side,.135,.93,.137,trimColor(taxi))
    for (const h of [1.89,2.32,2.5])
      b.box(px,h,2.084*side,.057,.056,.017,brass)
  }
}

function house(b,shapes,taxi){
  const center=taxi?-.92:-4.96, half=taxi?5.22:2.34
  const coat=taxi?honey:rust, trim=trimColor(taxi)
  const ends=center+half
  const base=taxi?0xefd8a7:0x8b493f
  b.box(center,height+.024,0,half*2+.36,.045,4.21,navy)
  b.box(center,2.2,0,half*2,1.15,3.92,coat)
  b.box(center,2.73,0,half*2+.08,.21,4.05,paper)
  b.box(center,3.43,0,half*2,1.24,3.92,trim)
  b.box(center,4.03,0,half*2+.51,.18,4.44,ink)
  b.box(center,4.18,0,half*2+.61,.15,4.55,taxi?paper:honey)
  shapes.push({x:center,y:2.81,z:0,w:half*2,h:2.38,d:4.01},
    {x:center,y:4.095,z:0,w:half*2+.61,h:.32,d:4.55})
  for(const side of signs){
    const z=side*1.99
    glasshouse(b,side,taxi,center,half)
    b.box(center,2.35,z,half*2-.11,.115,.11,trim)
    b.box(center,2.57,z,half*2-.11,.052,.11,paper)
    b.box(center-half+.83,2.77,z*1.056,1.12,2.22,.13,base)
    b.box(center-half+.83,3.27,z*1.109,.85,.96,.06,glass)
    b.box(center-half+1.17,2.67,z*1.123,.18,.043,.066,brass)
    b.box(ends-.51,4.32,side*2.12,.35,.135,.166,lamp(side>0?0x49ffd9:0xff381d,2))
    for(let i=0;i<3;i++) b.box(ends-.38-i*.195,2.04,z,.104,.31,.13,navy)
    ferryTrim(b,center,side,half,taxi)
  }
  // Sloped windscreen and a washer blade left at the last sweep.
  for(let i=-1;i<=1;i++){
    const z=i*1.29
    b.quad([ends+.025,2.86,z-.596],[ends+.025,2.86,z+.596],
           [ends+.222,3.94,z+.596],[ends+.222,3.94,z-.596],i===0?amber:glass)
    wire(b,[ends+.26,3.92,z+.38],[ends+.127,3.14,z-.28],.021,ink)
    b.box(center-half-.043,3.38,z, .1,.82,1.04,i?glass:amber)
  }
  const mast=taxi?2.4:-4.75
  b.box(mast,4.32,0,1.14,.13,.94,navy)
  b.rod([mast,4.32,0],[mast,6.69,0],.096,paper,6,.052)
  shapes.push({x:mast,y:5.45,z:0,w:.19,d:.19,h:2.4})
  for(const s of signs) wire(b,[mast-.41,4.35,.46*s],[mast,5.42,0],.04,trim)
  b.box(mast,5.68,0,.134,.12,1.83,trim)
  b.box(mast,6.55,0,.18,.21,.18,lamp(0xffe2ad,2.1))
  b.rod([mast-.27,5.78,0],[mast-.27,6.13,0],.35,paper,7)
  b.box(mast-.31,6.2,0,.875,.14,.219,navy)
  b.quad([mast-.019,6.38,.02],[mast+1.32,6.52,.26],[mast+.97,6.19,.21],[mast,6.09,.07],coat)
  const vent=taxi?-3.99:-6.42
  b.box(vent,4.48,0,1.11,.47,1.9,0xd6d2c3)
  shapes.push({x:vent,y:4.48,z:0,w:1.11,h:.47,d:1.9})
  for(let j=0;j<8;j++) b.box(vent,4.73,(j-3.5)*.19,.81,.033,.104,0x413c56)
  b.rod([ends+.022,2.184,1.27],[ends+.073,2.184,1.27],.47,ink,14)
  const ring=(t,r)=>[ends+.104,2.184+Math.sin(t)*r,1.27+Math.cos(t)*r]
  for(let j=0;j<20;j++) {
    const a=j*Math.PI*.1, c=a+Math.PI*.1
    b.quad(ring(a,.45),ring(c,.45),ring(c,.253),ring(a,.253), j%5 ? 0xf74a28 : paper)
  }
  for(const side of signs) {
    b.box(ends+.052,2.43,side*.26,.08,.365,.81,taxi?0x965437:0x7c3331)
    for(let j=0;j<4;j++) b.box(ends+.107,2.284+.085*j,.26*side,.043,.025,.442,paper)
  }
  b.box(ends+.021,2.751,0,.21,.093,4.17,trim)
  for (let j=0;j<10;j++) {
    const z=(j-4.5)*.33
    b.box(ends+.066,1.89,z,.045,.063,.064,ink)
  }
}

function payload(b,shapes,taxi) {
  if(taxi){
    for(const side of signs) {
      b.box(-7.71,2.01,side*1.45,.73,.67,1.61,0xc5623a)
      b.box(-7.71,2.36,side*1.45,.795,.091,1.69,paper)
      shapes.push({x:-7.71,y:1.998,z:side*1.45,w:.79,h:.79,d:1.68})
    }
    b.box(6.03,1.73,0,1.17,.2,2.36,navy)
    for(let i=0;i<7;i++) b.box(6.03,1.84,(i-3)*.295,.94,.042,.189,grain)
  } else {
    // A lowered cable drum and a splash of yellow designate the clear
    // cargo hatch. The derrick's tackle hangs above the cross on deck.
    b.box(.72,1.665,0,4.11,.078,3.94,0x513d49)
    b.box(.72,1.71,0,3.82,.044,3.67,0x795c4a)
    for(const side of signs) {
      b.box(.72,1.74,0,3.09,.011,.15,honey,side*.77)
      b.rod([4.99,2.44,1.12*side],[4.99,2.44,1.18*side],.76,ink,12)
      b.rod([4.99,2.44,1.2*side],[4.99,2.44,1.25*side],.59,rust,10)
      b.box(4.99,1.98,1.29*side,.43,.67,.23,ink)
      b.box(4.99,2.43,1.29*side,.5,.29,.23,honey)
    }
    b.rod([4.99,2.44,-1.14],[4.99,2.44,1.14],.58,navy,10)
    for(let i=0;i<12;i++){
      const z=(i-6)*.177
      b.rod([4.99,2.44,z],[4.99,2.44,z+.127],.631,0x90715a,10,.631,false)
    }
    shapes.push({x:4.99,y:2.38,z:0,w:1.22,h:1.46,d:2.65},
      {x:.72,y:1.68,z:0,w:4.11,h:.12,d:3.94,grip:false})
    b.box(-1.34,1.96,2.33,1.09,.68,.77,0x186879)
    b.box(-1.34,2.31,2.33,1.14,.11,.82,0xc1e1d8)
    shapes.push({x:-1.34,y:1.99,z:2.33,w:1.14,h:.78,d:.82,grip:false})
  }
}

export function launch(b,taxi) {
  const shapes=[]
  hullPlates(b,shapes,taxi)
  house(b,shapes,taxi)
  payload(b,shapes,taxi)
  return shapes
}

export function maintenance(ctx) {
  const x=-14.8, z=-279.4, yaw=Math.PI/4, c=Math.SQRT1_2
  const b=new Batch().push(x,-22.2,z,yaw)
  const solids=launch(b,false)
  for (const s of solids)
    ctx.solid(x+c*(s.x+s.z),s.y-22.2,z+c*(s.z-s.x),s.w,s.h,s.d,
              {tag:s.tag||'vessel',grip:s.grip??true,yaw:yaw+(s.yaw||0)})
  b.pop().build(ctx,{name:'Maintenance launch • under the davit'})
}
