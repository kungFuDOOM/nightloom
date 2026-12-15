import {Matrix4} from 'three'
import {floorplans} from './shop/plan.js'
import {belt,lights} from './shop/lights.js'
import {entrance,works,service} from './shop/entries.js'
import {store} from './shop/store.js'
import {display} from './shop/trade.js'
import {GRADE,STATION_DEPTH,DISTANT,MASS,PRINT,TRIM,HAND,PAPER} from './shop/joinery.js'

const flush=new Matrix4().makeScale(1,1,STATION_DEPTH)
// Window art is part of the building at street distance. The second
// textured pass carries price cards, address tiles and newspapers.
const stages=[
  [DISTANT,212,'solid'],
  [MASS,135,'solid'],
  [PRINT,135,'letter'],
  [TRIM,68,'solid'],
  [HAND,40,'solid'],
  [PAPER,40,'letter']
]

// Approximate close-up triangle counts. A grocer's pyramids of fruit
// cost more than several unadorned shopfronts or a whole row of windows.
function weight(q) {
  switch(q.role) {
    case 'shop':
      if(!q.goods) return 130
      if(q.goods.board) return 250
      return q.front.category==='market' ? 680 : 400
    case 'light':
      if(q.f.arcWidth) return 10
      return q.n*(q.kind==='home' ? 30 : q.kind==='deco' ? 25 : 16)
    case 'stoop': return q.step.n>3 ? 280 : 180
    case 'hall': return q.kind==='deco' ? 270 : 120
    default: return q.role ? 75 : 4
  }
}

// Each frontage belongs to the nearest block corner. Heavy corners split
// once more, in order around the perimeter, at the weighted median.
// Keep each door, its hardware and the paper on the step together.
function sections(p,walls) {
  const all=[],near=[],detail=[]
  const corners=Array.from({length:4},()=>({items:[],cost:0}))
  for(const wall of walls) all.push(wall,...wall.parts)
  for(const item of all) {
    const {f}=item
    const u=item.x??(item.a+item.b)*.5
    const x=f.x+f.nz*u-p.width*.5, z=f.z-f.nx*u-p.depth*.5
    const group=corners[(x>0 ? 1 : 0)+(z>0 ? 2 : 0)]
    group.items.push({item,order:Math.abs(x)-Math.abs(z)})
    group.cost+=weight(item)
  }
  for(const {items,cost} of corners) {
    if(!items.length) continue
    const group=items.map(point=>point.item)
    near.push(group)
    if(cost<=1820) {
      detail.push(group)
      continue
    }
    items.sort((a,b)=>a.order-b.order)
    const first=[],second=[]
    let sum=0
    for(const {item} of items) {
      const scale=weight(item)
      if(2*sum+scale<=cost) first.push(item)
      else second.push(item)
      sum+=scale
    }
    detail.push(first,second)
  }
  return [[all],near,detail]
}

function draw(b,group,stage,district) {
  let current=null
  for(const q of group) {
    if(stage===DISTANT&&(q.role==='light'||q.role==='stoop'||q.role==='service')) continue
    if(q.f!==current) {
      if(current) b.pop()
      current=q.f
      b.push(current.x,GRADE,current.z,current.yaw)
    }
    if(!q.role) {
      belt(b,q,stage)
      continue
    }
    b.push(q.x)
    if(q.byStation) b.push(flush)
    switch(q.role) {
      case 'shop':
        store(b,q,stage)
        if(q.goods) display(b,q,stage)
        break
      case 'light': lights(b,q,stage,district);break
      case 'works': works(b,q,stage);break
      case 'service': service(b,q,stage);break
      default: entrance(b,q,stage)
    }
    if(q.byStation) b.pop()
    b.pop()
  }
  if(current) b.pop()
}

export function shop(p) {
  const walls=floorplans(p)
  if(!walls.length) return
  const district=p.district
  const [all,near,detail]=sections(p,walls)
  for(const [stage,range,layer] of stages) {
    const groups=stage>=HAND ? detail : stage===TRIM ? near : all
    for(const group of groups) p.draw(range,b=>draw(b,group,stage,district),layer)
  }
}
