// The nearest two levels are built from curved panels. Farther down the
// avenue only the roof profile, lights and broad fields of paint survive.
export { motorPaint, motorBend } from './motors/paint.js'
import { restyle } from './motors/shaping.js'
import { car, carShape } from './motors/car.js'
import { transit } from './motors/bus.js'
import { enamel, glass, lamp, chrome, rubber, ink } from './motors/sheet.js'

const blue=glass(0x384460), shade=glass(0x232c40), sky=glass(0x7385a1)

function section(w, y, f, r, x = .14, z = .19, pitch = 0) {
  const ring = [[x-w,y,f],[w-x,y,f],[w,y,f-z],[w,y,z-r],
    [w-x,y,-r],[x-w,y,-r],[-w,y,z-r],[-w,y,f-z]]
  if (pitch) for (const p of ring) p[1] -= p[2]*pitch
  return ring
}

function cap(b, ring, paint) {
  for (let i = 1; i < ring.length - 1; i += 2)
    b.quad(ring[0],ring[i],ring[i+1],ring[i+2],paint)
}

function band(b, lo, hi, paint, edges = {}) {
  for (let i = 0; i < lo.length; i++) {
    const j = (i+1) % lo.length
    b.quad(lo[i],lo[j],hi[j],hi[i],edges[i] ?? paint)
  }
}

function project(lo, hi, i) {
  const j = (i+1) % lo.length, a = lo[i], c = hi[j], d = hi[i], e = lo[j]
  const dx = a[2]-e[2], dz = e[0]-a[0], len = Math.hypot(dx,dz)
  return (u, v, lift) => {
    return [(1-v)*(a[0]+u*(e[0]-a[0])) + v*(d[0]+u*(c[0]-d[0])) + lift*dx/len,
      (1-v)*(a[1]+u*(e[1]-a[1])) + v*(d[1]+u*(c[1]-d[1])),
      (1-v)*(a[2]+u*(e[2]-a[2])) + v*(d[2]+u*(c[2]-d[2])) + lift*dz/len]
  }
}

// Local UV, left to right as seen from outside, or nose to tail on either flank.
function panel(b, lo, hi, i, flip = i === 6) {
  const at = project(lo,hi,i)
  return (paint, u, v, w, h, slant = 0, lift = .014, topWidth = w) => {
    if (flip) { u = 1-u-w; slant = w-slant-topWidth }
    b.quad(at(u,v,lift), at(u+w,v,lift), at(u+topWidth+slant,v+h,lift), at(u+slant,v+h,lift), paint)
  }
}

function top(b, x, y, z, w, d, paint) {
  const l = x-w/2, r = l+w, n = z+d/2, f = n-d
  b.quad([l,y,n],[r,y,n],[r,y,f],[l,y,f],paint)
}

function lamps(parked) {
  return parked ? { head: chrome, tail: 0x943645, amber: 0xb17149 } : {
    head: lamp(0xfff2ca,1.11), tail: lamp(0xff344a,1.34), amber: lamp(0xff8c42,.78)
  }
}

function tires(b, width, z, radius) {
  for (const dir of [-1,1]) {
    const side = Array.from({length:6}, (_, i) => {
      const a = Math.PI*i/3
      return [dir*(width+.017),radius+radius*Math.cos(a),z+dir*radius*Math.sin(a)]
    })
    cap(b,side,rubber)
  }
}

function topper(b, y, parked) {
  const base = [[-.235,y,.38],[.235,y,.38],[.235,y,-.74],[-.235,y,-.74]]
  const ridge = [[-.055,y+.29,.31],[.055,y+.29,.31],[.055,y+.29,-.66],[-.055,y+.29,-.66]]
  const ad = parked ? 0xe8d7c4 : lamp(0xffbf90,.83)
  band(b,base,ridge,0x3a3541,{1:ad,3:ad})
  cap(b,ridge,0xe5bf90)
}

function distant(b, type, body, light, parked, variant) {
  const bus = type === 'bus', van = type === 'van', taxi = type === 'taxi'
  const {w,length:l,waist:belt,roofY:height,wind,back,reach,trail,crownW} = bus ?
    {w:1.2,length:5.5,waist:1.205,roofY:3.045,reach:5.36,trail:5.42,crownW:1.11} :
    carShape(type,variant)
  function rect(x,y,front,rear) { return [[-x,y,front],[x,y,front],[x,y,-rear],[-x,y,-rear]] }
  const base = rect(w,.12,l,l), waist = rect(w,belt,l,l)
  const roof = rect(crownW,height,reach,trail)
  band(b,base,waist,body)
  if (!bus) cap(b,waist,body)
  band(b,bus ? waist : rect(w-.09,belt,wind,back),roof,van ? body : blue,{0:blue})
  cap(b,roof,body)
  for (const i of [0,2]) {
    const face = panel(b,base,waist,i)
    for (const x of [.06,.79]) face(i ? light.tail : light.head,x,.53,.15,.24,0,.07)
  }
  if (taxi) topper(b,height,parked)
  if (bus) top(b,0,height+.08,-2.65,1.65,3.7,0x848496)
}

function compact(b, type, body, light, parked, variant) {
  const van = type === 'van', taxi = type === 'taxi', wagon = type === 'wagon'
  const square = variant === 0, sleek = variant === 1
  const {w,length:l,waist,pitch,roofY:y,wind,back,reach,trail,crownW,axle,radius}=carShape(type,variant)
  const cut = square ? .101 : sleek ? .187 : .146
  const base = section(w-.072,.173,l-.127,l-.108,cut,.21)
  const bumper = section(w,.43,l,l,cut,square ? .102 : .217)
  const deck = section(w-.087,waist,l-.16,l-.115,.12,.17,pitch)
  band(b,base,bumper,enamel(body.color,.69))
  band(b,bumper,deck,body)
  cap(b,deck,body)
  const sill = section(w-.118,waist,wind,back,.111,.218,pitch)
  const crown = section(crownW,y-.038,reach,trail,.108,.19)
  band(b,sill,crown,body,{0:blue,2:van ? body : shade,4:van ? body : blue,6:van ? body : shade})
  cap(b,crown,body)
  const nose=panel(b,bumper,deck,0), tail=panel(b,bumper,deck,4)
  nose(ink,.255,.21,.49,.54)
  for (const u of [.003,.812]) {
    nose(light.head,u,.35,.185,.36,0,.046)
    tail(light.tail,u,.24,.185,.52,0,.046)
  }
  panel(b,sill,crown,0)(sky,square ? .49 : .14,.06,square ? .222 : .146,.88,square ? .126 : .26,.046)
  if (!van) panel(b,sill,crown,4)(glass(0x526385),.47,.09,.29,.88,.18,.046)
  for (const i of [2,6]) {
    const side=panel(b,sill,crown,i)
    if (van) side(shade,.01,.045,.282,.92,0,.046)
    else side(square ? body : ink,wagon ? .295 : .38,0,.055,1,.058,.046)
  }
  if (taxi) topper(b,y-.038,parked)
  for (const z of [axle,-axle]) tires(b,w,z,radius)
}

function local(b, body, light, parked) {
  const base = section(1.155,.153,5.45,5.45)
  const sill = section(1.2,1.20,5.5,5.5)
  const lintel = section(1.185,2.78,5.42,5.47)
  const roof = section(1.155,3.045,5.26,5.32)
  band(b,base,sill,body)
  band(b,sill,lintel,ink,{0:blue,4:body})
  band(b,lintel,roof,body)
  cap(b,roof,body)
  const front=panel(b,base,sill,0), back=panel(b,base,sill,4)
  const wind=panel(b,sill,lintel,0), rear=panel(b,sill,lintel,4)
  const destination = parked ? 0x745750 : lamp(0xffb959,1.22)
  for (const u of [.014,.801]) {
    front(light.head,u,.402,.185,.23)
    back(light.tail,u,.31,.185,.51)
  }
  wind(sky,.12,.105,.24,.62,.255)
  wind(ink,0,.76,1,.24)
  wind(destination,.14,.815,.61,.12,0,.035)
  rear(ink,.067,.08,.86,.19)
  for (const i of [2,6]) {
    panel(b,base,sill,i)(enamel(0x28486a),.005,.09,.99,.26)
    panel(b,sill,lintel,i)(glass(0x475572),.06,.16,.87,.66)
  }
  top(b,0,3.061,-2.43,1.91,4.6,0x77747f)
  for (const z of [3.15,-2.95]) tires(b,1.21,z,.474)
}

// Pass white enamel for instance-tinted shells. Only the body uses white.
export function motor(b, type, paint, lod = 0, parked = false, variant = ((paint ^ (paint >>> 6)) & 255) % 3) {
  const light = lamps(parked)
  if (lod > 2) distant(b,type,enamel(paint),light,parked,variant)
  else if (lod === 2) {
    if (type === 'bus') local(b,enamel(paint),light,parked)
    else compact(b,type,enamel(paint),light,parked,variant)
  } else if (type === 'bus') transit(b,paint,lod,light,parked)
  else car(b,type,paint,lod,light,parked,variant)
}

export function motorShapes(geometry,type,lod) {
  restyle(geometry,type==='sedan' ? b=>motor(b,'sedan',0xffffff,lod,false,3) : null)
}
