import test from 'node:test'
import assert from 'node:assert/strict'
import {masts,spans,hawser} from '../src/world/masts.js'
import {routes} from '../src/world/river/lines.js'
import {start,end} from '../src/world/tram/route.js'

const water = -22.2

test('river masts stand clear of the boat lanes and the air tram', () => {
  const dx = end[0]-start[0], dz = end[2]-start[2], length = Math.hypot(dx,dz)
  for (const {x,z,top} of masts) {
    for (const route of routes) assert.ok(Math.abs(route.z-z) >= 20, `mast ${x},${z} in lane ${route.name}`)
    const off = Math.abs((x-start[0])*dz-(z-start[2])*dx)/length
    assert.ok(off >= 40, `mast ${x},${z} is ${off.toFixed(1)} m from the tram line`)
    assert.ok(top-water >= 45 && top-water <= 60)
  }
})

test('every hawser hangs well above the water and joins near neighbours', () => {
  for (const [i,j] of spans) {
    const points = hawser(i,j)
    assert.ok(Math.hypot(masts[i].x-masts[j].x, masts[i].z-masts[j].z) < 100)
    for (const [,y] of points) assert.ok(y-water > 40, `hawser ${i}-${j} sags to ${y}`)
  }
})
