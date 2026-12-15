// The pause menu's Vibration is one setting for the phone's pulse and the
// gamepad's rumble: off silences both.
import test from 'node:test'
import assert from 'node:assert/strict'
import { gamepad } from '../src/game/input/gamepad.js'

function pad(state, {actuator=true}={}) {
  const listeners = new Map(), effects = []
  const saved = {window:globalThis.window, raf:globalThis.requestAnimationFrame, cancel:globalThis.cancelAnimationFrame,
    navigator:Object.getOwnPropertyDescriptor(globalThis,'navigator')}
  globalThis.window = {}
  globalThis.requestAnimationFrame = () => 1
  globalThis.cancelAnimationFrame = () => {}
  const device = {index:0, connected:true, mapping:'standard', axes:[0,0,0,0], buttons:[],
    vibrationActuator:actuator ? {playEffect(type, params) { effects.push({type, ...params}); return Promise.resolve('complete') }} : undefined}
  Object.defineProperty(globalThis,'navigator',{configurable:true, value:{getGamepads:() => [device]}})
  const held = {jump:{set(){}}, grip:{set(){}}, dive:{set(){}}}
  const it = gamepad((target,type,fn)=>listeners.set(type,fn), state, held, {device:'gamepad', activity(){}, unplug(){}, navigate(){}}, ()=>{})
  listeners.get('gamepadconnected')({gamepad:device})
  return {pad:it, effects, done() {
    it.dispose()
    globalThis.window = saved.window
    globalThis.requestAnimationFrame = saved.raf
    globalThis.cancelAnimationFrame = saved.cancel
    if (saved.navigator) Object.defineProperty(globalThis,'navigator',saved.navigator)
    else delete globalThis.navigator
  }}
}

test('Vibration off silences the gamepad, and on lets it rumble',()=>{
  const state = {paused:false, haptics:true}
  const {pad:it, effects, done} = pad(state)
  try {
    it.rumble(.5,.5,80)
    it.feel({mode:'swing', move:null, impact:0})
    assert.equal(effects.length,2)
    state.haptics = false
    it.rumble(.5,.5,80)
    it.feel({mode:'land', move:'corner', impact:20})
    assert.equal(effects.length,2,'The pad rumbled with Vibration off')
    state.haptics = true
    it.rumble(.5,.5,80)
    assert.equal(effects.length,3)
  } finally { done() }
})

test('the menu asks the pad whether it can rumble',()=>{
  const able = pad({paused:false, haptics:true})
  try { assert.equal(able.pad.haptic(),true) } finally { able.done() }
  const plain = pad({paused:false, haptics:true}, {actuator:false})
  try { assert.equal(plain.pad.haptic(),false) } finally { plain.done() }
})
