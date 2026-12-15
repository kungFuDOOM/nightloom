import { signs } from './avenue/signs.js'
import { exchange } from './avenue/exchange.js'
import { marble } from './avenue/marble.js'
import { arcade } from './avenue/arcade.js'

export function avenue(kit) {
  const front=signs(kit)
  exchange(front,kit.ctx)
  marble(front,kit.ctx)
  arcade(front,kit.ctx)
}
