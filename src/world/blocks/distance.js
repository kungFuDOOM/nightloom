import { Frustum, Matrix4 } from 'three'
import { Batch,rng } from '../batch.js'
import { distanceLight } from './distance/light.js'
import { frontage, frontageIndex, crop } from './distance/frontage.js'
import { cityMesh, lot } from './distance/masonry.js'
import { streetGrid } from './distance/streets.js'
import { LEDGE,PIER,GLASS,FLUTE } from './distance/panes.js'
import { district } from './distance/district.js'
import { underpass } from './distance/approach.js'
import { outskirts } from './distance/outskirts.js'

// Beyond the grid, face the last row toward the avenues. The dropped
// shoulders close the long views along the streets even from in flight.
function horizon(sections){
  const roll=rng(529631), detail=rng(5172)
  for(let i=0;i<126;i++){
    const a=-1.601+i*3.202/125, r=1690+356*roll()
    const x=r*Math.sin(a),z=r*Math.cos(a)
    const j=Math.abs(a)>1.31?(x<0?3:4):x< -504?5:x>584?6:2
    const batch=sections[j]
    const site=lot(batch,x,z,a,roll)
    const {block,pick,step}=site
    const h=step(32,141)*(1+.41*Math.cos(4*a-1.3))
    const w=step(46,88), d=step(22,55), color=pick([0x755e80,0x896b77,0x5a567f])
    batch.push(x,0,z,a)
    block(0,0,-20,h,w,d,color,pick([LEDGE,PIER,GLASS,FLUTE]))
    let crown=h
    if(roll()<.41){
      crown+=step(5,28)
      block(0,0,h,crown,w*.71,d*.77,color,PIER)
    }
    if(detail()<.74)block(w*.07,0,crown,crown+5+detail()*6,w*.39,d*.53,color,LEDGE)
    if(detail()<.29)site.needle(-w*.22,0,crown,crown+11+detail()*11,1.75,color,.82)
    batch.pop()
  }
}

export function distance(ctx,atlas,washes,tiles){
  if(ctx.borough===true)return outskirts(ctx,atlas,washes,tiles)
  const front=frontage(atlas,washes)
  const material=distanceLight(ctx)
  const sections=Array.from({length:7},()=>new Batch())
  const parcels=[],terraces=[],offsets=[]
  const cornices=new Batch()
  for(let n=-1;n<=20;n++)for(let k=-19;k<=19;k++){
    const core=n<8 && Math.abs(k)<5
    if(core && (ctx.innerOnly!==true || n<4 && Math.abs(k)<3))continue
    const x=12+82*k,z=n===-1?-82.5:74*n-2
    const r=Math.hypot(x-12,z-216)
    if(r>1630)continue
    const section=n>9?(k<-8?5:k>8?6:2):k<-9?3:k>9?4:k< -2?0:k>2?1:2
    if(!core && n<=8 && Math.abs(k)<=5){
      terraces[frontageIndex(k,n)]={batch:cornices,k,n,x,z,r}
    }else parcels.push({batch:sections[section],k,n,x,z,r,core})
  }
  parcels.sort((a,b)=>a.r-b.r)
  for(const {batch,k,n,x,z,r,core} of [...terraces,...parcels]){
    if(batch===cornices)offsets.push([batch.indexCount])
    const roll=rng(261161+1297*k+37101*n)
    const angle=r<927||n<1 ? 0 : .16*Math.sin(k*.6+n*.75)
    batch.push(x,0,z,angle)
    const site=lot(batch,x,z,angle,roll)
    // The shorter route still shares the same streets and promenade.
    district(site,k,n,core?null:front)
    if(!core)streetGrid(batch,site,k,n)
    batch.pop()
  }
  offsets.push([cornices.indexCount])
  underpass(sections[0])
  horizon(sections)
  const near=front.build(ctx)
  const paving=(i,l,r,b,f)=>{
    const h=-19.6
    sections[i].quad([l,h,f],[r,h,f],[r,h,b],[l,h,b],{color:0x554961,kind:-3})
  }
  // Continue the traffic grid from the last strips of textured asphalt.
  paving(0,-767,-418,-135,711)
  paving(1,442,791,-135,711)
  paving(2,-418,442,614,711)
  paving(3,-2650,-767,-135,711)
  paving(4,791,2650,-135,711)
  paving(5,-2650,-685,711,2600)
  paving(2,-685,709,711,2600)
  paving(6,709,2650,711,2600)
  const assemble=(batch,name,order)=>cityMesh(ctx,batch,material,name,order)
  const nearest=crop([assemble(cornices,'The last avenue',3)],offsets,46,165)
  const groups=sections.map(batch=>assemble(batch,'Eastern boroughs',4))
  // Tight box tests keep the outlying boroughs out of the river views.
  const frustum=new Frustum(), clip=new Matrix4()
  ctx.tick((t,dt,camera)=>{
    frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    for(const mesh of groups)mesh.visible=frustum.intersectsBox(mesh.geometry.boundingBox)
    nearest(frustum)
    near(frustum)
  })
}
