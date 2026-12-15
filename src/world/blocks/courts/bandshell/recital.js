import {label} from '../../herald/stone.js'
import {face,panel,lightbox,leader,cellar,meter,cable,ground,drain,repair,bills,shutter,diamond,
  stone,iron,ink,coal,brass,gilt,patina,nickel,ivory,plum,lamp,amber,ice,pair} from './common.js'

const velvet=iron(0x753740), mist=lamp(0x80d1c2,.681)
const blue=iron(0x305065), oak=stone(0xb67f5c)

// A lyre echoes the wind vane on the lantern, its strings catching
// the low light. Each cheek turns out at the lip.
function lyre(b,x,y) {
  const point=(k,v,d,z=.174)=>[x+k*d,y+v,z]
  const rim=[[0,.163],[.091,.357],[.241,.469],[.464,.517],[.73,.419],[.84,.576]]
  for(const k of pair) {
    for(let j=1;j<rim.length;j++) {
      const [v,u]=rim[j-1],[h,d]=rim[j]
      const q=[point(k,v,u),point(k,v,u+.078),point(k,h,d+.078),point(k,h,d)]
      if(k<0)q.reverse()
      b.quad(...q,gilt)
    }
    diamond(b,x+.619*k,y+.867,.184,.071,.088,amber)
  }
  for(let j=-2;j<=2;j++)face(b,x+j*.119,y+.068,.163,.036,.637,amber)
  face(b,x,y+.64,.171,.871,.06,brass)
  face(b,x,y+.018,.182,.558,.083,gilt)
}

function aria(s,x) {
  const {b,tile,light}=s
  panel(b,x,0,.081,2.113,4.055,patina)
  tile('doors',1,x,.079,.092,1.697,2.637,.689)
  panel(b,x,.018,.213,2.115,.096,ivory)
  face(b,x,2.763,.091,1.887,1.233,ink)
  lyre(b,x,3.006)
  label(b,'ARIA',x,2.788,.111,1.246,.173,gilt)
  for(const k of pair) {
    const u=x+k*.964
    panel(b,u,.173,.13,.167,3.741,brass)
    face(b,u,.436,.135,.107,2.17,amber)
    panel(b,u,.235,.191,.233,.378,patina)
    for(let j=0;j<4;j++)face(b,x+k*(.483+.085*j),3.028,.123,.052,.124+j*.113,brass)
    ground(b,x+.928*k,.787,.108,1.35,brass,.016)
  }
  ground(b,x,.787,1.741,1.35,velvet,.015)
  light(x,2.424,1.047,5.375,0xff9e47,1.62)
}

// Five staff lines run round the recital hall. Opposite the loading
// dock, the ironwork is picked out with the notes of a short refrain.
function staff(s,x,w,notes) {
  const {b}=s
  face(b,x,.651,.024,w,2.189,patina)
  face(b,x,2.752,.03,w,.052,brass)
  face(b,x,.662,.031,w,.041,brass)
  for(let i=0;i<5;i++)face(b,x,1.241+i*.21,.047,w,.026,nickel)
  const pitch=w/(notes.length+1)
  for(const [i,n] of notes.entries()) {
    if(n<0)continue
    const u=x-w/2+(i+1)*pitch,v=1.245+n*.105
    const p=j=>[u+Math.cos(j*Math.PI/4)*.145,v+.099*Math.sin(j*Math.PI/4+.46),.057]
    for(let j=0;j<8;j++)b.tri([u,v,.057],p(j),p(j+1),i%4?gilt:ivory)
    face(b,u+.131,v+.039,.058,.029,.613,gilt)
  }
}

function ward(s) {
  const {b,tile}=s
  panel(b,0,2.703,.12,14.975,.38,blue)
  for(let i=0;i<5;i++) {
    const x=(i-2)*2.958
    if(i===2)tile('doors',6,x,.051,.071,1.421,2.623,.341)
    else {
      panel(b,x,.852,.075,2.658,1.785,ink)
      tile('sashes',i===3?1:3,x,.934,.081,2.524,1.587,.201)
      panel(b,x,.765,.165,2.778,.121,nickel)
      for(let j=-2;j<=2;j++)face(b,x+j*.463,.897,.097,.036,1.641,coal)
    }
  }
  panel(b,0,3.047,.174,15.214,.103,nickel)
  for(const k of pair)face(b,k*4.078,2.868,.131,6.473,.06,ice)
  label(b,'MAIL',0,2.782,.123,1.18,.213,gilt)
  repair(b,2.803,1.277,5.283,1.101,452)
  meter(b,-1.089)
}

// The cut in the paving still holds the parallel rails of the old
// mill trolley. Rust has spread into the broken concrete at the joints.
function rails(b,x,w) {
  ground(b,x,2.954,w,1.854,stone(0x685860),.01)
  const n=Math.floor(w/2.337)
  for(let j=1;j<n;j++)ground(b,x+w*(j/n-.5),2.954,.043,1.857,ink,.012)
  for(const k of pair) {
    const d=2.954+k*.642
    ground(b,x,d,w,.191,coal,.014)
    ground(b,x,d,w,.094,iron(0x9d7665),.017)
    ground(b,x,d+.029,w,.023,nickel,.018)
    for(let j=1;j<n;j++) {
      const u=x+w*(j/n-.5)
      for(const a of pair)ground(b,u,d+a*.121,.255,.093,iron(0x623f43),.015)
    }
  }
}

function sable(s) {
  const {b,w,tile,top}=s
  shutter(s,-2.94,5.097,2,blue)
  shutter(s,3.114,5.121,4,patina)
  const x=-2.939
  panel(b,x,3.572,.093,5.273,.721,blue)
  label(b,'SABLE',x,3.727,.106,3.362,.429,ivory)
  lightbox(s,x,3.415,3.178,ice,0x56dfde,6.644)
  meter(b,-6.373)
  leader(b,-5.815,top-.417,iron(0x754748))
  leader(b,5.824,top-.417,blue)
  tile('cards',2,.109,1.632,.073,.412,.739)
  for(const k of pair) {
    cellar(s,7.938*k,.64,2.232,k>0?1:3)
    panel(b,7.938*k,1.874,.132,2.454,.647,ink)
    for(let j=0;j<4;j++)face(b,7.938*k,1.946+j*.147,.138,2.321,.097,blue)
    drain(b,k*5.98,.755,1.673)
  }
  cable(b,5.161,4.711,8.623,.572)
  rails(b,-.172,w-.681)
}

export function recital(wall) {
  wall('Sable','+z',sable)
  wall('Sable annex','+z',s=>{
    const {b,tile}=s
    for(const x of [-4.291,0,4.291]) {
      if(x===0)shutter(s,0,3.483,6,velvet)
      else {
        cellar(s,x,.818,2.195,0)
        bills(s,x,1.926,3,x<0?818:922)
      }
    }
    meter(b,-2.477)
    tile('cards',2,2.417,1.41,.071,.43,.769)
    repair(b,-2.542,2.976,6.949,1.149,744)
  })
  wall('Ward','-z',ward)
  wall('Ward','+x',s=>{
    const {b,tile}=s
    for(let i=-2;i<=2;i++) {
      if(i===0)tile('doors',7,0,.054,.075,1.707,2.569,.171)
      else cellar(s,i*4.054,1.483,2.233,3)
    }
    leader(b,-6.001,4.309)
    meter(b,-5.415)
    drain(b,-6,.781,1.138)
  })
  wall('High note','-x',s=>{
    const {w}=s,pitch=(w-1.18)/9
    aria(s,-4*pitch)
    for(let i=-3;i<=4;i++) {
      const x=i*pitch
      if(i===-3||i===1)bills(s,x,1.031,3,i+247)
      else staff(s,x,pitch-.514,i%2?[4,3,7]:[1,0,3])
    }
  })
  wall('High note','-z',s=>{
    const {w}=s,pitch=(w-1.18)/9
    for(let j=-4;j<=4;j++) {
      const x=j*pitch
      if(j===1||j===3)bills(s,x,1.02,3,j+76)
      else staff(s,x,pitch-.502,j%2?[5,3,1,0]:[0,4,-1,7])
    }
    lightbox(s,pitch,2.433,1.501,amber,0xff8b53,4.389)
  })
  wall('High note','+x',s=>{
    // Only the northern end clears the adjoining party wall.
    const {b,light}=s
    staff(s,9.523,6.571,[2,5,7,4,-1,-1,-1,-1,4,1,3,7])
    b.rod([10,2.376,.072],[10,2.376,.117],1.306,ink,20)
    b.rod([10,2.376,.118],[10,2.376,.14],1.181,plum,20)
    lyre(b,10,2.106)
    label(b,'ARIA',10,1.647,.145,1.412,.274,gilt)
    light(10,2.353,1.05,5.619,0xff784e,1.521)
  })
  wall('Split peak','+z',s=>{
    const {b}=s
    for(let j=0;j<7;j++) {
      const x=(j-3)*3.123
      face(b,x,.497,.039,2.89,2.857,blue)
      face(b,x,.674,.049,2.712,2.57,ink)
      s.tile('sashes',3,x,.778,.057,2.535,2.356,j<2?.527:.188,j===2?0x9dcbc5:0xffffed)
      for(const k of pair)face(b,x+k*1.401,.616,.069,.052,2.609,nickel)
    }
    panel(b,0,3.384,.147,22.383,.211,blue)
    panel(b,0,.384,.152,22.384,.169,ink)
    lightbox(s,-5.991,3.404,2.737,ice,0x6fcdf1,4.08)
    drain(b,-4.982,.558,1.93)
    drain(b,6.662,.55,.976)
  })
  wall('Split peak','-x',s=>{
    const {b}=s
    panel(b,11.986,.148,.061,1.541,3.518,blue)
    for(let j=0;j<8;j++)face(b,11.986,.924+j*.219,.078,1.289,.127,ink)
    face(b,11.986,2.921,.084,1.17,.079,ice)
    panel(b,11.986,3.111,.138,1.632,.143,nickel)
  })
  wall('Mezzanine','-z',s=>{
    const {b,tile,top}=s
    tile('doors',4,0,.018,.102,1.646,2.619,.373)
    for(const k of pair)cellar(s,3.328*k,.991,2.327,k>0?1:3)
    leader(b,-1.572,top-.432)
    panel(b,0,2.707,.169,2.271,.157,oak)
    repair(b,1.187,4.437,5.565,2.723,167)
  })
}
