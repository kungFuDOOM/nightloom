import { Box3, DynamicDrawUsage, Frustum, InstancedMesh, Matrix4, Vector3 } from 'three'
import { Batch } from '../../batch.js'

export const WALK=-19.05
const quarter=Math.PI*.5
const top={kind:'stone',color:0xffffff}
const flat={tag:'sidewalk',grip:false}

// A walk has local +Z pointing in from the curb. UVs are lengths in metres.
// Extend the outer face down to the asphalt, and the back to lot paving.
export function walk(ctx,b,x,z,length,depth,side,color,lip=true,cuts=[]) {
  const yaw=side*quarter
  const u=Math.round(Math.cos(yaw)),v=Math.round(Math.sin(yaw))
  const style={kind:'stone',color}
  b.push(x,WALK,z,yaw)
  const cap=(l,h,a,c,d,e)=>b.quad([l,c,a],[h,c,a],[h,e,d],[l,e,d],style,
    [[l,a+c],[h,a+c],[h,d+e],[l,d+e]])
  const solid=(a,d,l,h,slope=false)=>{
    const s=(a+d)*.5,t=(l+h)*.5
    ctx.solid(x+u*s+v*t,WALK-(slope?.163:.1),z+u*t-v*s,d-a,.2,h-l,
      {...flat,yaw,slope:slope?.126/1.65:0})
  }
  const straight=(a,d)=>{
    cap(a,d,depth,0,0,0)
    cap(a,d,0,0,0,-.15)
    solid(a,d,0,depth)
  }
  let last=0
  for(const center of cuts) {
    // End the crosswalk with a second ramp on the long unbroken walks
    // opposite the corners. Each opening uses the same pad as a return.
    const a=center-1.52,l=center-.965,h=center+.965,d=center+1.52
    straight(last,a)
    cap(a,d,depth,0,1.65,0)
    const points=[[a,0],[l,-.126],[h,-.126],[d,0]]
    for(let j=0;j<3;j++){
      const [x0,y0]=points[j],[x1,y1]=points[j+1]
      const t=x0-center-1.805,w=x1-center-1.805
      b.quad([x0,y0,0],[x1,y1,0],[x1,-.15,0],[x0,-.15,0],style,
        [[t,0],[w,0],[w,-.15-y1],[t,-.15-y0]])
    }
    b.quad([a,0,1.65],[d,0,1.65],[h,-.126,0],[l,-.126,0],style,
      [[-3.325,1.65],[-.285,1.65],[-.84,0],[-2.77,0]])
    b.tri([a,0,1.65],[l,-.126,0],[a,0,0],style,[[-3.325,1.65],[-2.77,0],[-3.325,0]])
    b.tri([d,0,1.65],[d,0,0],[h,-.126,0],style,[[-.285,1.65],[-.285,0],[-.84,0]])
    solid(a,d,0,1.65,true)
    solid(a,d,1.65,depth)
    last=d
  }
  straight(last,length)
  if(lip)cap(0,length,depth,-.04,depth,0)
  b.pop()
}

function returnForm(near) {
  const b=new Batch()
  if(!near) {
    b.quad([0,0,5],[5,0,5],[5,0,0],[0,0,0],top,[[-5,5],[0,5],[0,0],[-5,0]])
    return b.geometry()
  }
  // The corner is a quarter-circle and two separate ramps with flared
  // wings. Preserve the high nose of the curve for the signal standard.
  const r=1.65, center=[r,0,r]
  const asphalt={kind:'asphalt',color:0x5b5556}
  const point=(i,y)=>[r-r*Math.sin(i*Math.PI/12),y,r-r*Math.cos(i*Math.PI/12)]
  for(let i=0;i<6;i++) {
    const a=point(i,0),c=point(i+1,0)
    const l=point(i,-.15),h=point(i+1,-.15)
    const s=r-5-.432*i,t=s-.432
    b.tri(a,c,center,top,[[s,0],[t,0],[s,r]])
    b.quad(c,a,l,h,top,[[t,0],[s,0],[s,-.15],[t,-.15]])
    b.tri([0,-.15,0],l,h,asphalt,[[0,0],[0,0],[0,0]])
  }
  for(let i=0;i<2;i++) {
    const at=(x,z,y=0)=>i?[z,y,x]:[x,y,z]
    const cuts=[[r,0],[2.23,-.126],[4.16,-.126],[4.95,0],[5,0]]
    for(let j=0;j<cuts.length-1;j++) {
      const [x,a]=cuts[j],[u,c]=cuts[j+1]
      const l=x-5,h=u-5
      b.quad(at(x,r),at(u,r),at(u,0,c),at(x,0,a),top,[[l,r],[h,r],[h,0],[l,0]])
      b.quad(at(x,0,a),at(u,0,c),at(u,0,-.15),at(x,0,-.15),top,[[l,0],[h,0],[h,-.15-c],[l,-.15-a]])
    }
    b.tri(center,at(5,5),at(5,r),top,[[r-5,r],[0,5],[0,r]])
  }
  return b.geometry()
}

// Share all cut geometry. Only upload matrices when the camera picks up or
// loses corners. The simpler top-only form occupies two triangles at range.
function group(ctx,material,count,near) {
  const mesh=new InstancedMesh(returnForm(near),material,count)
  mesh.name=near?'Island • Curb returns':'Island • Distant crossings'
  mesh.frustumCulled=false
  mesh.count=0
  mesh.visible=false
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  ctx.scene.add(mesh)
  const old=[]
  let changed=false,n=0
  return {
    put(site) {
      if(old[n]!==site) {
        old[n]=site
        mesh.setMatrixAt(n,site.matrix)
        mesh.setColorAt(n,site.color)
        changed=true
      }
      n++
    },
    flush() {
      mesh.visible=n>0
      mesh.count=n
      if(changed) {
        mesh.instanceColor.setUsage(DynamicDrawUsage)
        for(const a of [mesh.instanceColor,mesh.instanceMatrix]){
          a.clearUpdateRanges()
          a.addUpdateRange(0,n*a.itemSize)
          a.needsUpdate=true
        }
      }
      n=0
      changed=false
    }
  }
}

export function corners(ctx,material,corners) {
  const list=corners.map(([x,z,side,tint])=>{
    const matrix=new Matrix4().makeRotationY(side*quarter).setPosition(x,WALK,z)
    const pt=(u,v)=>new Vector3(u,0,v).applyMatrix4(matrix)
    const a=pt(0,0),c=pt(5,5)
    const bounds=new Box3().setFromPoints([a,c])
    bounds.min.y-=.15
    // The body solver measures slope along a solid's local +Z. Turn the
    // second ramp into the adjoining street and leave both low toes clear.
    const ramp=(u,v,axis)=>{
      const p=pt(u,v)
      ctx.solid(p.x,WALK-.163,p.z,3.35,.2,1.65,{...flat,yaw:axis*quarter,slope:.126/1.65})
    }
    const cap=pt(3.325,3.325)
    ctx.solid(cap.x,WALK-.1,cap.z,3.35,.2,3.35,flat)
    ramp(3.325,.825,side)
    ramp(.825,3.325,side+1)
    const p=pt(1.32,1.32)
    ctx.solid(p.x,WALK-.1,p.z,2.16,.2,2.16,{...flat,r:1.08})
    return {matrix,bounds,color:new Vector3(tint>>16,tint>>8&255,tint&255).multiplyScalar(1/255)}
  })
  const high=group(ctx,material,list.length,true),low=group(ctx,material,list.length,false)
  const view=new Frustum(),vp=new Matrix4()
  ctx.tick((t,dt,camera)=>{
    view.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    for(const site of list) {
      if(!view.intersectsBox(site.bounds))continue
      if(site.bounds.distanceToPoint(camera.position)<146)high.put(site)
      else low.put(site)
    }
    high.flush()
    low.flush()
  })
}
