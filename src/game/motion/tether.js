import { Vector3, MathUtils } from 'three'

const { clamp, smoothstep } = MathUtils

// The corner swing: how hard a turn has to be asked for, how close the
// corner must be, and the orbit it gives.
export const CORNER = {
  ask:.9, hold:.07, speed:15, reach:34, far:62, tight:6.5, wide:15, reel:24, turn:3.3, gain:.04, scan:.07
}

const corners = [[1,1],[1,-1],[-1,1],[-1,-1]]
const solidCorner = s => !s.dynamic && s.grip && s.player && !s.r && !s.slope && s.h >= 4 &&
  Math.min(s.w,s.d) >= 2 && (s.tag === 'building' || s.tag === 'bridgewall' || s.tag === 'pier')

// Tether to the vertical edge of a building and whip around it. The line
// is short and level, so the turn is tight and the speed is kept.
export function tether(geo,body,p,v,action) {
  const point = new Vector3(), origin = new Vector3(), probe = new Vector3()
  const exit = new Vector3(), near = [], around = []
  // What a search reports: the building, the point on its edge, how wide
  // to go round it and how far ahead it is. One for the turn in hand, one
  // for each side as the scout sees it.
  const spot = () => ({solid:null, anchor:new Vector3(), radius:0, reach:0})
  const turn = spot(), left = spot(), right = spot()
  const {anchor} = turn
  let side, turned, net, age, asked = 0, pace, coming = 0, goal, made, scan = 0, flip = 1

  function reset() {
    asked = coming = 0
    turn.solid = null
  }

  // Room for the body with a margin to spare, at the player's height.
  function room(x,z,r) {
    for (const s of geo.query(x-r,z-r,x+r,z+r,around,p.y,p.y+1.8)) {
      if (s.player === false || s.dynamic) continue
      if (geo.top(s,x,z) <= p.y+.05 || geo.bottom(s,x,z,r) >= p.y+1.8) continue
      if (geo.overlap(s,x,z,r)) return false
    }
    return true
  }

  // Walk the orbit from abeam of the corner through a quarter turn, then
  // the way out along the far face. The body and the line must stay
  // clear all the way, with space beside the wall on the way out.
  function open(s,cx,cz,r,sign,ux,uz) {
    // Bearing from the corner to the player when abeam of it.
    const a0 = Math.atan2(sign*ux,-sign*uz)
    for (let i=1; i<=4; ++i) {
      const a = a0-sign*i*Math.PI/8
      const x = cx+Math.cos(a)*r, z = cz+Math.sin(a)*r
      if (!room(x,z,.75)) return false
      probe.set(x,p.y+1.28,z)
      if (geo.occluded(probe,point,s.id)) return false
    }
    const nx = sign*uz, nz = -sign*ux
    for (let i=1; i<=3; ++i)
      if (!room(cx+ux*r+nx*i*5.5,cz+uz*r+nz*i*5.5,2.4)) return false
    return true
  }

  // The nearest corner on the side the player is turning to, ahead of
  // or just beside them, that they could round without hitting anything.
  function find(sign,ux,uz,speed,out) {
    // Take a corner within reach now. One a little further on is worth
    // holding the present course for.
    const lead = Math.min(CORNER.reach,8+speed*.75), far = Math.min(CORNER.far,lead+speed*.7)
    let best = Infinity
    out.solid = null
    // Unit vector across the travel, pointing into the turn.
    const nx = sign*uz, nz = -sign*ux
    for (const s of geo.query(p.x-far,p.z-far,p.x+far,p.z+far,near,p.y-1,p.y+3)) {
      if (!solidCorner(s) || s.minY > p.y+.4 || s.maxY < p.y+2.6) continue
      const {cos:c,sin:q} = s
      for (const [a,b] of corners) {
        const u = a*s.w*.5, w = b*s.d*.5
        const cx = s.x+u*c+w*q, cz = s.z-u*q+w*c
        const rx = cx-p.x, rz = cz-p.z
        const ahead = rx*ux+rz*uz, across = rx*nx+rz*nz
        if (ahead < -3 || ahead > far || across < 3.2 || across > 27) continue
        // The building has to lie inside the turn, beyond its corner.
        const inward = (s.x-cx)*nx+(s.z-cz)*nz
        if (inward < 0) continue
        const cost = Math.abs(ahead-4)*.7+Math.abs(across-10)*.5
        if (cost >= best) continue
        point.set(cx,clamp(p.y+1.28+across*.14,s.minY+.3,s.maxY-.15),cz)
        origin.copy(p).y += 1.28
        if (geo.occluded(origin,point,s.id)) continue
        // Swing wider when the far face would be too close on the way out.
        let r = clamp(across,CORNER.tight,CORNER.wide), tries = 4
        while (tries && !open(s,cx,cz,r,sign,ux,uz)) {
          r += 3
          --tries
        }
        if (!tries) continue
        best = cost
        out.solid = s
        out.reach = ahead
        out.radius = r
        out.anchor.copy(point)
      }
    }
    return out.solid ? out.reach <= lead ? 1 : -1 : 0
  }

  // Keep an eye out for a corner on either side, one side at a time,
  // a few times a second: enough for a cue on screen. A side is null
  // when a hard turn that way would find nothing to swing round.
  function scout(dt,airborne) {
    const speed = Math.hypot(v.x,v.z)
    if (!airborne || speed < CORNER.speed) {
      action.cornerLeft = action.cornerRight = null
      scan = 0
      flip = 1
      return
    }
    scan -= dt
    if (scan > 0) return
    scan = CORNER.scan
    flip = -flip
    const seen = flip > 0 ? left : right
    const found = find(flip,v.x/speed,v.z/speed,speed,seen)
    if (flip > 0) action.cornerLeft = found ? seen.anchor : null
    else action.cornerRight = found ? seen.anchor : null
  }

  // A hard turn asked for while holding the line: stick or view at
  // least CORNER.ask radians off the travel, for a moment.
  function wants(dt,heading) {
    const speed = Math.hypot(v.x,v.z)
    coming -= dt
    if (speed < CORNER.speed) return asked = 0
    const dot = (v.x*heading.x+v.z*heading.z)/speed
    if (Math.acos(clamp(dot,-1,1)) < CORNER.ask) return asked = 0
    asked += dt
    return asked >= CORNER.hold ? Math.sign(heading.x*v.z-heading.z*v.x) || 1 : 0
  }

  // A turn asked for with the stick ends where the stick points. One
  // thrown from the swing button has no direction of its own: it goes
  // a quarter turn, out along the far face of the building.
  function start(sign,thrown=false) {
    const speed = Math.hypot(v.x,v.z)
    if (speed < CORNER.speed) return false
    const ux = v.x/speed, uz = v.z/speed
    const found = find(sign,ux,uz,speed,turn)
    if (found <= 0) {
      // Look again shortly. The corner may only just be coming up.
      asked = CORNER.hold-.06
      coming = found ? .1 : 0
      turn.solid = null
      return false
    }
    coming = 0
    side = sign
    turned = net = age = asked = 0
    pace = speed
    goal = thrown
    made = false
    if (goal) {
      // Out along the building's far face if that is close to square
      // across the travel, else along the street grid, else square across.
      const {cos:c,sin:q} = turn.solid
      const nx = sign*uz, nz = -sign*ux
      const a = c*nx-q*nz, b = q*nx+c*nz
      if (Math.abs(a) > .9) exit.set(Math.sign(a)*c,0,-Math.sign(a)*q)
      else if (Math.abs(b) > .9) exit.set(Math.sign(b)*q,0,Math.sign(b)*c)
      else if (Math.abs(nx) > .85) exit.set(Math.sign(nx),0,0)
      else if (Math.abs(nz) > .85) exit.set(0,0,Math.sign(nz))
      else exit.set(nx,0,nz)
    }
    return true
  }

  // One tick of the orbit. False when it is over: the travel has come
  // round to the heading or to the way out, or the line has nothing left
  // to pull against.
  function swing(dt,heading,grip) {
    const {solid,radius} = turn
    if (!grip || !solid) return false
    age += dt
    origin.copy(p).y += 1.28
    const rx = anchor.x-p.x, rz = anchor.z-p.z
    const dist = Math.hypot(rx,rz)
    if (dist < 2 || age > 2.2 || geo.occluded(origin,anchor,solid.id)) return false
    const speed = Math.hypot(v.x,v.z)
    if (speed < 6) return false
    const ax = rx/dist, az = rz/dist
    const before = Math.atan2(v.x,v.z)
    // Draw the line in to the orbit: fast from far out, easing as it
    // nears the radius, and rigid there so the turn stays round.
    const radial = v.x*ax+v.z*az
    const draw = clamp((dist-radius)*4,0,CORNER.reel)
    if (radial < draw || dist < radius*1.2) {
      v.x += ax*(draw-radial)
      v.z += az*(draw-radial)
    }
    const now = Math.hypot(v.x,v.z)
    if (now > 1) {
      v.x *= pace/now
      v.z *= pace/now
    }
    const after = Math.atan2(v.x,v.z)
    net += Math.atan2(Math.sin(after-before),Math.cos(after-before))
    turned = Math.abs(net)
    // Hold a level line through the turn.
    v.y += (2-v.y)*(1-Math.exp(-dt*5))
    const load = clamp(pace*pace/Math.max(radius,dist)/170,0,1)*smoothstep(age,0,.12)
    action.tension += (load-action.tension)*(1-Math.exp(-dt*14))
    // What is left of the turn, measured the way it is going. Running
    // past the heading ends it as well.
    const to = goal ? exit : heading
    const left = side*Math.atan2(to.x*v.z-to.z*v.x,v.x*to.x+v.z*to.z)
    if (goal) {
      made = left < .07
      return !made && turned < CORNER.turn
    }
    return !(turned > .35 && left < .17) && turned < CORNER.turn
  }

  // Let go with a little of the whip.
  function release() {
    const gain = 1+CORNER.gain*smoothstep(turned,.5,1.4)
    if (made) {
      // A thrown turn that came all the way round leaves square down the street.
      const speed = Math.hypot(v.x,v.z)*gain
      v.x = exit.x*speed
      v.z = exit.z*speed
    } else {
      v.x *= gain
      v.z *= gain
    }
    v.y = Math.max(v.y,4)
    turn.solid = null
    return turned
  }

  return {reset,wants,start,swing,release,scout,anchor,exit,get coming() { return coming > 0 },get side() { return side },
    get turned() { return turned },get thrown() { return goal },get made() { return made }}
}
