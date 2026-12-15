// One anonymous record per race attempt: from the clock's start to the
// finish, a restart or the moment the player stops. Only the checkpoints
// reached, their times, how the attempt ended and the look it was run in
// (three short ids: the person, the outfit and the rope color, look.js)
// leave the game, never a position, an input or a path through the city.
//
// The tracker only listens: it reads the race's news and clock and never
// changes the game.

// No input and no checkpoint for this long in a run, in seconds of play, and
// the attempt is given up.
export const idleTime=60

// How an attempt ends:
//   finish   the last checkpoint
//   restart  R, Restart in the pause menu, View on a gamepad, or Retry
//   strayed  the race called it off: too far from the next checkpoint too long
//   timeout  the race called it off: too long with no checkpoint
//   idle     no input and no checkpoint for idleTime
//   hidden   the page was hidden or closed
// After idle or hidden the attempt waits. If play goes on in the same run, it
// carries on under the same ID, and its next record replaces the first.
export function attempts({uuid,send,ids,context,elapsed,running,look=()=>({})}){
  let current=null,session=null,number=0

  // The IDs of the play session the attempt belongs to. A run starts by
  // moving, so the session is there; if not yet, ask again on the next step.
  function resolve(a){
    if(a.ids)return true
    const found=ids()
    if(!found)return false
    a.ids=found
    if(found.session!==session){session=found.session;number=0}
    a.number=++number
    return true
  }

  function begin(){
    current={id:uuid(),ids:null,number:0,revision:0,splits:[],missed:0,breaks:0,
      quiet:0,active:0,waiting:null,...context()}
    resolve(current)
  }

  function report(a,end,{beacon=false,clock=elapsed()}={}){
    // Without the session's IDs the record could not be joined: keep nothing.
    if(!resolve(a))return
    const last=a.splits.at(-1)||0
    send({version:1,attempt:a.id,session:a.ids.session,player:a.ids.player,revision:++a.revision,
      course:a.course,physics:a.physics,input:a.input,assist:+!!a.assist,tier:a.tier,
      number:a.number,veteran:+!!a.veteran,end,splits:a.splits.slice(),
      elapsed_cs:end==='finish'?last:Math.max(last,Math.round(clock*100)),
      breaks:a.breaks,missed:a.missed,...look()},beacon)
  }

  // Stop waiting: play went on, or the player chose how the attempt ends.
  function wake(a){
    if(!a.waiting)return
    a.waiting=null
    a.breaks++
    a.quiet=0
  }

  function pause(a,why,options){
    report(a,why,options)
    a.waiting=why
  }

  // News from the race, in order: start, pass, missed, finish, left.
  function heard(news){
    const a=current
    if(news.type==='start'){
      // A run that began without a word from the player's restart: report it
      // unless it already waits on its record.
      if(a&&!a.waiting)report(a,'restart')
      begin()
      return
    }
    if(!a)return
    if(news.type==='pass'){
      wake(a)
      a.splits.push(news.split)
      a.quiet=0
      a.active=news.split/100
    }else if(news.type==='missed'){
      a.missed++
    }else if(news.type==='finish'){
      wake(a)
      report(a,'finish')
      current=null
    }else if(news.type==='left'){
      // Called off while it waited: no one was playing, and the first record stands.
      if(!a.waiting)report(a,news.strayed?'strayed':'timeout',{clock:news.elapsed??elapsed()})
      current=null
    }
  }

  // Each step of play. `moving` is whether the player gave any input.
  function step(moving,dt){
    const a=current
    if(!a)return
    resolve(a)
    if(!running())return
    if(a.waiting){
      if(moving)wake(a)
      return
    }
    if(moving){
      a.quiet=0
      a.active=elapsed()
      return
    }
    a.quiet+=dt
    // Given up: the attempt ends where the input stopped.
    if(a.quiet>=idleTime)pause(a,'idle',{clock:a.active})
  }

  // The player is about to go back to the summit. Call before the reset.
  function restart(){
    const a=current
    if(!a)return
    if(running()){
      wake(a)
      report(a,'restart')
    }
    current=null
  }

  // The page is going away, or out of sight. The clock stops with it.
  function hide(){
    const a=current
    if(a&&!a.waiting&&running())pause(a,'hidden',{beacon:true})
  }

  return {heard,step,restart,hide,get current(){return current}}
}

// The game's tracker, sending to /play/attempt beside the play counts, under
// the same switch: only from the site named at build time (PLAY_ORIGIN).
// `context` describes a new attempt: course and physics versions, input type,
// camera assist, graphics tier, and whether this browser has finished before.
// `look` gives the look at the moment each record is sent.
export function raceAttempts(stats,race,context,look){
  if(!stats||!crypto.randomUUID)return null
  const current=!!__PLAY_ORIGIN__&&location.origin===__PLAY_ORIGIN__
  // The capture build sends too, for the race test to read.
  const on=__CAPTURE__||current&&!navigator.webdriver
  function send(data,beacon){
    if(!on)return
    const body=JSON.stringify(data)
    // A page on its way out: a beacon outlives it.
    try{
      if(beacon&&navigator.sendBeacon?.('/play/attempt',new Blob([body],{type:'application/json'})))return
    }catch{/* Fall back to fetch. */}
    fetch('/play/attempt',{method:'POST',headers:{'Content-Type':'application/json'},
      body,keepalive:true,credentials:'omit',referrerPolicy:'origin'}).catch(()=>{})
  }
  const tracker=attempts({uuid:()=>crypto.randomUUID(),send,ids:stats.ids,context,look,
    elapsed:()=>race.elapsed,running:()=>race.state==='run'})
  // Whatever happens here, the game and the race go on.
  const safe=f=>(...a)=>{try{f(...a)}catch{/* Keep playing. */}}
  const api={heard:safe(tracker.heard),step:safe(tracker.step),restart:safe(tracker.restart),hide:safe(tracker.hide)}
  addEventListener('pagehide',api.hide)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)api.hide()})
  return api
}
