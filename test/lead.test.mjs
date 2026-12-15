import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {createLens} from '../src/game/camera.js'
import {heading,pace,share,overhead,wrap,hold,ease,most,quicken,still,soon,inside,detour,sweep,widest,berth,frame,band,up,down,behind} from '../src/game/lead.js'

const tick=1/60,degrees=180/Math.PI
const at=(x,y,z)=>({x,y,z})
// Equal as angles: -0 is 0.
const same=(a,b,note)=>assert(Math.abs(a-b)<1e-12,note??`${a} is not ${b}`)

test('the lead heads for the mark, the shorter way round',()=>{
  const from=at(10,50,-20),rest=at(0,0,0)
  // Forward at yaw 0 is toward -z, and a turn to the left is positive.
  same(heading(from,rest,at(10,50,-120)),0)
  same(heading(from,rest,at(-90,50,-20)),Math.PI/2)
  same(heading(from,rest,at(110,50,-20)),-Math.PI/2)
  // Height does not turn it.
  same(heading(from,rest,at(10,400,-120)),0)
  same(heading(from,rest,at(10,-30,-120)),0)
  assert(Math.abs(wrap(3.5-(-3))-(6.5-2*Math.PI))<1e-12)
})

test('coming up to a mark the lead opens toward the one after, and still flies through this one',()=>{
  const r=13,mark=at(0,50,-200),after=at(-300,50,-200)
  const fly=(z,speed)=>heading(at(0,50,z),at(0,0,-speed),mark,after,r)
  // Far off in time, it is the mark alone.
  same(fly(0,40),0)
  same(fly(-100,40),0)
  // The same place counts as near when it is flown fast: seconds, not metres.
  assert(fly(-100,100)>0,'100 m off at 100 m/s is a second away')
  same(fly(-170,10),0,'30 m off at 10 m/s is three seconds away')
  // Nearer, it opens to the left, toward the one after, more and more.
  let last=0
  for(let z=-130;z>=-184;z-=6){
    const yaw=fly(z,40)
    assert(yaw>=last,'the opening must not close again on the way in')
    // Held straight from here, the line still passes inside the sphere.
    const miss=Math.sin(yaw)*(200+z)
    assert(miss<=inside*r+1e-9,`at ${200+z} m the line passes ${miss.toFixed(1)} m from the centre`)
    last=yaw
  }
  assert(last>20/degrees,'at the shell the view should be well on its way round: '+(last*degrees).toFixed(1))
  // The opening is to the side the course turns, and none when it goes straight on.
  assert(heading(at(0,50,-180),at(0,0,-40),mark,at(300,50,-200),r)<0)
  assert(Math.abs(heading(at(0,50,-180),at(0,0,-40),mark,at(0,50,-500),r))<1e-12)
  // Flying away from the mark, or with none after it, there is no arrival to set up.
  same(heading(at(0,50,-180),at(0,0,40),mark,after,r),0)
  same(heading(at(0,50,-180),at(0,0,-40),mark,null,r),0)
  assert(soon>1&&soon<3)
})

test('the turn is paced: eased away, capped, eased in, and never past the mark',()=>{
  let yaw=0,rate=0,fastest=0,jolt=0
  const goal=2.6
  const rates=[]
  for(let i=0;i<600;i++){
    const next=pace(rate,goal-yaw,tick)
    jolt=Math.max(jolt,Math.abs(next-rate)/tick)
    rate=next
    yaw+=rate*tick
    fastest=Math.max(fastest,Math.abs(rate))
    rates.push(rate)
    assert(yaw<=goal+1e-9,'the turn went past the mark')
  }
  assert(Math.abs(fastest-most)<1e-9,'a long turn runs at the cap: '+fastest)
  assert(jolt<=quicken+1e-6,'the turn changes speed no faster than its limit: '+jolt)
  assert(rates[0]<.2,'it starts from rest')
  assert(Math.abs(goal-yaw)<=still+1e-9,'it arrives: '+(goal-yaw))
  // 150 degrees in about two and a half seconds: brisk, and no whip.
  const within=rates.findIndex((r,i)=>i>10&&Math.abs(r)<.2)
  assert(within*tick>1.5&&within*tick<3.2,'the turn took '+(within*tick).toFixed(2)+' s')
  // Close enough is left alone, so a steady view is truly still.
  assert.equal(pace(0,still*.5,tick),0)
  // With no share of the view, it comes to rest and stays there.
  let idle=1.2
  for(let i=0;i<30;i++)idle=pace(idle,1,tick,0)
  assert.equal(idle,0)
  // The other way round is the mirror image.
  assert.equal(pace(0,-1,tick),-pace(0,1,tick))
})

test('a hand keeps the view for a moment, then the lead eases back',()=>{
  assert.equal(share(0),0)
  assert.equal(share(hold),0)
  assert(share(hold+ease/2)>.4&&share(hold+ease/2)<.6)
  assert.equal(share(hold+ease),1)
  assert.equal(share(Infinity),1)
  // A short wait and a slow return: no pause long enough to feel like a
  // lag, and no tug when it ends.
  assert(hold>=.3&&hold<=.5&&ease>=1&&ease<=1.5)
  assert(share(hold+.3)<.2)
  // Straight over or under the mark the view is let go, in a wider place
  // the farther there is to fall or climb.
  assert.equal(overhead(0),0)
  assert.equal(overhead(20),1)
  assert.equal(overhead(20,-240),0)
  assert(overhead(68,-240)>.6,'the first sphere, from the summit, still leads')
  assert.equal(overhead(90,-240),1)
  assert.equal(overhead(30,60),overhead(30,-60))
})

test('with a block in the way the lead goes round it, by the nearer side',()=>{
  // Everything from 25 degrees to the right of the line round to 40 degrees
  // to the left of it is wall.
  const wall=offset=>offset>-25/degrees&&offset<40/degrees
  const open=offset=>!wall(offset)
  assert.equal(detour(()=>true),0,'a clear line is taken as it is')
  const round=detour(open)
  // Round the nearer end, just clear of it.
  assert(round<0,'the wall ends sooner on the right')
  const past=-round-25/degrees
  assert(past>=berth-1e-9&&past<berth+sweep/8+1e-9,`it clears the end by ${(past*degrees).toFixed(1)} degrees`)
  // Already going round the far end, it keeps to that side unless the
  // other is much the nearer...
  const even=offset=>offset<-30/degrees||offset>40/degrees
  assert(detour(even,1)>0&&detour(even,-1)<0)
  // ...as it is here.
  const lopsided=offset=>offset<-5/degrees||offset>70/degrees
  assert(detour(lopsided,1)<0,'the far end of a long wall is given up for a near one')
  // Walled in all round, or past a right angle either way: the straight line stands.
  assert.equal(detour(()=>false),0)
  assert.equal(detour(offset=>Math.abs(offset)>widest+.01),0)
  // A wall only on one side of the line.
  assert(detour(offset=>offset>3/degrees)>0)
})

test('the tilt holds the mark in its band, and is otherwise left alone',()=>{
  const half=Math.tan(35/degrees)
  const low=Math.atan(band[0]*half),high=Math.atan(band[1]*half)
  // Level with the eye: any tilt that shows it between the two lines stands.
  for(const aim of [low+.01,(low+high)/2,high-.01])assert.equal(frame(aim,0,half),aim)
  // Looking too far down, the mark would be over the top line: come up to it.
  assert.equal(frame(.9,0,half),high)
  // Looking too far up, it would sink under the bottom line: come down to it.
  assert.equal(frame(-.2,0,half),low)
  // A mark above or below the eye's level moves the band with it.
  assert.equal(frame(.3,-.5,half),-.5+high)
  assert.equal(frame(.3,.6,half),.6+low)
  // Never far up, never straight down.
  assert.equal(frame(.3,-1.4,half),up)
  assert.equal(frame(.3,1.5,half),down)
  assert(up>-.6&&down<1.2)
})

// A lens in an open sky over a body flying level toward -z.
function stage({speed=40,assist=true}={}){
  const camera=new PerspectiveCamera(50,9/19.5,.1,4000)
  const position=new Vector3(0,120,0),velocity=new Vector3(0,0,-speed)
  const action={mode:speed?'air':'ground',age:0,velocity,hand:0,anchor:null,wall:null,support:null,grade:null,
    sample:null,impact:0,tension:0,dive:false,touchdown:Infinity,clearance:120,drop:0,releaseRise:0,
    catchAge:Infinity,catchSpeed:0,ascent:null,hoist:null}
  const motor={position,velocity,action,yaw:Math.PI,cast:(a,b)=>a.distanceTo(b)}
  const lens=createLens(camera,motor)
  lens.reset({yaw:0,pitch:.3,zoom:6.1})
  lens.assist=assist
  const to=new Vector3()
  return {lens,motor,camera,position,velocity,action,
    // One tick of the game with the stick held forward: the look, then the lens.
    step(mark,look={},onward){
      position.addScaledVector(velocity,tick)
      lens.look(look)
      lens.update(tick,{x:0,y:1},position,mark,onward)
    },
    // How far round the mark is from the middle of the view, in degrees.
    off(mark){
      to.copy(mark).sub(position)
      return Math.abs(wrap(Math.atan2(-to.x,-to.z)-lens.yaw))*degrees
    }}
}
const run=(s,mark,ticks,look,onward)=>{for(let i=0;i<ticks;i++)s.step(mark,look,onward)}

test('with the assist on, the view comes round to the mark with the stick held',()=>{
  for(const speed of [0,40]){
    const s=stage({speed}),mark=new Vector3(-400,90,-150)
    assert(s.off(mark)>60)
    let yaw=s.lens.yaw,fastest=0
    for(let i=0;i<150;i++){
      s.step(mark)
      fastest=Math.max(fastest,Math.abs(wrap(s.lens.yaw-yaw))/tick)
      yaw=s.lens.yaw
    }
    assert(s.off(mark)<3,`at ${speed} m/s the mark is ${s.off(mark).toFixed(1)} degrees off after 2.5 s`)
    assert(fastest<=most+1e-6,'the view turned at '+fastest.toFixed(2)+' rad/s')
    assert.equal(s.lens.lead,1)
  }
})

test('with the assist off the stick held leaves the view where it is',()=>{
  const mark=new Vector3(-400,90,-150)
  const off=stage({assist:false})
  run(off,mark,150)
  assert.equal(off.lens.yaw,0)
  assert.equal(off.lens.lead,0)
  // In free roam too, and with the flight going off to one side.
  const roam=stage({assist:false})
  roam.velocity.set(-30,0,-30)
  run(roam,null,150)
  assert.equal(roam.lens.yaw,0)
})

test('with the assist on and no race, the view comes round behind the flight',()=>{
  // Flying where the view looks: nothing to do.
  const straight=stage()
  run(straight,null,150)
  assert.equal(straight.lens.yaw,0)
  assert.equal(straight.lens.lead,0)
  // Flying off to the left with the stick held: the view follows, smoothly.
  const s=stage()
  s.velocity.set(-30,0,-30)
  let yaw=s.lens.yaw,fastest=0
  for(let i=0;i<240;i++){
    s.step(null)
    fastest=Math.max(fastest,Math.abs(s.lens.yaw-yaw)/tick)
    yaw=s.lens.yaw
  }
  assert(Math.abs(s.lens.yaw-Math.PI/4)<.05,'the view ends behind the flight, at '+s.lens.yaw.toFixed(2))
  assert(fastest<1.5,'it turned at '+fastest.toFixed(2)+' rad/s')
  // A drag has the view for a moment first.
  const held=stage()
  held.velocity.set(-30,0,-30)
  run(held,null,30,{dx:-.01})
  const dragged=held.lens.yaw
  run(held,null,Math.round(hold/tick)-2)
  assert.equal(held.lens.yaw,dragged)
  run(held,null,240)
  assert(Math.abs(held.lens.yaw-Math.PI/4)<.05)
  // Flying back toward the view is not chased.
  assert.equal(behind(0),1)
  assert.equal(behind(1.5),1)
  assert.equal(behind(2.7),0)
  assert.equal(behind(-Math.PI),0)
  const back=stage()
  back.velocity.set(0,0,40)
  run(back,null,150)
  assert.equal(back.lens.yaw,0)
})

test('a drag takes the view at once, keeps it, and the lead eases back after',()=>{
  const s=stage(),mark=new Vector3(-400,90,-150)
  run(s,mark,60)
  const before=s.lens.yaw
  assert(before>.3,'the lead should be under way')
  // The thumb drags the other way for half a second.
  const drag={dx:-.02,dy:0}
  s.step(mark,drag)
  assert(Math.abs(s.lens.yaw-(before-.02))<1e-12,'the first tick of a drag is the drag alone')
  assert.equal(s.lens.lead,0)
  run(s,mark,29,drag)
  const held=s.lens.yaw
  assert(Math.abs(held-(before-.6))<1e-9)
  // Let go: the view stays put for the hold...
  run(s,mark,Math.round(hold/tick)-1)
  assert.equal(s.lens.yaw,held,'the view moved during the hold')
  // ...then eases back, gently at first, and is leading again soon after.
  const yaws=[]
  for(let i=0;i<Math.round((ease+2.2)/tick);i++){s.step(mark);yaws.push(s.lens.yaw)}
  assert(yaws[5]-held<.02,'the return starts gently: '+(yaws[5]-held))
  assert(s.off(mark)<3,'the mark is '+s.off(mark).toFixed(1)+' degrees off after the return')
})

test('a turn to face the mark hands the view back to the lead',()=>{
  const s=stage(),mark=new Vector3(-400,90,-150)
  run(s,mark,3,{dx:-.02})
  s.lens.face()
  run(s,mark,30)
  assert(s.lens.lead===1,'the lead waits out no hold after the player asks for the mark')
})

test('a block between the player and the mark turns the lead down the street',()=>{
  // A wall along the left of the flight, from here to 150 m on: the mark
  // is beyond it, forward and to the left.
  const s=stage(),mark=new Vector3(-160,120,-250)
  const blocked=(a,b)=>{
    // The segment crosses x = -8 before z = -150: it meets the wall.
    if(a.x>-8&&b.x<-8){
      const z=a.z+(b.z-a.z)*(a.x+8)/(a.x-b.x)
      if(z>-150)return a.distanceTo(b)*(a.x+8)/(a.x-b.x)
    }
    return a.distanceTo(b)
  }
  s.motor.cast=blocked
  run(s,mark,120)
  // Far short of the corner the view runs along the wall, not into it.
  assert(s.position.z>-150)
  assert(s.lens.yaw>-.05&&s.lens.yaw<.2,'the view should lead down the street: '+s.lens.yaw.toFixed(2))
  // Past the corner the line to the mark is clear, and the view comes round to it.
  run(s,mark,120)
  assert(s.position.z<-150)
  run(s,mark,60)
  assert(s.off(mark)<6,'the mark is '+s.off(mark).toFixed(1)+' degrees off after the corner')
})

test('leading, the view tilts to a sphere high above or far below, and no further',()=>{
  const seen=new Vector3()
  for(const [height,name] of [[230,'above'],[20,'below'],[120,'level']]){
    const s=stage(),mark=new Vector3(0,height,-420)
    let pitch=s.lens.pitch,fastest=0
    for(let i=0;i<180;i++){
      s.step(mark)
      fastest=Math.max(fastest,Math.abs(s.lens.pitch-pitch)/tick)
      pitch=s.lens.pitch
    }
    s.camera.updateMatrixWorld(true)
    s.camera.updateProjectionMatrix()
    const y=seen.copy(mark).project(s.camera).y
    assert(y>band[0]-.08&&y<band[1]+.08,`a sphere ${name} sits at ${y.toFixed(2)} of the half height`)
    assert(fastest<1.9,'the tilt moved at '+fastest.toFixed(2)+' rad/s')
    assert(s.lens.pitch>=up-1e-9&&s.lens.pitch<=down+1e-9)
  }
  // With the assist off the same flights leave the high sphere over the top.
  const s=stage({assist:false}),mark=new Vector3(0,230,-420)
  run(s,mark,60)
  s.camera.updateMatrixWorld(true)
  assert(s.lens.pitch>0,'without the lead the tilt keeps its own habit, looking down')
})

test('on a wall the view is the climb\'s, and straight over the mark it is let go',()=>{
  const s=stage(),mark=new Vector3(-400,90,-150)
  s.action.wall=new Vector3(1,0,0)
  run(s,mark,90)
  assert.equal(s.lens.yaw,0)
  s.action.wall=null
  const over=stage({speed:0})
  run(over,new Vector3(1,20,-1),90)
  assert.equal(over.lens.yaw,0)
})
