import test from 'node:test'
import assert from 'node:assert/strict'
import {land,slide,REACH,ARRIVE} from '../src/game/input/cluster.js'
import {haptics,PULSE} from '../src/game/input/haptics.js'

// The cluster as it is drawn on a phone held upright, 390 by 844.
const grip = {role:'grip',x:302,y:674,r:46}
const jump = {role:'jump',x:333,y:588,r:31}
const dive = {role:'dive',x:256,y:754,r:31}
const buttons = [jump,dive,grip]

test('a thumb lands on the nearest button, well outside its drawn edge', () => {
  for (const b of buttons) {
    assert.equal(land(buttons,b.x,b.y),b)
    // Anywhere on the drawn button.
    for (let a = 0; a < 6.28; a += .3) assert.equal(land(buttons,b.x+Math.cos(a)*(b.r-1),b.y+Math.sin(a)*(b.r-1)),b)
  }
  // Off the edge, away from the others: still that button, up to the reach.
  assert.equal(land(buttons,grip.x+grip.r+REACH-1,grip.y),grip)
  assert.equal(land(buttons,grip.x+grip.r+REACH+1,grip.y),null)
  assert.equal(land(buttons,jump.x,jump.y-jump.r-REACH+1),jump)
  assert.equal(land(buttons,dive.x-dive.r-REACH+1,dive.y),dive)
  // More generous than a fingertip's own slop.
  assert.ok(REACH >= 28)
  // Between two buttons, the nearer edge has it.
  assert.equal(land(buttons,(grip.x+jump.x)/2+3,(grip.y+jump.y)/2-9),jump)
  assert.equal(land(buttons,(grip.x+jump.x)/2-3,(grip.y+jump.y)/2+9),grip)
  // The open screen is no button.
  assert.equal(land(buttons,120,300),null)
  assert.equal(land(buttons,195,674),null)
  assert.equal(land([],302,674),null)
})

// A move of dx,dy from where the thumb came down at fromX,fromY.
const moved = (current,fromX,fromY,dx,dy,sliding) => slide(buttons,current,fromX+dx,fromY+dy,sliding)

test('a thumb on Swing stays on Swing, however far it drags', () => {
  // Every direction, well past the stick's full throw of 44, from a thumb
  // that came down anywhere on the button or just off it: across Jump and
  // Dive too. Dragging there aims the view, or asks for a corner.
  for (let a = 0; a < 6.28; a += .4)
    for (const off of [0,20,grip.r-4,grip.r+12])
      for (let b = 0; b < 6.28; b += .1)
        for (const d of [10,30,44,60,90,140])
          assert.equal(moved(grip,grip.x+Math.cos(a)*off,grip.y+Math.sin(a)*off,Math.cos(b)*d,Math.sin(b)*d),grip)
  // Straight onto the middle of each of the others.
  assert.equal(moved(grip,grip.x,grip.y,jump.x-grip.x,jump.y-grip.y),grip)
  assert.equal(moved(grip,grip.x,grip.y,dive.x-grip.x,dive.y-grip.y),grip)
  // The case of a thumb that lands under Swing and throws left onto Dive.
  assert.ok(Math.hypot(grip.x-52-dive.x,grip.y+56-dive.y) < dive.r)
  assert.equal(moved(grip,grip.x,grip.y+56,-52,0),grip)
})

test('sliding from Jump or Dive onto Swing changes over without lifting', () => {
  // On Jump or Dive there is no aim to protect: onto Swing as it arrives.
  assert.equal(moved(jump,jump.x,jump.y,0,10),jump)
  assert.equal(moved(jump,jump.x,jump.y,grip.x+6-jump.x,grip.y-30-jump.y),grip)
  assert.equal(moved(dive,dive.x,dive.y,grip.x-dive.x,grip.y+20-dive.y),grip)
  assert.equal(moved(dive,dive.x,dive.y,-70,0),dive)
  // Arrived means on the other button or just off it, and nearer to it.
  assert.equal(moved(jump,jump.x,jump.y,0,jump.r+ARRIVE+12),grip)
  assert.equal(moved(jump,jump.x,jump.y,0,jump.r-2),jump)
  // And straight across, from Dive to Jump.
  assert.equal(moved(dive,dive.x,dive.y,jump.x-dive.x,jump.y-dive.y),jump)
  // A thumb sliding through Swing on its way has not come to rest there.
  assert.equal(moved(grip,grip.x,grip.y+40,0,0,true),grip)
  assert.equal(moved(grip,dive.x,dive.y-8,0,0,true),dive)
  // Wandering off the cluster altogether keeps the button that was held.
  assert.equal(moved(jump,jump.x,jump.y,-150,-200),jump)
  assert.equal(moved(grip,grip.x,grip.y,-200,-300),grip)
})

test('a press is felt where the device can, unless switched off or motion is reduced', () => {
  const kept = new Map(), felt = []
  const storage = () => ({getItem:k=>kept.get(k) ?? null, setItem:(k,v)=>kept.set(k,v), removeItem:k=>kept.delete(k)})
  const phone = () => ({vibrate:ms=>felt.push(ms)})
  let reduced = false
  const h = haptics({device:phone,calm:()=>reduced,storage})
  assert.equal(h.able,true)
  assert.equal(h.on,true)
  assert.equal(h.tap('grip'),true)
  assert.equal(h.tap('jump'),true)
  assert.deepEqual(felt,[PULSE.grip,PULSE.jump])
  assert.ok(Math.max(...Object.values(PULSE)) <= 20)
  assert.equal(h.tap('pause'),false)
  // Reduced motion: none.
  reduced = true
  assert.equal(h.tap('grip'),false)
  reduced = false
  // Switched off, and remembered.
  h.set(false)
  assert.equal(h.tap('grip'),false)
  assert.equal(kept.get('swing-haptics'),'off')
  assert.equal(haptics({device:phone,calm:()=>false,storage}).on,false)
  h.set(true)
  assert.equal(kept.size,0)
  assert.equal(felt.length,2)
  // A device with no vibration, a desktop for one: nothing, and it says so.
  const desk = haptics({device:()=>({}),calm:()=>false,storage})
  assert.equal(desk.able,false)
  assert.equal(desk.tap('grip'),false)
  // No storage, no media query: still safe.
  const bare = haptics({device:phone,calm:()=>{throw new Error('none')},storage:()=>{throw new Error('blocked')}})
  assert.equal(bare.on,true)
  assert.equal(bare.tap('grip'),false)
})
