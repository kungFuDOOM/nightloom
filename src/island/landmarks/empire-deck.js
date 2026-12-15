// The Empire State Building's top, close up, where the island starts: the
// 86th floor terrace with its inlaid paving, its deco parapet and bronze
// rail, coin viewers and lanterns; the observatory's glazed bays between
// stone piers under a chevron frieze; the floodlights on the terraces
// below; and the mast's fluted drums, stepped wings, lantern, ribbed cap
// and antenna with its beacons. Drawn with the city's own batch and its
// summit palette, in a frame at the terrace's centre and floor.
import {Matrix4} from 'three'
import {Batch} from '../../world/batch.js'
import {brass,copper,ink,pearl} from '../../world/uptown/summit/trim.js'
import {visitors} from './empire-dress.js'

const stone = {color:0xdcc3a2,kind:'stone'}
const stoneLit = {color:0xffdcb0,kind:'stone',glow:.45}
const stoneShade = {color:0xa98f78,kind:'stone',ao:.8}
const paving = {color:0x8c7c82,kind:'stone',ao:.92}
const paveDark = {color:0x5b4b5c,kind:'stone',ao:.85}
const seam = {color:0x463848,kind:'stone',ao:.8}
const bronze = {color:0x9a6450,kind:'iron'}
const bronzeDark = {color:0x4a3440,kind:'iron'}
const viewerGreen = {color:0x3f6e66,kind:'iron'}
const glassLit = {color:0xffd9a0,kind:'glass',glow:.9}
const glassCool = {color:0x9fc4d8,kind:'glass',glow:.35}
const lantern = {color:0xffcf8a,kind:'ceramic',glow:1.3}
const gold = {color:0xffd47a,kind:'paint',glow:1.2}
const goldDeep = {color:0xe89a40,kind:'paint',glow:.7}
const goldPale = {color:0xfff0c8,kind:'paint',glow:1.5}
const steel = {color:0x3a3550,kind:'iron'}
// The mast close up: aluminium with gilt lines, lit only after dark.
const mastPale = {color:0x6e6b84,kind:'zinc'}
const mastSteel = {color:0x4e4b62,kind:'zinc'}
const mastGilt = {color:0xffc65a,kind:'paint',glow:.9}
const red = {color:0xff5a3a,kind:'light',glow:1.8}
const flood = {color:0xfff0d0,kind:'light',glow:1.6}

// Runs fn(b,len) once per edge of a ring (counter-clockwise, flat x,z
// pairs, relative to the frame), with the edge's middle at the origin,
// local +x along the edge and local +z outward.
function edges(b,ring,fn) {
  const n = ring.length/2
  for (let k = 0; k < n; k++) {
    const ax = ring[2*k], az = ring[2*k+1], bx = ring[2*((k+1)%n)], bz = ring[2*((k+1)%n)+1]
    const len = Math.hypot(bx-ax,bz-az)
    if (len < .1) continue
    const nx = (bz-az)/len, nz = -(bx-ax)/len
    b.push((ax+bx)/2,0,(az+bz)/2,Math.atan2(nx,nz))
    fn(b,len,k)
    b.pop()
  }
}
const flatQuad = (b,x0,z0,x1,z1,y,st) => b.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],st)

// A coin viewer on its post, facing local +z.
function viewer(b) {
  b.rod([0,0,0],[0,.12,0],.24,bronzeDark,8,.2)
  b.rod([0,.12,0],[0,.95,0],.09,viewerGreen,8,.07)
  b.rod([0,.95,0],[0,1.06,0],.11,brass,8,.13)
  b.box(0,1.2,0,.5,.24,.34,viewerGreen)
  b.box(0,1.33,-.02,.44,.06,.4,viewerGreen)
  for (const s of [-1,1]) {
    b.rod([s*.11,1.22,.15],[s*.11,1.22,.3],.07,brass,7,.085)
    b.rod([s*.11,1.22,-.16],[s*.11,1.22,-.24],.05,ink,6)
  }
  b.box(.27,1.18,0,.05,.18,.12,brass)
}

// A lantern on a bracket, facing local +z.
function wallLamp(b,y) {
  b.box(0,y,.12,.12,.12,.25,bronzeDark)
  b.rod([0,y+.05,.25],[0,y+.55,.32],.17,lantern,6,.13)
  b.rod([0,y+.55,.32],[0,y+.68,.32],.2,bronze,6,.05)
}

// A floodlight on the terrace below, aimed up the wall behind it.
function floodlight(b) {
  b.box(0,.15,0,.7,.3,.5,bronzeDark)
  b.push(0,.32,0)
  b.push(new Matrix4().makeRotationX(-.5))
  b.box(0,.18,0,.55,.36,.5,steel)
  b.box(0,.18,-.26,.46,.28,.03,flood)
  b.pop()
  b.pop()
}

export function deck({hx,hz,cut,ox,oz,top},lower) {
  const b = new Batch()
  const ring = chamfered(hx,hz,cut), obs = chamfered(ox,oz,0)

  // The paving: a dark border inside the parapet with a brass line, slabs
  // in courses, and a chevron inlay in front of each door.
  edges(b,ring,(b,len) => {
    const w = len/2
    flatQuad(b,-w,-1.1,w,-.45,.02,paveDark)
    flatQuad(b,-w,-1.0,w,-.9,.03,brass)
    flatQuad(b,-w,-.62,w,-.56,.03,copper)
  })
  for (let x = -hx+1.5; x < hx-1; x += 1.6) {
    if (Math.abs(x) > ox) flatQuad(b,x-.025,-hz+1.1,x+.025,hz-1.1,.025,seam)
  }
  for (let z = -hz+1.5; z < hz-1; z += 1.6) if (Math.abs(z) > oz) flatQuad(b,-hx+1.1,z-.025,hx-1.1,z+.025,.025,seam)
  for (const [sx,sz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    b.push(sx*ox,0,sz*oz,Math.atan2(sx,sz))
    for (let i = 0; i < 4; i++) {
      const d = .5+i*.75, w = 2.2-i*.4
      b.quad([-w,.035,d],[0,.035,d+.6],[0,.035,d+1],[-w,.035,d+.4],i%2 ? brass : paveDark)
      b.quad([0,.035,d+.6],[w,.035,d],[w,.035,d+.4],[0,.035,d+1],i%2 ? brass : paveDark)
    }
    b.pop()
  }

  // A compass star inlaid in brass on each end walk, where the city is
  // first seen from.
  for (const sx of [-1,1]) {
    const cx = sx*(hx+ox)/2, R = Math.min(2,(hx-ox)/2-.3)
    for (let i = 0; i < 16; i++) {
      const a0 = i*Math.PI/8, a1 = (i+1)*Math.PI/8, long = i%2 === 0
      const r0 = long ? R : R*.42, r1 = long ? R*.42 : R
      b.tri([cx,.04,0],[cx+r1*Math.cos(a1),.04,r1*Math.sin(a1)],[cx+r0*Math.cos(a0),.04,r0*Math.sin(a0)],
        i%4 < 2 ? brass : copper)
    }
    for (let i = 0; i < 32; i++) {
      const a0 = i*Math.PI/16, a1 = (i+1)*Math.PI/16, r0 = R*.98, r1 = R*1.08
      b.quad([cx+r0*Math.cos(a0),.035,r0*Math.sin(a0)],[cx+r0*Math.cos(a1),.035,r0*Math.sin(a1)],
        [cx+r1*Math.cos(a1),.035,r1*Math.sin(a1)],[cx+r1*Math.cos(a0),.035,r1*Math.sin(a0)],brass)
    }
  }

  // The parapet: stone with a moulded coping, pilasters, a bronze rail on
  // curved brackets that lean in over the walk.
  edges(b,ring,(b,len) => {
    const w = len/2
    b.box(0,.5,-.25,len,1,.5,stone)
    b.box(0,1.04,-.25,len+.1,.08,.62,stoneShade)
    b.box(0,1.11,-.25,len+.06,.06,.54,stoneLit)
    const count = Math.max(1,Math.round(len/2.6))
    for (let i = 0; i <= count; i++) {
      const x = -w+i*len/count
      b.box(x,.62,-.54,.34,1.24,.12,stoneShade)
      b.box(x,1.24,-.27,.4,.16,.62,stone)
      // A bracket: up and in, then the rail.
      b.line([[x,1.3,-.3],[x,1.62,-.38],[x,1.86,-.62]],.025,bronze,5)
    }
    b.rod([-w,1.62,-.38],[w,1.62,-.38],.03,bronze,6)
    b.rod([-w,1.86,-.62],[w,1.86,-.62],.035,brass,6)
  })

  // Viewers along the long sides, back from the lip.
  for (const sz of [-1,1]) for (const x of [-hx*.55,0,hx*.55]) {
    if (sz < 0 && x === 0) continue
    b.push(x,0,sz*(hz-1.6),sz > 0 ? 0 : Math.PI)
    viewer(b)
    b.pop()
  }
  for (const sx of [-1,1]) for (const z of [-oz*.9,-3.4,3.4,oz*.9]) {
    b.push(sx*(hx-1.6),0,z,Math.atan2(sx,0))
    viewer(b)
    b.pop()
  }

  // People at the rail, looking out over the city.
  visitors(b,[[-hx*.3,hz-1.05,0],[-hx*.3+.7,hz-1.1,0],[hx*.32,hz-1.05,0],[hx*.78,hz-1.2,.3],
    [-hx*.75,-hz+1.05,Math.PI],[hx*.25,-hz+1.1,Math.PI],[hx*.25-.65,-hz+1.05,Math.PI],
    [hx-1.05,-oz*.45,Math.PI/2],[hx-1.05,oz*.2,Math.PI/2],[-hx+1.05,oz*.55,-Math.PI/2],[-hx+1.1,-oz*.1,-Math.PI/2]])

  // The observatory's walls: stone piers, glazed bays with bronze mullions
  // lit from within, a door in the middle of each face, a chevron frieze
  // and a projecting cornice; lanterns on the piers.
  const h = top
  edges(b,obs,(b,len) => {
    const w = len/2, bays = Math.max(3,Math.round(len/2.4)) | 1
    const pitch = len/bays
    for (let i = 0; i <= bays; i++) {
      const x = -w+i*pitch
      b.box(x,h/2,.1,.7,h,.3,stone)
      if (i > 0 && i < bays && i%2 === 0) wallLamp(b,2.4)
    }
    for (let i = 0; i < bays; i++) {
      const x = -w+(i+.5)*pitch, door = i === (bays-1)/2
      const gw = pitch-.75
      if (door) {
        b.quad([x-gw/2,0,.02],[x+gw/2,0,.02],[x+gw/2,2.7,.02],[x-gw/2,2.7,.02],bronzeDark)
        b.quad([x-gw/2+.15,.1,.04],[x-.05,.1,.04],[x-.05,2.55,.04],[x-gw/2+.15,2.55,.04],glassLit)
        b.quad([x+.05,.1,.04],[x+gw/2-.15,.1,.04],[x+gw/2-.15,2.55,.04],[x+.05,2.55,.04],glassLit)
        b.box(x,2.9,.35,gw+.6,.18,.8,bronze)
        b.quad([x-gw/2,3.1,.02],[x+gw/2,3.1,.02],[x+gw/2,h-1.3,.02],[x-gw/2,h-1.3,.02],glassCool)
      } else {
        b.quad([x-gw/2,.5,.02],[x+gw/2,.5,.02],[x+gw/2,h-1.3,.02],[x-gw/2,h-1.3,.02],glassLit)
        b.box(x,.25,.06,gw,.5,.12,stoneShade)
      }
      for (const y of [2.3,4.2]) b.box(x,y,.06,gw,.07,.06,bronze)
      b.box(x,(h-1.3)/2+.25,.06,.06,h-1.8,.06,bronze)
    }
    // The frieze: alternating chevrons in brass and dark stone.
    b.box(0,h-.65,.08,len,1.3,.2,stoneShade)
    const n = Math.round(len/.8)
    for (let i = 0; i < n; i++) {
      const x = -w+(i+.5)*len/n, s = len/n*.5
      b.tri([x-s,h-1.2,.19],[x+s,h-1.2,.19],[x,h-.25,.19],i%2 ? brass : copper)
    }
    b.box(0,h+.1,.25,len+.5,.25,.7,stone)
    b.box(0,h+.3,.2,len+.3,.15,.6,stoneLit)
  })

  // Floodlights on each lower terrace, aimed at the walls of the tier
  // above it (hx, hz: that tier's half sizes; y: the terrace, from here).
  for (const t of lower) for (const [sx,sz] of [[1,0],[-1,0],[0,1],[0,-1]]) for (const f of [-.6,0,.6]) {
    const x = sx ? sx*(t.hx+1.3) : f*t.hx, z = sz ? sz*(t.hz+1.3) : f*t.hz
    b.push(x,t.y,z,Math.atan2(sx,sz))
    floodlight(b)
    b.pop()
  }
  return b
}

// The mast in the same frame (its foot on the observatory's roof).
export function mast(b,{y0,drums,lantern,cap}) {
  for (const [i,d] of drums.entries()) {
    const r = d.r, y1 = d.y1
    // Fluted ribs standing off each chamfered face.
    const n = 24
    for (let k = 0; k < n; k++) {
      const a = (k+.5)*Math.PI*2/n
      const x = Math.cos(a)*(r+.12), z = Math.sin(a)*(r+.12)
      b.box(x,(d.y0+y1)/2,z,.32,y1-d.y0-.6,.32,k%2 ? mastPale : mastGilt,-a)
    }
    // Bands at the joints.
    b.rod([0,y1-.5,0],[0,y1,0],r+.5,mastSteel,16,r+.35)
    // The stepped wings.
    for (let k = 0; k < 4; k++) {
      const a = k*Math.PI/2
      b.push(0,0,0,a)
      for (let s = 0; s < 3; s++) {
        const reach = r+1.6-s*.55, h = (y1-d.y0)*(.95-.22*s)
        b.box(0,d.y0+h/2,reach-.4,.7-.12*s,h,1.2,s%2 ? mastGilt : mastPale)
      }
      b.pop()
    }
  }
  // The lantern's windows, then the ribbed cap.
  const [l0,l1,lr] = lantern
  for (let k = 0; k < 16; k++) {
    const a = k*Math.PI/8
    b.box(Math.cos(a)*lr,(l0+l1)/2,Math.sin(a)*lr,.35,l1-l0,.35,mastSteel,-a)
  }
  const [c0,c1,cr0,cr1] = cap
  for (let k = 0; k < 8; k++) {
    const a = (k+.5)*Math.PI/4
    b.line([[Math.cos(a)*cr0,c0,Math.sin(a)*cr0],[Math.cos(a)*(cr0+cr1)*.55,(c0+c1)/2+1,Math.sin(a)*(cr0+cr1)*.55],
      [Math.cos(a)*cr1,c1,Math.sin(a)*cr1]],.18,mastGilt,5)
  }
  // The antenna: platforms, dishes, beacons.
  for (const [y,w] of [[c1+4,3.6],[c1+11,2.6],[c1+22,1.6]]) {
    b.box(0,y,0,w,.25,w,steel)
    for (let k = 0; k < 4; k++) b.rod([Math.cos(k*Math.PI/2)*w*.45,y-1.6,Math.sin(k*Math.PI/2)*w*.45],
      [Math.cos(k*Math.PI/2)*w*.45,y,Math.sin(k*Math.PI/2)*w*.45],.04,steel,4)
    b.sphere(w*.5,y+.6,0,.15,.15,.15,red,6,3)
    b.sphere(-w*.5,y+.6,0,.15,.15,.15,red,6,3)
  }
  for (const [a,y] of [[.4,c1+7],[2.3,c1+15],[4.1,c1+9]]) {
    b.push(0,y,0,a)
    b.rod([0,0,.6],[0,0,1.3],.55,pearl,10,.1)
    b.rod([0,0,0],[0,0,.7],.06,steel,4)
    b.pop()
  }
  return b
}

// A rectangle with its corners cut, counter-clockwise, about the origin.
export function chamfered(hx,hz,k) {
  const p = k ? [[-hx+k,-hz],[hx-k,-hz],[hx,-hz+k],[hx,hz-k],[hx-k,hz],[-hx+k,hz],[-hx,hz-k],[-hx,-hz+k]]
    : [[-hx,-hz],[hx,-hz],[hx,hz],[-hx,hz]]
  const flat = p.flat()
  let s = 0
  for (let i = 0, n = flat.length, j = n-2; i < n; j = i, i += 2) s += flat[j]*flat[i+1]-flat[i]*flat[j+1]
  return s > 0 ? flat : p.reverse().flat()
}

