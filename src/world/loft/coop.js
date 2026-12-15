import { joinery } from './coop/timber.js'
import { house } from './coop/house.js'
import { roof } from './coop/roof.js'
import { pen } from './coop/run.js'
import { bench } from './coop/bench.js'
import { recall } from './coop/recall.js'
import { equipment } from './coop/equipment.js'

export function coop(ctx) {
  const timber = joinery()
  house(timber,ctx)
  roof(timber,ctx)
  pen(timber,ctx)
  bench(timber,ctx)
  equipment(timber,ctx)
  recall(timber,ctx)
  timber.build(ctx)
}
