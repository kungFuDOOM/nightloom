// Animate on twos. The film look holds each drawing of the figure for two
// frames of a 24 fps reel, twelve poses a second, while the camera and the
// city keep moving on every frame. Only the joints are held. The root keeps
// its place on the motor's path, so travel never stutters.
//
// How long a drawing is held follows the run: on ones when it flows, on
// threes through a failure. See flow.js.
//
// The clock is game time, not display frames, so the rhythm is the same at
// 30, 60 or 144 Hz. A change of action (a catch, a release, a landing) always
// shows on its own tick and restarts the count, as an animator would key it.
import { createFlow, TWOS } from './flow.js'

const ones = .07

// Always on. ?twos=0 turns it off for one visit, to compare.
function stored() {
  try {
    const query = new URLSearchParams(globalThis.location?.search ?? '').get('twos')
    if (query != null) return query !== '0' && query !== 'off'
  } catch {}
  return true
}

// Shared by every figure. Off, every frame is a new drawing whatever the run is doing.
export const cadence = {
  twos: stored(),
  rate: TWOS
}

// Which joints hold in each action. With a hand or a shoe on a surface the
// limb has to track it on every frame, or it would slide against the wall.
const WHOLE = 2, UPPER = 1, NONE = 0
function reach(action, stunt) {
  if (!action) return NONE
  if (stunt) return WHOLE
  switch (action.mode) {
    // The pushing toe stays on the roof for the first few ticks of a leap.
    case 'jump': return action.age < .12 ? UPPER : WHOLE
    case 'air': return WHOLE
    case 'swing': return action.hoist != null ? NONE : WHOLE
    case 'ground': case 'land': return action.beam ? NONE : UPPER
    default: return NONE
  }
}

export function poseHold(bones) {
  const n = bones.length
  const live = new Float64Array(n*7), held = new Float64Array(n*7)
  const upper = bones.map(b => !/^(root|hip|upperleg|lowerleg|foot|ball)/.test(b.name))
  let shown = false, since = 0, event = -1, mode, hand, anchor, act, scope = NONE, fresh = true
  const pace = createFlow()

  function read(store) {
    for (let i = 0, k = 0; i < n; i++, k += 7) {
      const {quaternion: q, position: p} = bones[i]
      store[k] = q.x; store[k+1] = q.y; store[k+2] = q.z; store[k+3] = q.w
      store[k+4] = p.x; store[k+5] = p.y; store[k+6] = p.z
    }
  }
  function write(store, part) {
    for (let i = 0, k = 0; i < n; i++, k += 7) {
      if (part && !upper[i]) continue
      bones[i].quaternion.set(store[k], store[k+1], store[k+2], store[k+3])
      bones[i].position.set(store[k+4], store[k+5], store[k+6])
    }
  }

  // Before the next pose is computed, put back the one the solvers left.
  function restore() {
    if (shown) write(live, false)
    shown = false
  }

  // After the solvers. Returns true when the joints were replaced.
  function apply(t, dt, reset, action, stunt) {
    if (reset) pace.reset()
    const free = reach(action, stunt)
    const {rate} = pace.step(dt, action, free === WHOLE)
    const next = cadence.twos ? free : NONE
    const changed = reset || fresh || next !== scope || action.mode !== mode || stunt !== act ||
      (action.hand || 0) !== hand || (action.anchor || null) !== anchor
    scope = next
    mode = action?.mode
    hand = action?.hand || 0
    anchor = action?.anchor || null
    act = stunt
    fresh = false
    if (!next || !(dt > 0)) {
      fresh = true
      return false
    }
    // The first drawings of a new action go by on ones, as fast action
    // does on film: a blend out of the old pose is never held as a key.
    if (changed) event = t
    if (changed || t - event < ones || t - since >= 1/rate - 1e-6) {
      since = t - event < ones ? t : since + Math.floor((t - since)*rate + 1e-6)/rate
      read(held)
      return false
    }
    read(live)
    write(held, next === UPPER)
    shown = true
    return true
  }
  return {restore, apply, pace}
}
