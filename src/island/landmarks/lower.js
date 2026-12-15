// Two downtown pieces: the steel tower whose skin ripples like cloth over
// its brick base, and the exchange's temple front on Broad Street, six
// columns under a sculpted pediment, its frieze left without words.
import {Batch} from '../../world/batch.js'
import {above,inside,Layer,STREET,WATER,paint,facade,rect,prism,walls,lid,ccw,cornice,
  block,column,footprint,lofted,finish,done,edges} from './kit.js'

const lit = (color,glow = 1.2) => ({color,kind:'light',glow})

// ---- The rippled tower. ----
const RIPPLE = ccw([-4493.3,568.4,-4499.2,567.2,-4476.5,512,-4472.3,513.7,-4471.8,512.5,-4426,533.5,-4442.8,574.2])
const RTOP = 262.4, RBASE = 22
// Where it stands, for its heights.
const RPLACE = [-4462.5,546.2]
function ripple() {
  // Heights inside the building, from the street to its top.
  const at = inside(RTOP,...RPLACE)
  const W = new Layer(true), T = new Layer(), F = new Layer(), b = new Batch(), shapes = []
  prism(W,RIPPLE,STREET-.4,at(RBASE),paint(0xa86a50,'brick'),{face:facade('mill',{pitch:3,floor:4.2,seed:2011,family:[7,2]})})
  cornice(T,RIPPLE,at(RBASE),paint(0x8a5a46,'brick'),{out:.4,h:.8})
  walls(W,RIPPLE,at(RBASE),at(RTOP),paint(0xb8c0cc,'zinc'),{face:facade('glass',{pitch:1.6,floor:3.4,seed:2010,coat:[.96,1,1.06,.15],family:[7,2]})})
  lid(T,[RIPPLE],at(RTOP),paint(0x6a6e78,'tar'))
  footprint(shapes,[RIPPLE],WATER,at(RTOP))
  // The rippled skin: stainless strips whose offset from the glass swells
  // and falls in waves running diagonally up each face.
  const steel = {color:0xd8dee8,kind:'zinc'}, shade = {color:0xa8b0bc,kind:'zinc',ao:.85}
  edges(b,RIPPLE,(b,len,k) => {
    const du = 2.4, dy = 8, y0 = at(RBASE), y1 = at(RTOP)
    for (let u = -len/2; u < len/2-.1; u += du) {
      const u1 = Math.min(len/2,u+du)
      for (let y = y0; y < y1-.1; y += dy) {
        const ya = y, yb = Math.min(y1,y+dy)
        const off = (uu,yy) => .15+.9*Math.max(0,Math.sin(uu/6.5+yy/14+k))
        // A strip narrower than its bay, so the glass shows between, lit
        // where it bulges out and shaded where it falls back.
        const ub = u+(u1-u)*.55, o = off((u+ub)/2,(ya+yb)/2)
        b.quad([u,ya,off(u,ya)],[ub,ya,off(ub,ya)],[ub,yb,off(ub,yb)],[u,yb,off(u,yb)],o > .6 ? steel : shade)
      }
    }
  },20)
  // Far off the ripple is the tower: a darker glass shaft under coarser
  // strips, so their bulges catch the light and their edges the sun's rim.
  prism(F,RIPPLE,STREET,at(RTOP),{color:[.46,.5,.56],kind:'zinc'},{cap:false})
  const farSteel = {color:[.66,.7,.76],kind:'zinc'}, farShade = {color:[.5,.54,.6],kind:'zinc'}
  // Rim strips up its corners for the sun's line (see down-kit.js, RIM).
  const rim = {color:[1,128/255,0],kind:'stone',glow:1}
  for (let i = 0; i < RIPPLE.length; i += 2) {
    const x = RIPPLE[i], z = RIPPLE[i+1], y0 = at(RBASE), y1 = at(RTOP)
    for (const [dx,dz] of [[1,1],[1,-1]]) {
      const ex = dx*.9, ez = dz*.9
      F.quad([x-ex,y0,z-ez],[x+ex,y0,z+ez],[x+ex,y1,z+ez],[x-ex,y1,z-ez],[dz,0,-dx],rim)
    }
  }
  const n = RIPPLE.length/2
  let ox = 0, oz = 0
  for (let i = 0; i < n; i++) { ox += RIPPLE[2*i]/n; oz += RIPPLE[2*i+1]/n }
  for (let k = 0; k < n; k++) {
    const ax = RIPPLE[2*k], az = RIPPLE[2*k+1], bx = RIPPLE[2*((k+1)%n)], bz = RIPPLE[2*((k+1)%n)+1]
    const len = Math.hypot(bx-ax,bz-az)
    if (len < 20) continue
    let nx = (bz-az)/len, nz = -(bx-ax)/len
    const mx = (ax+bx)/2, mz = (az+bz)/2
    if ((mx-ox)*nx+(mz-oz)*nz < 0) { nx = -nx; nz = -nz }
    const w = (u,y,o) => [mx+u*nz+o*nx,y,mz-u*nx+o*nz]
    const du = 10, dy = 32, y0 = at(RBASE), y1 = at(RTOP)
    const off = (uu,yy) => .3+1.4*Math.max(0,Math.sin(uu/6.5+yy/14+k))
    for (let u = -len/2; u < len/2-.1; u += du) {
      const ub = u+Math.min(du,len/2-u)*.6
      for (let y = y0; y < y1-.1; y += dy) {
        const yb = Math.min(y1,y+dy), o = off((u+ub)/2,(y+yb)/2)
        F.quad(w(u,y,off(u,y)),w(ub,y,off(ub,y)),w(ub,yb,off(ub,yb)),w(u,yb,off(u,yb)),[nx,0,nz],o > .9 ? farSteel : farShade)
      }
    }
  }
  return finish({walls:W,trim:T,detail:done(b),far:F,shapes})
}

export const ripple8 = {
  key:'ripple',name:'The rippled steel tower',
  bins:['1087485'],ids:[2096450467],center:RPLACE,radius:48,top:above(RTOP,...RPLACE),build:ripple,
  // Its far ripple is what names it from the bridge.
  budget:{far:700}
}

// ---- The exchange's temple front. ----
const EXCHANGE = ccw([-5059.6,362.8,-5101,364.8,-5100.6,343.2,-5095.8,343.2,-5097.4,320,-5060.8,318.4,-5060.1,343.6])
const ETOP = 32
const EPLACE = [-5080,342]
function exchange() {
  // Heights inside the building, from the street to its top.
  const at = inside(ETOP+1.6,...EPLACE)
  const W = new Layer(true), T = new Layer(), F = new Layer(), b = new Batch(), shapes = []
  const marble = {color:0xece6da,kind:'stone'}, shade = {color:0xc4baa8,kind:'stone',ao:.85}
  prism(W,EXCHANGE,STREET-.4,at(ETOP),paint(0xece6da,'stone'),{face:facade('home',{pitch:3.4,floor:5.2,seed:1903,family:[6,2]})})
  lid(T,[EXCHANGE],at(ETOP+1.6),paint(0x7a7280,'tar'))
  cornice(T,EXCHANGE,at(ETOP),paint(0xd8cfbe,'stone'),{out:.8,h:1.6})
  footprint(shapes,[EXCHANGE],WATER,at(ETOP+1.6))
  // The portico on Broad Street (the +z front): a podium, six columns, a
  // glass wall behind them lit at night, the entablature and pediment.
  const x0 = -5099, x1 = -5062, z = 364.4, y0 = at(3.2), cy = at(26)
  b.box((x0+x1)/2,(STREET+y0)/2,z+.6,x1-x0+2,y0-STREET,1.6,shade)
  b.quad([x0+2,y0,z+.1],[x1-2,y0,z+.1],[x1-2,cy,z+.1],[x0+2,cy,z+.1],{color:0x8aa0b4,kind:'glass',glow:-1})
  for (let k = 0; k < 6; k++) {
    const x = x0+4+k*(x1-x0-8)/5
    b.rod([x,y0,z+2.4],[x,cy,z+2.4],1.15,marble,12)
    b.box(x,y0+.4,z+2.4,2.8,.8,2.8,shade)
    b.box(x,cy+.6,z+2.4,2.9,1.2,2.9,shade)
  }
  for (const s of [-1,1]) b.box(s < 0 ? x0+.8 : x1-.8,(y0+cy)/2,z+1.8,2.4,cy-y0,3,marble)
  b.box((x0+x1)/2,cy+2.2,z+2,x1-x0+1,2.6,3.6,marble)
  b.box((x0+x1)/2,cy+3.8,z+2.3,x1-x0+2,.6,4.2,shade)
  // The pediment, its sculpture as worn shapes in the tympanum.
  const py = cy+4.1, ph = 6.5
  b.tri([x0-.5,py,z+4.3],[x1+.5,py,z+4.3],[(x0+x1)/2,py+ph,z+4.3],marble)
  b.quad([x0-.5,py,z+4.3],[x0-.5,py,z],[(x0+x1)/2,py+ph,z],[(x0+x1)/2,py+ph,z+4.3],shade)
  b.quad([(x0+x1)/2,py+ph,z+4.3],[(x0+x1)/2,py+ph,z],[x1+.5,py,z],[x1+.5,py,z+4.3],shade)
  for (let k = -5; k <= 5; k++) {
    const h = (1-Math.abs(k)/6)*ph*.8
    b.box((x0+x1)/2+k*2.6,py+h/2+.2,z+4.4,1.2,h,.6,shade)
  }
  block(shapes,(x0+x1)/2,z+1.2,(x1-x0)/2+1,1.6,WATER,y0)
  // The portico collides as drawn: columns, end piers, entablature and pediment.
  for (let k = 0; k < 6; k++) column(shapes,x0+4+k*(x1-x0-8)/5,z+2.4,y0,cy,1.15)
  for (const s of [-1,1]) block(shapes,s < 0 ? x0+.8 : x1-.8,z+1.8,1.2,1.5,y0,cy)
  block(shapes,(x0+x1)/2,z+2.15,(x1-x0)/2+1,2.15,cy,cy+4.1)
  lofted(shapes,rect((x0+x1)/2,z+2.15,(x1-x0)/2+.5,2.15),rect((x0+x1)/2,z+2.15,.3,2.15),cy+4.1,cy+4.1+6.5,1.5)
  prism(F,EXCHANGE,STREET,at(ETOP),{color:[.92,.9,.85],kind:'stone'},{cap:false})
  F.tri([x0,py,z+4.3],[x1,py,z+4.3],[(x0+x1)/2,py+ph,z+4.3],[0,0,1],paint(0xece6da,'stone'))
  return finish({walls:W,trim:T,detail:done(b),far:F,shapes})
}

export const exchange11 = {
  key:'exchange',name:'The exchange on Broad Street',
  bins:['1078981'],ids:[1000097066],center:EPLACE,radius:42,top:above(ETOP+1.6,...EPLACE),build:exchange
}
