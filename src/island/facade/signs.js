// Signs on the island's buildings, painted on the city's own sign sheet
// (world/uptown/marks): faded advertisements on the blank party walls that
// stand clear of their lower neighbours, enamel blade signs over theatre,
// hotel and club fronts, and the odd billboard frame on a low roof. All of
// it original art from that sheet; none of it names a real business.
import {press} from '../../world/uptown/marks/atlas.js'
import {billboard,print} from '../../world/uptown/marks/frames.js'
import {marquee} from '../../world/uptown/marks/marquees.js'

// The sheet's layout, worked out once a worker.
const sheets = []

// The blade signs, in the sheet's order, and the shop each one hangs over.
const blades = ['ROLL','Coda','HOTEL','CRAB','JAZZ','BIKES','OPTIC','FLORIST']
// Proportions of the painted wall fields on the sheet (width over height).
const fields = [.92,.9,.88,.95,.9,.93]

function chance(seed,salt) {
  return (Math.imul(seed ^ salt,0x9e3779b1) >>> 0)/4294967296
}

// lots: the building's tiers; street: the street level; band: part of the island.
export function signs(kit,lots,street,band) {
  const sheet = sheets[kit.ctx.low ? 1 : 0] ??= press(kit.ctx.low)
  const ground = lots[0], roof = lots.at(-1), key = ground.key
  const masonry = t => t === 'home' || t === 'mill' || t === 'suite' || t === 'deco'
  // A faded advertisement on the tallest stretch of bare party wall.
  // (Towers of any kind show the painters a lot-line wall now and then.)
  if (chance(key,0x51ed) < (masonry(ground.type) ? .55 : .4)) {
    let best = null, room = 0
    for (const r of lots) for (const f of r.faces) {
      if (!f.blank || f.cover < 0 || f.width < 11) continue
      const clear = r.top-Math.max(r.base,street+f.cover)
      if (clear > room) { room = clear; best = f }
    }
    if (best && room > 13) ghost(kit,best,sheet,key%6,street)
  }
  // Blade signs over the shops of the theatre and hotel streets.
  const showy = ground.district === 'parade' || ground.district === 'opera' || band === 4
  if (showy && ground.top-street > 14 && chance(key,0xb1ade) < (band === 4 ? .16 : .09)) {
    const f = ground.faces.filter(f => f.street && f.width >= 8).sort((a,b) => b.width-a.width)[0]
    if (f) {
      const i = key%8
      f.tenant = blades[i]
      marquee(kit,f,sheet.blade[i],i)
    }
  }
  // A billboard on a low roof that faces a street.
  if (roof.free && !roof.low && roof.top-street < 70 && roof.top-street > 12 && chance(key,0xb0a4d) < (band === 4 ? .09 : .035)) {
    const own = roof === ground ? roof.faces : ground.faces
    const f = own.filter(f => f.street && f.width >= 14)[0]
    const face = f && roof.faces.find(q => q.dir === f.dir && q.width >= 14)
    if (face) {
      roof.board = face.dir
      billboard(kit,face,sheet.rooftop[key%4],key%4)
    }
  }
}

// A painted field near the top of a party wall, framed by the brick it
// is painted on.
function ghost(kit,f,sheet,i,street) {
  const {r} = f
  const cap = 1.6+(r.key%5)*.4
  const top = r.top-cap
  const clear = top-Math.max(r.base,street+f.cover)-1.5
  let w = Math.min(f.width-3,12+(r.key%7)*1.4)
  let h = w/fields[i]
  if (h > clear) { h = clear; w = h*fields[i] }
  if (w < 7) return
  f.sign = true
  const x = (r.key%3-1)*Math.max(0,(f.width-w)/2-1.5)*.6
  const wall = r.party ?? {color:r.color,kind:r.type === 'suite' ? 'sand' : 'brick'}
  kit.face(f,Infinity,b => {
    b.push(x,top-h/2,0)
    print(b,sheet.wall[i],w,h,.044,{kind:wall.kind})
    b.pop()
  },'posters')
  kit.face(f,Infinity,b => {
    for (const end of [-1,1]) b.box(x+end*(w/2+.3),top-h/2,.06,.42,h+.6,.2,wall)
    b.box(x,top-h-.25,.07,w+1,.32,.24,wall)
  })
}
