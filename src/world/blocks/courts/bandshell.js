import {asphalt} from '../../street/map.js'
import {gutter,face} from './bandshell/common.js'
import {grove} from './bandshell/grove.js'
import {theater} from './bandshell/theater.js'
import {recital} from './bandshell/recital.js'

const streets={Bandshell:theater,Outpost:grove,Sable:recital}
const directions={'+z':[0,1,0],'+x':[1,0,Math.PI/2],'-z':[0,-1,Math.PI],'-x':[-1,0,-Math.PI/2]}

// Draw against a given lot, with X running to the right as seen from
// inside the lane. Break up the block at each turn of the alley.
export function bandshell(b,list,parts,kit,ctx) {
  const draw=streets[list[0].id]
  if(!draw)return
  const {art,storefronts:{tiles}}=kit
  function wall(name,side,fn) {
    const r=list.find(a=>a.id===name)
    const [nx,nz,yaw]=directions[side],x=r.x+nx*r.w/2,z=r.z+nz*r.d/2
    const w=nx?r.d:r.w
    b.push(x,asphalt,z,yaw)
    art.push(x,asphalt,z,yaw)
    const light=(a,h,d,...args)=>ctx.light(x+nz*a+nx*d,asphalt+h,z-nx*a+nz*d,...args)
    const tile=(key,index,u,v,d,width,h,glow=0,color=0xffffff)=>
      face(art,u,v,d,width,h,{kind:key==='cards'?'paper':'paint',glow,color},tiles[key][index])
    // Stop the gutters at the return where a party wall begins.
    if(side==='+x'&&name==='High note')gutter(b,9.76,6.42,r.seed)
    else if(side==='-x'&&name==='Split peak')gutter(b,12.27,1.43,r.seed)
    else if(side==='+x'&&name==='Ballroom')gutter(b,10.77,1.43,r.seed)
    else gutter(b,0,w,r.seed+nx*3+nz)
    fn({b,w,tile,light,top:r.top-asphalt})
    art.pop()
    b.pop()
    parts.push(b.indexCount)
  }
  draw(wall)
}
