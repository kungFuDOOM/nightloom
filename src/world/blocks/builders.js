import {tailor} from './tailor.js'
import {herald} from './herald.js'
import {dye} from './dye.js'
import {turner} from './turner.js'
import {wharves} from './wharves.js'
import {alhambra} from './alhambra.js'
import {design} from './plans.js'
import {highrise} from './highrise.js'
import {facades} from './sites.js'

const builders={
  'Alhambra':alhambra,
  'Dyehouse':alhambra,
  'Machine parts':alhambra,
  'Baths':wharves,
  'Wick':wharves,
  'Old ferry':wharves,
  'Lace':wharves,
  'Turner':turner,
  'Glass studio':turner,
  'The dye works':dye,
  'Carbon':dye,
  'January':dye,
  'Marble':herald,
  'Back lot 0 3 1 south':herald,
  'Back lot 2 3 2 south':herald,
  'The tailor':tailor,
  'Ballroom':tailor,
  'Shortwave':tailor,
}

function panel(g,w,low,high,n,m,style,tint,seed) {
  const u=3+seed%59,v=4+(seed>>3)%43
  g.quad([-w/2,low,0],[w/2,low,0],[w/2,high,0],[-w/2,high,0],
    {kind:style,color:tint},[[u,v],[u+n,v],[u+n,v+m],[u,v+m]])
}

// Every building draws into the same handful of material batches. Put the
// origin on the lot; the plan remains in world coordinates for collision.
export function custom(ctx,r,b,kit,list,parts,roofs) {
  const build=builders[r.id]||(r.tower && design(r) ? highrise:null)
  if(!build)return false
  const {upper,matte,glass,ink,art,sign,storefronts}=kit
  const all=[b,upper,matte,glass,ink,art]
  const pending=[]
  for(const layer of all)layer.push(r.x,0,r.z)
  const cut=()=>{
    parts.push(b.indexCount)
    kit.panes.push(glass.indexCount)
  }
  build(ctx,r,b,{
    ...kit,cut,faces:facades(r,list),
    detail(fn) { pending.push(()=>fn(b)) },
    panel(w,low,high,n,m,style,tint=[1,1,1],seed=r.seed) {
      panel(upper,w,low,high,n,m,style,tint,seed)
    },
    signsAndStores(f,shop=!!f.store,letters=!!f.letter) {
      const at=layer=>layer.push(f.x-r.x,0,f.z-r.z,f.yaw)
      at(b)
      if(letters) {
        sign(b,at(ink),f,ctx)
        ink.pop()
      }
      if(shop) {
        storefronts.front(b,at(art),f,ctx)
        art.pop()
      }
      b.pop()
    }
  })
  for(const layer of all)layer.pop()
  cut()
  if(pending.length)roofs.push({r,pending})
  return true
}
