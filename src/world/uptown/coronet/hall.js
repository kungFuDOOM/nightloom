import {promenade} from './promenade.js'
import {
  bronze, buff, chalk, clay, cream, enamel, flame, gilt, gold, honey, ink, jade,
  oxide, slate, wine, lozenge, mould, pier, rect, tile
} from './relief.js'

const pink = {color:0xc45860,kind:'glass',glow:-.7}
const fizz = {color:0xe58864,kind:'glass',glow:-.99}
const flax = {color:0xffc578,kind:'glass',glow:-1.21}
const opal = {color:0x924257,kind:'glass',glow:-.52}
const lapis = {color:0x4d546d,kind:'glass',glow:-.31}
const brass = {color:0xae7353,kind:'paint',ao:.82}
const darkWood = {color:0x312434,kind:'wood',ao:.71}
const glass = [opal,pink,fizz,flax,fizz,opal,lapis,opal,fizz,flax,fizz,pink,opal]
const bays = [-21.8,-13.9,0,13.9,21.8]

// The foyer is seen from the avenue through a single broad half-sun
// between four narrow fanlights.
function bay(b,x) {
  const r=x ? 2.67 : 7.46, h=x ? 16 : 12.21
  rect(b,x,4.55,-.03,r*2+.7,h-4.55,bronze)
  rect(b,x,4.55,.04,r*2,h-4.55,lapis)
  const point=(k,s,z)=>[x-s*Math.cos(Math.PI*k/13),h+s*Math.sin(Math.PI*k/13),z]
  for (let j=0; j<13; j++) {
    const a=point(j,r,.04), d=point(j+1,r,.04)
    b.tri(a,[x,h,.23],d,glass[j])
  }
}

function lights(b,x) {
  const r=x ? 2.67 : 7.46, h=x ? 16 : 12.21
  const count=x ? 5 : 11
  for (let k=0;k<count;k++) {
    const u=x+r*(2*k+1-count)/count
    const c=x ? [opal,slate,lapis,pink,opal][k] : glass[k+1]
    rect(b,u,4.56,.09,2*r/count-.14,h-4.55,c)
    rect(b,u-r/count,4.56,.14,.13,h-4.35,oxide)
    rect(b,u,h-1.96,.15,2*r/count-.37,1.48,flax)
    lozenge(b,u,h-1.18,.19,.31,1.17,enamel)
  }
  for (const y of [7,9.65,h-2.18,h]) rect(b,x,y,.24,2*r+.2,.19,bronze)
  const point=(k,s,z)=>[x-s*Math.cos(Math.PI*k/13),h+s*Math.sin(Math.PI*k/13),z]
  for (let k=0;k<13;k++) {
    b.quad(point(k,r,.12),point(k-0.08,.49,.28),point(k+.09,.49,.28),point(k+.084,r,.12),gilt)
    b.quad(point(k,r*.68,.14),point(k,r*.61,.17),
      point(k+1,r*.61,.17),point(k+1,r*.68,.14),gold)
    b.quad(point(k,r+.51,.06),point(k,r+.10,.06),
      point(k+1,r+.10,.06),point(k+1,r+.51,.06),k%3 ? cream : buff)
  }
  lozenge(b,x,h,.32,1.65,2.18,bronze)
  lozenge(b,x,h,.36,1.21,1.81,gilt)
}

function front(b) {
  rect(b,0,4.55,-.1,53.8,16.66,buff)
  rect(b,0,0,-.03,53.8,4.55,oxide)
  for (const x of bays) bay(b,x)
  for (const side of [-1,1]) for (const u of [9.1,17.85,25.68]) {
    const w=u<10 ? 1.72 : 1.16
    pier(b,u*side,-.01,21.56,w,.22,cream,chalk)
  }
  // A projecting plum enamel hood under the big rose window.
  b.box(0,5.15,1.69,18,.8,3.62,wine)
  rect(b,0,5.06,3.58,17.95,.29,honey)
}

function door(b,x,open) {
  // Dormant rooms at each end of the lobby. The narrow centre doors
  // catch the warm spill from the auditorium.
  const tint = open ? flax : opal
  pier(b,x,.01,4.53,2.73,.02,darkWood,oxide,oxide,-.044,.033)
  for (const s of [-1,1]) {
    const u=x+s*.61
    rect(b,u,.08,.08,1.15,3.25,brass)
    rect(b,u,.22,.12,1.05,3.03,darkWood)
    rect(b,u,.62,.18,.90,2.55,tint)
    rect(b,u,.67,.21,.8,1.51,open ? fizz : lapis)
    rect(b,u,.72,.24,.7,.42,enamel)
    rect(b,u,1.12,.255,.9,.063,gold)
    rect(b,u,2.28,.25,.9,.049,bronze)
    rect(b,u,3.49,.11,1.14,.82,open ? honey : pink)
    for (const v of [-.26,.26]) rect(b,u+v,3.47,.14,.047,.87,oxide)
    if (open) {
      const k=x+s*.23
      b.box(k,1.26,.31,.064,.74,.095,gold)
      for (const v of [.93,1.59]) rect(b,k,v-.061,.37,.14,.122,gilt)
    }
    pier(b,x+s*1.43,.06,4.52,.126,.199,brass,bronze,bronze,.01,.011)
    // A broad diagonal and the hairline beside it catch the distant sky.
    const reflection=open ? {color:0xe9b493,kind:'glass',glow:-.76} : lapis
    b.quad([u-.41,1.58,.245],[u-.41,1.31,.245],[u+.41,2.65,.245],[u+.41,2.94,.245],reflection)
    b.quad([u-.41,1.68,.245],[u-.41,1.64,.245],[u+.41,3,.245],[u+.41,3.04,.245],reflection)
  }
  rect(b,x,.01,.27,2.8,.10,bronze)
  tile(b,x,.116,.135,2.8,.27,brass)
}

// One grille has gone down for the evening. The other side still has
// an open slot, receipt trays, an angled rack and stacks of programmes.
function ticketWindow(b,x,open) {
  pier(b,x,0,4.55,5.82,.032,darkWood,oxide)
  rect(b,x,.073,.078,5.54,.98,oxide)
  rect(b,x,1.19,.078,5.54,2.14,open ? fizz : lapis)
  rect(b,x,3.41,.106,5.54,.93,open ? opal : wine)
  b.box(x,1.12,.108,5.96,.163,.44,bronze)
  b.box(x,3.36,.095,5.96,.14,.42,oxide)
  rect(b,x,1.14,.36,5.81,.048,gilt)
  for (const j of [-1,0,1]) {
    const u=x+j*1.85
    rect(b,u,.18,.15,1.68,.74,slate)
    lozenge(b,u,.56,.183,.75,.57,bronze)
    rect(b,u,3.45,.148,1.67,.84,open ? honey : opal)
    for (const a of [-1,1]) rect(b,u+a*.27,3.45,.188,.053,.84,bronze)
    if (!open) {
      for (let i=0;i<13;i++) rect(b,u,1.27+i*.15,.155,1.81,.064,i%4 ? oxide : jade)
    } else {
      rect(b,u,1.22,.113,1.71,.53,darkWood)
      rect(b,u,1.75,.14,1.71,.046,gold)
      // Stacks get shorter towards the middle.
      for (let i=0; i<3+j; ++i)
        rect(b,u+.46+.02*Math.sin(i),1.81+i*.089,.167,.52,.078,i%2 ? cream : enamel)
      b.quad([u-.56,1.8,.167],[u-.23,1.8,.167],[u-.16,2.39,.167],[u-.49,2.39,.167],wine)
      for (let i=-3;i<=3;i++) rect(b,u+i*.21,1.56,.209,.041,1.8,bronze)
      rect(b,u,1.536,.226,1.79,.07,gold)
      rect(b,u,1.21,.222,.76,.29,ink)
      rect(b,u,1.4,.248,.53,.045,gilt)
      tile(b,u,1.222,.164,.76,.34,brass)
    }
  }
  for (const j of [-3,-1,1,3]) pier(b,x+.93*j,.034,4.49,.117,.235,brass,oxide,oxide,.031,.024)
}

function surround(b) {
  for (const s of [-1,1]) {
    for (const u of [9.1,17.85,25.68]) {
      const x=s*u
      const w=u<10 ? 1.72 : 1.16
      for (const j of [-.32,0,.32]) rect(b,x+j*w,.9,.27,.11,18.74,chalk)
      rect(b,x,.05,.29,w+1,.77,oxide)
      rect(b,x,.78,.31,w+1,.12,gold)
      rect(b,x,19.54,.27,w+.54,1.49,clay)
      lozenge(b,x,20.29,.31,w*.8,1.45,gilt)
      rect(b,x,2.4,.36,.53,1.82,oxide)
      rect(b,x,2.63,.41,.34,1.43,flame)
    }
    for (const u of [13.9,21.8]) {
      const x=s*u
      if (u===13.9) ticketWindow(b,x,s>0)
      else {
        door(b,x-1.50,false)
        door(b,x+1.50,false)
      }
      b.box(x,4.62,.037,7.5,.32,.42,oxide)
      rect(b,x,4.57,.27,7.5,.11,gold)
      for (const a of [-1,1]) pier(b,x+a*3.35,.016,4.54,.57,.24,chalk,slate,slate,-.05)
    }
    door(b,s*3,true)
    pier(b,s*7.96,.016,4.74,.77,.24,chalk,slate,slate,-.05)
  }
  door(b,0,true)
  b.box(0,4.59,.15,16.71,.29,.65,oxide)
  for (const x of [-5.33,0,5.33]) {
    tile(b,x,.022,.96,4.7,1.78,wine)
    tile(b,x,.03,1.68,4.52,.048,gold)
  }
}

function lantern(b,x) {
  b.push(x,0,5.8)
  mould(b,1,1,[
    [0,.11],[.56,.11,slate],[.96,-.19,jade],[2.3,-.21,oxide],
    [2.65,-.03,gold],[4.18,-.08,honey],[4.42,-.37,bronze]
  ])
  tile(b,0,4.42,0,.26,.26,gilt)
  b.pop()
}

export function hall(draw,lamps) {
  const entry=(range,fn) => draw(range,b=>{
    b.push(0,-19.05,-22,Math.PI)
    fn(b)
    b.pop()
  })
  draw(Infinity,b=>tile(b,0,-19.05,-4,56,54,{color:0x9a8486,kind:'stone'}))
  entry(Infinity,b=>{
    front(b)
    for (const x of lamps) lantern(b,x)
  })
  entry(155,b=>{ for (const x of bays) lights(b,x) })
  entry(83,surround)
  promenade(entry,lamps)
}
