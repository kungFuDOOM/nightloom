// The island map loads its tile index and its street plan as plain files;
// both must come through the Worker, or the map cannot start.
import assert from 'node:assert/strict'
import test from 'node:test'
import worker from '../worker/index.js'

const ASSETS={async fetch(request){
  const {pathname}=new URL(request.url)
  return new Response(pathname,{headers:{'Content-Type':'text/plain'}})
}}
const get=path=>worker.fetch(new Request('https://example.com'+path),{ASSETS})

test('the island index and street plan are served as JSON, read afresh',async()=>{
  for(const path of ['/island/index.json','/island/plan.json']){
    const response=await get(path)
    assert.equal(response.status,200,path)
    assert.equal(response.headers.get('Content-Type'),'application/json',path)
    assert.equal(response.headers.get('Cache-Control'),'no-cache',path)
  }
})

test('island tiles are served and kept; other island files are not',async()=>{
  const tile=await get('/island/t0_0-ee0ba48453.bin')
  assert.equal(tile.status,200)
  assert.match(tile.headers.get('Cache-Control'),/immutable/)
  assert.equal((await get('/island/secret.txt')).status,404)
})

test('a missing island file fails by its name and status',async()=>{
  const {needJSON}=await import('../src/island/plan.js')
  const real=globalThis.fetch
  globalThis.fetch=async()=>new Response(null,{status:404})
  try{await assert.rejects(needJSON('https://example.com/island/plan.json'),/^Error: plan\.json 404$/)}
  finally{globalThis.fetch=real}
})
