import { BufferAttribute } from 'three'
import { atlas } from './atlas.js'
import { elevationInk } from './fronts/elevation.js'
import { opposite } from './fronts/opposite.js'

// The same setting-out lines guide the shopfront below, iron balconies,
// the roof and the painted elevation. Sizes in metres, openings in fractions
// of the bay. A family can run through a series of setbacks. Each line
// carries four related profiles, from narrow lights to wide paired sashes.
//        design  bay   floor  shop  wall       width, height per profile
const plans = {
  home:   [ 1, 2.61,  3.25,  3.80, 'brick',  .44,.68,  .60,.59,  .50,.62,  .49,.67 ],
  mill:   [ 2, 4.71,  4.09,  4.95, 'brick',  .57,.69,  .79,.62,  .71,.53,  .74,.71 ],
  deco:   [ 3, 2.85,  3.95,  5.25, 'stone',  .45,.71,  .66,.65,  .57,.75,  .53,.59 ],
  stack:  [ 4, 3.48,  3.13,  4.00, 'brick',  .39,.63,  .64,.51,  .48,.54,  .61,.64 ],
  suite:  [ 5, 3.22,  3.49,  4.20, 'sand',   .48,.72,  .74,.60,  .58,.57,  .61,.69 ],
  office: [ 6, 4.18,  3.98,  4.65, 'stone',  .89,.45,  .95,.56,  .77,.72,  .94,.65 ],
  glass:  [ 7, 2.52,  3.86,  4.85, 'iron',   .93,.74,  .96,.87,  .85,.82,  .96,.68 ],
  arc:    [ 8, 3.65,  4.15,  5.45, 'stone',  .49,.73,  .68,.65,  .58,.62,  .63,.74 ],
  blank:  [ 0, 3.35,  3.64,  4.30, 'stone',  .50,.60,  .50,.60,  .50,.60,  .50,.60 ]
}

function lineage(m) {
  let a = (m.familySeed ?? m.seed) | 0
  a = Math.imul(a ^ a >>> 16, 0x7feb352d)
  a = Math.imul(a ^ a >>> 15, 0x846ca68b)
  return (a ^ a >>> 16) >>> 0
}

// Larger orders bind several storeys or several windows. On narrow lots
// the outer corners alone frame the elevation. On the wider blocks leave
// an occasional blind bay for the stair or service core.
function order(f, kind, rows, cols, seed) {
  if (!rows || f.muralRect) return {piers:0, bands:0, shaft:-1}
  const style = seed >>> 22 & 7
  const offset = seed >>> 19 & 7
  const modern = kind === 6 || kind === 7
  const industrial = kind === 2
  const house = kind === 1
  let piers = cols % 3 === 0 ? 3 : cols % 4 === 0 && style < 5 ? 4 : 2
  if (industrial && style < 3) piers = 1
  if ((modern && style < 4) || (house && style < 6) || cols <= 2) piers = 0
  let bands = modern ? 5 + offset % 4 : 3 + offset % 3
  if (rows < 4 || (house && offset < 4)) bands = 0
  if (kind === 3 && rows > 12) bands += 2
  const face = Math.imul(f.seed ^ (seed >>> 16), 0x4c957f2d) >>> 0
  const rate = industrial ? .67 : modern ? .17 : house ? .13 : .47
  let shaft = -1
  if (!f.arcWidth && rows >= 4 && cols >= (industrial ? 4 : house ? 7 : 5) &&
      (face >>> 16) < rate * 65536) {
    const end = (face & 1) ? 1 : cols-2
    shaft = cols % 2 && (face & 2) ? Math.floor(cols*.5) : end
  }
  return {piers, bands, shaft}
}

export function archAt({arches, rows, bands}, row) {
  if (arches === 'course') {
    return row === 0 || row === rows - 1 || ((row + 1) % bands === 0 && row < rows - 2)
  }
  return arches === 'all' || (arches === 'attic' && row === rows - 1)
}

// x0 is the centre of the first window, relative to face centre. y0 is
// the absolute level of the floor beneath the first row of windows.
// A rounded corner spans one continuous elevation across several quads.
export function bays(f) {
  const {m} = f
  return layout(f, plans[m.type] ?? plans.blank, lineage(m))
}

function layout(f, plan, seed) {
  const {m, base, top} = f
  const [id, bay, floor, storey] = plan
  const form = 5 + ((seed >>> 24) & 3)*2
  const xf = plan[form], yf = plan[form+1]
  const plinth = m.ground && m.shop
  const level = plinth ? Math.max(base, -19.05 + storey) : base
  const y0 = plinth && top - level < 2.45 ? top : level
  const ground = plinth ? y0 + 19.05 : 0
  const span = f.arcWidth || f.width
  const stepX = bay * (.90 + (seed & 31) * .0065)
  const stepY = floor * (.96 + ((seed >> 5) & 15) * .005)
  const cols = Math.max(1, Math.min(255, Math.round(f.cols || span / stepX)))
  const count = Math.max(1, Math.min(255, Math.round(m.rows || (top-y0) / stepY)))
  const w = span / cols, h = (top - y0) / count
  const x0 = (w - f.width) * .5 - (f.arcOffset || 0)
  const blank = !id || (f.mural && !f.muralRect) || f.face === false || m.face === false ||
    w < (id === 7 ? .86 : 1.33) || h < 2.15
  const rows = blank ? 0 : count
  const ribbon = id === 6 || id === 7
  const wx = ((seed >> 9) & 15) / 15 - .5
  const wy = ((seed >> 13) & 15) / 15 - .5
  const maxH = 1 - (id === 7 ? .50 : .75) / Math.max(h, 2.15)
  const wh = h * Math.round(255 * Math.min(maxH, yf + wy * .052)) / 255
  const maxW = id === 8 ? 1.4 * wh / w : 1
  const ww = w * Math.round(255 * Math.min(maxW, xf + wx * (ribbon ? .033 : .068))) / 255
  const sill = Math.max(0, Math.min(h-wh-.44, (h-wh) * (id === 7 ? .47 : .56)))
  const {piers,bands,shaft} = order(f, id, rows, cols, seed)
  const grouped = rows >= 6 && bands > 0 && (rows >= 10 || (seed & 2))
  const arches = id === 8 ? (grouped ? 'course' : 'all') :
    ((id === 2 || id === 1) && ((seed >> 17) & 3) < 2) ? 'attic' : false
  return {cols, rows, w, h, x0, y0, ww, wh, sill, ground, arches, piers, bands, shaft}
}

const lintels = [0xb68064, 0xc7957b, 0xcdab90, 0xb6a08e, 0x99736c, 0xb4a594, 0xada1a5, 0xb68678]
const carved = [0xe3c6a3, 0xd4c2a8, 0xd7bba4, 0xc19983, 0xb3a493, 0xc2bbb5, 0x9695a2, 0xe0c5ac]
const sashes = [0x373845, 0x352e39, 0x594445, 0x305251, 0x846050, 0x6a4950, 0x3f484d, 0xaba798]
const extrusions = [0x484356, 0x57606a, 0x27505a, 0x887573, 0xab8560, 0x324555, 0x304b51, 0x8f9397]

// In the skyline each neighbourhood has a few deep pigments and an
// answering warm or bright one. Tie these to the colour of the roof.
const quay = [0x512c49,0xca6940,0x352235,0x367479,0x912d45,0xe7a256]
const theatre = [0x821f3f,0x412659,0xc42e40,0x201a36,0x462e48,0xb36c6b]
const cloister = [0x99472d,0xd29e63,0x1f6061,0xaf745a,0x13433e,0x462432]
const river = [0x7a3246,0x174764,0x46ada4,0xcc523f,0x452865,0x14747c]
const exchange = [0x302858,0xdf9335,0x734054,0x2c518e,0x4d201d,0x995534]
const ward = {
  slip:quay, seaport:quay, press:theatre, orchestra:theatre,
  college:cloister, gardens:cloister, parks:cloister, garden:river, battery:river,
  mint:exchange, bourse:exchange, royal:[0x6f2948,0x993a61,0xd98e6f,0x692b97,0x375375,0x783341]
}

function tint(a, b, t) {
  const channel = bit => Math.round((1-t)*((a >> bit) & 255) + t*((b >> bit) & 255))
  return channel(16) << 16 | channel(8) << 8 | channel(0)
}

export function trim(m) {
  return finishColours(m, lineage(m))
}

function finishColours(m, seed) {
  const masonry = m.type === 'mill' || m.type === 'home' || m.type === 'stack'
  const cut = (masonry ? lintels : carved)[seed >>> 29]
  const rail = (masonry ? sashes : extrusions)[(seed >>> 24) & 7]
  const stone = tint(cut, m.color, masonry ? .36 : .27)
  const metal = tint(rail, m.accent ?? m.color, masonry ? .15 : .24)
  return {stone, metal}
}

// One indexed quad per wall. Keep one record per face while drawing,
// then repeat it at the four vertices for flat interpolation.
function releaseRecord() {
  this.array = null
}

function attachment(geometry, name, ArrayType, src) {
  const repeated = new ArrayType(src.length * 4)
  for (let i = 0; i < repeated.length; i += 4) {
    const j = (i >>> 4) * 4
    repeated[i] = src[j]
    repeated[i + 1] = src[j + 1]
    repeated[i + 2] = src[j + 2]
    repeated[i + 3] = src[j + 3]
  }
  geometry.setAttribute(name, new BufferAttribute(repeated, 4).onUpload(releaseRecord))
  src.length = 0
}

export function fronts(ctx) {
  const skyline = atlas(ctx, opposite)
  const material = elevationInk(ctx, skyline)
  const spacing = [], section = [], cut = [], sash = [], structure = [], skylineInk = []
  let previous, family, plan, colours, pigment
  function wall(f, b, p) {
    const {x,z,nx,nz,width,base,top,m} = f
    if (m !== previous) {
      previous = m
      skyline.record(p, m)
      plan = plans[m.type] ?? plans.blank
      family = lineage(m)
      colours = finishColours(m, family)
      const inks = ward[p?.district] ?? exchange
      pigment = tint(inks[(family >>> 7) % inks.length], m.tar ?? m.color, .316)
    }
    const {cols,rows,w,h,y0,ww,wh,sill,arches,piers,bands,shaft} = layout(f,plan,family)
    const {stone,metal} = colours
    const special = arches === 'attic' || arches === 'course'
    const design = rows ? plan[0] + (special ? 16 : 0) + (f.muralRect ? 32 : 0) : 0
    const face = f.arcWidth ? family : f.seed
    // A raking eave cuts through the ordinary setting-out lines. The
    // two ends keep independent heights, preserving the courses below.
    const leftTop = f.rake?.[0] ?? top, rightTop = f.rake?.[1] ?? top
    const leftV = h ? (leftTop-y0)/h : 0, rightV = h ? (rightTop-y0)/h : 0
    const levels = Math.max(0,Math.ceil(Math.max(leftV,rightV)-.0001))
    spacing.push(cols, levels, Math.round(255 * ww/w), h ? Math.round(255 * wh/h) : 0)
    section.push(Math.round(w*256), Math.round((h || top-base)*256),
      Math.round(sill*256), (m.seed & 255) << 8 | (face & 255))
    cut.push(stone >> 16, stone >> 8, stone, design)
    sash.push(metal >> 16, metal >> 8, metal, family >>> 18)
    skylineInk.push(pigment >> 16, pigment >> 8, pigment, family >>> 11)
    const u = (f.arcOffset || 0) / w, end = u + width/w
    const v = h ? (base-y0)/h : -1
    // Three mutually exclusive uses for the structure record. On a blank
    // panel leave room for the painting. Around curves store the angular
    // extent of the arc and the centre of this facet for reflections.
    if (f.muralRect && rows) {
      const [left,bottom,right,ceiling] = f.muralRect
      const clamp = x => Math.min(255, Math.max(0, x))
      structure.push(clamp(Math.floor(u + (left+width*.5)/w + .0001)),
        clamp(Math.floor((bottom-y0)/h + .0001)),
        clamp(Math.ceil(u + (right+width*.5)/w - .0001)),
        clamp(Math.ceil((ceiling-y0)/h - .0001)))
    } else if (f.arcWidth && m.round) {
      structure.push(piers, bands, Math.round(255*(f.arcOffset+.5*width)/f.arcWidth),
        Math.round(32*f.arcWidth/m.round))
    } else structure.push(piers, bands, shaft+1, 0)
    const dx = nz*width*.5, dz = -nx*width*.5
    b.quad([x-dx,base,z-dz], [x+dx,base,z+dz],
      [x+dx,rightTop,z+dz], [x-dx,leftTop,z-dz],
      {color:m.color, kind:m.kind ?? plan[4]},
      [[u,v],[end,v],[end,rightV],[u,leftV]])
  }
  function finish(mesh) {
    previous = null
    const g = mesh.geometry
    attachment(g, 'bays', Uint8Array, spacing)
    attachment(g, 'section', Uint16Array, section)
    attachment(g, 'limestone', Uint8Array, cut)
    attachment(g, 'sash', Uint8Array, sash)
    attachment(g, 'structure', Uint8Array, structure)
    attachment(g, 'skylineInk', Uint8Array, skylineInk)
  }
  return {material, wall, finish}
}
