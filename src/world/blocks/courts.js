import {backLot} from './courts/backLot.js'
import {saltLine} from './courts/saltLine.js'
import {packingYard} from './courts/packing.js'
import {indigoYard} from './courts/indigoYard.js'
import {glazing} from './courts/glazing.js'
import {bandshell} from './courts/bandshell.js'
import {timekeeper} from './courts/timekeeper.js'

// Each yard shares the masonry and the cutoffs of its street frontage.
// The same shop sill can continue around the corner to the loading bay.
const yards={
  '-1,-1':saltLine,   '0,-1':saltLine,    '1,-1':saltLine,
  '-1,0':glazing,                        '1,0':indigoYard,
  '-1,1':timekeeper, '0,1':packingYard,  '1,1':glazing,
  '-1,2':bandshell,                      '1,2':bandshell,
  '-1,3':bandshell
}

export function courts(id,b,list,parts,kit,ctx){
  const draw=yards[id]??backLot
  draw(b,list,parts,kit,ctx)
}
