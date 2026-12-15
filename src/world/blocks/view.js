import {Box3, DynamicDrawUsage, Frustum, Matrix4, Vector3} from 'three'
import {ensureBounds} from '../../render/bounds.js'
import {attachment} from '../attach.js'

// Batch groups contain a lot of cornices and piers with perfectly flat backs.
// Each can be rejected once the eye leaves its block on the opposite side.
// Cache this selection until the camera crosses a boundary, even during a pan.
function directions(geometry,indices) {
  const p=geometry.attributes.position.array
  const bits=new Uint8Array(indices.length/3)
  for(let i=0;i<indices.length;i+=3) {
    const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3
    const x=p[b]-p[a], y=p[b+1]-p[a+1], z=p[b+2]-p[a+2]
    const u=p[c]-p[a], v=p[c+1]-p[a+1], w=p[c+2]-p[a+2]
    if(!x && !u) bits[i/3]=y*w>z*v?1:2
    else if(!y && !v) bits[i/3]=z*u>x*w?4:8
    else if(!z && !w) bits[i/3]=x*v>y*u?16:32
  }
  return bits
}

function groups(g,breaks) {
  const parts=[]
  const point=new Vector3()
  const index=g.index.array, pos=g.attributes.position.array
  let start=0
  for(const end of [...breaks,index.length]) {
    if(end<=start)continue
    const box=new Box3()
    for(let i=start;i<end;i++) {
      box.expandByPoint(point.fromArray(pos,3*index[i]))
    }
    parts.push({box,start,end,mask:-1,version:-1,lastMask:-1,from:0,to:0,until:0})
    start=end
  }
  return parts
}

// Keep the complete index for the static shadow bake. Only the renderer's
// live copy changes, and only for large blocks with front-face culling.
// One view serves every district on a stage.
// The measuring is done where the mesh is built (in a worker, if that is
// where the district builds), the hooking up on the stage.
const views=new WeakMap()
const watching=attachment('street view',(ctx,...watched)=>{
  if(!views.has(ctx))views.set(ctx,stage(ctx))
  views.get(ctx)(...watched)
},survey)

function survey(mesh,levels,breaks) {
  const g=mesh.geometry
  ensureBounds(g)
  const src=g.index.array.slice()
  const faces=directions(g,src), parts=groups(g,breaks)
  g.index.setUsage(DynamicDrawUsage)
  return [mesh,levels,src,faces,parts]
}

export function streetView(ctx) {
  return (mesh,levels=[],breaks=[])=>watching(ctx,mesh,levels,breaks)
}

function stage(ctx) {
  const list=[]
  const clip=new Matrix4(), frustum=new Frustum()
  const temp={2:new Uint16Array(0),4:new Uint32Array(0)}
  ctx.tick((t,dt,camera)=>{
    frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    for(const show of list)show(camera.position)
  })
  return (mesh,levels,src,faces,parts)=>{
    const g=mesh.geometry
    const {index,boundingBox:box,boundingSphere:{center}}=g
    // A tower roof can be more than 140 m above its own centre. Keep fine
    // detail both around the entrances and when landing on an upper deck.
    const halfHeight=Math.max(0,(box.max.y-box.min.y)*.5-34)
    const stride=src.BYTES_PER_ELEMENT
    if(temp[stride].length<src.length)temp[stride]=new src.constructor(src.length)
    let limit=-1,version=0,used=0
    list.push(eye=>{
      mesh.visible=frustum.intersectsBox(box)
      if (!mesh.visible) return
      let count=index.count
      const dx=eye.x-center.x,dz=eye.z-center.z
      const dy=Math.max(0,Math.abs(eye.y-center.y)-halfHeight)
      const d=dx*dx+dy*dy+dz*dz
      for (const [range,end] of levels) if (d>range*range) count=end
      let dirty=count!==limit
      for(const part of parts) {
        if(part.start>=count) break
        const {min,max}=part.box
        const mask=parts.length>1 && !frustum.intersectsBox(part.box)?64:
          (eye.x<min.x?1:eye.x>max.x?2:0) | (eye.y<min.y?4:eye.y>max.y?8:0) |
          (eye.z<min.z?16:eye.z>max.z?32:0)
        if(part.mask!==mask) {
          part.mask=mask
          dirty=true
        }
      }
      if(!dirty) {
        mesh.visible=g.drawRange.count>0
        return
      }
      limit=count
      let next=0
      const out=index.array
      // A pan usually affects just one or two walls. Reuse the rest of the
      // previously submitted indices, even when they shift in the draw list.
      const saved=temp[stride]
      if(used) saved.set(out.subarray(0,used))
      for(const part of parts) {
        if(part.start>=count) break
        if(part.mask===64) continue
        const end=Math.min(count,part.end)
        const start=next
        if(part.version===version && part.lastMask===part.mask && part.until===end) {
          if(part.from!==next)out.set(saved.subarray(part.from,part.to),next)
          next+=part.to-part.from
        } else {
          for(let i=part.start;i<end;i+=3) {
            if(faces[i/3]&part.mask)continue
            out[next++]=src[i]
            out[next++]=src[i+1]
            out[next++]=src[i+2]
          }
        }
        part.from=start
        part.to=next
        part.lastMask=part.mask
        part.version=version+1
        part.until=end
      }
      used=next
      version++
      g.setDrawRange(0,next)
      mesh.visible=next>0
      if(!next)return
      index.clearUpdateRanges()
      index.addUpdateRange(0,next)
      index.needsUpdate=true
    })
  }
}
