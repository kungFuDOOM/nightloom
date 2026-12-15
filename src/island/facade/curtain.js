// The curtain walls of the office and glass towers, so that no two blocks
// of them read alike: the bay width, how much of each storey is glass and
// what fills the spandrels between, deep metal fins, sunshades over the
// ribbon windows and a lit band under the roof. The city's own glazing
// profiles (world/uptown/shells.js, keyed there by the street block) are
// the first seven; the rest are the island's: ribbon windows over enamel
// spandrels, finned walls and the narrow pinstripe.
import {panel,course} from '../../world/uptown/relief.js'
import {brass,iron,zinc,bulb} from '../../world/uptown/roofline/metal.js'

// pitch (bay width), xFill and yFill of the windows; atlas: the shader's
// window row; spandrel: the wall colour between the windows; fin: fins
// every so many bays, and how deep; louvre: a sunshade over each storey.
const skins = [
  {pitch:2.69,xFill:.89,yFill:.74},
  {pitch:2.264,xFill:.938,yFill:.947},
  {pitch:3.128,xFill:.832,yFill:.874},
  {pitch:3.672,xFill:.963,yFill:.629},
  {pitch:1.94,xFill:.794,yFill:.915},
  {pitch:2.865,xFill:.94,yFill:.823},
  {pitch:2.511,xFill:.892,yFill:.708},
  {pitch:1.62,xFill:.97,yFill:.52,atlas:4,spandrel:true,louvre:true},
  {pitch:1.85,xFill:.96,yFill:.58,atlas:4,spandrel:true},
  {pitch:1.55,xFill:.86,yFill:.9,fin:[1,.62]},
  {pitch:3.1,xFill:.9,yFill:.8,fin:[1,.95]},
  {pitch:1.25,xFill:.82,yFill:.88,fin:[2,.45]}
]
// Spandrels in the city's warm enamels (world/uptown/masonry.js) and the
// warm stones of its exchange district (world/uptown/plan.js).
const spandrels = [0x925252,0x8d735a,0x966e6b,0xab8a84]
// Fins in the roof metals of world/uptown/roofline/metal.js.
const metals = [brass,iron,zinc]
// The light under the roof: the city's bulb and its doorway lamps.
const lamps = [bulb,{color:0xffbc78,glow:-1.48},{color:0xffcc86,glow:-1.37}]

const glassy = t => t === 'glass' || t === 'office'

// The skin a building wears, the same on all its tiers and in the far
// tier (style.js gives it), from the building's type and id.
export function skin(type,id) {
  if (!glassy(type)) return null
  const k = (id >>> 4)%1000003
  // Office blocks keep their own windows more often than glass towers.
  if (type === 'office' && k%3 !== 0) return null
  const s = skins[(k*7+3)%skins.length]
  return {...s,spandrel:s.spandrel ? spandrels[(k >>> 3)%spandrels.length] : null,metal:metals[(k >>> 2)%metals.length]}
}

// The window grid a wall is drawn with under its skin.
export function clad(f,s) {
  const cols = Math.max(1,Math.round(f.width/s.pitch))
  return {cols,xFill:s.xFill,yFill:s.yFill}
}

export function curtain(kit,street) {
  for (const r of kit.lots) {
    if (!glassy(r.type) || !r.palette) continue
    const s = r.skin
    const tall = r.top-street
    for (const f of r.faces) {
      if (f.blank || f.flat || f.width < 4 || !f.grid) continue
      const g = f.grid, foot = Math.max(g.base,street+5)
      if (r.top-foot < 4) continue
      if (s?.fin) {
        const [every,deep] = s.fin, m = s.metal
        // Fins on the mullions, standing out of the glass edge on.
        kit.face(f,218,b => {
          for (let i = every; i < g.cols; i += every) {
            const x = i*g.pitch-f.width/2, w = .07
            b.quad([x-w,foot,0],[x-w,foot,deep],[x-w,r.top-.3,deep],[x-w,r.top-.3,0],m)
            b.quad([x+w,foot,deep],[x+w,foot,0],[x+w,r.top-.3,0],[x+w,r.top-.3,deep],m)
            panel(b,x,foot,deep,w*2,r.top-.3-foot,m)
          }
        })
      }
      if (s?.louvre) {
        // A thin sunshade over every storey's ribbon of glass.
        kit.face(f,218,b => {
          for (let j = 1; j < g.rows; j++) {
            const y = g.base+j*g.rise-g.rise*(1-g.yFill)*.5
            if (y < foot+1) continue
            course(b,0,f.width-.1,y,.07,.48,s.metal,s.metal)
          }
        })
      }
      // The heavier mullions of a plain curtain wall, every few bays, which
      // set its rhythm from the middle distance.
      if (!s?.fin && !s?.louvre && r.key%5 < 2 && g.cols > 5) {
        const every = 2+r.key%3, m = s?.metal ?? r.palette.rail
        kit.face(f,218,b => {
          for (let i = every; i < g.cols; i += every) {
            const x = i*g.pitch-f.width/2
            course(b,x,.16,foot,r.top-.3-foot,.18,m,m)
          }
        })
      }
      // Mechanical floors: a storey of bronze louvres every dozen or more,
      // behind a ledge, read as bands up a tall tower.
      if (tall >= 80 && g.rows > 8) {
        const every = 12+r.key%9, m = brass
        const bands = []
        for (let j = every; j < g.rows-3; j += every) bands.push(j)
        kit.face(f,400,b => {
          for (const j of bands) {
            const y = g.base+j*g.rise
            if (y < foot+g.rise) continue
            panel(b,0,y+.1,.05,f.width-.12,g.rise-.2,m)
            course(b,0,f.width-.04,y+g.rise-.1,.14,.3,r.palette.shade,r.palette.shade)
          }
        })
      }
      // The lit band under the roof of a tower, seen across the city.
      if (r.free && tall >= 30) {
        const lamp = lamps[(r.key >>> 4)%lamps.length]
        kit.face(f,Infinity,b => panel(b,0,r.top-1.05,.06,f.width-.3,.32,lamp))
      }
    }
  }
}
