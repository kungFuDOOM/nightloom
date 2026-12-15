// The front door of each building, on its widest street face, where the
// city's market lays a lobby or a house door in the middle of the wall
// (world/uptown/market/layout.js portal): what stands out from it
// says what the building is. Apartment houses and hotels reach a cloth
// canopy on brass poles across the pavement towards the kerb; office and
// glass towers turn a revolving door under a deep lit slab; the hotels
// hang a marquee edged with bulbs; walk-ups and the rest keep a pair of
// lamps by the door. Stoops are the street dressing's.
import {storefront} from './shoplights.js'
import {bulb as bulbs} from '../../world/uptown/roofline/metal.js'

const pavement = -19.05
// Today's swatches only: the market's iron and lamps (world/uptown/market.js),
// the door brass and glass of world/uptown/masonry.js, the roof bulbs of
// world/uptown/roofline/metal.js; cloth and trim from the building's own
// palette (world/uptown/shells.js paints).
const coat = (color,kind = 'paint',ao = 1) => ({color,kind,ao})
const light = (color,glow) => ({color,glow})
const brass = coat(0xbe8852,'zinc'), iron = coat(0x424355,'iron')
const glass = {color:0xd99673,kind:'glass',glow:-.94}
const lamp = light(0xffcc86,-1.37), downlight = light(0xffc287,-1.18)

// The face the front door is on and what kind of door: the widest face on
// a street whose ground floor the market gives a lobby or a house door.
export function front(r) {
  if (!r.ground) return null
  let best = null
  for (const f of r.faces) {
    // On a street, not into a court or a gap between buildings.
    if (!f.street || f.blank || f.width < 8 || f.tenant || !(f.gap <= 14)) continue
    const style = storefront(f)
    if (style !== 'lobby' && style !== 'home') continue
    if (!best || f.width > best.f.width) best = {f,style}
  }
  return best
}

function what(r,style) {
  if (r.type === 'office' || r.type === 'glass') return 'revolving'
  if (r.type === 'deco' && (r.district === 'parade' || r.district === 'opera') && r.key%3 === 0) return 'marquee'
  if ((r.type === 'suite' || r.type === 'deco') && style === 'lobby') return 'canopy'
  return 'lamps'
}

// A cloth canopy from the wall to the kerb, on two pairs of poles.
function canopy(kit,f,r) {
  const p = r.palette, cloth = {...p.rail,kind:'cloth'}, under = {...p.rail,kind:'cloth',ao:.61}
  const w = 2.7, reach = 3.6, y = pavement+4.15, drop = .38
  kit.face(f,170,b => {
    const l = -w/2, c = w/2
    // The top, the valance round the three open sides, the underside.
    b.quad([l,y+.12,reach],[c,y+.12,reach],[c,y+.12,0],[l,y+.12,0],cloth)
    b.quad([l,y-drop,reach],[c,y-drop,reach],[c,y+.12,reach],[l,y+.12,reach],cloth)
    b.quad([l,y-drop,0],[l,y-drop,reach],[l,y+.12,reach],[l,y+.12,0],cloth)
    b.quad([c,y-drop,reach],[c,y-drop,0],[c,y+.12,0],[c,y+.12,reach],cloth)
    b.quad([l,y,0],[c,y,0],[c,y,reach],[l,y,reach],under)
    // A pale band of the house number's lettering colour along the front.
    b.quad([l+.3,y-drop+.1,reach+.01],[c-.3,y-drop+.1,reach+.01],[c-.3,y-drop+.2,reach+.01],[l+.3,y-drop+.2,reach+.01],
      p.lip)
    b.quad([l+.2,y-.02,.2],[c-.2,y-.02,.2],[c-.2,y-.02,reach-.2],[l+.2,y-.02,reach-.2],downlight)
  })
  kit.face(f,76,b => {
    for (const x of [-w/2+.08,w/2-.08]) for (const z of [reach-.1,reach*.5]) {
      b.rod([x,pavement,z],[x,y,z],.035,brass,6,.035,false)
      b.box(x,pavement+.04,z,.14,.08,.14,brass)
    }
  })
  const nx = Math.sin(f.yaw), nz = Math.cos(f.yaw)
  kit.ctx.solid(f.x+nx*reach/2,y+(.12-drop)/2,f.z+nz*reach/2,w,drop+.12,reach,{tag:'awning',grip:false,yaw:f.yaw})
}

// A revolving door in a glass drum under a deep slab with downlights.
function revolving(kit,f,r) {
  const slab = Math.min(f.width-1,9+r.key%5), deep = 2.6, y = pavement+4.6
  const metal = r.palette?.rail ?? iron
  kit.face(f,170,b => {
    b.box(0,y+.18,deep/2,slab,.36,deep,metal)
    b.quad([-slab/2+.3,y-.005,.3],[slab/2-.3,y-.005,.3],[slab/2-.3,y-.005,deep-.3],[-slab/2+.3,y-.005,deep-.3],downlight)
    // The drum, half out of the wall, and its bronze lid.
    b.rod([0,pavement,.3],[0,pavement+2.75,.3],1.35,glass,10,1.35,false)
    b.rod([0,pavement+2.75,.3],[0,pavement+3.05,.3],1.45,brass,10,1.45,true)
    // Its frame: the iron mullions between the curved panes, a brass kick
    // band at the foot.
    for (let k = 0; k < 10; k++) {
      const a = (k+.5)*Math.PI/5, x = Math.cos(a)*1.37, z = .3+Math.sin(a)*1.37
      if (z < .05) continue
      b.rod([x,pavement,z],[x,pavement+2.75,z],.035,iron,4,.035,false)
    }
    b.rod([0,pavement,.3],[0,pavement+.32,.3],1.38,brass,10,1.38,false)
  })
  kit.face(f,76,b => {
    // The four wings, a quarter turn apart, and the threshold.
    for (let k = 0; k < 2; k++) {
      const a = k*Math.PI/2+.4, c = Math.cos(a)*1.3, s = Math.sin(a)*1.3
      const p = [[-c,pavement+.05,.3-s],[c,pavement+.05,.3+s],[c,pavement+2.7,.3+s],[-c,pavement+2.7,.3-s]]
      b.quad(...p,iron)
      b.quad(p[1],p[0],p[3],p[2],iron)
    }
    b.box(0,pavement+.02,.3,3,.04,2.9,brass)
  })
  const nx = Math.sin(f.yaw), nz = Math.cos(f.yaw)
  kit.ctx.solid(f.x+nx*deep/2,y+.18,f.z+nz*deep/2,slab,.36,deep,{tag:'awning',grip:false,yaw:f.yaw})
}

// A hotel marquee: a deep box over the door, its edge lined with bulbs.
function marquee(kit,f,r) {
  const w = Math.min(f.width-2,8+r.key%4), deep = 3, y = pavement+4.1, h = .9
  const face = r.key%2 ? r.palette.rail : r.palette.coping
  kit.face(f,170,b => {
    b.box(0,y+h/2,deep/2,w,h,deep,face)
    b.quad([-w/2,y-.01,0],[w/2,y-.01,0],[w/2,y-.01,deep],[-w/2,y-.01,deep],downlight)
    // Rows of bulbs along the front and the two ends.
    for (const yy of [y+.16,y+h-.22]) {
      b.quad([-w/2+.1,yy,deep+.015],[w/2-.1,yy,deep+.015],[w/2-.1,yy+.07,deep+.015],[-w/2+.1,yy+.07,deep+.015],bulbs)
      for (const s of [-1,1]) {
        const x = s*(w/2+.015)
        b.quad([x,yy,s > 0 ? deep-.1 : .1],[x,yy,s > 0 ? .1 : deep-.1],[x,yy+.07,s > 0 ? .1 : deep-.1],[x,yy+.07,s > 0 ? deep-.1 : .1],bulbs)
      }
    }
  })
  kit.face(f,76,b => {
    for (const s of [-1,1]) b.rod([s*(w/2-.3),y+h,deep-.3],[s*(w/2-.3),y+h+1.6,.05],.03,iron,5,.03,false)
  })
  const nx = Math.sin(f.yaw), nz = Math.cos(f.yaw)
  kit.ctx.solid(f.x+nx*deep/2,y+h/2,f.z+nz*deep/2,w,h,deep,{tag:'awning',grip:false,yaw:f.yaw})
}

// Two lamps by the door.
function lamps(kit,f,style) {
  const half = style === 'home' ? 1.5 : 1.9
  kit.face(f,76,b => {
    for (const s of [-1,1]) {
      b.box(s*half,pavement+2.55,.16,.22,.34,.2,iron)
      b.box(s*half,pavement+2.55,.27,.15,.26,.03,lamp)
    }
  })
}

export function entrances(kit) {
  for (const r of kit.lots) {
    const door = front(r)
    if (!door) continue
    const {f,style} = door
    const kind = what(r,style)
    if (kind === 'canopy') canopy(kit,f,r)
    else if (kind === 'revolving') revolving(kit,f,r)
    else if (kind === 'marquee') marquee(kit,f,r)
    else lamps(kit,f,style)
  }
}
