import { Box3, DynamicDrawUsage, Frustum, InstancedMesh, Matrix4 } from 'three'
import { signals, utility } from './viaduct/signals.js'
import { Batch } from '../batch.js'
import { patina } from './viaduct/patina.js'
import { lamps, markers } from './viaduct/lanterns.js'
import { track } from './viaduct/track.js'
import { horizon, obstacles, skyline, structure } from './viaduct/structure.js'
import { route } from './route.js'

// The first frame's shadow bake sees the whole avenue. Compact visible
// transforms only when a span enters or leaves the view or changes detail.
function instances(ctx,material,batch,sites,name,shadow,level) {
  const mesh=new InstancedMesh(batch.geometry(),material,sites.length)
  mesh.name=name
  mesh.castShadow=shadow
  mesh.frustumCulled=false
  const poses=sites.map(([x,side=1],i)=>{
    const pose=new Matrix4().makeRotationY(side<0 ? Math.PI : 0).setPosition(x,0,-42)
    mesh.setMatrixAt(i,pose)
    return pose
  })
  ctx.scene.add(mesh)
  const previous=new Uint8Array(sites.length).fill(1)
  return visible=>{
    let changed=false
    for(let i=0;i<poses.length;i++) {
      const active=visible[i]===level ? 1 : 0
      if(previous[i]!==active) {
        previous[i]=active
        changed=true
      }
    }
    if(!changed) return
    let n=0
    for(let i=0;i<poses.length;i++) if(previous[i]) mesh.setMatrixAt(n++,poses[i])
    mesh.count=n
    mesh.visible=n>0
    if(n) mesh.instanceMatrix.needsUpdate=true
  }
}

function bounds(x0,x1,y0,y1,z0,z1) {
  const box=new Box3()
  box.min.set(x0,y0,z0)
  box.max.set(x1,y1,z1)
  return box
}

// Keep the painted faces on the GPU, replacing just the short list of
// indices for the stretches where rust and lettering are still readable.
function platework(mesh,cuts) {
  const g=mesh.geometry, index=g.index
  const src=index.array.slice()
  index.setUsage(DynamicDrawUsage)
  const previous=new Uint8Array(cuts.length-1).fill(1)
  return (spans,markings,stations)=>{
    let changed=false
    for(let i=0;i<previous.length;i++) {
      const visible=i<spans.length ? spans[i]>=2 : i===spans.length ? markings : stations
      if(!!previous[i]!==visible) {
        previous[i]=visible
        changed=true
      }
    }
    if(!changed) return
    let n=0
    for(let i=0;i<previous.length;i++) if(previous[i]) {
      index.array.set(src.subarray(cuts[i],cuts[i+1]),n)
      n+=cuts[i+1]-cuts[i]
    }
    mesh.visible=n>0
    g.setDrawRange(0,n)
    if(n) {
      index.clearUpdateRanges()
      index.addUpdateRange(0,n)
      index.needsUpdate=true
    }
  }
}

// Every 82 m section uses the same steelwork. The painted surfaces vary
// independently along the line, including mileage, corrosion and tags.
export function viaduct(ctx,trains) {
  const close=new Batch(), distant=new Batch(), low=new Batch(), paint=new Batch(), far=new Batch()
  const layout=route(ctx.borough)
  const atlas=patina(), material=ctx.material({})
  structure(close,null,atlas,true)
  track(close,null,atlas,-44,38,true)
  utility(close,true)
  utility(distant,false)
  markers(close,true)
  markers(distant,false)
  skyline(low)
  const spans=[], boxes=[], cuts=[]
  for(let k=layout.first;k<=layout.last;k++) {
    const x=k*82, b=k===layout.first ? distant : null
    spans.push([x])
    boxes.push(bounds(x-45,x+39,-19.3,-4.5,-49,-35))
    cuts.push(paint.indexCount)
    paint.push(x,0,-42)
    structure(b,paint,atlas,false,k)
    track(b,paint,atlas,-44,38,false)
    paint.pop()
  }
  cuts.push(paint.indexCount)
  const detailed=instances(ctx,material,close,spans,'El • steel detail',false,3)
  const coarse=instances(ctx,material,distant,spans,'El • steel',true,2)
  const silhouette=instances(ctx,material,low,spans,'El • girders',false,1)
  const {sites,cages}=signals(ctx,paint,atlas,trains,far,layout)
  const signalDetail=instances(ctx,material,cages,sites,'El • signal cages',true,1)
  const masts=sites.map(([x,d])=>{
    const z=-42+d*5.08
    return bounds(x-2,x+2,-5.7,-2,z-1,z+1)
  })
  cuts.push(paint.indexCount)
  horizon(far,paint,atlas,layout)
  cuts.push(paint.indexCount)
  const finish=platework(paint.build(ctx,{name:'El • platework',map:atlas.map}),cuts)
  const lightLine=lamps(ctx,far,layout)
  const ends=far.build(ctx,{name:'El • distance',shadow:false})
  ends.geometry.index.setUsage(DynamicDrawUsage)
  ends.position.z=-42
  obstacles(ctx)

  const west=bounds(layout.left-10,layout.first*82-44,-19.4,1,-50,-34)
  const east=bounds(layout.last*82+38,layout.right+10,-19.4,1,-50,-34)
  const clip=new Matrix4(), frustum=new Frustum()
  const levels=new Uint8Array(spans.length), signal=new Uint8Array(sites.length)
  ctx.tick((_t,_dt,camera)=>{
    frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const p=camera.position
    for(let i=0;i<boxes.length;i++) {
      const box=boxes[i]
      const d=frustum.intersectsBox(box) ? box.distanceToPoint(p) : Infinity
      levels[i]=d<38 ? 3 : d<163 ? 2 : d<Infinity ? 1 : 0
    }
    detailed(levels)
    coarse(levels)
    silhouette(levels)
    const stations=frustum.intersectsBox(west) || frustum.intersectsBox(east)
    let markings=false, poles=false
    for(let i=0;i<masts.length;i++) {
      const visible=frustum.intersectsBox(masts[i])
      if(visible) poles=true
      signal[i]=visible && masts[i].distanceToPoint(p)<72 ? 1 : 0
      if(signal[i]) markings=true
    }
    lightLine(ends,stations||poles,frustum,p)
    signalDetail(signal)
    finish(levels,markings,stations)
  })
}
