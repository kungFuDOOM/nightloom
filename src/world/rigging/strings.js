import { Batch } from '../batch.js'
import { Float32BufferAttribute } from 'three'
import { lamps, sway } from './light.js'

// Solve y = a cosh((x-x0)/a) + c for the two pins, specifying slack
// by the desired drop below the chord at the midpoint.
function catenary(p, q, sag) {
  const run = Math.hypot(q[2]-p[2], q[0]-p[0]), dy = q[1]-p[1]
  let a = run * run / (8*sag)
  const shift = () => Math.asinh(dy / (2*a*Math.sinh(run/(2*a))))
  for (let j=0; j<4; j++) a *= a * Math.cosh(shift()) * (Math.cosh(run/(2*a))-1) / sag
  const s = shift() - run/(2*a)
  return t => [
    p[0] + t * (q[0]-p[0]),
    p[1] + a * (Math.cosh(s + t*run/a)-Math.cosh(s)),
    p[2] + t * (q[2]-p[2])
  ]
}

const rubber = { color:0x332e40, kind:'tar' }, cap = { color:0x4a474b, kind:'iron' }
const copper = { color:0xc6845b, kind:'iron' }
const lip = { color:0x563d3b, kind:'iron' }
const porcelain = { color:0xbea483, kind:'ceramic' }

function pendant(body, glass, anchor, random) {
  const {pin:[x,y,z], point:[,cy], tone, size} = anchor
  const h = y - cy
  const insulator = random()<.10 ? porcelain : random()<.5 ? cap : rubber
  body.push(x,y,z,random()*Math.PI)
  const ring = (a,b,r,s,style,n=7) => body.rod([0,-a,0],[0,-b,0],r,style,n,s,false)
  ring(-.009,.026,.023,.017,rubber)
  ring(.024,h-.106,.011,.012,rubber,5)
  ring(h-.106,h-.085,.016,.033,insulator)
  ring(h-.085,h-.057,.033,.031,insulator)
  ring(h-.064,h-.058,.034,.034,lip)
  ring(h-.058,h-.048,.031,.026,copper)
  ring(h-.048,h-.034,.023,.024,{color:0xe8b197,glow:tone*.68})
  // Hairpin filament and two copper legs under the glass.
  const legs = [[-.008,-h+.038,0],[-.019,-h+.007,0],[-.009,-h-.013,.003],
    [.001,-h-.005,.006],[.008,-h-.013,.002],[.019,-h+.007,0],[.008,-h+.038,0]]
  const hot = {color:0xffdf9a,kind:'light',glow:tone*2.15}
  for (let i=1;i<legs.length;i++) {
    const lead = i===1 || i===legs.length-1
    body.rod(legs[i-1],legs[i],lead ? .0019 : .0032,
      lead ? copper : tone ? hot : rubber,4,undefined,false)
  }
  body.pop()
  glass.sphere(x,cy,z,size,size*1.02,size,{ color:[tone,random(),0] },11,8)
}

// All vertices of a pendant use the exact same cable sample. The little
// angular swing about the socket is superimposed on the slower cable sway.
function assignPivots(mesh, anchors) {
  const pos = mesh.geometry.getAttribute('position')
  const out = new Float32Array(pos.count*3)
  let i = 0
  for (let j=0; j<pos.count; j++) {
    const x = pos.getX(j), z = pos.getZ(j)
    if (Math.hypot(x-anchors[i].pin[0], z-anchors[i].pin[2])>.25) i++
    out.set(anchors[i].pivot,j*3)
  }
  mesh.geometry.setAttribute('pivot',new Float32BufferAttribute(out,3))
}

export function strings(ctx, spans, random) {
  const body = new Batch(), glass = new Batch(), anchors = [], cords = []
  for (const {p,q,sag,count,spent} of spans) {
    const line = catenary(p,q,sag)
    const at = t => {
      const pin = line(t)
      return {pin,pivot:[4*t*(1-t),.96*pin[0]+.28*pin[2],pin[1]]}
    }
    const cable = [at(0)]
    for (let j=0; j<count; j++) {
      const t=(j+.58+(random()-.5)*.053)/(count+.16)
      const lamp = at(t), [x,y,z] = lamp.pin
      cable.push(lamp)
      lamp.tone = spent===j ? 0 : .78+.35*random()
      lamp.size = .049+.005*random()
      lamp.point = [x,y-.163-random()*.025-(random()<.09 ? .046 : 0),z]
      pendant(body,glass,lamp,random)
      anchors.push(lamp)
    }
    cable.push(at(1))
    cords.push(cable)
  }
  const mesh = body.build(ctx,{ name:'Porcelain & brass · lamp holders', dynamic:true,
    bendDecl:sway, bend:'wp = swing(wp, pivot, norm);' })
  assignPivots(mesh,anchors)
  const {bulbs, cable, glow} = lamps(ctx, glass, cords, anchors)
  assignPivots(bulbs,anchors)
  return {sockets:mesh,bulbs,cable,glow}
}
