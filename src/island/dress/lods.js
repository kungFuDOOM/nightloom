// Lighter models of the dressing's kinds for distance: the same outline
// and colours as the full model in a few dozen triangles, and the
// distance each takes over at ({high, low} by graphics setting, nearest
// first). Read through each kind's `lods` in kit.js:
//   lods: [{from: {high, low}, geometry: () => BufferGeometry}]
// A setting without a distance keeps the full model to the kind's reach.
import {Batch} from '../../world/batch.js'
import {signal as citySignal} from '../../world/street/lamps.js'

const TAU = Math.PI*2
const ink = (color,kind = 'paint',extra = {}) => ({color,kind,...extra})
const make = draw => () => { const b = new Batch(); draw(b); return b.geometry() }

// How far each class of thing keeps its full model.
export const NEAR = {small:{high:70,low:45},street:{high:110,low:70},roof:{high:150,low:90},big:{high:220,low:140}}

// The city's lamp from afar in 36 triangles: post, the arm's curve in
// three runs out over +x, the head with its light underneath.
const lamp = make(b => {
  const steel = ink(0x5d6470,'iron'), tin = ink(0x7a8088,'zinc')
  b.rod([0,0,0],[0,6.5,0],.13,steel,3,.09,false)
  b.rod([0,6.5,0],[.45,7.9,0],.09,steel,3,.08,false)
  b.rod([.45,7.9,0],[1.8,8.55,0],.08,steel,3,.07,false)
  b.rod([1.8,8.55,0],[3.9,8.65,0],.07,steel,3,.06,false)
  b.box(4.25,8.7,0,.9,.18,.44,tin)
  b.quad([4.66,8.6,-.19],[4.66,8.6,.19],[3.86,8.6,.19],[3.86,8.6,-.19],ink(0xffffff,'light',{glow:1.65}))
})
// The city's own distant signal: 50 triangles.
const signal = () => { const b = new Batch(), d = new Batch(), far = new Batch(); citySignal(b,d,far); return far.geometry() }
const stoop = make(b => {
  const stone = ink(0x8a5f4f,'stone')
  b.box(0,.82,-.4,1.8,1.65,.8,stone)
  b.quad([-.8,1.65,0],[.8,1.65,0],[.8,0,3],[-.8,0,3],stone)
  for (const x of [-.9,.9]) b.quad([x,1.65,0],[x,0,3],[x,.6,3],[x,2.2,0],ink(0xa37766,'stone'))
})
const shopfront = make(b => {
  b.quad([-.5,.6,.06],[.5,.6,.06],[.5,2.95,.06],[-.5,2.95,.06],ink(0xffc98a,'glass',{glow:.75}))
  b.quad([-.5,3.02,.25],[.5,3.02,.25],[.5,3.98,.25],[-.5,3.98,.25],ink(0xd8d2d0,'paint'))
})
const awning = make(b => b.quad([-.5,3.05,0],[.5,3.05,0],[.5,2.4,1.4],[-.5,2.4,1.4],ink(0xe0d8d4,'cloth')))
const parkLamp = make(b => {
  b.rod([0,0,0],[0,3.5,0],.09,ink(0x2f3a36,'iron'),3,.07,false)
  b.box(0,3.85,0,.4,.5,.4,ink(0xffe0b0,'light',{glow:1}))
})
// Small street things: a block of their size and main colour.
const block = (w,h,d,color,kind = 'paint',y = 0) => make(b => b.box(0,y+h/2,0,w,h,d,ink(color,kind)))
const hydrant = make(b => { b.rod([0,0,0],[0,.8,0],.16,ink(0xc8c0b0,'paint'),4,.14); b.box(0,.55,0,.5,.12,.14,ink(0xc8c0b0,'paint')) })
const shelter = make(b => {
  const frame = ink(0x3c4448,'iron')
  b.box(0,2.6,0,4.2,.12,1.6,frame)
  b.quad([-2,.2,-.7],[2,.2,-.7],[2,2.5,-.7],[-2,2.5,-.7],ink(0x9ab0b8,'glass',{glow:.1}))
  b.quad([2,.2,-.7],[-2,.2,-.7],[-2,2.5,-.7],[2,2.5,-.7],ink(0x9ab0b8,'glass',{glow:.1}))
  for (const x of [-2,2]) b.box(x,1.3,-.7,.08,2.6,.08,frame)
})
const newsstand = make(b => { b.box(0,1.2,0,3,2.4,1.8,ink(0x5a6a5a,'paint')); b.box(0,2.5,.1,3.3,.2,2.2,ink(0x3c4448,'iron')) })
const subway = make(b => {
  const rail = ink(0x2e4a3a,'iron')
  for (const x of [-1.3,1.3]) b.box(x,.55,0,.08,1.1,5,rail)
  b.box(0,.55,-2.5,2.7,1.1,.08,rail)
  for (const x of [-1.3,1.3]) b.box(x,1.6,-2.5,.3,.3,.3,ink(0x7ad88a,'light',{glow:1}))
})
// The sidewalk shed: its deck and painted fascia as one slab, 12 triangles.
const shed = make(b => b.box(0,3.18,0,1,.4,1,ink(0x3e5a4c,'paint')))
// Scaffolding as strips facing the street: the standards, the lifts and
// the netting on the top lift, 28 triangles.
const scaffold = make(b => {
  const tube = ink(0xb9b7b0,'zinc'), z = -.5
  for (let i = 0; i <= 6; i++) { const x = i/6-.5; b.quad([x-.003,0,z],[x+.003,0,z],[x+.003,1,z],[x-.003,1,z],tube) }
  for (let k = 1; k <= 6; k++) b.quad([-.5,k/6-.008,z],[.5,k/6-.008,z],[.5,k/6,z],[-.5,k/6,z],tube)
  b.quad([-.5,5/6,z-.03],[.5,5/6,z-.03],[.5,1,z-.03],[-.5,1,z-.03],ink(0x3f6a8c,'cloth'))
})
const shrub = make(b => b.sphere(0,.6,0,.8,.68,.8,ink(0x5e7e46,'leaf'),5,3))
const rock = make(b => b.sphere(0,.3,0,.52,.7,.5,ink(0x8a8590,'stone'),5,3))
const bed = make(b => b.box(0,.18,0,1,.36,1,ink(0x5c6e48,'leaf')))
// The blooms from afar: their colour half lost in the green.
const bloom = make(b => b.quad([-.46,.5,-.46],[-.46,.5,.46],[.46,.5,.46],[.46,.5,-.46],ink(0x8a9470,'cloth')))
const cafe = make(b => { b.rod([0,0,0],[0,.74,0],.36,ink(0xcfd2cc,'zinc'),5,.36,false); b.box(0,.45,0,1.5,.04,1.5,ink(0x3c4a44,'iron')) })
const cart = make(b => {
  b.box(0,.85,0,1,1.1,2,ink(0xc9ccd0,'zinc'))
  b.rod([0,2.45,0],[0,2.95,0],1.3,ink(0xffffff,'cloth'),5,.03,false)
})
const bench = block(1.8,.85,.6,0x5a4a3c,'wood')

const S = NEAR.small, T = NEAR.street
export const lodsFor = () => ({
  lamp:[{from:T,geometry:lamp}],
  signal:[{from:{high:95,low:60},geometry:signal}],
  stoop:[{from:T,geometry:stoop}],
  shopfront:[{from:{high:120,low:70},geometry:shopfront}],
  awning:[{from:S,geometry:awning}],
  'park-lamp':[{from:T,geometry:parkLamp}],
  hydrant:[{from:S,geometry:hydrant}],
  bin:[{from:S,geometry:block(.6,.9,.6,0x4a5058,'iron')}],
  rack:[{from:S,geometry:block(2,.8,.1,0x3a3a40,'iron')}],
  bench:[{from:S,geometry:bench}],
  shelter:[{from:T,geometry:shelter}],
  newsstand:[{from:T,geometry:newsstand}],
  newsbox:[{from:S,geometry:block(.5,1.1,.5,0x4a6a8a,'paint')}],
  mailbox:[{from:S,geometry:block(.55,1.2,.5,0x3a4a6a,'paint')}],
  subway:[{from:T,geometry:subway}],
  shed:[{from:T,geometry:shed}],
  scaffold:[{from:{high:160,low:100},geometry:scaffold}],
  shrub:[{from:S,geometry:shrub}],
  rock:[{from:{high:160,low:100},geometry:rock}],
  bed:[{from:S,geometry:bed}],
  bloom:[{from:S,geometry:bloom}],
  cafe:[{from:S,geometry:cafe}],
  planter:[{from:S,geometry:block(1.6,1.2,4,0x6a6474,'stone')}],
  cart:[{from:S,geometry:cart}]
})
