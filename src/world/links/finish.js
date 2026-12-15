import { CanvasTexture } from 'three'
import { rng } from '../batch.js'

// A square atlas. Each half of the deck occupies one full-height strip. The right
// margin holds a folded sheet of checker plate, sill stripes and foundry marks.
const size = 1024
export function rect(x, y, w, h) {
  const a = x / size, b = (x + w) / size, c = 1 - (y + h) / size, d = 1 - y / size
  return [[a, c], [b, c], [b, d], [a, d]]
}

export function plankUV(board, a, b) {
  const panel = a >= 0 ? 1 : 0
  const y = 32 + 960 * (a / 5.34 + 1 - panel)
  return rect(8 + 384 * panel + 31 * board + .5, y, 30, (b - a) * 960 / 5.34)
}

function polygon(c, color, ...points) {
  c.fillStyle = color
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.fill()
}

function clip(c, x, y, w, h) {
  c.save()
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
}

function flecks(c, rnd, w, h, n, palette) {
  for (let i = 0; i < n; ++i) {
    const x = w * rnd(), y = h * rnd(), scale = rnd() ** 5 * 3 + 1
    c.fillStyle = palette[Math.floor(rnd() * palette.length)]
    c.fillRect(x, y, scale * (rnd() + .45), scale * (.7 + 1.2 * rnd()))
  }
}

function timber(c, rnd, i) {
  const edge = i === 0 || i === 11
  clip(c, 0, -8, 31, 976)
  const glaze = c.createLinearGradient(0, 0, 31, 0)
  glaze.addColorStop(0, '#514551')
  glaze.addColorStop(.055, '#725564')
  glaze.addColorStop(.085, '#977575')
  glaze.addColorStop(.14, '#866975')
  glaze.addColorStop(.7, '#826669')
  glaze.addColorStop(.89, '#755461')
  glaze.addColorStop(.95, '#a27870')
  glaze.addColorStop(1, '#564451')
  c.fillStyle = glaze
  c.fillRect(0, -8, 31, 976)
  // Long, tapering splits and paint dragged with the grain.
  for (let j = 0; j < 92; ++j) {
    const x = rnd() * 32, y = rnd() * 1100 - 140
    const len = 4 + rnd() ** 2 * 248, w = .6 + rnd() ** 5 * 6
    const dx = (rnd() - .5) * 2.25
    const color = j % 4 ? '#321d4026' : '#ffc69f41'
    polygon(c, color, x, y, x + w, y + 1, x + w * .7 + dx, y + len * .7, x + dx, y + len)
  }
  for (let j = 0; j < 3; j++) {
    const x = 5 + rnd() * 21, y = rnd() * 940
    const h = 3.1 + rnd() * 6
    for (const r of [1.5, .81, .55]) {
      c.strokeStyle = r === 1.5 ? '#543748b3' : '#473043cc'
      c.lineWidth = r < .6 ? 2 : .7
      c.beginPath()
      c.ellipse(x, y, h * r * .39, h * r, .06, 0, Math.PI * 2)
      c.stroke()
    }
    polygon(c, '#39283ebd', x, y + h, x + 1, y, x + 1.8, y + h * 3.3, x + 1.6, y + h * 11)
  }
  if (edge) {
    const x = i === 0 ? 7 : 17
    c.fillStyle = '#2d31434a'
    c.fillRect(0, -4, 31, 972)
    // Ghost of a worn safety stripe, long since worn away at the crossings.
    for (let j = 0; j < 55; ++j) {
      const y = rnd() * 960, len = 5 + rnd() * 39
      const dx = x + rnd() * 4
      polygon(c, j % 3 ? '#dc945aa6' : '#ffb77294', dx, y, x + 8, y + rnd() * 8,
        x + 7, y + len, x + 3, y + len - 2, x, y + len + 4)
    }
    flecks(c, rnd, 31, 960, 440, ['#48334780', '#372c40a1', '#9a5745a3'])
  }
  flecks(c, rnd, 31, 960, 108, ['#39314957', '#f9d4a63f', '#31243a49'])
  c.restore()
}

function wear(c, rnd) {
  clip(c, 0, 0, 372, 960)
  for (let j = 0; j < 95; ++j) {
    const x = 28 + rnd() * 296, y = rnd() * 960
    const w = 3 + rnd() * 21, h = 5 + rnd() ** 2 * 160
    polygon(c, j % 6 ? '#ffc49717' : '#39305034', x, y, x + w, y - 7, x + w * .74, y + h * .86, x - 1, y + h)
    for (let k = 0; k < 5; k++) {
      const v = y + rnd() * h, u = x + rnd() * w
      polygon(c, '#ffeac55c', u, v, u + .9, v - 4, u + 1.1, v + rnd() * 16)
    }
  }
  // Heel scuffs cross the board seams.
  for (let j = 0; j < 47; ++j) {
    c.save()
    c.translate(34 + rnd() * 310, rnd() * 960)
    c.rotate((rnd() - .5) * 1.2)
    for (let k = 0; k < 3; ++k) {
      const y = 3.1 * k
      polygon(c, j % 2 ? '#281d3e53' : '#f9a77852', rnd() * 7, y, 12 + rnd() * 15, y + 2, 2, y + rnd() * 3)
    }
    c.restore()
  }
  c.restore()
}

function checker(c, rnd) {
  c.save()
  c.translate(792, 10)
  c.fillStyle = '#505471'
  c.fillRect(-9, -9, 234, 690)
  for (let j = 0; j < 72; ++j) {
    const x = rnd() * 206, y = rnd() * 670
    polygon(c, j % 3 ? '#bb776552' : '#31264266', x, y, x + 11, y - 1, x + 9, y + rnd() * 74, x + 3, y + 12)
  }
  for (let j = -1; j < 76; ++j) {
    for (let i = -1; i < 25; ++i) {
      const x = i * 9, y = j * 9, s = (i + j) % 2 ? 1 : -1
      const l = 3 + rnd()
      polygon(c, '#29233b9c', x - l * s, y - l + 1, x + 2, y, x + l * s, y + l + 1, x - 1.5, y + 2)
      polygon(c, j % 3 ? '#a69da5a3' : '#9c7b8a9c', x - l * s, y - l, x + 1.5, y - .7, x + l * s, y + l, x - 1.4, y + .8)
    }
  }
  flecks(c, rnd, 216, 672, 483, ['#5f435785', '#eca66d59', '#3226405e'])
  c.restore()
  c.save()
  c.translate(788, 709)
  clip(c, -4, -4, 234, 36)
  c.fillStyle = '#38506a'
  c.fillRect(-4, -4, 234, 36)
  for (let x = -22; x < 55; x += 24) polygon(c, '#d6924d', x, -4, x + 12, -4, x + 32, 32, x + 19, 32)
  flecks(c, rnd, 227, 28, 306, ['#7f4f53ac', '#63506577', '#384257bc'])
  c.restore()
  c.restore()
}

function emblems(c, rnd) {
  c.save()
  c.translate(780, 758)
  c.fillStyle = '#333C50'
  c.fillRect(-5, -5, 248, 112)
  c.strokeStyle = '#c9a470'
  c.lineWidth = 3
  c.strokeRect(6, 6, 226, 90)
  c.lineWidth = 1
  c.strokeRect(11, 11, 216, 80)
  c.textAlign = 'center'
  c.fillStyle = '#e0c191'
  c.font = 'bold 24px serif'
  c.fillText('FINCH & SONS', 119, 45)
  c.font = 'bold 13px sans-serif'
  c.fillText('B R O O K L Y N    •    N. Y.', 119, 79)
  c.fillStyle = '#b78460'
  c.fillRect(38, 54, 162, 2)
  flecks(c, rnd, 238, 102, 190, ['#413040a0', '#7339367d', '#96785887'])
  c.restore()

  // Two little hand-cut stickers. A winged envelope and a three-ink night bloom.
  c.save()
  c.translate(783, 877)
  c.fillStyle = '#eed4a4'
  c.fillRect(0, 0, 118, 126)
  c.fillStyle = '#277a81'
  c.fillRect(5, 5, 108, 116)
  c.fillStyle = '#e57056'
  c.beginPath()
  c.arc(44, 47, 30, 0, Math.PI * 2)
  c.fill()
  polygon(c, '#2e263c', 5, 25, 62, 66, 112, 44, 62, 98)
  polygon(c, '#fff0bb', 3, 15, 66, 57, 114, 31, 66, 80)
  polygon(c, '#e6a577', 38, 34, 65, 60, 91, 48, 66, 71)
  flecks(c, rnd, 118, 126, 180, ['#47344098', '#eee3aa55'])
  c.translate(144, 6)
  c.fillStyle = '#332641'
  c.fillRect(0, 0, 90, 115)
  c.fillStyle = '#ed865a'
  c.fillRect(3, 3, 84, 109)
  for (let i = 0; i < 5; ++i) {
    c.save()
    c.translate(45, 52)
    c.rotate(i * Math.PI * .4)
    polygon(c, '#6b394e', 0, 6, 15, -19, 2, -40, -16, -18)
    polygon(c, '#f8ad7b', 0, -10, 3, -32, -6, -27)
    c.restore()
  }
  c.fillStyle = '#edcf8a'
  c.beginPath()
  c.arc(45, 52, 11, 0, Math.PI * 2)
  c.fill()
  flecks(c, rnd, 90, 115, 120, ['#47344098', '#eee3aa55'])
  c.restore()
}

export function finish() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const c = canvas.getContext('2d',{willReadFrequently:true}), rnd = rng(1739)
  c.fillStyle = '#574758'
  c.fillRect(0, 0, size, size)
  for (let panel = 0; panel < 2; ++panel) {
    c.save()
    c.translate(8 + panel * 384, 32)
    for (let i = 0; i < 12; ++i) {
      c.save()
      c.translate(i * 31, 0)
      timber(c, rnd, i)
      c.restore()
    }
    wear(c, rnd)
    c.restore()
  }
  checker(c, rnd)
  emblems(c, rnd)
  const texture = new CanvasTexture(canvas)
  texture.anisotropy = 4
  return texture
}
