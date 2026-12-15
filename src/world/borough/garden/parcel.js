import { rng } from '../../batch.js'

// Glazes on the surviving tile factories turn up again on the later
// apartment houses. Each entry pairs a body colour with its fired trim.
const finishes = {
  // Narrow houses and flats
  currant:  ['home', 0x864653, 0x415568],
  honey:    ['home', 0xbf865b, 0x52716f],
  rose:     ['home', 0xb66b62, 0xb79076],
  walnut:   ['home', 0x835247, 0x7e927b],
  slate:    ['home', 0x686477, 0xc59b72],
  biscuit:  ['home', 0xc79979, 0x823e46],
  red:      ['stack',0x92464a, 0xb38568],
  ochre:    ['stack',0xba7652, 0x6d8674],
  cork:     ['stack',0x997463, 0x54616f],
  lilac:    ['stack',0x957880, 0xa9987e],
  // Cast iron and brick
  kiln:     ['mill', 0xa34f40, 0x634950],
  tobacco:  ['mill', 0x7b4846, 0x438081],
  mustard:  ['mill', 0xb7895b, 0x624455],
  plum:     ['mill', 0x794354, 0xb47b56],
  iron:     ['mill', 0x665260, 0x4d7672],
  slip:     ['mill', 0xab6b5c, 0xc49b72],
  malt:     ['arc',  0xaf6b50, 0x577575, 'brick'],
  flint:    ['arc',  0x744754, 0x984941, 'brick'],
  ginger:   ['arc',  0xd69a6f, 0x38807e, 'brick'],
  opal:     ['arc',  0x88a6a0, 0x896055, 'ceramic'],
  buttermilk:['arc', 0xdac1a1, 0x3d6a6b],
  // Hotels and the old tile exchanges
  shell:    ['suite',0xd4b99d, 0x4c7f7e],
  salt:     ['suite',0xc5bbb3, 0x456e78],
  apricot:  ['suite',0xc9876b, 0x904a46],
  russet:   ['suite',0xaa655a, 0xc29964, 'brick'],
  jade:     ['suite',0x65948c, 0xc8b28a, 'ceramic'],
  umber:    ['deco', 0x956153, 0xd7ac6f, 'brick'],
  ivory:    ['deco', 0xdac3a8, 0xa17650],
  copper:   ['deco', 0xb87050, 0x5d8581, 'ceramic'],
  clay:     ['deco', 0xcc8967, 0x995258, 'ceramic'],
  fern:     ['deco', 0x527d75, 0xd5aa6d, 'ceramic'],
  ecru:     ['deco', 0xb19884, 0x5d8484],
  // Mid-century infill, river glass
  pearl:    ['office',0xb8a6a1, 0x537d80],
  ash:      ['office',0x73677a, 0xa9a69e],
  bottle:   ['office',0x46676c, 0xb1866d],
  coral:    ['office',0xb8796a, 0x894052, 'ceramic'],
  malachite:['glass',0x4b8686, 0xd0a969],
  lagoon:   ['glass',0x5c909e, 0xcbab8f],
  mist:     ['glass',0x91a5ae, 0xe2c69c],
  midnight: ['glass',0x41566f, 0xb88e6b],
  bronzed:  ['glass',0x957378, 0xeab869]
}

export const glaze = {kind:'ceramic', color:0x3b817b}
export const deep = {kind:'iron', color:0x29434e}
export const bronze = {kind:'iron', color:0xa36a49}
export const brass = {kind:'zinc', color:0xeab366}
export const bone = {kind:'stone', color:0xe1bf97}
export const lamp = {kind:'light', color:0xffbd64, glow:-1.66}
export const curb = -19.06
export const sides = [-1, 1]

export function mix(a, b, t) {
  const v = i => Math.round(((a >> i) & 255) * (1 - t) + ((b >> i) & 255) * t)
  return v(16) * 65536 + v(8) * 256 + v(0)
}

export function parcel(p, finish, x0, z0, x1, z1, top, options = {}) {
  const [type, color, accent, kind] = finishes[finish]
  const id = options.familySeed ?? (p.seed + 7877 * (p.masses.length + 1))
  const age = rng(id)() * .105 - .056
  const pigment = mix(color, age < 0 ? 0x240f2c : 0xffeac6, Math.abs(age))
  return p.mass(x0, z0, x1, z1, top, type, pigment,
    {accent, kind, ...options, familySeed:id})
}

// Keep the manufacturer's window modules and masonry tint through the
// setbacks of a single building. The last terrace carries the services.
export function terraces(p, ...plan) {
  let base, familySeed
  return plan.map(([finish,x0,z0,x1,z1,top,opts], i) => {
    const m = parcel(p, finish, x0,z0,x1,z1,top, {
      base, familySeed, roof:i===plan.length-1, mural:false, ...opts
    })
    base = top
    familySeed = m.familySeed
    return m
  })
}

export function row(p, left, near, far, ...houses) {
  return houses.map(([finish, right, top]) => {
    const m = parcel(p, finish, left, near, right, far, top)
    left = right
    return m
  })
}

// Most parcels are orthogonal to the grid. Pick the broad straight
// section when a facade returns around a curve.
export function face(m, nx, nz) {
  return m.faces.find(f => Math.abs(f.nx-nx) < .001 && Math.abs(f.nz-nz) < .001)
}

export function panel(b, x, y, z, w, h, style) {
  const l=x-w/2, r=x+w/2, t=y+h/2, d=y-h/2
  b.quad([l,d,z],[r,d,z],[r,t,z],[l,t,z],style)
}

export function paving(b, x, y, z, w, d, style) {
  const l=x-w/2, r=x+w/2, f=z-d/2, a=z+d/2
  b.quad([l,y,a],[r,y,a],[r,y,f],[l,y,f],style)
}

export function around(b, m, fn) {
  for (const f of m.faces) {
    b.push(f.x, 0, f.z, f.yaw)
    fn(f)
    b.pop()
  }
}
