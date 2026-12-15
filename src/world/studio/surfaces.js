import { CanvasTexture } from 'three'
import { rng } from '../batch.js'
import { drawings, wingStudy } from './studies.js'

// These share a single sheet. A strip at the bottom is for paper ephemera.
const sheet = {
  entry: [0, 0, 768, 768], nook: [768, 0, 768, 768], back: [0, 768, 1536, 768],
  door: [1536, 0, 384, 768], glass: [1536, 768, 512, 512],
  journal: [1920, 0, 128, 180],
  casement: [1536, 1280, 512, 256],
  study: [0, 1536, 672, 448], tag: [672, 1536, 576, 304],
  decal: [672, 1840, 256, 208], label: [928, 1840, 320, 208],
  pose: [1248, 1536, 368, 512], album: [1616, 1536, 432, 432]
}

export function panel(b, name, x, y, z, w, h, style = {kind:'paper', color:0xffffff}) {
  const [u, v, W, H] = sheet[name]
  const l = (u + 6)/2048, r = (u + W - 6)/2048, low = 1 - (v + H - 6)/2048, high = 1 - (v + 6)/2048
  b.quad([x-w/2, y-h/2, z], [x+w/2, y-h/2, z], [x+w/2, y+h/2, z], [x-w/2, y+h/2, z],
    style, [[l,low], [r,low], [r,high], [l,high]])
}

export function hanging(p, key, w, h) {
  const [u,v,W,H] = sheet[key]
  const pt = (x,y) => [(x-.5)*w, (.5-y)*h, .002 + y*y*.018*Math.sin(x*6+y*3)]
  const uv = (x,y) => [(u+6 + x*(W-12))/2048, 1-(v+6 + y*(H-12))/2048]
  const paper = {kind:'paper', color:0xf0edf2, ao:.93}
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    const l=i/8, r=(i+1)/8, top=j/8, low=(j+1)/8
    p.quad(pt(l,low),pt(r,low),pt(r,top),pt(l,top),paper,
      [uv(l,low),uv(r,low),uv(r,top),uv(l,top)])
  }
}

// Let the bottom corners of the studies catch a breeze. Top edge and pins
// stay fixed. All three papers start on the same atlas row.
export const paperMotion = `
  float drop = max(0., (.247 - uv.y)*2.);
  float puff = .54+.3*sin(2.63*time - wp.z*3.) + .16*sin(5.47*time + wp.y*9. + wp.z*11.);
  float travel = wind*drop*(.018+.127*puff);
  wp += vec3(travel, .125*travel, .09*travel);
  norm = normalize(norm+vec3(0.,.23*drop*wind*puff, .06*wind*drop*cos(wp.z*11.)));
`

function wash(c, w, h, top, bottom) {
  const ramp = c.createLinearGradient(0, 0, .13*w, h)
  ramp.addColorStop(0, top)
  ramp.addColorStop(1, bottom)
  c.fillStyle = ramp
  c.fillRect(0, 0, w, h)
}

// The old lime wash survives in a few islands along the mortar, especially
// where movement in the joint has cracked the newer surface.
function patina(c, rand, x, y, w, h, color, n) {
  c.fillStyle = color
  c.beginPath()
  for (let i = 0; i < n; i++) {
    const t = rand() - .5, k = rand() ** 2
    const xx = x + w * t, yy = y + (rand() - .5) * h * Math.cos(t * 3.14) - t * h * .18
    const a = 1 + k * 17, b = .5 + k * 7
    c.moveTo(xx, yy)
    c.lineTo(xx + a * .4, yy - b)
    c.lineTo(xx + a, yy - .75*b)
    c.lineTo(xx + .85*a, yy - .22*b)
    c.lineTo(xx + .19*a, yy + .1*b)
    c.closePath()
  }
  c.fill('nonzero')
}

// Cool occlusion under permanent hardware, painted in masonry space, so a
// thin bracket still feels seated on a wall facing away from the sun.
function shadeWall(c, name, w, h) {
  c.save()
  c.translate(0,h)
  c.scale(w/(name === 'back' ? 6.6 : 3.35), -h/3.4)
  const stain = (x,y,width,height,pad,strength=.1) => {
    c.fillStyle = '#241630'
    for (let i = 1; i <= 7; i++) {
      const p = pad*i/7
      c.globalAlpha = strength*(1-i/8)
      c.fillRect(x-width/2-p, y-height/2-p, width+p*2, height+p*2)
    }
  }
  if (name === 'entry') {
    stain(2.126,1.206,1.2,2.411,.118,.17)
    stain(2.128,2.716,1.573,.255,.277)
    stain(.526,2.08,.06,2.822,.09,.17)
    stain(.621,1.217,.592,.775,.149,.14)
    stain(.572,.542,.269,.828,.124,.085)
  } else if (name === 'nook') {
    stain(1.648,2.418,2.446,1.306,.135)
    stain(1.648,1.817,2.657,.113,.183,.174)
    stain(1.032,.431,1.589,.71,.249,.127)
    stain(2.602,.476,.995,.854,.267,.131)
  } else {
    stain(.852,2.632,.944,.604,.161,.19)
    stain(5.557,2.721,.691,.5,.148,.164)
    stain(1.863,1.787,.143,3.159,.173,.151)
    stain(1.863,3.237,.347,.445,.247,.167)
  }
  c.restore()
}

function wall(c, name, w, h, rand) {
  wash(c, w, h, '#915550', '#af6f5b')
  for (let n = 0; n < w/22; n++) {
    const x = w*rand(), y = h*rand()
    c.fillStyle = rand() > .45 ? '#ffae7e17' : '#40284920'
    c.fillRect(x, y, 16 + 28*rand(), 9 + 35*rand())
    patina(c, rand, x, y, 88, 78, '#4d273123', 25)
  }
  // Tar tide and runoff below the coping.
  const edge = c.createLinearGradient(0, 0, 0, h)
  for (const [f, color] of [[0,'#271532da'],[.03,'#321e3299'],[.16,'#51273d00'],
    [.67,'#30203800'],[.9,'#46243955'],[.98,'#262039e5']]) edge.addColorStop(f, color)
  c.fillStyle = edge
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 7; i++) {
    const x = rand()*w
    c.fillStyle = '#3d172c32'
    for (let j = 0; j < 7; j++) c.fillRect(x + rand()*36, 0, 1 + 7*rand(), 16 + 150*rand())
  }
  for (const [x,y,r] of [[.02,.26,136],[.94,.73,115],[.68,.12,80],[.1,.94,172]]) {
    patina(c, rand, x*w, y*h, r*1.9, r*1.5, '#cf9d7380', 240)
    patina(c, rand, x*w, y*h, r*1.5, r, '#f4c29294', 118)
    patina(c, rand, x*w, y*h, r, r*.72, '#622e4290', 77)
  }
  if (name === 'back') {
    c.fillStyle = '#dab19140'
    c.fillRect(375, 138, 617, 529)
    wingStudy(c, rand)
    for (let n = 0; n < 56; n++) {
      const x = 350 + rand()*660, y = 117 + rand()*567
      patina(c, rand, x, y, 180, 114, rand() > .8 ? '#f3ceab99' : '#b56e507a', 59)
    }
  }
  shadeWall(c, name, w, h)
}

function door(c, name, w, h, rand) {
  wash(c, w, h, '#203644', '#4f7974')
  for (const [x, y, r] of [[35,65,110],[339,433,75],[28,600,168],[270,690,135],[369,35,82]]) {
    patina(c, rand, x, y, r*1.4, r*2, '#1927315c', 280)
    patina(c, rand, x, y, r*1.24, r, '#a78b6a7a', 107)
    patina(c, rand, x, y, r*.9, r*.62, '#522f3399', 52)
  }
  c.strokeStyle = '#aac2a7b8'
  c.lineWidth = 2
  for (let i = 0; i < 23; i++) {
    const x = rand()*w, y = 416 + rand()*h*.4
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(x+rand()*32, y-1-rand()*9)
    c.stroke()
  }
}

function panes(c, name, w, h, rand) {
  const hot = name === 'glass'
  if (hot) {
    wash(c, w, h, '#fff2b0', '#ea6852')
    c.fillStyle = '#ae394565'
    c.fillRect(32, 0, 34, h)
    c.beginPath()
    c.moveTo(0, 465)
    c.lineTo(w, 170)
    c.lineTo(w, h)
    c.lineTo(0, h)
    c.fill()
  } else {
    wash(c, w, h, '#71657f', '#ffad87')
    for (let x = 0; x < w; x += 23 + rand()*41) {
      const y = h*.36 + rand()*h*.47
      c.fillStyle = '#47244975'
      c.fillRect(x, y, 27+rand()*66, h)
      c.fillRect(x+7, y-7, 24, 8)
    }
  }
  c.fillStyle = '#fffce24b'
  c.beginPath()
  c.moveTo(w*.52, 0)
  c.lineTo(w*.79, 0)
  c.lineTo(w*.18, h)
  c.lineTo(w*.09, h)
  c.fill()
  const pitch = hot ? 22 : 9
  c.lineWidth = hot ? 1.7 : .75
  c.strokeStyle = hot ? '#982e4080' : '#331b3c5d'
  c.beginPath()
  for (let x = -h; x < w+h; x += pitch) {
    c.moveTo(x, 0)
    c.lineTo(x+h, h)
    c.moveTo(x, 0)
    c.lineTo(x-h, h)
  }
  c.stroke()
  for (let i = 0; i < 560; i++) {
    c.fillStyle = rand() < .5 ? '#fffab72b' : '#521b2826'
    c.fillRect(rand()*w, rand()*h, rand()*9, 2 + rand()*12)
  }
}

export function surfaces(low) {
  if (typeof document === 'undefined') return
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = low ? 1024 : 2048
  const c = canvas.getContext('2d',{willReadFrequently:true})
  if (low) c.scale(.5,.5)
  const draw = {entry:wall, nook:wall, back:wall, door, glass:panes, casement:panes, ...drawings}
  const rand = rng(6767)
  for (const [key, [x, y, w, h]] of Object.entries(sheet)) {
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    draw[key]?.(c, key, w, h, rand)
    c.restore()
  }
  const map = new CanvasTexture(canvas)
  map.name = 'Studio'
  map.anisotropy = low ? 2 : 4
  return map
}

// Keep each printed strip flush on its can, around the same twelve facets.
export function wrapLabel(p) {
  const [u,v,w,h] = sheet.label
  const a = i => (u+4 + (i+2)*(w-8)/4)/2048
  const pt = (i,y) => [.0425*Math.sin(Math.PI*i/6), y, .0425*Math.cos(Math.PI*i/6)]
  const top = 1-(v+5)/2048, low = 1-(v+h-5)/2048
  for (let i = -2; i < 2; i++) {
    p.quad(pt(i,.096), pt(i+1,.096), pt(i+1,.153), pt(i,.153), {kind:'paint',color:0xffffff},
      [[a(i),low],[a(i+1),low],[a(i+1),top],[a(i),top]])
  }
}
