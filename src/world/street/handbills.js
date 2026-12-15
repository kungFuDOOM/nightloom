import { DynamicDrawUsage, Frustum, Matrix4, Sphere, Vector3 } from 'three'
import { Batch, rng } from '../batch.js'
import { asphalt } from './map.js'
import { nearby } from './nearby.js'

// Printed on the same sheet as the newsstands and the bun cart. The wet
// edge sticks to the lane stripe. A passing car can turn up the free end.
const notices=[
  ['receipt',.084,.158],['receipt',.078,.166],['flyer',.164,.11],
  ['news0',.198,.161],['news1',.196,.159],['news2',.2,.165]
]
const range=31, capacity=16, folds=4
function sheets(edges,uv) {
  const r=rng(41612), bins=nearby(range,.5)
  for(const e of edges) {
    if(e.works || e.bike || e.station || e.z===-110 || r()>.30)continue
    const dx=Math.round(Math.sin(e.yaw)),dz=Math.round(Math.cos(e.yaw))
    const along=(r()-.5)*27, el=e.z===-29 || e.z===-55
    const out=(el?8.91:dx?6.84:6.81)+(r()-.5)*.024
    const x=e.x+out*dx+along*dz, z=e.z+out*dz-along*dx
    const [key,w,h]=notices[Math.floor(r()*notices.length)]
    const angle=e.yaw+Math.PI/2+(r()-.5)*1.82
    const [[u0,v0],,[u1,v1]]=uv[key]
    bins.add({x,z,y:asphalt+.12,dx:-dz,dz:dx,w,h,u0:-u0,u1:-u1,v0,v1,
      sin:Math.sin(angle),cos:Math.cos(angle),seed:r()*6.28,light:key==='receipt'})
  }
  return bins
}

// Parameterize a short curl by distance to the rear axle. This remains
// continuous on replay, through a pause and as a queue brakes to a stop.
function lift(p,{poses,passing,speed,tail}) {
  let pressure=0
  for(const i of passing) {
    const j=i*4
    if(poses[j+2]*p.dx+poses[j+3]*p.dz<.99)continue
    const x=poses[j]-p.x,z=poses[j+1]-p.z
    if(Math.abs(p.dx*z-p.dz*x)>2.07)continue
    const d=tail(i)
    const q=(x*p.dx+z*p.dz-d+1.64)/6.58
    if(q<0 || q>1)continue
    const push=Math.sin(Math.PI*q)**2*Math.min(1,(speed[i]-1)/6)
    pressure=Math.max(pressure,push*(d>3?.96:.67))
  }
  return pressure
}

export function handbills(ctx,edges,{uv,material},traffic) {
  const pages=sheets(edges,uv), b=new Batch()
  const a=[0,0,1], right=[1,0,1], back=[1,0,0], left=[0,0,0]
  for(let i=0;i<capacity*folds*2;i++) b.quad(a,right,back,left,{color:0xcfc4b8,kind:'paper'})
  const mesh=b.build(ctx,{name:'Loose copies',material,dynamic:true}), geo=mesh.geometry
  const {position,normal,uv:print}=geo.attributes
  for(const field of [position,normal,print])field.setUsage(DynamicDrawUsage)
  mesh.frustumCulled=false
  mesh.visible=false
  const points=Array.from({length:3*(folds+1)},()=>new Vector3())
  const n=new Vector3(), span=new Vector3(), sphere=new Sphere(), view=new Frustum(), clip=new Matrix4()
  let count=0
  function page(p,time,scale) {
    const pressure=lift(p,traffic), phase=time*13+p.seed
    const ripple=(.012+.24*pressure)*Math.sin(phase)
    const width=scale*p.w, depth=scale*p.h, stride=depth/folds
    let arc=depth*.5, y=asphalt+.005
    for(let row=0;row<=folds;row++) {
      const t=row/folds
      if(row) {
        const curl=pressure*(p.light?1.39:1.16)*(.35+t)+ripple*t
        const pitch=.029+curl+.055*Math.sin(t*7+p.seed)
        arc-=stride*Math.cos(pitch)
        y+=stride*Math.sin(pitch)
      }
      for(let k=0;k<=2;k++) {
        const u=(k-1)*width*.5
        const fold=.009*scale*(k===1 ? 1 : 0)
        points[3*row+k].set(p.x+u*p.cos+arc*p.sin,
          y+fold+Math.abs(u)*t*(.041+ripple*(k-1)),p.z+arc*p.cos-u*p.sin)
      }
    }
    for(let row=0;row<folds;row++)for(let k=0;k<2;k++) {
      const j=3*row+k
      n.subVectors(points[j+4],points[j]).cross(span.subVectors(points[j+3],points[j+1])).normalize()
      for(let v=0;v<4;v++) {
        const top=v>1?1:0,side=v===1||v===2?1:0
        const q=points[j+3*top+side]
        position.setXYZ(count,q.x,q.y,q.z)
        normal.setXYZ(count,n.x,n.y,n.z)
        print.setXY(count,p.u0+(p.u1-p.u0)*(k+side)*.5,p.v0+(p.v1-p.v0)*(row+top)/folds)
        count++
      }
    }
  }
  ctx.tick((time,dt,camera)=>{
    mesh.visible=false
    const eye=camera.position
    if(eye.y>asphalt+range || eye.z< -151)return
    view.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    count=0
    for(const group of pages.visible(eye,view))for(const p of group) {
      sphere.center.set(p.x,p.y,p.z)
      sphere.radius=.44
      const d=eye.distanceToSquared(sphere.center)
      if(d>=range**2 || !view.intersectsSphere(sphere))continue
      page(p,time,Math.min(1,(range-Math.sqrt(d))/8))
    }
    if(!count)return
    for(const field of [position,normal,print]) {
      field.clearUpdateRanges()
      field.addUpdateRange(0,count*field.itemSize)
      field.needsUpdate=true
    }
    geo.setDrawRange(0,count*1.5)
    mesh.visible=true
  })
}
