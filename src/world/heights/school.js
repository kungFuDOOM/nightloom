import { ground } from './plan.js'
import { site, flat, stripe, stone } from '../borough/parks/site.js'
import { lamp, bench, fence, bubbler } from '../borough/parks/furniture.js'
import { chalkMarks } from '../borough/parks/traces.js'

// A public school of five tall storeys around a fenced yard.
export function school(p, plan) {
  const brick = 0x9a5446, o = {accent:0xe3c9a2,kind:'brick',familySeed:p.seed^0x5c4001,mural:false}
  const top = ground+21
  p.mass(0,0,56,15,top,'mill',brick,{...o,shop:true})
  p.mass(0,15,13,32,top,'mill',brick,{...o,shop:false,roof:false})
  p.mass(43,15,56,32,top,'mill',brick,{...o,shop:false,roof:false})
  const s = site(p,[])
  s.court(28,23.5,30,17)
  s.view(125,b => {
    flat(b,28,.12,23.5,29.6,16.6,stone(0x8d7a78))
    stripe(b,13.4,28,42.6,28,.13,.12,stone(0xf1dcb5))
    stripe(b,28,15.4,28,31.6,.13,.12,stone(0xf1dcb5))
  })
  chalkMarks(s,20,20,6,5,.14,0xde9260,40)
  chalkMarks(s,35,26,5,4,.14,0x6fa4c8,30)
  bench(s,15,20,Math.PI/2)
  bubbler(s,41.5,18,-Math.PI/2)
  lamp(s,15,28)
  fence(s,13,31.8,43,31.8,2.6,0x35444a,true)
}
