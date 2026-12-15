import test from 'node:test'
import assert from 'node:assert/strict'
import {midtown} from '../src/island/landmarks/mid.js'
import {groundAt,STREET,WATER,above,inside} from '../src/island/landmarks/kit.js'
import {ripple8,exchange11} from '../src/island/landmarks/lower.js'
import {empire} from '../src/island/landmarks/empire.js'

const near = (a,b,e,message) => assert.ok(Math.abs(a-b) <= e,`${message}: ${a} vs ${b}`)
const built = new Map(midtown.map(e => [e.key,e.build()]))

test('every midtown landmark builds within its budget',() => {
  for (const e of midtown) {
    const r = built.get(e.key)
    const draws = Object.values(r.near).filter(Boolean)
    assert.ok(draws.length >= 1 && draws.length <= (e.budget?.draws ?? 6),`${e.key}: ${draws.length} draws`)
    assert.ok(r.triangles.near <= (e.budget?.near ?? 20000),`${e.key}: ${r.triangles.near} near triangles`)
    assert.ok(r.triangles.far > 0 && r.triangles.far <= (e.budget?.far ?? 200),`${e.key}: ${r.triangles.far} far triangles`)
    for (const g of [...draws,r.far]) {
      assert.equal(g.index.count%3,0)
      const p = g.attributes.position.array
      for (const v of p) assert.ok(Number.isFinite(v),`${e.key}: finite positions`)
    }
    if (r.near.walls) for (const name of ['bay','house','coat','family','surface','color','uv'])
      assert.ok(r.near.walls.attributes[name],`${e.key}: walls carry ${name}`)
    assert.ok(r.shapes.length > 0,`${e.key}: has colliders`)
    for (const s of r.shapes) for (const k of ['x','y','z','h']) assert.ok(Number.isFinite(s[k]),`${e.key}: shape ${k}`)
    if (!e.adds) assert.ok(e.bins.length && e.ids.length === e.bins.length,`${e.key}: names the data it replaces`)
    // Everything stands within the stated radius of the stated centre.
    const box = (r.near.trim ?? r.near.walls ?? r.near.detail).boundingBox
    for (const [x,z] of [[box.min.x,box.min.z],[box.max.x,box.max.z]])
      assert.ok(Math.hypot(x-e.center[0],z-e.center[1]) <= e.radius+8,`${e.key}: within its radius`)
  }
})

test('the Empire State Building is the start, on a landable terrace',() => {
  const r = built.get('empire'), [x,y,z] = empire.start.position
  near(groundAt(r.shapes,x,z),y-.05,.01,'the start stands on the 86th floor terrace')
  // Clear air above the start, for the body and the camera.
  assert.ok(!r.shapes.some(s => {
    const top = s.y+s.h/2, bottom = s.y-s.h/2
    return bottom < y+4 && top > y+.5 && groundAt([s],x,z) !== null
  }),'nothing over the start')
  // The data's roof is the mast's top; the antenna rises above it.
  near(groundAt(r.shapes,empire.center[0],empire.center[1]),empire.top,.01,'the antenna is a column to its tip')
  assert.ok(empire.top > STREET+430,'antenna tip')
})

test('each of the Empire State Building\'s setbacks is a terrace you can land on',() => {
  const r = built.get('empire'), [cx,cz] = empire.center
  // Walk out from the centre toward downtown: the ground steps down tier by tier.
  const tops = []
  for (let d = 0; d < 29; d += .5) {
    const g = groundAt(r.shapes,cx-d,cz)
    if (!tops.length || Math.abs(tops.at(-1)-g) > .5) tops.push(g)
  }
  assert.ok(tops.length >= 6,`steps seen: ${tops.map(t => t.toFixed(0))}`)
  for (let k = 1; k < tops.length; k++) assert.ok(tops[k] < tops[k-1],'each step lower than the last')
  // Along the long axis too.
  const along = new Set()
  for (let d = 0; d < 64; d += .5) along.add(Math.round(groundAt(r.shapes,cx,cz+d)))
  assert.ok(along.size >= 7,`steps along z: ${[...along]}`)
})

test('landmark faces wind with their normals, and their colliders reach their tops',() => {
  for (const e of midtown) {
    const r = built.get(e.key)
    for (const g of [...Object.values(r.near),r.far]) {
      if (!g) continue
      const p = g.attributes.position.array, n = g.attributes.normal.array, idx = g.index.array
      let bad = 0
      for (let t = 0; t < idx.length; t += 3) {
        const [a,b,c] = [idx[t],idx[t+1],idx[t+2]]
        const u = [0,1,2].map(k => p[3*b+k]-p[3*a+k]), v = [0,1,2].map(k => p[3*c+k]-p[3*a+k])
        const x = [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
        if (Math.hypot(...x) > 1e-6 && x[0]*n[3*a]+x[1]*n[3*a+1]+x[2]*n[3*a+2] < 0) bad++
      }
      assert.equal(bad,0,`${e.key}: faces wound against their normals`)
    }
    // The colliders reach the top, and rise past it only where the drawing
    // does (a roof's pinnacles collide as drawn).
    const top = Math.max(...r.shapes.map(s => s.y+s.h/2))
    let drawn = -Infinity
    for (const g of Object.values(r.near)) if (g) { const p = g.attributes.position.array; for (let k = 1; k < p.length; k += 3) drawn = Math.max(drawn,p[k]) }
    assert.ok(top >= e.top-1,`${e.key}: the highest collider reaches the top: ${top} vs ${e.top}`)
    assert.ok(top <= Math.max(e.top,drawn)+1,`${e.key}: no collider over the drawing: ${top} vs ${drawn}`)
  }
})

test('no landmark floats: its lowest drawn part and its lowest collider reach the street',() => {
  for (const e of midtown) {
    // A sign hung on a data building's wall stands on that building instead.
    if (e.mounted) continue
    const r = built.get(e.key)
    let low = Infinity
    for (const g of Object.values(r.near).filter(Boolean)) {
      if (!g.boundingBox) g.computeBoundingBox()
      low = Math.min(low,g.boundingBox.min.y)
    }
    // Down to the street, or to the water for anything standing in it.
    assert.ok(low <= STREET+1 && low >= WATER-1,`${e.key}: lowest drawn part at ${low.toFixed(2)}`)
    const bottom = Math.min(...r.shapes.map(s => s.y-s.h/2))
    assert.ok(bottom <= STREET+1 && bottom >= WATER-1,`${e.key}: lowest collider at ${bottom.toFixed(2)}`)
  }
})

test('each landmark is lifted where it stands: downtown ones as tall as their neighbours',() => {
  // A building's parts meet its top as built at its own place.
  for (const [x,z] of [[0,0],[1900,-600],[-4460,546],[-5080,342]])
    for (const top of [25,90,262,443]) near(inside(top,x,z)(top),above(top,x,z),1e-9,`${top} m at ${x},${z}`)
  // The two downtown towers stand taller than they would in Midtown.
  for (const [e,real] of [[ripple8,262.4],[exchange11,33.6]]) {
    assert.ok(e.top > above(real)+1,`${e.key}: top ${e.top.toFixed(1)} above Midtown's ${above(real).toFixed(1)}`)
    near(e.top,above(real,...e.center),1e-9,`${e.key}: its top as built at its place`)
    const r = built.get(e.key)
    let high = -Infinity
    for (const g of Object.values(r.near).filter(Boolean)) { if (!g.boundingBox) g.computeBoundingBox(); high = Math.max(high,g.boundingBox.max.y) }
    assert.ok(high > above(real)+1,`${e.key}: drawn up to ${high.toFixed(1)}`)
  }
})
