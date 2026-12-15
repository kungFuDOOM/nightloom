import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plan} from '../tools/island/plan.mjs'
import {readPlan} from '../src/island/plan.js'

const file = new URL('../data/island/plan.json',import.meta.url)

test('the island plan is built from the current tiles and centreline', () => {
  assert.equal(readFileSync(file,'utf8'),JSON.stringify(plan()),'run node tools/island/plan.mjs')
})

test('the island plan reads into streets, junctions and blocks that agree', () => {
  const p = readPlan(JSON.parse(readFileSync(file,'utf8')))
  assert.ok(p.streets.length > 8000 && p.blocks.length > 2500)
  for (const s of p.streets) {
    assert.ok(p.junctions[s.a] && p.junctions[s.b])
    assert.ok([0,1,-1,2].includes(s.oneway))
    // A one-way street moves one way only; a street with no traffic, none.
    if (s.oneway === 1) assert.ok(s.lanes[0] > 0 && s.lanes[1] === 0)
    if (s.oneway === -1) assert.ok(s.lanes[1] > 0 && s.lanes[0] === 0)
    if (s.oneway === 2) assert.deepEqual(s.lanes,[0,0])
  }
  // Each face looks out across its own street: the street's middle lies
  // ahead of it, no further than the street is wide and a pavement or two.
  let near = 0
  for (const e of p.edges) {
    const s = p.streets[e.street], q = s.points
    let best = Infinity, ahead = 0
    for (let k = 0; k+3 < q.length; k += 2) {
      const dx = q[k+2]-q[k], dz = q[k+3]-q[k+1], l = Math.hypot(dx,dz) || 1
      const t = Math.max(0,Math.min(1,((e.x-q[k])*dx+(e.z-q[k+1])*dz)/(l*l)))
      const px = q[k]+dx*t-e.x, pz = q[k+1]+dz*t-e.z, d = Math.hypot(px,pz)
      if (d < best) { best = d; ahead = px*Math.sin(e.yaw)+pz*Math.cos(e.yaw) }
    }
    if (ahead > 0 && best < s.width/2+40) near++
  }
  assert.ok(near > .97*p.edges.length,near+' of '+p.edges.length)
})
