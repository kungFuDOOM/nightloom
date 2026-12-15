// Window by window trim on the masonry: stone sills under every opening,
// hoods, flat lintels or cast arches over them, and the bracketed sheet
// metal cornice that tops the tenements, lofts and apartment houses (a
// plainer stone one on every setback and on the taller towers). The
// same profiles as the city's own blocks (world/blocks/relief.js trim and
// world/uptown/relief.js), laid out on the window grid the shells give
// each face, so they sit exactly around the lit rooms of the wall shader.
import {course,panel} from '../../world/uptown/relief.js'

const masonry = t => t === 'home' || t === 'mill' || t === 'suite' || t === 'deco'

// A small block standing out of the wall: its front, top and underside
// (the sides are too thin to read and cost as much again).
function ledge(b,x,y,w,h,d,front,top = front,under = front) {
  const l = x-w/2, r = x+w/2, y1 = y+h
  b.quad([l,y,d],[r,y,d],[r,y1,d],[l,y1,d],front)
  b.quad([l,y1,d],[r,y1,d],[r,y1,0],[l,y1,0],top)
  b.quad([l,y,0],[r,y,0],[r,y,d],[l,y,d],under)
}

// A cornice standing a metre or more proud is a ledge a body can land on
// or run into: it collides up to its crown moulding. A climber coming up
// the wall reaches round it as round any projecting storey of the city's
// own blocks: a solid at least STOREY tall standing at most about REACH
// proud of the wall it climbs, its back meeting that wall. So the collider
// is the cornice's crown, out to REACH (its last few centimetres of
// moulding are left to the eye), reaching down past its soffit over its
// frieze and brackets, and BACK into the wall, so it meets the building's
// collision box wherever that box's face stands a little inside the
// drawn one; the tile turns it square to that box (build.js), as the
// climb reaches only round a storey square to the wall it climbs.
const STOREY = 2.55, REACH = 1.1, BACK = .3
function shelf(kit,f,y,h,d) {
  if (d < 1) return
  const top = y+h, out = Math.min(d,REACH), tall = Math.max(h,STOREY), mid = (out-BACK)/2
  kit.ctx.solid(f.x+f.nx*mid,top-tall/2,f.z+f.nz*mid,f.width,tall,out+BACK,{yaw:f.yaw,tag:'building',square:true})
}

// A shallow cast arch over an opening (as world/blocks/relief.js castArch).
function arch(b,x,y,w,p) {
  const span = w*.59, rise = w*.15, count = 4
  const point = (i,h,d) => {
    const t = i/count*2-1
    return [x+span*t,y-rise*t*t+h,d]
  }
  for (let i = 0; i < count; i++) {
    const a = point(i,.014,.116), c = point(i+1,.014,.116)
    b.quad(a,c,point(i+1,.186,.123),point(i,.186,.123),i === 1 || i === 2 ? p.lintel : p.coping)
  }
  b.quad([x-.1,y,.17],[x+.1,y,.17],[x+.168,y+.23,.17],[x-.168,y+.23,.17],p.lintel)
}

export function trim(kit,street) {
  for (const r of kit.lots) {
    if (!masonry(r.type) || !r.palette) continue
    const p = r.palette, key = r.key
    // How the openings are dressed, fixed for the building.
    const head = r.type === 'mill' ? 'lintel' : ['hood','arch','lintel','hood','plain'][key%5]
    const tall = r.top-street
    for (const f of r.faces) {
      if (f.blank || f.flat || f.width < 4 || !f.grid) continue
      const g = f.grid
      const pitch = g.pitch, open = pitch*g.xFill, rise = g.rise, high = rise*g.yFill
      // A sill course along every storey in the wall's own brick or stone,
      // seen from the middle distance: the step in the wall the city's ink
      // follows (the window by window sills and heads below take over close
      // by).
      const own = {color:r.color,kind:f.kind ?? 'brick'}
      kit.face(f,190,b => {
        for (let j = 0; j < g.rows; j++) {
          const sill = g.base+(j+(1-g.yFill)*.5)*rise
          if (sill < street+5.2) continue
          course(b,0,f.width,sill-.12,.12,.1,own,own)
        }
      })
      // Street faces of the masonry blocks, and the lower storeys of the
      // masonry towers along the street.
      if (!f.street) continue
      const rows = Math.min(g.rows,8)
      // The first storey above the shops.
      let low = 0
      while (low < rows && g.base+(low+(1-g.yFill)*.5)*rise < street+5.2) low++
      kit.face(f,96,b => {
        for (let j = low; j < rows; j++) {
          const sill = g.base+(j+(1-g.yFill)*.5)*rise
          const top = sill+high
          for (let i = 0; i < g.cols; i++) {
            const x = (i+.5)*pitch-f.width/2
            const w = open+.24
            course(b,x,w,sill-.13,.13,.16,p.lintel,p.lip)
            // Round the hooded and arched openings of the lowest storeys
            // above the shops, the stone jambs: a face and the return into
            // the opening, whose edge gives the window its depth.
            if ((head === 'hood' || head === 'arch') && j < low+4) for (const side of [-1,1]) {
              const a = x+side*open/2, o = a+side*.12
              b.quad(side < 0 ? [o,sill,.07] : [a,sill,.07],side < 0 ? [a,sill,.07] : [o,sill,.07],
                side < 0 ? [a,top,.07] : [o,top,.07],side < 0 ? [o,top,.07] : [a,top,.07],p.lintel)
              b.quad(side < 0 ? [a,sill,.07] : [a,sill,0],side < 0 ? [a,sill,0] : [a,sill,.07],
                side < 0 ? [a,top,0] : [a,top,.07],side < 0 ? [a,top,.07] : [a,top,0],p.shade)
            }
            if (head === 'hood') {
              // A hood: its face and the sloped weathering on top.
              const l = x-w/2-.08, r = x+w/2+.08, y = top+.04
              b.quad([l,y,.2],[r,y,.2],[r,y+.2,.2],[l,y+.2,.2],p.lintel)
              b.quad([l,y+.2,.2],[r,y+.2,.2],[r,y+.3,0],[l,y+.3,0],p.lip)
            }
            else if (head === 'arch') arch(b,x,top,open,p)
            else if (head === 'lintel') panel(b,x,top,.06,w,.26,p.lintel)
          }
        }
      })
    }
    // A step in a terraced block, and the top of a taller masonry tower or
    // a stone (deco) block of any height: a plain stone cornice, frieze, ledge and crown moulding, that draws
    // the line the eye follows along the street from above.
    // A cornice is drawn for the street to see it: on a block built
    // taller than about ten storeys it grows with the wall, up to half as
    // big again at sixteen.
    const big = Math.min(1.5,Math.max(1,tall/36))
    if (r.upper || r.free && (tall > 75 || r.type === 'deco')) {
      const deep = r.upper ? .55 : .9*big, band = r.upper ? .5 : .8*big
      for (const f of r.faces) {
        if (f.blank || f.width < 3) continue
        const y = r.top-band-.1
        kit.face(f,520,b => {
          panel(b,0,y-.4*big,.04,f.width,.4*big,p.shade)
          ledge(b,0,y,f.width+deep*1.4,band,deep,p.lintel,p.lip,p.shade)
          ledge(b,0,y+band,f.width+deep*1.6,.1,deep+.08,p.lip)
        })
        shelf(kit,f,y,band+.1,deep+.08)
      }
      continue
    }
    // The cornice of the walk-ups, lofts and apartment houses: a deep sheet
    // metal box on scrolled brackets, one bracket a bay.
    if (!r.free || r.type === 'deco') continue
    if (key%7 === 3) continue
    const depth = (r.type === 'mill' ? .62 : .82)*big, band = (r.type === 'mill' ? .7 : 1.05)*big
    for (const f of r.faces) {
      if (f.blank || f.width < 3 || !f.grid) continue
      const g = f.grid, y = r.top-band-.12
      kit.face(f,520,b => {
        // Frieze, the overhanging box and its soffit, the crown moulding.
        panel(b,0,y-.55*big,.05,f.width,.55*big,p.shade)
        ledge(b,0,y,f.width+depth*1.6,band,depth,p.rail,p.lip,p.shade)
        ledge(b,0,y+band,f.width+depth*1.8,.12,depth+.1,p.lip)
      })
      shelf(kit,f,y,band+.12,depth+.1)
      kit.face(f,170,b => {
        // Scrolled brackets at every other bay, and a row of dentils.
        for (let i = 0; i <= g.cols; i += g.cols > 6 ? 2 : 1) {
          const x = i*g.pitch-f.width/2
          ledge(b,x,y-.62*big,.16*big,.62*big,depth*.84,p.coping,p.coping,p.shade)
        }
        panel(b,0,y-.12,depth-.06,f.width,.1,p.lintel)
      })
    }
  }
}
