// Madison Square's own set pieces, over the island's park (its lawns,
// trees, walks, lamps and benches, park/): the low hooped iron fence round
// it, the admiral's monument at the north end on its curved granite
// exedra, the statesman seated at the south-west corner looking across to
// the Flatiron's point, the flagstaff with its lit star on the Fifth
// Avenue side, and the burger kiosk by 23rd Street, its trellis roof green
// with ivy, its windows lit and its queue out front. The park's features
// (park/features.js) keep trees off these places and put the fountain,
// the tables and the strollers in.
import {Batch} from '../../world/batch.js'
import {Matrix4} from 'three'
import {STREET,Layer,paint,finish,column,block,drum,ccw} from './kit.js'
import {parks} from '../park/shapes.js'
import {PIECES} from '../park/madison.js'

const y0 = STREET
// The two statues stand half again life-and-a-half, so they read from the
// swing line, on plinths floodlit after dark.
const GROW = 1.5
const grown = b => b.push(new Matrix4().makeTranslation(0,y0,0).multiply(new Matrix4().makeScale(GROW,GROW,GROW)).multiply(new Matrix4().makeTranslation(0,-y0,0)))
const plinth = paint(0x9c8e8c,'stone',-.75), plinthCap = paint(0xb4a49e,'stone',-.95)
const granite = paint(0xa79aa0,'stone'), graniteLit = paint(0xbfb0ad,'stone',-.45), graniteDark = paint(0x7a6f78,'stone',0,.8)
const bronze = paint(0x5a6a5c,'iron'), bronzeLit = paint(0x7d8f78,'iron',-.35)
const iron = paint(0x26222c,'iron')
const gilt = paint(0xffc46a,'zinc',-1.6), star = paint(0xfff0c8,'light',-2.2)
const steel = paint(0xb7b4c0,'zinc')
const ivy = paint(0x3f6a3c,'leaf'), ivyDark = paint(0x2c4d30,'leaf',0,.8)
const timber = paint(0x6b4a3a,'wood'), zinc = paint(0x8a8f98,'zinc')
const pane = paint(0xffcf8e,'glass',-1.3), paneDay = paint(0x4a3e48,'glass',-1.1)
const sign = paint(0xffe2a8,'light',-1.8), signDay = paint(0xf3e3c0,'paint')
const cloth = [paint(0x2f6a50,'cloth'),paint(0xe9e0cc,'cloth'),paint(0xb5413e,'cloth')]

// A bronze figure standing (or seated) at the origin, facing +z, h tall.
function figure(b,h,{seated = false,coat = bronze} = {}) {
  const k = h/1.8
  if (seated) {
    b.box(0,.45*k,0,.7*k,.9*k,.8*k,granite)
    b.box(-.12*k,.5*k,.35*k,.16*k,.5*k,.5*k,coat)
    b.box(.12*k,.5*k,.35*k,.16*k,.5*k,.5*k,coat)
    b.box(0,1.15*k,-.05*k,.5*k,.6*k,.32*k,coat)
    b.sphere(0,1.6*k,0,.12*k,.14*k,.12*k,coat,8,5)
    b.box(.32*k,1.1*k,.1*k,.12*k,.5*k,.12*k,coat)
    b.box(-.32*k,1.1*k,.1*k,.12*k,.5*k,.12*k,coat)
    return
  }
  b.box(-.11*k,.45*k,0,.16*k,.9*k,.2*k,coat)
  b.box(.11*k,.45*k,0,.16*k,.9*k,.2*k,coat)
  // The coat, longer at the back, the chest, the arms.
  b.box(0,.85*k,-.04*k,.48*k,.5*k,.32*k,coat)
  b.box(0,1.25*k,0,.5*k,.5*k,.3*k,coat)
  b.box(.3*k,1.15*k,.05*k,.12*k,.55*k,.12*k,coat)
  b.box(-.28*k,1.3*k,.18*k,.12*k,.12*k,.4*k,coat)
  b.sphere(0,1.62*k,0,.12*k,.14*k,.12*k,coat,8,5)
  b.rod([-.3*k,1.3*k,.4*k],[-.3*k,1.45*k,.62*k],.03*k,coat,4)
}

// The admiral on his pedestal over the curved exedra bench.
function farragut(b,shapes) {
  const {x,z,yaw} = PIECES.farragut
  b.push(x,0,z,yaw)
  grown(b)
  // The exedra: a curved seat and back, on a granite step.
  const r = 4.6, n = 12
  b.box(0,y0+.12,-.6,2*r+1.2,.24,4.4,graniteDark)
  for (let i = 0; i < n; i++) {
    const a0 = Math.PI*i/n, a1 = Math.PI*(i+1)/n
    const p = (a,rr,y) => [Math.cos(a)*rr,y,-Math.sin(a)*rr+.6]
    // Back
    b.quad(p(a0,r,y0+.24),p(a1,r,y0+.24),p(a1,r,y0+1.5),p(a0,r,y0+1.5),granite)
    b.quad(p(a0,r+.4,y0+1.5),p(a1,r+.4,y0+1.5),p(a1,r+.4,y0+.24),p(a0,r+.4,y0+.24),granite)
    b.quad(p(a0,r,y0+1.5),p(a1,r,y0+1.5),p(a1,r+.4,y0+1.5),p(a0,r+.4,y0+1.5),graniteLit)
    // Seat
    b.quad(p(a0,r-.6,y0+.7),p(a1,r-.6,y0+.7),p(a1,r,y0+.7),p(a0,r,y0+.7),graniteLit)
    b.quad(p(a0,r-.6,y0+.24),p(a1,r-.6,y0+.24),p(a1,r-.6,y0+.7),p(a0,r-.6,y0+.7),granite)
  }
  // The pedestal in the middle of the curve, the figure on it.
  b.box(0,y0+1.6,-1.4,1.6,2.8,1.6,plinth)
  b.box(0,y0+3.1,-1.4,1.9,.25,1.9,plinthCap)
  b.push(0,y0+3.22,-1.4)
  figure(b,2.6,{coat:bronzeLit})
  b.pop()
  b.pop()
  b.pop()
  const g = GROW, c = Math.cos(yaw), s = Math.sin(yaw), at = (u,v) => [x+u*c+v*s,z-u*s+v*c]
  const [px,pz] = at(0,-1.4*g)
  block(shapes,px,pz,.95*g,.95*g,y0,y0+3.22*g,yaw)
  block(shapes,px,pz,.35*g,.3*g,y0+3.22*g,y0+5.8*g,yaw)
  const [bx,bz] = at(0,-.6*g)
  shapes.push({x:bx,y:y0+.12*g,z:bz,w:(2*r+1.2)*g,h:.24*g,d:4.4*g,yaw,tag:'building',grip:true})
  // The exedra's curved back and seat, in six slabs each.
  for (let i = 0; i < 6; i++) {
    const am = Math.PI*(i+.5)/6, chord = 2*Math.sin(Math.PI/12)
    for (const [rr,dd,lo,hi] of [[r+.2,.4,.24,1.5],[r-.3,.6,.24,.7]]) {
      const [cx,cz] = at(Math.cos(am)*rr*g,(-Math.sin(am)*rr+.6)*g)
      shapes.push({x:cx,y:y0+(lo+hi)/2*g,z:cz,w:chord*(rr+dd/2)*g,h:(hi-lo)*g,d:dd*g,yaw:yaw+Math.PI/2+am,tag:'building',grip:true})
    }
  }
}

// The statesman seated on his pedestal at the corner, looking at the point.
function seward(b,shapes) {
  const {x,z,yaw} = PIECES.seward
  b.push(x,0,z,yaw)
  grown(b)
  b.box(0,y0+.2,0,3.4,.4,3.4,graniteDark)
  b.box(0,y0+1.5,0,2.4,2.2,2.4,plinth)
  b.box(0,y0+2.7,0,2.7,.25,2.7,plinthCap)
  b.box(0,y0+1.5,1.22,1.4,.8,.06,bronze)
  b.push(0,y0+2.82,0)
  figure(b,2.2,{seated:true,coat:bronzeLit})
  b.pop()
  b.pop()
  b.pop()
  const g = GROW
  block(shapes,x,z,1.2*g,1.2*g,y0,y0+2.82*g,yaw)
  block(shapes,x,z,.4*g,.45*g,y0+2.82*g,y0+4.6*g,yaw)
}

// The flagstaff: a granite base, a tall steel mast, a lit star at its top
// and a flag streaming off it.
function flagstaff(b,shapes) {
  const {x,z} = PIECES.flag, top = y0+24
  b.box(x,y0+.3,z,2.6,.6,2.6,graniteDark)
  b.box(x,y0+1.2,z,1.6,1.2,1.6,granite)
  b.rod([x,y0+1.8,z],[x,top,z],.22,steel,8,.1)
  b.rod([x,top-2.5,z],[x,top-2.4,z],.35,gilt,8)
  // The star: two flat five-pointed plates, lit.
  for (const d of [-.06,.06]) for (let k = 0; k < 5; k++) {
    const a = Math.PI/2+k*2*Math.PI/5, a1 = a+Math.PI/5, a2 = a-Math.PI/5
    const p = (ang,r) => [x+d,top+1.1+Math.sin(ang)*r,z+Math.cos(ang)*r]
    b.tri(p(a,1.1),p(a1,.42),p(a2,.42),star)
    b.tri([x+d,top+1.1,z],p(a1,.42),p(a2,.42),star)
  }
  // The flag, in stripes, a little wave down its length.
  const w = 4.2, h = 2.6, n = 7
  for (let i = 0; i < n; i++) {
    const u0 = i/n, u1 = (i+1)/n, wave = u => Math.sin(u*5)*.35*u
    for (let j = 0; j < 5; j++) {
      const v0 = top-2.7-h*j/5, v1 = top-2.7-h*(j+1)/5
      b.quad([x+wave(u0),v0,z+u0*w],[x+wave(u1),v0,z+u1*w],[x+wave(u1),v1,z+u1*w],[x+wave(u0),v1,z+u0*w],cloth[j%2 ? 1 : 2])
    }
  }
  column(shapes,x,z,y0,y0+1.8,.8)
  column(shapes,x,z,y0+1.8,top,.22)
  shapes.push({x,y:top-2.7-h/2,z:z+w/2,w:.3,h,d:w,yaw:0,tag:'building',grip:true})
}

// The burger kiosk: a little pavilion of steel and glass under a deep
// trellis roof grown over with ivy, a lit sign band and lanterns, its
// serving windows warm after dark.
function kiosk(b,shapes) {
  const {x,z,yaw} = PIECES.kiosk, w = 7, d = 3.8, h = 3.2
  b.push(x,0,z,yaw)
  b.box(0,y0+.08,0,w+3,.16,d+3,graniteDark)
  // The glass box, its frames.
  b.box(0,y0+h/2,0,w,h,d,zinc)
  for (const side of [-1,1]) {
    b.quad([-w/2+.3,y0+.9,side*(d/2+.02)],[w/2-.3,y0+.9,side*(d/2+.02)],[w/2-.3,y0+h-.5,side*(d/2+.02)],[-w/2+.3,y0+h-.5,side*(d/2+.02)],side > 0 ? pane : paneDay)
    for (let i = 0; i <= 6; i++) b.box(-w/2+.3+i*(w-.6)/6,y0+h/2,side*(d/2+.05),.08,h,.08,steel)
  }
  // The sign band over the serving side, lit, with lanterns.
  b.box(0,y0+h-.25,d/2+.15,w,.5,.12,signDay)
  b.box(0,y0+h-.25,d/2+.22,w-.8,.3,.02,sign)
  for (const u of [-w/2+.6,w/2-.6]) b.sphere(u,y0+h-.9,d/2+.4,.16,.2,.16,star,6,4)
  // The roof: steel beams, the trellis, ivy heaped on top and hanging.
  const rw = w+3.4, rd = d+3.2, rt = y0+h+.4
  b.box(0,rt,0,rw,.25,rd,timber)
  for (const [u,v] of [[-rw/2+.3,-rd/2+.3],[rw/2-.3,-rd/2+.3],[-rw/2+.3,rd/2-.3],[rw/2-.3,rd/2-.3]]) b.box(u,(y0+rt)/2,v,.18,rt-y0,.18,steel)
  for (let i = 0; i < 9; i++) b.box(-rw/2+(i+.5)*rw/9,rt+.25,0,.12,.25,rd,timber)
  for (let i = 0; i < 14; i++) {
    const u = -rw/2+.6+(rw-1.2)*((i*.618)%1), v = -rd/2+.6+(rd-1.2)*((i*.381)%1)
    b.sphere(u,rt+.55,v,1.1,.45,.9,i%2 ? ivy : ivyDark,7,4)
  }
  for (let i = 0; i < 10; i++) {
    const u = -rw/2+.4+i*(rw-.8)/9
    b.box(u,rt-.5,rd/2-.1,.5,1+.6*((i*.37)%1),.12,ivy)
  }
  // Umbrellas over two tables at each end.
  for (const u of [-w/2-2.6,w/2+2.6]) {
    b.rod([u,y0,d/2+1],[u,y0+2.4,d/2+1],.04,steel,4)
    b.rod([u,y0+2.1,d/2+1],[u,y0+2.6,d/2+1],1.3,cloth[0],8,.05)
  }
  b.pop()
  block(shapes,x,z,w/2,d/2,y0,y0+h,yaw)
  block(shapes,x,z,rw/2,rd/2,rt-.12,rt+.9,yaw)
  const c = Math.cos(yaw), q = Math.sin(yaw)
  for (const u of [-w/2-2.6,w/2+2.6]) column(shapes,x+u*c+(d/2+1)*q,z-u*q+(d/2+1)*c,y0+2.1,y0+2.6,1.3)
}

// The low hooped iron fence round the park, a gap at each corner and in
// the middle of each side to come in by.
function fence(b,shapes) {
  const park = parks().list.find(p => /^Madison Square/.test(p.name))
  if (!park) return
  const ring = ccw(Array.from(park.rings[0])), n = ring.length/2
  let cx = 0, cz = 0
  for (let i = 0; i < n; i++) { cx += ring[2*i]/n; cz += ring[2*i+1]/n }
  for (let k = 0; k < n; k++) {
    const ax = ring[2*k], az = ring[2*k+1], bx = ring[2*((k+1)%n)], bz = ring[2*((k+1)%n)+1]
    const len = Math.hypot(bx-ax,bz-az), ux = (bx-ax)/len, uz = (bz-az)/len
    // Inward.
    let nx = -uz, nz = ux
    if ((cx-ax)*nx+(cz-az)*nz < 0) { nx = -nx; nz = -nz }
    const P = t => [ax+ux*t+nx*.4,az+uz*t+nz*.4]
    for (const [t0,t1] of [[6,len/2-3],[len/2+3,len-6]]) {
      if (t1-t0 < 2) continue
      const [sx,sz] = P(t0), [ex,ez] = P(t1)
      b.rod([sx,y0+.55,sz],[ex,y0+.55,ez],.025,iron,4)
      b.rod([sx,y0+.2,sz],[ex,y0+.2,ez],.025,iron,4)
      shapes.push({x:(sx+ex)/2,y:y0+.31,z:(sz+ez)/2,w:t1-t0,h:.62,d:.1,yaw:Math.atan2(-uz,ux),tag:'building',grip:true})
      // Hoops, overlapping arches along the rail.
      const m = Math.round((t1-t0)/1.1)
      for (let i = 0; i <= m; i++) {
        const [px,pz] = P(t0+(t1-t0)*i/m)
        b.rod([px,y0,pz],[px,y0+.62,pz],.03,iron,4)
      }
    }
  }
}

export function build() {
  const b = new Batch(), shapes = []
  fence(b,shapes)
  farragut(b,shapes)
  seward(b,shapes)
  flagstaff(b,shapes)
  kiosk(b,shapes)
  const detail = b.geometry()
  detail.computeBoundingBox()
  detail.computeBoundingSphere()
  // Far: nothing worth a silhouette but the flagstaff.
  const F = new Layer()
  drum(F,PIECES.flag.x,PIECES.flag.z,y0,y0+24,.3,.1,4,paint(0xb7b4c0,'zinc'))
  return finish({detail,far:F,shapes})
}

export const madisonSquare = {
  key:'madison-square',
  name:'Madison Square',
  adds:true,
  bins:[],
  ids:[],
  center:[-706,163],
  radius:120,
  top:STREET+25,
  build
}
