import { shadows } from './promenaders/shadows.js'
import { lanes } from './promenaders/lanes.js'
import { bicycles } from './promenaders/bicycles.js'
import { gestures } from './promenaders/gestures.js'

// Visitors share the city's wardrobe, moving skeletons and visibility
// limits. Attach the cycles only after the rider has a seat in that pass.
export function promenaders(ctx,path) {
  if(ctx.crossing!==true)return
  const cycles=bicycles(ctx)
  const shade=shadows(ctx,path)
  const visit=lanes(ctx,path,(a,t,bones)=>{
    gestures(a,t,bones)
    shade.write(a,bones)
    if(a.role==='ride'&&!a.shadowOnly)cycles.write(a,bones[2])
  })
  ctx.sidewalkGuests??=[]
  ctx.sidewalkGuests.push((t,dt,camera,player,visible)=>{
    cycles.clear()
    shade.clear()
    const first=visible.length
    visit(t,dt,camera,player,visible)
    if(visible.length>first)shade.fringe(t,camera,visible,first)
  })
}
