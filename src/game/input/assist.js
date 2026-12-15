// The camera assist is one switch, for touch screens only, off until turned
// on in this browser. A thumb there has to hold the line and turn the view
// at once: with the assist the view looks after itself. In a race it leads
// to the sphere ahead, and in free roam it comes round behind the flight.
const key = 'swing-assist'

export function cameraAssist(storage=()=>localStorage) {
  let on = false
  try { on = storage().getItem(key) === 'on' } catch { /* Storage unavailable. This page only. */ }
  return {
    get on() { return on },
    set(value) {
      on = !!value
      try {
        storage().setItem(key,on ? 'on' : 'off')
      } catch { /* This page only. */ }
    }
  }
}
