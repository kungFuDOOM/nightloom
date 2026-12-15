// The tall anchors' models, in today's city's colours and finishes (its
// cranes' enamel, its churches' slate, verdigris and gilt, its billboard
// frames' iron and zinc). Each is drawn at a unit size the placement
// scales; lighter models take over with distance.
import {Batch} from '../../world/batch.js'

const iron = {kind:'iron',color:0x3c3448}, patina = {kind:'iron',color:0x674753}
const zinc = {kind:'zinc',color:0x87788a}, paper = {kind:'paint',color:0x9a8a90}
const slate = {kind:'zinc',color:0x3d4a5e}, slate2 = {kind:'zinc',color:0x46546a}
const verdigris = {kind:'zinc',color:0x4f8a80}, gilt = {kind:'zinc',color:0xe6b25f}
const louvre = {kind:'iron',color:0x2c2a3a}, stone = {kind:'stone',color:0x967772}
const brownstone = {kind:'stone',color:0x8d6a5e}
const enamel = {kind:'iron',color:0xb45141}, enamelDark = {kind:'iron',color:0x783f44}
const ballast = {kind:'stone',color:0x5a5262}, wood = {kind:'wood',color:0x6b4847}
const beacon = {kind:'light',color:0xff5a3a,glow:-1.6}, lamp = {kind:'light',color:0xffdfb2,glow:-1.87}
const glass = {kind:'glass',color:0x314965}

const make = draw => () => { const b = new Batch(); draw(b); return b.geometry() }
const TAU = Math.PI*2

// The steel tower a raised tank stands on: four legs, two rings of
// bracing and a timber deck; unit height, legs at radius .8 (scaled by
// the tank's radius).
function stand(b,full) {
  const legs = [[.8,.8],[-.8,.8],[-.8,-.8],[.8,-.8]]
  for (const [x,z] of legs) b.rod([x,0,z],[x*.9,1,z*.9],.06,iron,full ? 5 : 3,.06,false)
  if (full) for (const y of [.33,.66]) for (let i = 0; i < 4; i++) {
    const [ax,az] = legs[i], [cx,cz] = legs[(i+1)%4], k = 1-.1*y
    b.beam([ax*k,y,az*k],[cx*k,y,cz*k],.05,.05,patina)
    b.beam([ax*k,y-.33,az*k],[cx*k,y,cz*k],.03,.03,iron)
  }
  b.box(0,.98,0,1.9,.04,1.9,wood)
}

// The raised tank itself (the roof dressing's tank has its own legs):
// a wooden barrel two units high on its base ring, hooped, under a tarred
// cone; radius one.
function barrel(b,full) {
  const tar = {kind:'tar',color:0x4a3a3c}, staves = {kind:'wood',color:0x86603f}
  b.rod([0,0,0],[0,2,0],1,staves,full ? 10 : 6,1,false)
  b.rod([0,2,0],[0,2.7,0],1.06,tar,full ? 10 : 6,.06,false)
  if (full) for (const y of [.3,.9,1.5]) b.rod([0,y,0],[0,y+.06,0],1.02,iron,10,1.02,false)
}

// A church tower and its broach spire over a unit square base: the
// tower to .5, the belfry to .62, the spire to the top with a gilt cross.
function steeple(b,full) {
  b.box(0,.25,0,1,.5,1,brownstone)
  b.box(0,.505,0,1.06,.02,1.06,stone)
  b.box(0,.56,0,.94,.12,.94,stone)
  if (full) for (let i = 0; i < 4; i++) {
    b.push(0,0,0,i*TAU/4)
    b.quad([-.22,.53,.475],[.22,.53,.475],[.22,.6,.475],[-.22,.6,.475],louvre)
    b.quad([-.1,.36,.505],[.1,.36,.505],[.1,.44,.505],[-.1,.44,.505],{kind:'light',color:0xfff1d4,glow:-1.5})
    b.pop()
  }
  b.box(0,.625,0,1,.01,1,stone)
  const n = full ? 8 : 4, r = .46
  for (let i = 0; i < n; i++) {
    const a = TAU*i/n+TAU/16, c = TAU*(i+1)/n+TAU/16
    b.tri([r*Math.sin(a),.63,r*Math.cos(a)],[r*Math.sin(c),.63,r*Math.cos(c)],[0,.985,0],i%2 ? slate : slate2)
  }
  if (full) {
    b.box(0,.99,0,.03,.03,.03,gilt)
    b.box(0,1,0,.012,.03,.012,gilt)
  }
}

// A civic clock tower over a unit square base, in the old courthouses'
// red brick and pale stone: the shaft to .7 with its quoins, the clock
// stage with a lit face on each side to .82, an open belfry to .9 and a
// steep slate cap with a gilt finial. Drawn for a tower some 6.5 times
// as tall as it is wide (the placement keeps it so).
function clockTower(b,full) {
  const brick = {kind:'stone',color:0x874c44}
  b.box(0,.35,0,1,.7,1,brick)
  if (full) for (const [x,z] of [[.5,.5],[-.5,.5],[-.5,-.5],[.5,-.5]]) b.box(x*.98,.35,z*.98,.1,.7,.1,stone)
  b.box(0,.705,0,1.08,.012,1.08,stone)
  b.box(0,.76,0,.96,.11,.96,stone)
  const face = {kind:'light',color:0xfff1d4,glow:-1.5}
  for (let i = 0; i < 4; i++) {
    b.push(0,0,0,i*TAU/4)
    const n = full ? 12 : 6, r = .3, y = .76
    for (let k = 0; k < n; k++) {
      const a = TAU*k/n, c = TAU*(k+1)/n
      b.tri([0,y,.485],[r*Math.sin(a),y+r*.045*Math.cos(a),.485],[r*Math.sin(c),y+r*.045*Math.cos(c),.485],face)
    }
    if (full) {
      b.box(0,y+.018,.49,.02,.036,.01,louvre)
      b.quad([-.3,.83,.42],[.3,.83,.42],[.3,.885,.42],[-.3,.885,.42],louvre)
    }
    b.pop()
  }
  b.box(0,.815,0,1.02,.01,1.02,stone)
  for (const [x,z] of [[.4,.4],[-.4,.4],[-.4,-.4],[.4,-.4]]) b.box(x,.858,z,.16,.076,.16,stone)
  b.box(0,.9,0,1.04,.012,1.04,stone)
  for (let i = 0; i < 4; i++) {
    const a = TAU*i/4+TAU/8, c = TAU*(i+1)/4+TAU/8, r = .52*Math.SQRT2
    b.tri([r*Math.sin(a),.905,r*Math.cos(a)],[r*Math.sin(c),.905,r*Math.cos(c)],[0,.99,0],i%2 ? slate : slate2)
  }
  if (full) b.box(0,.995,0,.03,.012,.03,gilt)
}

// A tower crane's mast: a lattice of four chords and diagonals, unit
// height, 2.2 m square, with its base slab.
function mast(b,full) {
  const h = .5*2.2
  for (const [x,z] of [[h,h],[-h,h],[-h,-h],[h,-h]]) b.box(x,.5,z,.16,1,.16,enamel)
  if (full) for (let k = 0; k < 24; k++) {
    const y0 = k/24, y1 = (k+1)/24
    for (let s = 0; s < 4; s++) {
      b.push(0,0,0,s*TAU/4)
      b.beam([-h,y0,h],[h,y1,h],.06,.06,enamelDark)
      b.pop()
    }
  }
  b.box(0,.002,0,6,.004,6,{kind:'stone',color:0x6e6470})
}

// The crane's top at true size (the jib scaled by the placement): the
// slewing ring and cab, the jib 50 m out along +x, the counter-jib with
// its ballast 14 m back, the peak and its ties, a red lamp at each end.
function top(b,full) {
  b.box(0,1,0,3,2,3,enamelDark)
  b.box(1.9,1.2,1.4,2,2,1.8,{kind:'paint',color:0xf59e4c})
  b.box(2.9,1.3,1.4,.05,1.2,1.5,glass)
  b.box(25,2.3,0,50,1.8,1.6,enamel)
  b.box(-7,2.3,0,14,1.4,2.6,enamel)
  b.box(-12,1.2,0,3,2.6,2.8,ballast)
  b.beam([0,2.2,0],[0,10,0],1.2,1.2,enamel)
  if (full) {
    for (let x = 1; x < 50; x += 2.5) b.beam([x,1.4,0],[x+2.5,3.2,0],.12,1.4,enamelDark)
    b.beam([0,10,0],[36,3.2,0],.08,.08,iron)
    b.beam([0,10,0],[-13,3,0],.08,.08,iron)
    b.box(18,.4,0,1.6,.6,1.4,iron)
    b.rod([18,.1,0],[18,-14,0],.03,iron,3)
  }
  b.box(50,3.4,0,.5,.5,.5,beacon)
  b.box(0,10.4,0,.5,.5,.5,beacon)
}

// A sign frame on a roof: an iron scaffold of legs and braces, a deck,
// a painted blank panel (unit width and height, scaled), floodlights.
function frame(b,full) {
  const legs = .55, w = 1
  b.box(0,legs+(1-legs)/2,0,w,1-legs,.02,paper)
  for (const a of [-1,1]) {
    b.box(0,legs+(a > 0 ? 1-legs : 0),-.01,w+.02,.012,.04,patina)
    b.box(a*w/2,legs+(1-legs)/2,-.01,.012,1-legs,.04,patina)
  }
  for (let j = -1.5; j < 2; j++) {
    const x = j*w/4
    b.box(x,.5,-.06,.012,1,.04,iron)
    if (full) b.beam([x,0,-.6],[x,legs*.9,-.07],.012,.04,iron)
  }
  b.box(0,legs-.01,.25,w,.008,.6,iron)
  if (full) {
    for (let j = -1.5; j < 2; j++) b.box(j*w/4,legs+.02,.5,.02,.02,.08,lamp)
    // Bands of the last poster, weathered to plain colour.
    b.box(0,legs+(1-legs)*.3,.012,w*.96,(1-legs)*.12,.004,{kind:'paint',color:0xc28851})
    b.box(0,legs+(1-legs)*.62,.012,w*.96,(1-legs)*.18,.004,{kind:'paint',color:0x5b6f8a})
  }
}

const at = (high,low) => ({high,low})

export const models = {
  'tank-stand':{geometry:make(b => stand(b,true)),material:'trim',reach:at(900,520),shadow:true,
    lods:[{from:at(160,90),geometry:make(b => stand(b,false))}]},
  'tank-raised':{geometry:make(b => barrel(b,true)),material:'trim',reach:at(900,520),shadow:true,
    lods:[{from:at(160,90),geometry:make(b => barrel(b,false))}]},
  'clock-tower':{geometry:make(b => clockTower(b,true)),material:'trim',reach:at(1400,800),shadow:true,
    lods:[{from:at(260,150),geometry:make(b => clockTower(b,false))}]},
  steeple:{geometry:make(b => steeple(b,true)),material:'trim',reach:at(1400,800),shadow:true,
    lods:[{from:at(260,150),geometry:make(b => steeple(b,false))}]},
  'crane-mast':{geometry:make(b => mast(b,true)),material:'trim',reach:at(1600,900),shadow:false,
    lods:[{from:at(220,120),geometry:make(b => mast(b,false))}]},
  'crane-top':{geometry:make(b => top(b,true)),material:'trim',reach:at(1600,900),shadow:false,
    lods:[{from:at(260,150),geometry:make(b => top(b,false))}]},
  'sign-frame':{geometry:make(b => frame(b,true)),material:'trim',reach:at(800,450),shadow:true,
    lods:[{from:at(170,100),geometry:make(b => frame(b,false))}]}
}
