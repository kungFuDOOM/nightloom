import { ferry, express, tug } from './boats.js'
import { buildRig } from './decks/rig.js'
import { furniture } from './decks/paint.js'
import { house } from './decks/house.js'
import { passengerBoats } from './decks/commuter.js'
import { workboats } from './decks/yard.js'
import { contacts } from './decks/people.js'

export { shipShapes } from './decks/rig.js'
export { passengers } from './decks/people.js'

export function base(b,index) {
  if (!index) ferry(b,true)
  else if (index===1) express(b,true)
  else tug(b,index===3,true)
  buildRig(b,index)
}

export function fitout(b,index) {
  furniture(b,index)
  contacts(b,index)
  house(b,index)
  if (index<2) passengerBoats(b,index)
  else workboats(b,index)
}
