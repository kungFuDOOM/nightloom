// A run through the island's course, on the island: timed, split and kept
// under the island course's own key.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'

// The island, as a stored choice of map, before anything reads it.
const stored=new Map([['swing-map','manhattan']])
globalThis.localStorage={getItem:k=>stored.get(k)??null,setItem:(k,v)=>stored.set(k,String(v))}
globalThis.__SITE__={origin:'https://example.com',title:'swing city'}
const island=await import('../src/game/routes/manhattan.js')
const chosen=await import('../src/game/routes/chosen.js')
const {createRoutes}=await import('../src/game/routes.js')

test('the island hands over its own course as it loads',()=>{
  assert.equal(chosen.course.version,'loop-15-p2.5')
  // As the island's loader does, before the race is made.
  chosen.choose(island)
  assert.equal(chosen.course.version,island.version)
})

test('a run through the island course finishes, timed and split, and keeps its best apart',()=>{
  const towers=[{x:0,z:0,w:40,d:60,h:380,y:170,tag:'building'},{x:9000,z:0,w:40,d:60,h:380,y:170,tag:'building'}]
  const routes=createRoutes({towers,waterAt:()=>false})
  const position=new Vector3(),motor={position,velocity:new Vector3(),action:{mode:'air'}}
  let t=0
  const at=(x,y,z,dt=1/60)=>{position.set(x,y,z);routes.step(t+=dt,dt,motor,{})}
  const {start,rings}=island
  at(start.x,start.y,start.z)
  at(start.x,start.y,start.z)
  assert.equal(routes.state,'ready')
  for (const [x,y,z,r] of rings) {
    at(x-r-6,y-1,z,4)
    at(x,y-1,z,.2)
    at(x+r+6,y-1,z,.2)
  }
  assert.equal(routes.state,'done')
  assert.equal(routes.result.version,island.version)
  assert.equal(routes.result.splits.length,rings.length)
  assert.ok(stored.has('rook-race-'+island.version))
  assert.ok(!stored.has('rook-race-loop-15-p2.5'))
})
