import { Batch } from '../batch.js'
import { line, west, east } from './plan.js'

const brick = {kind:'brick',color:0x8e4a3e}, trim = {kind:'stone',color:0xcbb293}
const dark = {kind:'iron',color:0x141420,ao:.6}, sash = {kind:'iron',color:0x35625a}
const glow = {kind:'light',color:0xffc985,glow:-1.7}

// A brick car barn closes each end of the line. Trains run in and out of
// a tall arched opening; the street passes through a lower one beneath.
function barn(b, face, out, z = line.z) {
  const {under} = line, depth = 46, half = 15, top = 9, street = -19.2
  const x = face+out*depth*.5
  b.box(x,(street+top)*.5,z-half+3,depth,top-street,6,brick)
  b.box(x,(street+top)*.5,z+half-3,depth,top-street,6,brick)
  b.box(x,(under+top)*.5+1.5,z,depth,top-under-3,2*half-12,brick)
  b.box(x+out*(depth*.5-1),(street+under)*.5,z,2,under-street,2*half-12,brick)
  // The face toward the line: cornice, pilasters, the arch and its glazing.
  const f = face-out*.02
  b.box(face-out*.3,top+.4,z,.9,.8,2*half+.6,trim)
  b.box(face-out*.3,under-.4,z,.7,.4,2*half,trim)
  for (const s of [-1,1]) {
    b.box(face-out*.25,(street+top)*.5,z+s*(half-.6),.6,top-street,1.2,trim)
    b.box(face-out*.2,(street+top)*.5,z+s*6.9,.5,top-street,.9,brick)
  }
  // Train portal: a dark opening the width of both tracks.
  b.quad([f,line.deck,z+5.6],[f,line.deck,z-5.6],[f,line.deck+4.6,z-5.6],[f,line.deck+4.6,z+5.6],dark)
  for (let i = 0; i < 12; i++) {
    const a0 = Math.PI*i/12, a1 = Math.PI*(i+1)/12
    b.tri([f,line.deck+4.6,z],[f,line.deck+4.6+2.4*Math.sin(a0),z+5.6*Math.cos(a0)],
      [f,line.deck+4.6+2.4*Math.sin(a1),z+5.6*Math.cos(a1)],dark)
  }
  // Clerestory windows lit from inside, and the line's name in the frieze.
  for (const s of [-1,1]) for (let i = 0; i < 3; i++) {
    const zz = z+s*(9+i*1.6)
    b.quad([f,top-6,zz-.55],[f,top-6,zz+.55],[f,top-1.4,zz+.55],[f,top-1.4,zz-.55],i%2 ? glow : sash)
  }
  b.box(f-out*.05,top-.6,z,.1,.9,10,sash)
}

// ends: a map's line ends, [{x, z, yaw, out}], each barn turned with its line.
export function barns(ctx, ends) {
  const b = new Batch()
  if (ends) for (const e of ends) {
    b.push(e.x,0,e.z,e.yaw)
    barn(b,0,e.out,0)
    b.pop()
  } else {
    barn(b,west,-1)
    barn(b,east,1)
  }
  b.build(ctx,{name:'Inland El • car barns'})
}
