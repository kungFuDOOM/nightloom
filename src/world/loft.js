import { Frustum, Matrix4, Sphere } from 'three'
import { coop } from './loft/coop.js'
import { perches, flotilla, reactions, nearby, across } from './loft/flight.js'
import { rig } from './loft/rig.js'
import { gulls } from './loft/gulls.js'
import { airways } from './loft/airways.js'

export function loft(ctx) {
  coop(ctx)
  const birds=rig(ctx), react=reactions()
  const river=ctx.crossing ? gulls(ctx) : null
  const flights=ctx.crossing ? airways(ctx) : null
  const view=new Frustum(),vp=new Matrix4(),bounds=new Sphere(),b={}
  bounds.radius=.66
  ctx.tick((t,dt,camera,player)=>{
    view.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),
      camera.coordinateSystem,camera.reversedDepth)
    const wind=ctx.u.wind.value
    birds.begin()
    for(let i=0;i<nearby+across;i++){
      if(i<nearby) {
        perches(b,t,i)
        react(b,t,i,player)
      } else flotilla(b,t,i-nearby,wind)
      bounds.center.set(b.x,b.y+.13,b.z)
      if(!view.intersectsSphere(bounds))continue
      birds.draw(b,camera.position.distanceToSquared(bounds.center))
    }
    birds.end()
    river?.(t,wind,camera,view)
    flights?.(t,view)
  })
}
