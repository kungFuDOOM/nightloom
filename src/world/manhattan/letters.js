// Bent tubing and stencil silhouettes, drawn as strokes so even a small
// sign still reads as a brief stroke of coloured light across the windows.
import { GLOW,PAINT } from './glass.js'
import { swatch } from './masonry.js'

const ice=swatch(0x57dfdc,GLOW,0,0,.41,1.03)
const peach=swatch(0xf4a58b,GLOW,0,0,.55,1.03)
const rose=swatch(0xff3e7d,GLOW,0,0,.3,1.09)
const cream=swatch(0xffdea5,GLOW,0,0,.4,1.2)
const steel=swatch(0x302846)
const thistle=swatch(0x96537d,PAINT,.07,.19)
const plum=swatch(0x732e55,PAINT,.11,.26)
const green=swatch(0x1e4265,PAINT,.09,.3)

const glyphs={
  A:['00 28 38 50','13 43'],
  D:['00 08 38 56 52 30 00'],
  E:['58 08 00 50','04 34'],
  H:['00 08','50 58','04 54'],
  I:['08 48','28 20','00 40'],
  K:['00 08','58 03','24 50'],
  L:['08 00 50'],
  N:['00 08 50 58'],
  O:['01 07 18 48 57 51 40 10 01'],
  P:['00 08 48 57 55 44 04'],
  R:['00 08 48 57 55 44 04','24 50'],
  S:['57 48 18 07 06 15 43 52 51 40 10 01'],
  T:['08 58','28 20'],
  U:['08 01 10 40 51 58'],
  '8':['04 15 45 54 51 40 10 01 04','15 06 07 18 48 57 56 45'],
}
function type(a,letters,x,y,z,h,w,ink,vertical=false){
  const pitch=w/letters.length
  for(let i=0;i<letters.length;i++){
    const parts=glyphs[letters[i]]
    if(!parts)continue
    const u=vertical?x-h*.305:x-w*.5+i*pitch
    const v=vertical?y-(h*1.31)*i:y
    const coord=key=>[u+key[0]*(vertical?h/8:pitch/7),v+key[1]*h/8,z]
    for(const ribbon of parts){
      const points=ribbon.split(' ').map(coord)
      for(let j=1;j<points.length;j++)a.stroke(points[j-1],points[j],h*.159,ink)
    }
  }
}

function marquee(a,w,d,y,word,mark,raised=true){
  const rise=Math.min(6,w*.94/word.length)
  const z=d*.5+(raised?-1:2.2),h=rise+2.4
  if(raised){
    for(let j=-2;j<=2;j++){
      const x=j*w*.19
      a.stroke([x,y,z],[x,y+h+3,z],.61,steel)
      a.stroke([x,y,z-6],[x,y+h+1,z],.6,steel)
    }
    y+=2.4
  }
  a.panel(0,y,z,.87*w,h,mark===ice?green:plum)
  a.panel(0,y-.48,z+1,w,.65,steel)
  a.panel(0,y+h,z+1,w,.66,thistle)
  type(a,word,0,y+1.24,z+1.75,rise,.81*w,mark)
}

function hotel(a,w,d,h){
  const x=w*.39,z=d*.5+3
  const size=7
  a.mass(9,2,h-51,h-2.5,plum,x,z)
  a.panel(x-3.83,h-51,z+1.4,.92,48.7,rose)
  type(a,'HOTEL',x+.33,h-11,z+2.8,size,9,peach,true)
  a.stroke([x-5.6,h-3,z],[x+4.5,h-2.6,z],1.16,rose)
  a.stroke([x-3,h-54,z],[x+4,h-54.5,z],1.4,rose)
}

// A tired rooftop radio advert with two metal arcs still burning.
function radio(a,w,d,h){
  const z=d*.41
  for(const sign of [1,-1]){
    a.stroke([sign*9,h,z],[sign*5,h+15,z],.6,steel)
    for(let j=0;j<2;j++){
      let p
      const radius=5+j*4
      for(let i=-4;i<=4;i++){
        const angle=i*.23
        const u=sign*radius*Math.cos(angle),v=radius*Math.sin(angle)+h+15
        const pt=[u,v,z]
        if(p)a.stroke(p,pt,1,j?ice:rose)
        p=pt
      }
    }
  }
  a.stroke([0,h,z],[0,h+15,z],1.8,steel)
  a.stroke([0,h+14,z],[0,h+16,z],2.95,cream)
  marquee(a,w*.69,d,h,'RADIO',ice)
}

function suns(a,w,d,h){
  const z=d*.5+.9
  const half=w*.34
  a.panel(0,h,z,w*.82,half*1.52,green)
  a.panel(0,h+half*.24,z+1.4,w*.77,half*1.19,plum)
  for(let i=0;i<7;i++){
    const v=h+half*(.57+i*.115)
    const width=Math.sqrt(1-(i/7)**2)*half*.68
    a.stroke([-width,v,z+2.6],[width,v+.06,z+2.6],half*.091,i<4?rose:peach)
  }
  for(let i=-2;i<=2;i++){
    const tilt=i*1.56
    a.stroke([tilt-half*.4,h+1-i,z+2.6],[tilt+half*.31,h+1.21-i,z+2.6],.63,i%2?cream:ice)
  }
  for(const side of [1,-1]){
    a.stroke([side*w*.38,h-2,z],[side*w*.38,h+half*1.5,z],.86,steel)
  }
}

// Named rooftop sites are resolved once. A street may have several
// vacancies in front of one another, but there is only one station.
export function letters(a,w,d,h,name){
  switch(name){
    case 'hotel': hotel(a,w,d,h);break
    case 'station': radio(a,w,d,h);break
    case 'lark': marquee(a,w*.74,d,h,'LARK',rose);break
    case 'pier': marquee(a,w*.94,d,h,'PIER 8',peach);break
    case 'disc': suns(a,w*.76,d,h-32);break
    case 'east': marquee(a,w*.67,d,h,'EAST',ice);break
    case 'sun': marquee(a,w*.62,d,h-16,'SUN',peach,false);break
  }
}

export const boards=[
  [-424,833,'hotel'],[-367,767,'pier'],[-225,908,'station'],[-103,774,'lark'],
  [519,918,'disc'],[621,915,'east'],[-1193,1116,'disc'],[1195,1025,'hotel'],
  [1372,1226,'sun']
]
