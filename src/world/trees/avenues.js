import { Color, Frustum, Matrix4, Sphere, Vector3 } from 'three'
import { rng } from '../batch.js'
import { parkTrees } from '../borough/parks/locations.js'
import { parkGrove } from '../downtown/park/plan.js'
import { heightsGrove } from '../heights/plan.js'
import { manhattanPits } from '../manhattan/fixtures/curbs.js'
import { wharfTrees } from '../manhattan/wharf/layout.js'
import { dockTrees } from '../river/dock/grove.js'
import { walkY } from '../street/map.js'
import { nearby, studies } from './specimens.js'
import { avenueRange, coreRange, distant, overlap, transition } from './profiles.js'

// Seed rows together. Old coppery crowns by the foundries, slimmer bays
// of red and amber among the glass towers, cooler trees on campus.
const districts = [
  {forms:[2,3,5,6], colors:[4,0,3,1], height:15},
  {forms:[0,1,4,6], colors:[1,2,0,0], height:18},
  {forms:[0,5,4,7], colors:[4,0,1,2], height:16},
  {forms:[1,2,4,7], colors:[0,0,2,3], height:18},
  {forms:[0,2,5,6], colors:[5,4,0,1], height:17}
]

// Plant a whole frontage at a time. Trees along the old waterfront keep
// more air between the boughs. Inland, alternate the scarlet and saffron
// bands at the theatre corners, with lighter greens among the glass.
const island = [
  {forms:[14,2,14,3], colors:[1,9,4,0], height:13.6},
  {forms:[15,4,12,15], colors:[8,4,5,7], height:18.8},
  {forms:[12,1,12,15], colors:[7,0,7,1], height:16.7},
  {forms:[13,6,13,15], colors:[6,2,6,9], height:16.1},
  {forms:[13,12,4,13], colors:[7,0,7,1], height:15.6}
]
function manhattan(add) {
  for (const [x,z,dx,dz,y] of manhattanPits()) {
    const k = Math.round((x+873)/118), n = Math.round((-739-z)/96)
    const row = n<2 ? 0 : k<5 ? 1 : k<10 ? 2 : 3+((k+n+dx)&1)
    const {forms,colors,height} = island[row]
    const group = rng(k*12631+n*4391+dx*733+dz*1907)
    const place = Math.round(((x+873-k*118)*dz-(z+739+n*96)*dx)/18+(dx ? .5 : 0))
    const r = rng(x*5701+z*7841)
    const id = forms[(Math.floor(group()*4)+place)&3]
    const hue = colors[(Math.floor(group()*4)+(r()<.26 ? 1 : 0))&3]
    const yaw = Math.atan2(dx,dz)+(r()-.5)*.073
    add(id,x,y,z,yaw,height-3+r()*6,.83+r()*.31,.82+r()*.21,hue,.93+r()*.18,.02)
  }
}

function plant(ctx,models,pits,hues) {
  const trees = []
  const scale = new Vector3()
  function add(id,x,y,z,yaw,height,width,depth,hue,light,grate=0) {
    const {size,box,radius,fork} = models[id]
    scale.set(width,height/size.y,depth)
    const matrix = new Matrix4().makeRotationY(yaw).scale(scale).setPosition(x,y,z)
    const bounds = box.getBoundingSphere(new Sphere()).applyMatrix4(matrix)
    bounds.radius += .8
    const color = new Color().fromArray(hues[hue]).multiplyScalar(light)
    trees.push({index:trees.length,model:id,matrix,color,bounds,start:avenueRange})
    const trunk = radius*Math.max(scale.x,scale.z)*1.19
    const rise = fork*scale.y
    ctx.disc(x,y+rise*.5,z,trunk,rise)
    ctx.contact(x,y+grate,z,.4+trunk,.36+trunk,.59)
  }
  for (const [x,z,dx,dz] of pits) {
    const k = Math.round((x-12)/82), n = Math.round((z+2)/74)
    const district = n<=7 ? (k<0 ? 0 : 1) : k<-2 ? 2 : k<5 ? 3 : 4
    const {forms,colors,height} = districts[district]
    const group = rng(1821*k+9123*n+dx*109+dz*760)
    const r = rng(3793*x+11867*z)
    const place = Math.floor((dz*x-dx*z)/11)
    const id = forms[(Math.floor(group()*4)+place)&3]
    const hue = colors[(Math.floor(group()*4)+(r()<.31 ? 1 : 0))&3]
    const yaw = Math.atan2(dx,dz)+(r()-.5)*.03
    add(id,x,walkY,z,yaw,height-4+r()*8,.78+r()*.47,.74+r()*.22,hue,.9+r()*.21)
  }
  function open([x,z,h=16,d=h*.62,hue,y=walkY,yaw],grate=0) {
    const r = rng(x*5089+z*7901)
    const id = 8+Math.floor(r()*4), {size} = models[id]
    const span = d/Math.max(size.x,size.z)
    add(id,x,y,z,yaw??r()*6.28,h,span,span,hue??Math.floor(r()*6),.92+r()*.22,grate)
  }
  for (const tree of parkTrees()) open(tree)
  if (ctx.crossing===true) {
    manhattan(add)
    for (const tree of wharfTrees()) open(tree,tree[1]<-662 ? .033 : 0)
    for (const tree of dockTrees()) open(tree)
  }
  for (const tree of parkGrove()) open(tree)
  for (const tree of heightsGrove()) open(tree)
  return trees
}

// The core streets have individually grown trees. Beyond three hundred
// metres keep their silhouette, tilt and colour using the same elevations.
function match(trees,models,ends,boxes) {
  const size = new Vector3(), offset = new Vector3(), scale = new Vector3()
  for (const [i,{pit,color,cover}] of ends.entries()) {
    const [x,z,dx,dz] = pit
    const bounds = boxes[i].clone().expandByScalar(-.7)
    bounds.getSize(size)
    bounds.getCenter(offset)
    const width = dx ? size.z : size.x, depth = dx ? size.x : size.z
    const lean = ((offset.x-x)*dz-(offset.z-z)*dx)/width
    let model = 0, best = Infinity
    for (let j=0;j<8;j++) {
      const candidate = models[j]
      const center = candidate.box.min.x/candidate.size.x+.5
      const score = Math.abs(center-lean)*3+Math.abs(cover-candidate.cover)*.23+
        Math.abs(width/size.y-candidate.size.x/candidate.size.y)
      if (score<best) {
        best = score
        model = j
      }
    }
    const drawing = models[model]
    scale.set(width,size.y,depth).divide(drawing.size)
    const matrix = new Matrix4().makeRotationY(Math.atan2(dx,dz)).scale(scale).setPosition(x,walkY,z)
    const sphere = drawing.box.getBoundingSphere(new Sphere()).applyMatrix4(matrix)
    sphere.radius += .8
    trees.push({index:trees.length,model,matrix,color,bounds:sphere,start:coreRange})
  }
}

export function avenues(ctx,pits,palette,ends,boxes) {
  const expanded = ctx.borough===true
  const models = studies(palette.grow,expanded,ctx.crossing===true)
  const trees = expanded ? plant(ctx,models,pits,palette.hues) : []
  const capacity = trees.length
  const updateNear = expanded ? nearby(ctx,models,palette,capacity,transition(avenueRange)) : null
  match(trees,models,ends,boxes)
  const updateFar = distant(ctx,models,trees,palette,capacity)
  const close = [], far = []
  const view = new Frustum(), vp = new Matrix4()
  ctx.tick((t,dt,camera)=>{
    view.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    close.length = far.length = 0
    let changedNear = false, changedFar = false
    for (const tree of trees) {
      const {bounds} = tree
      let near = false, away = false
      if (view.intersectsSphere(bounds)) {
        const d = bounds.center.distanceTo(camera.position)
        if (tree.index<capacity && d-bounds.radius<avenueRange+overlap) {
          near = true
          close.push(tree)
        }
        if (d+bounds.radius>tree.start) {
          away = true
          far.push(tree)
        }
      }
      if (tree.near!==near) changedNear = true
      if (tree.away!==away) changedFar = true
      tree.near = near
      tree.away = away
    }
    if (changedNear && updateNear) updateNear(close)
    if (changedFar) updateFar(far)
  })
}
