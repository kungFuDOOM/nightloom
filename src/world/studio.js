import { Batch, rng } from './batch.js'
import { surfaces, panel, paperMotion } from './studio/surfaces.js'
import { crown, access, rear, lights } from './studio/masonry.js'
import { workbench, finishing } from './studio/atelier.js'
import { spill } from './studio/spill.js'

// Each elevation has local +Z out of the wall. The mural runs from the roof
// surface to the underside of the copper cap, around the corner from the steps.
export function studio(ctx) {
  const b = new Batch(), print = new Batch(), papers = new Batch(), random = rng(78113)
  const sides = [
    [4.7, 0, 3.85, -Math.PI / 2, 'entry', 3.35, access],
    [11.3, 0, 3.85, Math.PI, 'back', 6.6, rear],
    [11.3, 0, 7.2, Math.PI / 2, 'nook', 3.35, workbench]
  ]
  ctx.solid(8, 1.825, 5.525, 6.8, 3.65, 3.55)
  ctx.contact(8, 0, 5.52, 4.48, 2.81, .65)
  crown(b, random)
  for (const [x, y, z, yaw, key, w, details] of sides) {
    b.push(x, y, z, yaw)
    print.push(x, y, z, yaw)
    panel(print, key, w / 2, 1.7, 0, w, 3.4, {kind:'brick', color:key === 'back' ? 0xb8bed9 : 0xffffff})
    b.box(w / 2, .081, .018, w + .02, .162, .06, {kind:'tar', color:0x393040})
    b.box(w / 2, .17, .02, w + .02, .026, .073, {kind:'zinc', color:0x665769})
    papers.push(x, y, z, yaw)
    details(b, print, ctx, random, papers)
    papers.pop()
    b.pop()
    print.pop()
  }
  const mural = new Batch(), map = ctx.art?.flight
  mural.quad([4.7, 0, 7.2], [11.3, 0, 7.2], [11.3, 3.4, 7.2], [4.7, 3.4, 7.2],
    map ? {kind:'paint', color:0xffffff, glow:.18} : {kind:'brick', color:0xa4695f})
  finishing(b, print, ctx, random)
  spill(b)
  lights(ctx)
  b.build(ctx, {name:'Roof studio'})
  const page = surfaces(ctx.low)
  print.build(ctx, {name:'Studio surfaces', map:page})
  papers.build(ctx, {name:'Pinned drawings', map:page, bend:paperMotion, dynamic:true})
  mural.build(ctx, {name:'Flight', map})
}
