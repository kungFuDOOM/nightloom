// One counter per active session. Measure actions after the motor has
// accepted them. No event log, positions or input history leave the game;
// each report carries the look played in (three short ids, look.js).
const lifetime=90*86400000
const visitorKey='swing-browser'
const categories=['swing_ms','run_ms','air_ms','climb_ms','swim_ms']
const validID=/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/

function kind(a){
  if(a.ascent||a.mode==='wall'||a.mode==='vault')return 'climb_ms'
  if(a.mode==='swing')return 'swing_ms'
  if(a.mode==='swim')return 'swim_ms'
  if(a.mode==='ground'||a.mode==='land')return 'run_ms'
  return 'air_ms'
}

export function counter({read,write,uuid,send,now=Date.now,look=()=>({})}){
  let report,visitor,last=0,lastInput=0,next=0,live=false,frame=false
  let mode,anchor,diving,attempt,completed,metres,jumpBuffer
  function identify(time){
    if(!visitor){
      try{visitor=JSON.parse(read(visitorKey))}catch{/* First play */}
    }
    if(typeof visitor?.id!=='string'||!validID.test(visitor.id)||!Number.isFinite(visitor.expires)||
       visitor.expires<=time||visitor.expires>time+lifetime){
      visitor={id:uuid(),expires:time+lifetime}
      write(visitorKey,JSON.stringify(visitor))
    }
    return visitor.id
  }
  function start(time,input){
    report={
      version:1,session:uuid(),player:identify(time),input,revision:0,live:1,
      active_ms:0,frames:0,swings:0,dives:0,jumps:0,climbs:0,resets:0,
      challenges:0,finishes:0,shares:0,metres:0,peak_cms:0,
      swing_ms:0,run_ms:0,air_ms:0,climb_ms:0,swim_ms:0
    }
    next=metres=0
    reset(false)
  }
  function reset(manual=true){
    if(manual&&report&&now()-last<1800000){
      report.resets++
      if(!live)publish(false)
    }
    jumpBuffer=0
    mode=anchor=null
    diving=attempt=completed=false
  }
  function publish(active){
    if(!report||!report.active_ms)return
    const data={...report,...look(),revision:++report.revision,live:+active,metres:Math.round(metres)}
    for(const key of categories)data[key]=Math.round(data[key])
    data.active_ms=Math.round(data.active_ms)
    send(data)
    live=active
  }
  function idle(){
    if(live)publish(false)
    frame=false
  }
  function step(input,device,a,challenge,finished,dt,clock=dt){
    const time=now()
    const intent=input.x||input.y||input.jumpDown||input.grip||input.dive
    const k=kind(a)
    if(intent)lastInput=time
    if(!intent&&(!(live||frame)||time-lastInput>12000||k==='run_ms'||k==='swim_ms'||k==='climb_ms')){
      if(live&&time-lastInput>12000)idle()
      return
    }
    if(!report||time-last>=1800000||Math.floor(time/86400000)!==Math.floor(last/86400000)){
      idle()
      start(time,device)
    }
    // A race starts when its clock does, any number of times a session.
    if(!challenge)attempt=completed=false
    if(challenge&&!attempt&&!finished){report.challenges++;attempt=true}
    if(attempt&&finished&&!completed){report.finishes++;completed=true}
    if(k==='swing_ms'&&a.anchor&&a.anchor!==anchor)report.swings++
    if(k==='climb_ms'&&mode!==k)report.climbs++
    // Match the motor's landing buffer. Hurdling a curb or casting
    // from the ground can also enter the jump pose without a jump press.
    jumpBuffer=input.jumpDown ? .14 : jumpBuffer-dt
    if(jumpBuffer>0&&a.mode==='jump'&&a.age===0&&!input.grip){
      report.jumps++
      jumpBuffer=0
    }
    if(a.dive&&!diving)report.dives++
    anchor=a.anchor
    diving=a.dive
    mode=k
    const speed=Math.min(160,a.velocity.length())
    report.peak_cms=Math.max(report.peak_cms,Math.round(speed*100))
    metres+=speed*dt
    report.active_ms+=clock*1000
    report[k]+=clock*1000
    last=time
    frame=true
  }
  // A render may contain several 60 Hz physics steps. Count one frame.
  function painted(){
    if(!frame)return
    frame=false
    report.frames++
    if(!live||last>=next){
      publish(true)
      next=last+30000
    }
  }
  // A shared result. The picture and the words stay on the device.
  function share(){
    if(!report||now()-last>=1800000)return
    report.shares++
    publish(live)
  }
  // The IDs the current session reports under, so a race attempt can be
  // joined to it, or null before the first movement.
  const ids=()=>report?{session:report.session,player:report.player}:null
  return {step,reset,painted,idle,share,ids}
}

export function playStats(look){
  if(!crypto.randomUUID)return null
  // Report only from the deployed site named at build time (PLAY_ORIGIN).
  const current=!!__PLAY_ORIGIN__&&location.origin===__PLAY_ORIGIN__
  function send(data){
    if(!current||navigator.webdriver)return
    // Cumulative snapshots heal lost requests. Do not block animation or
    // interfere with navigation even when the storage service is down.
    fetch('/play',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(data),keepalive:true,credentials:'omit',referrerPolicy:'origin'})
      .catch(()=>{})
  }
  const stats=counter({
    read(key){try{return localStorage.getItem(key)}catch{return null}},
    write(key,value){
      try{
        if(value==null)localStorage.removeItem(key)
        else localStorage.setItem(key,value)
      }catch{/* Storage unavailable. Keep the ID in this page only. */}
    },
    uuid:()=>crypto.randomUUID(),send,look
  })
  addEventListener('pagehide',stats.idle)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stats.idle()})
  return stats
}
