import { room, reflection } from './stage.js'
import { provisions } from './provisions.js'
import { specialists } from './specialists.js'
import { hall } from './halls.js'
import { workshops } from './workrooms.js'

const retail={...provisions,...specialists,...workshops}

const light=[3,0,0,2,2,2,6,5,0,1,3,7,6,3,4,7,6,1,4,2,4,3,5,0,2,0,7,7,4,3,3,2,2,2,0,0,5,4,3,4,7,7,7,2,0,4]

export function display(c,i,r) {
  const gate=i>=40 && i<=42
  if(gate) {
    hall(c,i,r)
    return
  }
  room(c,r,i,light[i])
  if(i>=34) hall(c,i,r)
  else retail[i](c,r)
  reflection(c,r,i)
}
