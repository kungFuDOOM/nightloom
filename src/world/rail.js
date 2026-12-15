import { Box3, DoubleSide, Frustum, InstancedMesh, Matrix4, Mesh } from 'three'
import { platforms } from './rail/station.js'
import { yard } from './rail/yard.js'
import { route, services, railY, trains } from './rail/route.js'
import { viaduct } from './rail/viaduct.js'
import { model } from './rail/train.js'
import { paint } from './rail/paint.js'
import { doorShader, cycleDoors } from './rail/doors.js'
import { overlays } from './rail/overlay.js'

export { trains }

export function rail(ctx) {
  let frame, traffic
  const times=t=>{
    if(frame!==t) {
      frame=t
      traffic=trains(t,ctx.borough)
    }
    return traffic
  }
  const {slots,left,right}=route(ctx.borough)
  viaduct(ctx,times)
  if (ctx.borough===true) {
    yard(ctx)
    platforms(ctx)
  }
  const map = paint(ctx.low)
  ctx.carriagePaint = map
  const options = { dynamic:true, shadow:false, side:DoubleSide, alphaTest:.48, depthWrite:true, opacity:1 }
  const stops=ctx.borough===true
  // The cars at the far ends of the avenue come out from under the
  // carriage sheds. Fold their unseen vertices behind the fascia.
  const distant = ctx.material({...options,bend:`wp.x=clamp(wp.x,${left}.,${right}.);`})
  const parts = []
  function attach(name, geometry, material, z) {
    const mesh = new Mesh(geometry,material)
    mesh.name = name
    mesh.visible = false
    mesh.userData.dynamic = true
    mesh.position.set(0,railY,z)
    ctx.scene.add(mesh)
    parts.push(mesh)
    return mesh
  }
  const clip=new Matrix4(), frustum=new Frustum(), bounds=new Box3()
  const transform=new Matrix4()
  const layers=[]
  const running = services.map(({z},line) => {
    const shape = model(line,stops)
    const far=new InstancedMesh(shape.far,distant,slots)
    far.name='El • distant service'
    far.frustumCulled=false
    far.visible=false
    far.userData.dynamic=true
    ctx.scene.add(far)
    // The following service can come into range while its predecessor
    // is still leaving a platform. Both use the same geometry and atlas.
    const local=Array.from({length:stops?2:1},()=>{
      const uniforms={doorTravel:{value:0},doorLamp:{value:0}}
      const steel=ctx.material({...options,map,...(stops?doorShader:{}),uniforms})
      const {geometry,cull}=shape.select()
      const slot=layers.push(shape)-1
      return {
        cull,slot,
        body:attach('El • carriage',geometry,steel,z),
        uniforms
      }
    })
    return {local,far,used:0}
  })
  const effects=overlays(ctx,map,layers)
  function pose(mesh,x) {
    mesh.visible = true
    mesh.position.x = x
  }
  ctx.tick((time,dt,camera) => {
    effects.clear()
    for (const part of parts) part.visible = false
    for(const train of running) train.far.count=train.used=0
    frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const p = camera.position
    for (const { x,z,w,vx,line,dwell } of times(time)) {
      if (x + w*.5 < left || x - w*.5 > right) continue
      const train = running[line]
      const dx = Math.max(0,Math.abs(x-p.x) - w*.5)
      const distance2 = dx*dx + (z-p.z)**2 + (p.y+3.7)**2
      if (distance2 < 128**2 && x - w*.5 > left && x + w*.5 < right) {
        const local=train.local[train.used++]
        if(local.cull(x,z,bounds,frustum,p)) {
          if(stops)cycleDoors(local.uniforms,dwell)
          pose(local.body,x)
          // The windows face outwards. Neither pane can face a camera
          // directly above the roof or between the two sides.
          if(Math.abs(p.z-z)>1.484)effects.glass(local.slot,x,z,local.uniforms.doorTravel.value)
        }
        if(distance2>=108**2)continue
        bounds.min.set(x-w*.5-(line?11:.55),railY,z-1.89)
        bounds.max.set(x+w*.5+(line?.55:11),railY+3.36,z+1.89)
        if(frustum.intersectsBox(bounds)) {
          effects.spill(local.slot,x,z,Math.abs(vx/services[line].vx))
        }
      } else {
        bounds.min.set(x-w*.5-.35,railY,z-1.63)
        bounds.max.set(x+w*.5+.35,railY+3.7,z+1.63)
        if(frustum.intersectsBox(bounds)) {
          const far=train.far
          far.setMatrixAt(far.count++,transform.makeTranslation(x,railY,z))
        }
      }
    }
    for(const {far} of running) {
      far.visible=far.count>0
      if(far.visible) far.instanceMatrix.needsUpdate=true
    }
  })
}
