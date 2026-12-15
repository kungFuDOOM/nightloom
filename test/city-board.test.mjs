// A board for each city on the Worker: Manhattan's course keeps its own
// rows, floors and tickets, under its own key; Sunset City's board answers
// exactly as before. The count of players who have raced, and of who is
// playing now, is one count for the whole game.
import test from 'node:test'
import assert from 'node:assert/strict'
import {race,recount,plausible} from '../worker/race.js'
import {attempts} from '../worker/attempts.js'
import {live} from '../worker/live.js'
import {digest} from '../worker/activity.js'
import * as loop from '../src/game/routes/course.js'
import * as island from '../src/game/routes/manhattan.js'
import {database} from './d1.mjs'

const origin='https://example.com'
const noon=Date.UTC(2026,11,14,12)
const uuid=()=>crypto.randomUUID()
const even=(course,time,n=course.rings.length)=>{
  const weight=course.fastest.map(f=>f+50),whole=weight.reduce((a,b)=>a+b)
  let sum=0
  return weight.map(w=>Math.round(time*(sum+=w)/whole)).slice(0,n)
}

function site(){
  const {db,sql}=database()
  let now=noon
  async function call(path,message){
    const body=message===undefined?undefined:JSON.stringify(message)
    const request=new Request(origin+path,body===undefined?{}:{method:'POST',body,headers:{Origin:origin,
      'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body))}})
    const response=await race(request,{PLAY:db},now)
    const text=await response.text()
    return {status:response.status,data:text?JSON.parse(text):null,text}
  }
  async function run(course,id,name,time,{ticketFor=course.version}={}){
    now+=time*10+9000
    const {data:{token}}=await call('/race/start',{v:1,route:ticketFor})
    return call('/race/submit',{v:1,route:course.version,id,name,token,splits:even(course,time),input:'keyboard',physics:course.physics})
  }
  // A race attempt as the game records it, on a course.
  async function attempt(course,player,{rings=3,session=uuid()}={}){
    const splits=even(course,course.fastestRun*3,rings)
    const body=JSON.stringify({version:1,attempt:uuid(),session,player,revision:1,course:course.version,physics:course.physics,
      input:'touch',assist:0,tier:'high',number:1,veteran:0,end:'restart',splits,elapsed_cs:splits.at(-1)+500,breaks:0,missed:0})
    return (await attempts(new Request(origin+'/play/attempt',{method:'POST',body,headers:{Origin:origin,
      'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body))}}),db,now)).status
  }
  return {db,sql,call,run,attempt}
}

test('each city keeps its own board under its course key',async()=>{
  const s=site()
  assert.equal((await s.run(island,uuid(),'Heron',island.fastestRun*2)).status,200)
  assert.equal((await s.run(loop,uuid(),'Rook',4500)).status,200)
  const isle=await s.call('/race/board?route='+island.version)
  assert.equal(isle.status,200)
  assert.equal(isle.data.route,island.version)
  assert.deepEqual(isle.data.boards.all.rows.map(r=>r.name),['Heron'])
  const home=await s.call('/race/board?route='+loop.version)
  assert.deepEqual(home.data.boards.all.rows.map(r=>r.name),['Rook'])
  assert.deepEqual(s.sql.prepare('SELECT DISTINCT route FROM race_times ORDER BY route').all().map(r=>r.route),
    [loop.version,island.version].sort())
})

test('a board asked for by the city\'s name carries its course, the city and the title',async()=>{
  const s=site()
  await s.run(island,uuid(),'Heron',island.fastestRun*2)
  await s.run(loop,uuid(),'Rook',4500)
  const byName=await s.call('/race/board?city=manhattan')
  assert.equal(byName.status,200)
  assert.deepEqual([byName.data.route,byName.data.city,byName.data.title],[island.version,'manhattan',island.title])
  assert.deepEqual(byName.data.boards.all.rows.map(r=>r.name),['Heron'])
  const sunset=await s.call('/race/board?city=sunset')
  assert.deepEqual([sunset.data.route,sunset.data.city,sunset.data.title],[loop.version,'sunset',loop.title])
  // The same board as by its key, with the two names added.
  const {city,title,...rest}=sunset.data
  assert.deepEqual(rest,(await s.call('/race/board?route='+loop.version)).data)
  const nowhere=await s.call('/race/board?city=atlantis')
  assert.deepEqual([nowhere.status,nowhere.data],[400,{error:'version',route:loop.version}])
})

test('Sunset City\'s board answers as it did: its key, its fields, its count',async()=>{
  const s=site()
  await s.run(loop,uuid(),'Rook',4500)
  const {status,data}=await s.call('/race/board?route='+loop.version)
  assert.equal(status,200)
  assert.deepEqual(Object.keys(data),['route','day','deep','boards'])
  assert.equal(data.route,'loop-15-p2.5')
})

test('the Manhattan course has its own floors and its own tickets',async()=>{
  const s=site()
  // A run quicker than its floor is refused.
  assert.equal((await s.run(island,uuid(),'Swift',island.fastestRun-1)).status,400)
  // A ticket asked for the loop does not carry a run in Manhattan, nor the other way.
  assert.deepEqual(Object.values(await s.run(island,uuid(),'Heron',island.fastestRun*2,{ticketFor:loop.version})).slice(0,2),
    [400,{error:'token'}])
  assert.deepEqual(Object.values(await s.run(loop,uuid(),'Rook',4500,{ticketFor:island.version})).slice(0,2),
    [400,{error:'token'}])
  // Splits that do not cover every one of Manhattan's spheres do not fit its
  // course (the two courses now have as many checkpoints, so the loop's are
  // cut one short of Manhattan's).
  const {data:{token}}=await s.call('/race/start',{v:1,route:island.version})
  assert.equal((await s.call('/race/submit',{v:1,route:island.version,id:uuid(),name:'Kite',token,
    splits:even(loop,4500).slice(0,island.rings.length-1),input:'keyboard',physics:island.physics})).status,400)
})

test('an unknown course is answered with the loop\'s key, as before',async()=>{
  const s=site()
  const r=await s.call('/race/board?route=nowhere-1')
  assert.deepEqual([r.status,r.data],[400,{error:'version',route:loop.version}])
  const start=await s.call('/race/start',{v:1,route:'nowhere-1'})
  assert.deepEqual([start.status,start.data],[400,{error:'version',route:loop.version}])
})

test('attempts are kept for both cities\' courses, each checked against its own',async()=>{
  const s=site()
  assert.equal(await s.attempt(island,uuid()),204)
  assert.equal(await s.attempt(loop,uuid()),204)
  assert.deepEqual(s.sql.prepare('SELECT course FROM race_attempts ORDER BY course').all().map(r=>r.course),
    [loop.version,island.version].sort())
  // Splits faster than the course allows are turned away.
  const body=JSON.stringify({version:1,attempt:uuid(),session:uuid(),player:uuid(),revision:1,course:island.version,physics:island.physics,
    input:'touch',assist:0,tier:'high',number:1,veteran:0,end:'restart',splits:[1,2,3],elapsed_cs:500,breaks:0,missed:0})
  const status=(await attempts(new Request(origin+'/play/attempt',{method:'POST',body,headers:{Origin:origin,
    'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body))}}),s.db,noon)).status
  assert.equal(status,400)
})

test('one count of players for the whole game, in either city: every browser that has played, and those that raced',async()=>{
  const s=site()
  const read=async q=>(await s.call('/race/board?'+q)).data
  // No count stored yet: neither board carries one.
  for(const q of ['route='+island.version,'route='+loop.version])for(const k of ['racers','players'])assert.equal(k in await read(q),false,q+' '+k)
  // Play counts carry no city: one browser races in Manhattan, one in
  // Sunset City, one in both, and one only swings about.
  const session=(id,player,challenges)=>s.sql.prepare(`INSERT INTO play_sessions (session_id,player_id,day,started_at,updated_at,input_type,
    revision,live,active_ms,frames,swings,dives,jumps,climbs,resets,challenges,finishes,metres,peak_cms,swing_ms,run_ms,air_ms,climb_ms,swim_ms)
    VALUES (?,?,'2026-12-14',0,0,'touch',1,0,60000,0,0,0,0,0,0,?,0,0,0,0,60000,0,0,0)`).run(id,player,challenges)
  const [a,b,c,d]=await Promise.all([uuid(),uuid(),uuid(),uuid()].map(digest))
  session('s1',a,1); session('s2',b,2); session('s3',c,1); session('s4',c,1); session('s5',d,0)
  assert.deepEqual(await recount(s.db,noon),{racers:3,players:4})
  // The same number on both cities' boards, by key or by name.
  for(const q of ['route='+loop.version,'route='+island.version,'city=manhattan','city=sunset']){
    const d=await read(q)
    assert.deepEqual([d.players,d.racers],[4,3],q)
  }
  // Stored once each, none for a course of its own.
  assert.deepEqual(s.sql.prepare('SELECT key,value FROM race_stats ORDER BY key').all().map(r=>[r.key,r.value]),[['players',4],['racers',3]])
})

test('a page with an older key of a course is told the newer one, and so offers a reload',async()=>{
  const s=site()
  const old=island.version.replace(/^(\w+)-\d+/,'$1-2')
  assert.notEqual(old,island.version)
  const r=await s.call('/race/board?route='+old)
  assert.deepEqual([r.status,r.data],[400,{error:'version',route:island.version}])
  const start=await s.call('/race/start',{v:1,route:old})
  assert.deepEqual([start.status,start.data],[400,{error:'version',route:island.version}])
})

test('the count of who is playing now is one count for both cities',async()=>{
  const {db,sql}=database()
  const seconds=Math.floor(noon/1000)
  // Play counts carry no city: a browser in either is one of those playing.
  for(const [i,p] of ['p1','p2','p3'].entries())sql.prepare(`INSERT INTO play_sessions (session_id,player_id,day,started_at,updated_at,
    input_type,revision,live,active_ms,frames,swings,dives,jumps,climbs,resets,challenges,finishes,metres,peak_cms,swing_ms,run_ms,
    air_ms,climb_ms,swim_ms) VALUES (?,?,'2026-12-14',?,?,'touch',2,1,60000,0,0,0,0,0,0,0,0,0,0,60000,0,0,0,0)`).run('s'+i,p,seconds-90,seconds-10)
  const body=await (await live(new Request(origin+'/play/live'),db,noon,null)).json()
  assert.equal(body.live,3)
})

// The floors come from the course alone: each split's least is the gap from
// the last checkpoint, edge to edge, at the top speed, and the run's is their
// sum at the pace. The same rule on both courses, never the pilots' times.
const floors=course=>{
  const {rings,start,margin,topSpeed,pace}=course
  const from=[start.x,start.y,start.z,start.r]
  const fastest=rings.map((ring,i)=>{
    const a=i?rings[i-1]:from
    return Math.floor(100*Math.max(0,Math.hypot(ring[0]-a[0],ring[2]-a[2])-ring[3]-a[3]-2*margin)/topSpeed)
  })
  return {fastest,fastestRun:Math.floor(fastest.reduce((a,b)=>a+b,0)*topSpeed/pace)}
}

test("Manhattan's floors come from its geometry at the top speed, as the summit loop's",()=>{
  for(const course of [loop,island]){
    assert.equal(course.topSpeed,200)
    const {fastest,fastestRun}=floors(course)
    assert.deepEqual(course.fastest,fastest)
    assert.equal(course.fastestRun,fastestRun)
  }
  assert.equal(island.version,'manhattan-4-p2.6')
  assert.equal(island.fastestRun,2056)
})

test('a fast, a quick and an ordinary Manhattan run are all plausible',()=>{
  for(const seconds of [55,60,95]){
    const splits=even(island,seconds*100)
    assert.equal(splits.length,island.rings.length)
    assert.equal(splits.at(-1),seconds*100)
    assert(plausible(splits,island),seconds+' s')
  }
  // And one under the floor is not.
  assert(!plausible(even(island,island.fastestRun-1),island))
})
