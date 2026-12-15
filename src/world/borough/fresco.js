import { gantry } from './fresco/gantry.js'
import { piece, small } from './fresco/panels.js'
import { headline } from './fresco/titles.js'
export { paintFresco } from './fresco/atlas.js'

// Addresses, facing direction and centre of the particular end wall
// along that street. Plan coordinates rather than the order of building
// construction. A picture only belongs to one place in the neighbourhood.
const murals={
  '-10,-1':['pilot','-z',17,17,0,.58],
  '-6,3':['runaway','+z',44.5,21,0,.5],
  '7,2':['warbler','-x',42,22,1,.5],
  '9,6':['transfer','+x',12,21.8,1,.5],
  '-8,13':['oriole','-x',17.5,22.4,0,.5],
  '-4,11':['quartet','-z',17.5,22.4,0,.5],
  '-6,10':['extra','+x',12.5,22.5,0,.5],
  '-8,10':['gum','-x',41,21.1,0,.5],
  '-7,15':['reach','+x',13,21.1,0,.5],
  '0,8':['solo','+z',12.5,22,0,.5],
  '6,9':['parallax','+x',27,18.2,2,.5],
  '10,12':['makers','-x',14,22.2,1,.5]
}

// Older trades keep the most valuable upper panels. Width, number of
// floors above the piece and horizontal position within the free bays.
const trades={
  '-7,-1':['tackle','+z',40,18.8,0,.31],
  '-11,3':['match','-z',44,15.9,0,.9],
  '-9,5':['snap','+x',41.5,18.4,1,.06],
  '6,0':['kiln','-z',11.5,19,1,.7],
  '10,2':['lace','+x',38.5,18,0,.6],
  '-6,9':['tidings','-x',40,21.9,0,.06],
  '-11,14':['bindery','+x',35,20.8,0,.25],
  '-1,14':['litho','-z',15,20,0,1],
  '2,12':['lifts','+x',12.5,16.8,0,.6],
  '10,15':['inkpot','-z',42,18.4,0,.48]
}

// The widths and heights over the parapet follow particular sight lines
// along the El, across the courtyards and down the long avenues.
const boards={
  '-8,0':['pies','-z',9,16.2,2.62],
  '-5,6':['radio','+x',37.5,19.4,3.08],
  '10,-1':['taxi','+z',18,20.4,2.32],
  '6,3':['drift','-z',44.5,17.8,2.43],
  '-9,16':['pigeon','-x',42.5,15.3,3.16],
  '-6,12':['jam','+x',44.5,16.4,2.49],
  '1,11':['earth','+x',41,20.8,3.21],
  '3,11':['hours','+z',46,16.7,2.78],
  '9,10':['spin','+x',39.4,16.5,2.51],
  '8,14':['weekend','-x',39.9,15.4,2.33]
}

// These smaller marks were made from the top of a storefront awning
// or an adjacent roof. A blind stair bay is wide enough for one piece.
const signatures={
  '-10,1':['kite','-z',16,0],
  '-7,1':['foam','+z',16.5,0],
  '8,1':['fish','+z',44,0],
  '8,7':['dive','+x',11.5,0],
  '-4,10':['eyes','-z',9.5,1],
  '-7,13':['halo','+z',11.5,0],
  '-5,13':['rain','+z',9.29,0],
  '0,13':['snail','+z',11,0],
  '8,13':['feet','-z',17.6,1],
  '10,13':['hello','+z',10.05,0]
}

function locate(p,dir,centre,plane=null) {
  const x=dir[1]==='x',sign=dir[0]==='-'?-1:1
  let found,best=4
  for(const m of p.masses) {
    if(!m.mural || (plane===null&&!m.ground))continue
    for(const f of m.faces) {
      if(f.hidden || f.arcWidth || (x?f.nx:f.nz)*sign<.99)continue
      if(plane===null?!f.street:Math.abs((x?f.x:f.z)-plane)>.8)continue
      const dx=Math.abs((x?f.z:f.x)-centre)
      if(dx<best) {
        best=dx
        found=f
      }
    }
  }
  return found
}

// The addresses that have a picture, for a map that lists its own.
export const sites=[...new Set([murals,trades,boards,signatures].flatMap(Object.keys))]

export function fresco(p) {
  // A map may list its own walls (p.frescoes: [{site, f}]): each takes the
  // picture of that address, on that face.
  if(p.frescoes) {
    for(const {site,f} of p.frescoes) picture(p,site,()=>f)
    return
  }
  picture(p,p.k+','+p.n,locate)
}

function picture(p,site,find) {
  const entry=murals[site]||trades[site]||boards[site]||signatures[site]
  if(!entry)return headline(p,site,find)
  const [key,dir,centre,width,a,bias]=entry
  const f=find(p,dir,centre)
  if(!f)return
  if(boards[site]) {
    if(f.m.roof)gantry(p,f,key,width,a)
  } else if(signatures[site])small(p,f,key,width)
  else piece(p,f,key,width,a,bias,!!trades[site])
}
