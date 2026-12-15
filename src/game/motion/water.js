import { MathUtils, Vector3 } from 'three'

const { clamp } = MathUtils
const LEVEL = -22.2
const REST = .72

// The collision root stays below the surface while treading. A damped
// vertical response carries the entry impulse into a short plunge.
export function water(at,body,p,v,action) {
  const target = new Vector3()
  let initial, plunge, time
  action.splashPoint = new Vector3()
  action.splashVelocity = new Vector3()

  function observe() {
    const wet = at(p.x,p.z)
    action.water = wet ? LEVEL : null
    action.immersion = wet ? Math.max(0,LEVEL-p.y) : 0
  }

  function reset() {
    action.splashPoint.set(0,0,0)
    action.splashVelocity.set(0,0,0)
    action.splashAge = Infinity
    action.splash = 0
    action.skim = false
    time = plunge = 0
    initial = REST
    if (!at(p.x,p.z) || p.y > LEVEL) return
    // A water start can now coincide with a passing deck. Stand on the
    // nearest safe surface above the hull.
    p.y = body.below(p.x,LEVEL,p.z,REST)?.y ?? LEVEL-REST
    if (!body.clear(p.x,p.y,p.z)) {
      const deck = body.below(p.x,LEVEL+5,p.z,5)
      if (deck && body.clear(p.x,deck.y,p.z)) p.y = deck.y
      else p.y = body.below(p.x,1e4,p.z)?.y ?? p.y
    }
  }

  function contact() {
    return v.y <= 0 && p.y <= LEVEL && at(p.x,p.z)
  }

  function enter(dive) {
    const speed = Math.hypot(v.x,v.z)
    const impact = Math.max(0,-v.y)
    // Let one fast, shallow approach skip, then settle into the water.
    // A new arc high enough to stay aloft can skim again.
    const skim = !dive && speed > 19 && impact < Math.min(20,speed*.56) &&
      action.splashAge > 1.35 && body.clear(p.x,LEVEL,p.z)
    const past = Math.min(1/60,(LEVEL-p.y)/Math.max(.01,impact))
    action.splashPoint.copy(p).addScaledVector(v,-past).y = LEVEL
    action.splashVelocity.copy(v)
    action.splash = impact
    action.splashAge = 0
    action.skim = skim
    if (skim) {
      v.x *= .86
      v.z *= .86
      v.y = clamp(speed*.15+impact*.13,4.4,9.5)
      p.y = LEVEL
      return true
    }
    // A launch can strike the underside of an overhang while the feet
    // are still submerged. Leave room for the head when settling.
    initial = clamp(LEVEL-p.y,0,.34)
    if (body.clear(p.x,LEVEL-initial,p.z)) p.y = LEVEL-initial
    else initial = LEVEL-p.y
    plunge = clamp((impact-6)*.042,0,1.31)
    time = 0
    v.multiplyScalar(.7)
    return false
  }

  function launchClear() {
    return body.clear(p.x,LEVEL+.22,p.z)
  }

  function swim(dt,intent,input,wind,heading) {
    time += dt
    const depth = REST+Math.exp(-time*5.5)*((initial-REST)*Math.cos(time*10)+plunge*Math.sin(time*10))
    const pace = input.walk ? 2.2 : input.run ? 8.4 : 4.8
    target.copy(intent).multiplyScalar(pace)
    const drag = intent.lengthSq() < .01 ? 3.3 : target.dot(v) < 0 ? 7.4 : 5.6
    v.lerp(target,1-Math.exp(-drag*dt))
    v.y = (LEVEL-depth-p.y)/dt
    wind(p,v,dt,false,heading)
    return body.move(p,v,dt,false,heading)
  }

  return {observe,reset,contact,enter,launchClear,swim}
}
