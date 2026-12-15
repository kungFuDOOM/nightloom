import {site} from './herald/stone.js'
import {marble} from './herald/marble.js'
import {times} from './herald/times.js'
import {tideBank} from './herald/tide.js'

// Three landmarks, with each street elevation carrying its own structure
// and window rhythm all the way to the roof.
const plans={
  Marble:marble,
  'Back lot 0 3 1 south':times,
  'Back lot 2 3 2 south':tideBank
}
export function herald(ctx,r,b,kit) {
  plans[r.id](site(ctx,r,b,kit))
}
