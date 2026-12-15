import { Batch, rng } from '../../batch.js'
import { makePaint, makeWire } from './paint.js'

export const wood = (color, ao = 1) => ({ color, kind: 'wood', ao })
export const iron = (color, ao = 1) => ({ color, kind: 'iron', ao })
export const zinc = color => ({ color, kind: 'zinc' })
export const ink = iron(0x332937), bolt = zinc(0xb19a81)
export const tar = { color: 0x372e38, kind: 'tar' }
export const cedar = [0xa27361, 0x8f5a50, 0x915e52, 0x855348, 0x986358]
export const putty = [0xc2ac8b, 0xd0b799, 0xc8af99, 0xb29180]
export const green = [0x42777d, 0x396672, 0x4c7579, 0x3d6870]
export const red = [0x933d3c, 0x873d39, 0x823f43]
export const aged = [0x664041, 0x724643, 0x785142, 0x825949]

export function uv(x, y, w, h) {
  const l = x / 1024, r = (x + w) / 1024, b = 1 - (y + h) / 1024, t = 1 - y / 1024
  return [[l,b],[r,b],[r,t],[l,t]]
}

// All joinery is drawn looking towards +Z. The timber, net and painted faces
// share transforms so a whole wall can be built flat on the bench, then turned.
export function joinery() {
  const b = new Batch(), paint = new Batch(), wire = new Batch()
  const random = rng(0xe1a526)
  const weather = rng(0x4bea57)
  const pick = p => p[Math.floor(random() * p.length)]
  const push = (...args) => { b.push(...args); paint.push(...args); wire.push(...args) }
  const pop = () => { b.pop(); paint.pop(); wire.pop() }
  function grain(w, h) {
    const width = Math.max(190, Math.min(1000, 50 * w / h * (.77 + random() * .44)))
    const points = uv(8 + random() * (1006 - width), 5 + 63 * Math.floor(random() * 8), width, 53)
    if (random() < .5) points.reverse()
    if (weather() < .5) return [points[1],points[0],points[3],points[2]]
    return points
  }

  // Thin splinters of undercoat along a few exposed arrises. Keep them
  // together at end grain and along edges where the keeper's hand catches.
  function wear(x,y,z,w,h,painted) {
    const length = Math.max(w,h), breadth = Math.min(w,h)
    if (length < .34 || breadth < .047 || weather() < (painted ? .12 : .48)) return
    const side = weather() > .5 ? -1 : 1
    const origin = (.47-weather()**2*.6)*side
    const edge = weather() > .5 ? -1 : 1
    const chips = 4 + Math.floor(weather()*7)
    for (let j=0; j<chips; j++) {
      const u = (origin-side*weather()**2*.19)*length
      const v = edge*(breadth*.489-weather()**2*breadth*.3)
      const l = side*Math.min(length*.18,.017+weather()**3*.246)
      const d = edge*(.004+weather()**3*.021)
      const p = (a,f) => h>w ? [x+v-d*f,y+u-a*l,z] : [x+u-a*l,y+v-d*f,z]
      const shade = weather() < .25 ? 0x543034 : painted ?
        (weather() < .42 ? 0x926254 : 0xca9969) : 0xae7f66
      b.quad(p(0,0),p(1,.17),p(.64,.71),p(.13,1),wood(shade))
    }
  }

  // Give each board a distinct grain, darker end cuts and a sawn edge.
  function plank(x, y, z, w, h, d, palette, top = false) {
    const color = Array.isArray(palette) ? pick(palette) : palette
    // The shared wood swatch runs vertically. Cross rails carry their own
    // lengthwise grain in the atlas under a layer of worn paint.
    const face = h>w ? wood(color) : {color,kind:'paint'}
    const edge = wood(color, .87), end = wood(color, .77)
    const x0 = x - w / 2, x1 = x + w / 2, y0 = y - h / 2, y1 = y + h / 2
    const z0 = z - d / 2, z1 = z + d / 2
    const a = [x1,y0,z0], c = [x0,y0,z0], e = [x0,y1,z0], g = [x1,y1,z0]
    const f = [x0,y0,z1], j = [x1,y0,z1], k = [x1,y1,z1], l = [x0,y1,z1]
    const vertical = h > w
    let tex = grain(Math.max(w,h), Math.min(w,h))
    if (vertical) tex = [tex[1], tex[2], tex[3], tex[0]]
    paint.quad(a,c,e,g,face,tex)
    b.quad(f,j,k,l,edge)
    b.quad(c,f,l,e,vertical ? edge : end)
    b.quad(j,a,g,k,vertical ? edge : end)
    b.quad(c,a,j,f,end)
    if (top) paint.quad(g,e,l,k,face,grain(w,d))
    else b.quad(g,e,l,k,vertical ? end : face)
    wear(x,y,z0-.0028,w,h,palette === green || palette === putty || palette === red)
  }

  function cladding(x0, x1, y0, y1, z, palette, n, vertical = false) {
    const w = x1 - x0, h = y1 - y0, step = (vertical ? w : h) / n
    b.box(x0+w/2,y0+h/2,z+.036,w,h,.044,wood(0x492f34,.75))
    for (let i = 0; i < n; i++) {
      const u = step * (i + .5), depth = z + .004 * random()
      if (vertical) plank(x0+u,y0+h/2,depth,step-.005,h,.042,palette)
      else plank(x0+w/2,y0+u,depth,w,step-.005,.042,palette)
    }
  }

  function shelf(x0, x1, top, z0, z1, n, thickness, palette) {
    const width = (z1-z0) / n
    for (let i = 0; i < n; i++) {
      plank((x0+x1)/2,top-thickness/2,z0+width*(i+.5),x1-x0+random()*.019,
          thickness,width-.006,palette,true)
    }
  }

  function screen(x0,x1,y0,y1,z,style = iron(0x675a56)) {
    const u = (x1-x0)/.54, v = (y1-y0)/.54
    wire.quad([x1,y0,z],[x0,y0,z],[x0,y1,z],[x1,y1,z],style,[[0,0],[u,0],[u,v],[0,v]])
  }

  function sign(x,y,z,w,h,tex,style = { color: 0xffffff, kind: 'paint' }) {
    const r = x+w/2, l = x-w/2, t = y+h/2, bot = y-h/2
    paint.quad([r,bot,z],[l,bot,z],[l,t,z],[r,t,z],style,tex)
  }

  function build(ctx) {
    b.build(ctx, {name:'Pigeon loft'})
    paint.build(ctx, {name:'Loft • reclaimed boards', map:makePaint()})
    wire.build(ctx, {name:'Loft • galvanized net', map:makeWire(), alphaTest:.27, shadow:false})
  }
  return { b, paint, wire, push, pop, random, pick, cladding, plank, shelf, screen, sign, build }
}
