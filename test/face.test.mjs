import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {createLens,bearing} from '../src/game/camera.js'

const tick=1/60,degrees=180/Math.PI
// A lens in an open sky, over a body that stands still or flies level.
function stage({speed=0,yaw=0,pitch=.3,captured=false}={}){
  const camera=new PerspectiveCamera(50,16/9,.1,4000)
  const position=new Vector3(0,270,0),velocity=new Vector3(0,0,-speed)
  const action={mode:speed?'air':'ground',age:0,velocity,hand:0,anchor:null,wall:null,support:null,grade:null,
    sample:null,impact:0,tension:0,dive:false,touchdown:Infinity,clearance:150,drop:0,releaseRise:0,
    catchAge:Infinity,catchSpeed:0,ascent:null,hoist:null}
  const motor={position,velocity,action,yaw:Math.PI,cast:(a,b)=>a.distanceTo(b)}
  const lens=createLens(camera,motor)
  lens.reset({yaw,pitch,zoom:6.1})
  const forward=new Vector3(),to=new Vector3()
  return {lens,camera,position,velocity,
    // One tick of the game: the hand's look, then the lens.
    step(mark,look={}){
      position.addScaledVector(velocity,tick)
      lens.look({locked:captured,...look})
      lens.update(tick,{},position,mark)
      camera.updateMatrixWorld(true)
    },
    // The angle between the middle of the picture and a point, in degrees.
    off(point){
      camera.getWorldDirection(forward)
      return forward.angleTo(to.copy(point).sub(camera.position))*degrees
    }}
}
const run=(s,mark,ticks,look)=>{for(let i=0;i<ticks;i++)s.step(mark,look)}

test('the bearing of a point puts it in the middle of the picture',()=>{
  const eye=new Vector3(3,40,-7)
  const level=bearing(eye,new Vector3(3,40,-17))
  assert(level.yaw===0&&level.pitch===0)
  // A turn to the left is a positive yaw, and a look down a positive pitch.
  assert.equal(bearing(eye,new Vector3(-7,40,-7)).yaw,Math.PI/2)
  assert.equal(bearing(eye,new Vector3(13,40,-7)).yaw,-Math.PI/2)
  assert.equal(bearing(eye,new Vector3(3,30,-17)).pitch,Math.PI/4)
  assert.equal(bearing(eye,new Vector3(3,50,-17)).pitch,-Math.PI/4)
  const camera=new PerspectiveCamera(50,16/9,.1,4000),seen=new Vector3()
  for(const point of [[80,-200,30],[-5,300,-400],[0,39,60],[-120,45,-1]]){
    const {yaw,pitch}=bearing(eye,seen.set(...point))
    camera.position.copy(eye)
    camera.rotation.set(-pitch,yaw,0,'YXZ')
    camera.updateMatrixWorld(true)
    seen.project(camera)
    assert(Math.hypot(seen.x,seen.y)<1e-6&&seen.z<1,point+' is not centred')
  }
})

test('facing the mark is an eased turn that ends with it centred',()=>{
  // Behind and to one side, above and below, near and far, at rest and in flight.
  for(const point of [[150,200,120],[-60,330,90],[20,262,25],[-300,60,-40]])
    for(const speed of [0,50])for(const captured of [false,true]){
      const s=stage({speed,captured}),mark=new Vector3(...point)
      run(s,mark,30)
      const before=s.off(mark),yaws=[s.lens.yaw]
      assert(before>25,'the check must start looking away')
      s.lens.face()
      run(s,mark,18)
      yaws.push(s.lens.yaw)
      const label=`${point} at ${speed} m/s${captured?', mouse captured':''}`
      assert(s.off(mark)<1,`${label}: ${s.off(mark).toFixed(2)} degrees off after the turn`)
      // It is over: the view is the player's again, and stays put.
      const {yaw,pitch}=s.lens
      run(s,mark,6)
      assert.equal(s.lens.yaw,yaw,label)
      assert.equal(s.lens.pitch,pitch,label)
    }
  // Slow away, fastest in the middle, slow to arrive, and never past it.
  const s=stage(),mark=new Vector3(150,200,120)
  run(s,mark,30)
  s.lens.face()
  const steps=[]
  for(let i=0;i<18;i++){
    const yaw=s.lens.yaw
    s.step(mark)
    steps.push(s.lens.yaw-yaw)
  }
  const sign=Math.sign(steps[9])
  assert(steps.every(d=>d*sign>0),'the turn does not come back')
  assert(Math.abs(steps[0])<.2*Math.abs(steps[9])&&Math.abs(steps[17])<.2*Math.abs(steps[9]))
})

test('the turn goes the shorter way round',()=>{
  for(const [from,side] of [[3,-1],[-3,1],[40,1],[.4,-1]]){
    // A mark a quarter turn to one side of where the view starts.
    const s=stage({yaw:from,pitch:0})
    const mark=new Vector3(-Math.sin(from+side*1.5),0,-Math.cos(from+side*1.5)).multiplyScalar(300).add(s.position)
    s.step(mark)
    s.lens.face()
    run(s,mark,18)
    assert(s.off(mark)<1)
    assert(Math.abs(s.lens.yaw-from-side*1.5)<.1,`from ${from}: the view ended at ${s.lens.yaw}`)
  }
})

test('a mark past the limit of the tilt takes the view to the limit',()=>{
  for(const [y,limit] of [[-400,1.275],[900,-1.02]]){
    const s=stage(),mark=new Vector3(4,y,-9)
    s.step(mark)
    s.lens.face()
    run(s,mark,18)
    assert.equal(s.lens.pitch,limit)
  }
})

test('a hand on the view takes it back from the turn at once',()=>{
  for(const look of [{dx:.01},{dy:-.01}]){
    const s=stage(),mark=new Vector3(150,200,120)
    run(s,mark,30)
    s.lens.face()
    run(s,mark,6)
    const {yaw,pitch}=s.lens
    s.step(mark,look)
    assert(Math.abs(s.lens.yaw-yaw-(look.dx??0))<1e-12,'only the hand turned the view')
    assert(Math.abs(s.lens.pitch-pitch-(look.dy??0))<1e-12,'only the hand tipped the view')
    // And the turn does not pick up again when the hand rests.
    run(s,mark,30)
    assert.equal(s.lens.yaw,yaw+(look.dx??0))
    assert(s.off(mark)>20)
  }
  // A zoom is not a look: the turn goes on.
  const s=stage(),mark=new Vector3(150,200,120)
  run(s,mark,30)
  s.lens.face()
  run(s,mark,18,{zoom:.05})
  assert(s.off(mark)<1)
})

test('a hands-free coast leaves the mark in view a while, then follows the flight again',()=>{
  // Flying away from a mark off to one side, with the view free to follow.
  const s=stage({speed:40}),mark=new Vector3(300,200,-150),seen=new Vector3()
  const across=()=>Math.abs(seen.copy(mark).project(s.camera).x)
  run(s,mark,30)
  s.lens.face()
  run(s,mark,18)
  run(s,mark,90)
  assert(across()<.3,'a second and a half on, the mark has gone '+across().toFixed(2)+' of the way to the edge')
  run(s,mark,240)
  assert(Math.abs(Math.sin(s.lens.yaw))<.05&&Math.cos(s.lens.yaw)>0,'the view came back to the way she flies')
  // Steering holds the view where it was turned to.
  const held=stage({speed:40})
  run(held,mark,30)
  held.lens.face()
  run(held,mark,18)
  const {yaw}=held.lens
  for(let i=0;i<300;i++){
    held.position.addScaledVector(held.velocity,tick)
    held.lens.look()
    held.lens.update(tick,{y:1},held.position,mark)
  }
  assert.equal(held.lens.yaw,yaw)
})

test('with no mark there is nothing to face, and the view does not move',()=>{
  for(const speed of [0,50]){
    const plain=stage({speed}),asked=stage({speed})
    run(plain,null,40)
    run(asked,null,10)
    asked.lens.face()
    run(asked,null,30)
    assert.deepEqual(asked.camera.position.toArray(),plain.camera.position.toArray())
    assert.deepEqual(asked.camera.rotation.toArray(),plain.camera.rotation.toArray())
    assert.equal(asked.lens.yaw,plain.lens.yaw)
    assert.equal(asked.lens.pitch,plain.lens.pitch)
    // A mark that turns up later is not turned to either.
    const mark=new Vector3(150,200,120)
    run(asked,mark,30)
    assert(asked.off(mark)>25)
  }
})
