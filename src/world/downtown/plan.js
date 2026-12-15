import { annex } from '../street/map.js'
import { lantern, penthouse, observatory } from '../borough/mint/roofs.js'
import { stone, curtain, frame as framed, pick } from './skins.js'
import { frame, ziggurat, slab, pencil, cylinder, twins, diamond, stack, stage, infill } from './towers.js'
import { spire, pyramid, slant, dome, screen, halo, sign, grove, bridge, mast, finish } from './crowns.js'

// Roof heights of the principal tower on every block, row by row from
// the old boundary inland. The ring around the park carries the highest
// group, the flanks fall away toward the avenues at either side.
const heights = [
  [150, 210, 175, 262,  70,  52,  84, 288, 190, 232, 140],
  [186, 122, 300, 392,   0,   0,   0, 352, 240, 166, 206],
  [132, 256, 216, 330,   0,   0,   0, 428, 276, 142, 182],
  [222, 162, 346, 408,   0,   0,   0, 306, 196, 250, 122],
  [146, 282, 192, 292,   0,   0,   0, 380, 226, 172, 216],
  [202, 136, 242, 212, 316, 418, 272, 342, 162, 266, 152]
]

// Tower form and crown: Z stepped masonry, G glass slab, P pencil,
// C drum, T twins, D turned shaft, S offset stack, M low civic block,
// F the flat landing roof at the foot of the canyon.
const forms = [
  ['Zs','Gf','Sn','Zp','M1','M2','M3','Gl','Ch','Tf','Zo'],
  ['Gl','Pp','Zs','Gf',  '',  '',  '','Zs','Sg','Pl','Gn'],
  ['Tf','Zo','Gh','Sp',  '',  '',  '','Gs','Zp','Sn','Pf'],
  ['Zp','Sg','Gl','Zs',  '',  '',  '','Cd','Tl','Zs','Ga'],
  ['Pl','Gn','Zo','Tf',  '',  '',  '','Zp','Gf','Ch','Sg'],
  ['Sn','Zp','Tl','Fx','Dp','Zs','Cd','Gl','Zo','Pf','Zp']
]

const names = ['MERIDIAN','KESTREL','SOLSTICE','TANDEM','JUNIPER','LANTERN','MARIGOLD',
  'QUARTO','HOTEL LARK','RADIO WREN','BLUE HOUR','PARALLEL']
const neon = [0xff8a5c,0x6fe3d2,0xffc857,0xff6f91,0x9fd0ff,0xf2a2ff]
const patina = [0x4f7f7c,0x3f7a78,0x5b6f96,0x7d5a86,0x8a5a4a,0x3d6f8c]

// Trades and shop signs follow the neighbouring quarter of the old city.
export function ward(k, n) {
  if (k <= 2) return 'press'
  if (k >= 8) return 'college'
  return n >= 21 ? 'garden' : 'mint'
}

function crown(p, code, tiers, random, turn) {
  const m = tiers[tiers.length-1]
  const high = m.top
  const tint = patina[Math.floor(random()*patina.length)]
  const size = Math.min(m.w,m.d)
  switch (code) {
    case 's': return spire(p,m,Math.min(468-high,size*(2.6+random()*1.2)+high*.05),tint)
    case 'p': return pyramid(p,m,Math.min(468-high,size*(1.1+random()*.7)),tint)
    case 'l': return slant(p,m,size*(.5+random()*.5),m.color,turn)
    case 'd': return dome(p,m,tint)
    case 'f': return screen(p,m,9+random()*9,m.color)
    case 'h': return halo(p,m,random() < .5 ? 0xe6b25f : 0xbfd8d2)
    case 'g': return grove(p,m,random)
    case 'o': return size > 16 ? lantern(p,m,tint,14+random()*10) : pyramid(p,m,size*1.2,tint)
    case 'b': return observatory(p,m,tint,'lantern')
    case 'x': return finish(p,m)
    case 'a': {
      penthouse(p,m,m.accent)
      return
    }
    case 'n': {
      const text = names[Math.floor(random()*names.length)]
      sign(p,m,text,neon[Math.floor(random()*neon.length)],turn)
      mast(p,m,-m.w*.3,-m.d*.25,12+random()*10)
    }
  }
}

function tower(p, mass, code, rect, H, random) {
  const podium = pick(random() < .6 ? framed : stone,random)
  switch (code) {
    case 'Z': return ziggurat(mass,rect,H,pick(stone,random),random)
    case 'G': return slab(mass,rect,H,pick(curtain,random),podium,random)
    case 'P': return pencil(mass,rect,H,pick(random() < .5 ? curtain : stone,random),podium,random)
    case 'C': return cylinder(mass,rect,H,pick(curtain,random),podium,random)
    case 'T': return twins(mass,rect,H,pick(curtain,random),podium,random)
    case 'D': return diamond(mass,rect,H,pick(random() < .6 ? curtain : stone,random),podium,random)
    case 'S': return stack(mass,rect,H,pick(random() < .5 ? framed : curtain,random),podium,random)
    case 'F': return stage(mass,rect,H,pick(curtain,random),podium)
  }
}

// Site plans. The tower takes the corner nearest the park or the avenue
// and the remaining frontage is let in narrow plots.
const layouts = {
  wide(mass, random, build) {
    const tiers = build([0,0,56,31+Math.floor(random()*3)])
    infill(mass,[0,39,56,54],random,60)
    return tiers
  },
  corner(mass, random, build) {
    const tiers = build([0,0,35,35])
    infill(mass,[40,0,56,35],random,90)
    infill(mass,[0,40,56,54],random,60)
    return tiers
  },
  slim(mass, random, build) {
    const tiers = build([0,0,24,24])
    infill(mass,[28,0,56,24],random,110)
    infill(mass,[0,29,56,54],random,80)
    return tiers
  },
  whole(mass, random, build) {
    return build([0,0,56,54])
  },
  deep(mass, random, build) {
    const tiers = build([0,0,36,54])
    infill(mass,[41,0,56,54],random,85)
    return tiers
  }
}
const choices = {
  Z:['wide','corner','whole','deep'], G:['wide','deep','corner'], P:['slim'],
  C:['corner'], T:['wide','whole'], D:['corner'], S:['wide','deep','corner'], F:['whole']
}

// One avenue runs between two unbroken walls of towers, kerb to kerb for
// the whole length of the quarter, so a chain of swings never runs short.
export const canyon = 3
const lining = {Z:['deep','whole'], G:['deep','whole'], S:['deep','whole'], T:['whole']}

export function parcel(p) {
  const row = p.n-annex.north, column = p.k-annex.downtown.west
  const code = forms[row][column], H = heights[row][column]
  const random = p.random
  const {park} = annex
  // Face the park if there is one alongside, otherwise the wider avenue.
  // Blocks either side of the canyon turn their towers to it instead.
  const flipX = p.k === canyon ? false : p.k < park.west ? true : p.k > park.east ? false : random() < .5
  const flipZ = p.n < park.north ? true : p.n > park.south ? false : random() < .5
  const mass = frame(p,flipX,flipZ)
  if (code[0] === 'M') return civic(p,mass,H,random,code[1])
  const lined = p.k === canyon || p.k === canyon-1
  const options = lined && lining[code[0]] || choices[code[0]]
  const layout = layouts[options[Math.floor(random()*options.length)]]
  const turn = Math.floor(random()*4)
  const tiers = layout(mass,random,rect => tower(p,mass,code[0],rect,H,random))
  if (code[0] === 'T') {
    const [,a,c] = tiers
    const [left,right] = a.x < c.x ? [a,c] : [c,a]
    const low = Math.min(a.top,c.top)
    bridge(p,left,right,low*(.3+random()*.12),a.color)
    bridge(p,left,right,low*(.62+random()*.14),a.color)
    crown(p,code[1],[a],random,turn)
    crown(p,'a',[c],random,turn)
  } else crown(p,code[1],tiers,random,turn)
}

// The low blocks at the head of the park: stone halls with a garden roof.
function civic(p, mass, H, random) {
  const tiers = ziggurat(mass,[4,22,52,54],H,pick(stone,random),random)
  grove(p,tiers[tiers.length-1],random)
  infill(mass,[0,0,26,17],random,40)
  infill(mass,[30,0,56,17],random,40)
}
