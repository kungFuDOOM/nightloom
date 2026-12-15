import test from 'node:test'
import assert from 'node:assert/strict'
import {attempts as tracker,idleTime} from '../src/game/attempts.js'
import {counter} from '../src/game/stats.js'
import {attempts,valid} from '../worker/attempts.js'
import {activity,digest} from '../worker/activity.js'
import worker from '../worker/index.js'
import {version,physics,rings,fastest} from '../src/game/routes/course.js'
import {database} from './d1.mjs'

const origin='https://example.com'
const noon=Date.UTC(2026,11,12,12)
const uuid=()=>crypto.randomUUID()
const beat=1/60
// Splits that keep every leg a little over the course's floor.
const even=(n,extra=150)=>{let sum=0;return fastest.slice(0,n).map(f=>sum+=f+extra)}

// The game's side: a race that says what happens, a clock and an input.
function game({ids={session:uuid(),player:uuid()},context={}}={}){
  const sent=[]
  const race={state:'ready',elapsed:0,mark:0}
  let session=ids
  const t=tracker({uuid,send:(data,beacon)=>sent.push({...data,beacon}),ids:()=>session,
    context:()=>({course:version,physics,input:'keyboard',assist:false,tier:'high',veteran:false,...context}),
    elapsed:()=>race.elapsed,running:()=>race.state==='run'})
  function start(){
    race.state='run'
    race.elapsed=0
    race.mark=0
    t.heard({type:'start'})
  }
  // Play for `seconds`, with input or without.
  function play(seconds,moving=true){
    for(let i=0;i<Math.round(seconds*60);i++){
      if(race.state==='run')race.elapsed+=beat
      t.step(moving,beat)
    }
  }
  function pass(){
    const split=Math.round(race.elapsed*100)
    t.heard({type:'pass',index:race.mark,last:race.mark+1===rings.length,split})
    if(++race.mark===rings.length){race.state='done';t.heard({type:'finish'})}
    return split
  }
  // Reach each checkpoint, a little over its floor.
  function fly(to){
    while(race.mark<to)play(fastest[race.mark]/100+1.5),pass()
  }
  // The race's clock as it called the run off; the tracker hears of it a frame later.
  function left(strayed){
    race.state='left'
    const clock=race.elapsed
    race.elapsed=0
    t.heard({type:'left',strayed,elapsed:clock})
  }
  function restart(){
    t.restart()
    race.state='idle'
    race.elapsed=0
  }
  return {t,race,sent,start,play,pass,fly,left,restart,setIDs:v=>{session=v}}
}

test('no record without a race, and none while it runs',()=>{
  const g=game()
  g.play(5)
  g.t.restart()
  g.t.hide()
  g.t.heard({type:'pass',index:0,split:100})
  g.t.heard({type:'finish'})
  g.t.heard({type:'left',strayed:true})
  assert.equal(g.sent.length,0)
  g.race.state='ready'
  g.play(70,false)
  assert.equal(g.sent.length,0,'Standing on the summit is not an attempt')
  g.start()
  g.fly(5)
  g.play(30)
  assert.equal(g.sent.length,0,'Nothing is sent while the attempt runs')
})

test('a finished run sends one record with every split and its time',()=>{
  const g=game({context:{input:'touch',assist:true,tier:'low'}})
  g.start()
  g.fly(rings.length)
  assert.equal(g.sent.length,1)
  const [r]=g.sent
  assert.equal(r.end,'finish')
  assert.equal(r.splits.length,rings.length)
  assert(r.splits.every((s,i)=>s>(r.splits[i-1]||0)))
  assert.equal(r.elapsed_cs,r.splits.at(-1))
  assert.deepEqual([r.version,r.revision,r.number,r.course,r.physics,r.input,r.assist,r.tier,r.veteran,r.breaks,r.missed,r.beacon],
    [1,1,1,version,physics,'touch',1,'low',0,0,0,false])
  assert(valid(Object.fromEntries(Object.entries(r).filter(([k])=>k!=='beacon'))),'The Worker accepts it')
  // Free roam and a restart after it send nothing more.
  g.play(5)
  g.restart()
  assert.equal(g.sent.length,1)
})

test('a restart, leaving the course and a timeout each end the attempt where it stood',()=>{
  const g=game()
  g.start()
  g.fly(3)
  const last=g.sent.length
  g.play(4.25)
  const clock=Math.round(g.race.elapsed*100)
  g.restart()
  assert.equal(g.sent.length,last+1)
  const r=g.sent.at(-1)
  assert.equal(r.end,'restart')
  assert.equal(r.splits.length,3)
  assert.equal(r.elapsed_cs,clock)
  assert(Math.abs(r.elapsed_cs-r.splits.at(-1)-425)<=1)
  // The next attempt is the session's second, under a new ID.
  g.start()
  g.fly(1)
  g.play(2)
  g.left(true)
  assert.equal(g.sent.length,2)
  assert.deepEqual([g.sent[1].end,g.sent[1].number,g.sent[1].splits.length],['strayed',2,1])
  assert.notEqual(g.sent[1].attempt,g.sent[0].attempt)
  g.start()
  g.play(40)
  g.left(false)
  assert.deepEqual([g.sent[2].end,g.sent[2].number,g.sent[2].splits,g.sent[2].elapsed_cs],['timeout',3,[],4000])
  // The race's own end leaves nothing for a restart to send.
  g.restart()
  assert.equal(g.sent.length,3)
})

test('no input for a minute ends the attempt at the last input, and play going on replaces it',()=>{
  const g=game()
  g.start()
  g.fly(2)
  g.play(3)
  const stopped=Math.round(g.race.elapsed*100)
  g.play(idleTime-1,false)
  assert.equal(g.sent.length,0)
  g.play(2,false)
  assert.equal(g.sent.length,1)
  const r=g.sent[0]
  assert.deepEqual([r.end,r.revision,r.splits.length,r.elapsed_cs,r.beacon],['idle',1,2,stopped,false])
  // Back to it: the same attempt goes on, and its next record replaces this one.
  g.play(10,false)
  assert.equal(g.sent.length,1)
  g.play(1)
  g.fly(rings.length)
  assert.equal(g.sent.length,2)
  assert.deepEqual([g.sent[1].attempt,g.sent[1].revision,g.sent[1].end,g.sent[1].breaks],[r.attempt,2,'finish',1])

  // Never back: the race calls it off, and the idle record stands.
  const h=game()
  h.start()
  h.fly(1)
  h.play(80,false)
  h.left(false)
  h.restart()
  assert.deepEqual(h.sent.map(r=>r.end),['idle'])
  // A checkpoint counts as play, so a long glide through them is not idle.
  const k=game()
  k.start()
  for(let i=0;i<4;i++){k.play(40,false);k.pass()}
  assert.equal(k.sent.length,0)
})

test('a hidden page sends a beacon, once, and the attempt carries on if play does',()=>{
  const g=game()
  g.start()
  g.fly(4)
  g.play(2)
  g.t.hide()
  g.t.hide()
  assert.equal(g.sent.length,1)
  const r=g.sent[0]
  assert.deepEqual([r.end,r.beacon,r.revision,r.splits.length,r.elapsed_cs],['hidden',true,1,4,Math.round(g.race.elapsed*100)])
  // Back, still: a minute without input is not a new idle record.
  g.play(70,false)
  assert.equal(g.sent.length,1)
  // Back and restarted: the same attempt, now a restart, one break.
  g.restart()
  assert.equal(g.sent.length,2)
  assert.deepEqual([g.sent[1].attempt,g.sent[1].revision,g.sent[1].end,g.sent[1].breaks,g.sent[1].beacon],
    [r.attempt,2,'restart',1,false])

  // Hidden, back, played on and hidden again: one attempt, two records, then a third.
  const h=game()
  h.start()
  h.fly(1)
  h.t.hide()
  h.play(1)
  h.fly(3)
  h.t.hide()
  h.play(1)
  h.left(true)
  assert.deepEqual(h.sent.map(r=>[r.end,r.revision,r.breaks,r.splits.length]),
    [['hidden',1,0,1],['hidden',2,1,3],['strayed',3,2,3]])
  assert.equal(new Set(h.sent.map(r=>r.attempt)).size,1)
  // Hidden on the summit or in free roam: nothing.
  const k=game()
  k.t.hide()
  k.start()
  k.fly(rings.length)
  k.t.hide()
  assert.deepEqual(k.sent.map(r=>r.end),['finish'])
})

test('attempts count within a play session, and wait for its IDs',()=>{
  const g=game({ids:null})
  g.start()
  g.play(1)
  assert.equal(g.t.current.ids,null)
  const first={session:uuid(),player:uuid()}
  g.setIDs(first)
  g.play(1)
  g.restart()
  g.start()
  g.restart()
  g.setIDs({session:uuid(),player:first.player})
  g.start()
  g.restart()
  assert.deepEqual(g.sent.map(r=>[r.session===first.session,r.number]),[[true,1],[true,2],[false,1]])
  // A run that never learns its session sends nothing.
  const h=game({ids:null})
  h.start()
  h.restart()
  assert.equal(h.sent.length,0)
})

test('a run reset without a restart is still reported, and misses are counted',()=>{
  const g=game({context:{veteran:true}})
  g.start()
  g.t.heard({type:'missed'})
  g.t.heard({type:'missed'})
  g.fly(1)
  g.start()
  assert.deepEqual(g.sent.map(r=>[r.end,r.missed,r.veteran]),[['restart',2,1]])
})

test('the tracker only reads the race',()=>{
  // Every value it is handed is left as it was.
  const race=Object.freeze({state:'run',elapsed:3})
  const news=[{type:'start'},{type:'pass',index:0,last:false,split:Math.max(1,fastest[0])+100},{type:'missed'},{type:'left',strayed:true}].map(Object.freeze)
  const ctx=Object.freeze({course:version,physics,input:'gamepad',assist:false,tier:'high',veteran:false})
  const sent=[]
  const t=tracker({uuid,send:d=>sent.push(d),ids:()=>Object.freeze({session:uuid(),player:uuid()}),
    context:()=>ctx,elapsed:()=>race.elapsed,running:()=>race.state==='run'})
  for(const n of news){t.heard(n);t.step(false,beat)}
  assert.equal(sent.length,1)
})

// The Worker's side.
function site({schemas}={}){
  const {db,sql}=database(':memory:',schemas)
  let now=noon
  async function post(message,headers={},path='/play/attempt'){
    const body=typeof message==='string'?message:JSON.stringify(message)
    const request=new Request(origin+path,{method:'POST',body,headers:{Origin:origin,
      'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body)),...headers}})
    const response=await attempts(request,db,now)
    assert.equal(response.headers.get('Cache-Control'),'no-store')
    assert.equal(await response.text(),'')
    return response.status
  }
  return {db,sql,post,skip:ms=>now+=ms,rows:()=>sql.prepare('SELECT * FROM race_attempts ORDER BY received_at,end_reason').all()}
}
function record(extra={}){
  const splits=even(5)
  return {version:1,attempt:uuid(),session:uuid(),player:uuid(),revision:1,course:version,physics,
    input:'keyboard',assist:0,tier:'high',number:1,veteran:0,end:'restart',splits,
    elapsed_cs:splits.at(-1)+800,breaks:0,missed:0,...extra}
}

test('an attempt is stored once, with hashed IDs that join its play session',async()=>{
  const {post,rows,sql,db}=site()
  const r=record()
  assert.equal(await post(r),204)
  const [row]=rows()
  assert.equal(row.attempt_id,await digest(r.attempt))
  assert.equal(row.session_id,await digest(r.session))
  assert.equal(row.player_id,await digest(r.player))
  assert.deepEqual({...row,attempt_id:0,session_id:0,player_id:0},{
    attempt_id:0,session_id:0,player_id:0,day:'2026-12-12',received_at:noon/1000,course:version,physics,input_type:'keyboard',
    assist:0,tier:'high',number:1,veteran:0,end_reason:'restart',rings:5,splits:JSON.stringify(r.splits),time_cs:null,
    elapsed_cs:r.elapsed_cs,since_ring_cs:800,breaks:0,missed:0,revision:1,person:null,outfit:null,rope:null})
  // Sent twice, stored once.
  assert.equal(await post(r),204)
  assert.equal(rows().length,1)
  // The play session the counter reports joins the attempt the tracker reports.
  const store=new Map,packets=[]
  let time=noon
  const stats=counter({read:k=>store.get(k),write:(k,v)=>store.set(k,v),uuid,send:d=>packets.push(d),now:()=>time})
  for(let i=0;i<120;i++){stats.step({y:1},'touch',{mode:'ground',velocity:{length:()=>10}},i>60,false,beat);stats.painted();time+=1000/60}
  const t=tracker({uuid,send:d=>packets.push(d),ids:stats.ids,context:()=>({course:version,physics,input:'touch',assist:false,tier:'low',veteran:false}),
    elapsed:()=>12,running:()=>true})
  t.heard({type:'start'})
  t.restart()
  const sent=packets.at(-1)
  assert.equal(await post(sent),204)
  const request=new Request(origin+'/play',{method:'POST',body:JSON.stringify(packets[0]),headers:{Origin:origin,
    'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(JSON.stringify(packets[0])))}})
  assert.equal((await activity(request,db,noon)).status,204)
  const joined=sql.prepare(`SELECT a.input_type,s.input_type AS session_input FROM race_attempts a
    JOIN play_sessions s ON s.session_id=a.session_id AND s.player_id=a.player_id`).all()
  assert.deepEqual(joined.map(r=>({...r})),[{input_type:'touch',session_input:'touch'}])
})

test('the Worker turns away anything that is not an attempt',async()=>{
  const {post,rows}=site()
  const r=record()
  const bad=[
    {version:2},{attempt:'x'},{session:r.player},{attempt:r.session},{player:'A'+r.player.slice(1)},
    {revision:0},{revision:1001},{revision:1.5},{revision:'1'},{course:'old-course'},{physics:'2.6; drop'},{physics:2.6},
    {input:'mouse'},{assist:2},{tier:'ultra'},{number:0},{number:10001},{veteran:true},{end:'quit'},{end:'finish'},
    {breaks:-1},{missed:1.5},{elapsed_cs:-1},{elapsed_cs:360001},{elapsed_cs:r.splits.at(-1)-1},
    {elapsed_cs:r.splits.at(-1)+60001},{splits:'[]'},{splits:[...r.splits].reverse()},
    {splits:[r.splits[0],r.splits[0],...r.splits.slice(2)]},{splits:[r.splits[0],r.splits[0]+fastest[1]-1]},
    {splits:[0]},{splits:[1.5]},{splits:['100']},{splits:[...even(rings.length)],end:'restart',elapsed_cs:even(rings.length).at(-1)},
    {splits:[...even(rings.length),even(rings.length).at(-1)+1000],end:'finish',elapsed_cs:even(rings.length).at(-1)+1000},
    {splits:even(rings.length),end:'finish',elapsed_cs:even(rings.length).at(-1)+1},
    {x:1,y:2,z:3},{name:'Rook'}
  ]
  for(const change of bad)assert.equal(await post({...r,...change}),400,JSON.stringify(change))
  const missing={...r}
  delete missing.missed
  assert.equal(await post(missing),400)
  for(const body of ['null','[]','{','"attempt"',JSON.stringify([r])])assert.equal(await post(body),400,body)
  // Same origin, JSON, small and a database: otherwise nothing is there at all.
  assert.equal(await post(r,{Origin:'https://elsewhere.example'}),404)
  assert.equal(await post(r,{'Content-Type':'text/plain'}),404)
  assert.equal(await post({...r,pad:'x'.repeat(1100)},{}),404)
  const quiet=await attempts(new Request(origin+'/play/attempt'),{},noon)
  assert.equal(quiet.status,404)
  const none=await attempts(new Request(origin+'/play/attempt',{method:'POST',body:JSON.stringify(r),
    headers:{Origin:origin,'Content-Type':'application/json','Content-Length':String(JSON.stringify(r).length)}}),undefined,noon)
  assert.equal(none.status,404)
  assert.equal(rows().length,0)
  // A finished run is stored with its time; the longest gap still allowed is ten minutes.
  const done=even(rings.length)
  assert.equal(await post({...r,splits:done,end:'finish',elapsed_cs:done.at(-1)}),204)
  assert.equal(await post({...record(),splits:[],end:'timeout',elapsed_cs:60000}),204)
  assert.deepEqual(rows().map(r=>[r.end_reason,r.rings,r.time_cs,r.since_ring_cs]),[['finish',rings.length,done.at(-1),0],['timeout',0,null,60000]])
})

test('an attempt may say who played, in what, with which rope; only the ids the game knows',async()=>{
  const {post,rows}=site()
  const look={person:'tam',outfit:'tide',rope:'white'}
  assert.equal(await post(record(look)),204)
  assert.equal(await post(record({person:'kai',outfit:'moss',rope:'blue'})),204)
  assert.equal(await post(record()),204)
  assert.deepEqual(rows().map(r=>[r.person,r.outfit,r.rope]).sort(),
    [['kai','moss','blue'],['tam','tide','white'],[null,null,null]].sort())
  // Unknown ids, or a look that is only part there, are turned away.
  const unknown=[{person:'zed'},{outfit:'cape'},{rope:'silver'},{person:'Tam'},{person:null},{rope:1}]
  for(const change of unknown)assert.equal(await post(record({...look,...change})),400,JSON.stringify(change))
  for(const part of [{person:'tam'},{person:'tam',outfit:'tide'},{outfit:'tide',rope:'white'}])
    assert.equal(await post(record(part)),400,JSON.stringify(part))
  assert.equal(rows().length,3)
})

test('the tracker puts the look it is given on every record',()=>{
  const sent=[]
  let wearing={person:'nia',outfit:'chalk',rope:'gold'}
  const t=tracker({uuid,send:d=>sent.push(d),ids:()=>({session:uuid(),player:uuid()}),
    context:()=>({course:version,physics,input:'keyboard',assist:false,tier:'high',veteran:false}),
    elapsed:()=>3,running:()=>true,look:()=>wearing})
  t.heard({type:'start'})
  t.restart()
  wearing={person:'rook',outfit:'dusk',rope:'white'}
  t.heard({type:'start'})
  t.restart()
  assert.deepEqual(sent.map(r=>[r.person,r.outfit,r.rope]),[['nia','chalk','gold'],['rook','dusk','white']])
  assert.ok(sent.every(r=>valid(r)))
})

test('a record that waited is replaced by a later one, never the other way',async()=>{
  const {post,rows}=site()
  const r=record({end:'hidden'})
  assert.equal(await post(r),204)
  // Played on and restarted: the same attempt, one more checkpoint.
  const on=[...r.splits,r.elapsed_cs+500]
  const later={...r,revision:2,end:'restart',splits:on,elapsed_cs:on.at(-1)+300,breaks:1}
  assert.equal(await post(later),204)
  const end=()=>rows().map(r=>[r.end_reason,r.rings,r.revision,r.breaks,r.since_ring_cs])
  assert.deepEqual(end(),[['restart',6,2,1,300]])
  // A late copy of the first, a replay, and anything after a final record change nothing.
  assert.equal(await post(r),204)
  assert.equal(await post(later),204)
  assert.equal(await post({...later,revision:3,end:'hidden'}),204)
  assert.deepEqual(end(),[['restart',6,2,1,300]])
  // Only the browser and session that began it, going forward.
  const idle=record({end:'idle'})
  assert.equal(await post(idle),204)
  const step=(extra)=>post({...idle,revision:2,end:'restart',...extra})
  assert.equal(await step({player:uuid()}),204)
  assert.equal(await step({session:uuid()}),204)
  assert.equal(await step({splits:even(4),elapsed_cs:idle.elapsed_cs}),204)
  assert.equal(await step({elapsed_cs:idle.elapsed_cs-1}),204)
  assert.equal(await post({...idle,revision:1,end:'restart'}),204)
  assert.deepEqual(rows().filter(r=>r.revision===1).map(r=>r.end_reason),['idle'])
  assert.equal(await step({}),204)
  assert.deepEqual(rows().map(r=>r.end_reason),['restart','restart'])
})

test('without its table the Worker drops attempts quietly; other failures answer 503',async()=>{
  const {post,rows,sql}=site({schemas:['play','race']})
  assert.equal(await post(record()),204)
  assert.throws(()=>rows(),/no such table/)
  // Through the Worker's own front door, too, and /play is untouched.
  const body=JSON.stringify(record())
  const db=database(':memory:',['play']).db
  const response=await worker.fetch(new Request(origin+'/play/attempt',{method:'POST',body,headers:{Origin:origin,
    'Content-Type':'application/json','Content-Length':String(body.length)}}),{PLAY:db})
  assert.equal(response.status,204)
  const broken={prepare:()=>({bind:()=>({run:async()=>{throw new Error('D1_ERROR: database is locked')}})})}
  const failed=await attempts(new Request(origin+'/play/attempt',{method:'POST',body,headers:{Origin:origin,
    'Content-Type':'application/json','Content-Length':String(body.length)}}),broken,noon)
  assert.equal(failed.status,503)
  sql.close()
})

test('attempts older than the play window are pruned as new ones arrive',async()=>{
  const {post,rows,skip}=site()
  assert.equal(await post(record()),204)
  skip(88*86400000)
  assert.equal(await post(record()),204)
  assert.equal(rows().length,2)
  skip(2*86400000)
  assert.equal(await post(record()),204)
  assert.equal(rows().length,2)
})
