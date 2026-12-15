// Madison Square's two towers. The Flatiron Building on its wedge of a lot
// between Broadway and Fifth Avenue (flatiron.js). Across the park the Met Life Tower, the
// campanile: a white marble shaft with quoined corners, four lit clock
// faces, an open arcaded loggia, a copper pyramid with dormers and a gilt
// lantern and spire, lit after dark.
//
// Heights: the Flatiron at the data's 91.5 m; the tower at its own 213 m
// (the data's 182.9 m roof lies inside its pyramid).
import {Matrix4} from 'three'
import {Batch} from '../../world/batch.js'
import {flatiron,IRON_AT} from './flatiron.js'
import {above,inside,ccw,Layer,STREET,WATER,paint,facade,rect,prism,walls,lid,loft,drum,
  block,column,footprint,lofted,turned,finish,cornice,bounds,grow} from './kit.js'

// The tower's lot.
const TX = -764.9, TZ = 263.75, THX = 10.9, THZ = 13.15
const TOWER = {shaft:152,loggia:170,roof:173,pyramid:198,lantern:207,tip:213,clock:110}
// Heights inside the tower.
const tower = inside(TOWER.tip,TX,TZ)

const limestone = {color:0xc9b39a,kind:'stone'}
const terracotta = {color:0xead5bb,kind:'ceramic'}
const terracottaShade = {color:0xc2a688,kind:'ceramic',ao:.85}
const marble = {color:0xece6dc,kind:'stone'}
const marbleShade = {color:0xbdb3a8,kind:'stone',ao:.85}
const copperRoof = {color:0x5f9c88,kind:'iron'}
const copperDark = {color:0x3f6e62,kind:'iron'}
const gilt = {color:0xf1b35c,kind:'zinc',glow:.35}
const giltLit = {color:0xffd48a,kind:'zinc',glow:1.4}
const clockFace = {color:0xfff6e2,kind:'light',glow:1.5}
const hands = {color:0x2a2232,kind:'iron'}
const loggiaLit = {color:0xffd9a6,kind:'stone',glow:.9}
const shopGlass = {color:0xffd49a,kind:'glass',glow:1}
const bronze = {color:0x7a4f48,kind:'iron'}

const shaftLooks = facade('suite',{pitch:1.9,floor:3.8,xFill:.52,yFill:.66,seed:1902,family:[13,6]})
const baseLooks = facade('office',{pitch:3.4,floor:5.2,seed:1903,family:[13,6]})
const marbleLooks = facade('deco',{pitch:2.3,floor:3.6,xFill:.5,yFill:.62,seed:1909,family:[4,22]})

// Runs fn once per edge of a ring of at least `min` metres, its middle at
// the origin, local +x along it and +z outward.
function edges(b,ring,min,fn) {
  const n = ring.length/2
  for (let k = 0; k < n; k++) {
    const ax = ring[2*k], az = ring[2*k+1], bx = ring[2*((k+1)%n)], bz = ring[2*((k+1)%n)+1]
    const len = Math.hypot(bx-ax,bz-az)
    if (len < min) continue
    const nx = (bz-az)/len, nz = -(bx-ax)/len
    b.push((ax+bx)/2,0,(az+bz)/2,Math.atan2(nx,nz))
    fn(b,len)
    b.pop()
  }
}

function campanile(W,T,b,F,shapes) {
  const r = rect(TX,TZ,THX,THZ)
  prism(W,r,STREET-.4,tower(TOWER.shaft),{color:[.93,.9,.86],kind:'stone'},{face:marbleLooks})
  block(shapes,TX,TZ,THX,THZ,WATER,tower(TOWER.roof))
  b.push(TX,0,TZ)
  // Quoined corners, string courses, the cornice under the loggia.
  for (const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]]) {
    for (let y = 6; y < TOWER.shaft-2; y += 2.4) {
      const long = (Math.round(y/2.4)%2) ? 1.6 : 1
      b.box(sx*(THX-long/2+.15),tower(y),sz*(THZ+.12),long,1.1,.3,marble)
      b.box(sx*(THX+.12),tower(y),sz*(THZ-(2.6-long)/2+.15),.3,1.1,2.6-long,marble)
    }
  }
  for (const y of [24,60,96,122,TOWER.shaft-1]) for (const [w,d] of [[2*THX+.8,2*THZ+.8]])
    b.box(0,tower(y),0,w,y === TOWER.shaft-1 ? 1.6 : .7,d,y === TOWER.shaft-1 ? marbleShade : marble)
  // The four clocks.
  for (let k = 0; k < 4; k++) {
    const yaw = k*Math.PI/2, half = k%2 ? THX : THZ
    b.push(0,tower(TOWER.clock),0,yaw)
    b.push(new Matrix4().makeRotationX(Math.PI/2))
    b.rod([0,half+.05,0],[0,half+.35,0],4.6,marbleShade,24)
    b.rod([0,half+.35,0],[0,half+.45,0],4.1,gilt,24)
    b.rod([0,half+.45,0],[0,half+.5,0],3.9,clockFace,24)
    b.pop()
    for (let h = 0; h < 12; h++) {
      const a = h*Math.PI/6
      b.box(Math.cos(a)*3.4,Math.sin(a)*3.4,half+.55,.25,.25,.05,hands)
    }
    b.line([[0,0,half+.6],[1.2,1.9,half+.6]],.12,hands,4)
    b.line([[0,0,half+.62],[-2.6,-.9,half+.62]],.08,hands,4)
    b.pop()
  }
  // The loggia: an arcade of five on the long sides, four on the short,
  // lit from within; a cornice above.
  const l0 = tower(TOWER.shaft), l1 = tower(TOWER.loggia)
  b.box(0,(l0+l1)/2,0,2*THX-3,l1-l0,2*THZ-3,{color:0x4a3442,kind:'stone',glow:.35,ao:.7})
  for (let k = 0; k < 4; k++) {
    const yaw = k*Math.PI/2, half = k%2 ? THX : THZ, width = k%2 ? 2*THZ : 2*THX
    const n = k%2 ? 5 : 4
    b.push(0,0,0,yaw)
    for (let i = 0; i <= n; i++) {
      const x = -width/2+i*width/n
      b.box(x,(l0+l1)/2,half-.6,1.3,l1-l0,1.2,marble)
    }
    for (let i = 0; i < n; i++) {
      const x = -width/2+(i+.5)*width/n, w = width/n-1.3
      for (let a = 0; a < 6; a++) {
        const a0 = Math.PI*a/6, a1 = Math.PI*(a+1)/6
        b.quad([x+w/2*Math.cos(a0),l1-3.5+2.4*Math.sin(a0),half-.05],[x+w/2*Math.cos(a1),l1-3.5+2.4*Math.sin(a1),half-.05],
          [x+w/2*Math.cos(a1),l1,half-.05],[x+w/2*Math.cos(a0),l1,half-.05],marble)
      }
      b.quad([x-w/2,l0,half-1.4],[x+w/2,l0,half-1.4],[x+w/2,l1-3.5,half-1.4],[x-w/2,l1-3.5,half-1.4],loggiaLit)
      b.box(x,l0+.55,half-.6,w,1.1,.3,marble)
    }
    b.pop()
  }
  b.box(0,tower(TOWER.loggia)+.6,0,2*THX+1.6,1.2,2*THZ+1.6,marbleShade)
  b.box(0,tower(TOWER.roof)-.9,0,2*THX+.6,1.8,2*THZ+.6,marble)
  // Pyramid dormers.
  for (let k = 0; k < 4; k++) {
    b.push(0,0,0,k*Math.PI/2)
    const half = k%2 ? THX : THZ
    b.box(0,tower(TOWER.roof+6),half-3.4,3,4,2.4,copperDark)
    b.box(0,tower(TOWER.roof+6),half-2.15,2,2.6,.1,loggiaLit)
    b.pop()
  }
  b.pop()
  // The pyramid, lantern and spire.
  loft(T,rect(TX,TZ,THX,THZ),rect(TX,TZ,3.2,3.2),tower(TOWER.roof),tower(TOWER.pyramid),paint(0x5f9c88,'iron'))
  drum(T,TX,TZ,tower(TOWER.pyramid),tower(TOWER.lantern),2.6,2.2,8,paint(0xffd48a,'zinc',1.4))
  drum(T,TX,TZ,tower(TOWER.lantern),tower(TOWER.lantern+2),3,2,8,paint(0xf1b35c,'zinc',.35))
  drum(T,TX,TZ,tower(TOWER.lantern+2),tower(TOWER.tip),1.2,.05,8,paint(0xf1b35c,'zinc',.6))
  // The pyramid, lantern and spire collide as drawn, from the same rings.
  lofted(shapes,rect(TX,TZ,THX,THZ),rect(TX,TZ,3.2,3.2),tower(TOWER.roof),tower(TOWER.pyramid),2)
  turned(shapes,TX,TZ,tower(TOWER.pyramid),tower(TOWER.lantern),2.6,2.2)
  turned(shapes,TX,TZ,tower(TOWER.lantern),tower(TOWER.lantern+2),3,2)
  turned(shapes,TX,TZ,tower(TOWER.lantern+2),tower(TOWER.tip),1.2,.05)
  // Far.
  prism(F,r,STREET,tower(TOWER.roof),{color:[.9,.87,.83],kind:'stone'})
  loft(F,rect(TX,TZ,THX,THZ),rect(TX,TZ,2.5,2.5),tower(TOWER.roof),tower(TOWER.pyramid),{color:[.37,.61,.53],kind:'iron'})
  drum(F,TX,TZ,tower(TOWER.pyramid),tower(TOWER.tip),2.6,.05,4,{color:[1,.83,.54],kind:'zinc',glow:2})
  prism(F,rect(TX,TZ,THX+.3,THZ+.3),tower(TOWER.clock-4.5),tower(TOWER.clock+4.5),{color:[1,.96,.88],kind:'light',glow:1.2},{cap:false})
}

export function build() {
  const W = new Layer(true), T = new Layer(), F = new Layer(), b = new Batch()
  const shapes = []
  flatiron(W,T,b,F,shapes)
  campanile(W,T,b,F,shapes)
  const detail = b.geometry()
  detail.computeBoundingBox()
  detail.computeBoundingSphere()
  return finish({walls:W,trim:T,detail,far:F,shapes})
}

export const madison = {
  key:'madison',
  name:'Flatiron Building and Met Life Tower',
  bins:['1016278','1016741'],
  ids:[1824101254,1767455752],
  center:IRON_AT,
  radius:180,
  top:above(TOWER.tip,TX,TZ),
  // The Flatiron's relief (base, shaft grid, bays, cornice) and the tower.
  budget:{near:36000},
  build
}
