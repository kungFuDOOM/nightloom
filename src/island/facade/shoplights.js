// The shopfronts (the market of world/uptown/market.js, as its market()
// lays them, with the island's trading streets all shops), and where the
// lit ones are, for the light they throw on the pavement (the city's shop
// spill, drawn on the page). Reads back the lit glass it lays on each street
// face: neighbouring lit panes make one bay, and each bay is one marker at
// the foot of the wall, facing the street, as wide as the bay, in the
// colour of its brightest tinted pane.
//
// kit.markers gets [x, y, z, yaw, width, r, g, b] for each bay, in the
// island frame: x, z the middle of the bay on the wall's face, y the
// pavement, yaw the way the wall faces (the street is along (sin yaw,
// cos yaw)).
import {frontage} from '../../world/uptown/market.js'
import {frontageStyle} from '../../world/uptown/market/merchants.js'

const pavement = -19.05
// The city's own shop spill (world/street/paving.js) for a bay whose panes
// are all untinted.
const spill = 0xffc781

// A stand-in for a batch: keeps the lit glass a drawing lays, in the
// face's own frame, and ignores the rest.
function reader(panes) {
  const target = {
    push() {},pop() {},
    quad(a,b,c,d,style) {
      if (style?.kind !== 'glass' || !(Math.abs(style.glow ?? 0) >= .3)) return
      const xs = [a[0],b[0],c[0],d[0]]
      panes.push({x0:Math.min(...xs),x1:Math.max(...xs),glow:Math.abs(style.glow),color:style.color ?? 0xffffff})
    }
  }
  return new Proxy(target,{get: (t,key) => key in t ? t[key] : () => {}})
}

// Buildings that trade at street level: store and loft buildings, flats
// over shops, and the commercial and mixed lots of the land use survey.
export function trades(b) {
  const use = String(b.cls || ' ')[0]
  return b.landuse === 4 || b.landuse === 5 || use === 'K' || use === 'S' || use === 'L' && b.landuse !== 6
}

// What a street face's ground floor is: on a trading building's frontage
// to a street (within 14 m of its paving) a row of shops, the market's own
// foyer to the floors above set among them; elsewhere the market's choice.
// Towers keep the market's choice, but downtown (r.downtown, facade/index.js),
// where a trading tower's front door is a lobby and its other streets shops.
export function storefront(f) {
  if (f.lobby) return 'lobby'
  const tower = f.r?.type === 'office' || f.r?.type === 'glass'
  return f.r?.trade && (!tower || f.r.downtown) && f.gap <= 14 && !f.tenant ? 'shop' : frontageStyle(f)
}

// Neighbouring panes (less than 0.6 m apart) as bays.
export function bays(panes) {
  const out = []
  for (const p of [...panes].sort((a,b) => a.x0-b.x0)) {
    const last = out.at(-1)
    if (last && p.x0-last.x1 < .6) {
      last.x1 = Math.max(last.x1,p.x1)
      if (p.color !== 0xffffff && (last.color === 0xffffff || p.glow > last.glow)) { last.color = p.color; last.glow = p.glow }
    } else out.push({...p})
  }
  return out
}

export function shopLights(kit) {
  const face = kit.face, found = new Map()
  kit.face = (f,range,fn,name) => {
    face(f,range,fn,name)
    if (name !== 'market') return
    if (!found.has(f)) found.set(f,[])
    fn(reader(found.get(f)))
  }
  try {
    for (const r of kit.lots) for (const f of r.faces) if (f.street) frontage(kit,f,r.district,storefront(f))
  } finally { kit.face = face }
  const g = kit.frame, c = Math.cos(g.yaw), s = Math.sin(g.yaw)
  for (const [f,panes] of found) {
    const fc = Math.cos(f.yaw), fs = Math.sin(f.yaw)
    for (const bay of bays(panes)) {
      const u = (bay.x0+bay.x1)/2
      const lx = f.x+u*fc, lz = f.z-u*fs
      const color = bay.color === 0xffffff ? spill : bay.color
      kit.markers.push([g.x+lx*c+lz*s,pavement+kit.lift,g.z-lx*s+lz*c,f.yaw+g.yaw,bay.x1-bay.x0,
        (color >> 16 & 255)/255,(color >> 8 & 255)/255,(color & 255)/255])
    }
  }
}
