// How a building is painted, from its family, its data and its id: wall
// and trim colours, the kind of surface, the window rhythm the facade
// shader draws (the same lit rooms as the rest of the city), cornice,
// parapet, setbacks and what stands on the roof. Rules only: nothing here
// knows any one building.
import {WALKUP,PREWAR,SETBACK,MODERN,SUPERTALL,LOFT,CIVIC,HOUSING,SMALL} from './classify.js'
import {skin} from './facade/curtain.js'

// Window types of the facade shader: atlas row, bay width, storey height,
// aperture across and up, and the wall's surface kind.
export const openings = {
  home:   [0,2.87,3.21,.49,.614,'brick'],
  mill:   [1,4.38,4.02,.71,.615,'brick'],
  deco:   [2,2.83,3.65,.57,.673,'stone'],
  glass:  [3,2.33,3.94,.954,.853,'zinc'],
  office: [4,4.36,3.89,.91,.588,'stone'],
  suite:  [5,3.62,3.38,.672,.663,'sand']
}

// Walls by family, in the city's own saturated dusk palette. The stone
// and buff of the prewar, setback and civic blocks lean to the old city's
// own terracotta, ochre and salmon (the blocks of world/blocks and the parade
// district of world/uptown/plan.js) rather than grey. A few pale creams,
// taupes and a lavender stay: in shade and at night they read violet, where
// a buff would read grey.
const walls = {
  [WALKUP]: [0x934a43,0xa45453,0x8d4756,0x7e4b45,0xac6954,0x8a5a4c,0xc8a48a,0xcd7e63,0x765469,0xba8a60,
    0x6e3b3a,0xd2b48c,0x5e5a6e,0x9c7c5c,0xb5664e,0x83606f,0xc9a36b,0x4f5a66],
  [PREWAR]: [0xb78562,0xc19073,0xab886d,0xe0ab78,0xb58065,0x9e8277,0xcd7e63,0xc99c7a,0x955944,0xc79766,
    0xe8d6b8,0xc7946c,0x8c6a5a,0xb9a27a,0xce9467,0xba6b4b,0x7f5a52,0xbd9561,0xa36b55],
  [SETBACK]: [0xc68661,0xb78562,0xbd9561,0xa66255,0xcc8653,0xab7f62,0xae7a56,0xe3d3b5,0x8f7a8a,0xb8705a,0xb37557],
  // The old city's exchange district (world/uptown/plan.js).
  [MODERN]: [0x436576,0x86819a,0x966e6b,0x4a5568,0xab8a84,0x4e7780,0x607488,0xada6a3],
  [SUPERTALL]: [0x4e7780,0x607488,0x86819a,0x436576],
  [LOFT]: [0x934a43,0x734654,0x955944,0xab7f62,0x8c7677,0xb47754,0x695263,0xa89378,0xc6a77e,0x7d6b5d,0xd1b494,0x5f4b4f],
  [CIVIC]: [0xce9467,0xc68661,0xbd9561,0x8a626b,0xa66255,0xc79766,0xba6b4b,0xb07a62],
  [HOUSING]: [0x97505a,0x934a43,0xa45453,0xab7f62,0x8d4756,0xb7a08a,0x7a6a72,0xc08a6a],
  [SMALL]: [0x8a7476,0x735565,0x917575]
}
// Common brick for the lot-line walls: the walk-ups' own reds.
const commons = [0x934a43,0xa45453,0x8d4756,0x7e4b45,0x6e3b3a,0xb5664e]
const roofs = [0x61525e,0x58566c,0x716371,0x595565,0x725665,0x635e74]
// Transmitted colour and silvering for curtain walls.
const coats = [[1.36,.917,.979,.087],[.67,1.229,1.364,.139],[.665,1.363,1.071,.082],[.819,.878,1.191,-.096],
  [1.371,1.084,.755,.117],[.697,1.139,1.217,-.096],[1.24,.858,1.283,.067]]

// The glass coat, moved off the blue and green coats two times in three
// onto the rose and amber ones.
const warmCoat = (c,id) => {
  const k = Math.floor(c*coats.length)
  return k === 0 || k === 4 || k === 6 || (id >>> 9)%3 === 0 ? coats[k] : coats[(id >>> 11)%2 ? 0 : 4]
}

export const dye = (color,gain=1) => [
  Math.min(1,(color >> 16)*gain/255),
  Math.min(1,((color >> 8) & 255)*gain/255),
  Math.min(1,(color & 255)*gain/255)
]

// A small deterministic generator from a 32-bit seed.
export function random(seed) {
  let s = seed | 0
  return () => {
    s = (s+0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15),s | 1)
    t ^= t+Math.imul(t ^ (t >>> 7),t | 61)
    return ((t ^ (t >>> 14)) >>> 0)/4294967296
  }
}

// b: {id,height,floors,year,family,cls,area,real}; band: index of the island
// band (0 the Financial District ... 7 the far north). height is as built
// (scale.js), real the data's own height (height when not given): what a
// building is (a house or an apartment house, a setback tower, a spire) is
// read from its real height, so the island's mix of kinds stays the city's
// however tall it is built; what it is built of, from the built one.
export function style(b,band=4) {
  const rnd = random(b.id)
  const real = b.real ?? b.height
  const f = b.family, year = b.year
  let type = 'home'
  if (f === LOFT) type = year && year < 1935 ? 'mill' : rnd() < .5 ? 'mill' : 'office'
  else if (f === SETBACK) type = 'deco'
  else if (f === MODERN) {
    type = year && year < 1982 ? (rnd() < .6 ? 'office' : 'glass') : rnd() < .8 ? 'glass' : 'office'
    // As in the old city, glass is the exception: of the towers that
    // would be glass, most apartment towers are brick and sand and many
    // offices stone and metal panel.
    const use = (b.cls || ' ')[0], roll = (b.id >>> 7)%10
    if (type === 'glass') {
      if (use === 'D' || use === 'R' || use === 'C' || use === 'H') type = roll < 4 ? 'office' : roll < 6 ? 'suite' : type
      else if (roll < 4) type = 'office'
    }
  }
  else if (f === SUPERTALL) type = 'glass'
  else if (f === CIVIC) type = rnd() < .6 ? 'suite' : 'deco'
  else if (f === PREWAR) {
    // The tax class tells hotels and offices from apartment houses.
    const use = (b.cls || ' ')[0], pick = rnd()
    type = use === 'H' ? 'deco' : use === 'O' ? (real > 31 || pick < .3 ? 'deco' : 'mill') :
      real > 31 ? (pick < .5 ? 'suite' : 'deco') : pick < .75 ? 'home' : 'suite'
  }
  else if (f === HOUSING) type = 'home'
  const [atlas,pitch,storey,xFill,yFill,kind] = openings[type]
  // Modern apartment towers in the walk-ups' and housing's own brick.
  // The sheds and kiosks are built up to the walk-ups' height as the island
  // is (scale.js lifts its lowest most): one built over 12 m is drawn as a
  // walk-up, in its brick with its windows, not as a blank painted block.
  const grown = f === SMALL && b.height > 12
  const list = f === MODERN && type === 'suite' ? walls[HOUSING] : grown ? walls[WALKUP] : walls[f]
  // Neighbourhood leans: warmer brick downtown and in the Village, paler
  // stone along the park and in Midtown.
  let pick = Math.floor(rnd()*list.length)
  if ((band === 2 || band === 1) && f === PREWAR && rnd() < .5) pick = Math.floor(rnd()*3)+7
  const color = list[pick]
  const shade = .84+.3*rnd()
  // Storeys from the data when it is plausible, else from the window type.
  let floor = b.floors > 1 ? b.height/b.floors : storey
  if (!(floor > 2.6 && floor < 6)) floor = storey*(.94+.12*rnd())
  // The data's storeys are spread over the built height, so a storey over
  // 4.6 m is a lift, not a lofty floor: the type's own storey is kept
  // (its jitter from the id, leaving the rest of the building's draws).
  else if (floor >= 4.6) floor = storey*(.94+.12*random(b.id ^ 0x5eed)())
  const glassy = type === 'glass' || type === 'office'
  // Fronts in another material than the window type's own: limestone and
  // brownstone among the brick houses, brick among the stone hotels.
  const cut = rnd()
  const face = f === SMALL ? (grown ? 'brick' : 'paint') : type === 'home' && f === PREWAR && cut < .3 ? 'stone' :
    type === 'home' && cut < .12 ? 'sand' : type === 'suite' && cut < .4 ? 'brick' :
    type === 'deco' && cut < .3 ? 'brick' : kind
  // Curtain walls in a dozen skins (facade/curtain.js).
  const sk = skin(type,b.id)
  // Lot-line walls are common brick, whatever the front is made of: the
  // house's own brick, or a builder's red, brown or soot-dark one.
  const brick = face === 'brick' ? dye(color,shade) : dye(commons[b.id%commons.length],shade)
  const st = {
    type,atlas:sk?.atlas ?? atlas,floor,skin:sk,party:f === SMALL && !grown ? null : {color:brick,kind:'brick'},windows:f !== SMALL || grown,
    pitch:pitch*(.9+.2*rnd()),
    xFill:Math.min(.956,xFill*(1+.04*(rnd()-.5))),
    yFill:yFill*(1+.05*(rnd()-.5)),
    kind:face,wall:sk?.spandrel != null ? dye(sk.spandrel) : dye(color,shade),
    trim:dye(glassy ? 0x8c9298 : color,glassy ? 1 : 1.14),
    roof:dye(roofs[b.id%6]),roofKind:glassy && rnd() < .4 ? 'zinc' : 'tar',
    coat:glassy ? warmCoat(rnd(),b.id) : [1,1,1,0],
    key:[b.id%17,b.id%31],seed:b.id%2371,
    cornice:(f === PREWAR || f === SETBACK || f === CIVIC || (f === WALKUP || grown) && b.height > 9 || f === LOFT && year && year < 1930) && rnd() < .92,
    parapet:!glassy && (f !== SMALL || grown),
    penthouse:(f === MODERN || f === SUPERTALL || f === HOUSING) && b.area > 300,
    setback:(f === SETBACK && real > 85 || f === SUPERTALL || f === MODERN && real > 170 && rnd() < .35),
    spire:(f === SETBACK && real > 160 && rnd() < .6) || f === SUPERTALL && rnd() < .5,
    // How much taller it is built than it stands (for the facades' choices).
    lift:real > 0 ? Math.max(1,b.height/real) : 1,
    rnd
  }
  if (sk) Object.assign(st,{pitch:sk.pitch,xFill:sk.xFill,yFill:sk.yFill})
  return st
}
