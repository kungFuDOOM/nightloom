import { castings } from './mills/atlas.js'
import { elevation } from './mills/front.js'
import { wire, cold, exchange } from './mills/works.js'
import { varnish, bonded, store } from './mills/lofts.js'

// Parcel centres. A change of use across the street also changes the
// proportion of the glazing, the brick colour and the spacing of the piers.
const parcels=new Map([
  ['-300.5,-68',{draw:wire}],
  ['-216,-97',{draw:cold}],
  ['-246,-97',{draw:exchange}],
  ['-328.5,-2',{draw:varnish}],
  ['-328,-5',{draw:varnish}],
  ['-329.5,-98',{body:0x894539,edge:0x784044,flank:-1}],
  ['-238.5,-67',{body:0x50364a,edge:0x7d4a4a,steel:true}],
  ['-214.5,16',{body:0xa56b46,edge:0x7f5347,flank:1}],
  ['-295.5,92.5',{draw:bonded}],
  ['-251,55',{draw:bonded}],
  ['-221,57',{body:0x514055,edge:0x804d4b,steel:true,flank:2}],
  ['-224,86',{body:0x713f3e,edge:0x834d49,crown:1}],
  ['-323.5,132.5',{body:0x5b3b4a,edge:0x76433b,steel:true,flank:-1,crown:3}],
  ['-300,133',{body:0xb27e55,edge:0x865346,flank:1}],
  ['-316,162',{body:0x635163,edge:0x82444a,steel:true,flank:2,crown:1}],
  ['-215.5,135',{body:0x8c463a,edge:0xa36844,crown:3}]
])

// Only shells use this wall builder. Leave the grid that locates stairs,
// condensers, doors and the parapets intact. Sign painters have first
// claim to the solid party walls and their own strips of windows.
export function mills(kit) {
  const parts=castings(kit.ctx.low)
  kit.layer('ironwork',{map:parts.map,shadow:false,alphaTest:.456})
  for(const r of kit.lots){
    if(r.type!=='mill'||r.district!=='docks')continue
    const plan=parcels.get(r.x+','+r.z)
    if(plan)for(const f of r.faces)if(!f.blank)f.mill=plan
  }
  function wall(f){
    if(!f.mill)return kit.wall(f)
    const q=elevation(kit,f,parts)
    const draw=f.mill.draw||store
    draw(q)
    q.raise()
  }
  return {...kit,wall}
}
