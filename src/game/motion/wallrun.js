import { Vector3, MathUtils } from 'three'
import { rideable } from './bank.js'

const { clamp } = MathUtils

// A wall met at a glancing angle with no line on, below swinging speed,
// is run along. The run keeps the speed brought along the wall, sinks
// slowly and levels off a stride above the street. It ends in a kick
// away, a climb, the end of the wall or of its time.
//
// least   m/s along the wall needed to start
// keep    m/s a run never falls below
// swing   m/s over the ground above which nothing starts: a swing going
//         past a building is left alone
// time    seconds a run can last
// sink    m/s a run comes down at, at most
// clear   metres the feet stay above the street
export const RUN = {least:4, keep:8, swing:30, time:3, sink:3, clear:1, reach:.62}

export function wallRun(geo,body,p,v,action,G) {
  const normal = new Vector3(), along = new Vector3(), near = []
  let face = null, spent = null, speed = 0, age = 0, lean = 0, idle = 0, back = 0, steered = false

  // A flat side of a square-cornered building, met on the face itself.
  const flush = (s,nx,nz) => !s.r && !s.slope &&
    Math.max(Math.abs(nx*s.cos-nz*s.sin),Math.abs(nx*s.sin+nz*s.cos)) > .999

  function touching(s,x,z) {
    const hit = geo.overlap(s,x,z,RUN.reach)
    return !!hit && hit.nx*normal.x+hit.nz*normal.z > .99
  }

  // The wall under the hand at a point: the same face, or the next
  // building where it stands flush with this one.
  function wall(s,x,z) {
    if (touching(s,x,z)) return s
    for (const q of geo.query(x-1,z-1,x+1,z+1,near,p.y+.3,p.y+1.4))
      if (q !== s && q !== spent && rideable(q) && !q.r && !q.slope && touching(q,x,z) &&
          geo.top(q,x,z)-p.y > 1.7 && p.y+.85 >= geo.bottom(q,x,z)) return q
    return null
  }

  // `steer` is the unit direction asked for, `still` a stick at rest and
  // `carry` the speed over the ground brought to the wall. The body has
  // already been turned along the wall by the contact.
  function start(side,steer,still,carry,grounded) {
    if (!side) return false
    const {s,nx,nz} = side
    if (s === spent || !rideable(s) || !flush(s,nx,nz)) return false
    if (carry > RUN.swing || v.y < -25) return false
    const pace = v.z*nx-v.x*nz
    if (Math.abs(pace) < RUN.least) return false
    const sign = Math.sign(pace)
    // The stick only has to agree. Held square into the wall it asks for
    // the climb. Pulled off the wall, or back the way the body came, it
    // asks for neither. On foot it has to lean into the wall a little,
    // or every shop front brushed in passing would be run along.
    const press = still ? 0 : -(steer.x*nx+steer.z*nz)
    if (press > .77 || press < (grounded ? .2 : -.1)) return false
    if (!still && (steer.z*nx-steer.x*nz)*sign < -.1) return false
    // Room for the whole body on the face, and a few strides of wall
    // ahead. From the street the wall has to stand two storeys clear:
    // anything lower is climbed over, as before.
    if (geo.top(s,p.x,p.z)-p.y < (grounded ? 6 : 3) || p.y+.85 < geo.bottom(s,p.x,p.z)) return false
    normal.set(nx,0,nz)
    const lead = Math.max(2.5,.3*Math.abs(pace))
    if (!touching(s,p.x,p.z) || !wall(s,p.x-nz*sign*lead,p.z+nx*sign*lead)) return false
    face = s
    spent = null
    along.set(-nz*sign,0,nx*sign)
    speed = clamp(Math.max(Math.abs(pace),.85*carry),RUN.keep,RUN.swing)
    age = lean = idle = back = 0
    steered = !still
    v.copy(along).multiplyScalar(speed).y = grounded ? 0 : clamp(v.y,-2*RUN.sink,9)
    action.runWall = normal
    return true
  }

  // What the stick asks of the run: 'climb' when held into the wall,
  // 'hop' when let go, 'away' when pulled off it or back along it.
  function wants(dt,steer,still) {
    const press = still ? 0 : -steer.dot(normal)
    if (!still) steered = true
    idle = still && steered ? idle+dt : 0
    lean = press > .8 ? lean+dt : 0
    back = !still && steer.dot(along) < -.6 ? back+dt : 0
    if (press < -.3 || back > .15) return 'away'
    if (idle > .15) return 'hop'
    return lean > .1 ? 'climb' : null
  }

  // One tick along the wall. Returns the floor when the feet reach one,
  // 'over' when its time is up, false when the wall ends or something
  // stands in the way, true while it lasts.
  function run(dt) {
    age += dt
    speed = Math.max(RUN.keep,speed-(1+.05*speed)*dt)
    // Come down slowly, easing out a stride above whatever is below,
    // and step up to that height from the street.
    const floor = body.below(p.x,p.y,p.z,RUN.clear+1.5)
    const room = floor ? p.y-floor.y-RUN.clear : Infinity
    v.y = Math.max(room < 0 ? Math.min(2.2,-4*room) : -Math.min(RUN.sink,4*room),v.y-.15*G*dt)
    v.x = along.x*speed-normal.x
    v.z = along.z*speed-normal.z
    const {support,impact} = body.move(p,v,dt,false,null,false)
    const left = v.x*along.x+v.z*along.z
    v.x = along.x*left
    v.z = along.z*left
    if (support) return {support,impact}
    if (age > RUN.time) return 'over'
    const on = left < .6*speed ? null : wall(face,p.x,p.z)
    if (!on || p.y >= geo.top(on,p.x,p.z) || p.y+.85 < geo.bottom(on,p.x,p.z)) return false
    face = on
    return true
  }

  // Leave the wall. A kick goes away and up and keeps the speed along
  // the wall; a hop is the same with less in it; 'away' only lets go.
  function leave(how) {
    if (!face) return
    if (how === 'kick' || how === 'hop') {
      const full = how === 'kick'
      v.copy(along).multiplyScalar(speed).addScaledVector(normal,full ? 10 : 6)
      v.y = clamp(v.y,0,full ? 4 : 2)+(full ? 14 : 8)
    } else if (how === 'away') v.addScaledVector(normal,4)
    spent = how === 'climb' ? null : face
    face = null
    action.runWall = null
  }

  // The same wall is not run again until it has been left behind.
  function rest(s) {
    if (s !== spent) spent = null
  }

  function clear() {
    face = spent = null
    action.runWall = null
  }

  return {start,wants,run,leave,rest,clear,normal,along,
    get on() { return !!face }, get face() { return face }, get pace() { return speed }}
}
