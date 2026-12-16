// The island's course: its own key, board and stored bests, read the same
// way as the summit loop's, and only on the island. The loop's course stays
// exactly as it was.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as loop from '../src/game/routes/course.js'
import * as island from '../src/game/routes/manhattan.js'
import {course} from '../src/game/routes/chosen.js'
import {empire} from '../src/island/landmarks/empire.js'
import {perch} from '../src/island/landmarks/chrysler.js'
import {groundAt} from '../src/island/landmarks/kit.js'

test('the loop is the course off the island, unchanged',()=>{
  assert.equal(course,loop)
  assert.equal(loop.version,'loop-15-p2.5')
  assert.equal(loop.rings.length,17)
  assert.equal(loop.physics,'2.6')
})

test('the island course has the loop\'s shape and its own key',()=>{
  const names=Object.keys(loop).sort()
  assert.deepEqual(Object.keys(island).sort(),names)
  for (const name of names) assert.equal(typeof island[name],typeof loop[name],name)
  assert.notEqual(island.version,loop.version)
  assert.equal(island.physics,loop.physics)
  // The key's family differs, so a server that knows only the loop is read
  // as having no board for the island, never as a newer page.
  const family=route=>route.replace(/-\d.*$/,'')
  assert.notEqual(family(island.version),family(loop.version))
  assert.equal(family(island.version),family(island.version.replace(/\d+/,'2')))
  assert.ok(island.rings.length>=10&&island.rings.length<=26)
  for (const [x,y,z,r,kind] of island.rings) {
    assert.ok([x,y,z,r].every(Number.isFinite))
    assert.equal(kind,'sphere')
    assert.equal(r,13)
  }
  for (const [i] of island.rings.entries()) assert.equal(island.facing(i).length,2)
  assert.equal(island.legs.at(-1).end,island.rings.length-1)
  assert.ok(island.legs.every((l,i)=>!i||l.end>island.legs[i-1].end))
  // The floors refuse only nonsense: every leg takes a few seconds at least.
  assert.ok(island.fastest.every(n=>Number.isSafeInteger(n)&&n>=0))
  assert.ok(island.fastestRun>0&&island.fastestRun<100*island.length/island.topSpeed*2)
  // A few minutes' swinging for a newcomer, the spheres a block or two
  // apart. The launch (the drop off the plate, the swing over the rooftops
  // and the next sphere on) is free; past it the course turns corners round
  // whole blocks, so a gap may run a long block and a half or a corner
  // round one, or one straight run down an avenue, but never more than 450 m.
  assert.ok(island.length>2000&&island.length<5500,'length '+island.length)
  const gaps=island.rings.map((r,i)=>i?Math.hypot(r[0]-island.rings[i-1][0],r[2]-island.rings[i-1][2]):0)
  assert.ok(Math.max(...gaps.slice(3))<=450,'gaps '+gaps.map(Math.round))
})

test('the race still starts on the antenna, apart from the opening perch',()=>{
  const [x,y,z]=empire.start.position
  assert.ok(Math.hypot(x-island.start.x,z-island.start.z)<island.start.r)
  assert.ok(Math.abs(y-island.start.y)<1)
})

test('the island start faces the first sphere',()=>{
  // Forward, as the game turns the view: the body looks along -sin, -cos.
  const yaw=empire.start.yaw,[x,,z]=island.rings[0]
  const ahead=[-Math.sin(yaw),-Math.cos(yaw)],to=[x-island.start.x,z-island.start.z]
  const along=(ahead[0]*to[0]+ahead[1]*to[1])/Math.hypot(...to)
  assert.ok(along>Math.cos(Math.PI/180),'facing '+yaw.toFixed(3)+', off by '+(Math.acos(Math.min(1,along))*180/Math.PI).toFixed(1)+' deg')
})

test('only the island turns the course on, and only the island hands over its course',()=>{
  const source=readFileSync(new URL('../src/island/index.js',import.meta.url),'utf8')
  assert.doesNotMatch(source,/ctx\.course\s*=\s*false/)
  assert.match(source,/import \* as course from '\.\.\/game\/routes\/manhattan\.js'/)
  assert.match(source,/choose\(course\)/)
  // The other city's page never carries the island's course: nothing it
  // loads names it, only the island's own module does.
  const chosen=readFileSync(new URL('../src/game/routes/chosen.js',import.meta.url),'utf8')
  assert.doesNotMatch(chosen,/manhattan/)
})

test('the opening perch is a different roof from the race plate',()=>{
  const [x,y,z]=empire.start.position
  const [px,py,pz]=perch.position
  assert.ok(Math.hypot(px-x,pz-z)>400,'the perch is across town from the antenna')
  assert.notEqual(Math.round(py),Math.round(y))
  assert.ok(perch.yaw!==empire.start.yaw)
})

test('the island starts on the plate at the very top of the summit tower',()=>{
  const [x,y,z]=empire.start.position
  const {shapes}=empire.build()
  // Standing on solid floor, at the top of everything: nothing above it.
  assert.ok(Math.abs(groundAt(shapes,x,z)-(y-.05))<.01)
  assert.ok(shapes.every(s=>s.y+s.h/2<=y),'nothing rises above the start')
  // A small plate: a step off its edge is a fall.
  for (const a of [0,Math.PI/2,Math.PI,-Math.PI/2]) assert.ok(groundAt(shapes,x+2*Math.cos(a),z+2*Math.sin(a))<y-20)
})
