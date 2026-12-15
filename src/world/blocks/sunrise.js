import { FrontSide } from 'three'
import { Batch, rng } from '../batch.js'
import { tier, chalk } from './sunrise/stone.js'
import { lyra, meridian, buttresses, plumage } from './sunrise/crowns.js'
import { gallery, gardens, lofts } from './sunrise/terraces.js'
import { marquee, playhouse } from './sunrise/marquee.js'
import { arcade, hoist } from './sunrise/arcade.js'
import { register, aerie } from './sunrise/register.js'
import { galleries, balcony, foyer } from './sunrise/galleries.js'
import { recital } from './sunrise/recital.js'
import { veranda } from './sunrise/veranda.js'
import { press } from './sunrise/press.js'

const ground=-19.2
const ochre={kind:'brick',color:0x9e4447}
const biscuit={kind:'ceramic',color:0xc97a4c}
const sienna={kind:'brick',color:0x865051}
const siennaTrim={kind:'stone',color:0xbe8160}
const lime={kind:'stone',color:0xbba090}
const buff={kind:'stone',color:0xd5b79e}
const jade={kind:'brick',color:0x466571}
const enamel={kind:'iron',color:0x739998}

function music(t) {
  const roofs={hall:17.4,attic:25.12,loft:41.17,works:57.11,stage:28.67,patio:57.35,shaft:126.46,club:144.03,deck:152.12}
  const {hall,attic,loft,works,stage,patio,shaft,club,deck}=roofs
  const link={left:1.51,right:17.65,z:158.15,width:4.1,y:(works+patio)*.5}
  tier(t,-2.91,131.39,25.04,23.48,ground,hall,'hall',sienna,siennaTrim,[2])
  tier(t,-3.51,131.18,17.2,14.9,hall,attic,'hall',ochre,biscuit)
  tier(t,-2.31,160.76,26.18,23.28,ground,loft,'loft',jade,enamel,[3])
  tier(t,-5.8,162.1,14.62,13.53,loft,works,'loft',jade,enamel,[],{...link,face:1})
  tier(t,26.63,146,25.32,52.64,ground,stage,'lyra',sienna,biscuit,[1,2])
  const base=tier(t,28.25,143.2,21.2,36.3,stage,patio,'lyra',ochre,biscuit,[],{...link,face:3})
  tier(t,30.12,142,16.8,24.6,patio,shaft,'lyra',ochre,biscuit,[],null,true)
  tier(t,30.12,142,14.16,16.22,shaft,club,'lyra',ochre,biscuit)
  tier(t,30.12,142,11.85,12.15,club,deck,'lyra',biscuit,chalk)
  lyra(t,30.12,142,deck)
  t.cut()
  register(t,roofs,30.12,142,24.6)
  t.cut()
  aerie(t,roofs)
  const east=base.grid[1]
  for(let j=0;j<3;j++) {
    const y=east.floor+(2*j+1)*east.rise
    balcony(t,base.x+base.w/2,y,base.z+(2*j-3)*east.pitch,Math.PI/2,8.48,2.12,j===1,east.head)
  }
  arcade(t,link)
  t.cut()
  hoist(t,8.42,loft,167.27)
  t.cut()
  marquee(t)
  playhouse(t,roofs)
  t.cut()
  gallery(t,30.12,deck,142,11.85,12.15,false)
  t.cut()
  const core=t.b.indexCount
  lofts(t,roofs)
  t.cut()
  t.near()
  recital(t,roofs)
  t.cut()
  veranda(t,roofs)
  press(t,roofs)
  return core
}

function sunriseHouse(t) {
  const roofs={park:29.87,access:83.5,shoulder:150.44,shaft:218.23,deck:248.35}
  const {park,access,shoulder,shaft,deck}=roofs
  tier(t,94,220,54.42,52.42,ground,park,'meridian',lime,chalk,[1,2,3])
  tier(t,94,222.12,45.6,39.34,park,access,'meridian',lime,chalk)
  const base=tier(t,94,220.55,32.42,33.52,access,shoulder,'meridian',buff,chalk)
  tier(t,94,220,23.18,23.48,shoulder,shaft,'meridian',buff,chalk)
  tier(t,94,220,18.72,18.72,shaft,deck,'meridian',{kind:'iron',color:0x446473},chalk)
  meridian(t,94,220,deck)
  t.cut()
  buttresses(t,94,shoulder,220)
  t.cut()
  plumage(t,94,220,roofs)
  t.cut()
  galleries(t,roofs,94,220)
  t.cut()
  foyer(t,94,193.79)
  t.cut()
  const south=base.grid[2]
  for(let j=0;j<4;j++) {
    const y=south.floor+(9+2*j)*south.rise
    balcony(t,base.x-(5-j)*south.pitch,y,base.z-base.d/2,Math.PI,8.27,2.15,j===0,south.head)
  }
  t.cut()
  gallery(t,94,deck,220,18.72,18.72,true)
  t.cut()
  const core=t.b.indexCount
  gardens(t,roofs)
  return core
}

export function sunrise(ctx,atlas,matte,washed,watch) {
  for(const [name,build] of [['Lyra',music],['Meridian',sunriseHouse]]) {
    const b=new Batch(), g=new Batch(), detail=new Batch()
    const batches=matte ? [b,g,detail,matte] : [b,g,detail]
    const walls=[],panes=[]
    const cut=()=>{
      walls.push(b.indexCount)
      panes.push(g.indexCount)
    }
    const levels=[]
    const near=()=>levels.push([ctx.low?135:195,b.indexCount])
    const core=build({ctx,atlas,b,g,detail,matte,washed,batches,cut,near,rand:rng(build===music ? 48405 : 10697)})
    const opts={name,side:FrontSide}
    const facade=b.build(ctx,opts)
    levels.push([ctx.low?210:305,core])
    watch?.(facade,levels,walls)
    const glass=g.build(ctx,{...opts,map:atlas.map,name:name+' windows',shadow:false})
    watch?.(glass,[],panes)
    const street=detail.build(ctx,{...opts,name:name+' street',shadow:false})
    if(watch) {
      watch(street,[[150,0]])
      continue
    }
    street.geometry.computeBoundingSphere()
    const center=street.geometry.boundingSphere.center
    ctx.tick((time,dt,camera)=>{
      street.visible=camera.position.distanceToSquared(center)<150**2
    })
  }
}
