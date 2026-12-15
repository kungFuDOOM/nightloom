import { Box3, Color, DoubleSide, DynamicDrawUsage, Frustum, InstancedMesh, Matrix4, Vector3 } from 'three'
import { Batch, rng } from '../batch.js'
import { walkY } from './map.js'
import { board, chair, parasol, pedestal, planter, waterBowl } from './cafes/furniture.js'
import { applyPrints, printSheet } from './cafes/prints.js'
import { serve } from './cafes/orders.js'

const pi=Math.PI
// Match the bakery windows, live music rooms and teahouses behind these
// addresses, even if other streets get inserted earlier on the route.
const specialty={
  '-1/0':0, '1/1':1, '3/1':2, '-3/2':3,
  '0/4':3, '-2/5':2, '3/5':1, '1/6':0
}
// Two pairs of seats. Each setting gives the centre of the
// table, two angles for the chairs, the chairs themselves and a parasol.
const terraces=[
  {
    menu:[-3.65,.048,.861], pot:[3.384,-.036],
    tables:[[-1.593,-.039,.057,.219,'chair','chair',true],
      [1.633,.03,-.201,.075,'stool','scarf',false]]
  },{
    menu:[3.346,.053,-.968], pot:[-3.41,.04],
    tables:[[1.412,.014,-.12,-.214,'chair','tote',true],
      [-1.617,-.047,.228,-.137,'chair','chair',true]]
  },{
    menu:[-3.498,-.026,.899], pot:[-.25,.049],
    tables:[[1.558,.038,.234,-.013,'chair','chair',true],
      [-1.826,-.022,-.057,.139,'stool','stool',false]]
  },{
    menu:[3.124,.022,.822], pot:[-3.986,.026],
    tables:[[-2.009,.038,-.267,-.136,'chair','chair',true],
      [1.38,-.048,.112,.228,'stool','chair',false]]
  }
]

function prototype(i,detail) {
  const b=new Batch(), random=rng(757+13*i)
  const {tables,menu,pot}=terraces[i]
  const seats=[], blocks=[], shade=[]
  let steam
  for(const [j,[x,z,left,right,l,r,umbrella]] of tables.entries()){
    b.push(x,0,z)
    pedestal(b,i,detail)
    // Contact centres and feet are in the same space as the drawings.
    blocks.push([x,.3775,z,.797,.755,.797,0,true])
    shade.push([x,z,.613,.566])
    if(umbrella){
      parasol(b,i,detail)
      blocks.push([x,1.496,z,.061,1.501,.061,0,false])
      // Two heights follow the slope from the valance to the crown.
      blocks.push([x,2.417,z,2.136,.334,1.92,0,true])
      blocks.push([x,2.689,z,1.028,.252,.96,0,true])
    }
    if(detail){
      const plume=serve(b,i,j,random)
      if(plume)steam=[plume[0]+x,plume[1],plume[2]+z]
    }
    for(const [angle,style] of [[pi/2+left,l],[-pi/2+right,r]]){
      const u=-.68*Math.sin(angle), v=-.68*Math.cos(angle)
      b.push(u,0,v,angle)
      chair(b,i,style,detail)
      b.pop()
      seats.push([x+u,z+v,angle])
      const height=style==='stool'?.461:.846
      blocks.push([x+u,height/2,z+v,.406,height,.394,angle,false])
      shade.push([x+u,z+v,.38,.335])
    }
    b.pop()
  }
  b.push(menu[0],0,menu[1],menu[2])
  board(b,i,detail)
  b.pop()
  blocks.push([menu[0],.54,menu[1],.68,1.08,.455,menu[2],false])
  shade.push([menu[0],menu[1],.573,.501])
  if(i===0&&detail){
    b.push(-4.274,0,.014,pi)
    waterBowl(b)
    b.pop()
    shade.push([-4.274,.014,.22,.206])
  }
  b.push(pot[0],0,pot[1])
  planter(b,i,detail,random)
  b.pop()
  blocks.push([pot[0],.323,pot[1],.52,.646,.521,0,false])
  shade.push([pot[0],pot[1],.391,.371])
  const geometry=b.geometry()
  applyPrints(geometry,tables)
  return {geometry,blocks,seats,shade,steam}
}

function place(ctx,e,i,model,random) {
  // Keep even the corners out of a .35 m radius walk along v=2.3.
  const u=9.5+random()*1.38-.69, v=3.16
  const sn=Math.sin(e.yaw), cs=Math.cos(e.yaw)
  const x=e.x+cs*u+sn*v, z=e.z-sn*u+cs*v
  const angle=e.yaw+(random()<.5?pi:0)
  const s=Math.sin(angle), c=Math.cos(angle)
  const X=(a,b)=>x+a*c+b*s, Z=(a,b)=>z-a*s+b*c
  for(const [a,y,b,w,h,d,yaw,roof] of model.blocks){
    ctx.solid(X(a,b),walkY+y,Z(a,b),w,h,d,{yaw:angle+yaw,grip:false,tag:'prop',roof})
  }
  for(const [a,b,rx,rz] of model.shade){
    ctx.contact(X(a,b),walkY,Z(a,b),rx,rz,.576,angle)
  }
  const seats=ctx.cafe??=[]
  for(const [a,b,yaw] of model.seats){
    seats.push([X(a,b),walkY,Z(a,b),angle+yaw,.461])
  }
  if(model.steam && (i<8||i%4===0)){
    const [a,y,b]=model.steam
    const vents=ctx.plumes??=[]
    vents.push([X(a,b),walkY+y,Z(a,b),.016,.212])
  }
  // The two oldest counters hang a warm lamp below the canvas.
  if((e.k===-1&&e.j===0)||(e.k===1&&e.j===1)){
    const [a,,b]=model.blocks[0]
    ctx.light(X(a,b),walkY+1.86,Z(a,b),2.68,0xff9654,.67)
  }
  const matrix=new Matrix4().makeRotationY(angle).setPosition(x,walkY,z)
  const bounds=new Box3(new Vector3(-4.5,0,-1.171),new Vector3(4.5,3.16,1.171)).applyMatrix4(matrix)
  const tint=new Color(.91+random()*.17,.895+random()*.157,.902+random()*.146)
  return {x,z,matrix,bounds,tint,lod:1}
}

function instances(ctx,geometry,material,places,lod) {
  const mesh=new InstancedMesh(geometry,material,places.length)
  mesh.name=lod===1?'Sidewalk cafés':'Sidewalk cafés across the street'
  mesh.frustumCulled=false
  mesh.castShadow=lod===1
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  const slots=[]
  function show() {
    let count=0, change=false
    for(const p of places){
      if(p.lod!==lod)continue
      if(slots[count]!==p){
        slots[count]=p
        mesh.setMatrixAt(count,p.matrix)
        mesh.setColorAt(count,p.tint)
        change=true
      }
      count++
    }
    mesh.visible=count>0
    mesh.count=count
    if(change){
      mesh.instanceMatrix.needsUpdate=true
      mesh.instanceColor.setUsage(DynamicDrawUsage)
      mesh.instanceColor.needsUpdate=true
    }
  }
  show()
  ctx.scene.add(mesh)
  return show
}

export function cafes(ctx,edges) {
  const sites=edges.filter(e=>e.cafe)
  if(!sites.length)return
  const material=ctx.material({map:printSheet(),side:DoubleSide,alphaTest:0})
  const rooms=terraces.map(()=>({places:[]}))
  for(const [i,e] of sites.entries()){
    const random=rng(e.k*75888+e.j*31191+e.face.charCodeAt(0))
    const kind=specialty[e.k+'/'+e.j]??Math.floor(random()*terraces.length)
    const room=rooms[kind]
    const model=room.model??=prototype(kind,true)
    room.places.push(place(ctx,e,i,model,random))
  }
  for(const [kind,room] of rooms.entries()){
    if(!room.model)continue
    room.near=instances(ctx,room.model.geometry,material,room.places,1)
    room.far=instances(ctx,prototype(kind,false).geometry,material,room.places,2)
  }
  const frustum=new Frustum(), clip=new Matrix4()
  const near=(ctx.low?36:56)**2, far=(ctx.low?106:146)**2
  ctx.tick((t,dt,camera)=>{
    const {x,y,z}=camera.position
    frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    for(const room of rooms){
      let changed=false
      for(const p of room.places){
        const d=(x-p.x)**2+(z-p.z)**2+(y-walkY-1.4)**2
        const lod=d>far||!frustum.intersectsBox(p.bounds)?0:d<=near?1:2
        if(lod!==p.lod)changed=true
        p.lod=lod
      }
      if(changed){
        room.near()
        room.far()
      }
    }
  })
}
