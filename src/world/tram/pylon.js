// Two fluted steel towers. Horizontal courses are the seams between
// twelve factory-built sections, each numbered on the maintenance side.
import {Matrix4} from 'three'
import {rng} from '../batch.js'
import {ink,navy,teal,copper,steel,nickel,red,gold,brass,oxide,cream,
  mint,lamp,dot,stone,granite,sides,plate,pin,tread,type} from './stationKit.js'
import {seal} from './cabin.js'

const wet={kind:'stone',color:0x4c425c,ao:.66}
const oak={kind:'wood',color:0x914c33}
const wine={kind:'paint',color:0x902f39}
const deep={kind:'iron',color:0x244652}
const oldPaint={kind:'paint',color:0xb17768}
const letters={kind:'paint',color:0xf9ce91,glow:.22}
const rail={kind:'paint',color:0xf19c33}
const white={kind:'light',color:0xffeb91,glow:1.68}
const quarter=Math.PI/2
const dims=[8,9]

// Granite landing, salt-darkened splash zone, rubbing strakes, mooring
// irons and a water gauge. The datum is the river surface, -22.2.
function caisson(b,t,solid,index) {
  b.box(0,-21,0,7.85,5.62,8.85,granite)
  b.box(0,-22,0,7.91,2.08,8.91,wet)
  b.box(0,-18.23,0,8,.46,9,stone)
  solid(0,-21,0,8,6,9,{tag:'pier'})
  const r=rng(67898+index*32)
  for(let face=0;face<4;face++){
    const h=dims[face%2]/2,d=dims[1-face%2]/2
    t.push(0,0,0,face*quarter)
    for(let j=0;j<5;j++) {
      const y=-20.78+j*.51
      plate(t,0,y,d-.064,h*2-.15,.024,wet)
      for(let u=-2;u<=2;u++)plate(t,u*1.53+(j%2?.47:-.16),y+.258,d-.065,.037,.514,wet)
    }
    for(const s of sides)for(const a of [.97,1.37,2.88,3.24]){
      const u=s*(a+(h-4)*.43)
      t.box(u,-20.7,d-.025,.307,4.4,.16,oak)
      plate(t,u,-20.7,d+.056,.192,4.4,oxide)
      for(const y of [-18.83,-19.66,-20.94])pin(t,u,y,d+.059,.047,ink,6)
    }
    for(const s of sides){
      t.box(s*2.18,-18.54,d-.044,.932,.19,.135,steel)
      t.rod([s*2.18,-18.7,d+.052],[s*2.18,-18.34,d+.052],.048,brass,6)
      t.box(s*2.18,-18.31,d+.052,.266,.048,.096,ink)
      for(const x of [-.31,.31])pin(t,s*2.18+x,-18.54,d+.03,.033,brass,6)
    }
    for(let i=0;i<36;i++){
      const tx=(r()-.5)*(2*h-.17),th=.4*r()**2
      plate(t,tx,-20.92+th*.5,d-.06,.027+r()*.27,th,wet)
    }
    if(face%2) {
      plate(t,0,-20.32,d-.048,.334,3.886,cream)
      for(let i=0;i<37;i++){
        const k=i%5===0
        plate(t,k?0:.06,-22.13+.101*i,d-.04,k?.267:.134,k?.05:.032,k?red:ink)
      }
    }else{
      for(const x of [-.331,.331]){
        t.rod([x,-22.5,d+.106],[x,-18.068,d+.106],.041,rail,6)
        for(const y of [-21.71,-20.52,-19.24,-18.56])
          t.box(x,y,d+.012,.058,.064,.21,steel)
      }
      for(let j=0;j<15;j++)t.box(0,-22.28+j*.294,d+.119,.664,.042,.057,brass)
    }
    for(let i=0;i<4;i++)tread(t,0,-17.995,2.05+i*.54,h*2-.45,.016,granite)
    t.pop()
  }
}

function door(t,index) {
  t.box(0,-16.52,1.467,1.472,2.92,.105,ink)
  t.box(0,-16.58,1.524,1.264,2.684,.033,steel)
  plate(t,0,-16.58,1.544,1.179,2.59,teal)
  for(const s of sides) {
    plate(t,s*.546,-16.58,1.547,.037,2.49,copper)
    for(const y of [-17.6,-16.38,-15.45])t.box(-.626,y,1.562,.071,.19,.041,brass)
  }
  for(const y of [-17.52,-16.56,-15.53])plate(t,0,y,1.55,1.06,.057,deep)
  for(let i=0;i<8;i++)plate(t,0,-17.41+i*.066,1.553,.612,.031,ink)
  plate(t,0,-16.05,1.558,.792,.584,cream)
  plate(t,0,-15.957,1.563,.75,.343,wine)
  type(t,'KEEP',0,-15.953,1.569,.61,.178,cream)
  type(t,'OUT',0,-16.24,1.569,.38,.104,navy)
  t.box(.416,-16.834,1.596,.094,.363,.091,brass)
  t.box(.35,-16.793,1.666,.194,.041,.047,ink)
  t.box(0,-14.926,1.547,1.658,.142,.43,navy)
  t.box(0,-14.998,1.602,.603,.064,.251,lamp)
  type(t,'P-'+(index+1),0,-14.012,1.483,.998,.39,letters)
}

function crest(t,y,index) {
  t.box(0,y,1.462,1.674,6.44,.071,brass)
  plate(t,0,y,1.501,1.594,6.356,ink)
  for(const s of sides) {
    plate(t,s*.703,y,1.507,.033,6.11,gold)
    plate(t,0,y+3.061*s,1.507,1.425,.036,gold)
    for(const d of sides)pin(t,s*.586,y+d*2.95,1.511,.038,nickel,7)
  }
  seal(t,0,y+2.116,1.515,.544)
  type(t,index?'02':'01',0,y+.3,1.515,1.606,1.775,cream,.197)
  type(t,'EAST',0,y-1.018,1.514,1.113,.38,letters)
  type(t,'RIVER',0,y-1.542,1.514,1.143,.362,letters)
  for(const s of sides) for(let j=0;j<3;j++){
    const h=y-2.47+j*.239
    t.quad([0,h-.08,1.515],[s*.437,h+.07,1.515],[s*.437,h+.16,1.515],[0,h+.01,1.515],j===2?red:oxide)
  }
}

function column(b,t,y,index) {
  const len=y+22.6,mid=len/2-18
  b.box(0,mid,0,2.834,len,2.834,index?teal:deep)
  for(let i=0;i<4;i++){
    b.push(0,0,0,quarter*i)
    t.push(0,0,0,quarter*i)
    b.box(1.298,mid,1.298,.404,len,.404,copper)
    plate(b,1.299,mid,1.504,.213,len,teal)
    for(const s of sides){
      b.box(s*.91,mid,1.45,.135,len,.076,brass)
      plate(b,s*.64,mid,1.419,.29,len,index?deep:teal)
    }
    // Pressed diamonds and individual gusset plates between each pair
    // of courses. The outer pair of angles stays bright in raking light.
    for(let j=0;j<12;j++){
      const h=(j+.5)*8.04-13.82
      for(const s of sides) {
        const p=[s*.831,h,1.462]
        for(const d of sides){
          if((i!==0||j>0)&&(i!==2||j<10))
            t.beam([0,h+d*3.55,1.443],p,.111,.048,d*s>0?copper:teal)
        }
        plate(t,s*1.216,h+3.4,1.506,.293,.674,teal)
        for(const v of [-.243,0,.243])pin(t,s*1.22,h+3.4+v,1.512,.035,nickel,6)
        plate(t,s*.832,h,1.493,.3,.578,deep)
        pin(t,s*.832,h,1.5,.067,brass,7)
        if(j!==8&&j!==10)plate(t,s*.857,h-.68,1.476,.027,.694,oxide)
      }
      if(i===3)type(t,String(j+1),.318,h+3.06,1.489,.141*(j<9?1:2),.202,letters)
    }
    if(i===0)door(t,index)
    if(i===2) {
      for(const x of [-.27,.27]) {
        b.box(x,mid-2,1.49,.057,len-4,.074,brass)
        for(let h=-17.98;h<y;h+=2.7)plate(t,x,h,1.53,.152,.12,deep)
      }
      for(let h=-17.8;h<y;h+=.326)plate(t,0,h,1.537,.585,.048,nickel)
    }else crest(t,y-(i?14.25:6.66),index)
    b.pop()
    t.pop()
  }
  for(let j=0;j<13;j++){
    const h=-14.08+j*8.04
    b.box(0,h,0,3.017,.252,3.017,ink)
    b.box(0,h+.126,0,3.048,.073,3.048,j%4===0?brass:teal)
    b.box(0,h-.147,0,3.046,.075,3.046,copper)
  }
}

// The two longitudinal saddles carry the inner rail of each track.
// Keep the outer sides open for the travelling wheel assemblies.
function arm(b,t,y,index) {
  b.push(0,y,0)
  t.push(0,y,0)
  b.box(0,3.974,0,10.624,1.518,3.417,teal)
  b.box(0,3.183,0,10.68,.161,3.474,ink)
  b.box(0,4.731,0,10.701,.14,3.506,copper)
  b.box(0,4.812,0,10.67,.046,3.47,brass)
  for(const s of sides) {
    b.box(4.943*s,4,0,.772,1.568,3.434,red)
    for(let j=-2;j<3;j++) {
      t.box(4.889*s,4,j*.7,.949,1.615,.193,j%2?cream:wine)
    }
    b.rod([4.94*s,4.81,0],[4.94*s,4.97,0],.225,navy,10)
    b.rod([4.94*s,4.97,0],[4.94*s,5.118,0],.152,dot,9)
    t.rod([4.94*s,5.12,0],[4.94*s,5.16,0],.171,brass,9)
    for(const j of sides){
      b.beam([1.39*s,-2.91,j*1.175],[3.246*s,-.891,j*1.175],.298,.298,teal)
      b.beam([1.39*s,-1.968,j*1.175],[2.81*s,-.861,j*1.175],.194,.139,brass)
      b.beam([1.412*s,1.425,j*1.352],[2.912*s,3.186,j*1.352],.313,.241,copper)
      b.box(2.376*s,-.806,j*1.175,2.03,.284,.413,teal)
      b.box(2.375*s,-.954,j*1.175,2.035,.079,.437,ink)
    }
    b.box(3.178*s,-.81,0,.394,.42,2.87,copper)
    for(let j=-2;j<3;j++) {
      const z=j*.542
      t.box(3.211*s,-.571,z,.429,.314,.369,steel)
      t.rod([2.897*s,-.44,z],[3.473*s,-.44,z],.272,ink,12)
      t.rod([2.867*s,-.44,z],[3.393*s,-.44,z],.205,brass,10)
      t.rod([2.842*s,-.44,z],[3.316*s,-.44,z],.092,steel,6)
    }
    b.box(3.314*s,-.172,0,.389,.144,2.736,steel)
    t.box(3.459*s,-.098,0,.497,.068,.371,brass)
    t.push(0,0,0,s<0?Math.PI:0)
    plate(t,0,3.98,1.719,8.977,1.236,ink)
    for(let j=-4;j<=4;j++){
      const h=j*.944
      plate(t,h,3.976,1.726,.886,1.115,j%2?deep:teal)
      for(const v of [-.49,.49])pin(t,h+.318,4+v,1.734,.031,nickel,7)
    }
    plate(t,0,3.991,1.74,6.12,1.084,navy)
    type(t,index?'ISLAND':'BROOKLYN',0,4.014,1.751,5.64,.77,cream)
    t.pop()
  }
  for(let i=-4;i<=4;i++)tread(t,i*.885,4.838,0,.844,2.985,deep)
  for(const x of [-1.44,-1.2,1.2,1.44])tread(t,0,4.84,x,9.15,.054,cream)
  b.pop()
  t.pop()
}

export function pylon(b,t,solid,index,y) {
  caisson(b,t,solid,index)
  column(b,t,y,index)
  // Align both faces of the head with the shaft. A held climb can
  // carry over the cap without a narrow lip catching the rider.
  const span=new Matrix4().makeScale(1,1,3/3.5)
  arm(b.push(span),t.push(span),y,index)
  b.pop()
  t.pop()
  solid(0,(y+4.82-18)/2,0,3,y+22.82,3,{tag:'pier'})
  solid(0,y+3.968,0,10.7,1.74,3,{tag:'bridge'})
}
