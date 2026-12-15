// The paving of the little squares on Broadway (dress/squares.js has what
// stands on them): the island's plaza paving a step above the road behind
// a granite kerb, a border of lighter granite round the edge, a field of
// joints, and an iron grate round every tree.
import {STREET,lid,walls,grow,ccw} from './kit.js'
import {reverse} from '../polygon.js'
import {PAVING} from '../plazas.js'
import {SQUARES,RISE} from '../dress/squares.js'

const kerb = {color:[.66,.62,.63],kind:'stone',ao:.9}
const border = {color:[.6,.56,.58],kind:'stone',ao:.95}
const joint = {color:[.4,.37,.42],kind:'stone',ao:.8}
const grate = {color:[.2,.18,.22],kind:'iron'}
const soil = {color:[.26,.2,.2],kind:'sand',ao:.8}

// The square by its name, its outline.
export const square = name => SQUARES.find(s => s.name === name)

// Paving for one square into the trim layer T and the batch b.
export function pave(T,b,name) {
  const s = square(name), ring = ccw(s.ring), y = STREET+RISE
  const inner = grow(ring,-.6)
  walls(T,ring,STREET-.1,y,kerb)
  lid(T,[ring,reverse(inner)],y,kerb)
  const field = grow(ring,-1.6)
  lid(T,[inner,reverse(field)],y,border)
  lid(T,[field],y,PAVING)
  // Joints across the field: lines every 2.4 m each way, cut to the field.
  const x0 = Math.min(...field.filter((_,i) => i%2 === 0)), x1 = Math.max(...field.filter((_,i) => i%2 === 0))
  const z0 = Math.min(...field.filter((_,i) => i%2 === 1)), z1 = Math.max(...field.filter((_,i) => i%2 === 1))
  const span = (x,z) => inside(field,x,z)
  for (let x = x0+1.2; x < x1; x += 2.4) run(b,span,x,z0,x,z1,y)
  for (let z = z0+1.2; z < z1; z += 2.4) run(b,span,x0,z,x1,z,y)
  // A grate round every tree.
  for (const [x,z] of s.trees ?? []) {
    b.box(x,y+.01,z,1.6,.03,1.6,grate)
    b.box(x,y+.02,z,.9,.03,.9,soil)
  }
}

// A joint line from a to b, only where it lies inside the field.
function run(b,test,ax,az,bx,bz,y) {
  const len = Math.hypot(bx-ax,bz-az), n = Math.ceil(len/.6)
  let start = null
  for (let k = 0; k <= n; k++) {
    const t = k/n, x = ax+(bx-ax)*t, z = az+(bz-az)*t, ok = test(x,z)
    if (ok && start === null) start = t
    if ((!ok || k === n) && start !== null) {
      const e = ok ? t : (k-1)/n
      if (e > start) {
        const sx = ax+(bx-ax)*start, sz = az+(bz-az)*start, ex = ax+(bx-ax)*e, ez = az+(bz-az)*e
        const l = Math.hypot(ex-sx,ez-sz), ux = (ex-sx)/l*.04, uz = (ez-sz)/l*.04
        b.quad([sx-uz,y+.006,sz+ux],[ex-uz,y+.006,ez+ux],[ex+uz,y+.006,ez-ux],[sx+uz,y+.006,sz-ux],joint)
      }
      start = null
    }
  }
}

function inside(ring,x,z) {
  let c = false
  for (let i = 0, n = ring.length, j = n-2; i < n; j = i, i += 2) {
    const xi = ring[i], zi = ring[i+1], xj = ring[j], zj = ring[j+1]
    if ((zi > z) !== (zj > z) && x < (xj-xi)*(z-zi)/(zj-zi)+xi) c = !c
  }
  return c
}
