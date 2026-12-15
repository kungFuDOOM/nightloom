import {ink,iron,steel,zinc,brass,flash,turn,lid,wash} from './metal.js'
import {stroke,numeral} from './chalk.js'
import {washing} from './laundry.js'

const ochre={kind:'paint',color:0xe6a45c}
const chalk={kind:'paint',color:0xd7bea1}
const paint={kind:'paint',color:0x517476}
const wet={kind:'glass',color:0x526384,ao:.74}
const pitch={kind:'tar',color:0x453c4c}
const copper={kind:'zinc',color:0x648682}

// A gradient through the slats makes the flakes of sunset in the water
// read against the dark floor even when the surrounding eaves are in shade.
function sump(b,i,x,z,yaw=0) {
  b.push(x,0,z,yaw)
  if(i===2){
    b.quad([-2.37,.008,.09],[-.89,.008,.62],[1.92,.008,.39],[.47,.008,-.72],pitch)
    b.quad([-2.09,.012,.13],[-.74,.012,.48],[1.55,.012,.36],[.47,.012,-.62],wet)
    wash(b,.59,1.23)
    b.tri([.16,.015,.021],[1.82,.015,.24],[3.26,.015,.11],wet)
    lid(b,0,.019,0,.95,.76,steel)
    lid(b,0,.023,0,.81,.62,ink)
  }else if(i===3){
    for(let j=-3;j<=3;j++){
      lid(b,.103*j,.026,0,.036,.62,j===1?copper:iron)
      wash(b,.63,1.66)
    }
    lid(b,-.2,.028,-.34,.46,.025,flash)
    stroke(b,.015,.032,steel,[[-1.68,.17],[-.83,.37],[-.48,.29]])
    lid(b,1.07,.018,.18,.37,.021,copper)
    for(let j=0;j<5;j++){
      const u=.63+j*.113,v=-.09+.13*Math.cos(7.7*j)
      b.tri([u,.022,v],[u+.067,.022,v+.09],[u+.11,.022,v-.024],j%2?brass:iron)
    }
  }
  b.pop()
}

// Flat steel doors let a crew lift stores through the roof. Worn paint
// stops at the gasket. The hatch pulls sit in recesses between two ribs.
function hatch(b,i,x,z,yaw,number) {
  b.push(x,0,z,yaw)
  if(i===1){
    lid(b,0,.009,0,3.51,2.78,pitch)
    lid(b,0,.014,0,3.18,2.52,iron)
    for(const side of [-1,1]){
      lid(b,.77*side,.02,0,1.49,2.27,paint)
      wash(b,.71,1.12)
    }
  }else if(i===2){
    for(const side of [-1,1]){
      for(const a of [-.73,.73]){
        lid(b,side*1.51,.022,a,.22,.27,steel)
        lid(b,side*.21,.023,a,.18,.32,ink)
      }
      lid(b,side*1.44,.024,0,.038,2.24,copper)
      lid(b,side*1.99,.008,0,.124,3.14,ochre)
      lid(b,side*1.52,.012,side*1.52,.82,.13,ochre)
    }
    numeral(b,.82,.023,.23,number,.61,chalk)
  }else if(i===3){
    for(const side of [-1,1]){
      for(const a of [-.73,.73]){
        lid(b,side*1.49,.028,a,.109,.3,zinc)
        lid(b,side*.213,.029,a,.043,.25,brass)
      }
      lid(b,-.78,.025,.71*side,.91,.049,steel)
      lid(b,-.78,.024,.71*side+.046,.91,.043,iron)
      lid(b,side*1.99,.014,.36*side,.14,.19,pitch)
    }
    lid(b,.92,.025,-.59,.56,.061,chalk)
  }
  b.pop()
}

// Flush glass blocks along the setback. A few have been bricked up, and
// the last row looks down into the room where the night shift has begun.
function transom(b,i,x,z,n,warm) {
  b.push(x,0,z)
  if(i===1) {
    lid(b,0,.011,0,n+.37,2.86,pitch)
    lid(b,0,.016,0,n+.16,2.58,iron)
    for(let j=0;j<n;j++){
      const lit=warm.includes(j)
      const glass=lit?{kind:'glass',color:0xf0ad6a,glow:-.94}:j%5===2?copper:{kind:'glass',color:0x678498}
      lid(b,j+.5-n*.5,.023,0,.91,2.38,glass)
      wash(b,.45,1.04)
    }
  }else if(i===2){
    for(const s of [-1,1]){
      lid(b,0,.028,s*1.23,n+.18,.07,s<0?zinc:steel)
      lid(b,0,.034,s*.395,n,.06,iron)
    }
    for(let j=0;j<n;j++){
      const u=j-n*.5
      if(j%4===2)lid(b,u+.5,.03,0,.82,2.34,steel)
      else if(j%3!==1){
        const a=j%3?.53:.08
        b.quad([u+.12,.026,a],[u+.32,.026,a],[u+.83,.026,-1.16],[u+.69,.026,-1.16],
          {kind:'glass',color:warm.includes(j)?0xeeb68f:0x8392a0})
        wash(b,.59,1.07)
      }
    }
  }else if(i===3){
    for(let j=0;j<n;j++){
      const u=j-n*.5
      lid(b,u+.022,.034,.27,.017,1.41,copper)
      for(const s of [-1,1])lid(b,u+.5,.036,s*1.26,.072,.064,iron)
    }
  }
  b.pop()
}

function icehouse(b,i) {
  hatch(b,i,-210.7,-103.5,Math.PI*.5,2)
  sump(b,i,-222.8,-107.71)
  if(i===2){
    // Rubber pads follow the door on the far side of the stair house.
    for(let j=0;j<7;j++){
      lid(b,-211.2,.009,-94.032-j,.98,.953,j===2?iron:pitch)
      wash(b,.76,1.12)
    }
    stroke(b,.013,.12,ochre,[[-215.5,-94.13],[-215.5,-93.65],[-213.22,-93.65]])
    stroke(b,.013,.12,ochre,[[-208.69,-93.65],[-209.57,-93.65],[-209.57,-98.86]])
    lid(b,-213.63,.01,-97.73,.47,6.28,ink)
  }else if(i===3){
    for(let j=0;j<16;j++)lid(b,-213.63,.014,-94.85-j*.383,.39,.198,steel)
    for(let j=0;j<4;j++)lid(b,-211.56,.014,-94.032-j*2,.078,.48,brass)
  }
}

function boiler(b,i) {
  hatch(b,i,-232.82,-94.1,Math.PI,3)
  sump(b,i,-241.27,-86.22)
  if(i===1){
    stroke(b,.009,1.14,pitch,[[-254.57,-99],[-254.57,-93.51],[-238.5,-93.51]])
    stroke(b,.015,.58,iron,[[-254.57,-99],[-254.57,-93.51],[-238.5,-93.51]])
  }else if(i===2) {
    for(const s of [-1,1]){
      stroke(b,.019,.075,steel,[[-254.57+s*.31,-99],[-254.57+s*.31,-93.51-s*.31],[-238.5,-93.51-s*.31]])
      lid(b,-238.2+s*1.75,.021,-93.51,.11,6.01,ochre)
    }
    for(let j=0;j<9;j++)lid(b,-253.7+j*1.68,.022,-93.51,.091,.86,iron)
  }
}

function windowBay(b,i) {
  transom(b,i,-319.52,21.2,8,[0,3,4,5,6])
  transom(b,i,-332.02,21.2,12,[3,6,7,11])
  sump(b,i,-318.79,23.68)
  if(i===2){
    lid(b,-327.62,.009,14.61,24.39,.74,pitch)
    for(let j=0;j<4;j++)lid(b,-315.76-j*5.92,.014,14.76,.61,1.17,iron)
  }
}

function filtration(b,i) {
  transom(b,i,-327.91,-105.56,11,[0,1,9])
  sump(b,i,-336.23,-94.12)
}

function loading(b,i) {
  hatch(b,i,-319.1,-.56,0,6)
  sump(b,i,-323.82,11.98)
  transom(b,i,-332.55,-15.65,9,[0,3,5,8])
}

function laundryFlats(b,i) {
  if(i>1)washing(b,i===3)
  sump(b,i,-305.2,-10.34,turn*.25)
}

function steam(b,i) {
  hatch(b,i,-341.68,-61.4,turn*.25,1)
  sump(b,i,-337.49,-78.62)
  if(i===2){
    lid(b,-334.85,.008,-60.32,5.91,1.14,pitch)
    lid(b,-335.4,.011,-60.32,4.96,.072,copper)
    for(let j=0;j<6;j++)lid(b,-334.54,.012,-67.43+j*.884,.92,.85,pitch)
  }
}

// The setbacks and the main roof have separate surfaces. Only the latter
// is available for the large pieces that need a physical footprint.
const uses=new Map([
  ['-216,-97',icehouse],['-246,-97',boiler],['-298,-16',laundryFlats],
  ['-328.5,-2',windowBay],['-328,-5',loading],['-329.5,-98',filtration],
  ['-335.5,-68',steam]
])

export function wharf(r) {
  return r.district==='docks'?uses.get(r.x+','+r.z):undefined
}
