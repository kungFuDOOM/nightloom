// Live quality control. One object describes what the renderer and the
// world may spend this frame. A governor moves it along a single ladder from
// frame times: resolution first, then whole features, and back up again when
// there is room. Nothing here touches the DOM or WebGL, so it runs in tests.

// Each level is a complete description. Render and world code read the flags
// and never look at the level number, so levels can be retuned in one place.
//   samples      multisample count of the scene buffer
//   softShadows  four-tap shadow filtering instead of one
//   shaftDivisor the light-shaft buffer is 1/n of the frame on each side
//   detail       multiplier on the distance at which small props are drawn
//   crowd        multiplier on how far away people and traffic are animated
//   floor        lowest render scale of this level, as a fraction of the way
//                from full resolution (0) to the pixel floor (1)
export const levels=[
  {name:'full',samples:4,softShadows:true,shaftDivisor:3,detail:1,crowd:1,floor:.4},
  {name:'trim',samples:2,softShadows:true,shaftDivisor:3,detail:.85,crowd:1,floor:.7},
  {name:'lean',samples:0,softShadows:false,shaftDivisor:5,detail:.7,crowd:.8,floor:1},
  {name:'bare',samples:0,softShadows:false,shaftDivisor:6,detail:.5,crowd:.6,floor:1.18}
]
export const modes=['auto','high','low']
// Main-thread effort: a device bound by its CPU rather than its GPU gains
// nothing from fewer pixels or plainer shading. It sheds work on the main
// thread instead, by drawing small detail and animating people and traffic
// over a shorter distance. Each step multiplies the level's detail and crowd.
export const efforts=[1,.8,.62]

// Pixels drawn per frame: the most a tier asks for, and the least that
// still keeps the linework, street signs and the rope legible.
export const budgets={high:{most:3110400,least:695000},low:{most:1100000,least:430000}}

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))

// pin and hold fix the level and the effort, for measurements. limit, when
// given, caps what any mode may spend: most, the pixels drawn per frame, and
// samples, the scene buffer's multisample count. Without it nothing is capped.
export function createQuality({tier='high',mode='auto',pin,hold,limit}={}){
  const listeners=new Set()
  // Auto keeps a phone-class device on the two cheapest levels: its shaders
  // and shadow maps were already built for them at load.
  const range=()=>pin>=0&&pin<levels.length?[pin,pin]:mode==='high'?[0,0]:mode==='low'?[3,3]:tier==='low'?[2,3]:[0,3]
  // High asks for everything, and a pinned level is a measurement.
  const held=hold>=0&&hold<efforts.length
  const lightest=()=>held?hold:pin>=0&&pin<levels.length||mode==='high'?0:efforts.length-1
  const capped=level=>limit?.samples>=0?{...levels[level],samples:Math.min(levels[level].samples,limit.samples)}:levels[level]
  const quality={
    tier,mode,level:range()[0],scale:1,effort:0,...capped(range()[0]),
    // Called with the quality object after a level or mode change, never for
    // a resolution change alone.
    on(fn){listeners.add(fn);return()=>listeners.delete(fn)},
    get range(){return range()},
    get budget(){
      const budget=budgets[mode==='auto'?tier:mode]
      return limit?.most<budget.most?{most:limit.most,least:Math.min(budget.least,limit.most)}:budget
    },
    setLevel(level){
      const [low,high]=range()
      level=clamp(level,low,high)
      if(level===quality.level&&quality.name===levels[level].name)return false
      apply(level,quality.effort)
      return true
    },
    // 0 is full effort. Returns true when it changed.
    setEffort(effort){
      effort=clamp(effort,held?hold:0,lightest())
      if(effort===quality.effort)return false
      apply(quality.level,effort)
      return true
    },
    setMode(next){
      if(!modes.includes(next))return false
      mode=quality.mode=next
      const moved=quality.setLevel(quality.level)
      if(!quality.setEffort(Math.min(quality.effort,lightest()))&&!moved)listeners.forEach(fn=>fn(quality))
      return true
    }
  }
  function apply(level,effort){
    const f=efforts[effort]
    Object.assign(quality,capped(level),{level,effort,detail:levels[level].detail*f,crowd:levels[level].crowd*f})
    for(const fn of listeners)fn(quality)
  }
  if(held)apply(quality.level,hold)
  return quality
}

// The size of the drawing buffer for a canvas of w by h CSS pixels: the
// nominal size at full scale and the lowest scale each level may reach.
export function resolution(quality,w,h,dpr=1){
  const {most,least}=quality.budget
  const nominal=Math.min(dpr,Math.sqrt(most/(w*h)))
  // A half-size buffer is still legible on a large display. On a small
  // window it erases the linework, street signs and even the rope.
  const lowest=Math.max(.54,Math.min(1,Math.sqrt(least/(w*h))/nominal))
  return {nominal,lowest}
}

// Feed one call per drawn frame. The return value is true when the render
// scale changed and the caller must resize its buffers.
export function createGovernor(quality,{goal=50,now=()=>performance.now()}={}){
  // peak is the best rate this device has shown lately. A display capped at
  // 30 Hz, or a frame bound by something quality cannot change, lowers it, so
  // the governor settles for what is achievable instead of shedding forever.
  let peak=60,lowest=.54
  let frames=0,duration=0,cpu=0,worst=0,settle=20
  let good=0,trial=null,futile=0,origin=null
  let hold=0,patience=8,ceiling=null,mainUntil=0

  // The ladder is one path: resolution falls to a level's floor before the
  // next level is shed, and features return once resolution has climbed back
  // to where they were dropped. A frame bound by the main thread leaves the
  // GPU ladder alone, which could not help it, and sheds main-thread effort.
  const floorOf=level=>Math.max(lowest*.8,1-(1-lowest)*levels[level].floor)
  function place(level,scale,effort=quality.effort){
    const moved=quality.setLevel(level)
    const lighter=quality.setEffort(effort)
    scale=clamp(scale,floorOf(quality.level),1)
    const resized=Math.abs(scale-quality.scale)>.004
    if(resized)quality.scale=scale
    if(moved||lighter||resized)settle=3
    return resized
  }
  function down(fps,bound){
    const {level,scale,effort}=quality,low=floorOf(level),[,last]=quality.range
    if(bound)return quality.setEffort(effort+1)?(settle=3,false):null
    if(scale>low+.004)
      return place(level,Math.max(low,scale*clamp(Math.sqrt(fps/(goal+4)),.8,.94)))
    if(level<last)return place(level+1,scale)
    return null
  }
  function up(){
    const {level,scale,effort}=quality,[first]=quality.range
    // Main-thread work comes back first: it was the last thing shed.
    if(effort>0)return place(level,scale,effort-1)
    if(level>first&&scale>=floorOf(level-1)-.004)return place(level-1,scale)
    if(scale<.996)return place(level,Math.min(1,scale+.075))
    return null
  }
  function reset(){
    frames=duration=cpu=worst=0
  }

  function frame(seconds,cpuMs=0){
    if(settle>0){settle--;return false}
    const dt=Math.min(.28,seconds)
    duration+=dt;frames++;cpu+=cpuMs
    worst=Math.max(worst,dt)
    if(frames<9||duration<1.05)return false
    // One long frame is a shader link or an upload, not the steady rate.
    if(worst>3*duration/frames){duration-=worst;frames--}
    const fps=frames/duration,busy=cpu/frames/1000*fps
    reset()
    if(fps>peak)peak=fps
    const shed=Math.min(goal,.88*peak),raise=Math.min(57,.96*peak)
    const time=now()/1000
    let resized=false

    if(trial){
      // Did the last step down buy anything? Two that did not mean the rate
      // is set elsewhere: take the steps back and accept the rate.
      futile=fps<trial.fps*1.04?futile+1:0
      if(!futile)origin=null
      trial=null
      if(futile>=2){
        peak=Math.max(fps,24)
        futile=0
        // Fewer pixels did not help: treat the main thread as the limit.
        if(origin.effort===quality.effort)mainUntil=time+30
        resized=place(origin.level,origin.scale,origin.effort)
        origin=null
        good=0
        return resized
      }
    }
    if(fps<shed){
      good=0
      if(ceiling&&time-ceiling.since<6){
        // The last step up did not hold. Wait longer before trying it again.
        hold=time+patience
        patience=Math.min(120,patience*2)
        ceiling=null
      }
      const before={level:quality.level,scale:quality.scale,effort:quality.effort}
      const moved=down(fps,busy>.5||time<mainUntil)
      if(moved===null&&origin){
        // The last step bought nothing and there is no other to try.
        peak=Math.max(fps,24)
        futile=0
        resized=place(origin.level,origin.scale,origin.effort)
        origin=null
      }else if(moved===null){
        // Nothing left to shed. Let the expected rate drift down to this one.
        peak=Math.max(24,peak-(peak-fps)*.3)
      }else{
        origin??=before
        trial={fps}
        resized=moved
      }
    }else if(fps>=raise&&(busy<.5||quality.effort>0)){
      if(++good>3&&time>=hold){
        good=0
        const moved=up()
        if(moved!==null){
          ceiling={since:time}
          resized=moved
        }
      }
      if(ceiling&&time-ceiling.since>patience){ceiling=null;patience=8}
    }else good=0
    return resized
  }

  return {
    frame,reset,
    // Call when the canvas or the mode changes: the lowest scale is new.
    fit(least){lowest=least;return place(quality.level,quality.scale)},
    get peak(){return peak}
  }
}
