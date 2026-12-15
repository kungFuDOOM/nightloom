// The city's own street fixtures (hydrant, litter bin, bike rack, bench,
// bus shelter, newsstand, news boxes) captured once at the origin, facing
// +z, as a model and its collision boxes; their printed layer (titles,
// timetables, labels) is left off. Plus three of the island's own, plain
// and unbranded: a mail box, a subway stair with its green globe lamps,
// and a sidewalk shed. Worker-safe: no page globals.
import {Batch} from '../../world/batch.js'
import {hydrant,bin,rack,bench} from '../../world/manhattan/fixtures/furniture.js'
import {shelter} from '../../world/manhattan/fixtures/transport.js'
import {stand,press} from '../../world/manhattan/fixtures/papers.js'
import {walk} from '../../world/manhattan/fixtures/curbs.js'

const builders = {hydrant,bin,rack,bench,shelter,newsstand:stand,newsbox:press}

const captured = new Map()
// {geometry() (page), solids: [[x,y,z,w,h,d,yaw]] local, y from the ground}
export function fixture(name) {
  if (captured.has(name)) return captured.get(name)
  const b = new Batch(), solids = []
  const p = {x:0,z:0,parkLife:[],benches:[],cafe:[],light() {},contact() {},
    draw(range,make,layer) { if (layer !== 'fixtures') make(b) },
    solid(x,y,z,w,h,d,o = {}) { solids.push([x,y-walk,z,w,h,d,o.yaw ?? 0]) }}
  builders[name](p,{x:0,z:0,yaw:0,seed:7,heads:[]})
  const entry = {solids,geometry() {
    // Feet sunk a centimetre or two into the city's pavement stand on ours.
    const g = b.geometry().translate(0,-walk,0)
    g.computeBoundingBox()
    return g.boundingBox.min.y < 0 ? g.translate(0,-g.boundingBox.min.y,0) : g
  }}
  captured.set(name,entry)
  return entry
}
export const FIXTURES = Object.keys(builders)

const green = {kind:'paint',color:0x2f5e4a}, rail = {kind:'iron',color:0x2c3b35}
const globe = {kind:'light',color:0x9cf0b0,glow:1.2}, dark = {kind:'plain',color:0x121018}

// A mail box: a plain rounded steel box on four short legs.
export function mailbox() {
  const b = new Batch(), body = {kind:'paint',color:0x2d3f66}
  for (const x of [-.22,.22]) for (const z of [-.2,.2]) b.box(x,.08,z,.06,.16,.06,rail)
  b.box(0,.62,0,.52,.92,.5,body)
  b.rod([-.26,1.1,0],[.26,1.1,0],.25,body,10,.25)
  b.box(0,1.0,.255,.34,.04,.02,dark)
  return b.geometry()
}
export const mailboxSolids = [[0,.65,0,.52,1.3,.5,0]]

// A subway stair: a dark well 1.9 m wide and 4.6 long down from the
// pavement (along +z), a railing round three sides and a green globe lamp
// on a post at each side of the way in (at -z).
export function subway() {
  const b = new Batch(), w = 1.9, l = 4.6
  b.quad([-w/2,.02,-l/2],[-w/2,.02,l/2],[w/2,.02,l/2],[w/2,.02,-l/2],dark)
  for (let k = 0; k < 8; k++) b.box(0,.02-k*.02,-l/2+.3+k*.55,w-.1,.03,.28,{kind:'stone',color:0x6b6670})
  for (const s of [-1,1]) {
    b.rod([s*w/2,0,-l/2],[s*w/2,1.05,-l/2],.035,rail,6)
    b.rod([s*w/2,1.05,-l/2],[s*w/2,1.05,l/2],.03,rail,6)
    for (let z = -l/2+.6; z < l/2; z += .6) b.rod([s*w/2,0,z],[s*w/2,1.05,z],.015,rail,4)
    b.rod([s*w/2,0,-l/2],[s*w/2,2.6,-l/2],.05,green,8,.04)
    b.sphere(s*w/2,2.82,-l/2,.2,.2,.2,globe,10,6)
  }
  b.rod([-w/2,1.05,l/2],[w/2,1.05,l/2],.03,rail,6)
  b.box(0,.5,l/2,w,1,.08,green)
  return b.geometry()
}
export const subwaySolids = [[-.95,.55,0,.12,1.1,4.6,0],[.95,.55,0,.12,1.1,4.6,0],[0,.55,2.3,1.9,1.1,.12,0]]

// A sidewalk shed, a metre long (scaled along x to the frontage): posts
// at the kerb side, a deck at 3.3 m with a plank top and a painted fascia.
// Its depth (z, toward the kerb) is the pavement's.
export function shed() {
  const b = new Batch(), paint = {kind:'paint',color:0x3e5a4c}, ply = {kind:'wood',color:0x8a6a4c}
  b.box(0,3.3,0,1,.12,1,ply)
  b.box(0,3.12,.5,1,.36,.04,paint)
  b.box(0,3.12,-.5,1,.36,.04,paint)
  b.box(0,3.42,.45,1,.12,.08,paint)
  for (const z of [-.45,.45]) b.box(0,1.6,z,.06,3.2,.06,{kind:'iron',color:0x5a6a62})
  b.box(0,2.9,0,1,.05,.92,{kind:'iron',color:0x4d5a55})
  return b.geometry()
}
