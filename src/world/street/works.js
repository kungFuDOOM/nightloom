import { Frustum, Matrix4, Mesh, Sphere, Vector3 } from 'three'
import { Batch } from '../batch.js'
import { asphalt } from './map.js'
import { worksSheet, bindSheet } from './works/prints.js'
import { stack, cone, plate, flat, barricade, reel, spoolLead, pail, wrench } from './works/gear.js'

const pi=Math.PI
const vents=[
  {x:.038,z:.075,h:3.455,plate:.08,gate:2.347,angle:1.36,
    marks:-2.98,cones:[[-5.73,.16],[-4.748,-.561],[-1.935,.718],[3.94,.657],[5.637,-.241]]},
  {x:-.702,z:-.11,h:2.921,plate:-.446,gate:3.283,angle:1.174,
    marks:1.865,cones:[[-5.867,.664,.342],[-3.887,.235],[-2.799,-.579],[1.542,.718],[5.58,.426]]}
]
const mains=[
  {x:-2.09,z:.066,plate:.14,gate:2.944,angle:1.282,
    marks:-3.935,cones:[[-5.851,-.365],[-3.232,.593],[1.999,.723],[4.431,.265,-.213],[5.265,-.518]]},
  {x:-2.416,z:.016,plate:-.159,gate:2.517,angle:1.685,
    marks:4.18,cones:[[-5.533,.043],[-4.036,.645],[-3.728,-.551],[3.558,.725],[5.737,.525]]}
]

// Local origin at the centre of the closed parking spaces. Both detail
// levels share silhouettes, the survey paint survives just on the near one.
function model(plan,alternate,close,pipeOnly=false) {
  const b=new Batch()
  b.close=close
  const {x,z,h,gate,angle,marks,cones}=plan
  if(h){
    b.push(x,.035,z,alternate?-.335:.128)
    stack(b,h)
    b.pop()
    if(pipeOnly)return bindSheet(b.geometry())
    if(close && !alternate){
      b.push(.987,.036,-.387,-.437)
      wrench(b)
      b.pop()
    }
  }else{
    b.push(x,0,z,alternate?-.085:.17)
    reel(b,alternate)
    if(close)spoolLead(b,alternate)
    b.pop()
  }
  b.push(plan.plate,0,0,alternate?0:pi)
  plate(b)
  b.pop()
  b.push(gate,0,.009,angle)
  barricade(b)
  b.pop()
  if(alternate){
    b.push(h?1.624:1.793,0,-.47,-.29)
    pail(b,!!h)
    b.pop()
  }
  for(const [u,v,fallen] of cones){
    b.push(u,0,v,fallen??u*1.622)
    cone(b,fallen!==undefined)
    b.pop()
  }
  if(close){
    b.push(marks,0,-.14,alternate?pi+.043:-.09)
    flat(b,'chalk',0,0,.009,2.36,.84,{color:0xfff4f6,kind:'paint',glow:.142})
    b.pop()
  }
  return bindSheet(b.geometry())
}

function register(ctx,x,z,yaw,plan,alternate){
  const c=Math.round(Math.cos(yaw)), s=Math.round(Math.sin(yaw))
  const X=(u,v)=>x+c*u+s*v, Z=(u,v)=>z-s*u+c*v
  function box(u,v,w,h,d,angle=0,y=0){
    ctx.solid(X(u,v),asphalt+y+h/2,Z(u,v),w,h,d,{tag:'prop',grip:false,yaw:yaw+angle})
  }
  function drum(u,v,r,h){
    ctx.disc(X(u,v),asphalt+h/2,Z(u,v),r,h)
  }
  function shade(u,v,a,b,y=0,angle=0){
    ctx.contact(X(u,v),asphalt+y,Z(u,v),a,b,.6,yaw+angle)
  }
  const {x:a,z:b,h,gate,angle}=plan
  box(plan.plate,0,2.98,.035,1.75)
  shade(plan.plate,0,2.372,1.448)
  box(gate,.009,1.462,1.148,.556,angle)
  const lampX=gate-.616*Math.cos(angle), lampZ=.009+.616*Math.sin(angle)
  box(lampX,lampZ,.25,.37,.164,angle,1.148)
  shade(gate,.009,1.19,.556,0,angle)
  if(h){
    drum(a,b,.559,.223)
    drum(a,b,.359,.035+h)
    shade(a,b,.979,.892,.035)
    if(!alternate)shade(.987,-.387,.516,.123,.035,-.437)
    const plumes=ctx.plumes ??= []
    plumes.push([X(a,b),asphalt+.035+h-.02,Z(a,b),.301,h*1.49])
  }else{
    if(alternate){
      box(a,b,1.111,.938,.877,-.085)
      box(a,b,.639,.238,.877,-.085,.938)
    }else{
      drum(a,b,.58,.88)
      shade(a+.285,b-.156,.11,.113,.876)
      shade(a-.154,b+.186,.222,.229,.876)
    }
    shade(a,b,.944,.93)
  }
  if(alternate){
    const u=h?1.624:1.793
    drum(u,-.47,.21,.449)
    shade(u,-.47,.358,.38)
  }
  for(const [u,v,fallen] of plan.cones){
    if(fallen===undefined){
      drum(u,v,.162,.743)
      shade(u,v,.417,.372)
    }else{
      const end=u+.311*Math.cos(fallen), side=v-.311*Math.sin(fallen)
      box(end,side,.722,.398,.403,fallen)
      shade(end,side,.644,.34,0,fallen)
    }
  }
}

export function works(ctx,edges){
  const sites=edges.filter(e=>e.works)
  if(!sites.length)return
  const material=ctx.material({map:worksSheet(ctx.low),alphaTest:.39,bend:`
    if(surface.x>14.5){
      float beat=fract(time*.82+dot(modelMatrix[3].xz,vec2(.38,.12)));
      pigment*=.35+smoothstep(.54,.63,beat)*(1.-smoothstep(.82,.995,beat));
    }
  `})
  const models=new Map(), placed=[]
  for(const e of sites){
    const alt=Math.abs(5*e.k+6*e.j)%10<5
    const plan=(e.works===1?vents:mains)[alt?1:0]
    if(!models.has(plan))models.set(plan,{
      near:model(plan,alt,true), far:model(plan,alt,false),
      pipe:plan.h?model(plan,alt,false,true):null
    })
    const {near,far,pipe}=models.get(plan)
    const c=Math.round(Math.cos(e.yaw)), s=Math.round(Math.sin(e.yaw))
    const u=-7.5+.338*Math.sin(e.k*87+e.j)
    const x=e.x+c*u+s*5.29, z=e.z-s*u+c*5.29
    register(ctx,x,z,e.yaw,plan,alt)
    // Bake the static shadow pass from the full set, then show only
    // the nearest models. Geometry and the sheet are shared citywide.
    const mesh=new Mesh(near,material)
    mesh.name=plan.h?'Street steam':'Water main repair'
    mesh.position.set(x,asphalt,z)
    mesh.rotation.y=e.yaw
    mesh.castShadow=true
    ctx.scene.add(mesh)
    const bound=new Sphere(new Vector3(x,asphalt+1,z),6.4)
    placed.push({bound,mesh,near,far,pipe,d2:0})
  }
  const clip=new Matrix4(), frustum=new Frustum()
  const radius2=(ctx.low?108:135)**2, detail2=(ctx.low?34:44)**2
  ctx.tick((t,dt,camera)=>{
    // Steam reads farther than the cones and steelwork. Keep its pipe
    // under the plume on long avenues, giving priority to the two closest
    // visible sites when several fall into the same sightline.
    frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    let first=null,second=null
    for(const site of placed){
      const {bound,mesh,near,far,pipe}=site
      mesh.visible=false
      const d2=camera.position.distanceToSquared(bound.center)
      if(d2>(pipe?243**2:radius2)||!frustum.intersectsSphere(bound))continue
      site.d2=d2
      mesh.geometry=d2<detail2?near:d2<=radius2?far:pipe
      if(!first||d2<first.d2){
        second=first
        first=site
      }else if(!second||d2<second.d2)second=site
    }
    if(first)first.mesh.visible=true
    if(second)second.mesh.visible=true
  })
}
