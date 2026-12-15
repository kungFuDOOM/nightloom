import { Box3, Frustum, Matrix4, Vector3 } from 'three'
import { keep } from '../../render/keep.js'

// Keep the original triangle order, including the depth-sorted cable drawing.
// Positions are read once, before the shadow bake can release them.
function parts(geometry,wire) {
  const {position,spec}=geometry.attributes, indices=geometry.index.array
  const point=new Vector3(), chunks=[]
  const stride=(wire?24:96)*3
  for(let start=0; start<indices.length; start+=stride) {
    const end=Math.min(indices.length,start+stride), box=new Box3()
    let pad=0, moving=false
    for(let i=start;i<end;i++) {
      const k=indices[i]
      box.expandByPoint(point.fromBufferAttribute(position,k))
      if(!wire)continue
      const kind=spec.getZ(k), near=spec.getW(k)
      let radius=spec.getX(k)
      // The two distant traffic streams slide along an arc in the shader.
      if(kind===4)moving=true
      if(kind===2&&near>0)radius*=2.44*Math.max(near,1)
      if(kind>=2)radius*=4*Math.SQRT2
      pad=Math.max(pad,radius)
    }
    chunks.push({start,end,box:box.expandByScalar(pad+.04),moving,show:true})
  }
  return chunks
}

// For a fixed, unscaled indexed mesh with no other drawRange edits. Leave
// the complete buffer for the initial sun maps. Cull on camera ticks only.
export function watch(ctx,mesh) {
  const g=mesh.geometry, index=g.index
  // The index is written again as the camera turns: it keeps its array.
  keep(index)
  const wire=!!(g.attributes.spec&&g.attributes.other)
  const chunks=parts(g,wire), out=index.array, source=out.slice()
  const clip=new Matrix4(), frustum=new Frustum()
  mesh.updateWorldMatrix(true,false)
  if(!g.boundingSphere)g.computeBoundingSphere()
  ctx.tick((time,dt,camera)=>{
    if(!camera?.projectionMatrix||!camera.matrixWorldInverse)return
    const p=camera.projectionMatrix
    clip.multiplyMatrices(p,camera.matrixWorldInverse).multiply(mesh.matrixWorld)
    if(wire){
      // Screen-space coverage extends past each tip and edge. The physical
      // diffuser and lamp radii are included in the boxes above.
      const sx=1/(1+.007*Math.abs(p.elements[0]/p.elements[5]))
      for(let i=0;i<16;i+=4){
        clip.elements[i]*=sx
        clip.elements[i+1]/=1.007
      }
    }
    frustum.setFromProjectionMatrix(clip,camera.coordinateSystem,camera.reversedDepth)
    let changed=false
    for(const c of chunks){
      const show=c.moving||frustum.intersectsBox(c.box)
      if(c.show!==show){c.show=show;changed=true}
    }
    if(!changed)return
    let start=0,count=0
    for(const c of chunks){
      if(c.show)continue
      if(start<c.start){
        out.set(source.subarray(start,c.start),count)
        count+=c.start-start
      }
      start=c.end
    }
    if(start<source.length){
      out.set(source.subarray(start),count)
      count+=source.length-start
    }
    g.setDrawRange(0,count)
    index.clearUpdateRanges()
    if(count){
      index.addUpdateRange(0,count)
      index.needsUpdate=true
    }
  })
  return mesh
}
