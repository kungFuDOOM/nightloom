import { CanvasTexture } from 'three'
import { rng } from '../batch.js'

// Painted on a transparent ground. Each botanical print has a distinct
// silhouette, reserve for a rim of light and a few strokes of dry brush.
export const print = {
  heart: 0, chard: 1, blade: 2, mint: 3,
  rosemary: 4, sun: 5, fennel: 6, poppy: 7,
  ivy: 8, canna: 9, sage: 10, grass: 11,
  cosmos: 12, tomato: 13, basil: 14, bells: 15
}

export function floraPrints() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const c = canvas.getContext('2d',{willReadFrequently:true}), random = rng(139), tau = Math.PI * 2
  const stroke = (path, color, w) => {
    c.strokeStyle = color
    c.lineWidth = w
    c.stroke(new Path2D(path))
  }
  const fill = (path, color) => {
    c.fillStyle = color
    c.fill(new Path2D(path))
  }
  function dot(x, y, r, color) {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, r, 0, tau)
    c.fill()
  }
  function wash(...tones) {
    const grad = c.createLinearGradient(0, 238, 0, 16)
    tones.forEach((t, i) => grad.addColorStop(i / (tones.length - 1), t))
    return grad
  }
  function tile(i) {
    c.setTransform(1, 0, 0, 1, i % 4 * 256, Math.floor(i / 4) * 256)
    c.save()
    c.beginPath()
    c.rect(4, 4, 248, 248)
    c.clip()
    c.lineJoin = c.lineCap = 'round'
  }

  const heart = 'M127 242 L119 211 C83 241 16 207 19 148 Q16 109 68 70 Q129 29 132 9 C140 38 219 72 231 120 Q257 206 143 221 Z'
  const chard = 'M127 247 Q112 205 52 185 Q10 169 31 126 C6 99 16 53 44 54 Q45 9 90 23 Q130 -9 163 23 C188 7 223 46 207 58 Q253 75 229 116 Q245 142 215 154 C221 184 157 187 127 247'
  const blade = 'M92 249 C129 124 31 77 177 8 Q116 103 145 171 L151 247 Z'
  const ivy = 'M123 242 Q68 194 11 219 Q70 117 15 76 Q71 81 97 89 Q100 64 133 6 Q148 36 159 92 L240 81 Q198 136 235 216 Q195 197 123 242'
  const canna = 'M118 246 Q132 208 83 185 L94 187 L44 161 L35 136 L67 154 L19 119 C10 34 72 14 125 9 Q195 -1 230 54 L211 73 L237 61 L225 107 L179 141 L221 118 L212 139 Q178 183 151 194 L133 244 Z'
  const basil = 'M122 248 Q117 211 80 194 C-10 131 22 51 87 31 Q126 16 132 7 Q139 28 182 41 C255 76 229 174 174 194 L131 220 L130 248 Z'
  for (const [i, shape] of [[0,heart],[1,chard],[2,blade],[8,ivy],[9,canna],[14,basil]]) {
    tile(i)
    const outline = new Path2D(shape)
    fill(shape, wash('#747286','#bad2ba','#fffddc'))
    c.clip(outline)
    fill('M123 249 Q146 150 129 1 H254 V254Z', '#537c9770')
    for (let j = 0; j < 38; j++) {
      c.save()
      c.translate(13 + random() * 236, random() * 252)
      c.rotate(random() * 1.3 - .65)
      c.fillStyle = j % 3 ? '#48527235' : '#ffffd64a'
      c.fillRect(0, 0, 2 + random() * 15, 5 + random() * 34)
      c.restore()
    }
    if (i !== 2) {
      stroke('M123 248 Q137 172 131 34 L127 154 L118 248Z', '#ffefbaad', i === 1 ? 6 : 2.7)
      for (const side of [-1, 1]) {
        for (let t = 0; t < 6; t++) {
          const y = 212 - 27*t, x = 127 + side*(69 + random()*25)
          const length = 49 + random()*22
          stroke(`M130 ${y} Q${130 + side*44} ${y-12} ${x} ${y-length}`, '#ffebad88', i === 1 ? 4 : 2)
          stroke(`M${125 + side*18} ${y} L${x} ${y-length}`, '#3f526146', 2.5)
        }
      }
    } else {
      stroke('M116 246 C136 129 79 113 163 24', '#ffefbad1', 4)
    }
    c.strokeStyle = '#32234581'
    c.lineWidth = 6
    c.stroke(outline)
    c.translate(3, -2)
    c.strokeStyle = '#fff5cbcf'
    c.lineWidth = 4
    c.stroke(outline)
    c.restore()
  }

  // Branches with paired leaves, some turning over to show their pale backs.
  function frond(x, y, angle, size, width) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(width, size)
    fill('M0 0 Q-26 -14 -15 -40 L-13 -37 Q-8 -52 0 -62 Q6 -51 11 -48 L12 -39 L15 -42 Q22 -8 0 0', random() < .64 ? '#abcebe' : '#f6f3bb')
    fill('M0 0 L0 -58 Q-9 -51 -17 -29 Q-18 -12 0 0', '#60517b7d')
    stroke('M0 0 L-1 -40', '#fff8c8a0', 2)
    c.restore()
  }
  for (const i of [3,4,11,13]) {
    tile(i)
    if (i === 11) {
      for (let k = 0; k < 14; k++) {
        const h = 157 + 66 * random(), x = 20 + random()*211
        const mid = 124 + (x - 124)*.3, root = 73 + random()*109
        fill(`M${root} 246 Q${mid} ${246-h} ${x} ${241-h} Q${mid} ${271-h} ${root+13} 246`, k%3 ? '#bdccc4' : '#ffefc6')
      }
    } else {
      for (let side = -1; side <= 1; side++) {
        const k = side === 0 ? 1 : .64
        c.save()
        c.translate(127, 245)
        c.rotate(.52*side)
        c.scale(k,k)
        stroke('M0 5 Q4 -83 -11 -193', '#b2bd92', i === 4 ? 4 : 6)
        const count = i === 4 ? 11 : 5
        for (let j = 0; j < count; j++) {
          for (const s of [-1,1]) {
            const t = j / count
            frond(-t*t*10, -42-t*150+random()*9, s * (1.38 - .7*t - random()*.36),
              (i === 4 ? .82 : 1.38) - t*.5, i === 4 ? .18 : i === 13 ? .68 : 1.18-t*.5)
          }
        }
        frond(-10, -179, -.1, .92, i === 4 ? .2 : 1)
        c.restore()
      }
    }
    c.restore()
  }

  // Petal passes overlap in broad broken wedges. The sunflower has two
  // rings and a dark, stippled disc of spiralling seed florets.
  for (const i of [5,7,12]) {
    tile(i)
    c.translate(128, 128)
    const sunflower = i === 5
    const count = sunflower ? 19 : i === 7 ? 5 : 9
    for (let j = 0; j < count * (sunflower ? 2 : 1); j++) {
      c.save()
      c.rotate(tau*j/count + (j >= count ? .14 : 0) + random()*.08)
      c.scale(1, .84 + random()*.17)
      const petal = sunflower ? 'M-5 -21 Q-28 -75 -13 -95 L2 -121 Q28 -69 8 -33Z'
        : i === 7 ? 'M-4 1 C-27 -13 -108 -67 -55 -97 Q-34 -117 -4 -107 Q32 -122 64 -93 C87 -51 28 -22 7 0Z'
          : 'M-7 -6 Q-52 -85 -31 -109 L-9 -111 L-1 -101 L6 -116 Q43 -120 36 -81 Q22 -26 3 -4Z'
      fill(petal, j%4 === 1 ? '#ffdfc1' : '#fffbe4')
      fill('M-5 -15 Q-15 -63 4 -99 Q-1 -76 15 -38Z', '#f17d687a')
      stroke('M0 -34 L8 -78', '#de596172', 2)
      if (sunflower) stroke('M-5 -44 L-12 -76 L0 -111', '#ff9758c0', 3)
      c.restore()
    }
    if (sunflower) {
      dot(0, 0, 55, '#ba7450')
      dot(-2, 2, 48, '#50344c')
      for (let j = 1; j < 209; j++) {
        const t = j*2.39996, r = 3.66*Math.sqrt(j)
        dot(Math.cos(t)*r, Math.sin(t)*r, 2.7, r > 43 ? '#ffa852' : j%3 ? '#a96250' : '#321d39')
      }
    } else {
      dot(0, 0, 28, '#772550')
      for (let j = 0; j < 39; j++) {
        const a = j*2.4, r = 4.7*Math.sqrt(j)
        dot(Math.sin(a)*r, Math.cos(a)*r, 3+random()*3, j%3 ? '#ffcd6a' : '#fff7ad')
      }
    }
    c.restore()
  }

  for (const i of [6,10,15]) {
    tile(i)
    for (let j = -1; j <= 1; j++) {
      c.save()
      c.translate(124,246)
      c.rotate(j*(i === 6 ? .51 : .38))
      if (j) c.scale(.78,.78)
      stroke('M0 2 Q-8 -112 5 -205', '#9fac7b', 3.8)
      for (let k = 0; k < 8; k++) {
        const y = -89 - k*16, x = (1 - 2*(k%2)) * (25 + random()*10) * (1 - k*.12)
        stroke(`M0 ${y+28} L${x} ${y}`, '#9fac7b', 2)
        if (i === 6) {
          for (let n = 0; n < 10; n++) dot(x - 20 + random()*38, y - random()*28, random()*6 + 3, n%4 ? '#ffffdb' : '#cd9e8d')
        } else {
          dot(x, y, 13, k%2 ? '#ffe4db' : '#fffefa')
          dot(x+3, y+2, 6, '#842947')
          dot(x+6, y-4, 3, '#fff1a3')
          dot(x*.66, y+6, 7, '#c492a8')
        }
      }
      c.restore()
    }
    c.restore()
  }
  const tex = new CanvasTexture(canvas)
  tex.name = 'Leaf and petal prints'
  tex.anisotropy = 4
  return tex
}
