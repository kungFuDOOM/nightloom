import { Mesh, Vector4 } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { movingLight } from './light.js'
import { glazing } from './glazing.js'
import { railY } from './route.js'

// Up to four trains can be close to a station. All the windows share one
// pass, and their transparent glints and contact shadows share a second.
// Each group of vertices uses a fixed slot with a translation, the door
// opening and forward speed. A negative value hides just that layer.
export function overlays(ctx,map,shapes,y=railY,prefix='El') {
  const states=shapes.map(()=>new Vector4(0,0,-1,-1))
  function layer(name,key,material) {
    const geometry=mergeGeometries(shapes.map(shape=>shape[key]))
    const surface=geometry.getAttribute('surface')
    let i=0
    for(const [slot,shape] of shapes.entries()) {
      const end=i+shape[key].getAttribute('position').count
      for(;i<end;i++)surface.setX(i,slot)
    }
    const item=new Mesh(geometry,material)
    item.name=name
    item.userData.dynamic=true
    item.visible=item.frustumCulled=false
    item.position.y=y
    ctx.scene.add(item)
    return item
  }
  const panes=layer(prefix+' • windows','glass',glazing(ctx,map,states))
  const lights=layer(prefix+' • track light','spill',movingLight(ctx,states))
  return {
    clear(){
      panes.visible=lights.visible=false
      for(const state of states)state.z=state.w=-1
    },
    glass(slot,x,z,opening) {
      const state=states[slot]
      state.x=x
      state.y=z
      state.z=opening
      panes.visible=true
    },
    spill(slot,x,z,speed) {
      const state=states[slot]
      state.x=x
      state.y=z
      state.w=speed
      lights.visible=true
    }
  }
}
