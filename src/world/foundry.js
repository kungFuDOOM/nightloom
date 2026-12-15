import { Batch, rng } from './batch.js'
import { finishes } from './foundry/paint.js'
import { walls } from './foundry/lettering.js'
import { coping } from './foundry/coping.js'
import { elevation } from './foundry/hall.js'
import { ironwork } from './foundry/ironwork.js'
import { creepers } from './foundry/creepers.js'
import { yard } from './foundry/yard.js'
import { postOffice } from './foundry/post.js'
import { attachment } from './attach.js'

const halls=[
  {
    name:'A', bounds:[-16,2,16,25], top:0, floors:4,
    type:0, brick:{color:0x9d564b,kind:'brick'}, stone:{color:0xb28a78,kind:'stone'},
    cap:[.82,.68,.62], tint:0xe4c1b8,
    cuts:[[],[[11.5,14.5]],[[15.7,19.3]],[]], alley:[1,2],
    signs:{2:[1,2,'mark'],3:[2,3,'trim']}, ladders:{0:[1],2:[3]}
  },
  {
    name:'B', bounds:[-16,-29,16,-9], top:0, floors:5,
    type:1, brick:{color:0x895055,kind:'brick'}, stone:{color:0xba9689,kind:'stone'},
    cap:[.82,.72,.68], tint:0xe3caca,
    cuts:[[[12.7,16.3]],[[7.5,10.5]],[],[]], alley:[0,1],
    signs:{0:[7,9,'mill'],2:[1,2,'mark']}, ladders:{0:[2],1:[4],2:[7]}
  },
  {
    name:'D', bounds:[22,-29,40,25], top:-2.55, floors:4,
    type:2, brick:{color:0xaf7055,kind:'brick'}, stone:{color:0xc9a685,kind:'stone'},
    cap:[.76,.72,.69], tint:0xffdaae,
    cuts:[[],[],[],[[9.5,12.5],[39.5,42.5]]], alley:[3],
    signs:{1:[10,12,'mill'],3:[7,8,'trim']}, ladders:{1:[4,14],3:[5,11]}
  }
]

export function foundry(ctx) {
  const trim=new Batch(), painted=new Batch(), aged=new Batch(), rnd=rng(8420)
  const map=finishes()
  const job={trim,painted,aged,rnd,ironwork:new Batch(),leaves:new Batch(),
    fittings:new Batch(),slats:new Batch()}
  const batches=[trim,painted,aged,job.ironwork,job.leaves,job.fittings,job.slats]
  for(const spec of halls){
    const {bounds:[x,z,X,Z],top}=spec
    const w=X-x,d=Z-z
    ctx.solid(x+w/2,(top-19.2)/2,z+d/2,w,19.2+top,d)
    trim.box(x+w/2,top-.16,z+d/2,w-.03,.24,d-.03,{color:0x503644,kind:'tar'})
    trim.box(x+w/2,(top-19.2)/2-.11,z+d/2,w-.39,18.94+top,d-.39,0x291e2e)
    // The four runs are in outward-normal order (+Z,+X,-Z,-X).
    const axes=[[x,Z,w],[X,Z,d],[X,z,w],[x,z,d]]
    for(let side=0;side<4;side++){
      const [a,c,length]=axes[side]
      const yaw=side*Math.PI*.5,cos=Math.round(Math.cos(yaw)),sin=Math.round(Math.sin(yaw))
      job.solid=(u,v,d,w,h,t,tag)=>ctx.solid(a+cos*u+sin*d,top+v,c+cos*d-sin*u,
        side%2?t:w,h,side%2?w:t,{tag})
      job.profile=(u,v,w,h,t)=>ctx.solid(a+cos*u+sin*t/2,top+v,c+cos*t/2-sin*u,
        side%2?t:w,h,side%2?w:t,{tag:'trim',grip:false,roof:false,player:false})
      for(const b of batches) b.push(a,top,c,yaw)
      const layout=elevation(job,spec,side,length)
      ironwork(job,spec,side,layout)
      creepers(job,spec,side)
      const corner=side%2?.34:0
      let start=corner
      for(const [end,next] of [...spec.cuts[side],[length-corner]]){
        coping(job,start,end,spec.cap,spec.tint)
        start=next
      }
      for(const b of batches) b.pop()
    }
  }
  const paving=yard(ctx,aged)
  trim.build(ctx,{name:'Foundry • masonry'})
  painted.build(ctx,{name:'Foundry • coping and windows',map})
  aged.build(ctx,{name:'Foundry • limewash',map:walls(),alphaTest:.57,shadow:false})
  const steel=job.ironwork.build(ctx,{name:'Foundry • steelwork'})
  const leaves=job.leaves.build(ctx,{name:'Foundry • ivy',shadow:false})
  const fittings=job.fittings.build(ctx,{name:'Foundry • dock hardware',shadow:false})
  const slats=job.slats.build(ctx,{name:'Foundry • shutter paint',map:postOffice(),shadow:false})
  near(ctx,paving,fittings,slats,leaves,steel)
}

// The yard's small parts show only near the camera, on the stage.
const near=attachment('foundry yard',(ctx,paving,fittings,slats,leaves,steel)=>{
  ctx.tick((t,dt,camera)=>{
    const p=camera.position
    const range=(p.x-12)**2+(p.z+2)**2+(p.y+8)**2
    paving.visible=range<116**2
    fittings.visible=slats.visible=range<61**2 && p.y<16
    leaves.visible=range<98**2
    steel.visible=range<179**2
  })
})
