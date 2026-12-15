import { lifeRing, towerPlate } from './boathouse.js'

const both = [-1,1]
const black = {kind:'iron',color:0x302a3c}
const girder = {kind:'iron',color:0x67505a}
const rust = {kind:'iron',color:0xa55948}
const brass = {kind:'zinc',color:0xd89460}
const tar = {kind:'tar',color:0x342939}
const rail = {kind:'paint',color:0xce8541}
const enamel = {kind:'paint',color:0x526369}
const amber = {kind:'light',color:0xffb362,glow:-1.62}
const tread = {kind:'stone',color:0x766369}
const low = -21.99, high = -18.73, front=2.3
const rise = (high-low)/15, run=.31

// An opening in the walk leads to fifteen granite steps. Cast the stair
// right down through the water so a swimmer never slips underneath it.
function steps(b,h,face) {
  const bottom=front+15*run
  b.box(0,low-.63,bottom+1.02,5.48,1.26,2.16,tread)
  face.solid(0,low-.63,bottom+1.02,5.48,1.26,2.16,'pier',false)
  for (let j=0;j<15;j++) {
    const y=high-(j+1)*rise, z=front+(j+.5)*run
    const depth=y+22.8
    b.box(0,y-depth/2,z,3.06,depth,run,j>11 ? girder : tread)
    face.solid(0,y-depth/2,z,3.06,depth,run,'pier',false)
    // Worn edges on the lower stones, where the ferry deckhands step off.
    const edge=z+run*.5
    h.box(0,y-.032,edge-.025,2.86,.079,.08,j%5===4 ? rail : 0xad8a78)
    h.box((j%3-1)*.72,y+.008,z,.032,.02,run-.1,black)
  }
  for (const side of both) {
    const x=1.408*side
    const post = t => [x,high+1.08-t*rise,front+t*run]
    b.beam(post(0),post(15),.094,.094,rail)
    for (let i=0;i<=5;i++) {
      const [u,y,v]=post(i*3)
      h.box(u,y-.65,v,.09,1.3,.09,black)
      h.box(u,y-.94,v,.19,.28,.19,rust)
      if (i<5) {
        const z=v+1.5*run
        face.solid(x,y-rise*1.5,z,.094,rise*2.5,run*3,'pier',false)
        h.beam([u,y-.42,v],[u,y-.42-3*rise,v+run*3],.054,.054,girder)
      }
    }
    // Flat iron mooring bitts rising from salt-blackened shoes.
    const a=2.12*side
    h.box(a,low+.03,bottom+1.12,.87,.08,.84,black)
    for (const z of [bottom+.93,bottom+1.31]) {
      h.rod([a,low,z],[a,low+.46,z],.14,girder,7,.114)
      h.rod([a,low+.46,z],[a,low+.525,z],.176,rail,7)
    }
    face.solid(a,low+.26,bottom+1.12,.34,.52,.72,'pier',false)
    // Strips of sacrificial timber along the berthing face.
    for (const x of [1.53,2.52]) h.box(x*side,low-.25,bottom+2.163,.25,.72,.16,
      {kind:'wood',color:x>2 ? 0x644342 : 0x865953})
  }
  for (let j=-3;j<=3;j++) {
    const x=j*.735
    h.quad([x-.009,low+.013,bottom],[x+.009,low+.013,bottom],
      [x+.024,low+.013,bottom+2.1],[x-.011,low+.013,bottom+2.1],tar)
  }
}

function door(b,h,wire,face,x,sign) {
  const y = high
  b.box(x,y+1.43,-.1,2.29,2.88,.43,black)
  b.box(x,y+1.39,.11,1.88,2.7,.16,enamel)
  b.box(x,y+2.93,.18,2.63,.24,1.19,girder)
  b.box(x,y+3.07,.24,2.66,.07,1.25,rust)
  face.solid(x,y+1.4,-.04,2.25,2.8,.45,'bridgewall')
  face.solid(x,y+2.96,.22,2.63,.3,1.19)
  for (const side of both) {
    const u=x+side*.86
    h.box(u,y+1.35,.225,.058,2.65,.075,0x927270)
    h.beam([u,y+2.5,.13],[u,y+2.93,.68],.062,.062,rust)
    h.box(u,y+2.69,.41,.113,.076,.59,girder)
    for (const v of [.28,1.28,2.41]) {
      h.box(u,y+v,.262,.14,.158,.09,black)
      h.box(u,y+v,.31,.066,.066,.031,brass)
    }
  }
  // A shutter with a dogged latch and punched louvres.
  h.box(x,y+1.94,.221,1.34,.78,.079,tar)
  for (let j=0;j<6;j++) h.box(x,y+1.62+j*.123,.274,1.3,.061,.061,0x777476)
  const handle=x+sign*.54
  h.box(handle,y+1.03,.235,.19,.52,.05,black)
  h.box(handle,y+1.13,.33,.058,.25,.06,brass)
  for (const j of [1.013,1.245]) h.box(handle,y+j,.296,.058,.053,.12,girder)
  h.box(x,y+.54,.23,1.45,.68,.056,girder)
  h.box(x,y+.54,.27,1.37,.58,.033,enamel)
  h.box(x,y+.096,.234,1.85,.091,.064,brass)
  h.box(x,y+2.77,.45,.83,.106,.29,black)
  h.box(x,y+2.692,.45,.64,.088,.206,amber)
  face.light(x,y+2.54,.74,3.74,0xff8d48,.84)
  wire.bulb(face.point(x,y+2.64,.49),.14,0xff9b4d,.79)
}

function ladder(b,h,face,x) {
  // Follow the batter. Offset the two little perches to leave a clear
  // vertical run between the outer stile and the stone behind it.
  const z = y => 1.045-(y-high)*.055
  const side=Math.sign(x)
  for (const u of [x-.389,x+.389]) b.beam([u,high,z(high)],[u,5.1,z(5.1)],.099,.103,girder)
  for (let i=0;i<67;i++) {
    const y=high+.31+.345*i
    h.box(x,y,z(y),.75,.051,.075,i%6===0 ? rail : 0x948282)
    if (i%6===0) for (const u of [x-.389,x+.389]) {
      h.box(u,y,z(y)-.42,.124,.106,.88,rust)
      h.box(u,y,z(y)+.034,.142,.151,.069,brass)
    }
  }
  for (let i=0;i<5;i++) {
    const y=high+2.38+i*4.76
    face.solid(x,y,z(y),.875,4.76,.156,'bridgewall')
  }
  for (const y of [-7.95,4.55]) {
    const u=x-side*1.96, v=z(y)
    b.box(u,y-.111,v,3.02,.222,1.87,girder)
    face.solid(u,y-.111,v,3.02,.222,1.87)
    h.box(u,y-.038,v+.91,3.1,.124,.111,rail)
    h.box(u,y+1.015,v+.89,3.02,.071,.077,rust)
    face.solid(u,y+1.015,v+.89,3.02,.078,.077,'bridge',false)
    for (let j=-1;j<=1;j++) {
      h.box(u+j*1.46,y+.455,v+.89,.079,1.114,.079,black)
      h.beam([u+j*1.33,y-1.48,v-1.34],[u+j*1.33,y-.12,v+.8],.14,.146,rust)
    }
  }
}

// The two sides don't receive the same treatment. A working quay faces
// Brooklyn. The unbroken face beyond the channel keeps its high-water mark.
export function tideWalk(b,h,wire,site) {
  const face=site.mount(0,7.4)
  const width=38*site.scale, half=width*.5
  b.push(face.matrix)
  h.push(face.matrix)
  b.box(0,high-.125,.91,width,.25,2.78,girder)
  face.solid(0,high-.125,.91,width,.25,2.78,'pier')
  b.box(0,high-.214,front,width,.19,.23,black)
  h.box(0,high-.062,front,width,.06,.254,rust)
  // Narrow parallel deck planks. Change the joint every few boards.
  for (let j=0;j<11;j++) {
    const v=.055+j*.203
    for (let i=0;i<9;i++) {
      const x0=i===0 ? -half : -half+(i-.22*(j%3-1))*width/9
      const x1=i===8 ? half : -half+(i+1-.22*(j%3-1))*width/9
      h.quad([x0,high+.016,v],[x1-.017,high+.016,v],
        [x1-.017,high+.016,v+.186],[x0,high+.016,v+.186],
        {kind:'wood',color:[0x83615b,0x72535a,0x91665a,0x885c50,0x73525a][(i*3+j)%5]})
    }
  }
  for (const side of both) {
    const span=half-1.408
    const center=side*(half+1.408)*.5
    b.box(center,high+1.08,front,span,.094,.09,girder)
    h.box(center,high+1.13,front,span,.037,.082,0xc29072)
    h.box(center,high+.57,front,span,.052,.061,rust)
    face.solid(center,high+1.08,front,span,.12,.09,'pier',false)
    for (let j=1;j<=10;j++) {
      const x=(1.408+span*j/10)*side
      b.box(x,high+.47,front,.089,1.21,.089,girder)
      h.box(x,high+.063,front,.135,.29,.132,black)
      if (j%2===0) b.beam([x,high-1.94,.67],[x,high-.2,front],.159,.136,girder)
    }
    b.box(half*side,high+1.08,front/2,.093,.096,front,girder)
    face.solid(half*side,high+1.08,front/2,.093,.096,front,'pier',false)
    ladder(b,h,face,side*17.11*site.scale)
    door(b,h,wire,face,side*9.4*site.scale,side)
    // An isolated red channel lamp with a louvred protective cap.
    const x=side*(half-.25)
    h.box(x,high+.91,front,.14,2,.14,black)
    h.box(x,high+1.65,front,.25,.32,.25,rust)
    h.box(x,high+1.93,front,.243,.28,.243,{kind:'light',glow:1.53,color:0xee2c1b})
    h.box(x,high+2.105,front,.31,.084,.31,girder)
    wire.bulb(face.point(x,high+1.94,front+.11),.21,0xff3929,.9)
  }
  steps(b,h,face)
  lifeRing(b,h,face,wire)
  if (site.skew) towerPlate(h,site.scale)
  h.pop()
  b.pop()
}
