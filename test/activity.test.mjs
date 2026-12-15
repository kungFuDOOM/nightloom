import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {counter} from '../src/game/stats.js'
import {activity,digest} from '../worker/activity.js'

const origin='https://example.com'
const first=Date.UTC(2026,11,12,8)
const uuid=()=>crypto.randomUUID()
function browser(store=new Map,at=first){
  const packets=[]
  let time=at
  const stats=counter({
    read:key=>store.get(key),write:(key,v)=>v==null?store.delete(key):store.set(key,v),
    uuid,send:d=>packets.push(d),now:()=>Math.round(time)
  })
  function tick(a={},input={y:1},etc={}){
    stats.step(input,etc.device??'keyboard',{mode:'ground',velocity:{length:()=>12},...a},
      !!etc.challenge,!!etc.finished,1/60,etc.clock)
    time+=1000/60
    if(!etc.defer)stats.painted()
  }
  return {tick,stats,packets,store,skip:ms=>time+=ms}
}

function memory(){
  const sql=new DatabaseSync(':memory:')
  sql.exec(readFileSync(new URL('../worker/play.sql',import.meta.url),'utf8'))
  const db={prepare:query=>({bind:(...args)=>({run:()=>sql.prepare(query).run(...args)})})}
  async function post(message,headers={},time=first){
    const body=JSON.stringify(message)
    const req=new Request(origin+'/play',{method:'POST',headers:{Origin:origin,
      'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body)),...headers},body})
    const result=await activity(req,db,time)
    assert.equal(await result.text(),'')
    assert.equal(result.headers.get('Cache-Control'),'no-store')
    return result.status
  }
  return {post,sql,db,rows:()=>sql.prepare('SELECT * FROM play_sessions').all()}
}

test('standing, loading and looking do not create a player, and idle time is excluded',()=>{
  const {tick,packets,stats,store,skip}=browser()
  for(let i=0;i<90;i++)tick({}, {})
  assert.equal(store.size,0)
  assert.equal(packets.length,0)
  for(let i=0;i<120;i++)tick()
  skip(20000)
  tick({},{})
  stats.idle()
  assert.deepEqual(packets.map(p=>p.live),[1,0])
  assert.equal(packets.at(-1).active_ms,2000)
  assert.equal(packets.at(-1).metres,24)
  skip(240000)
  tick()
  assert.equal(packets.at(-1).session,packets[0].session)
  assert.equal(packets.at(-1).active_ms,2017)
  skip(1801000)
  tick()
  assert.notEqual(packets.at(-1).session,packets[0].session)
  assert.equal(packets.at(-1).player,packets[0].player)
  assert.equal(packets.at(-1).active_ms,17)
})

test('count accepted moves once, including buffered jumps and new anchors, with no input traces',()=>{
  const {stats,tick,packets}=browser()
  const cast={grip:true},line={mode:'swing',anchor:{}}
  tick({mode:'jump',age:0},{jumpDown:true},{challenge:true,defer:true,device:'gamepad'})
  tick({mode:'jump',age:1/60},{},{challenge:true})
  tick({mode:'air',dive:true},{dive:true},{challenge:true})
  tick({mode:'air',dive:true},{dive:true},{challenge:true})
  tick(line,cast,{challenge:true})
  tick(line,cast,{challenge:true})
  tick({...line,anchor:{}},cast,{challenge:true,finished:true})
  tick({mode:'wall'},{y:1},{challenge:true,finished:true})
  tick({mode:'wall'},{y:1})
  tick({mode:'jump',age:0}) // auto step
  tick({mode:'air'},{jumpDown:true})
  tick({mode:'jump',age:0})
  stats.reset()
  stats.idle()
  const p=packets.at(-1)
  assert.equal(p.input,'gamepad')
  assert.deepEqual([p.swings,p.dives,p.jumps,p.climbs,p.resets,p.challenges,p.finishes],[2,1,2,1,1,1,1])
  assert.equal(p.frames,11)
  assert.equal(p.active_ms,200)
  assert.equal(p.swing_ms,50)
  assert.equal(p.peak_cms,1200)
  assert.ok(!('position' in p||'keys' in p||'anchor' in p))
})

test('dropped frames count real active time and simulated distance independently',async()=>{
  const {tick,stats,packets}=browser()
  for(let j=0;j<24;j++)tick({}, {y:1}, {defer:j%12!==11,clock:1/24})
  stats.idle()
  const p=packets.at(-1)
  assert.equal(p.active_ms,1000)
  assert.equal(p.run_ms,1000)
  assert.equal(p.frames,2)
  assert.equal(p.metres,5)
  assert.equal(await memory().post(p),204)
})

test('reload, UTC day and expiry separate sessions and preserve the ID only within its lifetime',()=>{
  const a=browser(new Map,Date.UTC(2026,11,12,23,59,59))
  a.tick()
  a.skip(1010)
  a.tick()
  const [p,,day]=a.packets
  assert.equal(day.player,p.player)
  assert.notEqual(day.session,p.session)
  const b=browser(a.store,first+86400000)
  b.tick()
  assert.equal(b.packets[0].player,p.player)
  assert.notEqual(b.packets[0].session,day.session)
  const c=browser(a.store,first+91*86400000)
  c.tick()
  assert.notEqual(c.packets[0].player,p.player)
})

test('cumulative packets survive lost, duplicated, and reordered writes',async()=>{
  const {tick,stats,packets}=browser()
  for(let i=0;i<3700;i++)tick()
  stats.idle()
  assert.deepEqual(packets.map(p=>p.live),[1,1,1,0])
  const {post,rows}=memory()
  for(const i of [0,2,2,3,1])assert.equal(await post(packets[i]),204)
  const last=packets.at(-1)
  assert.equal(await post({...last,player:uuid(),live:1,revision:9}),204)
  assert.equal(rows().length,1)
  const [r]=rows()
  assert.equal(r.session_id,await digest(last.session))
  assert.equal(r.player_id,await digest(last.player))
  assert.equal(r.revision,4)
  assert.equal(r.live,0)
  assert.equal(r.active_ms,last.active_ms)
  assert.equal(r.metres,last.metres)
  assert.equal(r.day,'2026-12-12')
  assert.equal(await post({...last,session:uuid(),revision:1},{},first+90*86400000),204)
  assert.equal(rows().length,1)
  assert.notEqual(rows()[0].session_id,r.session_id)
})

test('collector has no public reads and rejects malformed, external or oversized reports',async()=>{
  const {tick,packets}=browser()
  tick()
  const {post,rows,db}=memory()
  const [p]=packets
  for(const h of [{Origin:'https://example.org'},{'Content-Type':'text/plain'},{'Content-Length':'2048'}])
    assert.equal(await post(p,h),404)
  for(const bad of [{swings:131},{finishes:1},{active_ms:-1},{active_ms:6000},
    {session:p.player},{input:'other'},{extra:true},{player:'x'},{air_ms:9999}]){
    assert.equal(await post({...p,...bad}),400)
  }
  const get=await activity(new Request(origin+'/play'),db)
  assert.equal(get.status,404)
  assert.deepEqual(rows(),[])
})

test('a report carries the look played in, and the collector keeps only known ids',async()=>{
  const store=new Map,packets=[]
  let time=first,wearing={person:'kai',outfit:'moss',rope:'blue'}
  const stats=counter({read:k=>store.get(k),write:(k,v)=>v==null?store.delete(k):store.set(k,v),
    uuid,send:d=>packets.push(d),now:()=>Math.round(time),look:()=>wearing})
  const tick=()=>{stats.step({y:1},'keyboard',{mode:'ground',velocity:{length:()=>12}},false,false,1/60);time+=1000/60;stats.painted()}
  tick()
  const [p]=packets
  assert.deepEqual([p.person,p.outfit,p.rope],['kai','moss','blue'])
  const {post,rows}=memory()
  assert.equal(await post(p),204)
  assert.deepEqual(rows().map(r=>[r.person,r.outfit,r.rope]),[['kai','moss','blue']])
  // An older client sends no look, and the row keeps none.
  const {post:post2,rows:rows2}=memory()
  const plain={...p}
  for(const k of ['person','outfit','rope'])delete plain[k]
  assert.equal(await post2(plain),204)
  assert.deepEqual(rows2().map(r=>[r.person,r.outfit,r.rope]),[[null,null,null]])
  // Unknown ids or a look only part there are turned away.
  for(const bad of [{person:'zed'},{outfit:'cape'},{rope:'silver'},{person:null},{rope:7}])
    assert.equal(await post2({...p,...bad}),400,JSON.stringify(bad))
  for(const k of ['person','outfit','rope']){
    const part={...p}
    delete part[k]
    assert.equal(await post2(part),400,k)
  }
})
