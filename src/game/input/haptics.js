// A short vibration under the thumb when an action button takes a press,
// where the device can do it. On unless turned off in this browser, and
// never with reduced motion asked for.
const key = 'swing-haptics'
// Milliseconds for each button: a tick, and a firmer one for a jump.
export const PULSE = {grip:10, jump:16, dive:10}

export function haptics({device=()=>navigator, calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,
  storage=()=>localStorage}={}) {
  let on = true, able = false
  try { able = typeof device().vibrate === 'function' } catch { /* No such device. */ }
  try { on = storage().getItem(key) !== 'off' } catch { /* Storage unavailable. This page only. */ }
  return {
    get on() { return on },
    get able() { return able },
    set(value) {
      on = !!value
      try {
        if (on) storage().removeItem(key)
        else storage().setItem(key,'off')
      } catch { /* This page only. */ }
    },
    // A pulse for a press of `role`. Says whether one was asked for.
    tap(role) {
      if (!able || !on || !PULSE[role]) return false
      try {
        if (calm()) return false
        device().vibrate(PULSE[role])
      } catch { return false }
      return true
    }
  }
}
