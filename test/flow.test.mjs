import test from 'node:test'
import assert from 'node:assert/strict'
import {createFlow,ONES,TWOS,THREES,RISE,FALL} from '../src/player/flow.js'
import {cadence,poseHold} from '../src/player/cadence.js'

const tick=1/60
const vector=(x,y,z)=>({x,y,z})
// Play a list of [seconds, action or function of time] and note the rate each tick.
function run(flow,parts,whole=true){
  const log=[]
  let t=0
  for(const [seconds,make,free=whole] of parts){
    const steps=Math.round(seconds/tick)
    for(let i=0;i<steps;i++){
      const action=typeof make==='function'?make((i+1)*tick):make
      const {rate,value}=flow.step(tick,action,typeof free==='function'?free(action):free)
      t+=tick
      log.push({t,rate,value,mode:action.mode})
    }
  }
  return log
}
const stand={mode:'ground',velocity:vector(0,0,0)}
const jog=speed=>({mode:'ground',velocity:vector(0,0,speed)})
// Off the edge of a roof at a run, and gravity does the rest. The motor
// reports the open air under her, up to 150 m.
const fall=(run=17,g=23.5,height=0)=>t=>({mode:'air',velocity:vector(0,-g*t,run),
  clearance:Math.max(0,Math.min(150,height-g*t*t/2))})
const cruise=(speed,mode='air',more={})=>({mode,velocity:vector(0,0,speed),...more})
const firstAt=(log,rate)=>log.find(x=>x.rate===rate)?.t

test('a leap off any tall roof is on ones within two seconds',()=>{
  for(const [speed,height] of [[13,400],[17,400],[17,160],[9,120]]){
    const flow=createFlow()
    const log=run(flow,[[3,stand,false],[1.5,jog(speed),false],[2.5,fall(speed,23.5,height)]])
    const left=4.5,ones=firstAt(log,ONES)-left
    assert(ones>.6&&ones<=1.8,`On ones ${ones.toFixed(2)} s after a ${speed} m/s leap from ${height} m`)
    assert(log.filter(x=>x.t<=left).every(x=>x.rate===TWOS),'Standing and running stay on twos')
    assert(!log.some(x=>x.rate===THREES))
  }
  // The same leap as a jump: up first, then over the edge.
  const jump=t=>({mode:t<.3?'jump':'air',velocity:vector(0,12-23.5*t,22),clearance:150})
  const up=firstAt(run(createFlow(),[[2.5,jump]]),ONES)
  assert(up>.6&&up<=1.8,'On ones '+up.toFixed(2)+' s after a jump off a tower')
  // Speed does the same in a street, with no height to help. A hop off a kerb does nothing.
  const dive=firstAt(run(createFlow(),[[4,fall(17,50.5)]]),ONES)
  assert(dive<2,'A dive is on ones in '+dive.toFixed(2)+' s')
  const hop=run(createFlow(),[[.6,fall(6,23.5,4)],[2,jog(6),false]])
  assert(hop.every(x=>x.rate===TWOS))
  // A low roof is not a tower: the street arrives first.
  const low=run(createFlow(),[[1.3,fall(12,23.5,20)],[2,jog(8),false]])
  assert(low.every(x=>x.rate===TWOS))
})

test('walking, standing and slow swings stay on twos and never drop to threes',()=>{
  const flow=createFlow()
  const log=run(flow,[[20,stand,false],[20,jog(4),false],[20,jog(12),false],[8,cruise(11,'swing')]])
  assert(log.every(x=>x.rate===TWOS))
  assert(log.at(-1).value<.2)
})

test('the speed of an ordinary swing keeps a run on ones but does not start one',()=>{
  // Swing after swing at 38 m/s, the line held until it lets go by itself.
  const plain=run(createFlow(),chain(38,.6,12))
  assert(plain.every(x=>x.rate===TWOS),'Holding the line at a swing\'s pace is drawn on twos')
  assert(plain.at(-1).value>FALL&&plain.at(-1).value<RISE)
  // The same chain arrived at from real speed stays on ones for as long as it is kept up.
  const flow=createFlow()
  run(flow,[[2,cruise(70)]])
  assert.equal(flow.rate,ONES)
  assert(run(flow,chain(38,.6,15)).every(x=>x.rate===ONES))
  // Real speed starts one anywhere, and so does timing at a swing's pace.
  assert.equal(run(createFlow(),[[2.5,cruise(56)]]).at(-1).rate,ONES)
  assert.equal(run(createFlow(),chain(38,1,2)).at(-1).rate,ONES)
  // Slow swings are lifted to ones by timing, and only by that.
  const slow=createFlow()
  assert(run(slow,chain(24,.5,8)).every(x=>x.rate===TWOS))
  assert.equal(run(slow,chain(24,1,5)).at(-1).rate,ONES)
})

test('touching the city costs flow at once',()=>{
  const full=()=>{const flow=createFlow();run(flow,[[3,cruise(70)]]);return flow}
  const after=parts=>{const flow=full(),before=flow.value;run(flow,parts);return flow.value/before}
  const wall=after([[tick,cruise(50,'wall',{wall:{}}),false]])
  assert(wall>.4&&wall<.55,'A wall takes half: '+wall.toFixed(2))
  const landing=after([[tick,{mode:'land',velocity:vector(0,0,30),impact:8},false]])
  assert(landing>.6&&landing<.75,'A landing takes a third: '+landing.toFixed(2))
  // Hauled onto a perch and sprung off it is a move, and costs nothing at the touch.
  const perch=after([[.3,cruise(60,'air',{move:'point',anchor:1})],[tick,{mode:'land',velocity:vector(0,0,0),impact:20},false]])
  assert(perch>.95)
  // A scrappy run: an ordinary pace, a bump every few seconds. It never gets off twos.
  const scrappy=createFlow(),parts=[]
  for(let i=0;i<8;i++)parts.push(...chain(36,.5,2),[.4,cruise(20,'wall',{wall:{}}),false])
  assert(run(scrappy,parts).every(x=>x.rate===TWOS))
  // The same bumps knock a flowing run off ones, and real speed wins it back.
  const knocked=full()
  const log=run(knocked,[[.5,cruise(20,'wall',{wall:{}}),false],[1.5,cruise(36)],[3,cruise(70)]])
  assert.equal(log.find(x=>x.t>1.9).rate,TWOS)
  assert.equal(log.at(-1).rate,ONES)
})

test('the rate has two thresholds and does not flicker between them',()=>{
  const flow=createFlow()
  // Hover either side of the upper threshold: bursts of real speed, and long glides that let it fade.
  const parts=[[.6,cruise(70)]]
  for(let i=0;i<30;i++)parts.push([.2,cruise(70)],[3,cruise(36)])
  const log=run(flow,parts)
  let changes=0
  for(let i=1;i<log.length;i++)if(log[i].rate!==log[i-1].rate)changes++
  const span=log.filter(x=>x.t>3).map(x=>x.value)
  assert(Math.min(...span)<RISE&&Math.max(...span)>RISE,'The check has to cross the upper threshold')
  assert(Math.min(...span)>FALL,'and stay above the lower one')
  assert.equal(changes,1,'One step up and no way back while flow holds over the lower threshold')
  // Below the lower threshold it steps down, once.
  const down=[log.at(-1),...run(flow,[[8,stand,false]])]
  assert.equal(down.filter((x,i)=>i&&x.rate!==down[i-1].rate).length,1)
  assert.equal(down.at(-1).rate,TWOS)
  // However the value jumps about, a rate once taken is kept for a second.
  const wild=createFlow(),jumpy=[]
  for(let i=0;i<40;i++)jumpy.push([.35,cruise(90)],[.1,cruise(20,'wall',{wall:{}}),false],[.1,{mode:'land',velocity:vector(0,0,3)},false])
  const rates=run(wild,jumpy).map(x=>x.rate===THREES?null:x.rate).filter(Boolean)
  let since=Infinity,shortest=Infinity
  for(let i=1;i<rates.length;i++){
    since+=tick
    if(rates[i]!==rates[i-1]){shortest=Math.min(shortest,since);since=0}
  }
  assert(shortest>=1-1e-6,'A rate lasted only '+shortest.toFixed(2)+' s')
})

test('a step up lands on a catch or a release',()=>{
  // Fill it just short of the threshold, then cross it in mid swing.
  const lead=()=>{
    const flow=createFlow()
    while(flow.step(tick,cruise(70,'swing',{anchor:1}),true).value<RISE-.01);
    return flow
  }
  const held=lead()
  const waiting=run(held,[[.2,cruise(70,'swing',{anchor:1})]])
  assert(waiting.at(-1).value>RISE&&waiting.every(x=>x.rate===TWOS),'It waits for the moment')
  const released=run(held,[[tick,cruise(70,'air',{releaseQuality:.2})]])
  assert.equal(released[0].rate,ONES,'and takes the release')
  // With nothing to land on it goes up on its own soon after.
  const alone=run(lead(),[[1,cruise(70,'swing',{anchor:1})]])
  const at=firstAt(alone,ONES)
  assert(at>.25&&at<.5,'Alone it stepped up after '+at?.toFixed(2)+' s')
})

test('threes are for a wall or a hard fall, and for no more than the impact',()=>{
  const full=()=>{const flow=createFlow();run(flow,[[3,cruise(70)]]);return flow}
  const threes=log=>log.filter(x=>x.rate===THREES).length*tick
  // Flying flat into a wall: stopped dead, then dropping.
  const wall=run(full(),[[2,fall(0)]])
  assert.equal(wall[0].rate,THREES)
  assert(threes(wall)>.3&&threes(wall)<=.4+1e-9,'Held for '+threes(wall).toFixed(2)+' s')
  assert(wall.every((x,i)=>x.rate!==THREES||i<=24),'and only once')
  // A long fall onto a roof, rolled out.
  const landing={mode:'land',velocity:vector(0,0,9),impact:38}
  const rolled=run(full(),[[.5,landing],[1,jog(9),false]])
  assert.equal(rolled[0].rate,THREES)
  assert(threes(rolled)<=.4+1e-9)
  // Up and away again inside the moment, the drawing is back with her.
  const away=run(full(),[[.1,landing],[.5,cruise(20,'jump')]])
  assert(threes(away)<=.1+1e-9)
  const caught=run(full(),[[.15,fall(0)],[.5,cruise(20,'swing',{anchor:1})]])
  assert(threes(caught)<=.15+1e-9)
  // One failure on the heels of another is not a second stutter.
  const twice=run(full(),[[.5,fall(0)],[.6,cruise(60)],[1,fall(0)]])
  assert(threes(twice)<=.4+1e-9,'Two walls in two seconds held '+threes(twice).toFixed(2)+' s')
  // Hauled onto a perch at speed is a move, not a fall.
  const perch=createFlow()
  run(perch,[[3,cruise(70)],[.3,cruise(60,'air',{move:'point',anchor:1})]])
  assert.equal(threes(run(perch,[[.5,{mode:'land',velocity:vector(0,0,0),impact:45}]])),0)
  // The same fall without a roll to hold is never on threes: her feet are down.
  assert.equal(threes(run(full(),[[1.5,landing,false]])),0)
  // A firm landing, an easy one at speed, a line coming taut and a slowing glide are no failure.
  const soft=run(full(),[[.5,{mode:'land',velocity:vector(0,0,30),impact:30}],[.5,cruise(30,'swing',{anchor:1})],
    [3,t=>cruise(50*Math.exp(-t))],[.5,{mode:'land',velocity:vector(0,0,30),impact:12}]])
  assert.equal(threes(soft),0)
  // Nor is a bump at a swing's pace.
  const bump=createFlow()
  run(bump,[[3,cruise(30)]])
  assert.equal(threes(run(bump,[[1,fall(0)]])),0)
})

test('flow drains on foot, faster standing still, and good moves add to it',()=>{
  const full=()=>{const flow=createFlow();run(flow,[[3,cruise(70)]]);return flow}
  const running=run(full(),[[10,jog(15),false]])
  const standing=run(full(),[[10,stand,false]])
  const toTwos=log=>firstAt(log,TWOS)
  assert(toTwos(running)>.7&&toTwos(running)<1.4,'Running holds ones for '+toTwos(running).toFixed(1)+' s')
  assert(toTwos(standing)>.3&&toTwos(standing)<toTwos(running),'Standing for '+toTwos(standing).toFixed(1)+' s')
  // A release let go well on the way up, against one the line made for her.
  const release=quality=>{
    const flow=createFlow()
    run(flow,[[.5,cruise(22,'swing',{anchor:1})]])
    const before=flow.value
    flow.step(tick,cruise(22,'air',{releaseQuality:quality}),true)
    return flow.value-before
  }
  assert(release(1)>release(.8)&&release(.8)>release(.6))
  assert(release(1)>.18&&release(.6)<.07&&release(.4)<.01)
  // Without the motor's grade the flight path stands in for it.
  const path=vy=>{
    const flow=createFlow()
    run(flow,[[.5,cruise(22,'swing',{anchor:1})]])
    const before=flow.value
    flow.step(tick,{mode:'air',velocity:vector(0,vy,22)},true)
    return flow.value-before
  }
  assert(path(14)>path(0)+.1)
  // A corner on the line, and credit from outside.
  const corner=createFlow(),plain=createFlow()
  run(corner,[[1,cruise(24,'swing',{anchor:1,move:'corner'})]])
  run(plain,[[1,cruise(24,'swing',{anchor:1})]])
  assert(corner.value>plain.value+.18)
  const before=plain.value
  plain.reward(1)
  assert(plain.value>before+.1)
})

// Swing after swing at one speed, each let go with the same grade.
function chain(speed,quality,swings){
  const parts=[]
  for(let i=0;i<swings;i++)parts.push([1.1,cruise(speed,'swing',{anchor:i+1})],[.9,cruise(speed,'air',{releaseQuality:quality})])
  return parts
}

test('speed alone holds ones, and the peak has to be earned and kept',()=>{
  const flow=createFlow()
  const fast=run(flow,[[8,cruise(70)]])
  assert.equal(fast.at(-1).rate,ONES)
  assert.equal(flow.peak,0,'Falling fast is not the peak')
  // Holding the line the whole way: it lets go by itself, and never well.
  const held=run(flow,chain(38,.6,12))
  assert(held.every(x=>x.rate===ONES))
  assert.equal(flow.peak,0,'Nor is a held chain')
  // Letting go at the top of each upswing.
  run(flow,chain(38,1,9))
  assert(flow.peak>.9,'A chain of timed releases is: '+flow.peak.toFixed(2))
  // It goes when the releases stop coming, and at once on the ground.
  run(flow,[[9,cruise(38)]])
  assert(flow.peak<.05&&flow.rate===ONES)
  run(flow,chain(38,1,9))
  assert(flow.peak>.9)
  run(flow,[[1.5,jog(10),false]])
  assert(flow.peak<.05)
})

test('the pose hold draws at the rate the flow asks for',()=>{
  const bones=[{name:'spine',quaternion:{x:0,y:0,z:0,w:1,set(x,y,z,w){Object.assign(this,{x,y,z,w})}},
    position:{x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z})}}}]
  const hold=poseHold(bones)
  const before=cadence.twos
  cadence.twos=true
  // Count the drawings over a stretch: a new one whenever the held pose changes.
  const drawings=(seconds,action,start)=>{
    let shown,count=0
    for(let i=0;i<Math.round(seconds/tick);i++){
      const t=start+i*tick
      hold.restore()
      bones[0].position.x=t
      hold.apply(t,tick,false,action,null)
      if(bones[0].position.x!==shown)count++
      shown=bones[0].position.x
    }
    return count
  }
  const slow=cruise(8),quick=cruise(70)
  // The first moments of a new action go by on every frame.
  drawings(.5,slow,-.5)
  const twos=drawings(2,slow,0)
  assert(twos>=24&&twos<=26,twos+' drawings in two seconds on twos')
  drawings(2,quick,2)
  const ones=drawings(2,quick,4)
  assert(ones>=47&&ones<=49,ones+' drawings in two seconds on ones')
  assert.equal(hold.pace.rate,ONES)
  // Switched off, every frame is drawn, and the flow still runs for whatever else reads it.
  cadence.twos=false
  assert.equal(drawings(1,quick,6),60)
  assert(hold.pace.value>.7)
  cadence.twos=before
})

test('the drums come in with the peak, on the bar the score is playing',async()=>{
  const {createScene,durations,starts,lengths,drive}=await import('../src/sound/scene.js')
  // The drums sit after every other clip in the bank.
  assert.equal(Object.keys(durations).at(-1),'drive')
  assert(Math.abs(starts.drive+drive+.1-lengths.city)<1e-6)
  const cue=createScene()
  const heard=[]
  let t=100
  const play=(seconds,peak)=>{
    for(let i=0;i<Math.round(seconds/tick);i++){
      t+=tick
      let now=null
      cue({t,x:0,y:60,z:0,mode:'air',age:1,speed:40,peak},(id,name,at,rate,loop,l,r)=>{if(id==='drive')now={at,l,r,loop,rate}})
      heard.push({t,now})
    }
  }
  play(1,0)
  assert(heard.every(x=>!x.now),'Silent, and not even running, off the peak')
  play(3,1)
  const on=heard.at(-1).now
  assert(on&&on.loop&&on.rate===1&&on.l>.3,'Up within three seconds')
  // In step with the score: both read the same clock, and eight bars divide the song.
  assert(Math.abs(on.at-(t%drive))<1e-6)
  play(.2,0)
  assert(heard.at(-1).now.l>.25,'It does not cut off with the peak')
  play(6,0)
  assert(!heard.at(-1).now,'and is gone a few seconds later')
})
