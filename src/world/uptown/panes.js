import { CanvasTexture } from 'three'
import { rng } from '../batch.js'
import { frame } from './panes/casings.js'
import { interior } from './panes/rooms.js'

// Width, height and thickness of the jamb, in centimetres.
// Drawing in room space keeps furniture at the same scale in very different openings.
const openings = [
  [145, 220, 13], [300, 230, 13], [165, 235, 14],
  [230, 300,  6], [400, 200, 12], [260, 235, 14]
]

// Pigments run from ceiling to sill. Nine unlit rooms, four at dusk and
// three with the lights on. A cooler second run for the curtain walls.
const pigments = [
  ['#435478','#272844','#392e4d'], ['#42304f','#2a213e','#4c3350'],
  ['#3e5e72','#272946','#22223f'], ['#635579','#39395b','#42324e'],
  ['#363157','#25203c','#302c4f'], ['#6b627f','#39405d','#332340'],
  ['#445776','#26385a','#253254'], ['#49476a','#3f2c52','#78485d'],
  ['#4a4060','#2d233f','#3f3149'],
  ['#825771','#c47467','#964156'], ['#7279a2','#456684','#58939c'],
  ['#564871','#8c5477','#df906e'], ['#746181','#cc7962','#fac16f'],
  ['#ec8a66','#ffdf96','#f6894c'], ['#c9666a','#ffaf77','#ffca89'],
  ['#ffba73','#ffeaab','#ff975c']
]
const tower = [
  ['#39688b','#264767','#2d335c'], ['#3f6588','#23314c','#224260'],
  ['#415977','#303d60','#202943'], ['#447488','#446085','#2a3455'],
  ['#2f5474','#1b2846','#223455'], ['#417b96','#385780','#514467'],
  ['#3f6a83','#22495e','#1c3249'], ['#566f91','#594569','#433960'],
  ['#447296','#323c5a','#223452'],
  ['#675a88','#9581a0','#e3957b'], ['#6793b4','#579daa','#345377'],
  ['#95627f','#e79c7c','#864f6b'], ['#aa98ad','#6db4ae','#496e97'],
  ['#e3a881','#ffe2a2','#cb7a62'], ['#8eb1bb','#b2efdd','#7888a2'],
  ['#f0c597','#ffefa8','#f7a785']
]

function brushes(c) {
  const box = (color, x, y, w, h) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  function trace(points) {
    c.beginPath()
    c.moveTo(points[0], points[1])
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i+1])
  }
  function shape(color, ...xy) {
    trace(xy)
    c.fillStyle = color
    c.fill()
  }
  function line(color, width, ...xy) {
    trace(xy)
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  }
  function curve(color, path) {
    c.fillStyle = color
    c.fill(new Path2D(path))
  }
  function oval(color, x, y, rx, ry, a = 0) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, rx, ry, a, 0, Math.PI * 2)
    c.fill()
  }
  function shade(x, y, xe, ye, ...stops) {
    const g = c.createLinearGradient(x, y, xe, ye)
    stops.forEach((s, i) => g.addColorStop(i / (stops.length-1), s))
    return g
  }
  function pool(color, x, y, r) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + '00')
    box(g, x-r, y-r, r*2, r*2)
  }
  function crop(x, y, w, h) {
    c.beginPath()
    c.rect(x, y, w, h)
    c.clip()
  }
  return {c, box, shape, line, curve, oval, shade, pool, crop}
}

// Broken streaks and a few partial rooflines. The larger sky reflection
// travels over the building in the facade shader.
function silvering({c, box, line, shape, shade, rand, w, h, row, col, light}) {
  const modern = row === 3 || row === 4
  const accent = (row*3 + col) % 7
  c.save()
  c.globalAlpha = [1, .67, .27][light]
  if (accent === 0 || accent === 5) {
    const x = w * (.32 + .57*rand()), y = h * (.28 + .39*rand())
    const lip = y + 12 + rand()*10
    shape('#19163153', 0,lip, x,y, x+1,h, 0,h)
    shape('#21173f62', x-40,y-14, x-24,y-23, x-10,y-21, x-10,y+3, x-40,y+9)
    line('#1e183d77', 1.5, x-25,y, x-25,y-42)
    line('#ffaf8d68', 2, x-24,y-23, x-10,y-21)
    line('#ffd1c447', 1.6, 0,lip, x,y, x,y+53)
    if (accent === 0) {
      for (let i=0; i<4; i++) {
        const a=x-15-i*17, b=y+16+i*2
        box(i===1 ? '#f297892a' : '#11142d46', a,b,8,24)
        box('#1616324a', a,b+32,8,24)
      }
    }
  }
  if (modern || accent%3 === 1) {
    const x = (.37 + .57*rand())*w, dx = (.15+.28*rand())*h
    const y = (.48 + .85*rand())*h, t=24+rand()*25
    const tint = shade(x,0, x-dx,y, '#e2d3fa49','#95cdf727','#facddb06')
    shape(tint, x-t,0, x,0, x-dx,y, x-dx-t*.6,y+6)
    shape('#d4f2ff20', x+7,0, x+15,0, x+7-dx,y)
    if (accent%2) {
      for (let i=0; i<5; i++) {
        const a=x-10-i*4
        line('#c7e6f441', 1.2, a,0, a-dx*.42,y*.42)
      }
    }
  } else if (accent === 2 || accent === 6) {
    const x = w * rand(), y = h * (.23 + rand()*.57)
    shape('#b5c3fa1f', 0,y, x,y-4, w,y-18, w,y+11, 0,y+22)
    shape('#ffbeaf46', 0,y-3, x,y-6, w,y-18, x,y-3)
    box('#b8bffd39', x-3,y-48, 4,85)
    box('#ffd1be80', x,y-11, 3,7)
  }
  c.restore()
}

function pane(d) {
  const {c, w, h, edge, col, row, light, box, shade, pool, crop, rand} = d
  const modern = row === 3 || row === 4
  const glass = modern ? tower : pigments
  d.ink = light === 2 && !(modern && col === 14) ? '#321c31' : '#16132d'
  box(d.ink, 0,0,w,h)
  c.save()
  crop(edge,edge,w-2*edge,h-2*edge)
  box(shade(w*.25,4,w*.72,h,...glass[col]), 0,0,w,h)
  if (light > 0) {
    const cool = col === 10 || (modern && (col === 12 || col === 14))
    const tint = cool ? '#b4eff777' : (light === 1 ? '#ff9d756d' : '#fff6b792')
    pool(tint, w*(.15+rand()*.7), h*(.34+rand()*.45), h*.62)
  }
  interior(d)
  silvering(d)
  box(shade(0,edge,0,edge+33,'#100e2e80','#12113300'),0,edge,w,33)
  box(shade(0,h-edge-26,0,h-edge,'#110d2700','#170f3369'),0,h-edge-26,w,26)
  box(shade(w-edge-19,0,w-edge,0,'#0e102900','#100c2855'),w-edge-19,0,19,h)
  c.restore()
  frame(d)
}

export function panes() {
  const sheet = document.createElement('canvas')
  sheet.width = 1536
  sheet.height = 1024
  const c = sheet.getContext('2d', {alpha:false, willReadFrequently:true})
  const paint = brushes(c)
  const dx = sheet.width/16, dy = sheet.height/openings.length
  for (const [row, [w,h,edge]] of openings.entries()) {
    // The atlas has an exact UV pitch of 1/6. Snap the boundary between
    // rows to a pixel so the ink continues through the fractional texel.
    const y = Math.round(row*dy), dyPx = Math.round((row+1)*dy) - y
    for (let col=0; col<16; col++) {
      const light = col < 9 ? 0 : col < 13 ? 1 : 2
      c.save()
      c.translate(col*dx,y)
      paint.crop(0,0,dx,dyPx)
      c.scale(dx/w,dyPx/h)
      pane({...paint, w,h,edge,row,col,light, rand:rng(2719+row*591+col*13)})
      c.restore()
    }
  }
  const tex = new CanvasTexture(sheet)
  tex.anisotropy = 4
  return tex
}
