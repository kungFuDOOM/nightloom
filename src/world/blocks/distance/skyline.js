import { HOME,MILL,PIER,FLUTE,LEDGE,GLASS,PANEL,BALCONY,BRACE,LOUVRE } from './panes.js'
import { boroughColors } from './palette.js'
import { abutments } from './slipways.js'
import { neighborhood } from './neighborhoods.js'
import { corner,penthouse } from './corners.js'

const base=-19.76

// Deliberately low along the quays, three rising groups beyond the
// financial district and a distant pair either side of the waterfront.
// Position, influence in blocks, roof, profile, window field, paint.
const skyline=[
  [-15,3,3.2,109,'steam',MILL,0xbc6a49],
  [-19,6,3.6,259,'tower',PIER,0x9e6b5f],
  [-19,13,2.8,125,'cap',FLUTE,0x62928b],
  [-14,20,2.9,105,'steam',HOME,0xaa6454],
  [-14,18,2.9,298,'crown',PIER,0xc58675],
  [ -4,24,3.5,308,'dome',PIER,0xcfbb8f],
  [ -5,21,1.9,139,'tower',FLUTE,0xba8160],
  [  2,22,3.2,341,'spire',FLUTE,0xbb865f],
  [  4,21,1.8,153,'book',PANEL,0x4e9da9],
  [ 10,19,2.3,221,'arcade',LEDGE,0xab8781],
  [ 13,24,3.3,177,'cap',BRACE,0x527f85],
  [ 15,18,2.8,327,'wings',GLASS,0x537e93],
  [ 17,16,2.1,219,'book',PANEL,0x599292],
  [ 17,7,3.2,386,'lantern',FLUTE,0xd4a07b],
  [ 19,8,2.6,268,'tower',PIER,0x956c67],
  [ 16,5,1.9,178,'dome',FLUTE,0x947268],
  [ 19,5,4.1,158,'cap',LEDGE,0x809fab],
  [ 17,3,3.1,201,'book',GLASS,0x528b91],
  [-27,6,3.1,230,'cap',GLASS,0x466897],
  [-29,15,4.5,154,'book',LEDGE,0x766280],
  [-24,29,3.7,246,'spire',BRACE,0xb6a682],
  [-11,33,3.6,207,'cap',LEDGE,0x9e6371],
  [ -3,38,3.5,154,'tower',PIER,0x995288],
  [  9,36,4.5,263,'tower',FLUTE,0x896c84],
  [ 19,30,4.3,146,'cap',BRACE,0x565883],
  [ 27,21,3.5,314,'book',GLASS,0x798761],
  [ 26,10,3.4,149,'dome',FLUTE,0x64837f],
  [ 29,8,3.9,211,'spire',LEDGE,0x978170]
]

function beacon(site,spec,colors){
  const {block,drum,mast,brickStack,bulb,pick}=site
  const [,,,h,shape,kind,dye]=spec
  const {metal,coping}=colors
  block(0,0,base,21,56,52,pick(colors.walls),MILL)
  block(0,0,21,22,56.7,52.7,coping)
  if(shape==='crown'){
    // The corner columns grow into the four fins of an enamel crown.
    const nickel=0xb3d2ca, jade=0x397279, slate=0x364268
    block(0,0,22,76,55,50,dye,MILL)
    block(0,0,76,79,56,51,coping)
    block(0,0,79,h-109,48,45,dye,PIER)
    block(0,0,h-109,h-45,37,35,slate,FLUTE)
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        const x=s*17,z=t*15
        block(x,z,67,h-49,8,9,dye,kind)
        block(x,z,h-49,h-27,8,9,jade,0,4,5)
        block(x,z,h-27,h-24,4,5,nickel)
      }
      block(0,s*18,h-118,h-43,16,4,jade,GLASS)
      block(0,s*18,h-43,h-39,17,5,nickel)
      block(s*20,0,126,h-49,5,15,dye,FLUTE)
      block(s*20,0,h-49,h-37,5,15,jade,0,1,6)
    }
    drum(0,0,h-46,h-34,37,36,slate,GLASS,1,8)
    drum(0,0,h-34,h-30,40,39,nickel,0,1,8)
    drum(0,0,h-30,h-6,38,37,jade,0,.53,8)
    drum(0,0,h-6,h-3,21,20,nickel,0,1,8)
    drum(0,0,h-3,h+7,18,17,0x9a4c43,GLASS,1,8)
    drum(0,0,h+7,h+24,20,19,jade,0,.15,8)
    for(let i=0;i<8;i++){
      const a=i*Math.PI*.25
      bulb(9*Math.sin(a),9*Math.cos(a),h-2,2.2,7,0xffb664,1.94)
    }
    mast(0,0,h+24,25,true)
    return
  }
  if(shape==='arcade'){
    // A concert hall built over a retail arcade. The stair tower faces
    // the tracks. The terraced volume at the rear catches the sunset.
    const limestone=0xd7b78e, claret=0x772744
    block(0,0,22,59,54,52,dye,PIER)
    block(-16,0,59,h+6,12,41,claret,FLUTE)
    block(-16,0,h+6,h+10,13,42,limestone)
    for(let i=0;i<4;i++){
      const x=-6+i*8, y=h-i*17
      block(x,0,59,y-6,8,41-i*3,dye,kind)
      block(x,0,y-6,y,8,41-i*3,limestone,GLASS)
      block(x,0,y,y+2,8.6,42-i*3,claret)
      for(const d of [-1,1])bulb(x,d*(21-i*1.5),y-6,5,3.5,0xff965d,1.67)
    }
    mast(-16,-14,h+10,18,true)
    return
  }
  if(shape==='lantern'){
    // An old hotel added a revolving restaurant in the sixties. The
    // gilded ribs of its lift core continue up through the glass drum.
    const rib=0xebad74, enamel=0x336469, eave=0x253448, salon=0x934948
    block(0,0,22,86,55,49,dye,PIER)
    block(0,0,86,129,51,46,dye,PIER)
    block(0,0,129,h-64,39,41,0x8b615e,kind)
    block(0,0,h-64,h-19,33,35,dye,PIER)
    for(const i of [-1,1]){
      block(i*17,0,112,h-94,11,45,dye,PIER)
      block(i*17,0,h-94,h-78,11,45,enamel,0,6,21)
      for(const j of [-1,1]){
        block(i*15,j*17,98,h-61,6,8,rib,FLUTE)
        block(i*15,j*17,h-61,h-47,6,8,enamel,0,1,2)
      }
      block(i*18,0,116,h-20,4,11,rib,FLUTE)
      block(0,i*20,125,h-20,11,5,rib,FLUTE)
    }
    drum(0,0,h-20,h-14,42,42,eave,0,1.15)
    drum(0,0,h-14,h-2,46,46,salon,GLASS)
    drum(0,0,h-2,h,50,50,rib)
    drum(0,0,h,h+12,49,49,enamel,0,.47)
    drum(0,0,h+12,h+22,21,21,rib,FLUTE)
    drum(0,0,h+22,h+31,21,21,enamel,0,.26)
    for(let i=0;i<14;i++){
      const angle=i*2*Math.PI/14
      bulb(23.6*Math.cos(angle),23.6*Math.sin(angle),h-11,2.7,6.5,0xffab56,1.77)
    }
    mast(0,0,h+31,24,true)
    return
  }
  if(shape==='wings'){
    // Two offset glass wings, linked by a winter garden. Gaps between
    // the wings are open to the sky from both sides of the district.
    const stone=0x3c4164, skin=0x7ab4bf, deck=0x4f4262
    block(0,0,22,61,54,52,stone,PIER)
    block(0,0,61,68,51,49,deck,LOUVRE)
    for(const side of [-1,1]){
      const z=side*15, x=side*5, y=side<0?h:h-38
      block(x,z,68,y-17,39,17,dye,kind)
      block(x,z,y-17,y,39,17,skin,PANEL,32,16)
      block(x+side*15,z,63,y+6,5,20,stone,PIER)
      block(x+side*15,z,y+6,y+9,5,20,skin)
      for(const a of [-1,1])block(x+a*11,z,68,y-7,1.8,18,skin)
      mast(x+side*15,z,y+9,8,true)
    }
    for(const top of [133,h-58]){
      block(0,0,top-13,top-2,23,14,skin,GLASS)
      block(0,0,top-2,top,26,14,deck)
      for(let i=-8;i<=8;i+=4)bulb(-11.8,i*.71,top-9,1.3,3.5,0xffbd89,1.67)
    }
    return
  }
  if(shape==='book'){
    block(-8,0,22,h,23,35,dye,kind)
    block(11,3,22,h-24,15,34,pick(colors.office),PANEL)
    block(4,-1,22,h+8,3.5,37,metal,FLUTE)
    block(6,2,h-24,h-14,8,21,metal,LOUVRE)
    block(-8,0,h,h+1,24,36,coping)
    block(-9,0,h+1,h+6,16,25,metal,GLASS)
    mast(4,-8,h+8,11,true)
    return
  }
  if(shape==='steam'){
    block(0,0,22,h*.71,51,46,dye,MILL)
    block(4,7,h*.71,h-14,34,25,dye,PIER)
    block(4,7,h-14,h-13,35,26,metal)
    block(4,7,h-13,h-10,17,16,coping,LOUVRE)
    for(const x of [-14,-2,10]){
      brickStack(x,-13,h*.71,h*.29+6)
      bulb(x,-13,h+6.5,1.77,1.2,0xff4d3b,1.82)
    }
    return
  }
  if(shape==='spire'){
    block(0,0,22,h*.43,47,42,dye,PIER)
    for(const s of [-1,1]){
      block(s*17,0,22,h*.56,9,35,metal,FLUTE)
      block(s*17,0,h*.56,h*.66,9,35,coping,PIER,7,22)
    }
    block(0,0,h*.43,h-22,32,32,dye,kind)
    block(0,0,h-22,h,32,32,coping,FLUTE,24,24)
    block(0,0,h,h+15,23,23,colors.cap,LEDGE)
    block(0,0,h+15,h+43,21,21,colors.cap,FLUTE,5,5)
    for(const s of [-1,1]){
      block(0,s*16,h*.41,h-17,12,5,coping,FLUTE)
      block(0,s*16,h-17,h-9,12,5,metal,0,4,3)
      block(s*11,0,h,h+18,2,19,coping,PIER)
    }
    mast(0,0,h+43,21,true)
    return
  }
  block(0,0,22,.39*h,47,44,pick(colors.stone),PIER)
  block(0,0,.39*h,h-17,35,37,dye,kind)
  block(0,0,h-17,h-15,35.8,37.6,coping)
  block(0,0,h-15,h,29,30,dye,FLUTE)
  if(shape==='tower'){
    for(const sign of [-1,1]){
      block(sign*17,0,h*.38,h-8,4,11,coping,FLUTE)
      block(0,sign*18,h*.38,h-4,10,4,coping,FLUTE)
      block(0,sign*18,h-4,h+2,10,4,metal,0,4,2)
    }
    block(0,0,h,h+12,30,31,colors.cap,FLUTE,12,13)
    block(0,0,h+12,h+18,12,13,coping,GLASS)
    mast(0,0,h+18,23,true)
  }else if(shape==='dome'){
    drum(0,0,h,h+10,27,27,coping,PIER)
    drum(0,0,h+10,h+18,28,28,colors.cap,0,.76)
    drum(0,0,h+18,h+25,21.3,21.3,colors.cap,0,.4)
    drum(0,0,h+25,h+31,8.5,8.5,coping,PIER)
    mast(0,0,h+31,11,true)
  }else{
    block(0,0,h,h+3,30,31,metal,LOUVRE)
    block(0,0,h+3,h+9,23,25,coping,GLASS)
    block(0,0,h+9,h+12,24,26,colors.cap,0,16,12)
    mast(3,-3,h+12,14,true)
  }
}

// Shape the mechanical floor into broad shadow planes. Lift shafts
// project beyond the end walls, while older masonry gets a copper
// cap or a pair of fins.
function roofline(site,colors,x,z,w,d,h,face,dx,dz,rise,tone){
  const {block,needle,seed}=site
  const {metal,cap,coping}=colors
  const side=dx<x?-1:1, end=dz<z?-1:1
  const top=h+rise
  if(face===MILL || face===HOME){
    block(x,z,h,top,w*.68,d*.5,tone,MILL,w*.61,d*.23)
    if(face===MILL || seed>.56){
      const height=rise*1.56+5
      for(const sign of [-1,1]){
        const u=x+sign*w*.17, v=z+end*d*.36
        needle(u,v,h,h+height,4.1,0x804758,2.7)
        needle(u,v,h+height,h+height+1.45,3.6,metal)
      }
    }
  }else if(face===FLUTE || face===PIER){
    if(seed<.46){
      block(x,z,h,top,w*.82,d*.8,cap,0,w*.54,d*.47)
      if(h>104)block(x,z,top,top+6.5,w*.53,d*.46,tone,PIER)
      if(h>122)needle(x,z,top+6.5,top+23,2.5,metal,.9)
    }else{
      block(x,z,h,top+3,w*.62,d*.67,tone,FLUTE)
      if(h>79){
        for(const s of [-1,1])block(x+s*w*.22,z,h-22,top+6,3.8,d+2.4,coping,PIER,2.3,d*.98)
      }
    }
  }else if(seed<.35){
    block(x+side*w*.12,z,h,top+4,w*.63,d*.84,tone,GLASS,w*.57,d*.35)
    if(h>95){
      const u=x-side*w*.26
      block(u,z,h-36,top+9,w*.11,d+2,metal,FLUTE)
      if(h>108)needle(u,z,top+9,top+26,2.2,metal,.8)
    }
  }else if(seed<.71){
    const u=x+side*w*.24
    block(u,z,h-38,top+3,w*.22,d+3,metal,PIER)
    if(h>116)block(u,z,top+3,top+5,w*.24,d+3.5,coping)
  }else{
    block(x,z+end*d*.2,h,top+2,w*.8,d*.46,tone,BALCONY)
    if(h>81)block(x,z+end*d*.2,top+2,top+4,w*.88,d*.49,metal)
  }
}

// Each next band loses a little relief. At a kilometre only two or
// three large interlocking shapes and a patch of window light need read.
export function skylineBlock(site,k,n){
  if(abutments(site,k,n))return
  const colors=boroughColors(k,n)
  const {pick,step,roll,block,edge,mast,needle,bulb,seed}=site
  if(edge<322 && seed>.29){
    const x=seed>.69?30.7:-30.7, z=-29.75
    needle(x,z,-19.25,-12.46,.24,0x414261,.19)
    needle(x,z,-13.77,-12.21,.78,0x51384e)
    bulb(x,z,-13.21,.57,.61,seed>.56?0xff4e39:0x4ce1ce,1.94)
    needle(-x,29.4,-19.25,-11.78,.26,0x464a64,.18)
    bulb(-x,29.4,-11.88,1.92,.38,0xffc085,1.49)
  }
  let rise=0
  for(const peak of skyline){
    const [x,z,r,h]=peak
    const square=(k-x)**2+(n-z)**2
    if(!square)return beacon(site,peak,colors)
    if(square<r*r*4)rise=Math.max(rise,(h-24)*Math.exp(-square/(r*r)))
  }
  const shoreline=n===-1?.29:n===0?.61:1
  const high=rise>38
  const street=step(.48,.85)+.23*Math.sin(k*.51+n*.72)+.16*Math.cos(k*.34-n*.49)
  const h=(high ? step(.42,.86)*(48+rise) : step(14,edge>810?108:74)*street+rise)*shoreline
  if(h>120 && corner(site,k,n,h,colors))return
  if(edge<411 || edge<734 && seed<.46){
    return neighborhood(site,k,n,colors,h,high)
  }
  const w=high?step(30,44):step(41,56)
  const d=high?step(27,43):step(29,51)
  const face=high?pick([LEDGE,FLUTE,GLASS,PIER,BALCONY,PANEL]):pick(colors.panes)
  const dye=pick(high?colors.office:colors.walls)
  const portion=roll()
  const cap=h*.73
  const setback=portion<.28 && h>52
  const terrace=edge<=523 && n>0 && h>53 && !setback
  const attic=terrace && (face===PIER || face===FLUTE)
  if(setback){
    block(0,0,base,cap,w+6,d+4,dye,face)
    block(2,2,cap,h,w*.76,d*.88,pick(colors.stone),face)
  }else{
    const x=-3
    block(x,0,base,h,w,d,dye,face)
    if(portion<.62 && w<49)block(18,7,base,h*.56,17,32,pick(colors.walls),HOME)
    if(edge>523 && h>132)return penthouse(site,x,h,w,d,face,dye,colors)
  }
  if(high || roll()<.57){
    const dx=step(-.23,.17)*w,dz=step(-.18,.18)*d
    // Sample the whole roof before choosing a profile. The podium uses the same stream.
    const lift=step(2.4,10.2), width=w*step(.21,.49), depth=d*step(.24,.55)
    const tone=pick(colors.stone)
    if(edge>523 && n>0 && (h>64 || face===MILL && h>39)){
      if(setback)return roofline(site,colors,2,2,w*.76,d*.88,h,face,dx,dz,lift,tone)
      return roofline(site,colors,-3,0,w,d,h,face,dx,dz,lift,tone)
    }
    if(!attic)block(dx,dz,h,h+lift,width,depth,tone,LOUVRE)
  }else if(edge>523 && n>0 && h>73 && !setback){
    block(-3,0,h,h+5+seed*7,w*.74,d*.62,colors.metal,LOUVRE,w*.64,d*.31)
  }
  if(edge>523)return
  if(attic){
    const u=-3+w*.14
    block(-3,0,h,h+6,w*.76,d*.77,colors.metal,GLASS)
    block(-3,0,h+6,h+15,w*.78,d*.79,colors.cap,0,w*.51,d*.23)
    block(u,0,h-37,h+7,w*.14,d+2,colors.metal,PIER)
    if(h>95)block(u,0,h+7,h+18,w*.14,d+2,colors.coping,0,w*.11,d*.27)
  }else if(terrace){
    const u=-3-w*.31
    block(u,0,h-34,h+5,w*.12,d+2,colors.metal,PIER)
    if(h>78)block(u,0,h+5,h+11,w*.12,d+2,colors.cap,0,w*.09,d*.7)
  }
  if(h>35 && portion>.5)block(-3,0,h,h+.89,w+1,d+1,colors.coping)
  if(w<42 || portion>.71){
    const v=.22*h
    block(0,0,base,v,55,52,pick(colors.walls),pick([MILL,HOME,PIER]))
    block(0,0,v,v+.87,56,53,colors.metal)
  }
  if(portion<.23)mast(7,-5,h,step(6,14),h>82)
  else if(portion>.61)block(-10,-6,h,h+step(2.6,6),5,5,colors.metal)
}
