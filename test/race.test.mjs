import test from 'node:test'
import assert from 'node:assert/strict'
import {race,digest,recount} from '../worker/race.js'
import {version,rings,fastest,fastestRun,windows} from '../src/game/routes/course.js'
import {check,tidy,suggest,plain} from '../src/game/routes/names.js'
import {shown,counted,everyone} from '../src/game/routes/board.js'
import {database} from './d1.mjs'

const origin='https://example.com'
const noon=Date.UTC(2026,11,12,12)
const uuid=()=>crypto.randomUUID()
// An even run that takes `time` hundredths of a second.
// Each leg of a run takes its share of the time by length, as a real one does.
const weight=fastest.map(f=>f+50),whole=weight.reduce((a,b)=>a+b)
const splits=time=>{let sum=0;return weight.map(w=>Math.round(time*(sum+=w)/whole))}

function site(){
  const {db,sql}=database()
  const env={PLAY:db}
  let now=noon
  async function call(path,message,headers={}){
    const body=message===undefined?undefined:JSON.stringify(message)
    const request=new Request(origin+path,body===undefined?{}:{method:'POST',body,headers:{Origin:origin,
      'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body)),...headers}})
    const response=await race(request,env,now)
    assert.equal(response.headers.get('X-Content-Type-Options'),'nosniff')
    const text=await response.text()
    return {status:response.status,cache:response.headers.get('Cache-Control'),data:text?JSON.parse(text):null}
  }
  // Fly a run, then ask for a ticket and submit it, as the game does.
  async function run(id,name,time,extra={}){
    now+=time*10+500
    const {data:{token}}=await call('/race/start',{v:1,route:version})
    return call('/race/submit',{v:1,route:version,id,name,token,splits:splits(time),input:'keyboard',...extra})
  }
  const board=(query='')=>call('/race/board?route='+version+query)
  return {call,run,board,sql,env,skip:ms=>now+=ms,get now(){return now},
    rows:()=>sql.prepare('SELECT * FROM race_times ORDER BY board,time_cs').all()}
}

test('names: length, letters, folding and tidy typing',()=>{
  assert.deepEqual(check('Rook'),{name:'Rook'})
  assert.deepEqual(check('  Sky   Heron '),{name:'Sky Heron'})
  assert.deepEqual(check('Ｒｏｏｋ_９'),{name:'Rook_9'})
  assert.deepEqual(check('Zoë-B'),{name:'Zoe-B'})
  assert.equal(check('ab').error,'short')
  assert.equal(check('thisnameistoolong').error,'long')
  for(const bad of ['<b>x</b>','a.b.c','Rook!','名前です','A‮B C',"x' OR 1=1",'🙂🙂🙂','__-',null,undefined,{}])
    assert.equal(check(bad).error?.length>0,true,String(bad))
  assert.equal(tidy('  <i>Zoë</i>  B!!'),'iZoei B')
  assert.equal(tidy('abcdefghijklmnopq').length,12)
  for(let i=0;i<200;i++)assert.deepEqual(check(suggest()).error,undefined)
})

test('names: blocklist sees through case, repeats, leetspeak and separators',()=>{
  const turn=s=>s.replace(/[a-z]/g,c=>String.fromCharCode((c.charCodeAt(0)-84)%26+97))
  const [f,s,n,a]=turn('shpx fuvg avttre nff').split(' ')
  const up=w=>w[0].toUpperCase()+w.slice(1)
  for(const bad of [f,f.toUpperCase(),f[0]+'uuu'+f.slice(2),[...f].join('_'),[...f].join(' '),'x'+f+'x',
    s.replace('i','1'),'5h17head',n.replace('i','1').replace('e','3'),
    a,'big '+a,'Big'+up(a),'a55',a+'-'+a,up(a)+'_99'])
    assert.equal(check(bad).error,'blocked',bad)
  for(const fine of ['Bass','Classy','Scrape','Peacock','Cockpit','Nigeria','Titan','grape','torpedo','Sussex','ok-go','User99','Awww'])
    assert.deepEqual(check(fine),{name:fine})
  for(const link of ['www site','site com','mysite_gg','discord gg','my dot com','httpfoo','telegram-me'])
    assert.equal(check(link).error,'link',link)
  // A reserved name is the server's to allow: it passes the check, marked.
  for(const taken of ['Admin','moderator','Official','earthtojake','Sup_port'])
    assert.deepEqual(check(taken),{name:taken,reserved:true})
  assert.deepEqual(check('Admins'),{name:'Admins'})
  assert.equal(plain('Bad_Name 1'),'badname1')
})

test('without a database every route answers 204 and stores nothing',async()=>{
  for(const [path,body] of [['/race/board?route='+version],['/race/start',{v:1,route:version}],['/race/submit',{}]]){
    const request=new Request(origin+path,body?{method:'POST',body:JSON.stringify(body)}:{})
    const response=await race(request,{},noon)
    assert.equal(response.status,204)
    assert.equal(await response.text(),'')
  }
})

test('a finished run goes on both boards with its rank, once',async()=>{
  const {run,board,rows,call,skip,sql}=site()
  const a=uuid(),b=uuid()
  let r=await run(a,'  Rook  ',4200)
  assert.equal(r.status,200)
  assert.deepEqual(r.data,{name:'Rook',day:'2026-12-12',best:{day:4200,all:4200},rank:{day:1,all:1}})
  skip(10000)
  r=await run(b,'Wren',3900)
  assert.deepEqual(r.data.rank,{day:1,all:1})
  const stored=rows()
  assert.equal(stored.length,4)
  assert.deepEqual(stored.map(x=>x.board),['2026-12-12','2026-12-12','all','all'])
  assert.equal(stored[0].player_id,await digest(b))
  assert.equal(JSON.parse(stored[0].splits).length,rings.length)
  assert.ok(!Object.keys(stored[0]).some(k=>/ip|addr|agent/i.test(k)))
  const {data,cache}=await board()
  assert.match(cache,/max-age=10/)
  assert.deepEqual(data.boards.day.rows,[{name:'Wren',time:3900,date:'2026-12-12'},{name:'Rook',time:4200,date:'2026-12-12'}])
  assert.deepEqual(data.boards.all.rows,data.boards.day.rows)
  assert.equal(JSON.stringify(data).includes(await digest(a)),false)
  // The same token cannot post a second time, whatever time it claims.
  const {data:{token}}=await call('/race/start',{v:1,route:version})
  skip(45000)
  const message={v:1,route:version,id:a,name:'Rook',token,splits:splits(4100),input:'touch'}
  assert.equal((await call('/race/submit',message)).status,200)
  skip(10000)
  assert.equal((await call('/race/submit',{...message,splits:splits(4000)})).status,409)
  assert.equal(sql.prepare("SELECT time_cs FROM race_times WHERE board='all' AND name='Rook'").get().time_cs,4100)
})

test('a better time replaces the entry, a slower one only updates the name',async()=>{
  const {run,rows,skip,board}=site()
  const a=uuid()
  await run(a,'Rook',5000)
  skip(10000)
  let r=await run(a,'Rook Two',6000)
  assert.deepEqual(r.data.best,{day:5000,all:5000})
  assert.deepEqual(rows().map(x=>[x.name,x.time_cs]),[['Rook Two',5000],['Rook Two',5000]])
  skip(10000)
  r=await run(a,'Rook Two',4000,{input:'gamepad'})
  assert.deepEqual(rows().map(x=>[x.time_cs,x.input_type]),[[4000,'gamepad'],[4000,'gamepad']])
  // The next day starts a new daily board. The all-time best stays.
  skip(86400000)
  r=await run(a,'Rook Two',4500)
  assert.deepEqual(r.data,{name:'Rook Two',day:'2026-12-13',best:{day:4500,all:4000},rank:{day:1,all:1}})
  assert.deepEqual(rows().map(x=>[x.board,x.time_cs]),[['2026-12-12',4000],['2026-12-13',4500],['all',4000]])
  const {data}=await board()
  assert.deepEqual(data.boards.day.rows,[{name:'Rook Two',time:4500,date:'2026-12-13'}])
  assert.deepEqual(data.boards.all.rows,[{name:'Rook Two',time:4000,date:'2026-12-12'}])
  // Daily boards older than five weeks are cleared as players arrive.
  skip(40*86400000)
  await run(uuid(),'Wren',4800)
  assert.deepEqual(rows().map(x=>x.board),['2027-01-22','all','all'])
})

test('ranks count faster entries, the top is capped at fifty and ties keep their order',async()=>{
  const {run,board,skip}=site()
  for(let i=0;i<54;i++){
    const r=await run(uuid(),'Player '+i,5000+(i>>1)*10)
    assert.equal(r.status,200)
    // A tie goes after the time set first, as the list orders it.
    assert.equal(r.data.rank.day,i+1)
    skip(1000)
  }
  const mine=await run(uuid(),'Late',9000)
  assert.deepEqual(mine.data.rank,{day:55,all:55})
  const {data}=await board('&mine=9000,5055')
  assert.equal(data.boards.day.rows.length,50)
  assert.deepEqual(data.boards.day.rows.slice(0,3).map(r=>r.name),['Player 0','Player 1','Player 2'])
  assert.equal(data.boards.day.rank,55)
  assert.equal(data.boards.all.rank,13)
  assert.equal((await board('&mine=1,x')).status,400)
  assert.equal((await board('')).data.boards.day.rank,null)
})

test('the board shows each name once, at its best time, and ranks count names',async()=>{
  const {run,board,skip,sql}=site()
  const a=uuid(),b=uuid()
  // One name from two browsers: one row, the better time.
  let r=await run(a,'KESTREL',6073)
  skip(10000)
  r=await run(b,'KESTREL',6202)
  assert.equal(r.status,200)
  // The slower browser is told its name's time and place, in the same shape as ever.
  assert.deepEqual(r.data,{name:'KESTREL',day:'2026-12-12',best:{day:6073,all:6073},rank:{day:1,all:1}})
  assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM race_times WHERE board='all'").get().n,2)
  let {data}=await board()
  assert.deepEqual(data.boards.all.rows,[{name:'KESTREL',time:6073,date:'2026-12-12'}])
  assert.deepEqual(data.boards.day.rows,data.boards.all.rows)
  // Case, spaces, `_` and `-` do not make another name.
  skip(10000)
  r=await run(uuid(),'Kes Trel',5900)
  assert.deepEqual([r.data.best.all,r.data.rank.all],[5900,1])
  skip(10000)
  await run(uuid(),'kes_tr-el',6500)
  skip(10000)
  r=await run(uuid(),'Wren',6000)
  // Five rows, two names: Wren is second, not fourth.
  assert.deepEqual(r.data.rank,{day:2,all:2})
  ;({data}=await board('&mine=0,6000'))
  assert.deepEqual(data.boards.all.rows.map(r=>[r.name,r.time]),[['Kes Trel',5900],['Wren',6000]])
  assert.equal(data.boards.all.rank,2)
  // A browser behind its own name keeps the name's place.
  skip(10000)
  r=await run(a,'KESTREL',6050)
  assert.deepEqual([r.data.best.all,r.data.rank.all],[5900,1])
})

test('a hidden row leaves its name\'s other rows, and a tie goes to the time set first',async()=>{
  const {run,board,skip,sql}=site()
  const a=uuid(),b=uuid(),c=uuid()
  await run(a,'Rook',4000)
  skip(10000)
  await run(b,'rook',4500)
  skip(10000)
  await run(c,'Wren',4200)
  sql.prepare('UPDATE race_times SET hidden=1 WHERE player_id=?').run(await digest(a))
  let {data}=await board()
  assert.deepEqual(data.boards.all.rows.map(r=>[r.name,r.time]),[['Wren',4200],['rook',4500]])
  // The hidden browser is still told a place among the names that show.
  skip(10000)
  let r=await run(a,'Rook',4100)
  assert.deepEqual([r.data.best.all,r.data.rank.all],[4000,1])
  skip(10000)
  r=await run(b,'rook',4400)
  assert.deepEqual([r.data.best.all,r.data.rank.all],[4400,2])
  // Two browsers on the same time: the one that set it first, and its spelling.
  skip(10000)
  await run(uuid(),'Sky Heron',3900)
  skip(10000)
  r=await run(uuid(),'skyheron',3900)
  assert.deepEqual([r.data.best.all,r.data.rank.all],[3900,1])
  ;({data}=await board())
  assert.deepEqual(data.boards.all.rows.map(r=>[r.name,r.time]),[['Sky Heron',3900],['Wren',4200],['rook',4400]])
  // A different name on the same time goes after the one set first.
  skip(10000)
  r=await run(uuid(),'Late Heron',3900)
  assert.deepEqual(r.data.rank,{day:2,all:2})
  assert.deepEqual((await board()).data.boards.all.rows.map(r=>r.name),['Sky Heron','Late Heron','Wren','rook'])
})

test('the list is fifty names however many browsers share them, and a time beyond it counts names',async()=>{
  const {db,sql}=database()
  const add=(id,name,time)=>sql.prepare(`INSERT INTO race_times (route,board,player_id,name,time_cs,splits,input_type,run,set_at,changed_at)
    VALUES (?,'all',?,?,?,'[]','touch','r',?,?)`).run(version,id,name,time,noon/1000,noon/1000)
  // Sixty names, each from three browsers.
  for(let i=0;i<60;i++)for(let j=0;j<3;j++)add('p'+i+'-'+j,['Player '+i,'player'+i,'PLAYER_'+i][j],3000+i*10+j)
  const response=await race(new Request(origin+'/race/board?route='+version+'&mine=0,3555'),{PLAY:db},noon)
  const {boards:{all}}=await response.json()
  assert.equal(all.rows.length,50)
  assert.deepEqual(all.rows.slice(0,2).map(r=>[r.name,r.time]),[['Player 0',3000],['Player 1',3010]])
  assert.equal(new Set(all.rows.map(r=>plain(r.name))).size,50)
  // Players 0 to 55 have a time under 35.55 s, on 168 rows.
  assert.equal(all.rank,57)
})

test('each board says how many names it holds, as it lists them',async()=>{
  const {db,sql}=database()
  const add=(board,id,name,time,hidden=0)=>sql.prepare(`INSERT INTO race_times (route,board,player_id,name,time_cs,splits,input_type,run,hidden,set_at,changed_at)
    VALUES (?,?,?,?,?,'[]','touch','r',?,?,?)`).run(version,board,id,name,time,hidden,noon/1000,noon/1000)
  const read=async()=>(await (await race(new Request(origin+'/race/board?route='+version),{PLAY:db},noon)).json()).boards
  // An empty board holds none.
  let boards=await read()
  assert.deepEqual([boards.day.total,boards.all.total],[0,0])
  // Seventy names on the all-time board, each from two browsers in two spellings,
  // and a hidden browser under a name of its own.
  for(let i=0;i<70;i++){
    add('all','p'+i,'Player '+i,3000+i*10)
    add('all','q'+i,'player_'+i,3005+i*10)
  }
  add('all','h','Hidden',2000,1)
  // Today: three names, one shared by two browsers, one hidden on a second browser
  // and one only hidden.
  add('2026-12-12','p0','Player 0',3000)
  add('2026-12-12','q0','PLAYER-0',3100)
  add('2026-12-12','p1','Player 1',3200)
  add('2026-12-12','q1','Player 1',3000,1)
  add('2026-12-12','h','Hidden',2000,1)
  add('2026-12-12','p2','Wren',3300)
  // A board for another day and another course count on neither.
  add('2026-12-11','p3','Player 3',3000)
  sql.prepare(`INSERT INTO race_times (route,board,player_id,name,time_cs,splits,input_type,run,set_at,changed_at)
    VALUES ('old-course','all','p4','Player 4',3000,'[]','touch','r',0,0)`).run()
  boards=await read()
  assert.equal(boards.all.rows.length,50)
  assert.equal(boards.all.total,70)
  assert.deepEqual(boards.day.rows.map(r=>r.name),['Player 0','Player 1','Wren'])
  assert.equal(boards.day.total,3)
  // The count is the list's own: no name and nothing private in the rows.
  assert.deepEqual(Object.keys(boards.all.rows[0]),['name','time','date'])
  assert.deepEqual(Object.keys(boards.all).sort(),['rank','rows','total'])
})

test('the count is kept with the shared lists, and lists cached without one are read again',async()=>{
  const {db,sql}=database()
  const store=new Map()
  const cache={match:async r=>store.get(r.url)?.clone(),put:async(r,res)=>{store.set(r.url,res)}}
  const add=(id,name,time)=>sql.prepare(`INSERT INTO race_times (route,board,player_id,name,time_cs,splits,input_type,run,set_at,changed_at)
    VALUES (?,'all',?,?,?,'[]','touch','r',?,?)`).run(version,id,name,time,noon/1000,noon/1000)
  const read=async()=>(await (await race(new Request(origin+'/race/board?route='+version),{PLAY:db},noon,cache)).json()).boards.all
  add('a','Rook',4000)
  const key=origin+'/race/board?route='+version+'&day=2026-12-12'
  // Lists cached by a Worker from before the count.
  store.set(key,new Response(JSON.stringify({day:[],all:[]})))
  assert.deepEqual(await read(),{rows:[{name:'Rook',time:4000,date:'2026-12-12'}],rank:null,total:1})
  // Within the cache's few seconds a new row waits, count and rows alike.
  add('b','Wren',4200)
  assert.deepEqual([(await read()).rows.length,(await read()).total],[1,1])
  store.clear()
  assert.deepEqual([(await read()).rows.length,(await read()).total],[2,2])
})

test('the count reads as the top of the board, or every name when they all fit',()=>{
  assert.equal(counted(597,50),'Top 50')
  assert.equal(counted(12345,50),'Top 50')
  assert.equal(counted(12345,12),'Top 12')
  assert.equal(counted(1234,1234),'1,234 players')
  assert.equal(counted(50,50),'50 players')
  assert.equal(counted(3,3),'3 players')
  assert.equal(counted(1,1),'1 player')
  // An empty board, or a server that does not say: nothing.
  for(const none of [0,undefined,null,'597',NaN,-1,2.5])assert.equal(counted(none,0),'')
})

// A play session's totals as the game posts them to /play, with `challenges` race starts.
async function play(db,player,challenges,session=uuid()){
  const {activity}=await import('../worker/activity.js')
  const body=JSON.stringify({version:1,session,player,input:'touch',revision:1,live:1,active_ms:60000,frames:3600,
    swings:0,dives:0,jumps:0,climbs:0,resets:0,challenges,finishes:0,shares:0,metres:100,peak_cms:100,
    swing_ms:0,run_ms:60000,air_ms:0,climb_ms:0,swim_ms:0})
  const response=await activity(new Request(origin+'/play',{method:'POST',body,headers:{Origin:origin,
    'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body))}}),db,noon)
  assert.equal(response.status,204)
}

test('the board says how many browsers have played and how many have started a race, as last counted on the schedule',async()=>{
  const {db,sql}=database()
  const queries=[]
  const watched={prepare:q=>{queries.push(q);return db.prepare(q)}}
  const read=async()=>(await (await race(new Request(origin+'/race/board?route='+version),{PLAY:watched},noon)).json())
  // Nothing counted yet: the board leaves the numbers out.
  let body=await read()
  assert.equal('racers' in body,false)
  assert.equal('players' in body,false)
  // One browser racing in two sessions, one that roamed first and raced
  // later, one that only roamed, and one that started three races at once.
  const [a,b,c,d]=[uuid(),uuid(),uuid(),uuid()]
  await play(db,a,1)
  await play(db,a,2)
  await play(db,b,0)
  await play(db,b,1)
  await play(db,c,0)
  await play(db,c,0)
  await play(db,d,3)
  // A board read never counts: it looks up the stored number, one row.
  queries.length=0
  assert.equal('racers' in await read(),false)
  assert(queries.every(q=>!/play_sessions/.test(q)),'A board read counted the play sessions')
  assert.equal(queries.filter(q=>/race_stats/.test(q)).length,1)
  // Both counts in one statement, which reads the play sessions once.
  queries.length=0
  assert.deepEqual(await recount(watched,noon),{racers:3,players:4})
  const writes=queries.filter(q=>/play_sessions/.test(q))
  assert.equal(writes.length,1)
  assert.equal(sql.prepare('EXPLAIN QUERY PLAN '+writes[0]).all(1).filter(r=>/play_sessions/.test(r.detail)).length,1)
  assert.deepEqual(sql.prepare('SELECT * FROM race_stats ORDER BY key').all().map(r=>({...r})),
    [{key:'players',value:4,at:noon/1000},{key:'racers',value:3,at:noon/1000}])
  body=await read()
  assert.equal(body.racers,3)
  assert.equal(body.players,4)
  // Only the all-time count: each board keeps its own total.
  assert.deepEqual(Object.keys(body.boards.all).sort(),['rank','rows','total'])
  // A new racer shows at the next count, which replaces the stored one.
  // A browser that only roamed counts as a player, not a racer.
  await play(db,c,1)
  await play(db,uuid(),0)
  assert.equal((await read()).racers,3)
  assert.deepEqual(await recount(db,noon+600000),{racers:4,players:5})
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM race_stats').get().n,2)
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM race_stats WHERE at=?').get((noon+600000)/1000).n,2)
  body=await read()
  assert.deepEqual([body.racers,body.players],[4,5])
  // The count reads the hashed browser ID, as stored.
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM play_sessions WHERE player_id=?').get(await (await import('../worker/activity.js')).digest(a)).n,2)
})

test('the count rides with the shared lists, and the board stands without it',async()=>{
  const {db,sql}=database()
  const store=new Map
  const cache={match:async r=>store.get(r.url)?.clone(),put:async(r,res)=>{store.set(r.url,res)}}
  const read=async(env={PLAY:db})=>(await (await race(new Request(origin+'/race/board?route='+version),env,noon,cache)).json())
  await play(db,uuid(),1)
  await recount(db,noon)
  assert.deepEqual(await read().then(b=>[b.racers,b.players]),[1,1])
  // Within the cache's few seconds the counts stay with the lists.
  await play(db,uuid(),1)
  await recount(db,noon)
  assert.deepEqual(await read().then(b=>[b.racers,b.players]),[1,1])
  store.clear()
  assert.deepEqual(await read().then(b=>[b.racers,b.players]),[2,2])
  // Lists cached before the players were counted: the board answers without
  // them, and has them once the cache turns over.
  for(const [url,res] of store){
    const old=await res.clone().json()
    delete old.players
    store.set(url,new Response(JSON.stringify(old),{headers:res.headers}))
  }
  let body=await read()
  assert.equal(body.racers,2)
  assert.equal('players' in body,false)
  store.clear()
  assert.equal((await read()).players,2)
  // Only the racers stored, as before the first recount of this version:
  // the board leaves the players out.
  store.clear()
  sql.exec("DELETE FROM race_stats WHERE key='players'")
  body=await read()
  assert.equal(body.racers,2)
  assert.equal('players' in body,false)
  // A stored number that fails to read, or a database made before the
  // table: the board answers as before, without the number.
  store.clear()
  const failing={prepare:q=>/race_stats/.test(q)?{bind:()=>failing.prepare(q),first:async()=>{throw new Error('busy')}}:db.prepare(q)}
  body=await read({PLAY:failing})
  assert.equal('racers' in body,false)
  assert.equal('players' in body,false)
  assert.ok(Array.isArray(body.boards.all.rows))
  store.clear()
  sql.exec('DROP TABLE race_stats')
  body=await read()
  assert.equal('racers' in body,false)
  assert.equal('players' in body,false)
  assert.equal(body.boards.all.total,0)
  await assert.rejects(recount(db,noon))
})

test('the Worker recounts on its schedule, and does nothing without a database',async()=>{
  const {default:worker}=await import('../worker/index.js')
  const {db,sql}=database()
  await play(db,uuid(),2)
  const work=[]
  await worker.scheduled({cron:'*/10 * * * *'},{PLAY:db},{waitUntil:p=>work.push(p)})
  await Promise.all(work)
  assert.equal(sql.prepare("SELECT value FROM race_stats WHERE key='racers'").get().value,1)
  assert.equal(sql.prepare("SELECT value FROM race_stats WHERE key='players'").get().value,1)
  work.length=0
  await worker.scheduled({cron:'*/10 * * * *'},{},{waitUntil:p=>work.push(p)})
  assert.equal(await Promise.all(work).then(r=>r[0]),null)
})

test('the leaderboard\'s top line: every player, in either city, only when the server says',()=>{
  assert.equal(everyone(107344),'107,344 total players')
  assert.equal(everyone(1234567),'1,234,567 total players')
  assert.equal(everyone(2),'2 total players')
  assert.equal(everyone(1),'1 total player')
  for(const none of [undefined,null,0,-1,2.5,'17573',NaN])assert.equal(everyone(none),'')
  // A board's own line never counts the players: only its names.
  assert.equal(counted(5,5,17573),'5 players')
  assert.equal(counted(492,50,17573),'Top 50')
})

test('hidden entries and banned names or browsers never show',async()=>{
  const {run,board,sql,skip,call}=site()
  const a=uuid(),b=uuid(),c=uuid()
  await run(a,'Rook',6000)
  await run(b,'Mallory',5000)
  // The owner hides a name with one statement, and bans it for good.
  sql.exec("UPDATE race_times SET hidden=1 WHERE name='Mallory'")
  sql.exec("INSERT INTO race_bans (entry) VALUES ('mallory')")
  let {data}=await board()
  assert.deepEqual(data.boards.day.rows.map(r=>r.name),['Rook'])
  assert.deepEqual(data.boards.all.rows.map(r=>r.name),['Rook'])
  skip(10000)
  for(const name of ['Mallory','M_al-lo ry','MALLORY','M4llory','Ma11ory']){
    const r=await run(c,name,5500)
    assert.equal(r.status,422)
    assert.deepEqual(r.data,{error:'name',reason:'blocked'})
  }
  // A hidden browser stays hidden under a new name and on a new day.
  skip(86400000)
  const again=await run(b,'Innocent',4900)
  assert.equal(again.status,200)
  ;({data}=await board())
  assert.deepEqual(data.boards.day.rows,[])
  assert.deepEqual(data.boards.all.rows.map(r=>r.name),['Rook'])
  // Banning a browser hides whatever it sends next.
  sql.prepare('INSERT INTO race_bans (entry) VALUES (?)').run(await digest(c))
  skip(10000)
  assert.equal((await run(c,'Fresh',4800)).status,200)
  assert.deepEqual((await board()).data.boards.day.rows,[])
  // The rank a hidden player is told does not count other hidden rows.
  const rename=await call('/race/name',{v:1,id:a,name:'Mallory'})
  assert.equal(rename.status,422)
})

test('a reserved name is refused unless the database lists the player for it',async()=>{
  const {run,call,board,skip,sql,rows}=site()
  const listed=uuid(),other=uuid(),late=uuid()
  sql.prepare('INSERT INTO race_owners (player_id,name) VALUES (?,?)').run(await digest(listed),'admin')
  sql.prepare('INSERT INTO race_owners (player_id,name) VALUES (?,?)').run(await digest(late),'Sup_Port')
  const refused=r=>assert.deepEqual([r.status,r.data],[422,{error:'name',reason:'blocked'}])
  // Anyone else is refused, on a run and on a rename.
  refused(await run(other,'Admin',4000))
  assert.deepEqual(rows(),[])
  assert.equal((await run(other,'Rook',4000)).status,200)
  skip(10000)
  refused(await call('/race/name',{v:1,id:other,name:'Admin'}))
  refused(await call('/race/name',{v:1,id:other,name:'Support'}))
  // The listed player takes the name, in any spelling of it, and only that reserved name.
  let r=await run(listed,'Admin',3900)
  assert.deepEqual([r.status,r.data.name,r.data.rank.all],[200,'Admin',1])
  skip(10000)
  refused(await run(listed,'Official',3800))
  assert.deepEqual((await board()).data.boards.all.rows.map(r=>r.name),['Admin','Rook'])
  // A listed player is held to the words like everyone else.
  const turn=s=>s.replace(/[a-z]/gi,c=>{const a=c<'a'?65:97;return String.fromCharCode((c.charCodeAt(0)-a+13)%26+a)})
  sql.prepare('INSERT INTO race_owners (player_id,name) VALUES (?,?)').run(await digest(listed),turn('fuvg'))
  refused(await run(listed,turn('Fuvg'),3800))
  skip(10000)
  refused(await call('/race/name',{v:1,id:listed,name:turn('Ovt Fuvg')}))
  // A rename to a reserved name, for the player listed for it.
  await run(late,'Wren',4100)
  skip(10000)
  assert.deepEqual((await call('/race/name',{v:1,id:late,name:'support'})).data,{name:'support',rows:2})
  assert.deepEqual((await board()).data.boards.all.rows.map(r=>r.name),['Admin','Rook','support'])
  // Without the table no one is listed: refused, not an error.
  sql.exec('DROP TABLE race_owners')
  skip(10000)
  refused(await run(listed,'Admin',3700))
  refused(await call('/race/name',{v:1,id:late,name:'Sup-port'}))
  assert.equal((await run(listed,'Rook Two',3700)).status,200)
})

test('a refused word keeps the run: the same run goes on under another name',async()=>{
  const {call,rows,board}=site()
  const turn=s=>s.replace(/[a-z]/gi,c=>{const a=c<'a'?65:97;return String.fromCharCode((c.charCodeAt(0)-a+13)%26+a)})
  const id=uuid()
  const {data:{token}}=await call('/race/start',{v:1,route:version})
  const send=name=>call('/race/submit',{v:1,route:version,id,name,token,splits:splits(4000),input:'touch'})
  for(const name of turn('Ovt fuvg|Shpx_Lbh|n$$|kK_avttn_Kk|f.u.v.g').split('|')){
    const r=await send(name)
    assert.equal(r.status,422,turn(name))
    assert.deepEqual(r.data,{error:'name',reason:'blocked'})
  }
  assert.deepEqual(rows(),[])
  const r=await send('Dickens')
  assert.equal(r.status,200)
  assert.deepEqual((await board()).data.boards.all.rows.map(r=>r.name),['Dickens'])
  // Renaming is held to the same words.
  const rename=await call('/race/name',{v:1,id,name:turn('Ovt Qvpx')})
  assert.deepEqual([rename.status,rename.data],[422,{error:'name',reason:'blocked'}])
  assert.deepEqual(rows().map(r=>r.name),['Dickens','Dickens'])
})

test('a run must have the shape of a run, and its ticket must be this board\'s',async()=>{
  const {call,skip,rows}=site()
  const id=uuid()
  const start=async()=>(await call('/race/start',{v:1,route:version})).data.token
  const send=(token,time,change={},list=splits(time))=>
    call('/race/submit',{v:1,route:version,id,name:'Rook',token,splits:list,input:'keyboard',...change})
  let token=await start()
  assert.match(token,/^[\da-z]+\.[\da-f]{16}\.[\da-f]{32}$/)
  const good=splits(4000)
  for(const list of [good.slice(1),[...good,5000],good.map(String),good.toReversed(),
    good.map((t,i)=>i===6?good[5]:t),good.map((t,i)=>i===6?good[5]+1:t),good.map(t=>t+.5),null])
    assert.deepEqual((await send(token,4000,{},list)).data,{error:'run'},JSON.stringify(list))
  // Faster than the course allows, and slower than an hour.
  assert.deepEqual((await send(token,fastestRun-1)).data,{error:'run'})
  assert.deepEqual((await send(token,360001)).data,{error:'run'})
  assert.ok(fastest.every(Number.isSafeInteger)&&fastest.reduce((a,b)=>a+b)<fastestRun)
  for(const change of [{v:2},{route:'other'},{id:'x'},{input:'mind'},{extra:1}])
    assert.equal((await send(token,4000,change)).status,400,JSON.stringify(change))
  // A ticket that is not this board's: the game asks for a new one.
  for(const change of [{token:token.slice(0,-1)+(token.endsWith('0')?'1':'0')},
    {token:token.replace(/^[^.]+/,(noon+60000).toString(36))},{token:''},{token:null}])
    assert.deepEqual((await send(token,4000,change)).data,{error:'token'},JSON.stringify(change))
  for(const [name,reason] of [['ab','short'],['<script>','letters'],['www site','link']])
    assert.deepEqual((await send(token,4000,{name})).data,{error:'name',reason})
  assert.deepEqual(rows(),[])
  assert.equal((await send(token,4000)).status,200)
  // A page older than the Worker is told so, to reload.
  assert.deepEqual((await send(token,4000,{route:'old'})).data,{error:'version',route:version})
  // A ticket two hours old, or from another deployment or a restarted
  // server with a new key, is refused as a ticket, not as a run.
  token=await start()
  skip(7200001)
  assert.deepEqual((await send(token,3900)).data,{error:'token'})
  const other=site()
  const foreign=(await other.call('/race/start',{v:1,route:version})).data.token
  assert.deepEqual((await send(foreign,3900)).data,{error:'token'})
  assert.equal((await send(await start(),3900)).status,200)
  for(const headers of [{Origin:'https://example.org'},{'Content-Type':'text/plain'},{'Content-Length':'4096'}])
    assert.equal((await call('/race/start',{v:1,route:version},headers)).status,400)
  assert.equal((await call('/race/start',{v:1,route:'old'})).status,400)
  assert.equal((await call('/race/board?route=old')).status,400)
  assert.equal((await call('/race/nothing',{})).status,404)
  assert.equal((await call('/race/submit')).status,404)
})

// Runs as players fly them, on whatever course is current: each leg takes
// its share of the run by the course's own floor for it. Every one of these
// is a genuine run and goes on the board.
test('every genuine run goes on the board: novice, expert, sloppy, slow phone, long wait, first-timer',async()=>{
  const {call,skip,rows}=site()
  const shape=fastest.map(f=>f+1)
  const total=shape.reduce((a,b)=>a+b)
  const shaped=(time,change=(leg)=>leg)=>{
    let sum=0
    return shape.map((leg,i)=>sum+=Math.round(change(leg*time/total,i)))
  }
  const n=rings.length,floor=fastestRun
  const ticket=async()=>(await call('/race/start',{v:1,route:version})).data.token
  const send=(name,list)=>ticket().then(token=>
    call('/race/submit',{v:1,route:version,id:uuid(),name,token,splits:list,input:'touch'}))
  const cases={
    // Swing held the whole way, at the slow end of the novice window.
    novice:shaped(windows.novice[1]*100),
    // Releases, zips and corner swings: the fast end of the expert window,
    // then a fifth faster than the course's floor allows for a whole run.
    expert:shaped(windows.expert[0]*100),
    ace:shaped(Math.ceil(floor*1.2)),
    // Overshoots three rings and turns back for each, 25 s apiece.
    sloppy:shaped(windows.novice[0]*100,(leg,i)=>[0,n>>1,n-2].includes(i)?leg+2500:leg),
    // Several minutes, getting lost and finding the way.
    lost:shaped(Math.min(300000,floor*12)),
  }
  for(const [name,list] of Object.entries(cases)){
    const r=await send(name,list)
    assert.equal(r.status,200,name+' '+JSON.stringify(r.data)+' '+list.join(' '))
    skip(9000)
  }
  // A phone at 15 frames a second: the game's clock ran at a third of the
  // wall clock, so the run claims less time than passed. And a run sent the
  // moment the ticket comes back, after minutes on the summit and on the
  // results card: the server's clock says nothing about the run.
  const token=await ticket()
  skip(600000)
  const slow=await call('/race/submit',{v:1,route:version,id:uuid(),name:'Slow Phone',token,splits:shaped(windows.novice[1]*100),input:'touch'})
  assert.equal(slow.status,200)
  skip(9000)
  const quick=await send('Right Away',shaped(windows.expert[1]*100))
  assert.equal(quick.status,200)
  assert.equal(rows().length,2*(Object.keys(cases).length+2))
  // The course's floor for a whole run sits well under its expert window.
  assert.ok(windows.expert[0]*100>=floor*1.15,'The total floor is too close to an expert run')
  // And just under the floor is refused. Each leg rounds to a hundredth, so
  // stay under by more than the legs can round back up.
  assert.deepEqual((await send('Too Fast',shaped(floor-n))).data,{error:'run'})
})

test('one browser cannot post in a burst, with or without the rate limiter binding',async()=>{
  const {run,call,env,skip,rows}=site()
  const id=uuid()
  assert.equal((await run(id,'Rook',4000)).status,200)
  assert.equal((await run(id,'Rook',300)).status,400)
  const {data:{token}}=await call('/race/start',{v:1,route:version})
  skip(2000)
  // A second run arrives within seconds of the first.
  const early=await call('/race/submit',{v:1,route:version,id,name:'Rook',token,splits:splits(fastestRun),input:'keyboard'})
  assert.deepEqual(early.data,{error:'busy'})
  const calls=[]
  env.RACE_LIMIT={limit:async({key})=>{calls.push(key);return {success:calls.length<2}}}
  skip(60000)
  assert.equal((await run(id,'Rook',3900)).status,200)
  skip(60000)
  assert.deepEqual((await run(id,'Rook',3800)).data,{error:'busy'})
  assert.deepEqual(calls,[await digest(id),await digest(id)])
  assert.deepEqual(rows().map(r=>r.time_cs),[3900,3900])
})

test('a player can rename their entries, within the same rules',async()=>{
  const {run,call,rows,skip}=site()
  const id=uuid()
  await run(uuid(),'Wren',4100)
  await run(id,'Rook',4000)
  assert.deepEqual((await call('/race/name',{v:1,id,name:'New Name'})).data,{error:'busy'})
  assert.deepEqual((await call('/race/name',{v:1,id:uuid(),name:'No Times'})).data,{name:'No Times',rows:0})
  assert.deepEqual(rows().map(r=>r.name),['Rook','Wren','Rook','Wren'])
  skip(9000)
  assert.deepEqual((await call('/race/name',{v:1,id,name:' New  Name '})).data,{name:'New Name',rows:2})
  assert.deepEqual(rows().map(r=>r.name),['New Name','Wren','New Name','Wren'])
  assert.deepEqual((await call('/race/name',{v:1,id,name:'x'})).data,{error:'name',reason:'short'})
  assert.equal((await call('/race/name',{v:1,id:'nope',name:'Fine'})).status,400)
})

test('board reads share a short edge cache, and only a time beyond the list is counted',async()=>{
  const {db}=database()
  let queries=0
  const counted={prepare:q=>{queries++;return db.prepare(q)}}
  const store=new Map
  const cache={match:async r=>store.get(r.url)?.clone(),put:async(r,response)=>{
    assert.match(response.headers.get('Cache-Control'),/max-age=10/)
    store.set(r.url,response)
  }}
  const read=query=>race(new Request(origin+'/race/board?route='+version+query),{PLAY:counted},noon,cache)
  for(let i=0;i<55;i++)db.prepare(`INSERT INTO race_times (route,board,player_id,name,time_cs,splits,input_type,run,set_at,changed_at)
    VALUES (?,?,?,?,?,'[]','touch','r',?,?)`).bind(version,'all','p'+i,'Player '+i,3000+i*10,noon/1000,noon/1000).run()
  let response=await read('')
  assert.equal((await response.json()).boards.all.rows.length,50)
  const first=queries
  // The two lists and the stored count of players who have started a race.
  assert.equal(first,3)
  // Everyone else within the next seconds is served from the cache.
  response=await read('')
  assert.equal(queries,first)
  response=await read('&mine=0,3105')
  assert.equal(response.headers.get('Cache-Control'),'no-store')
  assert.equal((await response.json()).boards.all.rank,12)
  assert.equal(queries,first)
  response=await read('&mine=0,9000')
  assert.equal((await response.json()).boards.all.rank,56)
  assert.equal(queries,first+1)
})

test('play counts take every ring start, finish and share, and an older database still takes them',async()=>{
  const {counter}=await import('../src/game/stats.js')
  const {activity}=await import('../worker/activity.js')
  const packets=[],store=new Map
  let time=noon
  const stats=counter({read:k=>store.get(k),write:(k,v)=>v==null?store.delete(k):store.set(k,v),
    uuid,send:d=>packets.push(d),now:()=>Math.round(time)})
  const tick=(race,finished)=>{
    stats.step({y:1},'touch',{mode:'air',velocity:{length:()=>20}},race,finished,1/60)
    stats.painted()
    time+=1000/60
  }
  // Two starts through the ring, one finish, then free roam and a share.
  for(const [race,finished,n] of [[false,false,30],[true,false,60],[false,false,30],[true,false,60],[true,true,30],[false,false,30]])
    for(let i=0;i<n;i++)tick(race,finished)
  stats.share()
  const last=packets.at(-1)
  assert.deepEqual([last.challenges,last.finishes,last.shares],[2,1,1])
  for(const old of [false,true]){
    const {sql}=database()
    if(old)sql.exec('ALTER TABLE play_sessions DROP COLUMN shares')
    const db={prepare:q=>({bind:(...a)=>({run:async()=>sql.prepare(q).run(...a)})})}
    const body=JSON.stringify(old?Object.fromEntries(Object.entries(last).filter(([k])=>k!=='shares')):last)
    const response=await activity(new Request(origin+'/play',{method:'POST',body,headers:{Origin:origin,
      'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body))}}),db,noon)
    assert.equal(response.status,204)
    const row=sql.prepare('SELECT * FROM play_sessions').get()
    assert.deepEqual([row.challenges,row.finishes,row.shares],[2,1,old?undefined:1])
  }
})

test('the board keeps its key when the movement changes, and so do the floors',async()=>{
  const {readFileSync}=await import('node:fs')
  const course=await import('../src/game/routes/course.js')
  const motor=readFileSync(new URL('../src/game/motor.js',import.meta.url),'utf8')
  assert.equal(motor.match(/PHYSICS_VERSION\s*=\s*'([^']+)'/)?.[1],course.physics,
    'Copy PHYSICS_VERSION into course.js: each board row records the physics it was set on')
  // The key is a constant of its own, the one every board and stored best
  // has used since it was made. A physics change leaves it alone.
  assert.equal(version,'loop-15-p2.5')
  const source=readFileSync(new URL('../src/game/routes/course.js',import.meta.url),'utf8')
  const other=await import('data:text/javascript,'+encodeURIComponent(
    source.replace(/export const physics = '[^']*'/,"export const physics = '9.9'")))
  assert.equal(other.physics,'9.9')
  assert.equal(other.version,version)
  // The server's floors come from the course and topSpeed only.
  assert.deepEqual([other.fastest,other.fastestRun,other.topSpeed,other.pace],
    [course.fastest,course.fastestRun,course.topSpeed,course.pace])
  // They sit far above anything the movement can do in the air.
  const cap=Number(motor.match(/v\.clampLength\(0,(\d+)\)/)?.[1])
  assert.ok(cap>0&&cap<=.6*course.topSpeed,'the floors must stay far beyond the movement\'s top speed')
})

test('a run records the physics it was set on, and keeps the board without it',async()=>{
  const {run,rows,skip,sql,board}=site()
  const physics=id=>rows().filter(r=>r.player_id===id).map(r=>r.physics)
  const a=uuid(),b=uuid(),c=uuid()
  assert.equal((await run(a,'Rook',5000,{physics:'2.6'})).status,200)
  assert.deepEqual(physics(await digest(a)),['2.6','2.6'])
  // A page from before runs recorded their physics sends none.
  skip(10000)
  assert.equal((await run(b,'Wren',5100)).status,200)
  assert.deepEqual(physics(await digest(b)),[null,null])
  // Anything that is not a short version is stored as unknown, never refused.
  for(const bad of ['2.6; DROP TABLE race_times','abc','1.2.3.4.5','12345',' 2.6','',2.6,null,{},['2.6']]){
    skip(10000)
    const r=await run(c,'Heron',5200,{physics:bad})
    assert.equal(r.status,200,JSON.stringify(bad))
    assert.deepEqual(physics(await digest(c)),[null,null],JSON.stringify(bad))
  }
  // The physics follows the row's best time, as its splits do.
  skip(10000)
  await run(a,'Rook',5500,{physics:'2.7'})
  assert.deepEqual(physics(await digest(a)),['2.6','2.6'])
  skip(10000)
  await run(a,'Rook',4800,{physics:'2.7'})
  assert.deepEqual(physics(await digest(a)),['2.7','2.7'])
  assert.equal(rows().length,6)
  // Two keys more than a run has are still refused.
  skip(10000)
  assert.equal((await run(a,'Rook',4700,{physics:'2.7',extra:1})).status,400)
  // A database made before the column: the run still goes on the board.
  sql.exec('ALTER TABLE race_times DROP COLUMN physics')
  skip(10000)
  const r=await run(a,'Rook',4600,{physics:'2.7'})
  assert.equal(r.status,200)
  assert.deepEqual(r.data.best,{day:4600,all:4600})
  skip(10000)
  assert.equal((await run(uuid(),'Kestrel',4500)).status,200)
  assert.equal(rows().length,8)
  assert.ok(rows().every(r=>!('physics' in r)))
  const {data}=await board()
  assert.deepEqual(data.boards.all.rows.map(r=>[r.name,r.time]),
    [['Kestrel',4500],['Rook',4600],['Wren',5100],['Heron',5200]])
})

test('only a missing physics column falls back; any other failure answers busy',async()=>{
  const {run,rows,env}=site()
  const db=env.PLAY,tried=[]
  env.PLAY={prepare:q=>{
    if(!q.startsWith('INSERT INTO race_times'))return db.prepare(q)
    tried.push(q.includes('physics'))
    return {bind:()=>({run:async()=>{throw new Error('D1_ERROR: database is locked: SQLITE_BUSY')}})}
  }}
  assert.deepEqual(await run(uuid(),'Rook',5000,{physics:'2.6'}).then(r=>[r.status,r.data]),[503,{error:'busy'}])
  assert.deepEqual(tried,[true])
  assert.deepEqual(rows(),[])
})

test('boards and tickets made before a physics change still work after it',async()=>{
  // Rows set under the board's key before the physics was recorded, as the
  // live board holds them, are served as they are; a ticket asked for with
  // the same key is good for a run that records the new physics.
  const {call,sql,run,rows,board}=site()
  const key='loop-15-p2.5'
  sql.prepare(`INSERT INTO race_times (route,board,player_id,name,time_cs,splits,input_type,run,hidden,set_at,changed_at)
    VALUES (?,'all','old','Old Hand',6000,'[]','touch','r',0,?,?)`).run(key,noon/1000-86400,noon/1000-86400)
  const before=(await call('/race/board?route='+key)).data
  assert.deepEqual(before.boards.all.rows,[{name:'Old Hand',time:6000,date:'2026-12-11'}])
  const {data:{token}}=await call('/race/start',{v:1,route:key})
  assert.equal((await run(uuid(),'Rook',5000,{physics:'2.6',token})).status,200)
  assert.deepEqual((await board()).data.boards.all.rows.map(r=>[r.name,r.time]),[['Rook',5000],['Old Hand',6000]])
  assert.deepEqual(rows().filter(r=>r.board==='all').map(r=>[r.name,r.physics]),[['Rook','2.6'],['Old Hand',null]])
})

test('the game shows the all-time board',async()=>{
  // The server keeps both boards; the game shows only the all-time one.
  assert.deepEqual(shown,['all'])
  const {run,board,skip}=site()
  await run(uuid(),'Rook',4000)
  skip(86400000)
  await run(uuid(),'Wren',4500)
  const {data}=await board()
  assert.equal(data.boards.day.rows[0].name,'Wren')
  assert.equal(data.boards.all.rows[0].name,'Rook')
})

test('the leaderboard opens with the total over the city tabs, and the results card gives the rank alone',async()=>{
  const {readFileSync}=await import('node:fs')
  const panel=readFileSync(new URL('../src/game/routes/panel.js',import.meta.url),'utf8')
  const css=readFileSync(new URL('../src/game/routes/race.css',import.meta.url),'utf8')
  // The total sits under the board's header, before the city tabs, the
  // board's tabs and its own line, apart from all of them.
  const board=panel.slice(panel.indexOf('<section class="board"'))
  const at=what=>board.indexOf(what)
  assert(at('</header>')<at('<p class="everyone" hidden></p>'))
  assert(at('<p class="everyone" hidden></p>')<at('${places}'))
  assert(at('${places}')<at("${tabs('full')}"))
  assert(at("${tabs('full')}")<at('<span class="count" hidden></span>'))
  // One count for the game: the players, whichever city's board told it.
  assert.match(panel,/all\.textContent = everyone\(Number\.isSafeInteger\(data\?\.players\) \? data\.players : d\?\.players\)/)
  // Nothing beside the rank: no "Out of", in the markup, the code or the style.
  const results=panel.slice(panel.indexOf('<section class="results"'),panel.indexOf('<section class="board"'))
  assert.match(results,/<div class="standing" role="status"><span class="place"><\/span><span class="versus"><\/span><\/div>/)
  assert.doesNotMatch(panel,/outOf|'Out of '|class="of"|\.standing \.of/)
  assert.doesNotMatch(css,/\.race \.of\b/)
})
