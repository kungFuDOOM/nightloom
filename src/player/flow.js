// How well the run is going, from 0 to 1, and the pose rate that follows it.
//
// The figure is drawn like a hand-animated film: twelve poses a second by
// default, on twos. Clean, fast movement fills a hidden flow value and she
// goes on ones, twenty-four poses a second. An unmistakable failure, a wall
// met at speed or a fall onto the roof that has to be rolled out, drops her to
// threes for the moment of the impact and no longer. Eight a second is the
// floor: any slower reads as a fault of the machine.
//
// Nothing here changes how she moves. It reads the motor's state and decides
// how the movement is drawn.

export const ONES = 24, TWOS = 12, THREES = 8
// Up at one level and down at a lower one, so the rate never flickers.
export const RISE = .5, FALL = .36

const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x
const smooth = (a,b,x) => { const t = clamp01((x-a)/(b-a)); return t*t*(3-2*t) }

// Speed fills it, this much a second at 44 m/s and over. Speed that any
// swing reaches carries the flow only as far as STEADY, under the level
// where she goes on ones: it keeps a run that is already flowing and does
// not start one. Real speed carries it to CRUISE. Open air under her counts
// as speed, up to SKY m/s once she is well over the height of a street
// canyon: a leap off a tower is fast before it has fallen far.
const GAIN = .75, STEADY = .44, CRUISE = .78
const SKY = 34, CANYON = 40, TOWER = 110
// The rest is earned: a line let go at the right moment, a corner taken on
// the line, a zip that keeps the pace. What was earned fades this fast, per
// second, unless more is.
const FADE = .05
// Touching the city costs a share of it at once, and more while it lasts.
const TOUCHDOWN = .7, SCRAPE = .5
// A step up waits this long for a catch or a release to land on, and a
// rate once taken is kept at least this long.
const WAIT = .3, KEEP = 1
// How long the drawing stays on threes after a failure, and how long
// before another failure can put it there again.
const STUMBLE = .4, SPARE = 2.5
// A fall this hard on the feet has to be rolled out.
const HARD = 34
// Losing this share of this much speed in one step is a wall.
const CRASH = 34, KEPT = .45
// Held this high for this long, the run is at its peak.
const PEAK = .88, SUSTAIN = 1.2

export function createFlow() {
  let value = 0, fast = false, waited = 0, kept = KEEP, stumble = 0, spared = SPARE, landed = false, peak = 0, high = 0
  let mode, anchor, move, speed = 0, clean = false, started = false, ground = false, scraped = false

  function reset() {
    value = waited = stumble = peak = high = speed = 0
    spared = SPARE
    kept = KEEP
    fast = clean = started = landed = ground = scraped = false
    mode = anchor = move = undefined
    state.value = state.peak = 0
    state.rate = TWOS
  }

  // Credit from outside the motor: a ring taken through its middle, say.
  function reward(amount = 1) {
    state.value = value = clamp01(value+.15*clamp01(amount))
  }

  // `whole` says the whole figure is free to hold a drawing: no hand or
  // shoe has to follow a surface on every frame.
  function step(dt,action,whole = true) {
    if (!action || !(dt > 0)) return state
    const v = action.velocity
    const now = v ? Math.hypot(v.x,v.y,v.z) : action.speed || 0
    const on = action.mode, line = action.anchor || null, doing = action.move || null
    const air = on === 'air' || on === 'jump' || on === 'swing'
    const foot = on === 'ground' || on === 'land'
    const free = air && !action.wall && action.hoist == null
    const event = started && (on !== mode || line !== anchor || doing !== move)

    const walled = !!action.wall || on === 'wall' || on === 'vault'
    if (free) {
      const pace = now+SKY*smooth(CANYON,TOWER,action.clearance ?? 0)
      const level = STEADY*smooth(14,44,pace)+(CRUISE-STEADY)*smooth(50,66,pace)
      if (value < level) value = Math.min(level,value+dt*GAIN*smooth(14,44,pace))
      // Drifting about at no speed is not flow, on a line or off it.
      else value -= dt*(FADE+.1*(1-smooth(6,14,now)))
      // A corner taken on the line is the best thing she does.
      if (doing === 'corner') value += dt*.35
    } else if (foot) value -= dt*(now < 2 ? .5 : .25)
    else if (on === 'swim') value -= dt
    else value -= dt*.5
    if (started) {
      // Pulled onto a perch to spring off it is a move. Any other landing,
      // and any wall, is the city getting in the way.
      if (foot && !ground && move !== 'point' && doing !== 'launch') value *= TOUCHDOWN
      if (walled && !scraped) value *= SCRAPE
    }

    if (started) {
      // Let go on the way up: the motor grades it, or the flight path does.
      if (mode === 'swing' && on === 'air' && !doing) {
        // A line that lets go by itself never grades over .6, and earns little.
        const grade = action.releaseQuality ?? (v && now > 1 ? smooth(.1,.5,v.y/now) : 0)
        value += .4*Math.max(0,grade-.45)
      }
      // A zip that carries the speed on, and a spring timed off a perch.
      if (doing !== move) {
        if (doing === 'zip' && speed > 25) value += .08
        if (doing === 'launch') value += .12*(action.releaseQuality ?? .5)
      }
      // A wall met at speed stops her dead. So does the roof under a long
      // fall. A line coming taut or a landing run kept does not.
      // Nor does a line that pulls her down onto a perch, however fast.
      const wall = clean && speed >= CRASH && now <= KEPT*speed && !foot
      const fell = foot && !(mode === 'ground' || mode === 'land') && move !== 'point' &&
        (action.impact ?? 0) >= HARD
      // The failure is over when she is off the roof again, or on a line.
      if (stumble > 0 && (landed ? !foot : event)) stumble = 0
      if (wall || fell) {
        value *= wall ? .4 : .5
        // One failure on the heels of another is drawn as the first was.
        if (spared >= SPARE) {
          stumble = STUMBLE
          landed = fell
          spared = 0
        }
      }
    }
    value = clamp01(value)

    // Up on a catch or a release, when one comes soon enough. Down at once.
    kept += dt
    if (fast) {
      waited = 0
      if (value < FALL && kept >= KEEP) { fast = false; kept = 0 }
    } else if (value < RISE) waited = 0
    else {
      waited += dt
      if ((event || waited >= WAIT) && kept >= KEEP) { fast = true; kept = 0 }
    }
    stumble = Math.max(0,stumble-dt)
    spared += dt
    high = value >= PEAK ? high+dt : 0
    const top = high >= SUSTAIN && !stumble ? 1 : 0
    peak += (top-peak)*(1-Math.exp(-dt*(top ? 2.5 : 4)))
    if (peak < 1e-4) peak = 0

    mode = on; anchor = line; move = doing; speed = now; clean = free; started = true
    ground = foot; scraped = walled
    state.value = value
    state.peak = peak
    // On her feet only a roll is free to hold: a walk is never on threes.
    state.rate = stumble > 0 && whole ? THREES : fast ? ONES : TWOS
    return state
  }

  const state = {value:0,rate:TWOS,peak:0,step,reset,reward}
  return state
}
