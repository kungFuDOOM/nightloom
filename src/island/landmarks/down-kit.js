// Tools for the downtown landmarks: the city's own facade system (the lit
// rooms, glazing and brush marks of its towers, through the island's shared
// wall material) on faces of any outline, plain painted masonry and metal
// in the same colours, and collision boxes in the registry's form.
//
// A face is a quad of four points with its own window grid: windows keep
// their width as a face narrows, so a tapering or triangular face (give
// the same point twice) is glazed like a straight one.
import {BufferAttribute} from 'three'
import {Batch} from '../../world/batch.js'
import {openings} from '../style.js'

export {Batch}

export function landmarkKit() {
  const walls = new Batch(), solid = new Batch()
  const coat = [], grid = [], house = [], family = []
  // a, b along the bottom (left to right seen from outside), c, d along the
  // top (right to left); width and height the face's size in metres;
  // uv the corners' place on that rectangle (default the full rectangle).
  function face(a,b,c,d,{type='glass',color=0x6f8fa8,width,height,seed=7,blank=false,tint=[1,1,1,0],key=seed,
    uv=[[0,0],[1,0],[1,1],[0,1]],storey,pitch,kind}={}) {
    const [atlas,w,h,xf,yf,surface] = openings[type]
    const cols = Math.max(1,Math.round(width/(pitch ?? w))), rows = Math.max(1,Math.round(height/(storey ?? h)))
    walls.quad(a,b,c,d,{color,kind:kind ?? surface},uv)
    for (let i = 0; i < 4; i++) {
      coat.push(...tint)
      grid.push(cols,rows,xf,yf)
      house.push(blank ? -1 : atlas,seed%2371,width,height)
      family.push(key%17,key%31)
    }
  }
  // A straight wall from (x0,z0) to (x1,z1), seen from its outside on the
  // right of that run, from y0 to y1.
  function wall(x0,z0,x1,z1,y0,y1,options={}) {
    const width = Math.hypot(x1-x0,z1-z0)
    face([x0,y0,z0],[x1,y0,z1],[x1,y1,z1],[x0,y1,z0],{width,height:y1-y0,...options})
  }
  function geometry() {
    const g = walls._count ? walls.geometry() : null
    if (g) {
      g.setAttribute('coat',new BufferAttribute(new Float32Array(coat),4))
      g.setAttribute('bay',new BufferAttribute(new Float32Array(grid),4))
      g.setAttribute('house',new BufferAttribute(new Float32Array(house),4))
      g.setAttribute('family',new BufferAttribute(new Float32Array(family),2))
    }
    return {walls:g,solid:solid._count ? solid.geometry() : null}
  }
  return {walls,solid,face,wall,geometry}
}

// Registry items for a kit: walls in the island's window material, the
// rest in its painted trim.
export function items(kit,{shadow=true}={}) {
  const {walls,solid} = kit.geometry()
  const list = []
  if (walls) list.push({geometry:walls,material:'walls',shadow})
  if (solid) list.push({geometry:solid,material:'trim',shadow})
  return list
}

// A rim strip: steel on a named tower's corner that the island's air
// (look/keep.js) turns into the sun's hard line when it stands on the sun's
// side of the outline with the sun behind. Its colour is the signal, so it
// is used for nothing else. Lit at a glow of 1, it reaches the air as it is.
export const RIM = {color:0xff8000,kind:'stone',glow:1}

// Rim strips along edges [[a, b], ...] (world points), and up the four
// corners of a local rectangle [l, n, r, f] from y0 to y1.
export function rims(S,edges,radius = 1.3) {
  for (const [a,b] of edges) S.rod(a,b,radius,RIM,3,radius,false)
}
export function rimCorners(S,at,[l,n,r,f],y0,y1,radius = 1.3) {
  rims(S,[[l,n],[r,n],[r,f],[l,f]].map(([x,z]) => { const [wx,wz] = at(x,z); return [[wx,y0,wz],[wx,y1,wz]] }),radius)
}

// Boxes as the registry takes them: [x, y, z, w, h, d, yaw, r].
export const box = (x,y,z,w,h,d,yaw=0) => [x,y,z,w,h,d,yaw,0]
export const pillar = (x,y,z,r,h) => [x,y,z,2*r,h,2*r,0,r]

// A plan polygon's points turned by yaw about a centre.
export function turn(cx,cz,yaw) {
  const c = Math.cos(yaw), s = Math.sin(yaw)
  return (x,z) => [cx+c*x+s*z,cz-s*x+c*z]
}
