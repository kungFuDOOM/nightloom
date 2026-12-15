// The game's side of the leaderboard. Everything here is optional: with no
// database behind the Worker the board reports itself absent and the race
// keeps to local best times. A finished run is sent from its results card,
// under the player's name; nothing about a player is sent before.
import { course } from './chosen.js'
import { check } from './names.js'

const racerKey = 'swing-racer'
const uuid = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/
const today = ()=>new Date().toISOString().slice(0,10)
// The boards the game shows, of the two the server keeps: 'day', today's,
// and 'all'. The first is the one shown on opening and on the summit; with
// two, the leaderboard and the results card switch between them with tabs,
// and the card gives the run's rank on each.
export const shown = ['all']
// The line above a board's rows: "Top 50" when the board holds more names
// than it shows, else how many it holds, "12 players", and nothing when the
// server does not say.
export const counted = (total,rows)=>!Number.isSafeInteger(total) || total < 1 ? '' :
  total > rows ? 'Top '+rows : total.toLocaleString('en-US')+(total === 1 ? ' player' : ' players')
// The line at the top of the leaderboard, over the city tabs: "17,573 total
// players", every browser that has played, in either city, when the server
// says (`players`, one count for the whole game).
export const everyone = players=>!Number.isSafeInteger(players) || players < 1 ? '' :
  players.toLocaleString('en-US')+(players === 1 ? ' total player' : ' total players')
// While the board is out of reach, look again this often; sooner while a
// run the player has asked to send is waiting for it.
const slow = 30000, soon = 10000

function read(key) {
  try { return JSON.parse(localStorage.getItem(key)) } catch { return null }
}
function write(key,value) {
  try { localStorage.setItem(key,JSON.stringify(value)) } catch { /* This page only. */ }
}

// A server that answers for another course altogether (not a newer key of
// this one) keeps no board for this one.
const family = route=>String(route).replace(/-\d.*$/,'')
// This browser's best time on the boards, in hundredths, or null. Only read.
export function ownBest() {
  const m = read(mineKey)
  const times = [m?.all?.time,m?.day?.time].filter(t=>Number.isSafeInteger(t) && t > 0)
  return times.length ? Math.min(...times) : null
}

// Nightloom has no leaderboard server: every call answers "no board" (204)
// without touching the network, so the race keeps to local best times.
const NO_BOARD = true
async function call(path,body) {
  if (NO_BOARD) return {status:204,data:null}
  const control = new AbortController()
  const timer = setTimeout(()=>control.abort(),15000)
  try {
    const response = await fetch(path,{
      ...(body ? {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)} : {}),
      credentials:'omit',referrerPolicy:'origin',signal:control.signal})
    const data = response.status === 204 ? null : await response.json().catch(()=>null)
    return {status:response.status,data}
  } catch {
    return {status:0,data:null}
  } finally {
    clearTimeout(timer)
  }
}

export function leaderboard() {
  const { version, physics } = course
  const mineKey = 'swing-race-'+version
  const other = route=>typeof route === 'string' && family(route) !== family(version)
  // undefined until the first answer, then 'on', 'none' (the site has no
  // board), 'down' (a board that cannot be reached right now) or 'stale'
  // (this page is older than the Worker).
  let status, racer, mine, probing, timer = 0, latest = null
  // The fastest finished run of this visit not yet on the board. `wanted`
  // holds the name once it has been sent: it is sent again by itself when
  // the board can be reached again.
  let held = null
  const listeners = new Set()
  const emit = event=>{ for (const f of listeners) f(event) }

  const saved = ()=>{
    if (racer === undefined) {
      const r = read(racerKey)
      racer = r && uuid.test(r.id) && !check(r.name).error ? {id:r.id,name:check(r.name).name} : null
    }
    return racer
  }
  // This browser's own best entries, so its row can be shown without asking who it is.
  const own = ()=>{
    if (mine === undefined) {
      const m = read(mineKey)
      mine = m && typeof m === 'object' ? m : {}
    }
    if (mine.day && mine.day.date !== today()) delete mine.day
    return mine
  }

  function become(next) {
    if (next !== status) {
      status = next
      emit({type:'status',status})
    }
    schedule()
    return status
  }
  function learn(code,data) {
    if (code === 200 && data?.boards) latest = data
    return become(code === 200 && data?.boards ? 'on' : code === 204 ? 'none' :
      data?.error === 'version' ? other(data.route) ? 'none' : 'stale' : 'down')
  }

  // Look again later while the board is out of reach, or a run waits to go.
  function schedule() {
    clearTimeout(timer)
    timer = 0
    const waiting = held?.wanted && status !== 'stale' && status !== 'none'
    if (status !== 'down' && !waiting) return
    timer = setTimeout(async ()=>{
      timer = 0
      if (await probe() && status === 'on' && held?.wanted) send(held.wanted,held.result,held.input)
    },waiting ? soon : slow)
  }

  // One small read tells the menu whether there is a board at all. Only a
  // site without one hides it: a board out of reach is still offered, and
  // asked again at the next natural moment.
  function probe() {
    probing ??= call('/race/board?route='+version).then(({status:code,data})=>{
      probing = null
      return learn(code,data) !== 'none'
    })
    return probing
  }
  // Ask again now unless the answer is already known to be good.
  const retry = ()=>status === 'on' || status === 'none' || status === 'stale' ? Promise.resolve(status !== 'none') : probe()

  async function load() {
    const o = own(), known = !!saved()
    // Only a player already on the board asks where their time stands.
    const ask = known && (o.day || o.all) ? '&mine='+(o.day?.time||0)+','+(o.all?.time||0) : ''
    const {status:code,data} = await call('/race/board?route='+version+ask)
    return learn(code,data) === 'on' ? data : null
  }

  // A finished run, kept for this visit in case it is not sent from its card.
  function keep(result) {
    if (!held || result.time < held.result.time) held = {result}
  }

  // A ticket for one run. Asked for at the finish, so nothing is sent before.
  async function ticket(result) {
    const {status:code,data} = await call('/race/start',{v:1,route:version})
    if (code === 200 && typeof data?.token === 'string') return result.ticket = data.token
    if (data?.error === 'version') learn(code,data)
    return null
  }

  // Send a finished run. Resolves to {name,rank,best}, or {error,reason}.
  // A board out of reach answers {error:'offline'} or {error:'busy'}: the
  // run and the name are kept and sent again by themselves.
  async function send(name,result,input) {
    if (result.sending) return result.sending
    result.sending = (async ()=>{
      const id = saved()?.id || crypto.randomUUID()
      // A first name is kept for the next run whatever the board answers.
      // One already on the board changes when the board takes the new one.
      if (!own().day && !own().all) {
        racer = {id,name}
        write(racerKey,racer)
      }
      let reply
      for (let tries = 0; tries < 2; tries++) {
        if (!result.ticket && !await ticket(result)) {
          reply = {status:0,data:{error:status === 'stale' ? 'version' : 'offline'}}
          break
        }
        reply = await call('/race/submit',{v:1,route:version,id,name,token:result.ticket,splits:result.splits,input,physics})
        // A ticket from before a server restart, or two hours old: a new one.
        if (reply.data?.error !== 'token') break
        result.ticket = null
      }
      const {status:code,data} = reply
      if (code === 200 && data?.name) {
        racer = {id,name:data.name}
        write(racerKey,racer)
        const at = today()
        mine = {...own(),day:{time:data.best.day,date:data.day,rank:data.rank.day},
          all:{time:data.best.all,rank:data.rank.all,date:data.best.all === result.time ? at : own().all?.date || at}}
        write(mineKey,mine)
        result.sent = true
        if (held && (held.result === result || held.result.time >= result.time)) held = null
        become('on')
        const out = {name:data.name,rank:data.rank,best:data.best}
        emit({type:'sent',result,reply:out})
        return out
      }
      if (data?.error === 'version') learn(400,data)
      const error = data?.error === 'sent' ? 'sent' : data?.error === 'name' ? 'name' : data?.error === 'run' ? 'run' :
        data?.error === 'version' ? 'version' : code === 429 ? 'busy' : 'offline'
      if (error === 'offline' || error === 'busy') {
        // Out of reach: keep the run and the name, and send them when the board is back.
        if (error === 'offline' && status !== 'stale') become('down')
        if (!held || held.result === result || result.time <= held.result.time) held = {result,wanted:name,input}
        schedule()
      } else {
        // Already on the board: the answer to an earlier try was lost.
        if (error === 'sent') result.sent = true
        if (held?.result === result) {
          if (error === 'sent') held = null
          else held.wanted = null
        }
      }
      return {error,reason:data?.reason}
    })()
    try { return await result.sending } finally { result.sending = null }
  }

  async function rename(name) {
    const r = saved()
    if (!r) return {error:'name'}
    const {status:code,data} = await call('/race/name',{v:1,id:r.id,name})
    if (code === 200 && data?.name) {
      racer = {id:r.id,name:data.name}
      write(racerKey,racer)
      // A run still waiting for the board goes under the new name.
      if (held?.wanted) held.wanted = data.name
      return {name:data.name}
    }
    return {error:data?.error || 'offline',reason:data?.reason}
  }

  // Another city's board, to read: asked for by the city's name, so this
  // page needs nothing of that city's course. The answer, or null.
  async function elsewhere(city) {
    const {status:code,data} = await call('/race/board?city='+encodeURIComponent(city))
    return code === 200 && data?.boards ? data : null
  }

  return {probe,retry,load,keep,submit:send,rename,elsewhere,
    on(f){ listeners.add(f); return ()=>listeners.delete(f) },
    // Offered unless the site has said it has no board.
    get available(){return !!status && status !== 'none'},
    get status(){return status},
    get name(){return saved()?.name || ''},
    get own(){return own()},
    // The fastest run of this visit not on the board, if it would better an entry.
    get held(){
      const o = own(), t = held?.result.time
      return held && !held.result.sent && !(t >= (o.day?.time ?? Infinity) && t >= (o.all?.time ?? Infinity)) ? held : null
    },
    // The last board read: the top of the first board shown, for the summit.
    get latest(){return latest}}
}
