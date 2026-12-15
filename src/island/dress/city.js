// The street and roof dressing as the island's registry takes it: one
// dresser for the tile workers and the kinds it places.
import {dresser} from './tile.js'
import {kinds as kit} from './kit.js'

export {dresser}

// The seam takes one reach a kind; the high setting's.
export const kinds = Object.fromEntries(Object.entries(kit).map(([name,k]) => [name,{...k,reach:k.reach.high}]))
