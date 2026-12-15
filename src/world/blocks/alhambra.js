import {luna} from './alhambra/luna.js'
import {dyehouse} from './alhambra/dyehouse.js'
import {machine} from './alhambra/machine.js'

export function alhambra(ctx,r,b,kit) {
  const s={ctx,r,b,kit}
  if(r.id==='Alhambra')luna(s)
  else if(r.id==='Dyehouse')dyehouse(s)
  else machine(s)
  // The workshops also have working entrances off the shared service court.
  for(const f of kit.faces) {
    const yard=r.id==='Machine parts'||f.letter==='wall'
    if(!f.store&&yard)kit.signsAndStores({...f,store:f.nx?'dock':'shutter'})
    else if(f.store||f.letter)kit.signsAndStores(f)
  }
}
