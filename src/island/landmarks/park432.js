// 432 Park Avenue: the slender square tower, a white concrete grid of
// square windows six to a face, broken five times by open double-height
// floors where only the core and the columns stand (the city shows
// through, and a swing can land inside). Low base on the lot.
//
// The footprint data gives the lot (two parts, both at the tower's own
// 425.5 m roof); the tower stands on the 57th Street part of it.
import {Batch} from '../../world/batch.js'
import {above,inside,Layer,STREET,WATER,paint,facade,rect,prism,walls,lid,box,
  block,footprint,finish,cornice,parapet,ccw} from './kit.js'

const ROOF = 425.5
// The lot's two parts, from the footprint data.
const LOTS = [
  ccw([1844.8,299.5,1844.8,300.9,1831.1,301.2,1830.9,292.3,1844.2,292.2,1875.5,292,1875.5,296.7,1875.5,299.6]),
  ccw([1875.6,329.8,1834,330.4,1834.5,345.3,1835.5,376.2,1814.5,375.8,1814.1,292.5,1829.6,292.4,1829.8,301.2,1844.8,300.9,1844.8,299.5,1875.5,299.6])
]
const CX = 1861.2, CZ = 311.5, HALF = 14.25
// Heights inside the building, from the street to its roof.
const at = inside(ROOF,CX,CZ)
const BASE = 18
// The open floors: their bottoms and their height.
const OPEN = [96,176,256,336,404], GAP = 9.4
const COLS = 6

const concrete = paint(0xe8e2e2,'stone')
const core = paint(0x2c2a3e,'iron',0,.7)
const column = paint(0xdcd6d8,'stone')
const roof = paint(0x6c6476,'tar')
const looks = facade('office',{pitch:2*HALF/COLS,floor:4.7,xFill:.74,yFill:.74,seed:2015,coat:[.82,.9,1.15,.06],family:[2,3]})

// The solid stretches of the tower between the open floors.
export function segments() {
  const out = []
  let y = BASE
  for (const o of OPEN) { out.push([y,o]); y = o+GAP }
  out.push([y,ROOF])
  return out
}

export function build() {
  const W = new Layer(true), T = new Layer(), F = new Layer()
  const shapes = []
  const tower = rect(CX,CZ,HALF,HALF)

  // The base on the whole lot.
  for (const lot of LOTS) {
    prism(W,lot,STREET-.4,at(BASE),paint(0xcfc6c2,'stone'),{face:facade('glass',{seed:7,family:[2,3]})})
    lid(T,[lot],at(BASE)+.02,roof)
    cornice(T,lot,at(BASE),paint(0xb8b0b0,'stone'),{out:.3,h:.6})
    footprint(shapes,[lot],WATER,at(BASE))
  }

  for (const [y0,y1] of segments()) {
    walls(W,tower,at(y0),at(y1),concrete,{face:looks})
    lid(T,[tower],at(y1),roof)
    // The slab under an open floor.
    lid(T,[tower],at(y0),paint(0xbdb6ba,'stone',0,.8),{down:true})
    block(shapes,CX,CZ,HALF,HALF,at(y0),at(y1))
  }
  block(shapes,CX,CZ,HALF,HALF,WATER,at(BASE))
  // In each open floor: the dark core and the grid's columns, lit from
  // the ceiling after dark.
  for (const o of OPEN) {
    box(T,CX,at(o),CZ,13,GAP,13,core)
    block(shapes,CX,CZ,6.5,6.5,at(o),at(o+GAP))
    for (let i = 0; i <= COLS; i++) for (const side of [-1,1]) {
      const u = -HALF+i*2*HALF/COLS
      box(T,CX+u,at(o),CZ+side*(HALF-.45),.9,GAP,.9,column)
      if (i > 0 && i < COLS) box(T,CX+side*(HALF-.45),at(o),CZ+u,.9,GAP,.9,column)
    }
    lid(T,[rect(CX,CZ,HALF-.2,HALF-.2)],at(o+GAP)-.05,paint(0xfff0d8,'light',.9),{down:true})
  }
  // A thin parapet on the roof.
  parapet(T,tower,at(ROOF),1.2,concrete)

  // Far: the shaft in three pieces with two of its gaps.
  prism(F,rect(CX,CZ,22,30),STREET,at(BASE),concrete)
  prism(F,tower,at(BASE),at(OPEN[1]),concrete)
  prism(F,tower,at(OPEN[1]+GAP),at(OPEN[3]),concrete)
  prism(F,tower,at(OPEN[3]+GAP),at(ROOF),concrete)
  box(F,CX,at(OPEN[1]),CZ,13,GAP,13,paint(0xfff0d8,'light',.5))
  box(F,CX,at(OPEN[3]),CZ,13,GAP,13,paint(0xfff0d8,'light',.5))
  const b = new Batch()
  grid(b)
  const detail = b.geometry()
  detail.computeBoundingBox()
  detail.computeBoundingSphere()
  return finish({walls:W,trim:T,detail,far:F,shapes})
}

// The concrete grid standing proud of the glass: a pier every bay up each
// face and a beam at every floor, the floors' ends a hair deeper every
// twelfth storey; on the roof, the parapet's lights for the aircraft.
function grid(b) {
  const pier = {color:0xf0ebea,kind:'stone'}, beam = {color:0xe6e0e0,kind:'stone',ao:.95}
  const band = {color:0xd8d0d2,kind:'stone',ao:.9}
  const step = 2*HALF/COLS, floor = 4.7
  for (let k = 0; k < 4; k++) {
    b.push(CX,0,CZ,k*Math.PI/2)
    for (const [y0,y1] of segments()) {
      const ya = at(y0), yb = at(y1)
      for (let i = 0; i <= COLS; i++) b.box(-HALF+i*step,(ya+yb)/2,HALF+.18,.75,yb-ya,.36,pier)
      for (let y = y0+floor, n = 1; y < y1-.5; y += floor, n++)
        b.box(0,at(y),HALF+.16,2*HALF+.4,n%12 ? .55 : .9,n%12 ? .32 : .5,n%12 ? beam : band)
    }
    b.pop()
  }
  for (const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]])
    b.box(CX+sx*(HALF-.3),at(ROOF)+1.5,CZ+sz*(HALF-.3),.4,.4,.4,{color:0xff3a2a,kind:'light',glow:1.8})
}

export const park432 = {
  key:'park432',
  name:'432 Park Avenue',
  bins:['1035787','1088817'],
  ids:[4135591478,3805914828],
  center:[1845,334],
  radius:52,
  top:above(ROOF,CX,CZ),
  build
}
