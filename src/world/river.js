import { DoubleSide, Frustum, InstancedMesh, Matrix4, Object3D, Sphere, Vector3, Vector4 } from 'three'
import { Batch } from './batch.js'
import { crossingAir } from './bridge/wires.js'
import { express, ferry, tug } from './river/boats.js'
import { water } from './river/water.js'
import { service } from './river/service.js'
import { spray } from './river/spray.js'
import { channel } from './river/channel.js'
import { dock } from './river/dock.js'
import { schooner } from './river/schooner.js'
import { dredge } from './river/dredge.js'
import { maintenance } from './river/launch.js'
import { tram } from './tram.js'

const level = -22.2

function fittings(b,paint) {
  // Salt on the flotation ring, lifting eyes, and the cage around the lens.
  const brass = {kind:'zinc',color:0xdf8d4c}
  const rubber = {kind:'tar',color:0x16223b}
  for(let i=0;i<10;i++){
    const a=i*Math.PI*.2
    const mark=(r,y,offset=0)=>[Math.sin(a+offset)*r,y,Math.cos(a+offset)*r]
    b.tri(mark(1.24,1.31),mark(1.267,1.218,.288),
          mark(1.325,.99,.087),i%4 ? 0xaa785a : 0xe0d5b9)
    if (i%2) {
      b.rod(mark(.943,1.453),mark(.943,1.611),.071,brass,5,.053)
      // A grab line bows out between the lifting eyes, just over the rim.
      const dip=mark(1.165,1.503,Math.PI*.2)
      b.rod(mark(.943,1.581),dip,.039,0xe1af78,3,.039,false)
      b.rod(dip,mark(.943,1.581,Math.PI*.4),.039,0xe1af78,3,.039,false)
      b.rod(mark(.311,4.58),mark(.32,5.246),.021,rubber,4,.02,false)
    }
  }
  b.rod([0,5.16,0],[0,5.246,0],.343,rubber,8,.32)
  for(const sign of [-1,1]){
    const hanging=[sign*.447,4.139,.452]
    b.rod([0,3.28,.59],hanging,.058,paint,5)
    b.rod([0,3.28,-.59],[sign*.447,4.139,-.452],.058,paint,5)
  }
  for(let i=0;i<4;i++){
    const y=1.75+i*.29,z=.788-.043*i
    b.rod([-.21,y,z],[.21,y,z],.04,brass,4)
  }
  for(const u of [-.195,.195]) b.rod([u,1.47,.84],[u,2.92,.568],.031,brass,4)
}

function markers(ctx) {
  const b = new Batch()
  const positions = [
    [-389,-271,1], [-46,-271,1], [197,-271,1], [492,-271,1],
    [-286,-399,0], [88,-399,0], [406,-399,0]
  ]
  for (const [x, z, red] of positions) {
    const paint = red ? 0xf34c2f : 0x2cbb95
    const glass = { color:red ? 0xff3c28 : 0x44ffae, kind:'light', glow:2.12 }
    b.push(x,level,z)
    b.rod([0,-.44,0],[0,.96,0],1.48,0x26354d,10,1.3)
    b.rod([0,.71,0],[0,1.47,0],1.41,paint,10,1.17)
    b.rod([0,1.28,0],[0,2.98,0],.74,paint,8,.51)
    b.rod([0,2.98,0],[0,3.36,0],.71,0xffecd7,8,.67)
    for (const dx of [-1,1])
      b.rod([dx*.95,1.31,0],[dx*.47,4.54,0],.13,paint,5)
    b.rod([0,4.09,0],[0,4.64,0],.71,paint,8,red ? .22 : .71)
    b.rod([0,4.61,0],[0,5.18,0],.28,glass,6)
    if (ctx.crossing) {
      ctx.solid(x,level+.5,z,2.8,1.94,2.8,{r:1.4,tag:'buoy'})
      ctx.solid(x,level+3.07,z,1.4,3.18,1.4,{r:.7,tag:'buoy'})
      ctx.disc(x,level+4.91,z,.27,.55)
      b.rod([0,.58,0],[0,.76,0],1.41,0x1c2a3d,10)
      b.rod([0,2.87,0],[0,3.05,0],.58,0x1c2a3d,10)
      fittings(b,paint)
    }
    b.pop()
  }
  b.build(ctx, {name:'Channel markers',shadow:false,dynamic:true,aerial:crossingAir,bend:`
    float crest = sin(time * 1.24 + wp.x*.069);
    wp.x += ${ctx.crossing?'.012':'.043'}*crest*(wp.y+22.2);
    wp.y += ${ctx.crossing?'.025':'.17'}*crest;
    if (surface.y > 0.) pigment *= .78 + .61*smoothstep(.86,.98,cos(time*2.2+wp.x*.1));
  `})
  return positions.map(([x,z,red]) => new Vector3(x,z,red))
}

export function river(ctx) {
  if (ctx.crossing===true) {
    ctx.waterAt = (x,z) => z > -662 && z < -135
    const first=ctx.scene.children.length
    dock(ctx)
    schooner(ctx)
    dredge(ctx)
    maintenance(ctx)
    const buoys=markers(ctx)
    tram(ctx)
    const quays=ctx.scene.children.slice(first)
    const island=ctx.scene.getObjectByName?.('Island · quay')
    if (island) quays.push(island)
    const fleet = service(ctx)
    channel(ctx,fleet,buoys,quays)
    spray(ctx)
    return
  }
  // Separate lanes between the tower footings. W holds the signed spacing
  // between ferries. Workboats make one longer passage in the same interval.
  const routes = [
    ['Evening ferry', ferry, 38, -298, 20.8, 4.53, 1, 983],
    ['Express ferry', express, 341, -437, 18, -6.24, 1, 1114],
    ['Harbor tug', b=>tug(b,false), -13, -240, 13.6, -2.16, 1, 3020],
    ['Crane tender', b=>tug(b,true), -257, -365, 10.8, 2.89, .8, 3020]
  ]
  const material = ctx.material({side:DoubleSide,dynamic:true,aerial:crossingAir})
  const fleet = routes.map(([name,draw,x,z,halfLength,speed,scale,spacing],i) => {
    const b = new Batch()
    draw(b)
    const repeat = spacing<2000 ? 1 : 0
    const mesh = new InstancedMesh(b.geometry(),material,2*repeat+1)
    mesh.name = name
    mesh.userData.dynamic = true
    mesh.frustumCulled = false
    ctx.scene.add(mesh)
    const course = new Vector4(x,z,halfLength,Math.sign(speed)*spacing)
    return {mesh, course, x,z,speed,scale,spacing,repeat,i}
  })
  const pose = new Object3D(), visible = new Frustum(), view = new Matrix4(), bounds = new Sphere()
  // Cull individual boats, since a whole lane spans several kilometres.
  function sail(t,dt,camera) {
    if (camera) {
      camera.updateMatrixWorld()
      visible.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    }
    for (const {mesh,course,x,z,speed,scale,spacing,repeat,i} of fleet) {
      const travel = x + t*speed
      course.x = travel - spacing*Math.floor(travel/spacing+.5)
      mesh.count = 0
      pose.scale.setScalar(scale)
      for (let n=-repeat;n<=repeat;n++) {
        const xx = course.x + spacing*n
        bounds.center.set(xx,level+6,z)
        bounds.radius = 26
        if (camera && !visible.intersectsSphere(bounds)) continue
        pose.position.set(xx,level+.086*Math.sin(1.34*t+i),z)
        pose.rotation.set(.013*Math.sin(t*.83+i),speed<0 ? Math.PI : 0,.006*Math.sin(1.12*t-i),'YXZ')
        pose.updateMatrix()
        mesh.setMatrixAt(mesh.count++,pose.matrix)
      }
      mesh.visible = mesh.count>0
      mesh.instanceMatrix.needsUpdate = mesh.visible
    }
  }
  sail(0)
  ctx.tick(sail)
  water(ctx, fleet.map(r=>r.course), markers(ctx))
}
