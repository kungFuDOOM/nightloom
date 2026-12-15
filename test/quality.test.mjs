import assert from 'node:assert/strict'
import test from 'node:test'
import {createQuality,createGovernor,resolution,levels,efforts} from '../src/quality.js'

// A device model: milliseconds of main-thread work, of GPU work that does
// not depend on resolution, and of fill at full scale on the full level.
// Cheaper levels cut part of each. rate caps the display (30 in low power).
// share is the part of the main-thread work that shorter detail and crowd
// distances remove.
function device({cpu=3,fixed=3,fill=8,rate=60,noise=.02,tier='high',mode='auto',lowest=.6,share=0,busy=false}){
  const quality=createQuality({tier,mode})
  let clock=0,seed=7
  const governor=createGovernor(quality,{now:()=>clock*1000})
  governor.fit(lowest)
  const random=()=>(seed=(seed*16807)%2147483647)/2147483647
  const log=[]
  let resizes=0,changes=0
  quality.on(()=>changes++)
  function run(seconds,load=1){
    const end=clock+seconds
    while(clock<end){
      const relief=1-.12*quality.level
      const main=cpu*(1-share+share*efforts[quality.effort])*(busy?load:1)
      const work=main*(quality.level>1?.85:1)+load*(fixed*relief+fill*relief*quality.scale**2)
      const dt=Math.max(1000/rate,work)*(1+noise*(random()-.5))/1000
      clock+=dt
      if(governor.frame(dt,main))resizes++
      log.push({t:clock,fps:1/dt,level:quality.level,scale:quality.scale,effort:quality.effort})
    }
  }
  const tail=seconds=>log.filter(x=>x.t>clock-seconds)
  const mean=(list,key)=>list.reduce((sum,x)=>sum+x[key],0)/list.length
  return {quality,governor,run,tail,mean,get resizes(){return resizes},get changes(){return changes},
    settle(){resizes=changes=0}}
}

test('a fast device stays at full quality and never resizes',()=>{
  const d=device({cpu:2,fixed:2,fill:5})
  d.run(60)
  assert.equal(d.quality.level,0)
  assert.equal(d.quality.scale,1)
  assert.equal(d.resizes,0)
})

test('a fill-bound device trades resolution, then features, for frame rate',()=>{
  const d=device({cpu:3,fixed:4,fill:30})
  d.run(40)
  const fps=d.mean(d.tail(10),'fps')
  assert(fps>44,'settled at '+fps.toFixed(1)+' fps')
  assert(d.quality.scale<.8||d.quality.level>0)
  d.settle()
  d.run(120)
  assert(d.resizes<=10,'kept resizing: '+d.resizes)
  assert(d.changes<=6,'kept switching levels: '+d.changes)
})

test('a display capped at 30 Hz is given full quality back',()=>{
  const d=device({cpu:2,fixed:2,fill:6,rate:30})
  d.run(60)
  assert.equal(d.quality.level,0)
  assert.equal(d.quality.scale,1)
  assert(Math.abs(d.governor.peak-30)<2)
  d.settle()
  d.run(60)
  assert.equal(d.resizes,0)
})

test('a frame bound by the main thread keeps its resolution',()=>{
  const d=device({cpu:26,fixed:2,fill:3})
  d.run(60)
  assert(d.quality.scale>.95,'scale '+d.quality.scale)
  d.settle()
  d.run(60)
  assert(d.resizes<=2&&d.changes<=2)
})

test('a phone-class device starts lean and can go bare, not above lean',()=>{
  const d=device({tier:'low',cpu:5,fixed:6,fill:22,lowest:.625})
  assert.equal(d.quality.name,'lean')
  d.run(40)
  assert(d.quality.level>=2)
  assert(d.quality.scale<.9)
  const slow=d.mean(d.tail(10),'fps')
  // The best it can do is below the goal. It must settle there, close to
  // its best rate, instead of hunting.
  d.settle()
  d.run(120)
  assert(d.resizes<=10,'kept resizing: '+d.resizes)
  assert(d.mean(d.tail(20),'fps')>slow*.88)
})

test('quality comes back after a heavy stretch, with growing patience',()=>{
  const d=device({cpu:3,fixed:3,fill:9})
  d.run(10)
  assert.equal(d.quality.scale,1)
  d.run(20,2.6)
  assert(d.quality.scale<1||d.quality.level>0)
  d.run(90)
  assert.equal(d.quality.level,0)
  assert.equal(d.quality.scale,1)
})

test('a level that cannot hold is retried less and less often',()=>{
  // Holds 60 at the bottom of a level and misses the goal one step up.
  const d=device({cpu:3,fixed:3,fill:18.5,noise:.01})
  d.run(30)
  d.settle()
  d.run(300)
  assert(d.resizes<=16,'resized '+d.resizes+' times in five minutes')
})

test('fixed modes pin the level and the pixel budget',()=>{
  const high=createQuality({tier:'low',mode:'high'})
  assert.equal(high.name,'full')
  assert.equal(high.setLevel(3),false)
  assert.equal(high.level,0)
  const low=createQuality({tier:'high',mode:'low'})
  assert.equal(low.name,'bare')
  const phone=resolution(createQuality({tier:'low'}),390,844,3)
  assert(Math.abs(phone.nominal**2*390*844-1100000)<2)
  assert(Math.abs((phone.nominal*phone.lowest)**2*390*844-430000)<2)
  const desk=resolution(createQuality({tier:'high'}),1920,1080,1)
  assert.equal(desk.nominal,1)
  assert(Math.abs(desk.lowest**2*1920*1080-695000)<2)
  let seen=0
  low.on(q=>{seen++;assert.equal(q.mode,'auto')})
  low.setMode('auto')
  assert.equal(seen,1)
  assert.equal(low.level,3)
  assert.deepEqual(levels.map(l=>l.name),['full','trim','lean','bare'])
})

test('a device bound by its main thread sheds detail and keeps its shading',()=>{
  const d=device({cpu:24,fixed:2,fill:3,share:.6,busy:true})
  d.run(60)
  assert.equal(d.quality.level,0,'level '+d.quality.level)
  assert(d.quality.scale>.95,'scale '+d.quality.scale)
  assert(d.quality.effort>0,'effort')
  assert(d.quality.detail<1&&d.quality.crowd<1)
  // Once the load eases, the detail comes back.
  d.run(120,.5)
  assert.equal(d.quality.effort,0)
  assert.equal(d.quality.detail,1)
})

test('High keeps full detail, and Low may shed it',()=>{
  const high=createQuality({mode:'high'})
  assert.equal(high.setEffort(2),false)
  const low=createQuality({mode:'low'})
  assert.equal(low.setEffort(2),true)
  assert.equal(low.detail,levels[3].detail*efforts[2])
  low.setMode('high')
  assert.equal(low.effort,0)
  assert.equal(low.detail,levels[0].detail)
})

test('a held effort stays put for measurements',()=>{
  const q=createQuality({tier:'low',hold:2})
  assert.equal(q.effort,2)
  assert.equal(q.setEffort(0),false)
  assert.equal(q.detail,levels[q.level].detail*efforts[2])
})
