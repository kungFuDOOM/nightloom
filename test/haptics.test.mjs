import test from 'node:test'
import assert from 'node:assert/strict'
import { gamepad } from '../src/game/input/gamepad.js'

function setupPad({ actuator = true, reject = false, device = 'gamepad' } = {}) {
  const listeners = new Map()
  const effects = []
  const on = (target, type, fn) => listeners.set(type, fn)
  const ui = {
    device,
    activity() {},
    unplug() {},
    navigate() {}
  }
  const held = {
    jump: { set() {} },
    grip: { set() {} },
    dive: { set() {} }
  }
  const prevWin = globalThis.window
  const prevNav = globalThis.navigator
  const prevRaf = globalThis.requestAnimationFrame
  const prevCancel = globalThis.cancelAnimationFrame
  globalThis.window = {}
  globalThis.requestAnimationFrame = () => 1
  globalThis.cancelAnimationFrame = () => {}

  const padObj = {
    index: 0,
    connected: true,
    mapping: 'standard',
    axes: [0, 0, 0, 0],
    buttons: [],
    vibrationActuator: actuator ? {
      playEffect(type, params) {
        effects.push({ type, ...params })
        return reject ? Promise.reject(new Error('unsupported')) : Promise.resolve('complete')
      }
    } : undefined
  }
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: { getGamepads: () => [padObj] }
  })

  const pad = gamepad(on, { paused: false }, held, ui, () => {})
  listeners.get('gamepadconnected')({ gamepad: padObj })

  return {
    pad,
    ui,
    effects,
    cleanup() {
      pad.dispose()
      globalThis.window = prevWin
      if (prevNav === undefined) delete globalThis.navigator
      else Object.defineProperty(globalThis, 'navigator', { configurable: true, value: prevNav })
      globalThis.requestAnimationFrame = prevRaf
      globalThis.cancelAnimationFrame = prevCancel
    }
  }
}

test('gamepad haptics pulse once per transition on catch, corner whip, launch, and hard landing', () => {
  const { pad, effects, cleanup } = setupPad()
  try {
    // Soft landing does not rumble.
    pad.feel({ mode: 'land', move: null, impact: 4 })
    assert.equal(effects.length, 0)

    // Web catch rumbles once, not on subsequent swing frames.
    pad.feel({ mode: 'swing', move: null, impact: 0 })
    pad.feel({ mode: 'swing', move: null, impact: 0 })
    assert.equal(effects.length, 1)
    assert.equal(effects[0].type, 'dual-rumble')

    // Corner whip rumbles.
    pad.feel({ mode: 'swing', move: 'corner', impact: 0 })
    assert.equal(effects.length, 2)
    assert.ok(effects[1].strongMagnitude > effects[0].strongMagnitude)

    // Point launch rumbles.
    pad.feel({ mode: 'jump', move: 'launch', impact: 0 })
    assert.equal(effects.length, 3)

    // Hard landing rumbles.
    pad.feel({ mode: 'land', move: null, impact: 20 })
    assert.equal(effects.length, 4)
  } finally {
    cleanup()
  }
})

test('gamepad haptics stay silent when keyboard/touch is active and never throw when unsupported', () => {
  const { pad, ui, effects, cleanup } = setupPad({ device: 'keyboard' })
  try {
    pad.feel({ mode: 'swing', move: null, impact: 0 })
    pad.rumble(0.5, 0.5, 80)
    assert.equal(effects.length, 0)
    ui.device = 'gamepad'
    pad.rumble(0.5, 0.5, 80)
    assert.equal(effects.length, 1)
  } finally {
    cleanup()
  }

  const noActuator = setupPad({ actuator: false })
  try {
    noActuator.pad.feel({ mode: 'swing', move: 'corner', impact: 0 })
    noActuator.pad.rumble(1, 1, 50)
  } finally {
    noActuator.cleanup()
  }

  const rejecting = setupPad({ reject: true })
  try {
    rejecting.pad.rumble(1, 1, 50)
    assert.equal(rejecting.effects.length, 1)
  } finally {
    rejecting.cleanup()
  }
})
