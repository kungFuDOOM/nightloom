import { PAINT,GLOW,SIGNAL,STONE,REEDS,SLATS,RIBBON,VENT,MIRROR,PLAZA,LANTERN } from './glass.js'
import { swatch } from './masonry.js'

export const nightSteel=swatch(0x343153,PAINT,.01,.11)
const zinc=swatch(0x74618a,PAINT,.09,.72)
const red=swatch(0xfe653b,SIGNAL,0,0,.84,2.6)
const line=swatch(0xffb574,GLOW,0,0,.8,1.24)
const hot=swatch(0xff8874,PAINT,.59,.73)
const copper=swatch(0x56375f,PAINT,.11,.6)
const dawn=swatch(0xff859b,GLOW,0,0,.28,1.05)
const lamp=swatch(0xffcd90,GLOW,0,0,.21,1.31)
const mint=swatch(0x68f9f9,GLOW,0,0,.39,1.1)

export function aerial(a,x,y,z,h,beacon=false){
  const slim=Math.max(.4,Math.min(1,h*.04))
  a.stroke([x,y,z],[x+.28,y+h,z],slim*1.4,nightSteel,slim*.36)
  if(h>12){
    a.stroke([x,y,z],[x,y+h*.33,z],slim*1.9,zinc)
    a.stroke([x-1.1,y+h*.67,z],[x+1.3,y+h*.68,z],slim*.65,nightSteel)
  }
  if(beacon)a.stroke([x+.28,y+h-.6,z],[x+.28,y+h+.7,z],1.37,red)
}

// Two banks of diminishing buttresses break up the mass at the shoulders.
// Every level is drawn from the same footprint as its cornice.
export function exchange(a){
  const stone=swatch(0x57507b,STONE,.035,.58,.65)
  const body=swatch(0x655879,REEDS,.08,.74,.86)
  const ribs=swatch(0x716088,PAINT,.12,.82)
  const shadow=swatch(0x383252,VENT,.02,.28)
  const rays=swatch(0x9e7889,LANTERN,.16,.83,.12)
  const cap=swatch(0xa17484,PAINT,.24,.96)
  const deck=swatch(0x7a607b,SLATS,.12,.68,.84)
  function course(w,d,b,t,k,cut=2,lip=1.6){
    a.mass(w,d,b,t-lip,k,0,0,cut)
    if(lip)a.mass(w+1,d+1,t-lip,t,cap,0,0,cut)
  }
  course(102,80,-19,79,stone,6)
  course(91,72,79,113,body,4)
  course(80,67,113,140,stone,2)
  course(72,61,140,159,deck,2)
  course(63,55,159,181,stone,3)
  course(55,49,181,226,body,2)
  course(46,42,226,236,deck,2)
  course(39,38,236,245,rays)
  course(34,34,245,249,shadow)
  course(30,30,249,255,cap)
  a.mass(25,25,255,264,deck,0,0,6,.84)
  a.mass(21,21,264,269,shadow,0,0,6,.65)
  for(let s=-1;s<=1;s+=2){
    for(let j=0;j<3;j++){
      const h=[157,189,214][j]
      const x=(36-6*j)*s
      a.mass(8,24,109,h,stone,x,13,1)
      a.mass(5,17,h,h+3.3,ribs,x,14)
    }
    a.mass(6,12,159,220,ribs,17*s,21.4,1)
    a.mass(5,11,220,231,ribs,15*s,18)
    a.mass(5,11,231,242,ribs,11*s,15)
    a.panel(9.5*s,160,28,2.1,65,ribs)
    a.panel(6.5*s,198,28,1.1,26,hot)
    a.stroke([10*s,249,12],[7*s,266,10],1.8,cap,.8)
    a.stroke([6.1*s,267,6],[4*s,282,5],1.2,line,.58)
    a.stroke([14*s,245,21],[11*s,254,18],1.2,hot,.36)
  }
  // The lantern and its narrow banks of warm, vertical light.
  for(const sign of [-1,1]){
    for(const x of [3.5,8.6,13.7]){
      const end=235.8+Math.floor(x%1*5)
      a.panel(x*sign,226.8,22.8,1.6,end-226.8,shadow)
      a.panel(x*sign,237.2,21,1.75,5.6,sign<0?shadow:lamp)
      a.panel(x*sign,249.8,17.2,1.8,3.6,shadow)
    }
    a.stroke([sign*8,259,13.4],[sign*4.4,269,9.5],1.3,sign<0?zinc:lamp)
    a.stroke([sign*23.3,204,26],[sign*23.6,228,26],1.28,sign>0?line:copper,.8)
    a.stroke([sign*1.9,162,26],[sign*1.9,224,26],1.46,ribs)
    a.stroke([sign*10.6,181,28],[sign*10.5,205,28],.68,sign>0?dawn:zinc)
    a.stroke([sign*12,223,26],[sign*12,226,26],1.5,line)
  }
  a.stroke([-17,245,18],[18,245.4,18],1.18,line,.68)
  a.stroke([-21,225.3,26],[8,225.3,26],.93,dawn,.64)
  a.stroke([-13,255.4,17],[9,255.6,17],1,line,.8)
  a.mass(12.4,12.4,269,284,rays,0,0,3,.86)
  for(let i=-1;i<=1;i++){
    a.stroke([3*i,270,8],[2.2*i,281.4,8],1.01,i===0?lamp:shadow,.71)
  }
  a.mass(14,14,284,286,copper,0,0,3)
  a.mass(11.4,11.4,286,289,cap,0,0,3,.53)
  a.mass(4.1,4.1,289,311,copper,0,0,1,.46)
  a.stroke([1.9,288,1],[.91,315,0],.97,hot,.46)
  a.stroke([0,306,0],[.2,335,0],1.85,nightSteel,.48)
  for(const t of [294,301,307,315,321,328]){
    const w=2.65-.043*(t-294)
    a.stroke([-w,t,0],[w,t-.22,0],1.03,t<315?copper:zinc)
    if(t===301||t===315)a.stroke([0,t,1],[.1,t+1.6,1],1.7,line)
  }
  a.stroke([.2,334.1,0],[.2,335.54,0],1.99,red)
  a.stroke([-1.3,335,.2],[2.4,335.14,.2],.67,red,.33)
  for(const x of [-36,-29,29,36])aerial(a,x,140,-12,8)
}

// The metal crown is built up in overlapping flutes. A darker triangular
// reveal separates each sloping, bright eave from the row above.
export function radiogram(a){
  const lead=swatch(0x3a3b64,REEDS,.03,.41,.46)
  const glass=swatch(0x5e5778,STONE,.03,.48,.59)
  const nickel=swatch(0x83728b,PAINT,.24,.86)
  const plum=swatch(0x373053,PAINT,.08,.23)
  const opal=swatch(0x98859d,PAINT,.33,.83)
  const tin=swatch(0x564e7e,SLATS,.105,.57,.41)
  a.mass(87,76,-19,112,glass,0,0,7)
  a.mass(73,69,112,134,tin,0,0,4)
  a.mass(62,56,134,155,glass,0,0,3)
  a.mass(48,46,155,213,lead,0,0,3)
  for(const sign of [-1,1]){
    a.mass(6,39,151,195,tin,25*sign,0,1)
    a.mass(6,11,153,209,nickel,18*sign,20,1)
    a.stroke([19*sign,190,21],[29*sign,198,20],3.5,nickel,1)
    a.stroke([17*sign,190,23],[17*sign,207,24],1.2,line,.6)
  }
  a.mass(49,45,210,219,tin,0,0,6,.94)
  for(let i=0;i<6;i++){
    const w=43-5.9*i,base=214+i*7.6,z=w/2+1
    a.mass(w,w,base,base+11,i%2?nickel:opal,0,0,.265*w,.71)
    // A fan of deep reveals in each coved bay. The band lays over the
    // foot of the next bay up, like scales.
    const arc=(angle,ratio=1,depth=0)=>[
      .48*w*Math.cos(angle)*ratio,
      base+1.46+(11-.81*i)*Math.sin(angle)*ratio,
      z+depth-.96*Math.sin(angle)
    ]
    const parts=i<4?7:5
    for(let j=0;j<parts;j++){
      const t0=j*Math.PI/parts,t1=(j+1)*Math.PI/parts
      const masonry=[arc(t0),arc(t1),arc(t1,0),arc(t0,0)].map(p=>a.p(...p))
      a.g.face(...masonry,j%2?nickel:opal)
      const l=arc(t0+.043,.82,1.6),r=arc(t1-.043,.82,1.6),up=arc((t0+t1)*.5,.24,1.6)
      a.g.face(a.p(...l),a.p(...r),a.p(...up),a.p(...up),plum)
      a.stroke(arc(t0,1,2.6),arc(t1,1,2.6),1.3,j<4?line:hot,.8)
      a.stroke(arc(t0,.28,2.3),arc(t0,.91,2.3),.8,j%2?opal:hot,.58)
    }
  }
  a.stroke([-19,202,24],[0,215,28],1.26,hot,.91)
  a.stroke([19,202,24],[0,215,28],1.24,nickel,.97)
  for(const s of [-1,1]){
    a.stroke([s*19,182,25],[s*19,207,26],1.46,opal,.95)
    a.stroke([s*13,180,26],[s*13,202,26],1.31,plum)
    a.stroke([s*12,202,25],[s*9,207,25],1.2,hot)
    a.stroke([s*17,202,23],[s*25,207,21],4,nickel,.15)
  }
  a.mass(9,9,260,271,nickel,0,0,3,.25)
  a.stroke([0,270,0],[0,293,0],2.35,plum,.33)
  a.stroke([0,291,0],[0,293,0],1.31,red)
}

// Offset reflective planes meet along a blade of sunset.
export function sail(a,top,w,d){
  const shell=swatch(0x554c75,MIRROR,.14,.37,.22)
  const bronze=swatch(0x865578,RIBBON,.63,.86,.76)
  const lip=swatch(0xffbe83,PAINT,.46,.69)
  const low=swatch(0x393757,PLAZA,.04,.3,.18)
  const s=w*.09,front=d*.5
  a.mass(w,d,-19,top*.43,low)
  a.prism([[-w/2,front],[s,front],[-s,-front],[-w/2,-front]],top*.43,top-8,bronze,0,0,.95,13/w)
  a.prism([[s,front],[w/2,d*.29],[w/2,-front],[-s,-front]],top*.43,top-8,shell,0,0,.95,-10/w)
  a.stroke([s,top*.44,front+2],[.95*s,top-7,front*.95+2],2.3,lip,.85)
  a.stroke([s,top-8,front],[s-.4,top+21,front],5.9,hot,.43)
  a.stroke([s-.1,top+7,front],[s,top+39,front],.94,copper,.4)
  a.stroke([s-.8,top+39,front],[s+1,top+39.3,front],1.3,mint)
  a.stroke([s+6,top-22,front+1],[s+3.3,top+1,front+1],1.14,dawn)
  a.stroke([-w*.48,top-14.5,front*.95+1],[s,top-6,front*.95+1],1.3,line,.6)
  aerial(a,-w*.27,top-12,-6,12)
}
