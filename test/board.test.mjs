import test from 'node:test'
import assert from 'node:assert/strict'
import {race} from '../worker/race.js'
import {fastest} from '../src/game/routes/course.js'
import {check,suggest} from '../src/game/routes/names.js'
import {leaderboard} from '../src/game/routes/board.js'
import {database} from './d1.mjs'

// The game's side of the board against the Worker's own handler, on a
// database in memory. `down` makes the paths it names unreachable.
function site(){
  const {db,sql}=database()
  const env={PLAY:db}
  const net={now:Date.UTC(2026,11,12,12),down:()=>false}
  globalThis.fetch=async(path,init={})=>{
    if(net.down(path))throw new TypeError('Failed to fetch')
    net.now+=1000
    // A browser adds these to a same-origin POST.
    const headers={...init.headers}
    if(init.body)Object.assign(headers,{Origin:'https://example.com','Content-Length':String(Buffer.byteLength(init.body))})
    return race(new Request('https://example.com'+path,{...init,headers}),env,net.now)
  }
  return {net,rows:()=>sql.prepare('SELECT board,name,time_cs FROM race_times ORDER BY board').all()}
}
// A finished run as the race hands it over: an even pace, slower than the floor.
const weight=fastest.map(f=>f+50),whole=weight.reduce((a,b)=>a+b)
const finished=time=>{let sum=0;return {time,splits:weight.map(w=>Math.round(time*(sum+=w)/whole))}}

test('board: a finished run goes on under a suggested name, which is kept for the next',async()=>{
  const {net,rows}=site()
  const board=leaderboard()
  await board.probe()
  assert.equal(board.name,'')
  const name=suggest()
  assert.deepEqual(check(name),{name})
  const run=finished(6000)
  const reply=await board.submit(name,run,'keyboard')
  assert.equal(reply.name,name)
  assert.equal(run.sent,true)
  assert.equal(board.name,name)
  assert.deepEqual(rows().map(r=>r.name),[name,name])
  // Changed moments later, the board asks for a few seconds' wait. Then it renames both entries.
  assert.equal((await board.rename('Rook One')).error,'busy')
  net.now+=8000
  assert.deepEqual(await board.rename('Rook One'),{name:'Rook One'})
  assert.equal(board.name,'Rook One')
  assert.deepEqual(rows().map(r=>r.name),['Rook One','Rook One'])
  // A filtered name is refused and the old one stays.
  net.now+=8000
  assert.deepEqual(await board.rename('www site'),{error:'name',reason:'link'})
  assert.equal(board.name,'Rook One')
  // The next run goes under the kept name.
  net.now+=60000
  assert.equal((await board.submit(board.name,finished(5000),'touch')).name,'Rook One')
  assert.deepEqual(rows().map(r=>[r.name,r.time_cs]),[['Rook One',5000],['Rook One',5000]])
})

test('board: a run the board could not take waits, and goes under a name changed meanwhile',async()=>{
  const {net,rows}=site()
  const board=leaderboard()
  await board.probe()
  net.down=path=>path==='/race/submit'
  const run=finished(6000)
  assert.deepEqual(await board.submit('Swift Heron',run,'keyboard'),{error:'offline',reason:undefined})
  assert.equal(board.status,'down')
  assert.equal(board.held.result,run)
  assert.equal(board.held.wanted,'Swift Heron')
  assert.equal(board.name,'Swift Heron')
  assert.deepEqual(rows(),[])
  // Renamed while it waits: there is nothing on the board to change yet, and the run takes the new name.
  assert.deepEqual(await board.rename('Rook Two'),{name:'Rook Two'})
  assert.equal(board.held.wanted,'Rook Two')
  // The board is back: sent as the board's own retry sends it.
  net.down=()=>false
  const {wanted,result,input}=board.held
  assert.equal((await board.submit(wanted,result,input)).name,'Rook Two')
  assert.equal(board.held,null)
  assert.deepEqual(rows().map(r=>r.name),['Rook Two','Rook Two'])
})
