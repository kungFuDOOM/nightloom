import {courtyard} from './blocks/details.js'
import {courts} from './blocks/courts.js'
import {custom} from './blocks/builders.js'
import {upperMaterial} from './blocks/bays.js'
import {belts} from './blocks/belts.js'
import {FrontSide} from 'three'
import {Batch} from './batch.js'
import {parcels, facades} from './blocks/sites.js'
import {washes} from './blocks/masonry.js'
import {windows} from './blocks/windows.js'
import {shell, face, trim} from './blocks/relief.js'
import {tanks} from './blocks/tanks.js'
import {fire} from './blocks/fire.js'
import {lettering} from './blocks/type.js'
import {distance} from './blocks/distance.js'
import {polaris} from './blocks/polaris.js'
import {serviceLanes} from './blocks/serviceLanes.js'
import {sunrise} from './blocks/sunrise.js'
import {highnote} from './blocks/highnote.js'
import {kilns} from './blocks/kilns.js'
import {shops} from './blocks/shops.js'
import {pediment,blind} from './blocks/ornament.js'
import {square} from './blocks/square.js'
import {streetView} from './blocks/view.js'
import {afterhours} from './blocks/afterhours.js'
import {matinee} from './blocks/matinee/index.js'

function front(b,f) {
  return b.push(f.x,0,f.z,f.yaw)
}

function lots(ctx,id,list,kit) {
  const {matte,glass,ink,art,washed,atlas,sign,storefronts}=kit
  const b=new Batch()
  const sides=[],roofs=[],parts=[]
  if(id==='-1,1') square(ctx,b)
  for(const r of list) {
    if(custom(ctx,r,b,kit,list,parts,roofs))continue
    b.push(r.x,0,r.z)
    matte.push(r.x,0,r.z)
    shell(ctx,matte,r,washed)
    if(r.belfry) {
      glass.push(r.x,0,r.z)
      highnote(ctx,r,b,glass,atlas)
      glass.pop()
    } else {
      const pending=[]
      tanks(b,r,ctx,pending,matte)
      roofs.push({r,pending})
    }
    matte.pop()
    b.pop()
    parts.push(b.indexCount)
    for(const f of facades(r,list)) {
      sides.push(f)
      face(front(b,f),front(matte,f),front(glass,f),f,washed,atlas)
      pediment(ctx,b,f)
      belts(b,f,glass,atlas,ctx)
      courtyard(ctx,b,f)
      if(f.letter) {
        sign(b,front(ink,f),f,ctx)
        ink.pop()
      }
      if(f.store) {
        storefronts.front(b,front(art,f),f,ctx)
        art.pop()
      }
      b.pop()
      matte.pop()
      glass.pop()
      parts.push(b.indexCount)
      kit.panes.push(glass.indexCount)
    }
  }

  // Keep each block in one vertex buffer, with the narrowest profiles
  // and smallest ironwork last. A distant view can skip the tail.
  const skyline=b.indexCount
  for(const f of sides) {
    if (!f.details) continue
    fire(front(b,f),f,ctx)
    b.pop()
    parts.push(b.indexCount)
  }
  courts(id,b,list,parts,kit,ctx)
  const avenues=b.indexCount
  for(const {r,pending} of roofs) {
    b.push(r.x,0,r.z)
    for(const draw of pending) draw()
    b.pop()
    parts.push(b.indexCount)
  }
  for(const f of sides) {
    trim(front(b,f),f)
    blind(b,f)
    b.pop()
    parts.push(b.indexCount)
  }
  const mesh=b.build(ctx,{name:'Brooklyn '+id,side:FrontSide})
  kit.watch(mesh,[[145,avenues],[218,skyline]],parts)
}

export function blocks(ctx) {
  const atlas=windows(ctx.low), washed=washes(ctx.low), signs=lettering(ctx.low), storefronts=shops(ctx.low)
  const matte=new Batch(), glass=new Batch(), ink=new Batch(), art=new Batch()
  const watch=streetView(ctx)
  const kit={upper:new Batch(),panes:[],matte,glass,ink,art,washed,atlas,sign:signs.sign,storefronts,watch}
  for(const [id,list] of parcels()) {
    lots(ctx,id,list,kit)
  }
  sunrise(ctx,atlas,matte,washed,watch)
  kilns(ctx,atlas,matte,washed,watch)
  polaris(ctx,atlas,storefronts,watch)
  serviceLanes(ctx,watch)
  afterhours(ctx,watch)
  matinee(ctx,watch)
  kit.upper.build(ctx,{name:'Upper storeys',material:upperMaterial(ctx)})
  matte.build(ctx,{name:'Brooklyn masonry',map:washed.map,side:FrontSide})
  watch(glass.build(ctx,{name:'Brooklyn rooms',map:atlas.map,shadow:false,side:FrontSide}),[],kit.panes)
  art.build(ctx,{name:'Storefronts',map:storefronts.map,shadow:false,side:FrontSide})
  ink.build(ctx,{name:'Painted letters',map:signs.map,side:FrontSide,
    shadow:false,transparent:true,alphaTest:.02,depthWrite:false})
  distance(ctx,atlas,washed,storefronts.tiles)
}
