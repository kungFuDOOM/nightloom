import {rng} from '../batch.js'
import {ground} from './wharves/craft.js'
import {baths} from './wharves/baths.js'
import {wick} from './wharves/wick.js'
import {ferry,quayFront} from './wharves/ferry.js'
import {lace} from './wharves/lace.js'

const architect = {Baths:baths,Wick:wick,'Old ferry':ferry,Lace:lace}

export function wharves(ctx,r,b,kit) {
  const d={r,b,kit,ctx,seed:r.seed,rand:rng(r.seed)}
  for(const face of kit.faces) {
    const f=r.id==='Old ferry'?quayFront(face):face
    ground(d,f)
    if(f.letter) {
      const top=r.id==='Wick'?14.1:1.79
      kit.signsAndStores({...f,r:{...r,top}},false,true)
    }
  }
  kit.cut()
  architect[r.id](d)
}
