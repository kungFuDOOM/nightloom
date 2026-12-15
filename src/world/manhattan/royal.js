import { exchange } from './royal/exchange.js'
import { radiogram } from './royal/radiogram.js'
import { sail } from './royal/sail.js'

export { royalMaterial } from './royal/signs.js'
export { crownMaterial } from './royal/metal.js'

export function royal(p) {
  if (p.k===6 && p.n===4) exchange(p)
  if (p.k===13 && p.n===3) radiogram(p)
  if (p.k===2 && p.n===5) sail(p)
}
