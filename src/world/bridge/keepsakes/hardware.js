import { Matrix4 } from 'three'
import { uv } from './enamel.js'

const both=[-1,1]
const night={kind:'iron',color:0x302738,ao:.87}
const frame={kind:'iron',color:0x36515b}
const green={kind:'paint',color:0x457069}
const brass={kind:'zinc',color:0xdd9958}
const rim={kind:'zinc',color:0xf1cc83}
const tin={kind:'zinc',color:0xb2a7a0}
const enamel={kind:'paint',color:0xb2533e}
const lockColors=[0xd7a353,0xad6c48,0xd35b49,0x79a99f,0xc88c45,0xa77861,0xc3b4a8,0x6e5663]
const card={kind:'paint',color:0xfff8ed,glow:.12}

// Double-faced porcelain, with a shallow light under a sheet-metal visor.
export function marker({b,a,solid},side) {
  const x=.694*side
  // Leave headroom for the uphill camera as it settles after a jump.
  b.rod([x,1.795,0],[x,3.482,0],.074,frame,8,.064)
  b.rod([x,3.432,0],[x,3.462,0],.089,brass,8)
  b.sphere(x,3.487,0,.068,.079,.068,green,7,4)
  b.box(x,2.053,0,.217,.115,.263,frame)
  b.box(x,2.081,0,.246,.027,.297,brass)
  b.rod([x,2.102,0],[x,2.268,0],.094,frame,8,.074)
  b.rod([x,2.42,0],[x,2.471,0],.086,brass,8)
  b.beam([x,2.469,0],[.411*side,2.933,0],.058,.083,frame,[0,0,1])
  b.box(0,3.136,0,1.456,.419,.138,frame)
  b.box(0,2.93,0,1.491,.042,.184,night)
  b.box(0,3.358,0,1.512,.044,.328,green)
  b.box(0,3.383,0,1.478,.012,.263,brass)
  for (const d of both) {
    const z=d*.079
    b.box(0,3.127,z,1.427,.387,.023,d>0?green:frame)
    a.push(0,3.127,d*.101,d<0?Math.PI:0)
    a.quad([-.704,-.186,0],[.704,-.186,0],[.704,.186,0],[-.704,.186,0],
      {kind:'paint',color:0xfffbf6,glow:-.54},uv(d>0?'west':'east'))
    a.pop()
    b.box(0,3.344,d*.162,1.515,.035,.032,frame)
    b.box(0,3.325,d*.116,1.266,.021,.051,{kind:'light',color:0xffd59c,glow:-1.46})
    b.box(d*.727,3.127,0,.02,.41,.169,brass)
  }
  solid(x,2.7,0,.145,1.72,.145,true,.073)
  solid(0,3.15,0,1.46,.481,.199)
}

// The little shackles wrap right over the handrail. Their thickness and
// pitch vary, and the weight of each lock pulls its bow slightly askew.
function padlock(b,random,round) {
  const c=lockColors[Math.floor(lockColors.length*random())]
  const h=.083+.046*random(), shackle=random()<.42?brass:tin
  const y=-.089-h*.5,w=.149+random()*.01
  let p=[-.067,-.122,0]
  for (const [u,v] of [[-.067,.052],[-.047,.077],[.047,.077],[.067,.052],[.067,-.122]]) {
    const q=[u,v,0]
    b.rod(p,q,.009,shackle,4,.009,false)
    p=q
  }
  if (round) {
    b.rod([0,-.15,-.03],[0,-.15,.03],.084,{kind:'paint',color:c},11)
    for (const d of both) {
      b.rod([0,-.15,.031*d],[0,-.15,.037*d],.055,shackle,10)
      b.rod([0,-.15,.037*d],[0,-.15,.04*d],.034,night,8)
    }
    return
  }
  b.box(0,y,0,w,h,.063,{kind:'paint',color:c})
  b.box(0,y-h*.5,0,w+.002,.013,.066,night)
  b.box(0,y+h*.5-.006,0,w+.001,.011,.065,shackle)
  for (const d of both) {
    const z=.032*d
    const x=(w/2+.001)*d
    b.quad([-.054,y+.016,z],[.051,y+.016,z],[.068,y+.024,z],[-.052,y+.024,z],shackle)
    b.tri([0,y+.005,z],[-.008,y-.019,z],[.008,y-.019,z],night)
    b.quad([-.007,y-.006,z],[-.007,y+.008,z],[.007,y+.008,z],[.007,y-.006,z],night)
    b.tri([x,y+.01,.028],[x,y+.012,-.029],[x,y+.019,-.008],rim)
    b.tri([x,y-h*.45,.021],[x,y+.009,.023],[x,y-.026,.029],brass)
  }
}

// A pair of faded strips tied just clear of the iron spindle.
function knot(b,x,y) {
  const ribbon={kind:'cloth',color:0xc4363a}, worn={kind:'cloth',color:0xf17757}
  b.push(x,y,0)
  b.box(0,.058,0,.032,.009,.121,ribbon)
  for (const d of both) b.box(0,-.012,.058*d,.032,.135,.011,ribbon)
  b.box(0,-.066,0,.031,.016,.119,ribbon)
  b.box(0,-.076,.061,.048,.033,.032,worn)
  for (const d of both) {
    const p=(u,v,w)=>[u*d,v,w]
    b.quad(p(0,-.07,.071),p(.031,-.073,.075),p(.062,-.165,.087),p(.041,-.178,.097),ribbon)
    b.quad(p(.041,-.178,.097),p(.062,-.165,.087),p(.038,-.23,.067),p(.009,-.23,.071),worn)
    b.tri(p(.009,-.23,.071),p(.038,-.23,.067),p(.023,-.33+d*.041,.091),ribbon)
  }
  b.pop()
}

const designs=['bird','moon','tide','wheel','tape']
export function mementos({b,a,ground,random},count) {
  if (count===6 || count===5) knot(b,-.289,1.05+ground(-.289,0))
  for (let i=0;i<count;i++) {
    const x=(i-(count-1)*.5)*.088+(random()-.5)*.013
    b.push(x,1.05+ground(x,0),0,Math.PI/2)
    b.push(new Matrix4().makeRotationZ((random()-.5)*.326))
    padlock(b,random,(count>3 && i===1) || (count===2 && !i))
    b.pop().pop()
  }
  const n=2+Math.floor(random()*4),first=Math.floor(random()*designs.length)
  let x=-n*.079
  for (let i=0;i<n;i++) {
    const name=designs[(first+i)%designs.length]
    const h=.137+random()*.081
    const w=h*(name==='tape'?1.79:name==='bird'||name==='tide'?1.35:1)
    const y=1.789+ground(x,0)+(random()-.5)*.052
    const mark=new Matrix4().makeRotationZ((random()-.5)*.49)
    mark.setPosition(x,y,-.111+i*.0014)
    a.push(mark)
    a.quad([-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0],
      {kind:'paper',color:0xf3d9b8,glow:.14},uv(name))
    a.pop()
    x+=w*(.56+random()*.53)
  }
}

function bucket(b,a,open) {
  const n=12,r=.154
  const edge=(y,w,h,u,c)=>b.rod([0,y,0],[0,h,0],w,c,n,u,false)
  edge(0,.147,.021,.147,night)
  edge(.021,.138,.314,r,open?tin:enamel)
  edge(.047,.143,.061,.144,brass)
  edge(.31,.159,.336,.159,tin)
  b.rod([0,.305,0],[0,open?.318:.342,0],.152,open?enamel:tin,n)
  edge(.334,.159,.34,.148,brass)
  // Wrap the label around the front quadrant of the tin.
  const p=(u,y)=>{
    const t=(u-.5)*1.94
    const rad=.142+.053*y
    return [Math.sin(t)*rad,y,Math.cos(t)*rad]
  }
  for (let i=0;i<6;i++) {
    const u=i/6,v=(i+1)/6
    a.quad(p(u,.103),p(v,.103),p(v,.254),p(u,.254),card,uv('paint',u,0,v,1))
  }
  for (const d of both) {
    b.rod([d*.142,.28,0],[d*.17,.28,0],.024,brass,6)
    b.rod([d*.163,.282,0],[d*.101,.26,-.148],.009,tin,4)
    if (open) {
      const drip=(r,y,t)=>[d*Math.sin(t)*r,y,Math.cos(t)*r]
      const h=d>0?.234:.186
      b.quad(drip(.162,.342,.52),drip(.162,.342,.62),drip(.154,h,.58),drip(.153,h-.032,.55),enamel)
    }
  }
  b.rod([-.101,.26,-.148],[.101,.26,-.148],.011,frame,6)
  if (open) {
    b.beam([.006,.311,-.049],[.111,.515,-.091],.067,.018,{kind:'wood',color:0xd6a36b})
    b.beam([.009,.318,-.053],[.039,.377,-.064],.071,.022,enamel)
  }
}

function trestle(b,a) {
  for (const d of both) {
    b.beam([0,.019,d*.216],[0,.91,0],.532,.032,brass)
    b.beam([0,.341,d*.149],[0,.776,d*.043],.479,.043,night)
    for (const e of both) {
      b.beam([e*.252,.021,d*.216],[e*.252,.913,0],.04,.059,enamel)
      b.box(e*.237,.029,d*.219,.087,.058,.085,night)
    }
    const p=(x,y)=>[d*x,y,d*(.257-y*.243)]
    a.quad(p(-.23,.353),p(.23,.353),p(.23,.766),p(-.23,.766),card,uv('warning'))
    for (let j=0;j<4;j++) {
      const x=-.23+j*.112
      b.quad(p(x,.174),p(x+.068,.174),p(x+.148,.302),p(x+.08,.302),enamel)
    }
  }
  b.rod([-.306,.899,0],[.306,.899,0],.034,frame,7)
}

function toolbox(b) {
  const cream={kind:'cloth',color:0xeee0b4},slate={kind:'cloth',color:0x45607c}
  b.box(0,.043,0,.84,.085,.454,night)
  b.box(0,.207,0,.819,.294,.431,green)
  b.box(0,.32,0,.84,.071,.447,frame)
  b.box(0,.362,0,.826,.045,.447,green)
  for (const d of both) {
    b.box(d*.255,.284,.235,.059,.113,.021,brass)
    b.box(d*.255,.27,.246,.071,.042,.016,night)
    b.box(d*.351,.166,.216,.052,.247,.021,frame)
    b.box(d*.398,.167,.207,.034,.249,.051,brass)
  }
  b.box(0,.222,.223,.229,.03,.051,night)
  // A rag slipped between the lid and latch, a dented flask and a brush.
  b.quad([-.195,.388,.24],[-.022,.392,.243],[-.071,.415,-.103],[-.206,.388,-.079],cream)
  b.quad([-.19,.109,.289],[-.075,.188,.267],[-.022,.392,.243],[-.195,.388,.24],cream)
  b.quad([-.164,.129,.293],[-.144,.138,.291],[-.121,.386,.248],[-.142,.386,.248],slate)
  b.quad([-.142,.393,.242],[-.121,.395,.241],[-.144,.411,-.091],[-.165,.405,-.086],slate)
  b.rod([.238,.385,.018],[.238,.623,.018],.065,enamel,9,.062)
  b.rod([.238,.611,.018],[.238,.65,.018],.063,tin,9,.045)
  b.rod([.238,.639,.018],[.238,.704,.018],.063,night,9)
  b.rod([.238,.459,.018],[.238,.48,.018],.067,brass,9)
  b.push(-.302,.387,-.138,-.227)
  b.box(0,.017,.172,.041,.034,.244,{kind:'wood',color:0xcd9557})
  b.box(0,.021,.039,.102,.041,.064,tin)
  b.box(0,.015,-.028,.093,.027,.092,cream)
  b.box(0,.015,-.067,.095,.028,.026,enamel)
  for (let j=0;j<7;j++)
    b.tri([-.046+j*.014,.03,-.067],[-.041+j*.014,.031,-.048],[-.037+j*.014,.03,-.012],0xc77e48)
  b.pop()
}

export function painters({b,a,solid,ground,shade,random}) {
  const tarp={kind:'cloth',color:0xbea27e,ao:.86}
  const p=(x,z,h=.009)=>[x,ground(x,z)+h,z]
  b.quad(p(-1.18,.82),p(.384,.766),p(.58,-.68),p(-1.1,-.743),tarp)
  b.tri(p(-1.18,.82,.01),p(-.73,.638,.022),p(-1.155,.401,.015),0x926753)
  b.tri(p(-1.18,.82,.01),p(-.82,.705,.067),p(-1.155,.411,.019),0xe0be86)
  b.tri(p(-.82,.705,.067),p(-.73,.638,.022),p(-1.155,.411,.019),0xb7856c)
  b.tri(p(-.473,.763,.014),p(.26,.736,.013),p(.298,.295,.018),0xd4b17e)
  b.quad(p(.25,.77,.014),p(.29,.769,.014),p(.49,-.683,.014),p(.45,-.685,.014),0x826464)
  b.quad(p(.319,.767,.014),p(.334,.767,.014),p(.535,-.684,.014),p(.521,-.684,.014),0x826464)
  for (let j=0;j<14;j++) {
    const x=-.67-random()*.32,z=random()*.312+.18
    b.tri(p(x,z,.013),p(x+.047,z+.014,.013),p(x+.16*random(),z-.09*random(),.013),j%3?enamel:green)
  }
  b.push(-.883,ground(-.883,.211)+.01,.211)
  b.rod([0,0,0],[0,.019,0],.153,tin,12)
  b.rod([0,.019,0],[0,.023,0],.139,enamel,12)
  b.rod([-.002,.023,.01],[-.002,.026,.01],.109,brass,12)
  b.rod([.008,.026,.021],[.008,.028,.021],.089,enamel,12)
  b.pop()
  function stand(x,z,w,h,d,draw,open) {
    const y=ground(x,z)+.009
    b.push(x,y,z)
    a.push(x,y,z)
    draw(b,a,open)
    a.pop()
    b.pop()
    if (draw===trestle) {
      for (let i=0;i<3;i++) solid(x,y+(i+.5)*h/3,z,w,h/3,d-i*.141)
    } else {
      solid(x,y+h/2,z,w,h,d,true,draw===bucket?w*.5:0)
      if (draw===toolbox) solid(x+.238,y+h+.16,z+.018,.13,.32,.13,false,.065)
    }
    shade(x,z,w*.95,d*.95,.54)
  }
  stand(.904,.387,.56,.92,.46,trestle)
  stand(-.345,-.258,.839,.383,.45,toolbox)
  stand(-.43,.326,.307,.339,.307,bucket,true)
  stand(.033,.206,.311,.342,.311,bucket,false)
}
