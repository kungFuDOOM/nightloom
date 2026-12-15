// Hudson Yards: the cluster of glass towers over the rail yards west of
// Tenth Avenue. The shopping podium fills its block; the tallest tower
// rises from its north-west corner, tapering at one corner as it climbs,
// with a triangular sky terrace thrust out over the yards near its top and
// a crown that slopes away. Around it: a tower stepping back in three
// tapers under an open crown, a tower that steps down toward the river, a
// tower whose planted terraces spiral up its corners, and a tower with a
// sloped top. All of them glass, their crowns edged with light after dark.
//
// Footprints and roof heights are the data's (the podium's lot carries
// the tallest tower's 385.6 m in the data, so the podium is drawn at its
// own height and the tower on its corner).
import {Batch} from '../../world/batch.js'
import {above,inside,ccw,Layer,STREET,WATER,paint,facade,rect,prism,walls,lid,loft,box,
  block,footprint,lofted,finish,cornice,parapet,bounds} from './kit.js'

const PODIUM = ccw([-192.4,-1449.1,-192.7,-1457.9,-49.5,-1447.8,-47.5,-1380.3,-48.9,-1380.2,-47.9,-1371.5,-45.7,-1370.7,
  -46.2,-1339.2,-209.2,-1341,-208.3,-1447.5,-205.7,-1447.2,-205.5,-1452.1])
// Where it stands, for its heights.
const PLACE = [-60,-1460]
const MALL = 40
// The podium is its own building; each tower has its own heights.
const mall = inside(MALL,...PLACE)
// The tall tower on the podium's north-west corner: centre, half sizes, top.
const TALL = {x:-82,z:-1424,hx:27,hz:24,deck:335,top:385.6}
const TOWERS = {
  west:{ring:ccw([-104.2,-1533.9,-104.1,-1581,-46.2,-1580.6,-46.8,-1528.4]),top:316.7},
  north:{ring:ccw([-21.4,-1344.1,-21.5,-1437.6,25,-1437.8,25.3,-1344.5]),top:308.2},
  spiral:{ring:ccw([122.1,-1339.7,67,-1339.5,68.1,-1433.7,120.6,-1432.8,121.4,-1381.2]),top:313.6},
  south:{ring:ccw([-201.2,-1514.2,-201.1,-1467.7,-244.8,-1467.2,-244.9,-1512.8,-244.8,-1551.6,-246.2,-1551.6,-246.7,-1580.7,
    -199.3,-1580.7,-199.3,-1552.8,-201.2,-1552.8]),top:275.5}
}

const glassBlue = paint(0x5e7f9c,'glass')
const glassGreen = paint(0x5f8a8e,'glass')
const glassWarm = paint(0x8a7c94,'glass')
const stoneMull = paint(0xc9c2bc,'stone')
const steel = {color:0x9aa2b4,kind:'zinc'}
const steelDark = {color:0x3a3f58,kind:'iron'}
const edgeLight = {color:0xe8f4ff,kind:'light',glow:1.4}
const deckLit = {color:0xd6ecff,kind:'glass',glow:.8}
const leaf = {color:0x4f7d4f,kind:'leaf'}
const curtain = (seed,coat) => facade('glass',{pitch:1.5,floor:4.3,seed,coat,family:[seed%17,seed%31]})
const C1 = [.67,1.229,1.364,.139], C2 = [.819,.878,1.191,-.096], C3 = [.697,1.139,1.217,-.096], C4 = [1.24,.858,1.283,.067]

// A rectangle around centre with one corner (the south-west) cut by k.
function cut(x,z,hx,hz,k) {
  return ccw([x-hx+k,z-hz,x+hx,z-hz,x+hx,z+hz,x-hx,z+hz,x-hx,z-hz+k])
}

// A lit line along the top edges of a ring.
function edge(b,ring,y) {
  const n = ring.length/2
  for (let i = 0; i < n; i++) {
    const a = [ring[2*i],y,ring[2*i+1]], c = [ring[2*((i+1)%n)],y,ring[2*((i+1)%n)+1]]
    b.rod(a,c,.18,edgeLight,4)
  }
}

function tall(W,T,b,F,shapes) {
  const at = inside(TALL.top,TALL.x,TALL.z)
  const {x,z,hx,hz,deck,top} = TALL
  const look = curtain(2019,C1)
  // Four stretches, the south-west corner cut deeper as it climbs.
  const steps = [[MALL,130,4],[130,220,9],[220,300,14],[300,deck+8,18]]
  for (const [y0,y1,k] of steps) {
    const r = cut(x,z,hx,hz,k)
    walls(W,r,at(y0),at(y1),glassBlue,{face:look})
    lid(T,[r],at(y1),paint(0x5c5a6e,'zinc'))
    footprint(shapes,[r],at(y0),at(y1))
  }
  // The crown slopes away to the north from the deck to the top.
  const r = cut(x,z,hx,hz,18), y0 = at(deck+8)
  const lower = r, upper = ccw([x+hx-2,z-hz,x+hx,z-hz,x+hx,z+hz,x+hx-2,z+hz,x+hx-2,z-hz+1])
  loft(T,lower,upper,y0,at(top),paint(0x6f8eac,'glass',.12))
  lofted(shapes,lower,upper,y0,at(top),2.5)
  edge(b,upper,at(top)+.2)
  // The sky terrace: a glass-floored triangle out over the yards from the
  // south face, with a raked glass rail and a lit edge.
  const yd = at(deck)
  const tri = [[x-hx+12,yd,z-hz+4],[x-hx+12,yd,z+hz-14],[x-hx-22,yd,z-hz-2]]
  const [p,q,s] = tri
  b.tri(p,q,s,deckLit)
  b.tri(s,q,p,{color:0x2e3448,kind:'iron'})
  for (const [a,c] of [[q,s],[s,p]]) {
    b.rod([a[0],yd-.6,a[2]],[c[0],yd-.6,c[2]],.6,steelDark,4)
    b.quad([a[0],yd,a[2]],[c[0],yd,c[2]],[c[0]+.4,yd+2.4,c[2]-.4],[a[0]+.4,yd+2.4,a[2]-.4],{color:0xbfe2f0,kind:'glass',glow:.3})
    b.rod([a[0]+.4,yd+2.4,a[2]-.4],[c[0]+.4,yd+2.4,c[2]-.4],.08,edgeLight,4)
  }
  // Its floor as a few boxes along the triangle.
  for (let i = 0; i < 6; i++) {
    const t = (i+.5)/6, wx = p[0]+(s[0]-p[0])*t
    const za = p[2]+(s[2]-p[2])*t, zb = q[2]+(s[2]-q[2])*t
    shapes.push({x:wx,y:yd-.4,z:(za+zb)/2,w:Math.abs(s[0]-p[0])/6,h:.8,d:Math.abs(zb-za),yaw:0,tag:'building',grip:true})
  }
  prism(F,rect(x,z,hx,hz),at(MALL),at(deck+8),{color:[.42,.55,.68],kind:'glass'})
  loft(F,cut(x,z,hx,hz,18),upper,at(deck+8),at(top),{color:[.5,.62,.75],kind:'glass',glow:.6})
}

function tapered(W,T,b,F,shapes,{ring,top}) {
  const at = inside(top,...PLACE)
  const look = curtain(2019*3,C2)
  const {cx,cz,x0,x1,z0,z1} = bounds(ring)
  const hx = (x1-x0)/2, hz = (z1-z0)/2
  const steps = [[0,top*.45,0],[top*.45,top*.75,2.5],[top*.75,top-14,5]]
  for (const [y0,y1,k] of steps) {
    const r = rect(cx,cz,hx-k,hz-k)
    walls(W,r,y0 ? at(y0) : STREET-.4,at(y1),glassWarm,{face:look})
    lid(T,[r],at(y1),paint(0x6e6476,'zinc'))
    block(shapes,cx,cz,hx-k,hz-k,WATER,at(y1))
    // Stone fins up the corners.
    for (const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]])
      b.box(cx+sx*(hx-k),(at(y0)+at(y1))/2,cz+sz*(hz-k),1.2,at(y1)-at(y0),1.2,{color:0xd8d0c8,kind:'stone'})
  }
  // The open crown: a frame of fins and beams round the last floors.
  const y0 = at(top-14), y1 = at(top), k = 5
  for (let i = 0; i <= 8; i++) for (const s of [-1,1]) {
    const u = -1+i/4
    b.box(cx+u*(hx-k),(y0+y1)/2,cz+s*(hz-k),.8,y1-y0,.8,steel)
    b.box(cx+s*(hx-k),(y0+y1)/2,cz+u*(hz-k),.8,y1-y0,.8,steel)
  }
  for (const y of [y0+5,y1-.5]) edge(b,rect(cx,cz,hx-k,hz-k),y)
  lid(T,[rect(cx,cz,hx-k-1,hz-k-1)],y0+.3,paint(0x5e5868,'zinc'))
  block(shapes,cx,cz,hx-k,hz-k,WATER,y1)
  prism(F,rect(cx,cz,hx-2,hz-2),STREET,at(top),{color:[.55,.5,.6],kind:'glass'},{glow:[0,.5]})
}

function stepped(W,T,b,F,shapes,{ring,top},toward) {
  const at = inside(top,...PLACE)
  // Setbacks on the river side as it rises.
  const look = curtain(2021,C3)
  const {cx,cz,x0,x1,z0,z1} = bounds(ring)
  const hx = (x1-x0)/2, hz = (z1-z0)/2
  const steps = [[0,top*.5,0],[top*.5,top*.8,12],[top*.8,top,24]]
  for (const [y0,y1,cutz] of steps) {
    // Cut from the west (-z) side.
    const r = rect(cx,cz+cutz/2,hx,hz-cutz/2)
    walls(W,r,y0 ? at(y0) : STREET-.4,at(y1),glassGreen,{face:look})
    lid(T,[r],at(y1),paint(0x5c6668,'zinc'))
    parapet(T,r,at(y1),1.2,{color:[.75,.8,.82],kind:'glass'})
    block(shapes,cx,cz+cutz/2,hx,hz-cutz/2,WATER,at(y1))
    edge(b,r,at(y1)+1.25)
  }
  prism(F,rect(cx,cz,hx,hz),STREET,at(top*.5),{color:[.4,.56,.58],kind:'glass'})
  prism(F,rect(cx,cz+12,hx,hz-12),at(top*.5),at(top),{color:[.4,.56,.58],kind:'glass'},{glow:[0,.5]})
}

function spiral(W,T,b,F,shapes,{ring,top}) {
  const at = inside(top,...PLACE)
  // Stretches of glass that step in at alternating corners, each step a
  // planted terrace.
  const look = curtain(2022,C4)
  const {cx,cz,x0,x1,z0,z1} = bounds(ring)
  const hx = (x1-x0)/2, hz = (z1-z0)/2
  const n = 6, corners = [[-1,-1],[1,-1],[1,1],[-1,1]]
  let rx0 = cx-hx, rx1 = cx+hx, rz0 = cz-hz, rz1 = cz+hz, y0 = STREET-.4
  for (let i = 0; i < n; i++) {
    const y1 = at(top*(i+1)/n)
    const r = ccw([rx0,rz0,rx1,rz0,rx1,rz1,rx0,rz1])
    walls(W,r,y0,y1,glassBlue,{face:look})
    lid(T,[r],y1,leaf)
    block(shapes,(rx0+rx1)/2,(rz0+rz1)/2,(rx1-rx0)/2,(rz1-rz0)/2,WATER,y1)
    // The next stretch gives up a corner strip for this one's terrace.
    const [sx,sz] = corners[i%4], step = 3.2
    if (i%2) { if (sx < 0) rx0 += step; else rx1 -= step } else { if (sz < 0) rz0 += step; else rz1 -= step }
    // Planters along the terrace edge.
    if (i < n-1) for (const [a,c] of [[[rx0,rz0],[rx1,rz0]],[[rx1,rz0],[rx1,rz1]],[[rx1,rz1],[rx0,rz1]],[[rx0,rz1],[rx0,rz0]]])
      b.rod([a[0],y1+.4,a[1]],[c[0],y1+.4,c[1]],.5,leaf,4)
    y0 = y1
  }
  edge(b,ccw([rx0,rz0,rx1,rz0,rx1,rz1,rx0,rz1]),at(top)+.2)
  prism(F,rect(cx,cz,hx-4,hz-4),STREET,at(top),{color:[.42,.55,.68],kind:'glass'},{glow:[0,.5]})
}

function sloped(W,T,b,F,shapes,{ring,top}) {
  const at = inside(top,...PLACE)
  const look = curtain(2016,C2)
  walls(W,ring,STREET-.4,at(top-22),glassBlue,{face:look})
  footprint(shapes,[ring],WATER,at(top-22))
  const {cx,cz,x0,x1,z0,z1} = bounds(ring)
  // The top slopes up toward the south-west.
  const base = rect(cx,cz,(x1-x0)/2,(z1-z0)/2), ridge = ccw([x0,z0,x0+3,z0,x0+3,z1,x0,z1])
  lid(T,[ring],at(top-22),paint(0x5c5a6e,'zinc'))
  loft(T,base,ridge,at(top-22),at(top),paint(0x6f8eac,'glass',.12))
  lofted(shapes,base,ridge,at(top-22),at(top),2)
  edge(b,ridge,at(top)+.2)
  prism(F,base,STREET,at(top-22),{color:[.42,.55,.68],kind:'glass'})
  loft(F,base,ridge,at(top-22),at(top),{color:[.5,.62,.75],kind:'glass',glow:.6})
}

export function build() {
  const W = new Layer(true), T = new Layer(), F = new Layer(), b = new Batch()
  const shapes = []
  // The podium: glass over stone bands, a roof garden.
  prism(W,PODIUM,STREET-.4,mall(MALL),glassWarm,{face:facade('glass',{pitch:3,floor:5,seed:7,coat:C4,family:[2,5]})})
  lid(T,[PODIUM],mall(MALL)+.02,leaf)
  for (const y of [8,18,28]) cornice(T,PODIUM,mall(y),stoneMull,{out:.4,h:.9})
  cornice(T,PODIUM,mall(MALL),stoneMull,{out:.6,h:1.2})
  footprint(shapes,[PODIUM],WATER,mall(MALL))
  prism(F,rect(-127,-1398,80,58),STREET,mall(MALL),{color:[.5,.47,.56],kind:'glass'})
  tall(W,T,b,F,shapes)
  tapered(W,T,b,F,shapes,TOWERS.west)
  stepped(W,T,b,F,shapes,TOWERS.north)
  spiral(W,T,b,F,shapes,TOWERS.spiral)
  sloped(W,T,b,F,shapes,TOWERS.south)
  const detail = b.geometry()
  detail.computeBoundingBox()
  detail.computeBoundingSphere()
  return finish({walls:W,trim:T,detail,far:F,shapes})
}

export const hudson = {
  key:'hudson',
  name:'Hudson Yards',
  bins:['1088961','1091590','1090274','1090122','1089411'],
  ids:[66794941,1171167041,3433310158,3384385562,4210760797],
  center:PLACE,
  radius:240,
  top:above(TALL.top,TALL.x,TALL.z),
  budget:{far:200},
  build
}
