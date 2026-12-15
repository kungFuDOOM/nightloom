import test from 'node:test'
import assert from 'node:assert/strict'
import {live,span,fresh} from '../worker/live.js'
import worker from '../worker/index.js'
import {floor,every,hold,least,worth,spoken,ask,poll,fold} from '../src/game/live.js'
import {database} from './d1.mjs'

const now=Date.UTC(2026,11,14,12)
const seconds=Math.floor(now/1000)
const cols='session_id,player_id,day,started_at,updated_at,input_type,revision,live,active_ms,frames,swings,dives,jumps,climbs,resets,challenges,finishes,metres,peak_cms,swing_ms,run_ms,air_ms,climb_ms,swim_ms'
// A play session as /play leaves it: `ago` seconds since its last report.
function played(sql,session,player,ago,on=1){
  sql.prepare(`INSERT INTO play_sessions (${cols}) VALUES (?,?,'2026-12-14',?,?,'touch',2,?,60000,0,0,0,0,0,0,0,0,0,0,60000,0,0,0,0)`)
    .run(session,player,seconds-ago-60,seconds-ago,on)
}
// A shared cache like the edge's, in memory: the stored responses by URL.
function edge(){
  const kept=new Map
  return {kept,
    async match(request){return kept.get(request.url)?.clone()},
    async put(request,response){kept.set(request.url,response.clone())}}
}
// The binding, counting the statements that reach it.
function counted(db){
  const seen={n:0}
  return {seen,db:{prepare(q){seen.n++;return db.prepare(q)}}}
}
const get=(path='/play/live')=>new Request('https://swing.example'+path)

test('live: counts browsers in play in the last 75 seconds, once each',async()=>{
  const {db,sql}=database()
  played(sql,'a1','alice',5)
  played(sql,'a2','alice',30)           // the same browser in a second tab
  played(sql,'b1','bob',span-1)
  played(sql,'c1','carol',span)         // just outside the window
  played(sql,'d1','dan',10,0)           // stopped playing: not live
  played(sql,'e1','erin',3600)          // an hour ago
  const response=await live(get(),db,now,null)
  assert.equal(response.status,200)
  assert.equal(response.headers.get('Content-Type'),'application/json')
  assert.deepEqual(await response.json(),{live:2,at:seconds})
})

test('live: one count per location every ten seconds, and never older than ten seconds',async()=>{
  const {db:base,sql}=database()
  for(let i=0;i<150;i++)played(sql,'s'+i,'p'+i,i%60)
  const {db,seen}=counted(base),cache=edge()
  const first=await live(get(),db,now,cache)
  assert.deepEqual(await first.json(),{live:150,at:seconds})
  assert.equal(first.headers.get('Cache-Control'),'public, max-age='+fresh)
  assert.equal(seen.n,1)
  // More players arrive; within ten seconds everyone gets the shared answer,
  // and a browser may keep it only for what is left of the ten.
  for(let i=150;i<160;i++)played(sql,'s'+i,'p'+i,0)
  for(const later of [1,4,9]){
    const r=await live(get('/play/live?x='+later),db,now+later*1000,cache)
    assert.deepEqual(await r.json(),{live:150,at:seconds})
    assert.equal(r.headers.get('Cache-Control'),'public, max-age='+(fresh-later))
  }
  assert.equal(seen.n,1,'The database is asked once in ten seconds')
  const fresher=await live(get(),db,now+fresh*1000,cache)
  assert.deepEqual(await fresher.json(),{live:160,at:seconds+fresh})
  assert.equal(seen.n,2)
  // A stored answer from the future, as after a clock step, is not trusted.
  const back=await live(get(),db,now,cache)
  assert.deepEqual(await back.json(),{live:160,at:seconds})
  assert.equal(seen.n,3)
})

test('live: reads only the last moments through the play_recent index, and works without it',async()=>{
  const {db,sql}=database()
  const query='SELECT COUNT(DISTINCT player_id) AS n FROM play_sessions WHERE live=1 AND updated_at>?'
  const plan=()=>sql.prepare('EXPLAIN QUERY PLAN '+query).all(seconds-span).map(r=>r.detail).join(' | ')
  for(let i=0;i<500;i++)played(sql,'old'+i,'q'+i,3600+i*60,i%2)
  for(let i=0;i<120;i++)played(sql,'s'+i,'p'+i,i%70)
  assert.match(plan(),/SEARCH play_sessions USING INDEX play_recent \(updated_at>\?\)/)
  sql.exec('ANALYZE')
  assert.match(plan(),/USING INDEX play_recent/)
  assert.deepEqual(await (await live(get(),db,now,null)).json(),{live:120,at:seconds})
  // A database made before the index: the same answer, from every row.
  sql.exec('DROP INDEX play_recent')
  assert.match(plan(),/SCAN play_sessions/)
  assert.deepEqual(await (await live(get(),db,now,null)).json(),{live:120,at:seconds})
})

test('live: no database, another method or a failing database',async()=>{
  const none=await live(get(),undefined,now,null)
  assert.equal(none.status,204)
  assert.equal(none.headers.get('Cache-Control'),'no-store')
  const {db}=database()
  assert.equal((await live(new Request('https://swing.example/play/live',{method:'POST',body:'{}'}),db,now,null)).status,404)
  const broken={prepare(){return {bind(){return {async first(){throw new Error('D1_ERROR')}}}}}}
  const cache=edge()
  const down=await live(get(),broken,now,cache)
  assert.equal(down.status,503)
  assert.equal(down.headers.get('Cache-Control'),'no-store')
  assert.equal(cache.kept.size,0,'A failure is not shared')
  // A cache that fails is only a slower count.
  const flaky={async match(){throw new Error('cache')},async put(){throw new Error('cache')}}
  assert.equal((await live(get(),db,now,flaky)).status,200)
})

test('live: the Worker answers /play/live wherever it is asked, home or not',async()=>{
  const {db,sql}=database()
  // The Worker reads the real clock, so this one's report is a second before it.
  played(sql,'a1','alice',seconds-Math.floor(Date.now()/1000)+1)
  const response=await worker.fetch(new Request('https://old.example/play/live'),{PLAY:db,HOME:'https://swing.example'})
  assert.equal(response.status,200)
  assert.equal((await response.json()).live,1)
  assert.equal((await worker.fetch(new Request('https://swing.example/play/live'),{})).status,204)
})

test('pill: shown from 100 players, and read aloud as a way to the board',()=>{
  assert.equal(floor,100)
  for(const n of [null,undefined,0,99,NaN,99.5,'150',-1])assert.equal(worth(n),false,String(n))
  for(const n of [100,187,12345])assert.equal(worth(n),true)
  assert.equal(spoken(187),'187 playing now, open leaderboard')
  assert.equal(spoken(1234),'1,234 playing now, open leaderboard')
})

test('pill: the count, or nothing when it cannot be had',async()=>{
  const answer=(status,body)=>async(path,init)=>{
    assert.equal(path,'/play/live')
    assert.equal(init.credentials,'omit')
    return new Response(body===undefined?null:typeof body==='string'?body:JSON.stringify(body),{status})
  }
  assert.equal(await ask(answer(200,{live:187,at:1})),187)
  assert.equal(await ask(answer(204)),null)
  assert.equal(await ask(answer(503,{error:'busy'})),null)
  assert.equal(await ask(answer(404)),null)
  assert.equal(await ask(answer(200,'<html>')),null)
  assert.equal(await ask(answer(200,{live:'many'})),null)
  assert.equal(await ask(async()=>{throw new TypeError('Failed to fetch')}),null)
})

// A page whose visibility the test sets, and timers the test runs.
function clock(){
  const page=new EventTarget()
  page.hidden=false
  const timers=new Map
  let id=0
  return {page,timers,
    wait:(f,ms)=>{timers.set(++id,{f,ms});return id},
    stop:k=>{timers.delete(k)},
    async run(){
      const [[k,{f,ms}]]=timers
      timers.delete(k)
      assert.equal(ms,every)
      await f()
    },
    hide(on){page.hidden=on;page.dispatchEvent(new Event('visibilitychange'))}}
}
const settle=()=>new Promise(r=>setTimeout(r,0))

test('pill: asks every thirty seconds while the tab is on show, and stops while it is hidden',async()=>{
  assert.equal(every,30000)
  const t=clock()
  let asked=0
  const seen=[]
  const read=async()=>{asked++;return asked===3?null:100+asked}
  const p=poll(read,n=>seen.push(n),t)
  await settle()
  assert.equal(asked,1)
  assert.deepEqual(seen,[101])
  assert.equal(t.timers.size,1)
  await t.run();await settle()
  assert.equal(asked,2)
  // Hidden: the next ask is called off, and none is made.
  t.hide(true)
  assert.equal(t.timers.size,0)
  assert.equal(p.waiting,false)
  await settle()
  assert.equal(asked,2)
  // On show again: at once, then every thirty seconds. A failure is passed on.
  t.hide(false);await settle()
  assert.equal(asked,3)
  assert.deepEqual(seen,[101,102,null])
  assert.equal(t.timers.size,1)
  // Hidden while an answer is on its way: it is passed on, and no next ask.
  let release
  const slow=clock(),late=[]
  poll(()=>new Promise(r=>{release=r}),n=>late.push(n),slow)
  slow.hide(true)
  release(150);await settle()
  assert.deepEqual(late,[150])
  assert.equal(slow.timers.size,0)
  p.end()
  assert.equal(t.timers.size,0)
})

test('pill: folds a few seconds in, or sooner as the first-visit line goes or the race clock comes up',()=>{
  assert.equal(hold,4000)
  // Nothing else on: after `hold` on show.
  let f=fold(),shown=0
  while(f.step(100,false,false))shown+=100
  assert.equal(shown+100,hold)
  assert.equal(f.folded,true)
  assert.equal(f.step(16,true,false),false,'Folded stays folded')
  // The first-visit line up the whole time: still after `hold`.
  f=fold();shown=0
  while(f.step(100,true,false))shown+=100
  assert.equal(shown+100,hold)
  // The line goes a couple of seconds in: the pill folds with it.
  f=fold()
  assert.equal(f.step(2000,true,false),true)
  assert.equal(f.step(16,false,false),false)
  // The line goes before the pill has been read: it waits for `least`.
  f=fold()
  assert.equal(f.step(200,true,false),true)
  assert.equal(f.step(200,false,false),true)
  assert.equal(f.step(least-400,false,false),false)
  // The race clock comes up: at once.
  f=fold()
  assert.equal(f.step(100,false,false),true)
  assert.equal(f.step(16,false,true),false)
})
