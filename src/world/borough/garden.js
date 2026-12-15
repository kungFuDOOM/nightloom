import { shore, elevated } from './garden/shore.js'
import { upland } from './garden/upland.js'
import { east } from './garden/east.js'
import { setbacks } from './garden/loggias.js'
import { skyline } from './garden/skyline.js'

export function garden(p) {
  if (p.n === -1) shore(p)
  else if (p.n === 0) elevated(p)
  else if (p.k <= 7) upland(p)
  else east(p)
  skyline(p)
  setbacks(p)
}
