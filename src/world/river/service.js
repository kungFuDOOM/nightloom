import { DoubleSide, Frustum, InstancedMesh, Matrix4, Mesh, Sphere, Vector3, Vector4 } from 'three'
import { Batch } from '../batch.js'
import { crossingAir } from '../bridge/wires.js'
import * as city from './lines.js'
import { base, fitout, passengers, shipShapes } from './decks.js'
import { launch } from './launch.js'
import { passage } from './pilotage.js'

const level = -22.2

// Positive yaw maps the local bow (+X) toward -Z. Reversing a vessel
// rotates the stairs and handrails too, including their local slopes.
function shapes(ship, templates) {
  const {scale, z, vx, id} = ship
  const sign = Math.sign(vx)
  return templates.map(({x,y,z:side,w,h,d,yaw=0,r=0,slope=0,
                         grip=true,roof=true,player=true,camera=true},i) => ({
    id:730000+id*256+i, tag:'vessel', vx, vz:0, roof, grip, player, camera,
    dx:x*scale*sign, x:0, y:level+y*scale, z:z+side*scale*sign,
    w:w*scale, h:h*scale, d:d*scale, yaw:yaw+(vx<0 ? Math.PI : 0), r:r*scale, slope
  }))
}

// A map's own lanes (lines.js lanes): each solid is turned with its ship.
function steered(ctx,templates,{sailings}) {
  const traffic = sailings(0)
  const solids = traffic.map(({id,hull,scale}) => templates[hull].map(({x,y,z,w,h,d,yaw=0,r=0,slope=0,
    grip=true,roof=true,player=true,camera=true},i) => ({
    id:730000+id*256+i, tag:'vessel', vx:0, vz:0, roof, grip, player, camera,
    u:x*scale, v:z*scale, turn:yaw, x:0, y:level+y*scale, z:0,
    w:w*scale, h:h*scale, d:d*scale, yaw, r:r*scale, slope
  })))
  ctx.vessels = (t,p) => {
    const visible = []
    if (p && p.y > 120) return visible
    for (const ship of sailings(t,traffic)) {
      if (p && (Math.abs(ship.x-p.x)>120 || Math.abs(ship.z-p.z)>120)) continue
      const c = Math.cos(ship.yaw), n = Math.sin(ship.yaw)
      for (const s of solids[ship.id]) {
        s.x = ship.x+c*s.u+n*s.v
        s.z = ship.z-n*s.u+c*s.v
        s.yaw = ship.yaw+s.turn
        s.vx = ship.vx
        s.vz = ship.vz
        visible.push(s)
      }
    }
    return visible
  }
}

function platforms(ctx,templates,{sailings}) {
  const traffic = sailings(0)
  const solids = traffic.map(ship=>shapes(ship,templates[ship.index]))
  ctx.vessels = (t,p) => {
    const visible = []
    if (p && (p.z > -110 || p.z < -712 || p.y > 120)) return visible
    for (const ship of sailings(t,traffic)) {
      if (p && (Math.abs(ship.x-p.x)>120 || Math.abs(ship.z-p.z)>110)) continue
      for (const s of solids[ship.id]) {
        s.x = ship.x+s.dx
        visible.push(s)
      }
    }
    return visible
  }
}

// lines: a map's own (lines.js lanes), in place of the city's.
export function service(ctx,lines=city) {
  const {routes,sailings} = lines
  passengers(ctx,lines)
  const templates=[]
  const material = ctx.material({side:DoubleSide,dynamic:true,aerial:crossingAir})
  if (lines.turned) return steer(ctx,lines,material,templates)
  const fleet = routes.map(({name,x,z,vx,halfLength,spacing,count,taxi,hull},index) => {
    hull ??= index
    const b = new Batch(), gear = new Batch()
    if (taxi) templates[hull] = launch(b,true)
    else {
      templates[hull] = shipShapes(hull)
      base(b,hull)
      fitout(gear,hull)
    }
    const mesh = new InstancedMesh(b.geometry(),material,count)
    mesh.name = name
    mesh.userData.dynamic = true
    mesh.frustumCulled = false
    ctx.scene.add(mesh)
    const deck = gear.indexCount ? new Mesh(gear.geometry(),material) : null
    if (deck) {
      deck.name = name+' • life aboard'
      deck.userData.dynamic = true
      deck.matrixAutoUpdate = false
      ctx.scene.add(deck)
    }
    const course = new Vector4(x,z,halfLength,Math.sign(vx)*spacing)
    return {mesh,deck,course}
  })
  platforms(ctx,templates,lines)
  const traffic = sailings(0)
  const scaleVector = new Vector3()
  const frustum = new Frustum(), view = new Matrix4(), matrix = new Matrix4(), sphere = new Sphere()
  function sail(t,dt,camera) {
    if (camera) {
      camera.updateMatrixWorld()
      frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth)
    }
    for (const [i,{mesh,deck,course}] of fleet.entries()) {
      const {x,vx,spacing} = routes[i]
      const offset = x+t*vx
      course.x = offset-spacing*Math.floor(offset/spacing+.5)
      mesh.count = 0
      if (deck) deck.visible = false
    }
    for (const {index,x,z,scale,vx,halfLength} of sailings(t,traffic)) {
      const {mesh,deck} = fleet[index]
      const laneZ=passage(x,z)
      sphere.center.set(x,level+6,laneZ)
      sphere.radius = halfLength+5
      if (Math.abs(x)>2700 || (camera && !frustum.intersectsSphere(sphere))) continue
      const size = scale*Math.sign(vx)
      const yaw=Math.abs(x)>1510 ? -Math.atan((passage(x+5,z)-passage(x-5,z))*.1) : 0
      matrix.makeRotationY(yaw).scale(scaleVector.set(size,scale,size)).setPosition(x,level,laneZ)
      mesh.setMatrixAt(mesh.count++,matrix)
      if (deck && (!camera || sphere.center.distanceToSquared(camera.position)<165**2)) {
        deck.visible = true
        deck.matrix.copy(matrix)
        deck.matrixWorldNeedsUpdate = true
      }
    }
    for (const {mesh} of fleet) {
      mesh.visible = mesh.count>0
      mesh.instanceMatrix.needsUpdate = mesh.visible
    }
  }
  sail(0,0,ctx.camera)
  ctx.tick(sail)
  return fleet
}

// The lanes' ships, turned along their courses: drawn within 3 km.
// One draw for each of the city's boats, however many lanes it sails.
function steer(ctx,lines,material,templates) {
  const hulls = new Map()
  for (const {hull,count,taxi} of lines.routes) {
    const kind = hulls.get(hull) ?? {count:0,taxi}
    kind.count += count
    hulls.set(hull,kind)
  }
  const fleet = new Map()
  for (const [hull,{count,taxi}] of hulls) {
    const b = new Batch(), gear = new Batch()
    if (taxi) templates[hull] = launch(b,true)
    else {
      templates[hull] = shipShapes(hull)
      base(b,hull)
      fitout(gear,hull)
    }
    const name = city.routes[hull].name
    const mesh = new InstancedMesh(b.geometry(),material,count)
    mesh.name = name
    mesh.userData.dynamic = true
    mesh.frustumCulled = false
    ctx.scene.add(mesh)
    const deck = gear.indexCount ? new Mesh(gear.geometry(),material) : null
    if (deck) {
      deck.name = name+' • life aboard'
      deck.userData.dynamic = true
      deck.matrixAutoUpdate = false
      ctx.scene.add(deck)
    }
    fleet.set(hull,{mesh,deck})
  }
  steered(ctx,templates,lines)
  const traffic = lines.sailings(0)
  const scaleVector = new Vector3()
  const frustum = new Frustum(), view = new Matrix4(), matrix = new Matrix4(), sphere = new Sphere()
  function sail(t,dt,camera) {
    if (camera) {
      camera.updateMatrixWorld()
      frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth)
    }
    for (const {mesh,deck} of fleet.values()) {
      mesh.count = 0
      if (deck) deck.visible = false
    }
    for (const {hull,x,z,yaw,scale,halfLength} of lines.sailings(t,traffic)) {
      const {mesh,deck} = fleet.get(hull)
      sphere.center.set(x,level+6,z)
      sphere.radius = halfLength*scale+5
      if (camera && (!frustum.intersectsSphere(sphere) || sphere.center.distanceToSquared(camera.position)>3000**2)) continue
      matrix.makeRotationY(yaw).scale(scaleVector.setScalar(scale)).setPosition(x,level,z)
      mesh.setMatrixAt(mesh.count++,matrix)
      if (deck && (!camera || sphere.center.distanceToSquared(camera.position)<165**2)) {
        deck.visible = true
        deck.matrix.copy(matrix)
        deck.matrixWorldNeedsUpdate = true
      }
    }
    for (const {mesh} of fleet.values()) {
      mesh.visible = mesh.count>0
      mesh.instanceMatrix.needsUpdate = mesh.visible
    }
  }
  sail(0,0,ctx.camera)
  ctx.tick(sail)
  return [...fleet.values()]
}
