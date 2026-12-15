import test from 'node:test'
import assert from 'node:assert/strict'
import {winds} from '../src/game/motion/wind.js'
import {annex,mills} from '../src/world/street/map.js'

const west=mills.avenues[0]+1, east=annex.avenues.at(-1)-1

const heading={x:0,z:0}

// Fly in a straight line from a point and report where the edge holds you.
function fly(from,velocity,ctx={borough:true,crossing:true}){
  const {wind}=winds(ctx)
  const p={...from}, v={x:0,y:0,z:0}, dt=1/60
  for(let i=0;i<3600;i++){
    v.x=velocity.x; v.z=velocity.z
    wind(p,v,dt,true,heading)
    p.x+=v.x*dt; p.z+=v.z*dt
  }
  return p
}

test('the inland quarter can be entered between its outer avenues',()=>{
  const p=fly({x:422,y:60,z:1100},{x:0,z:30})
  assert.ok(p.z>1600,'travels deep into the inland streets')
  assert.ok(p.z<=annex.crossings.at(-1),'and stops at the last cross street')
})

test('the old far edge still holds beside the inland quarter',()=>{
  for(const x of [annex.avenues.at(-1)+30,annex.avenues.at(-1)+60]){
    const p=fly({x,y:60,z:1100},{x:0,z:30})
    assert.ok(Math.abs(p.z-1218)<1,'held at the far edge from x='+x)
  }
})

test('the mills open the inland quarter out to the western edge',()=>{
  for(const x of [-900,-800,annex.avenues[0]-60]){
    const p=fly({x,y:60,z:1100},{x:0,z:30})
    assert.ok(Math.abs(p.z-annex.crossings.at(-1))<1.5,'reaches the last inland street from x='+x)
  }
  const p=fly({x:-700,y:60,z:1400},{x:-30,z:0})
  assert.ok(Math.abs(p.x-west)<1,'and stops at the western avenue')
})

test('the inland quarter is closed on both sides',()=>{
  const a=fly({x:422,y:60,z:1450},{x:-30,z:0})
  const b=fly({x:422,y:60,z:1450},{x:30,z:0})
  assert.ok(Math.abs(a.x-west)<1)
  assert.ok(Math.abs(b.x-east)<1)
})

test('a diagonal into the inner corner cannot slip around it',()=>{
  for(const z of [1150,1180,1210]){
    const x=annex.avenues.at(-1)-52
    const p=fly({x,y:60,z},{x:30,z:30})
    assert.ok(p.x-east<1||p.z<1219,'stayed inside from '+x+','+z+' at '+p.x.toFixed(1)+','+p.z.toFixed(1))
  }
})

test('the western corner of the old edge and the mills holds',()=>{
  for(const z of [1150,1210,1400]){
    const p=fly({x:-880,y:60,z},{x:-30,z:30})
    assert.ok(p.x>=west-1&&p.x>=-930,'held at the western edge from z='+z+' at '+p.x.toFixed(1))
  }
})

test('you can come back out of the inland quarter and across the city',()=>{
  const p=fly({x:422,y:60,z:1600},{x:-20,z:-30})
  assert.ok(p.z<0&&p.x<annex.avenues[0])
  const q=fly({x:-850,y:60,z:1600},{x:10,z:-30})
  assert.ok(q.z<0,'and out of the mills')
})

test('the smaller cities keep their limits',()=>{
  const p=fly({x:0,y:10,z:0},{x:0,z:30},{expanded:true})
  assert.ok(Math.abs(p.z-553)<1)
})
