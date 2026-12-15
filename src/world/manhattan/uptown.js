import {Lot,swatch} from './masonry.js'
import {PAINT,SLATS,CHECK,TINT,LANTERN,MIRROR,RIBBON,VENT,GLOW,SIGNAL} from './glass.js'

// The next ridgeline, seen just above the older limestone district.
// Sites in each group taper down to a different street, leaving a cut
// for the light off the river between the glass and copper towers.
const sites=[
  [-2150, 952,283,80,67, .29,gallery],
  [-1957,1295,343,74,65,-.13,needles],
  [-1841,1216,302,56,71,-.18,blade],
  [-1545,1424,370,93,84, .27,pendulum],
  [-1660,1864,299,79,62,-.21,spire],
  [-1335,1825,320,89,74,-.12,lanterns],
  [-1148,1442,312,68,54,-.12,needles],
  [-1001,1540,358,86,82,-.41,blade],
  [ -946,1710,287,72,72,-.24,gallery],
  [ -790,1693,434,97,88, .28,pendulum],
  [ -698,1457,352,83,67,-.14,lanterns],
  [ -588,1641,315,72,73, .21,spire],
  [ -488,2125,368,80,68,-.34,needles],
  [ -297,1634,268,81,71,-.19,gallery],
  [ -204,2022,283,70,64,-.12,lanterns],
  [  -85,1505,396,85,82,-.22,belfry],
  [    7,1665,322,75,65, .09,needles],
  [  113,1799,297,83,61, .19,blade],
  [  218,1572,207,71,61, .13,lanterns],
  [  682,1475,287,90,68,-.23,needles],
  [  854,1702,359,72,55, .31,spire],
  [  961,1579,417,97,86, .29,lanterns],
  [ 1043,1453,336,89,63, .23,supperClub],
  [ 1214,1731,292,78,78,-.16,gallery],
  [ 1359,1596,362,80,68, .31,needles],
  [ 1572,1731,306,82,74, .35,gallery],
  [ 1706,1358,388,94,77, .28,pendulum],
  [ 1831,1236,293,87,68, .31,lanterns],
  [ 1940,1322,317,56,77, .12,needles],
  [ 2102, 969,278,82,66,-.17,drum],
]

const gold=swatch(0xffc169,GLOW,0,0,.31,1.58)
const scarlet=swatch(0xff484e,GLOW,0,0,.57,1.71)
const azure=swatch(0x5ae2f5,GLOW,0,0,.77,1.09)
const smoke=swatch(0x1a193b,VENT,.009,.21)
const cap=swatch(0xa75456,PAINT,.35,.86)
const light=swatch(0xc77856,PAINT,.43,.86)
const sill=swatch(0x1c3054,PAINT,.015,.65)
const brass=swatch(0x653453,LANTERN,.13,.83)
const pine=swatch(0x0c5b57,PAINT,.032,.81)

function conductor(a,x,y,z,end){
  const glow=swatch(0xff312c,SIGNAL,0,0,a.seed,3.1)
  a.stroke([x,y,z],[x,end,z],2.9,sill,1.25)
  a.stroke([x+.87,y,z],[x+.72,end-7,z],1.22,light,.25)
  a.stroke([x,end-18,z],[x,end-11,z],1.91,scarlet)
  a.stroke([x,end-2.6,z],[x,end+1.32,z],3.91,glow)
}

// A cylindrical observatory under a long rod of steel. Its two dark
// flanks step away from the illuminated band of restaurant windows.
function spire(a,w,d,h){
  const y=h-72
  const masonry=swatch(0x342541,CHECK,.057,.49,a.seed)
  const wall=swatch(0x352650,SLATS,.027,.66,a.seed)
  const rim=a.x<0?gold:scarlet
  a.mass(w,d,-19,y*.67,masonry)
  a.mass(w*.71,d*.81,y*.67,y-19,wall,0,0,12)
  for(const s of [-1,1]){
    const x=s*w*.34
    a.mass(9,d*.56,y*.62,y-32,masonry,x,5,2)
    a.mass(10,d*.57,y-32,y-26,cap,x,5,2,.63)
    a.stroke([x,y-26,5],[x,y-14,5],1.82,sill,1.24)
    a.stroke([x,y-16,5],[x,y-13,5],2.35,rim)
  }
  a.mass(41,41,y-19,y-6,smoke,0,0,12)
  a.mass(46,46,y-6,y-1,cap,0,0,14)
  a.mass(43,43,y-1,y+5,rim,0,0,13)
  a.mass(44,44,y+5,y+12,brass,0,0,13,.81)
  a.mass(36,36,y+12,y+18,sill,0,0,11,.32)
  a.mass(10,10,y+18,y+37,light,0,0,2,.37)
  conductor(a,0,y+35,0,h)
}

function gallery(a,w,d,h){
  const face=swatch(0x253257,TINT,.031,.73,a.seed)
  const solid=swatch(0x242342,SLATS,.024,.211,a.seed)
  const sign=a.x>0?-1:1
  a.mass(w,d*.7,-19,h-65,solid,0,-d*.13)
  a.mass(w*.63,d*.84,-19,h-16,face,sign*w*.14,d*.14)
  a.mass(w*.19,d*.8,h*.49,h,solid,-sign*w*.23,0,2)
  a.mass(w*.63,d*.84,h-16,h-11,smoke,sign*w*.14,d*.14)
  a.mass(w*.41,d*.48,h-11,h-4,solid,sign*w*.14,0,1)
  for(let i=0;i<3;i++){
    const y=h-18-i*9
    a.panel(sign*w*.14,y,d*.56+2,w*.62,2.68,i?cap:gold)
  }
  a.stroke([sign*w*.426,h-19,d*.56+2],[sign*w*.426,h*.71,d*.56+2],2,light,.63)
  conductor(a,-sign*w*.23,h,0,h+22)
}

// Pyramidal copper roof, four pinnacles and a tall recessed shaft of
// glass. Folded bronze panels reflect deep green to the sky.
function pendulum(a,w,d,h){
  const stem=swatch(0x302439,SLATS,.034,.456,a.seed)
  const flute=swatch(0x1d2141,CHECK,.014,.349,a.seed)
  const y=h-97, u=w*.59,v=d*.59
  a.mass(w,d,-19,y*.57,flute,0,0,5)
  a.mass(w*.75,d*.71,y*.57,y-52,stem,0,0,5)
  a.mass(u,v,y-52,y-9,flute,0,0,6)
  a.mass(u+3,v+3,y-9,y-5,cap,0,0,6)
  a.mass(u,v,y-5,y+15,brass,0,0,7)
  a.mass(u,v,y+15,y+20,smoke,0,0,6)
  a.mass(u+4,v+4,y+20,y+25,light,0,0,6,.94)
  a.mass(u,v,y+25,y+67,pine,0,0,5,.18)
  a.mass(10,10,y+67,y+73,cap,0,0,2,.31)
  conductor(a,0,y+69,0,h)
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const top=y-(2-i)*41
      const x=s*w*(.402-.062*i)
      a.mass(10,10,y*.45,top,stem,x,v*.49+3*i,3)
      a.mass(10,10,top,top+11,pine,x,v*.49+3*i,3,.21)
      a.stroke([x,top-63,v*.5+7+3*i],[x,top,v*.5+7+3*i],.5,cap,2)
      a.stroke([x,top+1,v*.49+3*i],[x,top+14,v*.49+3*i],2,gold,.31)
    }
    for(let j=-1;j<=1;j+=2){
      const x=s*(.5*u-5),z=j*(.5*v-5)
      a.mass(9,9,y-3,y+29,sill,x,z,2)
      a.mass(10,10,y+29,y+44,pine,x,z,2,.062)
      a.stroke([x,y+42,z],[x,y+46,z],2.04,gold)
      a.stroke([x,y+24,z],[x*.14,y+71,z*.14],1.62,light,1)
    }
    for(const i of [4,10,16])a.panel(s*i,y-4,v/2+1.8,2.73,17,gold)
    a.stroke([s*(u*.5-6),y+24,v*.5+2],[s*3,y+66,v*.092],1.54,azure,.65)
  }
  a.panel(0,y+21,v*.5+3,u*.72,1.67,gold)
}

// Taper the southern slab into a blade. One edge has a late band of
// offices and cerulean tubes outlining its canted, silver roof.
function blade(a,w,d,h){
  const y=h-34, side=a.x>0?-1:1
  const glass=swatch(0x222c50,MIRROR,.034,.796,a.seed)
  const flat=swatch(0x162248,RIBBON,.023,.43,a.seed)
  a.mass(w,d,-19,y*.43,flat)
  a.mass(w*.81,d*.83,y*.43,y,glass,0,0,4,.8,side*28)
  a.mass(w*.34,d*.68,y*.42,y-30,flat,-side*w*.312,-d*.18,2,.84)
  a.mass(w*.13,d*.32,y*.42,h,smoke,side*w*.348,-d*.058,1,.61)
  for(const s of [-1,1]){
    const x=s*(w*.4-4)
    a.stroke([x,y*.45,d*.43],[x*.8,y+s*side*26,d*.34],2.6,s===side?light:sill,3.4)
    a.stroke([x*.856,y-57+s*side*26,d*.38],[x*.8,y+s*side*26,d*.35],.67,azure,1.77)
  }
  const s=side
  a.stroke([-s*w*.317,y-28,d*.344],[s*w*.32,y+28,d*.344],2.72,light,3.5)
  a.stroke([-s*w*.289,y-25,d*.35],[s*w*.32,y+29,d*.35],.91,azure,1.98)
  a.stroke([s*w*.311,h-2,0],[s*w*.311,h+1,0],3.1,scarlet)
  a.panel(s*w*.17,y-31,d*.376,w*.23,2.7,gold)
}

// A fluted crown with a copper barrel roof. The two piers carry
// the ends of the arch above the supper club's amber transoms.
function supperClub(a,w,d,h){
  const stone=swatch(0x472641,CHECK,.051,.51,a.seed)
  const flutes=swatch(0x322340,SLATS,.042,.56,a.seed)
  const y=h-47
  a.mass(w,d,-19,h*.39,stone,0,0,6)
  a.mass(68,50,h*.39,y-32,flutes,0,0,6)
  a.mass(54,42,y-32,y,stone,-4,0,4)
  a.mass(55,43,y,y+4,cap,-4,0,4)
  a.mass(47,36,y+4,y+19,brass,-4,0,3)
  a.mass(49,38,y+19,y+22,smoke,-4,0,3)
  a.panel(-4,y+14,18.5,34,2.1,gold)
  for(const s of [-1,1]){
    const x=-4+s*20
    a.mass(6,8,y-32,y+27,flutes,x,18,1.5)
    a.mass(6,8,y+27,y+31,light,x,18,1.5,.62)
    a.panel(x,y-28,22.5,1.45,54,cap)
  }
  const copper=[cap,swatch(0x89404e,PAINT,.22),swatch(0x713548,PAINT,.109),swatch(0x5c2d44,PAINT,.052)]
  const vault=(i,z,r=1)=>a.p(-4+r*22*Math.sin(i*Math.PI/8),y+22+r*24*Math.cos(i*Math.PI/8),z)
  for(let i=-4;i<4;i++){
    a.g.face(vault(i,17),vault(i,-17),vault(i+1,-17),vault(i+1,17),copper[i<0?-i-1:i])
    a.g.face(vault(i,17),vault(i+1,17),vault(i+1,17.5,.86),vault(i,17.5,.86),light)
  }
  a.g.roof(Array.from({length:9},(_,i)=>vault(i-4,17.5,.86)),smoke)
  a.g.roof(Array.from({length:9},(_,i)=>vault(i-4,-17)),smoke)
  a.mass(6,34,h-2,h,light,-4)
  for(const j of [-1,0,1])a.panel(-4+6*j,y+22,18,2.6,j?12:17,j?cap:light)
}

// Across the bend a curtain wall wraps the end of a narrow office
// block. A bank of amber windows sits below the recessed top floor.
function drum(a,w,d,h){
  const glass=swatch(0x15294c,RIBBON,.027,.53,a.seed)
  const core=swatch(0x11324a,TINT,.027,.47,a.seed)
  const y=h-58
  a.mass(w,d,-19,.4*h,glass,0,0,6)
  a.mass(21,30,.4*h,h-15,core,-14,-15,3)
  a.mass(21,30,h-15,h-9,smoke,-14,-15,3)
  a.mass(21,30,h-9,h-5,sill,-14,-15,3)
  a.mass(16,19,h-5,h,smoke,-15,-12,2)
  a.mass(44,48,.4*h,y,glass,-1,8,14)
  a.mass(44,48,y,y+5,smoke,-1,8,14)
  a.mass(42,46,y+5,y+14,brass,-1,8,14)
  a.mass(46,50,y+14,y+19,sill,-1,8,14)
  a.mass(40,43,y+19,y+26,smoke,-1,8,14,.91)
  a.stroke([-23.5,y-8,18],[-9,y-8,32.5],2.25,gold)
  a.panel(-1,y-9,32.5,16,2,light)
  a.stroke([-25,h-15,-23],[-25,y-28,-23],1.85,cap,.93)
  a.stroke([-25,h-14,-26],[-25,h-14,-3],1.83,light)
}

// A double-pronged mast; the lift core rises between a set of deeply
// shadowed galleries with intermittent scarlet light at their landings.
function needles(a,w,d,h){
  const y=h-45
  const k=swatch(0x1a2443,TINT,.022,.34,a.seed)
  a.mass(w,d,-19,y*.54,k)
  a.mass(w*.61,d*.82,y*.54,y-36,k,0,0,4)
  a.mass(w*.53,d*.76,y-36,y-17,smoke)
  a.mass(w*.59,d*.8,y-17,y-13,cap)
  a.mass(w*.5,d*.7,y-13,y,brass)
  for(let i=0;i<4;i++){
    const top=y-20-i*5
    a.panel(-2,top,d*.41,w*.418,1.42,i%2?scarlet:cap)
  }
  for(const s of [-1,1]){
    const x=w*s*.229
    a.mass(w*.15,d*.5,y*.49,y+5,smoke,x,-3,3,.91)
    a.mass(w*.105,d*.31,y+5,y+16,cap,x,-3,2,.55)
    a.stroke([x,y*.61,d*.44],[x,y+3,d*.4],2.34,light,2.74)
    a.stroke([x,y-56,d*.45],[x,y+5,d*.41],.73,scarlet,1.31)
    conductor(a,x,y+14,-3,h+s*3-3)
  }
}

// Terracotta layers frame a Roman arch opening at the top of the tower.
// The metal screen in the arch catches a small sun-like clock face.
function belfry(a,w,d,h){
  const wall=swatch(0x46243c,CHECK,.009,.428,a.seed)
  const oxide=swatch(0x732542,PAINT,.081,.73)
  const y=h-69
  a.mass(w,d,-19,.47*y,wall,0,0,6)
  a.mass(w*.86,d*.81,y*.47,y-43,wall,0,0,5)
  a.mass(w*.71,d*.71,y-43,y-12,brass,0,0,4)
  a.mass(w*.75,d*.75,y-12,y-6,cap)
  a.mass(w*.67,d*.68,y-6,y+29,wall,0,0,5)
  a.mass(w*.69,d*.69,y+29,y+33,light)
  a.mass(w*.65,d*.65,y+33,y+55,oxide,0,0,6,.25)
  a.mass(w*.16,d*.16,y+55,y+61,cap)
  conductor(a,0,y+61,0,h+9)
  const front=.355*d
  a.panel(0,y-2,front,w*.37,22,smoke)
  for(let j=0;j<8;j++){
    const t=j*Math.PI/8,u=(j+1)*Math.PI/8
    const p=(k,r,depth)=>a.p(Math.cos(k)*r,y+15+Math.sin(k)*r,front+depth)
    a.g.face(p(t,10,1),p(u,10,1),p(u,13,1),p(t,13,1),cap)
    a.g.face(p(t,8,2),p(u,8,2),p(-u,8,2),p(-t,8,2),gold)
  }
  a.stroke([0,y+15,front+3],[0,y+21,front+3],2,sill)
  a.stroke([0,y+15,front+3],[5,y+12,front+3],2,sill)
  for(const s of [-1,1]){
    const x=s*w*.31
    a.mass(8,8,y-11,y+31,smoke,x,d*.32,1)
    a.mass(9,9,y+31,y+48,oxide,x,d*.32,1,.1)
    a.stroke([x,y+45,d*.32],[x,y+49,d*.32],1.98,gold)
    a.panel(s*11.5,y-3,front+1,3,18,cap)
    for(const j of [0,1,2]){
      const dx=s*w*(.247+.061*j)
      a.panel(dx,y*.62,front+6,2.84,y*.38-j*27,cap)
      a.panel(dx,y-14-j*27,front+7,1.68,12,scarlet)
    }
  }
}

// Three convex banks of windows in a fan. The curved edge catches an
// asymmetric highlight against the shadier elevator block at the back.
function lanterns(a,w,d,h){
  const wall=swatch(0x1d3140,RIBBON,.015,.503,a.seed)
  const body=swatch(0x103547,SLATS,.014,.723,a.seed)
  const band=a.seed<.56?gold:azure
  const peak=h-21
  a.mass(w*.89,d,-19,.44*h,wall,0,0,7)
  for(let j=-1;j<=1;j++){
    const x=j*w*.232,y=peak-(a.x>0?-j:j)*27-27
    a.mass(w*.354,d*.77,.44*h,y-16,wall,x,-9,4)
    a.mass(w*.34,d*.61,.41*h,y-6,body,x,6,8)
    a.mass(w*.36,d*.62,y-6,y-2,sill,x,6,8)
    a.mass(w*.343,d*.62,y-2,y+9,brass,x,6,8)
    a.mass(w*.325,d*.61,y+9,y+14,pine,x,6,8,.62)
    a.panel(x,y-3,d*.33+7,w*.22,2.39,band)
    for(const s of [-1,1]){
      a.stroke([x+s*5,y*.49,d*.31+7.5],[x+s*5,y+15,d*.31+7.5],2.65,sill,3.6)
      a.stroke([x+s*5,y+2,d*.31+8],[x+s*5,y+19,d*.31+8],1.2,band,1.5)
    }
  }
}

export function occupied(x,z,rx,rz){
  return sites.some(([u,v,,w,d])=>Math.abs(u-x)<.6*w+rx&&Math.abs(v-z)<.6*d+rz)
}

export function uptown(area,r){
  for(const [x,z,h,w,d,yaw,build] of sites){
    build(new Lot(area(x,z),x,-z,yaw,r()),w,d,h)
  }
}
