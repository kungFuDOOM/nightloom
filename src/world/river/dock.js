import {DoubleSide,Matrix4} from 'three'
import {Batch} from '../batch.js'
import {watch} from '../bridge/visibility.js'
import {crane} from './dock/crane.js'
import {quay,slip} from './dock/quay.js'
import {cargoWharf} from './dock/working.js'
import {freight} from './dock/freight.js'
import {dockPrint,ink,setPrintUV} from './dock/press.js'
import {loft} from './dock/loft.js'
import {taxi} from './dock/taxi.js'
import {park} from './dock/park.js'
import {club,yacht} from './dock/club.js'
import {paint} from './dock/shop.js'
import {tug} from './boats.js'
import {launch} from './launch.js'

function portal(ctx,b,n,edge=quay) {
  edge(ctx,b,n,-34,4,-165,'07')
  slip(ctx,b,n,-3,-165)
  crane(ctx,b,n)
  cargoWharf(ctx,b,n)
}

// What the city's piers carry, by name. Each draws its own quay first
// through edge (quay.js quay()).
export const works={portal,freight,loft,taxi,park,club}

// The city's piers: what each carries, and within what radius of its
// place its detail is shown.
export const PIERS=[
  {draw:'portal',name:'Pier 07 • portal works',x:-15,z:-150,radius:177},
  {draw:'freight',name:'Pier 12 • freight',x:-328,z:-173,radius:136},
  {draw:'loft',name:'Pier 19 • sail loft',x:-657,z:-165,radius:169},
  {draw:'taxi',name:'Pier 04 • river taxi',x:202,z:-153,radius:153},
  {draw:'park',name:'Pier 02 • bandstand',x:530,z:-161,radius:159},
  {draw:'club',name:'Pier 01 • marina',x:760,z:-169,radius:177}
]

// ctx as seen from a frame turned about the vertical and moved (m, a
// Matrix4 read at each call): the colliders, contact shadows and lights
// of what is drawn in it land where the frame puts them.
export function framed(ctx,m) {
  const at=(x,y,z)=>{
    const e=m.elements
    return [e[0]*x+e[8]*z+e[12],y+e[13],e[2]*x+e[10]*z+e[14]]
  }
  const turn=()=>Math.atan2(m.elements[8],m.elements[0])
  const prop=who=>({tag:'prop',grip:false,roof:false,camera:who!=='player',player:who!=='camera'})
  return {...ctx,
    solid:(x,y,z,w,h,d,o={})=>ctx.solid(...at(x,y,z),w,h,d,{...o,yaw:(o.yaw||0)+turn()}),
    box:(x,y,z,w,h,d,who)=>ctx.solid(...at(x,y,z),w,h,d,{...prop(who),yaw:turn()}),
    disc:(x,y,z,r,h,who)=>ctx.solid(...at(x,y,z),r*2,h,r*2,{...prop(who),r}),
    contact:(x,y,z,w,d,alpha,yaw=0)=>ctx.contact?.(...at(x,y,z),w,d,alpha,yaw+turn()),
    light:(x,y,z,...rest)=>ctx.light?.(...at(x,y,z),...rest)}
}

// A pier of another map, into the print and detail batches as the city's
// are drawn: a quay its own width and length, turned into place by at (a
// Matrix4 taking the quay's frame, its root at z -135 and its head
// toward -z, to the map), and on its head, when draw names one of works,
// what that pier carries, its own quay left out. print: the deck and walls
// in the freight pier's markings; moor: yachts alongside, [x, z, length,
// mast, colour] in the quay's frame; craft: the harbour's own boats tied
// up, [kind, x, z, yaw], kind 'tug', 'workboat' or 'launch'.
export function berth(ctx,b,n,{at,width,length,label,draw,print=false,moor=[],craft=[]}) {
  const m=at.clone(), c=framed(ctx,m), water=-135-length
  b.push(m)
  n.push(m)
  quay(c,b,n,-width/2,width/2,water,label,undefined,print?ink:undefined)
  for(const [x,z,size,mast,color] of moor)yacht(c,b,n,x,z,size,mast,paint(color))
  for(const [kind,x,z,yaw] of craft)moored(c,n,kind,x,z,yaw)
  if(works[draw]) {
    let moved=false
    works[draw](c,b,n,(_c,_b,_n,left,right,own)=>{
      // Its head on the quay's head, on its middle.
      const shift=new Matrix4().makeTranslation(-(left+right)/2,0,water-own)
      m.multiply(shift)
      b.push(shift)
      n.push(shift)
      moved=true
    })
    if(moved) {
      b.pop()
      n.pop()
    }
  }
  n.pop()
  b.pop()
}

// A tug, a workboat or the maintenance launch lying at the water.
export function moored(ctx,n,kind,x,z,yaw) {
  const c=Math.cos(yaw), s=Math.sin(yaw)
  n.push(x,-22.2,z,yaw)
  if(kind==='launch') {
    for(const o of launch(n,false))
      ctx.solid(x+c*o.x+s*o.z,o.y-22.2,z-s*o.x+c*o.z,o.w,o.h,o.d,{tag:o.tag||'vessel',grip:o.grip??true,yaw:yaw+(o.yaw||0)})
  } else {
    tug(n,kind==='workboat',false)
    ctx.solid(x,-19.6,z,27,6,8.6,{tag:'vessel',grip:true,yaw})
  }
  n.pop()
}

// The materials of the piers' print and their detail, as the city's are
// made (more: another map's own options, its air).
export function pierMaterials(ctx,map,more={}) {
  const make=options=>ctx.material({side:DoubleSide,opacity:1,transparent:false,depthWrite:true,...options,...more})
  return {print:make({name:'Brooklyn • piers',map,alphaTest:0}),detail:make({name:'Pier detail',alphaTest:.42})}
}

export function dock(ctx,records=PIERS) {
  if (!ctx.crossing) return
  const horizon=new Batch()
  function pier(draw,name,x,z,radius) {
    const detail=new Batch()
    draw(ctx,horizon,detail)
    const mesh=detail.build(ctx,{name})
    mesh.userData.noReflect=true
    ctx.tick((t,dt,camera)=>{
      const p=camera.position
      mesh.visible=(p.x-x)**2+(p.z-z)**2+p.y**2<radius**2
    })
  }
  for(const {draw,name,x,z,radius} of records)pier(works[draw],name,x,z,radius)
  const piers=horizon.build(ctx,{name:'Brooklyn • piers',map:dockPrint(ctx.low),alphaTest:0})
  setPrintUV(piers.geometry)
  watch(ctx,piers)
}
