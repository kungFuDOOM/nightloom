import {Vector3} from 'three'
import {beat} from './game/play.js'
import {perf} from './perf.js'
import {web} from './game/fiber/webs.js'

// Only in the offline capture target. Replay the game's fixed input clock,
// so slow readback never alters footing, swing timing, traffic or sound.
export function study(ctx,game){
  const {motor,lens,state}=game
  const {renderer,camera}=ctx
  let grip=false,jump=false
  function draw(frame={}){
    const {reset,input={},steps=1,ticks,paint,night,warp}=frame
    if(frame.width&&frame.height)ctx.resize(frame.width,frame.height)
    if(paint!=null)state.paint=!!paint
    if(night!=null)state.night=!!night
    // An outfit or rope color by id, to compare them on the same frame.
    if(frame.outfit)game.actor.wear(frame.outfit)
    if(frame.web)game.web(web(frame.web))
    if(reset){
      grip=jump=false
      game.reset(frame)
    }
    // Move the body without restarting the scene, to test a race ring by ring.
    if(warp){
      motor.position.fromArray(warp)
      motor.velocity.fromArray(frame.velocity||[0,0,0])
    }
    const sound=[]
    const n=ticks?.length??steps
    for(let i=0;i<n;i++){
      const r=ticks?ticks[i]:input
      const move={x:0,y:0,...r,grip:!!r.grip,jump:!!r.jump,
        gripDown:r.grip&&!grip,gripUp:!r.grip&&grip,jumpDown:r.jump&&!jump}
      grip=move.grip
      jump=move.jump
      game.step(move,r)
      if(frame.sound)sound.push(game.listen())
    }
    // A blind frame steps the game without painting it.
    if(!frame.blind)game.render(n*beat,frame.hide??true)
    const {mode,move,anchor,age,hand,impact,tension,wall}=motor.action
    return {t:game.t,position:motor.position.toArray(),v:motor.velocity.toArray(),
      heading:motor.yaw,mode,move,anchor:anchor?.toArray(),age,hand,impact,tension,wall:wall?.toArray(),
      eye:game.actor.eyes.toArray(),camera:camera.position.toArray(),yaw:lens.yaw,pitch:lens.pitch,
      rise:lens.rise,arm:lens.arm,fov:camera.fov,frame:renderer.info.render.frame,
      calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
      textures:renderer.info.memory.textures,reversed:camera.reversedDepth,mark:game.listen().mark,
      race:game.race.state,sound}
  }
  // A map of what a vertical ray meets first, from one height towards
  // another, every `step` metres: the roofs from above, or from the street
  // the underside of a deck. Used to plan race routes.
  function heights(x0,z0,x1,z1,step,from=600,to=-30){
    const a=new Vector3(),b=new Vector3(),rows=[]
    for(let z=z0;z<=z1;z+=step){
      const row=[]
      for(let x=x0;x<=x1;x+=step){
        a.set(x,from,z);b.set(x,to,z)
        const d=motor.cast(a,b,.2,false)
        row.push(+(from+(to-from)*d/Math.abs(to-from)).toFixed(1))
      }
      rows.push(row)
    }
    return rows
  }
  return {draw,heights,ctx,game,perf}
}
