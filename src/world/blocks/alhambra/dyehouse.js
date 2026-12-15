import {rng} from '../../batch.js'
import {pavement,pair,iron,tin,lamp,board,pier,string,sill,solid,section,coping,
  pane,windows,cooler,door} from './mason.js'
import {drying} from './terraces.js'

const brick={kind:'brick',color:0x8d4b50,roof:0x5d5460}
const jamb={kind:'brick',color:0xa95e53}
const rust={kind:'iron',color:0x9f4745}
const ink={kind:'brick',color:0x5d3542}
const key={kind:'stone',color:0xcc9370}
const slate={kind:'stone',color:0x81717a}
const green={kind:'paint',color:0x467264}
const roof=60
const base=-14.8
const floor=(roof-base)/20
const parapet=[
  [-.58,0],[-.56,.118,ink],[-.45,.118,key],[-.28,.359,jamb],[-.12,.359,slate],[-.12,.207,ink],
  [.47,.207,brick],[.47,.294,iron],[.54,.294,slate],[.58,-.236,key],[0,-.236,ink]
]

// The double-height dye baths used to stand here. A thin tracery of
// steel mullions holds the upper fan lights in their segmental arches.
function clerestory(side,x,w,i) {
  const {b}=side
  const y=roof-2.18
  const phase=side.f.nz===1?2:0
  pane(side,x,y-4.62,w,4.62,'steel',412+i+phase,i%3===1?'bright':'soft')
  const pt=(j,d,z)=>{
    const a=j*.25-1
    return [x+a*(w*.5+d),y+(1.04+d)*(1-a*a),z]
  }
  for(let j=0;j<8;j++) {
    b.tri([x,y-.09,.074],pt(j+1,0,.074),pt(j,0,.074),i%3===1?lamp:iron)
    b.quad(pt(j,0,.159),pt(j+1,0,.159),pt(j+1,.296,.159),pt(j,.296,.159),j===0||j===7?key:jamb)
    b.quad(pt(j,0,.046),pt(j+1,0,.046),pt(j+1,0,.159),pt(j,0,.159),ink)
    if(j>0)b.tri([x,y-.01,.098],pt(j+.083,0,.098),pt(j-.083,0,.098),iron)
  }
  b.quad([x-.164,y+.952,.188],[x+.164,y+.952,.188],
    [x+.24,y+1.395,.188],[x-.24,y+1.395,.188],key)
  board(b,x,y-.071,y+.056,w,.106,iron)
}

// Outgoing bolts at the service window. The hoist above can drop them
// directly to skids without blocking the rear door.
function shipments(side) {
  const {b,width,stop,detail,ctx,pos,r}=side
  const wood={kind:'wood',color:0xa16642}
  const paper={kind:'paper',color:0xd3aa77}
  const gray={kind:'zinc',color:0x555364}
  const strip=(width-1.27)/4
  for(let j=-1.5;j<=1.5;j++) {
    const x=j*strip
    pane(side,x,-13.606,strip-.902,1.54,'steel',775+j+.5,j===-.5?'soft':'dark')
    sill(b,x,-13.611,strip-.641,.252,key,.135)
    board(b,x,-12.062,-11.854,strip-.671,.096,jamb)
  }
  const x=-7.549
  const [u,v]=pos(x,.826)
  stop(x,.826,1.921,1.177,pavement,pavement+1.39,{grip:false,tag:'cargo'})
  ctx.contact(r.x+u,pavement,r.z+v,2.933,2.19,.74)
  b.box(x,pavement+.091,.815,1.905,.181,1.123,wood)
  detail(g=>{
    g.push(x,pavement,0)
    for(let j=-1;j<=1;j++)g.box(.691*j,.101,.813,.111,.184,1.22,ink)
    for(let j=0;j<5;j++)g.box(0,.201,.346+j*.231,1.969,.061,.193,wood)
    for(const k of pair) {
      const x=k*.447
      g.box(x,.615,.825,.873,.766,1.009,k<0?paper:wood)
      g.box(x,1.261,.757,.841,.531,.881,k<0?wood:paper)
      g.box(x,.867,.793,.055,1.366,1.119,gray)
      board(g,x+.199,.588,.794,.232,1.354,0xe1c392)
      board(g,x+.177,.701,.746,.151,1.371,ink)
    }
    g.pop()
    for(const k of pair) {
      const a=k*4.623
      g.box(a,-14.276,.17,.206,.489,.143,gray)
      g.beam([a,-14.153,.19],[a,-14.21,.759],.063,.068,iron)
      g.rod([a,-14.432,.759],[a,-14.207,.759],.275,green,8,.087)
      g.rod([a,-14.486,.759],[a,-14.431,.759],.208,lamp,8)
    }
  })
}

// Flush-painted ghost advert in the old walled-up fire court, with the
// surviving elbow of the fire main and the heads of the floor ties.
function advert({b,width,detail}) {
  for(const k of pair) {
    const x=k*(width/2-.41)
    pier(b,x,-15.06,19.02,.582,.253,jamb)
    board(b,x,-14.89,19,.17,.284,ink)
    detail(g=>{
      for(let i=0;i<9;i++) {
        const y=base+i*floor+.17
        g.quad([x-.14,y,.333],[x,y-.24,.333],[x+.14,y,.333],[x,y+.24,.333],iron)
        board(g,x,y-.058,y+.058,.081,.363,tin)
      }
    })
  }
  sill(b,0,18.73,width,.337,slate,.31)
  b.box(-9.58,-.2,.417,.119,29.51,.127,iron)
  detail(g=>{
    for(let j=0;j<11;j++)g.box(-9.58,14.46-j*2.791,.337,.214,.08,.382,rust)
    g.beam([-9.58,14.46,.417],[-8.886,15.08,.426],.153,.152,iron)
    g.box(-8.89,16.63,.419,.14,3.116,.132,iron)
    g.box(-8.89,18.143,.236,.211,.227,.485,rust)
    for(let j=0;j<4;j++) {
      const x=(j-1.5)*4.598
      g.beam([x,18.85,.04],[x,18.56,1.11],.061,.087,iron)
      g.beam([x,18.26,.885],[x,18.56,1.111],.65,.175,iron)
      g.beam([x,18.265,.785],[x,18.57,1.019],.56,.036,lamp)
    }
  })
}

// Re-used platforms of a disused goods hoist. Alternating battered steel
// gates, window-boxes and yardage airing over the rails.
function landing(side,x,y,w,i) {
  const {b,stop,detail}=side
  const d=1.41,l=x-w*.5,r=x+w*.5,high=y+1.04
  board(b,x,y+2.401,y+3.17,1.795,.113,iron)
  board(b,x,y+2.469,y+3.102,1.673,.139,i===11||i===15?lamp:slate)
  for(const k of pair)board(b,x+k*.284,y+2.447,y+3.126,.059,.16,iron)
  b.box(x,y-.076,d*.5,w+.12,.152,d+.045,iron)
  b.box(x,y-.078,d+.035,w+.152,.115,.072,rust)
  stop(x,d*.5,w+.12,d+.045,y-.152,y,{tag:'balcony'})
  for(const a of [l,r]) {
    b.box(a,y+.536,d,.068,1.069,.068,iron)
    b.box(a,high,d*.5,.075,.07,d,iron)
  }
  b.box(x,high,d,w,.074,.071,iron)
  b.box(x,y+.294,d,w,.062,.072,iron)
  for(let j=1;j<12;j++)board(b,l+w*j/12,y,high,j%3?.029:.053,d+.02,iron)
  detail(g=>{
    board(g,x,y+3.16,y+3.214,2.62,.18,key)
    for(const p of [l+.528,r-.528]) {
      board(g,p,y+1.43,y+1.734,.211,.149,iron)
      board(g,p,y+1.504,y+1.659,.129,.171,key)
    }
    for(const a of [l,r]) {
      g.beam([a,y-.76,.062],[a,y-.119,d*.77],.075,.075,rust)
      for(let j=1;j<4;j++) {
        const z=d*j/4
        g.quad([a,y,z-.019],[a,y,z+.019],[a,high,z+.019],[a,high,z-.019],iron)
        g.quad([a,y,z+.019],[a,y,z-.019],[a,high,z-.019],[a,high,z+.019],iron)
      }
    }
    if(i===11||i===12||i===16) {
      const start=i===12?l+.38:l+1.16
      const colors=i===12?[0xe47556,0xd55b4c]:i===11?[0x4d9790,0x408688]:[0xd8c49b,0xbba485]
      for(let j=0;j<7;j++) {
        const a=start+.159*j,h=y+.078+Math.abs(j-3)*.038
        const t=d+.131+(j%2)*.072
        const p=d+.131+((j+1)%2)*.072
        const cloth={kind:'cloth',color:colors[j%2]}
        g.quad([a,h,t],[a+.159,h-.01,p],[a+.159,high+.07,d+.083],[a,high+.07,d+.083],cloth)
        g.quad([a,high+.07,d+.083],[a+.159,high+.07,d+.083],[a+.159,high+.07,d-.132],[a,high+.07,d-.132],cloth)
        g.quad([a,high+.07,d-.132],[a+.159,high+.07,d-.132],[a+.162,y+.41,d-.183],[a,y+.41,d-.183],cloth)
      }
    }
  })
}

function workrooms(side) {
  const {b,f,detail,width}=side
  const pitch=(width-1.17)/4
  const roll=rng(f.seed+436)
  const first=f.nz<0?0:f.nz>0?9:13
  const start=base+first*floor
  if(f.nz>0) {
    advert(side)
    shipments(side)
  }
  if(f.nz<0)string(b,width,base,[[-.22,0],[-.21,.37,iron],[0,.37,key],[.02,0,slate]])
  const vents=[]
  for(let i=first;i<18;i++) {
    const light=windows(roll,roll()<.155)
    const y=base+i*floor
    const freight=f.nz>0&&i>=10
    for(let j=0;j<4;j++) {
      const x=pitch*(j-1.5),w=pitch-1.013
      if(j===2&&freight) {
        door(b,x,y,1.593,i%3?rust:green,i===11||i===14||i===15)
        landing(side,x,y,pitch-.53,i)
      } else {
        const state=light()
        pane(side,x,y+.584,w,floor-1.02,'steel',4*i+j,state)
        if(roll()<.123)vents.push([x,y+.584])
        if((i+1)%6===0||i===0)board(b,x,y+floor-.41,y+floor-.212,w+.16,.087,key)
      }
    }
    if(freight) {
      const a=pitch*1.43
      sill(b,-pitch,y+.58,a*1.3,.21,slate,.127)
      sill(b,pitch*1.5,y+.58,pitch-.668,.21,slate,.127)
    } else sill(b,0,y+.58,width-.923,.21,i%6===5?key:slate,.14)
  }
  for(let j=0;j<4;j++)clerestory(side,pitch*(j-1.5),pitch-.99,j+(f.nx?1:0))
  sill(b,0,roof-6.81,width-.807,.304,key,.205)
  for(let j=-2;j<=2;j++) {
    const x=j*pitch
    pier(b,x,start,roof-.17,.686,.305,jamb)
    board(b,x,start+.176,roof-.61,.399,.34,brick)
    board(b,x,start+.322,roof-.644,.271,.362,jamb)
    b.box(x,roof-2.17,.199,.848,.29,.453,key)
    b.box(x,roof-.68,.197,.838,.242,.514,jamb)
  }
  detail(g=>{
    for(const [x,y] of vents)cooler(g,x-.52,y)
    for(let i=first;i<18;i++) {
      const y=base+i*floor+.473
      for(let j=-2;j<=2;j++) {
        const x=pitch*j
        board(g,x,y-.083,y+.091,.16,.379,iron)
      }
    }
    for(let j=-16;j<=16;j++) {
      const x=width*j/34
      board(g,x,roof-.94,roof-.621,.285,.142,ink)
    }
  })
  coping(side,roof,parapet)
}

function loft(s) {
  const top=67.34
  section(s,{x:3.88,z:-4.11,w:9.54,d:8.96},roof,top,brick,side=>{
    const {b,width,f}=side
    const w=(width-.813)/3
    for(let j=-1;j<=1;j++) {
      const x=w*j
      if(f.nz===1&&j<0)door(b,x,roof,1.34,green)
      else pane(side,x,roof+.578,w-.62,2.658,'steel',473+j,j===1?'bright':'soft')
      pane(side,x,roof+4.043,w-.62,2.382,'steel',483+j,f.nx?'dark':'soft')
    }
    sill(b,0,roof+4.037,width,.21,slate,.186)
    for(const k of pair)pier(b,k*(width/2-.313),roof,top,.57,.261,jamb)
    coping(side,top,parapet)
  })
}

// Wooden tank with alternating stave colours and a dark wet line above
// the riveted pan. Six steel legs bear on the masonry of the stair head.
function tank(s) {
  const {b,kit}=s
  const x=4.302,z=-4.717,base=67.34,low=69.188,high=74.271
  const wood=[0x937160,0x875d52,0xac7960,0x875d50,0x9f795e,0x9a6351]
  const N=24,r=2.765,roll=rng(1197)
  const pos=(i,y,radius=r)=>[x+radius*Math.sin(i*Math.PI*2/N),y,z+radius*Math.cos(i*Math.PI*2/N)]
  for(let j=0;j<N;j++) {
    const plank={color:wood[Math.floor(roll()*wood.length)],kind:'wood'}
    b.quad(pos(j,low),pos(j+1,low),pos(j+1,high),pos(j,high),plank)
    b.tri(pos(j,high,r+.2),pos(j+1,high,r+.2),[x,75.864,z],j%4===2?tin:slate)
    if(j%4)continue
    const a=pos(j,base,2.28),p=pos(j,low,2.28),q=pos(j+4,low,2.28)
    b.beam(a,p,.26,.26,iron).beam(a,q,.116,.103,rust).beam(p,q,.197,.203,iron)
    b.box(a[0],base+.153,a[2],.532,.316,.537,slate)
  }
  for(const y of [low+.07,low+.37,low+.91,low+1.61,low+2.58,low+3.63,high-.211]) {
    b.rod([x,y-.046,z],[x,y+.046,z],r+.057,iron,N,r+.057,false)
  }
  b.rod([x,low-.098,z],[x,low+.056,z],r+.077,iron,N)
  b.rod([x,high-.097,z],[x,high+.009,z],r+.211,iron,N)
  b.rod([x,75.735,z],[x,76,z],.276,iron,8,.179)
  b.rod([x,base,z],[x,low,z],.229,rust,8)
  solid(s,x,z,4.614,4.614,base,low-.098,{r:2.307,grip:false,roof:false})
  solid(s,x,z,r*2,r*2,low-.098,high,{r})
  for(let i=0;i<4;i++) {
    const radius=(r+.2)*(1-(i+.5)/4)
    solid(s,x,z,radius*2,radius*2,high+i*.401,high+(i+1)*.401,{r:radius})
  }
  kit.detail(g=>{
    for(const i of pair)g.box(x+i*.249,71,z+r+.275,.054,7.319,.069,iron)
    for(let j=1;j<21;j++)g.box(x,base+j*.353,z+r+.277,.51,.038,.038,tin)
    for(let j=0;j<8;j++) {
      const y=base+.46+j*.88
      g.box(x+(j%2?.249:-.249),y,z+r,.053,.073,.601,iron)
    }
    for(let j=0;j<N;j+=3)g.beam(pos(j,high,r+.182),[x,75.874,z],.036,.05,tin)
  })
}

export function dyehouse(s) {
  section(s,{w:s.r.w,d:s.r.d},pavement,roof,brick,workrooms)
  loft(s)
  tank(s)
  drying(s)
}
