import { rng } from '../batch.js'
import { site, lawn, stripe, timber, stone, understory } from '../borough/parks/site.js'
import { bench } from '../borough/parks/furniture.js'

const greens = [0x6f8a4a,0x7c924d,0x748e66,0x86945a,0x6d7f52]
const boards = [0x8a6a52,0x6f5a52,0x9b7b5c,0x5d5560]

// Back gardens behind the terraces: grass, board fences on the lot lines
// and the trees planted in the plan. Apartment courts get a paved path.
export function gardens(p, plan) {
  const grove = plan.trees.map(([x,z,h,d,hue]) => [x,z,h,d,hue])
  const s = site(p,grove)
  const r = rng(p.seed^0x6a7d)
  for (const [l,n,rr,f] of plan.yards) lawn(s,l,n,rr,f,greens[Math.floor(r()*greens.length)])
  if (plan.court) {
    const [l,n,rr,f] = plan.court
    lawn(s,l,n,rr,f,0x7c924d)
    s.view(125,b => stripe(b,(l+rr)/2,n,(l+rr)/2,f,.11,2.2,stone(0xb39a88)))
    bench(s,(l+rr)/2-4,(n+f)/2,Math.PI/2,r() < .5)
    bench(s,(l+rr)/2+4,(n+f)/2,-Math.PI/2)
  }
  // Fences follow the party walls of the houses out into the gardens.
  const lines = []
  for (const h of plan.houses) {
    if (h.role !== 'house') continue
    const [l,n,rr,f] = h.rect
    const north = n < 1, z = north ? f : n
    const reach = 54*.5-(north ? f : 54-n)
    if (reach > 2) lines.push([l,z,north ? z+reach : z-reach])
  }
  if (lines.length) s.view(125,b => {
    for (const [x,z0,z1] of lines) {
      const style = timber(boards[Math.floor(Math.abs(x*7.3))%boards.length])
      b.box(x,.85,(z0+z1)/2,.08,1.7,Math.abs(z1-z0),style)
    }
  })
  if (grove.length) understory(s,'wild')
  s.finish()
}
