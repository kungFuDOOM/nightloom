import test from 'node:test'
import assert from 'node:assert/strict'
import {cameraAssist} from '../src/game/input/assist.js'

test('the assist is off until switched on, and the browser remembers',()=>{
  const kept=new Map()
  const storage=()=>({getItem:k=>kept.get(k)??null,setItem:(k,v)=>kept.set(k,v),removeItem:k=>kept.delete(k)})
  const first=cameraAssist(storage)
  assert.equal(first.on,false)
  first.set(true)
  assert.equal(first.on,true)
  assert.equal(kept.get('swing-assist'),'on')
  assert.equal(cameraAssist(storage).on,true)
  cameraAssist(storage).set(false)
  assert.equal(kept.get('swing-assist'),'off')
  assert.equal(cameraAssist(storage).on,false)
  // A player who had switched it off keeps it off.
  kept.set('swing-assist','off')
  assert.equal(cameraAssist(storage).on,false)
  // Without storage it still works, for this page.
  const bare=cameraAssist(()=>{throw new Error('blocked')})
  assert.equal(bare.on,false)
  bare.set(true)
  assert.equal(bare.on,true)
})
