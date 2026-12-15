import { Batch, rng } from './batch.js'
import { frame } from './tank/frame.js'
import { service } from './tank/service.js'
import { vessel } from './tank/vessel.js'
import { plumbing } from './tank/plumbing.js'

const tanks = [
  {x:-9.4,y:0,z:6.7,r:2.415,s:1.937,deck:3.81,eave:8.31,rise:1.565,round:false},
  {x:34,y:-2.55,z:18,r:2.15,s:1.395,deck:4.60,eave:8.72,rise:.676,round:true}
]

function landings(ctx,cfg) {
  const {x,y,z,r,deck,eave,rise,round} = cfg
  const drum = (bottom,top,radius) =>
    ctx.solid(x,y+(bottom+top)/2,z,2*radius,top-bottom,2*radius,{tag:'tank',r:radius})
  if (round) {
    drum(deck-1.01,deck-.033,1.26)
    drum(deck-.033,deck+.274,r+.35)
  } else {
    ctx.solid(x,y+deck-.237,z,5.15,.474,5.15,{tag:'platform'})
  }
  drum(round ? deck+.274 : deck,eave+.094,r+.044)
  // Low concentric steps follow the roof pitch up to the central vent.
  const rings = round ? 4 : 8
  const step = (rise-.094-.038)/rings
  // The avatar's footprint overlaps a step .35 m before its center reaches it.
  // Inset each edge to keep the shoes on the pitched metal between steps.
  const footprint = .35
  const run = step*(r-.138)/(rise-.094)
  for (let i=0;i<rings;i++) {
    const base = eave+.094+step*i
    drum(base,base+step,r+.212-run*(i+.5)-footprint)
  }
  drum(eave+rise-.038,eave+rise+.186,.501-footprint)
}

export function tank(ctx) {
  for (const cfg of tanks) {
    const b = new Batch().push(cfg.x,cfg.y,cfg.z)
    const random = rng(cfg.round ? 643 : 173)
    frame(ctx,b,cfg,random)
    vessel(ctx,b,cfg,random)
    service(ctx,b,cfg)
    plumbing(ctx,b,cfg,random)
    landings(ctx,cfg)
    b.pop().build(ctx,{name:cfg.round?'Garden cistern':'Studio cistern'})
  }
}
