import { rng } from '../../batch.js'
import { palette, addition } from './palette.js'
import { HOME,MILL,PIER,FLUTE,LEDGE,GLASS,PANEL,BALCONY,BRACE,LOUVRE,SHOP } from './panes.js'

const zinc=0x656883, trim=0xb89092, iron=0x41415c
const road=-19.76

// Heights are the elevations of the main cornices. Leave the profile low
// across the mouth of the viaduct and south of the clock.
const features={
  '4,13':[262,FLUTE,0xc29176,'needle'],
  '5,11':[221,GLASS,0x467f92,'book'],
  '3,15':[239,PANEL,0x548a9e,'relay'],
  '3,10':[144,LEDGE,0xc88779,'step'],
  '0,12':[167,BRACE,0x925575,'roof'],
  '6,10':[176,PANEL,0x425187,'step'],
  '10,10':[215,FLUTE,0x6fa4a4,'book'],
  '11,3':[246,LEDGE,0xbc8369,'relay'],
  '11,6':[198,GLASS,0x427c89,'step'],
  '13,1':[137,PANEL,0x587a91,'roof'],
  '9,4':[183,BRACE,0x6ba09f,'book'],
  '-11,4':[215,LEDGE,0x8a536b,'relay'],
  '-10,2':[153,PIER,0xcb8762,'step'],
  '-8,1':[110,GLASS,0x615373,'book'],
  '-8,5':[135,BALCONY,0xc68e7e,'step'],
  '-6,10':[134,PIER,0x79556b,'roof'],
  '-3,12':[171,FLUTE,0xa6958a,'step'],
  '-5,14':[217,GLASS,0x418089,'relay']
}

function tower(site,spec,top,tone){
  const {office,stone}=tone
  const {block,mast,needle,bulb,pick,step,roll,range}=site
  const [y,face,dye,shape]=spec || [
    top,pick(tone.panes),pick(office),
    pick(['step','slab','slab','slab','roof','pair','pair','pair'])
  ]
  const w=step(28,47), d=step(25,42), lower=Math.min(y*.23,step(4,23))
  block(0,0,road,lower,54,52,pick(stone),PIER)
  block(0,0,lower,lower+1.1,55,53,zinc)
  const z=shape==='pair'?-8:0
  if(shape==='pair'){
    block(7,17,lower,y*.62,33,16,dye,face)
    block(7,17,y*.62,y*.62+1.1,34,17,iron)
  }
  if(shape==='needle'){
    block(0,0,lower,53,46,45,0x966174,PIER)
    block(0,0,53,79,41,41,dye,PIER)
    block(0,0,79,y-10,33,36,dye,face)
    block(0,0,y-10,y,29,30,dye,FLUTE)
    block(0,0,y,y+4,29.5,31,trim,LOUVRE)
    block(0,0,y+4,y+24,28,29,0xa26872,FLUTE,8,9)
    block(0,0,y+24,y+32,8,9,0xc38e72,GLASS)
    for(const dir of [-1,1]){
      block(0,18.9*dir,76,y-6,12,2.2,0xdeb490,FLUTE)
      block(17.4*dir,0,76,y-6,2.5,11,0xa28a93,FLUTE)
      block(0,18.9*dir,y-6,y+1,11.8,2.2,0x875871,0,4,1.6)
      for(const x of [-5,5])needle(x,18.9*dir,y-8,y+3,1.16,0xd5a37e,.57)
    }
    mast(0,0,y+32,20,true)
    return
  }
  if(shape==='book'){
    block(0,0,lower,y-16,39,30,dye,face)
    block(-6,0,y-16,y,27,30,dye,face)
    block(-6,0,y,y+2,28,31,zinc)
    block(9,0,y-16,y+7,4,31,0xc19996,FLUTE)
    block(9,0,y+7,y+9,4,31,0xab7484,LOUVRE)
    block(-12,3,y+2,y+6,11,17,iron,LOUVRE)
    mast(7,-8,y+9,9,true)
    return
  }
  if(shape==='step'){
    block(0,0,lower,y*.62,49,41,dye,face)
    block(0,0,y*.62,y*.84,42,36,dye,face)
    block(0,0,y*.84,y,29,29,dye,face)
    block(0,0,y,y+1.2,30.5,30.5,trim)
    block(0,0,y+1.2,y+6,17,14,zinc,LOUVRE)
  }else{
    block(0,z,lower,y,w,d,dye,face)
    block(0,z,y,y+1.5,w+.8,d+.8,pick([trim,zinc,iron]))
    if(shape==='relay'){
      block(0,z,y+1.5,y+7,w*.71,d*.62,zinc,LOUVRE)
      block(2,z,y+7,y+14,10,11,dye,FLUTE)
      mast(2,z,y+14,step(19,35),true)
    }else if(shape==='roof'){
      block(0,z,y+1.5,y+6,w*.9,d*.88,dye,LOUVRE)
      block(0,z,y+6,y+12,w*.92,d*.9,pick([iron,zinc,dye]),0,w*.43,d*.16)
    }else block(-w*.09,z+3,y+1.5,y+step(4,9),w*.57,d*.44,pick([iron,zinc,dye]),LOUVRE)
  }
  for(let i=0;i<(spec?5:3);i++){
    const x=step(-.41,.41)*Math.min(w,29)
    const q=step(-.42,-.25)*Math.min(d,29)+z
    const h=step(2,6)
    block(x,q,y+1,y+h,step(2,5),step(2,4),pick([iron,zinc,dye]))
  }
  if(roll()<.29 || spec)mast(-9,z-8,y+1,step(5,13),!!spec)
  if(spec && range<1000)bulb(8,z-d*.5,y+1.6,1.2,1.1,0xff343a,1.8)
}

function apartment(site,maxHeight,tone){
  const {walls:brick,stone}=tone
  const {block,pick,step,roll,range,mast,cistern}=site
  const dye=pick(brick), face=pick(tone.panes)
  const roof=step(.44,1)*maxHeight, h=step(roof*.25,roof*.87)
  const east=roll()<.5?-1:1
  const a=step(38,56), b=step(22,29), v=step(32,47)
  block(0,-12*east,road,roof,a,b,dye,face)
  block(-4*east,15*east,road,h,v,21,pick(brick),pick([MILL,HOME,BALCONY]))
  const q=(a-14)*(.34*east)
  block(q,-13*east,roof,roof+3.8,10,9,pick(stone),LOUVRE)
  if(range<790){
    block(-q,-13*east,roof,roof+1.9,7,4,zinc)
    block(-10*east,16*east,h,h+2.8,8,5,pick(brick))
    if(roll()<.34)cistern(0,-7*east,roof)
    if(face===PIER)block(0,-12*east,roof,roof+.74,a+1,b+1,trim)
  }
  if(roll()<.28)mast(q-2,-15*east,roof+3.8,step(4,12))
}

function row(site,k,n,inner,front,tone){
  const {walls:brick,stone}=tone
  const {block,range,roll,pick,step,brickStack,cistern,mast}=site
  const x=12+k*82, z=n===-1?-82.5:-2+74*n
  const quay=n===-1
  const lots=rng((k+43)*26281+1351*(n+2))
  const west=16+15*lots(), north=16+13*lots()
  const tall=lots()<.5?1:-1
  const type=(3*k+n+42)%5
  const height=(quay?19:n<4?52:74)+lots()*(quay?17:57)
  const forms=k<0&&n<4 ? [0,0,2,4,0] : n<4 || k< -1 ? [1,4,2,1,4] :
    k>1 ? [3,4,3,1,3] : [2,1,4,2,0]
  if(inner)front.sidewalk(x,z,quay)
  for(const dx of [-1,1])for(const dz of [-1,1]){
    const w=dx<0?west:56-west-1.1-lots()*5
    const d=dz<0?north:54-north-2-lots()*6
    const a=dx*(28-w*.5), c=dz*(27-d*.5)
    const dye=pick(brick), face=pick(quay?[MILL,MILL,PIER]:[HOME,HOME,MILL,PIER,MILL])
    const y=step(quay?-6:1,quay?8:17)
    // Columns, ironwork and bridge approaches. Let daylight underneath.
    const bridge=c+z-d*.5<337 && Math.abs(x+a+z+c+252)<34+(w+d)*.5
    if(bridge)continue
    const mask=inner?front.dress(a+x,c+z,w,d,y,dye,face):0
    block(a,c,road,-14.85,w,d,dye,SHOP,w,d,mask)
    block(a,c,-14.85,y,w,d,dye,face,w,d,mask)
    block(a,c,y,y+.54,w+.58,d+.58,pick(stone))
    const rear=n===8?dz:dx*Math.sign(k)
    const along=n===8?dx:dz
    if(rear>0 && along===tall || lots()<(quay?.19:.39)){
      const main=rear>0 && along===tall
      const top=Math.max(y+19,height*(main?1:step(.32,.73)))
      const shape=forms[main?type:Math.floor(lots()*5)]
      addition(site,tone,a,c,w-1.9,d-1.9,y+.54,top,shape)
      continue
    }
    const ax=w*.234*(lots()<.5?1:-1), az=d*.25*(lots()<.5?1:-1)
    const b=y+.54
    const hh=step(3,5), width=4+lots()*3, depth=4+lots()*2.8
    block(a+ax,c+az,b,y+hh,width,depth,dye,lots()>.5?LOUVRE:MILL)
    if(range<390 || inner){
      block(a+ax,c+az,y+hh,y+hh+.31,width+.55,depth+.55,iron)
      if(lots()>.56){
        block(a-ax,c-az,b,b+.76,3.4,5,zinc,LOUVRE)
        block(a-ax,c-az,b+.76,b+1.65,3.4,5,0x67799d,GLASS,1,4.8)
      }else{
        const count=1+Math.floor(lots()*3)
        for(let i=0;i<count;i++)block(a-ax+.3,c-az+2.2*(i-(count-1)*.5),
          b,b+1.7,3.76,1.88,zinc,LOUVRE)
      }
      const w0=2+lots(), h=b+1.21+lots()*2
      block(a+ax,c-az,b,h,w0,2,dye)
      block(a+ax,c-az,h,h+.34,w0+.41,2.44,iron)
    }
    const fixture=roll()
    if(fixture<.22)cistern(a-ax,c+az,b)
    else if(fixture<.32)brickStack(a-ax,c+az,b,step(5,11))
    else if(fixture<.55)mast(a+ax,c+az,y+hh,step(4,8))
  }
}

// An old machine works beside the approach. The staggered brick wings
// mask the last part of the ramp as it drops to grade between the blocks.
function works({block,cistern,brickStack}){
  block(11,0,road,7,33,50,0x845363,MILL)
  block(11,0,7,7.7,34,51,0x77495d)
  block(11,0,7.7,25,31,46,0x985455,MILL)
  block(11,0,25,26,32,47,trim)
  block(8,4,26,35,23,28,0xaf7970,PIER)
  block(8,4,35,36,24,29,zinc)
  block(5,7,36,39,10,9,0x885165,LOUVRE)
  cistern(12,-4,36)
  for(const x of [5,12])brickStack(x,-17,26,17)
}

function massing(k,n,edge){
  const theta=Math.atan2(k*82,n*74-198)
  const hill=(a,b)=>Math.exp(-((theta-a)**2)/(b*b))
  const ridge=119+121*hill(.43,.34)+62*hill(-.37,.16)+83*hill(1.49,.39)
    +93*hill(-1.43,.29)-31*hill(-.88,.27)
  const rise=Math.min(1,edge/445)
  const coast=n===-1?.38:n===0?.61:1
  return (86+(ridge-47)*rise)*(1-.41*Math.min(1,Math.max(0,(edge-784)/530)))*coast
}

export function district(site,k,n,front){
  const spec=features[[k,n]], tone=palette(k,n)
  const {edge,roll}=site
  const inner=n<=8 && Math.abs(k)<=5
  if(!front){
    const h=k===1 && n===4?276:n>=4?177+67*roll():92+61*roll()
    if(n>=4 || n>0 && k>0)return tower(site,null,h,tone)
    return row(site,k,n,false,null,tone)
  }
  if(k===-6 && n===4)return works(site)
  if(k===-7 && n===4)return
  if(k===-7 && n===5){
    site.block(0,10,road,28,54,32,0x8f595b,MILL)
    site.block(0,10,28,29.3,55,33,0x634458)
    site.block(-7,10,29.3,43,35,27,0x85576a,PIER)
    site.block(-7,10,43,44,36,28,0xb98d89)
    site.block(1,12,44,48,14,10,0x754b58,LOUVRE)
    site.cistern(-17,7,44)
    return
  }
  if(spec)return tower(site,spec,0,tone)
  const ramp=n<6 && Math.abs(12+82*k+74*n-2+252)<103
  if(inner || ramp || (n===-1 && Math.abs(k)<8))return row(site,k,n,inner,front,tone)
  const height=massing(k,n,edge)
  if(height>61 && roll()<(edge>755?.57:.43)){
    tower(site,null,height*(.44+.49*roll()),tone)
  }else apartment(site,Math.min(93,height),tone)
}
