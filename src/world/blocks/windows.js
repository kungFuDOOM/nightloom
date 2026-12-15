import { CanvasTexture } from 'three'
import { rng } from '../batch.js'
import { glasswork } from './windows/glass.js'
import { silvering } from './windows/shine.js'

const size = 2048
const layouts = {
  home:  { row: 0, counts: [24,12,12] },
  arch:  { row: 3, counts: [14,9,9] },
  steel: { row: 5, counts: [10,7,7] }
}

// A small screen in selected strips of reflected sky. Keep the rest of
// the patterning in the scene-wide print pass.
function skyDots(ctx) {
  const screen = document.createElement('canvas')
  screen.width = screen.height = 8
  const c = screen.getContext('2d', { willReadFrequently: true })
  c.fillStyle = '#ffd4f55a'
  for (const p of [2,6]) {
    c.beginPath()
    c.arc(p,p,1.45,0,Math.PI*2)
    c.fill()
  }
  return ctx.createPattern(screen,'repeat')
}

function tools(c, random, dots) {
  const rect = (fill,x,y,w,h) => {
    c.fillStyle = fill
    c.fillRect(x,y,w,h)
  }
  const poly = (fill,...points) => {
    c.fillStyle = fill
    c.beginPath()
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i],points[i+1])
    c.fill()
  }
  const path = (fill,d) => {
    c.fillStyle = fill
    c.fill(new Path2D(d))
  }
  const oval = (fill,x,y,rx,ry,angle=0) => {
    c.fillStyle = fill
    c.beginPath()
    c.ellipse(x,y,rx,ry,angle,0,Math.PI*2)
    c.fill()
  }
  const fade = (x,y,x2,y2,...stops) => {
    const gradient = c.createLinearGradient(x,y,x2,y2)
    stops.forEach((stop,i) => gradient.addColorStop(i/(stops.length-1),stop))
    return gradient
  }
  const halo = (x,y,r,color) => {
    const light = c.createRadialGradient(x,y,0,x,y,r)
    light.addColorStop(0,color)
    light.addColorStop(1,color.slice(0,7)+'00')
    rect(light,x-r,y-r,2*r,2*r)
  }
  return { c, random, rect, poly, path, oval, fade, halo, dots }
}

// Two stepped wood sashes. The extra transom and thin mullion belong to
// the taller segmental arched openings.
function sash({rect, poly, random}, arch, ink, paint, rim, ajar) {
  const rail = (y) => {
    rect('#140c273f',7,y-3,78,10)
    rect(ink,7,y,78,6)
    rect(paint,8,y+1,76,2.7)
    rect(rim,8,y,69,1.1)
    if (random() < .5) {
      const x = 8 + 28*random()
      poly('#ffdcc5bc',x,y,x+15,y-1,x+25,y,x+12,y+1)
      rect('#ffebcc97',x+30,y,4,1)
    }
  }
  if (arch) {
    rect(ink,44,38,4.5,154)
    rect(paint,44,38,1,154)
    rail(38)
  }
  const y = ajar ? 73 : arch ? 112 : 99
  if (ajar) {
    rect('#2818395b',8,y,74,29)
    rect('#171333d0',8,168,74,21)
    rect('#e8906247',9,176,2,11)
    rail(162)
  }
  rail(y)
  poly(ink,41,y,43,y-3,51,y-3,53,y)
  rect(rim,44,y-3,6,.7)
  rect('#130c2b3e',8,y+6,75,3)
  rect(paint,9,y+5,2.8,184-y)
  rect(rim,11,y+5,1,178-y)
  rect('#130c2b77',80,y+6,3,183-y)
  rect('#130c2b60',8,184,74,5)
}

function steelwork({rect, poly, random}, ink, paint, rim, ajar) {
  // Rolled steel. Replaced panes and an inset hopper in the middle bay.
  const x = 9, dx = 44.5, y = 12, dy = 59
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 3; j++) {
      const f = random()
      const u=x+i*dx, v=y+j*dy
      if (f < .17) rect('#11103163',u,v,dx,dy)
      if (f > .84) rect('#ffc7a534',u,v,dx,dy)
      if (f>.79) {
        poly('#ffcbc439',u+3,v+4,u+6,v+4,u+3,v+39)
        rect('#ffafac5c',u+3,v+dy-3,13,1)
      }
    }
    if (i === 0) continue
    rect(ink,x+i*dx-2.5,y,5,178)
    rect('#19133346',x+i*dx+2,y,2.5,178)
    rect(paint,x+i*dx,y,1,178)
    const a=x+i*dx, h=y+random()*130
    poly('#ec8d7797',a-1,h,a+1,h+9,a,h+31)
    rect('#fbc6a698',a,h+3,1.4,4)
  }
  for (let j = 1; j < 3; j++) {
    rect(ink,x,y+j*dy-2,178,5)
    rect(paint,x,y+j*dy-2,178,1)
    const a=x+random()*116, b=y+j*dy-2
    poly(rim,a,b+1,a+24,b-1,a+37,b,a+19,b+1)
    rect('#ffddbac4',a+36,b,5,1)
  }
  rect('#1913337d',54,73,88,3)
  rect('#1913337d',54,76,2,52)
  rect(ink,52,126,91,3)
  rect(paint,52,125,91,1)
  rect(ink,91,123,13,3)
  if (ajar) {
    // Outward top-hinged ventilator. Two stays flank the opening.
    rect('#211232ec',51,111,93,19)
    poly('#b6dcf542',53,73,141,73,146,111,48,111)
    poly('#ffbbae69',54,73,139,73,57,83,49,110)
    poly(ink,53,69,48,111,145,111,141,69,149,115,45,115)
    rect(rim,47,110,99,1.8)
    rect(paint,54,115,2,12)
    rect(paint,137,115,2,12)
  }
}

function aperture(d, type, idx, light) {
  const { c, rect, poly, path, random, fade } = d
  const arch = type === 'arch', steel = type === 'steel'
  const w = steel ? 200 : 100
  const ink = light === 2 ? '#28172d' : '#181634'
  const paint = light === 2 ? '#633047' : steel ? '#424563' :
    fade(0,0,100,160,'#3e3454','#80647b','#554563')
  const rim = ['#a58da1','#c48a83','#cb775b'][light]
  function opening(x,right,top,base) {
    c.beginPath()
    if (arch) {
      c.moveTo(x,top+15)
      c.quadraticCurveTo((x+right)*.5,top-15,right,top+15)
      c.lineTo(right,base)
      c.lineTo(x,base)
    } else c.rect(x,top,right-x,base-top)
    c.clip()
  }
  // Back the edges with ink. At long distance a mip sample can reach
  // well into the gutter, especially when viewed obliquely.
  if (arch) {
    c.beginPath()
    c.moveTo(-6,17)
    c.quadraticCurveTo(50,-16,106,17)
    c.lineTo(106,211)
    c.lineTo(-6,211)
    c.fillStyle = ink
    c.fill()
  } else rect(ink,-6,-11,w+12,222)
  c.save()
  opening(0,w,0,200)
  rect(fade(0,0,3,199,'#191530','#423453','#2e233f'),w-13,0,13,200)
  poly('#695670',0,0,5,7,5,193,0,200)
  poly('#352746',0,200,6,191,w-13,191,w,200)
  // The cool edge of the deep brick reveal. Keep the broken strokes to
  // this narrow plane so the glass still reads as one shape at a distance.
  c.beginPath()
  for (let y = 0; y < 207; y += 6) {
    c.moveTo(w-12,y+8)
    c.lineTo(w,y-5)
  }
  c.lineWidth=1.4
  c.strokeStyle='#1a16315e'
  c.stroke()
  rect('#151027a1',w-13,0,3,200)
  rect(rim,1,24,1.25,153)
  rect('#ffb98d42',w-2,32,1,160)
  rect('#1310298e',0,0,w,7)
  rect(rim,5,193,w-17,1.6)
  rect(paint,6,195,w-22,2)
  if (light) {
    const spill = light===2 ? '#ff95518a' : '#ea736749'
    poly(spill,8,193,w-15,193,w-7,198,w*.45,197,w*.27,200,1,200)
    poly(spill,w-13,145,w-11,168,w-2,196,w-13,193)
  }
  for (let i = 0; i < 15; i++) {
    const x = i%2 === 0 ? 1 : w-3, y = 15+random()*157
    rect(i%3 ? '#dc8c735c' : '#1d1238a3',x,y,1+random(),1+random()*11)
  }

  opening(5,w-12,7,194)
  rect(paint,5,7,w-17,187)
  rect(ink,w-16,0,3,192)
  rect(rim,6,11,1.6,178)
  rect('#291837a6',5,12,1,178)
  poly('#ffd6b771',6,43,8,17,7,79)
  rect(ink,5,190,w-17,2)
  rect(rim,8,189,w-22,1)
  if (arch) path('#ffc6ac95','M5 24 Q24 8 56 9 Q29 10 5 27Z')
  opening(9,w-16,12,189)
  glasswork(d,type,idx,light,w)
  poly('#18132c4d',8,6,w-13,7,w-13,188,w-22,189,w-22,19,8,19)
  const ajar = steel ? idx===8 || (idx===4 && light===1) : !arch && (idx===5 || idx===17)
  if (steel) steelwork(d,ink,paint,rim,ajar)
  else sash(d,arch,ink,paint,rim,ajar)
  c.restore()
  silvering(d,type,ajar)
}

// Seeds advance left to right and then up the building. Shuffle a strip
// of rooms for each light level, keeping repeats several windows apart
// without letting the result depend on the order of scene construction.
function sequence(tiles, seed) {
  const random = rng(seed), order = []
  const gap = Math.min(11,tiles.length-2)
  const count = 509
  for (let i = 0; i < count; i++) {
    const recent = order.slice(-gap)
    let choices = tiles.filter(tile => !recent.includes(tile))
    // The tail of the strip meets its head again on the next facade.
    const overlap = gap - (count-i-1)
    for (let j = 0; choices.length > 1 && j < overlap; j++) {
      choices = choices.filter(tile => tile !== order[j])
    }
    order.push(choices[Math.floor(random()*choices.length)])
  }
  return order
}

export function windows(low = false) {
  const canvas = document.createElement('canvas')
  const scale = low ? .5 : 1
  canvas.width = canvas.height = size*scale
  // Raster on the CPU once, including on software WebGL devices.
  const c = canvas.getContext('2d', { willReadFrequently: true })
  // Keep positions on the same design grid as the distant window shader.
  c.scale(scale,scale)
  const dots = skyDots(c)
  const catalog = {}
  for (const [type,{row,counts}] of Object.entries(layouts)) {
    const slot = type === 'steel' ? 256 : 128
    const cols = size / slot
    const shapes = catalog[type] = {}
    let i = 0
    for (const [light,state] of ['dark','soft','bright'].entries()) {
      const set = []
      for (let idx = 0; idx < counts[light]; idx++, i++) {
        const x = slot*(i%cols) + 12, y = 256*(row+Math.floor(i/cols)) + 24
        const random = rng(2025+row*1024+i)
        c.save()
        // Align the wood frames to whole pixels. A few extra pixels of
        // dark reveal above and below keep them crisp at both resolutions.
        c.translate(x+(slot===128 ? 2 : 0),y+4)
        if (type==='steel') c.scale(1.16,1)
        aperture(tools(c,random,dots),type,idx,light)
        c.restore()
        // Leave enough gutter for the coarsest visible mip level.
        const u = (x+1)/size, v = 1-(y+207)/size
        const r = (x+slot-25)/size, t = 1-(y+1)/size
        const uv = [[u,v],[r,v],[r,t],[u,t]]
        set.push([uv,[uv[1],uv[0],uv[3],uv[2]]])
      }
      shapes[state] = sequence(set,row*313+light)
    }
  }
  const map = new CanvasTexture(canvas)
  map.anisotropy = low ? 2 : 4
  function pane(shape,state,seed,flip) {
    const options = catalog[shape][state]
    const random = rng(seed)
    const uv = options[(seed >>> 0)%options.length][flip ? 1 : 0]
    const glow = state === 'bright' ? 1.04 + random()*.32
      : state === 'soft' ? .63 + random()*.22 : .32 + random()*.25
    // Keep these tints byte-packable. The glow carries overbright values.
    const tint = .82 + random()*.18
    const color = [Math.min(1,tint*(.92+.13*random())),tint,Math.min(1,tint*(.94+.12*random()))]
    return { uv, style: { color, kind:'glass', glow } }
  }
  return { map, pane }
}
