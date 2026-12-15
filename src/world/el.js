import { Box3, DoubleSide, Frustum, InstancedMesh, Matrix4, Mesh } from 'three'
import { Batch } from './batch.js'
import { line, bents, west, east, schedule, along } from './el/plan.js'
import { bay, lastBent } from './el/steel.js'
import { barns } from './el/barns.js'
import { model } from './rail/train.js'
import { overlays } from './rail/overlay.js'

export const bounds = {
  left: west-60, right: east+60, near: line.z-12, far: line.z+12, ceiling: 12
}

// The same bay is instanced along the whole line at three levels of detail.
// Every bay starts at the coarse level so the first shadow bake sees it all.
function instances(ctx, material, level, name, shadow, plan) {
  const b = new Batch()
  bay(b,level)
  const end = new Batch()
  lastBent(end,level)
  const poses = plan.poses
  const mesh = new InstancedMesh(b.geometry(),material,poses.length)
  const cap = new InstancedMesh(end.geometry(),material,plan.caps.length)
  mesh.name = cap.name = name
  mesh.castShadow = cap.castShadow = shadow
  mesh.frustumCulled = false
  poses.forEach((pose,i) => mesh.setMatrixAt(i,pose))
  plan.caps.forEach((pose,i) => cap.setMatrixAt(i,pose))
  if (plan.caps.length > 1) cap.frustumCulled = false
  ctx.scene.add(mesh,cap)
  const shown = new Uint8Array(poses.length).fill(level === 1 ? 1 : 0)
  mesh.count = level === 1 ? poses.length : 0
  return levels => {
    let changed = false
    for (let i = 0; i < poses.length; i++) {
      const on = levels[i] === level ? 1 : 0
      if (shown[i] !== on) {
        shown[i] = on
        changed = true
      }
    }
    if (plan.caps.length === 1) cap.visible = levels.at(-1) === level
    else {
      // A map's lines each end at a cap: those at this level.
      let k = 0
      plan.last.forEach((bay,i) => { if (levels[bay] === level) cap.setMatrixAt(k++,plan.caps[i]) })
      if (cap.count !== k || k) cap.instanceMatrix.needsUpdate = true
      cap.count = k
      cap.visible = k > 0
    }
    if (!changed) return
    let n = 0
    for (let i = 0; i < poses.length; i++) if (shown[i]) mesh.setMatrixAt(n++,poses[i])
    mesh.count = n
    mesh.visible = n > 0
    if (n) mesh.instanceMatrix.needsUpdate = true
  }
}

// The deck is one walking surface. Each truss is a wall with a top chord
// to stand on; below the girders only the columns reach the street.
function collisions(ctx) {
  const {z, under, deck, truss, columns} = line
  const rail = {tag:'rail'}, wall = {tag:'rail', roof:false}
  for (let i = 0; i < bents.length-1; i += 4) {
    const a = bents[i], c = bents[Math.min(i+4,bents.length-1)], x = (a+c)*.5, w = c-a
    ctx.solid(x,deck-.25,z,w,.5,2*truss,rail)
    for (const s of [-1,1]) {
      ctx.solid(x,(under-.05)*.5,z+s*truss,w,-.05-under,.52,rail)
    }
  }
  for (const x of bents) {
    ctx.solid(x,under+.8,z,1.0,1.6,2*columns+1.4,wall)
    for (const s of [-1,1]) {
      ctx.solid(x,(-19.2+under)*.5,z+s*columns,.9,under+19.2,.9,wall)
      ctx.box(x,-18.63,z+s*columns,1.34,1.14,1.28)
    }
  }
}

// A map's lines: the same pieces, each turned to its bay.
function turned(ctx, plan) {
  const {under, deck, truss, columns} = line
  for (const p of plan.lines) {
    for (const b of p.bays) {
      const x = b.x+b.ux*b.length*.5, z = b.z+b.uz*b.length*.5
      ctx.solid(x,deck-.25,z,b.length,.5,2*truss,{tag:'rail',yaw:b.yaw})
      for (const s of [-1,1])
        ctx.solid(x-b.uz*s*truss,(under-.05)*.5,z+b.ux*s*truss,b.length,-.05-under,.52,{tag:'rail',yaw:b.yaw})
    }
    p.bents.forEach((q,i) => {
      const {yaw,ux,uz} = p.bays[Math.min(i,p.bays.length-1)]
      ctx.solid(q.x,under+.8,q.z,1.0,1.6,2*columns+1.4,{tag:'rail',roof:false,yaw})
      for (const s of [-1,1]) {
        const x = q.x-uz*s*columns, z = q.z+ux*s*columns
        ctx.solid(x,(-19.2+under)*.5,z,.9,under+19.2,.9,{tag:'rail',roof:false,yaw})
        ctx.solid(x,-18.63,z,1.34,1.14,1.28,{tag:'prop',grip:false,roof:false,yaw})
      }
    })
  }
}

function trains(ctx, plan) {
  const map = ctx.carriagePaint
  if (!map) return
  const options = {dynamic:true, shadow:false, side:DoubleSide, alphaTest:.48, depthWrite:true, opacity:1}
  const steel = ctx.material({...options,map})
  const layers = []
  const shapes = [model(0,false,line.floor),model(1,false,line.floor)]
  const running = plan.schedule(0).map(({line:service}) => {
    const shape = shapes[service]
    const {geometry,cull} = shape.select()
    const body = new Mesh(geometry,steel)
    body.name = 'Inland El • carriage'
    body.visible = false
    body.userData.dynamic = true
    body.position.y = line.floor
    ctx.scene.add(body)
    const far = new InstancedMesh(shape.far,steel,1)
    far.name = 'Inland El • distant carriage'
    far.visible = far.frustumCulled = false
    far.userData.dynamic = true
    ctx.scene.add(far)
    return {body,far,cull,slot:layers.push(shape)-1}
  })
  const effects = overlays(ctx,map,layers,line.floor,'Inland El')
  const frustum = new Frustum(), clip = new Matrix4(), box = new Box3(), at = new Matrix4()
  let frame = -1, boxes = []
  ctx.inlandTrains = t => {
    if (t !== frame) {
      frame = t
      boxes = plan.schedule(t)
    }
    return boxes
  }
  ctx.tick((t,dt,camera) => {
    const p = camera.position
    effects.clear()
    frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const crowd = ctx.quality?.crowd ?? 1
    for (const [i,train] of ctx.inlandTrains(t).entries()) {
      const {body,far,cull,slot} = running[i]
      body.visible = far.visible = false
      if (!train.inside) continue
      const {x,z,w} = train
      // On a map's turned line, measured along and across the train.
      const ux = train.ux ?? 1, uz = train.uz ?? 0, turn = train.ux !== undefined
      const along = turn ? (p.x-x)*ux+(p.z-z)*uz : x-p.x, across = turn ? (p.z-z)*ux-(p.x-x)*uz : z-p.z
      const dx = Math.max(0,Math.abs(along)-w*.5)
      const d2 = dx*dx+across**2+(p.y-line.floor)**2
      if (d2 < (128*crowd)**2) {
        if (cull(x,z,box,frustum,p,ux,uz)) {
          body.position.set(x,line.floor,z)
          if (turn) body.rotation.y = train.yaw
          body.visible = true
          // The window pass draws trains square to the city's grid only.
          if (Math.abs(across) > 1.484 && (!turn || Math.abs(uz) < .01)) effects.glass(slot,x,z,0)
        }
      } else {
        const hx = w*.5*Math.abs(ux)+1.63*Math.abs(uz), hz = 1.63*Math.abs(ux)+w*.5*Math.abs(uz)
        box.min.set(x-hx,line.floor,z-hz)
        box.max.set(x+hx,line.floor+3.7,z+hz)
        if (frustum.intersectsBox(box)) {
          if (turn) far.setMatrixAt(0,at.makeRotationY(train.yaw).setPosition(x,line.floor,z))
          else far.setMatrixAt(0,at.makeTranslation(x,line.floor,z))
          far.instanceMatrix.needsUpdate = true
          far.visible = true
        }
      }
    }
  })
}

// The city's own line, straight along its cross street.
function city() {
  return {
    poses:bents.slice(0,-1).map(x => new Matrix4().makeTranslation(x,0,line.z)),
    caps:[new Matrix4().makeTranslation(east,0,line.z)],
    schedule,
    boxes:() => bents.slice(0,-1).map((x,i) => {
      const box = new Box3()
      box.min.set(x,-19.3,line.z-8)
      box.max.set(bents[i+1],0,line.z+8)
      return box
    }),
    build(ctx) {
      barns(ctx)
      collisions(ctx)
    }
  }
}

// A map's own lines (el/plan.js along): every bay of every line in the same
// instanced meshes, a cap and a barn at each line's ends.
function map(lines) {
  const bays = lines.flatMap(p => p.bays)
  const last = []
  for (const p of lines) last.push((last.at(-1) ?? -1)+p.bays.length)
  return {
    lines, last,
    poses:bays.map(b => new Matrix4().makeRotationY(b.yaw).setPosition(b.x,0,b.z)),
    caps:lines.map(p => { const e = p.ends[1]; return new Matrix4().makeRotationY(e.yaw).setPosition(e.x,0,e.z) }),
    schedule:t => lines.flatMap(p => p.trains(t)),
    boxes:() => bays.map(b => {
      const box = new Box3(), ex = b.x+b.ux*b.length, ez = b.z+b.uz*b.length, nx = -b.uz*8, nz = b.ux*8
      box.min.set(Math.min(b.x,ex)-Math.abs(nx),-19.3,Math.min(b.z,ez)-Math.abs(nz))
      box.max.set(Math.max(b.x,ex)+Math.abs(nx),0,Math.max(b.z,ez)+Math.abs(nz))
      return box
    }),
    build(ctx) {
      barns(ctx,lines.flatMap(p => p.ends))
      turned(ctx,this)
    }
  }
}

// lines: a map's own polylines, [[x, z, ...], ...], in place of the city's
// line (which needs ctx.borough). The paint the trains wear is the rail's.
export function el(ctx, lines) {
  if (!lines && ctx.borough !== true) return
  const plan = lines ? map(along(lines)) : city()
  const material = ctx.material({})
  const near = instances(ctx,material,2,'Inland El • steel detail',false,plan)
  const mid = instances(ctx,material,1,'Inland El • steel',true,plan)
  const far = instances(ctx,material,0,'Inland El • girders',false,plan)
  plan.build(ctx)
  trains(ctx,plan)
  const boxes = plan.boxes()
  const levels = new Uint8Array(boxes.length+1)
  const frustum = new Frustum(), clip = new Matrix4()
  ctx.tick((_t,_dt,camera) => {
    frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const p = camera.position, detail = ctx.quality?.detail ?? 1
    for (let i = 0; i < boxes.length; i++) {
      const d = frustum.intersectsBox(boxes[i]) ? boxes[i].distanceToPoint(p) : Infinity
      levels[i] = d < 55*detail ? 2 : d < 320*detail ? 1 : d < Infinity ? 0 : 3
    }
    levels[boxes.length] = levels[boxes.length-1]
    near(levels)
    mid(levels)
    far(levels)
  })
}
