// Fifty-seventh Street and the park's south-east corner: the slenderest
// tower, its long faces ribbed in terracotta and bronze, its ends
// stepping back like feathers to a blade; the tallest of the row, white
// ribs on dark glass with a cantilever; the tower of blue stripes whose
// roofs cascade in curves; the diagrid on its old stone base; and the
// chateau hotel at the park's corner with its copper roofs and flags.
import {Batch} from '../../world/batch.js'
import {above,inside,Layer,STREET,WATER,paint,facade,rect,prism,walls,lid,loft,drum,scale,bounds,
  block,column,footprint,lofted,turned,dome,finish,cornice,parapet,ccw,fins,bands,outline,every,done,edges} from './kit.js'

const lit = (color,glow = 1.2) => ({color,kind:'light',glow})
const bronzeLine = {color:0x9a6a3e,kind:'zinc'}

// ---- The feathered blade. ----
const BLADE = {x0:1925,x1:1967,z:-285.3,hz:9,top:435.3,feather:250,steps:14}
// Where each stands, for its heights.
const BLADE_AT = [1936.7,-285.3]
function blade() {
  // Heights inside the building, from the street to its top.
  const at = inside(BLADE.top,...BLADE_AT)
  // The old hall at its foot is its own building, to the top of its dome.
  const steinway = inside(70,...BLADE_AT)
  const W = new Layer(true), T = new Layer(), F = new Layer(), b = new Batch(), shapes = []
  const look = facade('glass',{pitch:1.6,floor:4.4,seed:2021,coat:[.92,.96,1.08,.06],family:[6,21]})
  const {x0,x1,z,hz,top,feather,steps} = BLADE
  // The old hall at its foot, with its small dome.
  const hall = rect(1915.5,-285.3,9.5,15)
  prism(W,hall,STREET-.4,steinway(62),paint(0xd8ccb8,'stone'),{face:facade('home',{pitch:3,floor:4.2,seed:1925,family:[3,8]})})
  cornice(T,hall,steinway(62),paint(0xc4b49c,'stone'),{out:.6,h:1})
  drum(T,1915.5,-285.3,steinway(62),steinway(70),5,1.5,10,paint(0x5f9a86,'iron'))
  footprint(shapes,[hall],WATER,steinway(62))
  // The shaft to the feathering, then the steps.
  let y0 = STREET-.4, lo = x0, hi = x1
  const stepH = (top-feather)/steps, cut = (x1-x0-12)/2/steps
  const tiers = [{lo,hi,y0,y1:at(feather)}]
  for (let i = 0; i < steps; i++) { lo += cut; hi -= cut; tiers.push({lo,hi,y0:at(feather+i*stepH),y1:at(feather+(i+1)*stepH)}) }
  for (const t of tiers) {
    const r = ccw([t.lo,z-hz,t.hi,z-hz,t.hi,z+hz,t.lo,z+hz])
    walls(W,r,t.y0,t.y1,paint(0xa8b4c4,'glass'),{face:look})
    lid(T,[r],t.y1,paint(0xd8c6b0,'ceramic'))
    block(shapes,(t.lo+t.hi)/2,z,(t.hi-t.lo)/2,hz,WATER,t.y1)
    // The long faces: terracotta piers with bronze bands between them.
    for (const s of [-1,1]) {
      for (let x = t.lo+.6; x < t.hi; x += 2.2) b.box(x,(t.y0+t.y1)/2,z+s*(hz+.35),.7,t.y1-t.y0,.7,{color:0xe2ccb4,kind:'ceramic'})
      for (const y of every(t.y0,t.y1,t === tiers[0] ? 8.8 : stepH/2)) b.box((t.lo+t.hi)/2,y,z+s*(hz+.2),t.hi-t.lo,.3,.4,bronzeLine)
    }
    outline(b,r,t.y1+.05,{color:0xe8d6b8,kind:'ceramic'},.18)
  }
  outline(b,ccw([lo,z-hz,hi,z-hz,hi,z+hz,lo,z+hz]),at(top)+.2,lit(0xfff2d8,1.4),.15)
  prism(F,ccw([x0,z-hz,x1,z-hz,x1,z+hz,x0,z+hz]),STREET,at(feather),{color:[.82,.76,.7],kind:'ceramic'},{cap:false})
  loft(F,ccw([x0,z-hz,x1,z-hz,x1,z+hz,x0,z+hz]),ccw([lo,z-hz,hi,z-hz,hi,z+hz,lo,z+hz]),at(feather),at(top),{color:[.82,.76,.7],kind:'ceramic'},{glow:[0,.4]})
  return finish({walls:W,trim:T,detail:done(b),far:F,shapes})
}

export const blade57 = {
  key:'blade',name:'The feathered tower on 57th Street',
  bins:['1023728'],ids:[4280674626],center:BLADE_AT,radius:44,top:above(BLADE.top,...BLADE_AT),build:blade
}

// ---- The tallest of the row: dark glass, white ribs, a cantilever. ----
const TALL = {x:1938,z:-626,hx:26,hz:20,top:472.4,cant:{z:-598,hz:8,hx:20,from:90}}
const TALL_AT = [1938,-624]
function tallest() {
  // Heights inside the building, from the street to its top.
  const at = inside(TALL.top,...TALL_AT)
  const W = new Layer(true), T = new Layer(), F = new Layer(), b = new Batch(), shapes = []
  const look = facade('glass',{pitch:1.5,floor:4.6,seed:2020,coat:[.72,.78,.92,.1],family:[18,2]})
  const lot = ccw([1907.1,-590.5,1906.8,-636.1,1921.6,-636.1,1921.6,-665.8,1937.1,-665.6,1937.1,-649.9,1937.7,-649.8,1968.1,-650,
    1968.2,-643.3,1968.9,-590.4,1955.3,-590.4,1955.4,-582,1930.4,-582,1930.4,-590.5])
  prism(W,lot,STREET-.4,at(30),paint(0x8a94a8,'glass'),{face:facade('glass',{pitch:3,floor:5,seed:5,family:[18,2]})})
  cornice(T,lot,at(30),paint(0xdcdcdc,'zinc'),{out:.4,h:.6})
  footprint(shapes,[lot],WATER,at(30))
  const shaft = rect(TALL.x,TALL.z,TALL.hx,TALL.hz), c = TALL.cant
  const cant = rect(TALL.x,c.z,c.hx,c.hz)
  for (const [r,y0] of [[shaft,at(30)],[cant,at(c.from)]]) {
    walls(W,r,y0,at(TALL.top),paint(0x5a6478,'glass'),{face:look})
    lid(T,[r],at(TALL.top),paint(0x40465a,'tar'))
    fins(b,r,y0,at(TALL.top),{color:0xf0f0f2,kind:'zinc'},{step:3,w:.35,d:.5})
    bands(b,r,every(y0,at(TALL.top),27.6),{color:0xf4f4f6,kind:'zinc'},{h:1.2,d:.5})
  }
  lid(T,[cant],at(c.from),paint(0xdadadc,'zinc'),{down:true})
  block(shapes,TALL.x,TALL.z,TALL.hx,TALL.hz,WATER,at(TALL.top))
  block(shapes,TALL.x,c.z,c.hx,c.hz,at(c.from),at(TALL.top))
  // The crown: a lit band and an open screen above the roof.
  for (const r of [shaft,cant]) {
    outline(b,r,at(TALL.top)-2,lit(0xf6f4ff,1.4),.2)
    fins(b,r,at(TALL.top),at(TALL.top)+6,{color:0xf0f0f2,kind:'zinc'},{step:3,w:.3,d:.4})
  }
  prism(F,shaft,STREET,at(TALL.top),{color:[.4,.44,.54],kind:'glass'},{cap:false})
  prism(F,cant,at(c.from),at(TALL.top),{color:[.4,.44,.54],kind:'glass'},{cap:false})
  return finish({walls:W,trim:T,detail:done(b),far:F,shapes})
}

export const tallest57 = {
  key:'tallest',name:'The tallest tower on 57th Street',
  bins:['1090180'],ids:[3420833587],center:TALL_AT,radius:52,top:above(TALL.top,...TALL_AT),build:tallest
}

// ---- Blue stripes and cascading curved roofs. ----
const CASCADE = [
  {x:1937,z:-430,hx:22,hz:13,top:306},
  {x:1937,z:-411,hx:18,hz:6,top:250},
  {x:1937,z:-401,hx:14,hz:4.5,top:190}
]
const CASCADE_AT = [1937,-418]
function cascade() {
  // Heights inside the building, from the street to its top.
  const at = inside(CASCADE[0].top,...CASCADE_AT)
  const W = new Layer(true), T = new Layer(), F = new Layer(), b = new Batch(), shapes = []
  const look = facade('glass',{pitch:1.5,floor:4,seed:2014,coat:[.7,.86,1.2,.12],family:[20,1]})
  const lot = ccw([1906.5,-440,1943.4,-440,1943.4,-445.5,1967.4,-445,1967.7,-422,1936.9,-422.1,1936.9,-411.4,1927.8,-411.4,
    1927.8,-391.4,1906.3,-391.4])
  prism(W,lot,STREET-.4,at(24),paint(0x9aa4b8,'glass'),{face:facade('glass',{pitch:3,floor:5,seed:6,family:[20,1]})})
  footprint(shapes,[lot],WATER,at(24))
  const tones = [0x4a6aa8,0x8eaad0,0x5a7cb8,0xb8c8e0,0x3e5a96]
  for (const [i,t] of CASCADE.entries()) {
    const curve = 26, y0 = at(24), y1 = at(t.top-curve)
    const r = rect(t.x,t.z,t.hx,t.hz)
    walls(W,r,y0,y1,paint(0x6a84b8,'glass'),{face:look})
    // Vertical stripes of lighter and darker glass.
    let k = i*3
    edges(b,r,(b,len) => {
      for (let x = -len/2+.75; x < len/2; x += 1.5) b.box(x,(y0+y1)/2,.03,1.4,y1-y0,.06,{color:tones[(k++*7)%tones.length],kind:'glass'})
    })
    // The curved roof falls toward the east (+z) in three slopes.
    let prev = r, py = y1
    const rise = at(t.top)-y1
    for (const [f,dy] of [[.55,.45],[.25,.33],[.08,.22]]) {
      const next = ccw([t.x-t.hx,t.z-t.hz,t.x+t.hx,t.z-t.hz,t.x+t.hx,t.z-t.hz+2*t.hz*f,t.x-t.hx,t.z-t.hz+2*t.hz*f])
      loft(T,prev,next,py,py+rise*dy,paint(0x7a96c8,'glass',.05),{cap:false})
      // Each slope collides as drawn, from the same two rings.
      lofted(shapes,prev,next,py,py+rise*dy,1.5)
      prev = next
      py += rise*dy
    }
    lid(T,[prev],py,paint(0x7a96c8,'glass'))
    block(shapes,t.x,t.z,t.hx,t.hz,WATER,y1)
    outline(b,prev,py+.1,lit(0xeaf2ff,1.3),.12)
    prism(F,r,STREET,y1,{color:[.42,.52,.72],kind:'glass'},{cap:false})
    loft(F,r,prev,y1,py,{color:[.5,.6,.8],kind:'glass'})
  }
  return finish({walls:W,trim:T,detail:done(b),far:F,shapes})
}

export const cascade57 = {
  key:'cascade',name:'The tower of blue stripes on 57th Street',
  bins:['1088565'],ids:[3044436178],center:CASCADE_AT,radius:42,top:above(306,...CASCADE_AT),build:cascade
}

// ---- The diagrid on its old stone base. ----
const DIAG = {x:1845.5,z:-820,hx:22,hz:22,base:28,top:174}
const DIAG_AT = [1845.5,-820]
function diagrid() {
  // Heights inside the building, from the street to its top.
  const at = inside(DIAG.top,...DIAG_AT)
  const W = new Layer(true), T = new Layer(), F = new Layer(), b = new Batch(), shapes = []
  const base = ccw([1871.2,-790.3,1819.8,-790.4,1816.5,-793.9,1815.2,-815.7,1815.2,-849.7,1875.8,-849.5,1875.7,-793.8])
  prism(W,base,STREET-.4,at(DIAG.base),paint(0xd8c6a8,'stone'),{face:facade('mill',{pitch:4.2,floor:6,seed:1928,family:[2,9]})})
  cornice(T,base,at(DIAG.base),paint(0xc2ad8e,'stone'),{out:.8,h:1.4})
  lid(T,[base],at(DIAG.base),paint(0x8a8478,'stone'))
  footprint(shapes,[base],WATER,at(DIAG.base))
  // Old columns and urns along the base's top.
  edges(b,base,(b,len) => {
    for (let x = -len/2+3; x < len/2-2; x += 6) {
      b.rod([x,at(DIAG.base-10),.5],[x,at(DIAG.base-1),.5],.5,{color:0xe0d0b4,kind:'stone'},8)
      b.rod([x,at(DIAG.base)+.1,.2],[x,at(DIAG.base)+1.6,.2],.45,{color:0xc2ad8e,kind:'stone'},6,.2)
    }
  },10)
  const {x,z,hx,hz} = DIAG, y0 = at(DIAG.base+6), y1 = at(DIAG.top)
  const tower = rect(x,z,hx,hz)
  const look = facade('glass',{pitch:1.5,floor:4.1,seed:2006,coat:[.8,.92,1.05,.1],family:[10,4]})
  walls(W,tower,y0,y1,paint(0x7a8ea4,'glass'),{face:look})
  walls(T,rect(x,z,hx-2,hz-2),at(DIAG.base),y0,paint(0xfff0d6,'light',.6))
  lid(T,[tower],y1,paint(0x5a6070,'tar'))
  block(shapes,x,z,hx,hz,WATER,y1)
  // The diagrid: diamonds four storeys high, steel standing off the glass.
  const steel = {color:0xc8ccd4,kind:'zinc'}, mod = 16.6
  edges(b,tower,(b,len) => {
    const n = 4, w = len/n
    for (let y = y0; y < y1-1; y += mod) {
      const ya = y, yb = Math.min(y1,y+mod)
      for (let i = 0; i < n; i++) {
        const xa = -len/2+i*w
        b.line([[xa,ya,.5],[xa+w/2,yb,.5],[xa+w,ya,.5]],.32,steel,4)
      }
      b.box(0,ya,.5,len,.5,.5,steel)
    }
  })
  outline(b,tower,y1,steel,.4)
  prism(F,base,STREET,at(DIAG.base),{color:[.84,.78,.68],kind:'stone'},{cap:false})
  prism(F,tower,at(DIAG.base),y1,{color:[.5,.58,.68],kind:'glass'},{cap:false})
  return finish({walls:W,trim:T,detail:done(b),far:F,shapes})
}

export const diagrid57 = {
  key:'diagrid',name:'The diagrid tower on Eighth Avenue',
  bins:['1025451'],ids:[3398443793],center:DIAG_AT,radius:46,top:above(DIAG.top,...DIAG_AT),build:diagrid
}

// ---- The chateau hotel at the park's corner. ----
const HOTEL = ccw([1986.1,-76.6,2015.5,-77,2015.7,-62.6,2036.2,-62.9,2036.2,-65.3,2048.6,-65.5,2049,-33.6,2049.6,10,2046.3,12.9,
  1986,13.7,1984.1,3.1,1983,-71])
const EAVE = 60, RIDGE = 76, PEAK = 85
const HOTEL_AT = [2016,-32]
function hotel() {
  // Heights inside the building, from the street to its top.
  const at = inside(RIDGE,...HOTEL_AT)
  const W = new Layer(true), T = new Layer(), F = new Layer(), b = new Batch(), shapes = []
  const copper = paint(0x5d9a86,'iron'), brick = {color:0xf0ebe2,kind:'brick'}
  prism(W,HOTEL,STREET-.4,at(EAVE),paint(0xf0ebe2,'brick'),{face:facade('home',{pitch:2.4,floor:3.6,seed:1907,family:[1,6]})})
  cornice(T,HOTEL,at(EAVE),paint(0xe0d8c8,'stone'),{out:.9,h:1.4})
  bands(b,HOTEL,[at(6),at(14)],{color:0xd8ccb6,kind:'stone'},{h:.9,d:.4})
  const top = scale(HOTEL,.84)
  loft(T,HOTEL,top,at(EAVE),at(RIDGE),copper)
  // Dormers in the mansard.
  edges(b,HOTEL,(b,len) => {
    for (let x = -len/2+3; x < len/2-2; x += 4.2) {
      b.box(x,at(EAVE+5),-1.6,1.8,3,1.6,brick)
      b.box(x,at(EAVE+5),-.75,1.1,2,.1,{color:0xffd9a6,kind:'glass',glow:-1.1})
      b.tri([x-1,at(EAVE+6.5),-.8],[x+1,at(EAVE+6.5),-.8],[x,at(EAVE+8),-.8],{color:0x5d9a86,kind:'iron'})
    }
  },8)
  // Corner pavilions: taller blocks under steep copper roofs with finials.
  const {x0,x1,z0,z1} = bounds(HOTEL)
  for (const [cx,cz] of [[x0+6,z0+6],[x1-6,z0+6],[x0+6,z1-6],[x1-6,z1-6],[(x0+x1)/2,z1-5]]) {
    const r = rect(cx,cz,6,6)
    walls(T,r,at(EAVE)-.1,at(EAVE+6),paint(0xf0ebe2,'brick'))
    loft(T,r,rect(cx,cz,1.2,1.2),at(EAVE+6),at(PEAK),copper)
    b.rod([cx,at(PEAK),cz],[cx,at(PEAK+3),cz],.15,{color:0xd9b25a,kind:'zinc'},4)
    block(shapes,cx,cz,6,6,WATER,at(EAVE+6))
    lofted(shapes,r,rect(cx,cz,1.2,1.2),at(EAVE+6),at(PEAK),2)
  }
  lid(T,[top],at(RIDGE),copper)
  // The mansard collides as drawn, from the rings that draw it.
  lofted(shapes,HOTEL,top,at(EAVE),at(RIDGE),2)
  footprint(shapes,[HOTEL],WATER,at(EAVE))
  // The Fifth Avenue front: a canopy, flags over the door.
  const fz = z1+.3, fx = (x0+x1)/2
  b.box(fx,STREET+4.4,fz+2,10,.4,4,{color:0x7a2a34,kind:'cloth'})
  b.box(fx,STREET+4.2,fz+2,10.2,.15,4.2,lit(0xffe0b0,.6))
  for (const [i,dx] of [-6,0,6].entries()) {
    b.line([[fx+dx,STREET+7,fz],[fx+dx,STREET+9,fz+3.6]],.06,{color:0xd9b25a,kind:'zinc'},4)
    b.quad([fx+dx,STREET+9,fz+3.6],[fx+dx+.02,STREET+9,fz+1.2],[fx+dx+.02,STREET+7.4,fz+1.2],[fx+dx,STREET+7.4,fz+3.6],
      {color:[0x2e4a8a,0xc9a24a,0x8a2a34][i],kind:'cloth'})
  }
  prism(F,HOTEL,STREET,at(EAVE),{color:[.94,.92,.88],kind:'brick'},{cap:false})
  loft(F,HOTEL,top,at(EAVE),at(RIDGE),{color:[.36,.6,.52],kind:'iron'})
  return finish({walls:W,trim:T,detail:done(b),far:F,shapes})
}

export const hotel59 = {
  key:'hotel',name:'The chateau hotel at the park',
  bins:['1035253'],ids:[886808912],center:HOTEL_AT,radius:62,top:above(RIDGE,...HOTEL_AT),build:hotel
}
