import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {tally,describe,family,stages,families,devices,times} from '../src/vitals.js'
import {vitals} from '../worker/vitals.js'

const origin='https://example.com'
const now=Date.UTC(2026,11,12,8)

function memory(){
  const sql=new DatabaseSync(':memory:')
  sql.exec(readFileSync(new URL('../worker/vitals.sql',import.meta.url),'utf8'))
  const statement=(query,args=[])=>({
    bind:(...next)=>statement(query,next),
    run:()=>sql.prepare(query).run(...args)
  })
  const db={prepare:query=>statement(query),batch:async list=>list.map(s=>s.run())}
  const rows=()=>sql.prepare('SELECT day,device,gpu,kind,detail,n FROM load_counts ORDER BY kind,detail').all()
    .map(r=>({...r}))
  return {db,rows,sql}
}
function post(body,headers={}){
  const text=typeof body==='string'?body:JSON.stringify(body)
  return new Request(origin+'/vitals',{method:'POST',body:text,
    headers:{Origin:origin,'Content-Type':'application/json','Content-Length':String(text.length),...headers}})
}
const page=(events,etc={})=>({version:1,device:'phone',gpu:'adreno',events,...etc})

test('the client sends each stage once, with the load time and failures',async()=>{
  const sent=[]
  let clock=0,on=true
  const report=tally({send:d=>sent.push(d),allowed:()=>on,device:'phone',now:()=>clock})
  report.gpu(null)
  report.stage('page')
  report.stage('page')
  await null
  assert.equal(sent.length,0,'Loading stages wait for the first frame')
  clock=12300
  report.stage('scene')
  report.stage('world')
  report.stage('frame')
  report.stage('nonsense')
  await null
  assert.deepEqual(sent,[{version:1,device:'phone',gpu:'none',
    events:[['stage','page'],['stage','scene'],['stage','world'],['stage','frame'],['time','20']]}])
  report.lost()
  const error=new Error('Failed to fetch https://example.com/scene/0123?token=secret#x at line 3')
  report.error(error)
  report.error(error)
  await null
  assert.deepEqual(sent[1].events.map(e=>e[0]),['lost','error'])
  assert.equal(sent[1].events[0][1],'play')
  assert.match(sent[1].events[1][1],/^[\da-f]{8} Failed to fetch 0123 at line 3$/)
  for(let i=0;i<9;i++)report.error('distinct '+i)
  await null
  assert.equal(sent[2].events.length,3,'At most four different errors a page')
  assert.equal(sent.length,3)
  on=false
  report.stage('input')
  await null
  assert.equal(sent.length,3,'A page that may not report sends nothing')
  // Every value the client can send is one the Worker accepts.
  const {db}=memory()
  for(const packet of sent)assert.equal((await vitals(post(packet),db,now,1)).status,204)
})

test('a page left while loading sends what it reached',async()=>{
  const sent=[]
  const report=tally({send:d=>sent.push(d),now:()=>3000})
  report.gpu({getExtension:()=>null,getParameter:()=>'Mali-G57'})
  report.stage('page')
  report.stage('scene')
  await null
  assert.equal(sent.length,0)
  report.flush()
  assert.deepEqual(sent,[{version:1,device:'desktop',gpu:'mali',events:[['stage','page'],['stage','scene']]}])
  report.flush()
  assert.equal(sent.length,1,'Nothing is sent twice')
  report.stage('world')
  report.stage('frame')
  await null
  assert.deepEqual(sent[1].events,[['stage','world'],['stage','frame'],['time','5']])
})

test('messages lose addresses, queries and non-printable text',()=>{
  assert.match(describe('x'.repeat(200)),/^[\da-f]{8} x{80}$/)
  assert.match(describe(null),/^[\da-f]{8} unknown$/)
  assert.match(describe({message:'café \n blob:https://example.com/9a-b?k=v failed'}),/^[\da-f]{8} caf 9a-b failed$/)
  assert.match(describe('GET /scene/abc?player=42#top failed'),/^[\da-f]{8} GET \/scene\/abc failed$/)
  assert.notEqual(describe('a').slice(0,8),describe('b').slice(0,8))
  assert.equal(describe('a'),describe('a'))
})

test('GPU names reduce to a family',()=>{
  const gl=name=>({getExtension:()=>({UNMASKED_RENDERER_WEBGL:1}),getParameter:()=>name})
  assert.equal(family(null),'none')
  assert.equal(family(gl('Apple GPU')),'apple')
  assert.equal(family(gl('ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)')),'apple')
  assert.equal(family(gl('Adreno (TM) 740')),'adreno')
  assert.equal(family(gl('Mali-G78 MP14')),'mali')
  assert.equal(family(gl('ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0, D3D11)')),'intel')
  assert.equal(family(gl('ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)')),'nvidia')
  assert.equal(family(gl('ANGLE (AMD, AMD Radeon(TM) Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)')),'amd')
  assert.equal(family(gl('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)')),'software')
  assert.equal(family(gl('Something new')),'other')
  assert.equal(family({getExtension(){throw Error('lost')}}),'other')
})

test('the Worker keeps tallies only',async()=>{
  const {db,rows}=memory()
  const events=[['stage','page'],['stage','scene'],['time','10'],['lost','load'],['error','0123abcd TypeError: x is undefined']]
  for(let i=0;i<3;i++)assert.equal((await vitals(post(page(events)),db,now,1)).status,204)
  assert.equal((await vitals(post(page([['stage','page']],{device:'desktop',gpu:'intel'})),db,now,1)).status,204)
  const all=rows()
  assert.equal(all.length,6)
  assert(all.every(r=>r.day==='2026-12-12'&&Object.keys(r).length===6))
  assert.deepEqual(all.filter(r=>r.detail==='page').map(r=>[r.device,r.gpu,r.n]).sort(),
    [['desktop','intel',1],['phone','adreno',3]])
  assert.equal(all.find(r=>r.kind==='error').n,3)
})

test('the Worker refuses anything else',async()=>{
  const {db,rows}=memory()
  const good=page([['stage','page']])
  const bad=[
    page([]),page([['stage','nowhere']]),page([['time','7']]),page([['lost','later']]),
    page([['error','short']]),page([['error','0123abcd '+'x'.repeat(81)]]),page([['error','0123abcd café']]),
    page([['stage','page','extra']]),page(Array(7).fill(['stage','page'])),
    {...good,device:'watch'},{...good,gpu:'voodoo'},{...good,version:2},{...good,agent:'Mozilla'},
    page([['user','x']]),page('stage')
  ]
  for(const body of bad)assert.equal((await vitals(post(body),db,now,1)).status,400,JSON.stringify(body))
  assert.equal((await vitals(post('{'),db,now,1)).status,400)
  assert.equal((await vitals(post(good,{Origin:'https://elsewhere.example'}),db,now,1)).status,404)
  assert.equal((await vitals(post(good,{'Content-Type':'text/plain'}),db,now,1)).status,404)
  assert.equal((await vitals(post(good,{'Content-Length':'2000'}),db,now,1)).status,404)
  assert.equal((await vitals(new Request(origin+'/vitals'),db,now,1)).status,404)
  assert.equal((await vitals(post(good),null,now,1)).status,404,'No database binding')
  assert.equal(rows().length,0)
  const broken={prepare(){throw Error('down')},batch(){throw Error('down')}}
  assert.equal((await vitals(post(good),broken,now,1)).status,503)
})

test('a flood of invented messages is capped, and old days are swept',async()=>{
  const {db,rows,sql}=memory()
  for(let i=0;i<420;i++){
    const hash=i.toString(16).padStart(8,'0')
    assert.equal((await vitals(post(page([['error',hash+' invented']])),db,now,1)).status,204)
  }
  assert.equal(rows().filter(r=>r.kind==='error').length,400)
  // A message already counted today still counts.
  await vitals(post(page([['error','00000000 invented']])),db,now,1)
  assert.equal(rows().find(r=>r.detail==='00000000 invented').n,2)
  await vitals(post(page([['stage','page']])),db,now,1)
  assert.equal(rows().filter(r=>r.kind==='stage').length,1)
  sql.prepare("INSERT INTO load_counts VALUES ('2026-09-01','phone','mali','stage','page',5)").run()
  await vitals(post(page([['stage','page']])),db,now,.5)
  assert.equal(rows().some(r=>r.day==='2026-09-01'),true)
  await vitals(post(page([['stage','page']])),db,now,.001)
  assert.equal(rows().some(r=>r.day==='2026-09-01'),false)
  assert.deepEqual([stages.length,families.length,devices.length,times.length],[6,11,3,6])
})
