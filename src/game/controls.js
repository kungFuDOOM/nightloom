import { overlay } from './input/overlay.js'
import { pointers } from './input/pointers.js'
import { gamepad } from './input/gamepad.js'

const shortcuts = {
  KeyP:'togglePause', Escape:'togglePause', Slash:'togglePause',
  KeyR:'reset', KeyV:'reset', KeyF:'face', KeyT:'face', KeyH:'hide'
}
const actions = {
  KeyE:'grip', Space:'jump', KeyQ:'dive', ControlLeft:'dive', ControlRight:'dive'
}
const directions = new Set([
  'KeyW','KeyA','KeyS','KeyD','KeyC','ShiftLeft','ShiftRight',
  'ArrowLeft','ArrowRight','ArrowUp','ArrowDown'
])

// A quick tap between simulation steps must still get one full tick, even
// during frame drops. Overlapping hands/keys count as one continuous hold.
function button() {
  const sources = new Set()
  let value = false, edges = 0
  return {
    set(source, on) {
      const before = sources.size > 0
      if (on) sources.add(source)
      else sources.delete(source)
      if (before !== (sources.size > 0)) edges++
    },
    tick() {
      if (edges) {
        edges--
        value = !value
      }
      return value
    },
    get value() { return value },
    reset() { sources.clear(); value = false; edges = 0 }
  }
}

export function controls(canvas, config) {
  const abort = new AbortController()
  function on(target, type, fn, options) {
    target.addEventListener(type, fn, { signal:abort.signal, ...options })
  }
  // `assist` and `haptics` are a touch screen's two settings: the view that
  // looks after itself, and the pulse under a pressed button.
  const state = { paused:false, sound:false, night:false, hide:false, boundary:false, summit:false,
    board:false, quality:'auto', assist:false, haptics:false }
  // The saved settings, so the first frame does not announce them.
  state.sound = !!config.sound?.on
  state.assist = !!config.assist?.on
  state.haptics = !!config.haptics?.on
  const keys = new Set()
  const jump = button(), grip = button(), dive = button()
  let gripWins = false
  const held = {jump, grip, dive}
  const ui = overlay(on, state, invoke, !!config.haptics?.able)
  const pointer = pointers(on, canvas, state, held, ui, invoke, role=>config.haptics?.tap(role))
  const pad = gamepad(on, state, held, ui, invoke)
  // The pause menu offers Vibration to a gamepad that can rumble.
  ui.rumbles = pad.haptic

  function invoke(action, event) {
    if (action === 'hide') return sync({hide:!state.hide})
    if (action === 'fullscreen') return ui.fullscreen()
    // Escape, B or Resume from a panel the menu opened goes back to the menu.
    if (action === 'togglePause' && ui.back()) return
    if (event?.type === 'cancel' && pointer.justExited) return
    // A mouse click that resumes play at a new location also restores look.
    const capture = state.paused && pointer.restore && event?.pointerType === 'mouse'
    config[action === 'resume' ? 'togglePause' : action]?.()
    if (capture && !state.paused) pointer.lock(event)
  }

  function keyboard(e) {
    const {code} = e
    if (e.type === 'keyup') {
      keys.delete(code)
      held[actions[code]]?.set(code, false)
      return
    }
    const typing = e.isComposing || e.target.isContentEditable || e.target.matches?.('textarea, input, select')
    // Tab opens and closes the leaderboard. Shift+Tab, and Tab in a text
    // field, still move focus.
    if (code === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && !typing) {
      e.preventDefault()
      reset()
      if (!e.repeat) invoke('leaderboard')
      return
    }
    // OS shortcuts can swallow keyup, particularly on macOS.
    if (code === 'Tab' || e.metaKey || e.altKey) return reset()
    if (e.defaultPrevented || typing) return
    const command = shortcuts[code]
    if (e.ctrlKey && !code.startsWith('Control') && command) return
    if (code === 'Space' && e.target.matches?.('button')) return
    if (!command && (state.paused || !actions[code] && !directions.has(code))) return
    e.preventDefault()
    if (e.repeat || code === 'Escape' && pointer.justExited) return
    if (command !== 'hide') ui.activity('keys')
    if (command) return invoke(command)
    if (actions[code]) held[actions[code]].set(code, true)
    else keys.add(code)
  }
  on(window,'keydown',keyboard)
  on(window,'keyup',keyboard,{capture:true})
  on(window,'blur',reset)
  on(window,'pagehide',reset)
  on(document,'visibilitychange',reset)
  on(document,'freeze',reset)

  function reset() {
    keys.clear()
    grip.reset()
    jump.reset()
    dive.reset()
    gripWins = false
    pointer.reset()
    pad.reset()
  }

  function sync(next) {
    let dirty = false
    for (const key in state) {
      if (next[key] === undefined) continue
      // Every option is a switch except the graphics mode, which has a name.
      const value = key === 'quality' ? next[key] : !!next[key]
      if (value === state[key]) continue
      state[key] = value
      dirty = true
      if (key === 'paused') {
        pointer.pauseChanged()
        reset()
      }
    }
    if (dirty) ui.update()
  }

  function read() {
    // A resting stick must not skew keyboard movement or cancel forward.
    const right = keys.has('KeyD'), left = keys.has('KeyA')
    const forward = keys.has('KeyW'), back = keys.has('KeyS')
    const steering = right || left || forward || back
    const x = steering ? right - left : pointer.x + pad.x
    const y = steering ? forward - back : pointer.y + pad.y
    const length = Math.max(1, Math.hypot(x,y))
    const jumped = jump.value, gripped = grip.value, diving = dive.value
    const swing = grip.tick(), plunge = dive.tick()
    // Overlap is normal when exchanging Q for E at the bottom of a
    // dive. Honour the new press before the previous finger lifts.
    if (swing && !gripped) gripWins = true
    else if (plunge && !diving) gripWins = false
    return {
      x:x/length, y:y/length,
      walk:keys.has('KeyC'),
      run:keys.has('ShiftLeft') || keys.has('ShiftRight') || pointer.run || pad.run,
      jump:jump.tick(), jumpDown:jump.value && !jumped,
      grip:swing, gripDown:swing && !gripped, gripUp:!swing && gripped,
      dive:plunge && !(swing && gripWins),
      // The swing button thrown sideways: -1 left, 1 right.
      whip:pointer.whip,
      // A thumb on the swing button aims the swing with the view.
      aim:pointer.aiming
    }
  }

  // Per-tick rates for sticks and arrow keys. Pointer deltas are integrated
  // once, independent of how many fixed steps fall in a single frame.
  function look(dt=1/60) {
    const delta = pointer.look(dt)
    delta.dx += ((keys.has('ArrowLeft') - keys.has('ArrowRight')) * 2.35 + pad.dx) * dt
    delta.dy += ((keys.has('ArrowDown') - keys.has('ArrowUp')) * 1.38 + pad.dy) * dt
    delta.zoom += pad.zoom*dt
    return delta
  }

  function dispose() {
    reset()
    abort.abort()
    pointer.dispose()
    pad.dispose()
    ui.dispose()
  }

  return { read, look, reset, sync, menu:ui, rumble:pad.rumble, feel:pad.feel,
    get device(){return ui.device}, get hide() { return state.hide }, dispose }
}
