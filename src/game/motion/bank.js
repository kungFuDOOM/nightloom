import { Vector3, MathUtils } from 'three'

const { clamp } = MathUtils

export const rideable = s => !s.dynamic && s.grip && s.player && (!s.r || s.r >= 2) && s.h >= 2.5 &&
  (s.tag === 'building' || s.tag === 'bridgewall' ||
    s.tag === 'pier' && Math.min(s.w,s.d) >= 2.5 && s.h > 6)

// At a head-on impact, spend the incoming velocity on height. A steep
// tether on the same face maintains the run as long as the player presses
// into it. Turning toward open space immediately frees the next throw.
export function wallRide(geo,body,p,v,action,rope) {
  const normal = new Vector3(), point = new Vector3()
  const end = new Vector3(), planNormal = new Vector3(), probes = []
  let face, slide, blocked, target, line, spent, pulled
  function finish() {
    face = null
    action.ascent = null
    action.hoist = null
    action.holdDist = 0
  }

  function clear() {
    finish()
    slide = blocked = target = line = spent = null
  }

  function block() {
    blocked = face
    finish()
  }

  function measure() {
    if (!face) return
    const hit = geo.overlap(face,p.x,p.z,.86)
    if (hit) action.holdDist = .86-hit.depth
  }

  // Once the player turns to follow the wall, guide along the desired
  // tangent while there is actual contact. Never pick a side for them.
  function align(heading) {
    if (!slide) return
    const hit = geo.overlap(slide,p.x,p.z,.42)
    const dot = heading.dot(normal)
    if (!hit || p.y >= geo.top(slide,p.x,p.z) || dot <= -.71 || dot >= 0 ||
        hit.nx*normal.x+hit.nz*normal.z < .99) slide = null
    else heading.addScaledVector(normal,-dot).normalize()
  }

  function ahead(to) {
    return geo.query(Math.min(p.x,to.x)-.36,Math.min(p.z,to.z)-.36,
      Math.max(p.x,to.x)+.36,Math.max(p.z,to.z)+.36,probes,
      Math.min(p.y,to.y),Math.max(p.y,to.y)+1.69)
  }

  // Check the requested course against projecting corners using the
  // swing's arc estimate. The regular steering eases into the new aim.
  function skim(heading,speed) {
    const lead = .8, reach = speed*lead
    point.copy(p).addScaledVector(heading,reach)
    point.y += lead*(v.y-7*lead)
    let turn = 0, dx = 0, dz = 0
    for (const s of ahead(point)) {
      if (s.dynamic || !s.player || s.r || s.tag !== 'building' && s.tag !== 'platform') continue
      // Measure across the wall in its local frame. Within 20 degrees
      // of parallel, we can shed inward drift without reversing it.
      const {cos:c,sin:q} = s
      const side = Math.abs(heading.x*c-heading.z*q) < .34
      const nx = side ? c : q, nz = side ? -q : c
      const across = heading.x*nx+heading.z*nz
      if (Math.abs(across) > .34) continue
      const sign = Math.sign(across)
      const gap = ((s.x-p.x)*nx+(s.z-p.z)*nz)*sign-(side ? s.w : s.d)*.5
      if (gap < 0) continue
      const hit = geo.sweep(s,p,point,.35,1.69)
      if (!hit || hit.ny > 0) continue
      const change = Math.abs(across)-Math.max(0,gap-1.5)/reach
      if (change > turn) {
        turn = change
        dx = nx*sign
        dz = nz*sign
      }
    }
    if (!turn) return false
    heading.x -= dx*turn
    heading.z -= dz*turn
    heading.normalize()
    return true
  }

  // Lead a fast, square approach with a real high grip on the wall.
  // Draw up on it while the player tucks their legs for the first step.
  function approach(heading,power,steering) {
    if (target && (line !== action.anchor || planNormal.dot(heading) > -.71)) target = null
    if (target) return false
    const speed = Math.hypot(v.x,v.z)
    const lead = .52
    const forward = heading.dot(v)
    if (speed < 12 || forward < speed*.75) return false
    // Reserve the assist for the extra momentum from a fast catch.
    const bank = steering > .05 && speed > 55 && action.catchAge < 5 && forward > .94*speed &&
      skim(heading,speed)
    // A high-speed catch levels out the arc. Look across the bottom of
    // the swing for a wall that the unarrested fall would pass below.
    const falling = v.y < -55 && speed > 21
    end.copy(p).addScaledVector(v,lead)
    if (bank) {
      end.x = p.x+heading.x*speed*lead
      end.z = p.z+heading.z*speed*lead
    }
    if (falling) end.y = p.y
    let first, solid
    for (const s of ahead(end)) {
      if (!rideable(s)) continue
      const hit = geo.sweep(s,p,end,.35,1.69)
      if (!hit || hit.ny || first && first.t <= hit.t ||
          heading.x*hit.nx+heading.z*hit.nz > -.79) continue
      const x = p.x+(end.x-p.x)*hit.t-hit.nx*.35
      const z = p.z+(end.z-p.z)*hit.t-hit.nz*.35
      const top = geo.top(s,x,z)
      if (top < p.y+(falling ? 5 : 9)) continue
      point.set(x,Math.min(top-.08,p.y+(power ? 57 : 44)),z)
      first = hit
      solid = s
    }
    if (!first || first.t < (falling ? .16 : .36)) return false
    if (!rope.hoist(point,heading)) return false
    planNormal.set(first.nx,0,first.nz)
    target = solid
    line = action.anchor
    return true
  }

  function ramp(heading,dt) {
    if (!target || line !== action.anchor) return
    const speed = Math.hypot(v.x,v.z)
    const left = (p.x-line.x)*planNormal.x+(p.z-line.z)*planNormal.z-.35
    if (left < 0 || p.y > geo.top(target,line.x,line.z) || planNormal.dot(heading) > -.71) {
      target = null
      return
    }
    const control = Math.sqrt(Math.max(0,2*94*left))+3.2
    if (speed < control || heading.dot(v) < speed*.75) return
    const braking = action.catchAge < .5 ? 260 : 139
    const k = Math.max(control,speed-braking*dt)/speed
    v.x *= k
    v.z *= k
  }

  function aiming() { return !!target && line === action.anchor }

  function pull(power) {
    const hit = geo.overlap(face,p.x,p.z,.86)
    if (!hit) return false
    const gap = .86-hit.depth
    point.set(p.x-hit.nx*gap,p.y,p.z-hit.nz*gap)
    const y = Math.min(geo.top(face,point.x,point.z)-.08,p.y+(power ? 51 : 39))
    if (y < p.y+5) return false
    point.y = y
    // A lip can hide the top corner while leaving the face below it
    // exposed. Try the next stretch of the same vertical face.
    if (rope.hoist(point)) return true
    point.y = Math.min(y-1,p.y+14)
    return point.y >= p.y+5 && rope.hoist(point)
  }

  // With `free` the run is made on the speed brought to the wall alone:
  // no line is thrown, and it lasts as long as that speed does.
  function enter(side,heading,power,free=false) {
    if (!side) return false
    const {s,nx,nz,speed} = side
    if (!rideable(s) ||
        p.y >= geo.top(s,p.x,p.z) || p.y+.85 < geo.bottom(s,p.x,p.z) || s === blocked) return false
    const hit = geo.overlap(s,p.x,p.z,.41)
    if (!hit || hit.nx*nx+hit.nz*nz < .99) return false
    normal.set(nx,0,nz)
    if (normal.dot(heading) > -.71) {
      slide = s
      return false
    }
    slide = null
    face = s
    action.ascent = normal
    action.hoist = 0
    action.holdDist = .41-hit.depth
    const rise = free ? clamp(.9*speed+.55*v.y,12,40) : clamp(.8*speed+.55*v.y,9,power ? 38 : 30)
    const lip = geo.top(s,p.x,p.z)-p.y
    const step = lip < 5.2 ? Math.sqrt(47*(lip+.54)) : 0
    // A descending impact slides into the loaded rope. Let its tension
    // brake the fall before turning upward on the same face.
    v.set(0,v.y < -25 ? v.y : Math.max(v.y,rise,step),0)
    pulled = false
    if (!free && (target !== face || line !== action.anchor)) {
      rope.release()
      pull(power)
    }
    target = null
    return true
  }

  function guide(heading,power,dt,free=false) {
    spent = null
    if (!face) return false
    const hit = geo.overlap(face,p.x,p.z,.86)
    const height = geo.top(face,p.x,p.z)
    if (!hit || p.y+.85 < geo.bottom(face,p.x,p.z) || p.y >= height ||
        normal.dot(heading) > -.71 || hit.nx*normal.x+hit.nz*normal.z < .99) {
      slide = face
      finish()
      rope.release()
      align(heading)
      const carry = Math.min(20,Math.abs(v.y)*.64)
      v.x = heading.x*carry
      v.z = heading.z*carry
      v.y *= .83
      return false
    }
    if (free) {
      if (v.y < 1.5) {
        // Out of speed within reach of the top: one pull gets over it.
        // Further down the hands take over from here.
        const lip = height-p.y
        if (lip < 5.2 && !pulled) {
          pulled = true
          v.y = Math.sqrt(47*(lip+.54))
        } else {
          spent = face
          finish()
          return false
        }
      }
    } else if (!action.anchor && !pull(power) && v.y < 1) {
      block()
      return false
    }
    action.hoist += dt
    // Give the head space under a shallow coping.
    let out = 0
    const ahead = Math.min(Math.max(3.5,v.y*.18),height+.1-p.y)
    const steps = Math.ceil(ahead/1.45)
    for (let i=1; i<=steps; ++i) {
      const y = p.y+ahead*i/steps
      while (out < hit.depth && !body.clear(p.x+normal.x*out,y,p.z+normal.z*out)) out += .045
    }
    if (out > hit.depth) out = 0
    const tuck = Math.min(Math.max(3.7,v.y*.22),out/dt)
    v.x = normal.x*tuck
    v.z = normal.z*tuck
    return true
  }
  return {enter,guide,clear,align,block,measure,approach,aiming,ramp,skim,get spent() { return spent }}
}
