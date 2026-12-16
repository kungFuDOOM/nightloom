import {makePlayer} from '../player/index.js'
import {onSigns} from '../player/signs.js'
import {createMotor} from './motor.js'
import {createLens} from './camera.js'
import {createFiber} from './fiber.js'
import {createRoutes} from './routes.js'
import {canyon} from '../render/canyon.js'

export const beat=1/60

// `first` is who plays from the start, {id,asset,look}, when it is not Rook.
export function play(ctx,asset,first){
  const {scene,u,camera}=ctx
  // Each person is built once, when first chosen, and kept for a change back.
  const cast=new Map()
  const build=(id,model,look)=>{
    if(!cast.has(id))cast.set(id,makePlayer(model,u,look))
    return cast.get(id)
  }
  let playing=first?.id||'rook'
  let actor=build(playing,first?.asset||asset,first?.look)
  scene.add(actor.root)
  const motor=createMotor(ctx)
  ctx.actor=actor
  ctx.action=motor.action
  const lens=createLens(camera,motor,ctx)
  const fiber=createFiber(ctx)
  const routes=createRoutes(ctx)
  const shade=canyon(ctx.towers??ctx.shapes,ctx.canyon)
  const standoff=onSigns(ctx)
  // Night is the default. Sky in the menu brings the sunset back (dusk).
  const state={paused:false,paint:true,night:true,summit:false}
  let frame=0,t=0,twilight=0,origin=0

  function animate(first=false){
    const p=motor.position
    const wind=.50+Math.sin(t*.97+.052*p.x)*.13+Math.cos(t*1.59+.037*p.z)*.09
    u.time.value=t
    u.wind.value=Math.min(1,wind+.28*lens.flight+.118*Math.sin(2.19*t))
    u.focus.value=lens.focus
    u.vision.value=lens.flight
    const key=shade(p,motor.velocity,first?0:beat)
    const phase=twilight*twilight*(3-2*twilight)
    u.dusk.value=phase
    u.night.value=phase+(1-phase)*key
    actor.root.rotation.y=motor.yaw
    actor.update(t,first?0:beat,motor.runSpeed,first,motor.action)
    if(!first&&Math.abs(p.y)<3.1&&actor.feet.contact)
      ctx.footfall?.(actor.feet,Math.min(1.,.3+motor.runSpeed*.113),t)
    fiber.step(t,first?0:beat,motor,actor,camera)
  }

  function reset({position,heading,view,start=0,scoreTime=start}={}){
    state.summit=false
    t=origin=start
    ctx.scoreOffset=scoreTime-start
    ctx.cut?.()
    frame=0
    twilight=+state.night
    routes.reset()
    motor.reset(position,heading,start)
    actor.root.position.copy(motor.position).add(standoff(motor.position,motor.action,0))
    lens.reset(view)
    fiber.reset()
    animate(true)
  }

  function step(input,look){
    if(state.paused)return
    t=origin+(++frame)*beat
    lens.look(look)
    if(look?.locked)input.locked=true
    motor.step(t,beat,input,lens.yaw,lens.pitch)
    // A thrown corner swing asks the view to come round with it.
    if(motor.action.swivel)lens.look({dx:motor.action.swivel,locked:look?.locked})
    // Climbing the face of an awning can carry the body well away
    // from the wall. The view and the rig must share that displacement.
    actor.root.position.copy(motor.position).add(standoff(motor.position,motor.action,beat))
    lens.update(beat,input,actor.root.position,routes.target,routes.onward)
    routes.step(t,beat,motor,input)
    twilight+=Math.min(beat,Math.max(-beat,+state.night-twilight))
    animate()
  }

  function listen(){
    const {x,y,z}=motor.position
    const {mode,age,hand,tension,impact}=motor.action
    return {t,scoreTime:t+ctx.scoreOffset,x,y,z,yaw:lens.yaw,wind:u.wind.value,foot:actor.feet.contact,
      paused:state.paused,speed:mode==='ground'||mode==='land'||mode==='swim'?motor.runSpeed:motor.velocity.length(),
      mode,age,hand,tension,impact,vy:motor.velocity.y,act:actor.feet.act,peak:actor.pace.peak,
      corners:(motor.action.cornerLeft?1:0)|(motor.action.cornerRight?2:0),
      water:motor.action.water,splash:motor.action.splash,
      immersion:motor.action.immersion,splashAge:motor.action.splashAge,stroke:actor.feet.stroke??0,
      crossing:ctx.crossing===true,borough:ctx.borough===true,placed:ctx.placedSounds!==false,
      mark:routes.mark}
  }

  function render(dt,hide=false){
    u.paint.value=+state.paint
    routes.draw(camera,{paused:state.paused,hide})
    ctx.render(t,dt,motor.position,actor)
    routes.painted(dt,ctx.canvas)
  }

  // Ember Bay has no perch of its own: a setback of the west tower, wide
  // of the mast, not the race plate at the tip.
  const bay={position:[107,406.5,294],yaw:1.15,pitch:.36,zoom:8}
  // The first view. The race still restarts from the summit.
  function opening(){
    const spot=ctx.perch||bay
    const yaw=spot.yaw??0
    reset({position:spot.position,heading:Math.PI+yaw,start:t,
      view:{yaw,pitch:spot.pitch??.4,zoom:spot.zoom??7.6}})
    state.summit=true
  }

  // The race starts from the summit: the clock starts on leaving the roof.
  function summit(){
    // Look out toward the river, down at the first sphere. Keep Rook
    // aligned with forward input.
    const yaw=ctx.summit?.yaw??0
    reset({position:ctx.summit?.position??[94,460,294],heading:Math.PI+yaw,start:t,
      view:{yaw,pitch:.85,zoom:6.10}})
    state.summit=true
  }

  // Someone else takes the same place, pose and outfit. Without a model,
  // Rook from the scene pack.
  function swap(id,model,look){
    const next=build(id,model||asset,look)
    if(next===actor)return next
    next.root.position.copy(actor.root.position)
    next.root.rotation.copy(actor.root.rotation)
    next.wear(actor.outfit)
    scene.remove(actor.root)
    scene.add(next.root)
    actor=ctx.actor=next
    playing=id
    // The offline capture build measures whoever plays.
    if(typeof __CAPTURE__!=='undefined'&&__CAPTURE__)globalThis.rook=next
    animate(true)
    return next
  }

  reset()
  return {lens,get actor(){return actor},get playing(){return playing},swap,motor,step,render,reset,summit,opening,state,listen,race:routes,web:fiber.dye,
    get t(){return t},get challengeOn(){return routes.active},get finished(){return routes.finished}}
}
