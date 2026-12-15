// East Midtown: the cathedral on Fifth Avenue, the bronze tower behind
// its plaza and pools on Park Avenue, the green glass slab over its open
// court, the tower lifted on four stilts with its roof sliced at a slant,
// and the slab and domed assembly hall by the East River.
import {Batch} from '../../world/batch.js'
import {above,inside,Layer,STREET,WATER,paint,facade,rect,prism,walls,lid,loft,drum,
  block,column,footprint,lofted,turned,dome,finish,cornice,parapet,ccw,fins,bands,outline,every,done,edges} from './kit.js'

const lit = (color,glow = 1.2) => ({color,kind:'light',glow})

// ---- The cathedral: twin spires on Fifth, nave, transepts, apse. ----
const NAVE = {x:1368,z0:109,z1:204,hx:14}
const TRANSEPT = {z0:152,z1:182.5,hx:23}
// The spires' tops, the cathedral's highest point.
const SPIRE = 100
const stoneW = {color:0xe8e2d6,kind:'stone'}, stoneS = {color:0xc5bcad,kind:'stone',ao:.85}
const slate = {color:0x5c6476,kind:'zinc'}, rose = lit(0x9fb4ff,1.4), lancet = {color:0xffc983,kind:'glass',glow:-1.2}

// gable()'s collision: the roof between its eaves and its ridge, in steps.
function gabled(shapes,x0,x1,z0,z1,y0,ridge,alongZ) {
  const xm = (x0+x1)/2, zm = (z0+z1)/2, hx = (x1-x0)/2, hz = (z1-z0)/2
  lofted(shapes,rect(xm,zm,hx,hz),alongZ ? rect(xm,zm,.3,hz) : rect(xm,zm,hx,.3),y0,ridge,2)
}
function gable(b,x0,x1,z0,z1,y0,ridge,st,alongZ) {
  // A pitched roof over a rectangle, the ridge along z (or along x).
  if (alongZ) {
    const xm = (x0+x1)/2
    b.quad([x0,y0,z1],[x0,y0,z0],[xm,ridge,z0],[xm,ridge,z1],st)
    b.quad([x1,y0,z0],[x1,y0,z1],[xm,ridge,z1],[xm,ridge,z0],st)
    for (const z of [z0,z1]) b.tri([x0,y0,z],[x1,y0,z],[xm,ridge,z],stoneW)
  } else {
    const zm = (z0+z1)/2
    b.quad([x0,y0,z0],[x1,y0,z0],[x1,ridge,zm],[x0,ridge,zm],st)
    b.quad([x1,y0,z1],[x0,y0,z1],[x0,ridge,zm],[x1,ridge,zm],st)
    for (const x of [x0,x1]) b.tri([x,y0,z0],[x,y0,z1],[x,ridge,zm],stoneW)
  }
}

function spire(b,x,z,y0,y1,r,s = 1) {
  // A square tower with corner pinnacles, then an octagonal spire; s: the
  // lift of the heights above the tower (the spire is 44 m at real scale).
  b.box(x,(y0+y1)/2,z,2*r,y1-y0,2*r,stoneW)
  for (const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]]) {
    b.box(x+sx*r,(y0+y1)/2,z+sz*r,1.2,y1-y0,1.2,stoneS)
    b.rod([x+sx*r,y1,z+sz*r],[x+sx*r,y1+7*s,z+sz*r],.7,stoneW,4,.05)
  }
  for (const y of every(y0,y1,10)) b.box(x,y,z,2*r+.6,.6,2*r+.6,stoneS)
  for (const [sx,sz] of [[1,0],[-1,0],[0,1],[0,-1]])
    b.box(x+sx*(r+.05),y1-9,z+sz*(r+.05),sx ? .1 : 2.4,8,sz ? .1 : 2.4,lancet)
  b.rod([x,y1,z],[x,y1+44*s,z],r*.85,stoneW,8,.15)
  for (const y of every(y1,y1+40*s,6*s)) b.rod([x,y-.3,z],[x,y+.3,z],r*.85*(1-(y-y1)/(44*s))+.25,stoneS,8)
  b.rod([x,y1+44*s,z],[x,y1+44*s+3,z],.12,{color:0xd9b25a,kind:'zinc'},4)
}

// Where each stands, for its heights.
const CATHEDRAL = [1368,170]
function cathedral() {
  // Heights inside the building, from the street to its top.
  const at = inside(SPIRE,...CATHEDRAL)
  const W = new Layer(true), T = new Layer(), F = new Layer(), b = new Batch(), shapes = []
  const {x,z0,z1,hx} = NAVE, wall = at(24), ridge = at(46)
  const nave = rect(x,(z0+z1)/2,hx,(z1-z0)/2), cross = rect(x,(TRANSEPT.z0+TRANSEPT.z1)/2,TRANSEPT.hx,(TRANSEPT.z1-TRANSEPT.z0)/2)
  const aisle = rect(x,(z0+z1)/2,hx+5,(z1-z0)/2-6)
  for (const r of [nave,cross]) {
    walls(T,r,STREET-.4,wall,paint(0xe8e2d6,'stone'))
    lid(T,[r],wall,paint(0x5c6476,'zinc'))
  }
  walls(T,aisle,STREET-.4,at(14),paint(0xddd6c8,'stone'))
  lid(T,[aisle],at(14),paint(0x5c6476,'zinc'))
  gable(b,x-hx,x+hx,z0+10,z1,wall,ridge,slate,true)
  gable(b,x-TRANSEPT.hx,x+TRANSEPT.hx,TRANSEPT.z0,TRANSEPT.z1,wall,ridge-2,slate,false)
  // The apse and the lady chapel at the east end.
  drum(T,x,z1,STREET-.4,wall,hx,hx,12,paint(0xe8e2d6,'stone'))
  drum(T,x,z1,wall,ridge-4,hx,1,12,paint(0x5c6476,'zinc'))
  drum(T,x,z1+16,STREET-.4,at(18),7,7,10,paint(0xddd6c8,'stone'))
  // Buttresses with pinnacles and flying arches along the nave.
  for (let z = z0+16; z < z1-2; z += 7.5) for (const s of [-1,1]) {
    if (z > TRANSEPT.z0-2 && z < TRANSEPT.z1+2) continue
    b.box(x+s*(hx+5.6),(STREET+at(16))/2,z,1.6,at(16)-STREET,1.6,stoneS)
    b.rod([x+s*(hx+5.6),at(16),z],[x+s*(hx+5.6),at(21),z],.6,stoneW,4,.05)
    b.line([[x+s*(hx+5.6),at(14),z],[x+s*(hx+2),at(19),z],[x+s*hx,at(21),z]],.4,stoneS,4)
    b.box(x+s*(hx+.1),(at(15)+at(22))/2,z+3.75,.1,at(22)-at(15),2.2,lancet)
    b.box(x+s*(hx+5.1),(at(4)+at(12))/2,z+3.75,.1,at(12)-at(4),1.8,lancet)
  }
  // The Fifth Avenue front: twin towers, the gable, the rose window, doors.
  const zf = z0
  // The spires reach the cathedral's top.
  const lift = (at(SPIRE)-at(56))/44
  for (const s of [-1,1]) spire(b,x+s*(hx-3.5),zf+4,STREET,at(56),4.2,lift)
  b.box(x,(STREET+wall)/2,zf+.5,2*hx-14,wall-STREET,1,stoneW)
  b.tri([x-hx+7,wall,zf],[x+hx-7,wall,zf],[x,ridge+3,zf],stoneW)
  b.push(x,at(17),zf-.1)
  for (let k = 0; k < 24; k++) {
    const a0 = k*Math.PI/12, a1 = (k+1)*Math.PI/12
    b.tri([0,0,0],[4*Math.cos(a1),4*Math.sin(a1),0],[4*Math.cos(a0),4*Math.sin(a0),0],k%2 ? rose : lit(0xff8fb0,1.3))
  }
  b.pop()
  b.quad([x-2.5,STREET,zf-.15],[x+2.5,STREET,zf-.15],[x+2.5,STREET+9,zf-.15],[x-2.5,STREET+9,zf-.15],{color:0x6b4a38,kind:'wood'})
  for (let k = 0; k < 8; k++) {
    const a0 = Math.PI*k/8, a1 = Math.PI*(k+1)/8
    b.tri([x,STREET+9,zf-.15],[x+3.2*Math.cos(a1),STREET+9+5*Math.sin(a1),zf-.15],[x+3.2*Math.cos(a0),STREET+9+5*Math.sin(a0),zf-.15],stoneS)
  }
  block(shapes,x,(z0+z1)/2,hx,(z1-z0)/2,WATER,wall)
  // The roofs, apse, lady chapel and spires collide as drawn.
  gabled(shapes,x-hx,x+hx,z0+10,z1,wall,ridge,true)
  gabled(shapes,x-TRANSEPT.hx,x+TRANSEPT.hx,TRANSEPT.z0,TRANSEPT.z1,wall,ridge-2,false)
  turned(shapes,x,z1,WATER,wall,hx,hx)
  turned(shapes,x,z1,wall,ridge-4,hx,1)
  turned(shapes,x,z1+16,WATER,at(18),7,7)
  block(shapes,x,(TRANSEPT.z0+TRANSEPT.z1)/2,TRANSEPT.hx,(TRANSEPT.z1-TRANSEPT.z0)/2,WATER,wall)
  block(shapes,x,(z0+z1)/2,hx+5,(z1-z0)/2-6,WATER,at(14))
  for (const s of [-1,1]) {
    block(shapes,x+s*(hx-3.5),zf+4,4.2,4.2,WATER,at(56))
    turned(shapes,x+s*(hx-3.5),zf+4,at(56),at(SPIRE),4.2*.85,.15,4)
  }
  prism(F,nave,STREET,wall,{color:[.9,.88,.84],kind:'stone'},{cap:false})
  prism(F,cross,STREET,wall,{color:[.9,.88,.84],kind:'stone'},{cap:false})
  for (const s of [-1,1]) {
    prism(F,rect(x+s*(hx-3.5),zf+4,4.2,4.2),STREET,at(56),{color:[.9,.88,.84],kind:'stone'},{cap:false})
    drum(F,x+s*(hx-3.5),zf+4,at(56),at(56)+44,3.6,.2,4,{color:[.85,.83,.8],kind:'stone'})
  }
  return finish({walls:W,trim:T,detail:done(b),far:F,shapes})
}

export const cathedral5 = {
  key:'cathedral',name:'The cathedral on Fifth Avenue',
  bins:['1081150','1081149'],ids:[747284486,4135555386],center:CATHEDRAL,radius:76,top:above(SPIRE,...CATHEDRAL),build:cathedral
}

// ---- The bronze tower on Park Avenue, set back behind its plaza. ----
const BRONZE = {x:1526.5,z:461,hx:21.5,hz:13.3,top:157}
const BUSTLE = ccw([1496.2,474.3,1556.6,474.3,1556.6,507.8,1496.2,508])
const BRONZE_AT = [1526,463]
function bronze() {
  // Heights inside the building, from the street to its top.
  const at = inside(BRONZE.top,...BRONZE_AT)
  const W = new Layer(true), T = new Layer(), F = new Layer(), b = new Batch(), shapes = []
  const tower = rect(BRONZE.x,BRONZE.z,BRONZE.hx,BRONZE.hz), y1 = at(BRONZE.top)
  const look = facade('glass',{pitch:1.4,floor:3.9,xFill:.86,yFill:.74,seed:1958,coat:[1.05,.82,.62,.05],family:[8,13]})
  walls(W,tower,STREET+4,y1,paint(0x6a4c3a,'glass'),{face:look})
  lid(T,[tower],y1,paint(0x3e322e,'tar'))
  bands(b,tower,[y1-1.4,y1-7.8],{color:0x4a3428,kind:'iron'},{h:1.2,d:.3})
  fins(b,tower,STREET+4,y1,{color:0x8a6040,kind:'iron'},{step:1.4,w:.14,d:.32})
  // The lobby: glass under a deep canopy on bronze columns.
  walls(T,rect(BRONZE.x,BRONZE.z,BRONZE.hx-3,BRONZE.hz-3),STREET,STREET+4.2,paint(0xffd9a6,'light',.8))
  for (let x = -BRONZE.hx; x <= BRONZE.hx+.1; x += 8.6) for (const s of [-1,1])
    b.box(BRONZE.x+x,STREET+2.1,BRONZE.z+s*BRONZE.hz,.8,4.2,.8,{color:0x6a4a36,kind:'iron'})
  prism(W,BUSTLE,STREET-.4,at(40),paint(0x6a4c3a,'glass'),{face:look})
  block(shapes,BRONZE.x,BRONZE.z,BRONZE.hx,BRONZE.hz,STREET+4,y1)
  // The lit lobby under it, inside its open arcade.
  block(shapes,BRONZE.x,BRONZE.z,BRONZE.hx-3,BRONZE.hz-3,WATER,STREET+4)
  footprint(shapes,[BUSTLE],WATER,at(40))
  // The plaza: pink granite, two pools with low fountains, benches of
  // marble along its edges.
  const pz0 = 408, pz1 = 447.5
  b.box(BRONZE.x,STREET+.25,(pz0+pz1)/2,64,.5,pz1-pz0,{color:0xc9a8a0,kind:'stone'})
  for (const s of [-1,1]) {
    const px = BRONZE.x+s*19
    b.box(px,STREET+.55,427,17,.4,14,{color:0xa9958e,kind:'stone'})
    b.box(px,STREET+.62,427,15.6,.1,12.6,{color:0x6fa7bf,kind:'glass',glow:.2})
    for (let k = -2; k <= 2; k++) b.rod([px+k*3,STREET+.6,427],[px+k*3,STREET+1.6,427],.12,lit(0xdff4ff,.8),4,.03)
    b.box(BRONZE.x+s*31.5,STREET+.75,(pz0+pz1)/2,1,.5,pz1-pz0,{color:0xe6ded4,kind:'stone'})
  }
  block(shapes,BRONZE.x,(pz0+pz1)/2,32,(pz1-pz0)/2,WATER,STREET+.5)
  prism(F,tower,STREET,y1,{color:[.42,.32,.26],kind:'glass'},{cap:false})
  prism(F,BUSTLE,STREET,at(40),{color:[.42,.32,.26],kind:'glass'},{cap:false})
  return finish({walls:W,trim:T,detail:done(b),far:F,shapes})
}

export const bronze375 = {
  key:'bronze',name:'The bronze tower on Park Avenue',
  bins:['1036465'],ids:[735738602],center:BRONZE_AT,radius:62,top:above(BRONZE.top,...BRONZE_AT),build:bronze
}

// ---- The green glass slab over its open court, on Park Avenue. ----
const GREEN = {x:1624,z:346,hx:9.2,hz:25,top:94}
const GREEN_AT = [1606,346]
function greenSlab() {
  // Heights inside the building, from the street to its top.
  const at = inside(GREEN.top+5,...GREEN_AT)
  const W = new Layer(true), T = new Layer(), F = new Layer(), b = new Batch(), shapes = []
  const podium = rect(1606.2,346,30.4,29.3)
  const court = rect(1598,346,12,15)
  const y1 = at(GREEN.top), py = at(8)
  // The podium: a ring of glass on columns around the court, a roof garden.
  walls(T,podium,STREET+4,py,paint(0x6fa3a8,'glass',.15))
  walls(T,court,STREET+4,py,paint(0x6fa3a8,'glass',.15))
  lid(T,[podium,court],py,paint(0x5f8a4e,'leaf'))
  lid(T,[podium,court],STREET+4,paint(0xd8d8d0,'stone'),{down:true})
  for (let x = 1578; x < 1636; x += 5.8) for (const z of [318,374]) b.box(x,STREET+2,z,.6,4,.6,{color:0xc8d0d4,kind:'zinc'})
  for (let z = 320; z < 372; z += 5.8) for (const x of [1577.5,1635]) b.box(x,STREET+2,z,.6,4,.6,{color:0xc8d0d4,kind:'zinc'})
  // The slab: blue-green glass in a fine stainless grid.
  const slab = rect(GREEN.x,GREEN.z,GREEN.hx,GREEN.hz)
  const look = facade('glass',{pitch:1.4,floor:3.6,xFill:.88,yFill:.6,seed:1952,coat:[.72,1.05,.98,.1],family:[16,3]})
  walls(W,slab,py,y1,paint(0x5f9a96,'glass'),{face:look})
  lid(T,[slab],y1,paint(0x4e5a5c,'tar'))
  fins(b,slab,py,y1,{color:0xd6e0e4,kind:'zinc'},{step:1.4,w:.1,d:.2})
  bands(b,slab,every(py,y1,3.6),{color:0x3d6a66,kind:'glass'},{h:1.3,d:.12})
  b.box(GREEN.x,y1+2.5,GREEN.z,GREEN.hx*2-2,5,GREEN.hz*1.2,{color:0x3d5a5c,kind:'iron'})
  block(shapes,1606.2,346,30.4,29.3,WATER,py)
  block(shapes,GREEN.x,GREEN.z,GREEN.hx,GREEN.hz,WATER,y1)
  block(shapes,GREEN.x,GREEN.z,GREEN.hx-1,GREEN.hz*.6,y1,y1+5)
  prism(F,podium,STREET,py,{color:[.45,.62,.62],kind:'glass'},{cap:false})
  prism(F,slab,py,y1,{color:[.38,.6,.58],kind:'glass'},{cap:false})
  return finish({walls:W,trim:T,detail:done(b),far:F,shapes})
}

export const green390 = {
  key:'greenslab',name:'Green glass slab on Park Avenue',
  bins:['1035732'],ids:[1822774922],center:GREEN_AT,radius:46,top:above(GREEN.top,...GREEN_AT)+5,build:greenSlab
}

// ---- The tower on four stilts with its slanted top. ----
const STILT = {x:1606,z:616,h:23.9,stilt:35,top:239,crown:279}
const STILT_AT = [1606,640]
function stilts() {
  // Heights inside the building, from the street to its top.
  const at = inside(STILT.crown,...STILT_AT)
  const W = new Layer(true), T = new Layer(), F = new Layer(), b = new Batch(), shapes = []
  const {x,z,h} = STILT, y0 = at(STILT.stilt), y1 = at(STILT.top), yc = at(STILT.crown)
  const tower = rect(x,z,h,h)
  const look = facade('office',{pitch:1.6,floor:3.8,xFill:.7,yFill:.46,seed:1977,coat:[.9,.95,1.05,0],family:[1,20]})
  walls(W,tower,y0,y1,paint(0xdad8d6,'zinc'),{face:look})
  lid(T,[tower],y0,paint(0xbab6b2,'zinc'),{down:true})
  bands(b,tower,every(y0,y1,3.8),{color:0xeceae6,kind:'zinc'},{h:1.6,d:.15})
  // The slanted crown: the south (downtown) face rises at 45 degrees.
  const south = x-h, north = x+h
  for (const s of [-1,1]) b.tri([south,y1,z+s*h],[north,y1,z+s*h],[north,yc,z+s*h],{color:0xd8d6d4,kind:'zinc'})
  b.quad([south,y1,z+h],[south,y1,z-h],[north,yc,z-h],[north,yc,z+h],{color:0xc6ccd4,kind:'zinc'})
  b.quad([north,y1,z-h],[north,y1,z+h],[north,yc,z+h],[north,yc,z-h],{color:0xd8d6d4,kind:'zinc'})
  for (let k = 1; k < 12; k++) {
    const t = k/12
    b.rod([south+2*h*t,y1+(yc-y1)*t+.1,z-h],[south+2*h*t,y1+(yc-y1)*t+.1,z+h],.08,lit(0xf4f2ff,1.1),4)
  }
  // The stilts at the middle of each side and the core between them.
  for (const [sx,sz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    const cx = x+sx*(h-3.6), cz = z+sz*(h-3.6)
    b.box(cx,(STREET+y0)/2,cz,7.3,y0-STREET,7.3,{color:0xdcdad6,kind:'stone'})
    block(shapes,cx,cz,3.65,3.65,WATER,y0)
  }
  b.box(x,(STREET+y0)/2,z,12,y0-STREET,12,{color:0xb8b4b0,kind:'stone'})
  block(shapes,x,z,6,6,WATER,y0)
  block(shapes,x,z,h,h,y0,y1)
  for (let k = 0; k < 6; k++) {
    const t = (k+.5)/6, xs = south+2*h*t, tt = (k+1)/6
    block(shapes,xs,z,h/6,h,y1,y1+(yc-y1)*tt)
  }
  // The low block on the rest of the lot.
  const low = rect(1605,670,30.5,22)
  prism(W,low,STREET-.4,at(28),paint(0xd0ccc8,'stone'),{face:look})
  footprint(shapes,[low],WATER,at(28))
  b.box(x,STREET+.2,z,2*h+8,.4,2*h+8,{color:0xbfb6ae,kind:'stone'})
  prism(F,tower,y0,y1,{color:[.85,.84,.83],kind:'zinc'},{cap:false})
  F.quad([south,y1,z+h],[south,y1,z-h],[north,yc,z-h],[north,yc,z+h],[-.7,.7,0],paint(0xc6ccd4,'zinc',.4))
  prism(F,rect(x,z,4,4),STREET,y0,{color:[.85,.84,.83],kind:'stone'},{cap:false})
  return finish({walls:W,trim:T,detail:done(b),far:F,shapes})
}

export const stilts601 = {
  key:'stilts',name:'Tower on stilts with a slanted top',
  bins:['1036474'],ids:[3071054755],center:STILT_AT,radius:64,top:above(STILT.crown,...STILT_AT),build:stilts
}

// ---- By the river: the slab, its marble ends, and the domed hall. ----
const SEC = {x:765.9,z:1275.4,hx:43.2,hz:10.6,top:156.3}
const RIVER_AT = [835,1274]
function riverSlab() {
  // Heights inside the building, from the street to its top.
  const at = inside(SEC.top,...RIVER_AT)
  // The assembly hall is its own low building, to the top of its dome's finial.
  const hall = inside(43.5,...RIVER_AT)
  const W = new Layer(true), T = new Layer(), F = new Layer(), b = new Batch(), shapes = []
  const slab = rect(SEC.x,SEC.z,SEC.hx,SEC.hz), y1 = at(SEC.top)
  const look = facade('glass',{pitch:1.3,floor:3.7,xFill:.9,yFill:.66,seed:1952,coat:[.68,.96,.92,.12],family:[14,5]})
  walls(W,slab,STREET-.4,y1,paint(0x5a9488,'glass'),{face:look})
  lid(T,[slab],y1,paint(0x5a5e66,'tar'))
  // The windowless marble ends, north and south.
  for (const s of [-1,1]) b.box(SEC.x+s*(SEC.hx+.3),(STREET+y1)/2,SEC.z,.6,y1-STREET,2*SEC.hz+.6,{color:0xeeeae2,kind:'stone'})
  // Grilles over the mechanical floors.
  for (const y of [at(24),at(104),y1-4]) bands(b,slab,[y],{color:0x2e3440,kind:'iron'},{h:5,d:.25})
  fins(b,slab,STREET,y1,{color:0xb8cccc,kind:'zinc'},{step:2.6,w:.12,d:.2,min:40})
  block(shapes,SEC.x,SEC.z,SEC.hx+.6,SEC.hz,WATER,y1)
  // The assembly hall to the north on its terrace: a long low building
  // whose sides sweep in, a shallow dome on its roof.
  const ax = 905, az = 1272
  const foot = rect(ax,az,38,22), roofRing = rect(ax,az,30,14)
  loft(T,foot,roofRing,hall(21.6),hall(38),paint(0xe8e4dc,'stone'))
  b.sphere(ax,hall(38),az,7,4,7,{color:0x8a9cae,kind:'zinc'},12,5)
  b.rod([ax,hall(41.8),az],[ax,hall(43.5),az],.4,{color:0xd8d4cc,kind:'zinc'},6)
  for (const s of [-1,1]) b.box(ax+s*38.4,(hall(21.6)+hall(30))/2,az,.3,hall(30)-hall(21.6),20,lit(0xffd9a6,.6))
  // The hall collides as drawn: its foot, then its swept sides step by step.
  block(shapes,ax,az,38,22,WATER,hall(21.6))
  lofted(shapes,foot,roofRing,hall(21.6),hall(38),2)
  dome(shapes,ax,hall(38),az,7,4)
  prism(F,slab,STREET,y1,{color:[.4,.62,.58],kind:'glass'},{cap:false})
  loft(F,foot,roofRing,at(21.6),at(38),{color:[.9,.89,.86],kind:'stone'})
  return finish({walls:W,trim:T,detail:done(b),far:F,shapes})
}

export const riverSlab1 = {
  key:'riverslab',name:'The slab and assembly hall by the river',
  bins:['1083875'],ids:[3876532958],center:RIVER_AT,radius:112,top:above(SEC.top,...RIVER_AT),build:riverSlab
}
