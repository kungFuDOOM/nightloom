import { Matrix4 } from 'three'
import { uv } from './enamel.js'

const both=[-1,1]
const ink={kind:'iron',color:0x2d293b,ao:.82}
const rail={kind:'iron',color:0x405056}
const green={kind:'paint',color:0x416b68}
const oxide={kind:'paint',color:0xa94734}
const copper={kind:'zinc',color:0xb16f4c}
const brass={kind:'zinc',color:0xe1aa67}
const gilt={kind:'zinc',color:0xfbd491,glow:.16}
const stone={kind:'iron',color:0x69606a}
const silver={kind:'zinc',color:0xb8afa0}
const black={kind:'paint',color:0x211f2c,ao:.78}
const card={kind:'paint',color:0xfff4e4,glow:.14}
const timber=color=>({kind:'wood',color})

function plaque(a,kind,x,y,z,w,h,style=card) {
  a.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],style,uv(kind))
}

// Cast into the arm, a loop that follows the curve of the seat back.
function standard(b,x,ground) {
  const arch=(y,z,u,v,w,c=green)=>b.beam([x,y,z],[x,u,v],w,.045,c,[1,0,0])
  for (const dir of both) {
    const z=dir*.183,foot=ground(x,z)
    b.box(x,foot+.018,z,.115,.054,.134,ink)
    b.box(x,foot+.044,z,.09,.027,.095,rail)
    arch(foot+.046,z,.314,dir*.122,.067)
    arch(.313,dir*.122,.395,dir*.191,.072)
    arch(.163,dir*.149,.312,-dir*.122,.036,rail)
  }
  for (const [y,z,u,v,w] of [
    [.38,.216,.38,-.233,.065],[.378,-.217,.5,-.236,.083],
    [.493,-.236,.892,-.333,.073],[.886,-.33,.96,-.33,.071],
    [.418,.136,.56,.191,.047],[.55,.19,.626,.175,.049],
    [.621,.182,.68,.09,.048],[.68,.093,.68,-.283,.047]
  ]) arch(y,z,u,v,w)
  b.box(x,.715,-.088,.068,.032,.382,copper)
  b.beam([x,.73,.089],[x,.65,.197],.037,.064,copper,[1,0,0])
  b.box(x,.735,-.069,.037,.009,.327,brass)
  b.rod([x-.036,.297,0],[x+.036,.297,0],.075,green,7)
  b.rod([x-.041,.297,0],[x+.041,.297,0],.033,brass,6)
  // Open scroll below each grip, cast in the same mould as the foot.
  let p=[x,.673,.048]
  for (let j=1;j<=9;j++) {
    const a=j*.602,r=.096-.0056*j
    const q=[x,.577+r*Math.cos(a),.048+r*Math.sin(a)]
    b.rod(p,q,.013,green,5,.013,false)
    p=q
  }
  b.rod([x-.018,.599,.022],[x+.018,.599,.022],.021,copper,6)
}

function notebook(b,a) {
  b.push(.475,.46,.01,-.205)
  a.push(.475,.46,.01,-.205)
  b.box(0,.013,0,.302,.026,.211,green)
  for (const d of both) {
    const l=d*.143
    b.beam([0,.027,0],[l,.043,0],.194,.024,timber(0xe8c391))
    const p=(u,v)=>[l*u,.041+.016*u,v*.095]
    const t=d>0
    a.quad(p(t?0:1,1),p(t?1:0,1),p(t?1:0,-1),p(t?0:1,-1),
      {kind:'paper',color:0xfff1cc,glow:.23},uv('diary',t?.5:0,0,t?1:.5))
  }
  b.tri([-.143,.059,-.095],[-.104,.062,-.095],[-.143,.059,-.053],timber(0xdbba96))
  b.rod([.15,.011,.092],[.203,.012,-.071],.009,oxide,5)
  b.rod([.203,.012,-.071],[.21,.012,-.09],.009,brass,5,.001)
  b.pop()
  a.pop()
}

// Two paper flowers threaded through the gap above the dedication.
function poppies(b) {
  const stem={kind:'leaf',color:0x568461}, ribbon={kind:'cloth',color:0xe87047}
  for (const d of both) {
    const x=.674+.075*d,y=.914-.028*d
    b.rod([.67-d*.021,.606,-.198],[x,y,-.181],.008,stem,5)
    b.tri([.66,.784,-.196],[x+d*.071,.817,-.209],[x+d*.042,.78,-.166],stem)
    for (let j=0;j<7;j++) {
      const p=(i,r,z)=>[x+Math.cos(i)*r,y+Math.sin(i)*r,z]
      const t=j*.897+1.33*d
      const petal={kind:'cloth',color:[0xe85438,0xc03438,0xff8558][j%3],glow:.18}
      b.quad(p(t,.01,-.169),p(t,.055,-.145),p(t+.7,.069,-.126),p(t+1.04,.046,-.157),petal)
      b.tri(p(t+.64,.014,-.162),p(t+.53,.054,-.191),p(t+1.67,.05,-.174),oxide)
    }
    b.sphere(x,y,-.155,.021,.021,.018,ink,6,3)
    b.sphere(x,y+.004,-.141,.012,.012,.009,gilt,5,3)
  }
  b.beam([.669,.761,-.302],[.669,.779,-.184],.033,.014,ribbon)
  b.box(.669,.767,-.173,.06,.033,.035,ribbon)
  b.tri([.666,.772,-.164],[.607,.734,-.143],[.574,.573,-.135],ribbon)
  b.tri([.673,.772,-.168],[.713,.71,-.185],[.749,.66,-.164],ribbon)
}

// The two outer galleries on the Brooklyn side catch the morning sun.
// Longer oak slats have paler ends, screw marks and rubbed-through arrises.
export function bench({b,a,solid,ground,shade,random},version) {
  const tones=[0xaf7047,0x815346,0xa76044,0x985344,0xaa6a53,0xa06745,0x844642]
  const board=i=>timber(tones[(i+version*3)%tones.length])
  const shin=timber(0xd08b59)
  b.box(0,.33,0,1.78,.052,.067,rail)
  b.box(0,.305,.034,1.78,.018,.012,0x313246)
  for (const d of both) {
    const x=d*.871
    standard(b,x,ground)
    shade(x,0,.24,.36,.58)
    solid(x,.546,-.036,.071,.362,.443,false)
  }
  for (let j=0;j<5;j++) {
    const z=-.153+.084*j
    b.box(0,.434,z,1.94,.052,.074,board(j))
    b.quad([-.94,.461,z+.024],[.92,.461,z+.032],[.74,.461,z+.037],[-.81,.461,z+.037],shin)
  }
  const lean=new Matrix4().makeRotationX(-.229).setPosition(0,.477,-.193)
  b.push(lean)
  a.push(lean)
  for (let j=0;j<5;j++) {
    const y=j*.098+.041
    b.box(0,y,0,1.94,.086,.044,board(j+3))
    const x=random()*.91-.66, start=random()*.84-.79
    b.tri([x,y+.043,.024],[x+.67,y+.041,.024],[x+.38,y+.033,.024],shin)
    b.tri([start,y-.021,.024],[start+.61,y-.032,.024],[start+.18,y-.028,.024],0x643f3b)
    for (const side of both) {
      const x=side*.871
      b.rod([x,y,.021],[x,y,.026],.021,ink,7,.019)
      b.rod([x,y,.024],[x,y,.032],.014,j%2?brass:stone,5)
      b.tri([side*.957,y-.019,.024],[side*.968,y+.025,.024],[side*.97,y-.043,.024],shin)
    }
  }
  if (version===3) {
    b.box(0,.333,.026,.196,.076,.014,brass)
    plaque(a,'badge',0,.333,.036,.19,.076)
  }
  b.pop()
  a.pop()
  if (version===1) notebook(b,a)
  if (version===3) poppies(b)
  solid(0,.244,.015,1.94,.432,.42)
  solid(0,.712,-.25,1.94,.488,.16)
  shade(0,0,1.35,.62,.38)
}

// The head is a casting with a stepped crown and rounded shoulders.
// The little black tubes sit on the inland side, below the lip of the hood.
function casting(b) {
  const ring=(i,size,z)=>{
    const t=i*Math.PI/7
    const c=Math.cos(t)
    return [size*.156*Math.sin(t)*(1+.16*c),1.459+size*.188*c,z]
  }
  for (let i=0;i<14;i++) {
    let r=.79,z=-.126
    for (const [radius,depth,c] of [[.97,-.093,silver],[1,-.063,stone],[1,.042,silver],
      [1.015,.049,copper],[1.015,.055,ink],[1,.077,silver],[.88,.136,rail]]) {
      b.quad(ring(i,r,z),ring(i+1,r,z),ring(i+1,radius,depth),ring(i,radius,depth),c)
      r=radius
      z=depth
    }
    b.tri([0,1.459,-.126],ring(i,.79,-.126),ring(i+1,.79,-.126),i>5&&i<8?stone:rail)
    b.tri([0,1.459,.136],ring(i+1,.88,.136),ring(i,.88,.136),green)
  }
}

export function scope({b,a,shade,solid},version) {
  const enamel=version===2?oxide:green
  const step=(y,r,h,t,c,n=12)=>b.rod([0,y,0],[0,h,0],r,c,n,t,false)
  // Offset the foot slightly below the varying camber. No floating bolts.
  step(-.01,.264,.048,.264,ink)
  step(.048,.264,.072,.244,brass)
  step(.072,.244,.078,.124,rail)
  step(.078,.124,.2,.089,enamel)
  step(.2,.089,.254,.067,rail)
  step(.254,.067,.994,.059,enamel)
  step(.994,.059,1.093,.103,enamel)
  step(1.093,.103,1.132,.119,brass)
  b.rod([0,1.129,0],[0,1.212,0],.119,rail,10,.105)
  for (const [y,r] of [[.225,.087],[.29,.073],[.919,.071],[1.181,.119]]) {
    step(y,r,y+.024,r,copper,10)
    step(y+.024,r,y+.033,r*.86,brass,10)
  }
  for (let j=0;j<8;j++) {
    const a=j*Math.PI/4,x=Math.sin(a)*.193,z=Math.cos(a)*.193
    b.rod([x,.073,z],[x,.087,z],.018,stone,5)
    b.rod([x*.349,.325,z*.349],[x*.31,.883,z*.31],.006,rail,4,.005,false)
  }
  // Pivot yoke, the coin door and two grasp rails.
  b.box(0,1.236,0,.275,.138,.14,enamel)
  b.box(0,1.228,-.082,.125,.156,.055,silver)
  b.box(0,1.236,-.11,.109,.11,.021,ink)
  b.box(0,1.251,-.122,.072,.014,.006,brass)
  b.box(0,1.226,-.13,.042,.012,.028,black)
  b.rod([0,1.195,-.12],[0,1.195,-.146],.021,copper,8,.019)
  for (const d of both) {
    const x=d*.205
    b.beam([d*.102,1.19,0],[d*.185,1.29,0],.057,.08,enamel)
    b.beam([d*.179,1.27,0],[d*.185,1.451,0],.048,.074,enamel)
    b.rod([d*.146,1.46,0],[d*.212,1.46,0],.054,rail,9)
    b.rod([d*.211,1.46,0],[d*.221,1.46,0],.038,brass,8)
    for (const h of [1.344,1.459]) b.rod([d*.184,h,.014],[x,h,-.064],.019,silver,6)
    b.rod([x,1.341,-.064],[x,1.467,-.064],.023,ink,7)
  }
  casting(b)
  for (const side of both) {
    const lens=(z0,z1,x,y,r,c,r2=r)=>b.rod([side*x,y,z0],[side*x,y,z1],r,c,9,r2)
    for (const [x,y] of [[.093,1.507],[.076,1.381]]) {
      lens(-.124,-.131,x,y,.01,brass)
      b.box(x*side,y,-.132,.013,.002,.002,ink)
    }
    lens(-.119,-.159,.04,1.535,.036,stone,.032)
    lens(-.151,-.186,.04,1.535,.032,black,.034)
    lens(-.186,-.187,.04,1.535,.023,{kind:'glass',color:0x585f70})
    lens(-.187,-.189,.04+.008*side,1.545,.005,gilt)
    lens(.112,.191,.066,1.514,.059,stone,.049)
    lens(.19,.202,.066,1.514,.052,brass)
    lens(.202,.205,.066,1.514,.042,{kind:'glass',color:0x3d5c6e})
    lens(.205,.208,.066-.013*side,1.526,.011,{kind:'glass',color:0xbce0dc,glow:.39})
  }
  b.box(0,1.412,-.128,.092,.118,.014,brass)
  a.push(0,1.412,-.138,Math.PI)
  plaque(a,'coin',0,0,0,.088,.11)
  a.pop()
  solid(0,.04,0,.524,.08,.524,false,.262)
  solid(0,.632,0,.15,1.114,.15,false,.075)
  solid(0,1.398,.008,.418,.492,.389)
  shade(0,0,.53,.51,.71)
}

// A pair of freestanding inclined lecterns. The engraved lip catches
// the sky even when the oak handrail is deep in the tower's shadow.
export function gallery({b,a,solid,ground,shade,light},name) {
  for (const side of both) {
    const x=side*.672,h=ground(x,0)
    b.box(x,h+.026,0,.221,.068,.267,ink)
    b.box(x,h+.067,0,.167,.036,.192,copper)
    b.rod([x,h+.079,0],[x,.219,0],.093,rail,7,.058)
    b.rod([x,.209,0],[x,.92,0],.058,green,7,.048)
    b.rod([x,.664,0],[x,.71,0],.066,brass,7)
    b.beam([x,.607,0],[x,.956,-.15],.065,.054,rail)
    b.beam([x,.625,0],[x,.868,.094],.064,.05,green)
    solid(x,(.89+h)*.5,0,.118,.89-h,.143,false)
    shade(x,0,.34,.32,.57)
  }
  const tilt=new Matrix4().makeRotationX(-.535).setPosition(0,1.127,0)
  b.push(tilt)
  a.push(tilt)
  b.box(0,0,0,1.934,.787,.123,ink)
  b.box(0,0,.059,1.902,.762,.058,copper)
  plaque(a,name,0,0,.095,1.856,.724,{kind:'paint',color:0xfff9f1,glow:.22})
  for (const k of both) {
    b.box(0,.379*k,.072,1.949,.025,.048,brass)
    b.box(k*.956,0,.074,.026,.732,.042,brass)
    b.box(0,.141*k,-.091,1.59,.068,.093,rail)
    // Bent stems carry a little shielded lamp over the plate.
    const x=k*.406
    b.rod([x,.328,-.058],[x,.444,-.032],.018,rail,6)
    b.rod([x,.441,-.032],[x,.441,.228],.018,brass,6)
    b.rod([k*.532,.421,.214],[k*.578,.421,.214],.052,brass,8,.046)
    b.rod([k*.575,.421,.214],[k*.598,.421,.214],.024,rail,6)
  }
  b.box(0,.443,.21,1.107,.042,.099,green)
  b.box(0,.42,.26,1.093,.052,.016,rail)
  b.box(0,.444,.263,1.101,.013,.014,brass)
  b.box(0,.419,.168,1.086,.051,.016,rail)
  b.rod([-.525,.404,.214],[.525,.404,.214],.024,{kind:'light',color:0xffcd8a,glow:-1.53},7)
  light(0,1.583,.056,1.99,0xffbf7c,.62)
  b.pop()
  a.pop()
  // Split the slope so jumping onto the stand meets its actual surface.
  for (let i=-1;i<=1;i++) solid(0,1.137+i*.219,-i*.135,1.934,.248,.196)
  solid(0,1.594,-.033,1.165,.104,.117)
}
