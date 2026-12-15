// The High Line: the old freight viaduct turned park, nine metres over the
// street from Gansevoort Street up the west side to 30th Street, then
// round the rail yards along 30th to the river and north to 34th Street.
// Riveted steel girders on paired columns carry a concrete deck: a plank
// path between planting beds where the old rails still show through the
// grasses, trees, benches, the steel railing with its low lights that come
// on after dark, and stairs down at the ends and at 30th Street, with the
// short spur over 30th toward Tenth Avenue.
//
// It is long, so it is drawn in stretches of a few hundred metres, each its
// own entry, shown near while the player is near it.
import {Batch} from '../../world/batch.js'
import {Layer,STREET,paint,finish} from './kit.js'

// The viaduct is not a building: its deck stays at its real height over the
// street, under the lifted roofs either side.
const at = h => STREET+h
const DECK = 9.1, SLAB = 1.4
// The route, south to north: [x, z, width]. Gansevoort Street to the bend at
// 30th Street follows the park's outline; the rail yards stretch beyond.
const ROUTE = [
  [-1795,-1189,9],[-1712,-1220,10],[-1576,-1265,11],[-1503,-1294,11],[-1437,-1301,10],[-1371,-1302,10],
  [-1317,-1319,10],[-1269,-1357,11],[-1225,-1371,10],[-1130,-1375,10],[-650,-1377,10],[-391,-1378,10],
  [-343,-1381,11],[-305,-1400,12],[-280,-1425,12],[-266,-1460,10],[-264,-1600,9],[-262,-1835,9],
  [-250,-1858,9],[-225,-1866,9],[25,-1866,9],[42,-1852,9],[47,-1660,9]
]
// Where the yards stretch starts: its beds grow wild and gold.
const YARDS = 15
const SPUR = [[-281,-1368,14],[-274,-1300,14]]
const STRETCH = 300

const steel = {color:0x3f4a4a,kind:'iron'}
const steelLight = {color:0x56625f,kind:'iron'}
const rivet = {color:0x2c3434,kind:'iron',ao:.8}
const concrete = {color:0xb8b0a6,kind:'stone'}
const planks = {color:0xcfc6b8,kind:'stone'}
const seam = {color:0x8d857c,kind:'stone',ao:.85}
const bed = {color:0x4f6b3e,kind:'leaf'}
const bedWild = {color:0x9a8a4a,kind:'leaf'}
const grass = [{color:0x4e6e3a,kind:'leaf'},{color:0x66803e,kind:'leaf'},{color:0x7a7a44,kind:'leaf'},{color:0x6e5a7c,kind:'leaf'}]
const rust = {color:0x7a4a32,kind:'iron'}
const wood = {color:0x9c6e48,kind:'wood'}
const bark = {color:0x5a4434,kind:'wood'}
const canopy = [{color:0x5d8a4a,kind:'leaf'},{color:0x7d9a4a,kind:'leaf'},{color:0xb07a3a,kind:'leaf'}]
const glowStrip = {color:0xffd9a0,kind:'light',glow:-1.6}
const lamp = {color:0xfff0d0,kind:'light',glow:-2}

function rng(seed) {
  let s = seed >>> 0
  return () => (s = (s*1664525+1013904223) >>> 0)/4294967296
}

// Cut the route into stretches of about STRETCH metres; each piece keeps
// its index on the route so the yards are known.
function stretches(route) {
  const out = []
  let cur = [route[0].concat(0)], run = 0
  for (let i = 1; i < route.length; i++) {
    let [ax,az] = cur.at(-1), [bx,bz,w] = route[i]
    let len = Math.hypot(bx-ax,bz-az)
    while (run+len > STRETCH*1.15) {
      const t = (STRETCH-run)/len
      const p = [ax+(bx-ax)*t,az+(bz-az)*t,w,i]
      cur.push(p)
      out.push(cur)
      cur = [p]
      ;[ax,az] = p
      len = Math.hypot(bx-ax,bz-az)
      run = 0
    }
    run += len
    cur.push([bx,bz,w,i])
  }
  out.push(cur)
  return out
}

// One straight piece of viaduct from a to b, in a frame along it.
function piece(b,F,shapes,a,c,r,{start,end,wild}) {
  const dx = c[0]-a[0], dz = c[1]-a[1], len = Math.hypot(dx,dz), w = Math.min(a[2],c[2])
  if (len < .5) return
  const yaw = Math.atan2(dx,dz), top = at(DECK)
  // Joints overlap into the bends.
  const z0 = start ? 0 : -w*.35, z1 = len+(end ? 0 : w*.35), L = z1-z0, zm = (z0+z1)/2
  b.push(a[0],0,a[1],yaw)
  // The slab and its soffit, the edge girders with rivet lines.
  b.box(0,top-SLAB/2,zm,w-.6,SLAB,L,concrete)
  for (const s of [-1,1]) {
    b.box(s*(w/2-.2),top-1.4,zm,.4,3,L,steel)
    b.box(s*(w/2-.02),top-.2,zm,.12,.25,L,rivet)
    b.box(s*(w/2-.02),top-2.6,zm,.12,.25,L,rivet)
    // Railing: posts, a top rail and a mid rail, lights under the rail.
    for (let z = z0+1.2; z < z1; z += 2.6) b.box(s*(w/2-.3),top+.55,z,.08,1.1,.08,steelLight)
    b.box(s*(w/2-.3),top+1.12,zm,.14,.08,L,steelLight)
    b.box(s*(w/2-.3),top+.55,zm,.05,.05,L,steelLight)
    b.box(s*(w/2-.42),top+.95,zm,.06,.06,L,glowStrip)
    // Planting beds along each side, the path down the middle.
    const bw = Math.max(1.2,(w-4.4)/2)
    b.box(s*(w/2-.4-bw/2),top+.18,zm,bw,.36,L,wild ? bedWild : bed)
    // The old rails, rust among the plants.
    for (const o of [-.7,.7]) b.box(s*(w/2-.4-bw/2)+o,top+.4,zm,.08,.1,L,rust)
  }
  // Plank path with seams across it.
  b.box(0,top+.03,zm,w-2*Math.max(1.2,(w-4.4)/2)-.8,.06,L,planks)
  for (let z = z0+.8; z < z1; z += 3) b.quad([-1.6,top+.07,z],[1.6,top+.07,z],[1.6,top+.07,z+.08],[-1.6,top+.07,z+.08],seam)
  // Grass tufts, trees, benches, low lamps.
  for (let z = z0+.8; z < z1-.8; z += 1.3) for (const s of [-1,1]) {
    if (r() < .3) continue
    const x = s*(w/2-1-r()*1.6), st = grass[Math.floor(r()*grass.length)]
    // A clump: a few thin blades leaning out from one root.
    for (let k = 0; k < 3; k++) {
      const a = r()*Math.PI, h = .35+r()*.5, q = .06+r()*.06, lean = (r()-.5)*.4
      const c = Math.cos(a), sn = Math.sin(a)
      b.tri([x-q*c,top+.36,z-q*sn],[x+q*c,top+.36,z+q*sn],[x+lean*sn,top+.36+h,z-lean*c],st)
    }
  }
  const trees = []
  for (let z = z0+6+r()*10; z < z1-3; z += 18+r()*18) {
    const s = r() < .5 ? -1 : 1, x = s*(w/2-1.4), h = 3+r()*2.5
    b.rod([x,top+.3,z],[x,top+h,z],.12,bark,5)
    const rx = 1.4+r()*.6, rz = 1.4+r()*.6
    b.sphere(x,top+h+.6,z,rx,1.2,rz,canopy[Math.floor(r()*canopy.length)],6,4)
    trees.push([x,z,h,Math.min(rx,rz)])
  }
  for (let z = z0+10+r()*8; z < z1-3; z += 30+r()*16) {
    const s = r() < .5 ? -1 : 1, x = s*1.9
    b.box(x,top+.42,z,.6,.08,2.4,wood)
    b.box(x+s*.28,top+.7,z,.08,.5,2.4,wood)
    for (const o of [-.9,.9]) b.box(x,top+.2,z+o,.5,.4,.1,steel)
  }
  for (let z = z0+4; z < z1; z += 14) b.box(-1.8,top+.35,z,.18,.7,.18,lamp)
  // Paired columns with a cross girder under the deck.
  for (let z = (start ? 1.5 : 9); z < len-(end ? 1.5 : 3); z += 18) {
    for (const s of [-1,1]) b.box(s*(w/2-1),(STREET+top-SLAB)/2,z,.8,top-SLAB-STREET,.8,steel)
    b.box(0,top-SLAB-.6,z,w-.6,1.2,.6,steel)
  }
  b.pop()
  // Colliders: the deck, the two railings, the edge girders below the
  // deck, and the columns with their cross girders, as drawn.
  const ca = Math.cos(yaw), sa = Math.sin(yaw)
  const world = (u,v) => [a[0]+u*ca+v*sa,a[1]-u*sa+v*ca]
  const [mx,mz] = world(0,zm)
  shapes.push({x:mx,y:top-SLAB/2,z:mz,w,h:SLAB,d:L,yaw,tag:'building',grip:true})
  for (const s of [-1,1]) {
    const [rx,rz] = world(s*(w/2-.3),zm)
    shapes.push({x:rx,y:top+.6,z:rz,w:.3,h:1.2,d:L,yaw,tag:'building',grip:true})
    const [gx,gz] = world(s*(w/2-.2),zm)
    shapes.push({x:gx,y:top-1.4,z:gz,w:.4,h:3,d:L,yaw,tag:'building',grip:true})
  }
  // The trees: a trunk, and the crown as a round mass a little inside it.
  for (const [u,v,h,cr] of trees) {
    const [tx,tz] = world(u,v)
    shapes.push({x:tx,y:top+(h+.3)/2,z:tz,r:.15,w:.3,d:.3,h:h-.3,yaw:0,tag:'building',grip:true})
    shapes.push({x:tx,y:top+h+.6,z:tz,r:cr*.9,w:cr*1.8,d:cr*1.8,h:2,yaw:0,tag:'building',grip:true})
  }
  for (let z = (start ? 1.5 : 9); z < len-(end ? 1.5 : 3); z += 18) for (const s of [-1,1]) {
    const [cx,cz] = world(s*(w/2-1),z)
    shapes.push({x:cx,y:(STREET+top-SLAB)/2,z:cz,w:.8,h:top-SLAB-STREET,d:.8,yaw,tag:'building',grip:true})
    if (s > 0) {
      const [gx,gz] = world(0,z)
      shapes.push({x:gx,y:top-SLAB-.6,z:gz,w:w-.6,h:1.2,d:.6,yaw,tag:'building',grip:true})
    }
  }
  // Far: the deck as one lit-edged box.
  F.box(mx,top-2,mz,w,2.4,L,paint(0x4a5450,'iron'),yaw)
}

// A stair down from the deck to the street, along local +z from (x, z).
function stair(b,shapes,x,z,yaw) {
  const top = at(DECK), n = 18, run = .32*n
  b.push(x,0,z,yaw)
  for (let i = 0; i < n; i++) {
    const y = top-(i+1)*(top-STREET)/n
    b.box(0,y,(i+.5)*.32,2.4,.18,.34,concrete)
  }
  for (const s of [-1,1]) {
    b.line([[s*1.25,top+1,0],[s*1.25,STREET+1,run]],.05,steelLight,4)
    b.box(s*1.3,(top+STREET)/2-.5,run/2,.12,1.4,run+.4,steel,0)
  }
  b.box(0,(STREET+top)/2-1.4,run,.5,top-STREET-2.4,.5,steel)
  b.pop()
  const c = Math.cos(yaw), s = Math.sin(yaw)
  for (let k = 0; k < 3; k++) {
    const v = (k+.5)*run/3, y = top-(k+.5)*(top-STREET)/3
    shapes.push({x:x+v*s,y:(STREET+y)/2-.5,z:z+v*c,w:2.4,h:y-STREET+1,d:run/3,yaw,tag:'building',grip:true})
  }
}

function makeBuild(pts,k,last) {
  return () => {
    const b = new Batch(), F = new Batch(), shapes = []
    const r = rng(1934+k*77)
    for (let i = 0; i < pts.length-1; i++) {
      piece(b,F,shapes,pts[i],pts[i+1],r,{start:k === 0 && i === 0,end:last && i === pts.length-2,wild:pts[i+1][3] > YARDS})
    }
    if (k === 0) {
      const [ax,az] = ROUTE[0], [bx,bz] = ROUTE[1]
      stair(b,shapes,ax+3,az-1,Math.atan2(ax-bx,az-bz))
    }
    if (last) {
      const [ax,az] = ROUTE.at(-2), [bx,bz] = ROUTE.at(-1)
      stair(b,shapes,bx,bz,Math.atan2(bx-ax,bz-az))
    }
    // The spur over 30th Street, off the bend.
    if (pts.some(p => p[3] === 13)) piece(b,F,shapes,SPUR[0],SPUR[1],r,{end:true})
    const detail = b.geometry(), far = F.geometry()
    detail.computeBoundingBox()
    detail.computeBoundingSphere()
    far.computeBoundingBox()
    far.computeBoundingSphere()
    return finish({detail,far,shapes})
  }
}

export const highline = stretches(ROUTE).map((pts,k,all) => {
  const span = pts.some(p => p[3] === 13) ? pts.concat(SPUR) : pts
  const xs = span.map(p => p[0]), zs = span.map(p => p[1])
  const cx = (Math.min(...xs)+Math.max(...xs))/2, cz = (Math.min(...zs)+Math.max(...zs))/2
  const mid = pts[Math.floor(pts.length/2)]
  return {
    key:'highline-'+(k+1),
    name:'The High Line',
    adds:true,
    bins:[],
    ids:[],
    center:[cx,cz],
    at:[mid[0],mid[1]],
    radius:Math.hypot(Math.max(...xs)-cx,Math.max(...zs)-cz)+30,
    top:at(DECK+1.2),
    budget:{far:200},
    build:makeBuild(pts,k,k === all.length-1)
  }
})
