import { Batch } from './batch.js'
import { drifts, gusts } from './details/leaves.js'
import { asters, drains, tremor } from './details/roots.js'
import { overlook } from './details/overlook.js'

export function details(ctx) {
  const hard = new Batch(), soft = new Batch()
  drains(ctx,hard)
  drifts(ctx,soft)
  asters(ctx,soft,hard)
  overlook(ctx,hard)
  hard.build(ctx,{name:'Roof strainers and still life'})
  soft.build(ctx,{name:'Asters and windfalls',bend:tremor})
  gusts(ctx)
}
