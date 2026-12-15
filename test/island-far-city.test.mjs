import test from 'node:test'
import assert from 'node:assert/strict'
import {buildFarCity} from '../src/island/farCity.js'
import {heightAt} from '../src/island/scale.js'
import {PREWAR,SETBACK,WALKUP} from '../src/island/classify.js'

const rect = (x,z,w,d) => Float32Array.from([x,z,x+w,z,x+w,z+d,x,z+d])
const grid = {i0:0,j0:0,cols:2,rows:1}
const bands = [{name:'all',from:null}]
// A walk-up, a prewar block and a setback tower, in two tiles.
const far = {count:3,id:[11,22,3001],bin:[1,2,3],height:[150,450,2600],floors:[4,12,70],family:[WALKUP,PREWAR,SETBACK],tile:[0,0,1],
  rings:[rect(10,10,8,20),rect(40,10,30,40),rect(300,40,60,60)]}
const values = a => Array.from({length:a.count},(_,k) => a.getX(k))
const top = g => { let y = -Infinity; const p = g.attributes.position.array; for (let k = 1; k < p.length; k += 3) y = Math.max(y,p[k]); return y }

test('far blocks carry the near walls\' window grid and roofs, hidden by their tile',() => {
  const r = buildFarCity(far,grid,bands,[0,2,0,1])
  assert.ok(r.walls && r.decks)
  for (const k of ['bay','house','cell']) assert.ok(r.walls.attributes[k],k)
  assert.ok(r.decks.attributes.cell && r.decks.attributes.color)
  const cells = new Set(values(r.walls.attributes.cell))
  assert.deepEqual([...cells].sort(),[0,1])
  // The same every time.
  const again = buildFarCity(far,grid,bands,[0,2,0,1])
  assert.deepEqual(Array.from(again.walls.attributes.position.array),Array.from(r.walls.attributes.position.array))
})

test('a tall far tower rises above its roof with a crown; a region takes only its own tiles',() => {
  const tower = buildFarCity(far,grid,bands,[1,2,0,1])
  assert.ok(top(tower.walls) > -19.2+heightAt(260)+3,'something stands on the tower\'s roof')
  const low = buildFarCity(far,grid,bands,[0,1,0,1])
  // Nothing of the lower blocks reaches the tower's height.
  assert.ok(top(low.walls) < -19.2+heightAt(45)*1.3)
  assert.ok(values(low.walls.attributes.cell).every(c => c === 0))
})

test('walls no eye can reach are left out',() => {
  const feet = [new Float32Array([Infinity,0,0,0]),null,null]
  const all = buildFarCity(far,grid,bands,[0,1,0,1]), seen = buildFarCity(far,grid,bands,[0,1,0,1],feet)
  assert.equal(all.walls.index.count-seen.walls.index.count,6)
})
