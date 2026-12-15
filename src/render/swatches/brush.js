// Each stroke wraps on both axes. All four plates share its outline, even at a tile edge.
export const size = 512
const mask = size - 1
const index = (x,y) => (x & mask) + (y & mask) * size

// Seamless pigment washes. The lattice is small enough to share across materials.
function wash(random, cols, rows) {
  const points = new Float32Array(cols * rows)
  const data = new Float32Array(size * size)
  for (let i = 0; i < points.length; i++) points[i] = random() * 2 - 1
  for (let y = 0; y < size; y++) {
    const v = y * rows / size, row = Math.floor(v)
    const a = row * cols, b = ((row + 1) % rows) * cols
    const t = v - row, w = t*t*(3 - 2*t)
    for (let x = 0; x < size; x++) {
      const u = x * cols / size, l = Math.floor(u), r = (l + 1) % cols
      const left = points[a+l]*(1-w) + points[b+l]*w
      const right = points[a+r]*(1-w) + points[b+r]*w
      data[y*size+x] = left + (right-left)*(u-l)
    }
  }
  return data
}

function rng(seed) {
  return () => {
    seed ^= seed << 13
    seed ^= seed >>> 17
    seed ^= seed << 5
    return (seed >>> 0) / 4294967296
  }
}

export function pigments() {
  const random = rng(171308)
  return {
    pool: wash(random, 7, 9),
    bloom: wash(random, 21, 24),
    fleck: wash(random, 87, 97),
    silk: wash(random, 171, 12),
    grit: wash(random, size, size)
  }
}

export function brushes(data, fields, layer) {
  const {pool, bloom, fleck, silk, grit} = fields
  // Changing the marks on one surface must leave the other fifteen alone.
  const random = rng(Math.imul(layer+1, 0x9e3779b9))
  const signed = () => random()*2-1
  const ox = (layer*143) & mask, oy = (layer*269) & mask

  function ground(tone, heat, height, gloss, tooth = 0) {
    for (let i = 0; i < pool.length; i++) {
      const j = index(i+ox, Math.floor(i/size)+oy)
      const m = pool[j]*.76 + bloom[j]*.54 + fleck[j]*.38
      const fine = grit[j] * tooth
      const k = i*4
      data[k]   = 128 + tone*m + fine
      data[k+1] = 128 + heat*(pool[j]*.64 - bloom[j]*.95 + silk[j]*.16)
      data[k+2] = 128 + height*(m*.34 + fleck[j]) + fine*.83
      data[k+3] = 128 + gloss*(m + silk[j]*.36) - fine
    }
  }

  // Pull a flat brush along its long axis. Ragged bundles of bristles separate
  // where pigment runs out. Leave a harder leading cut than trailing edge.
  function pull(x, y, length, width, slope, vertical, tone, heat, height, gloss, dry = .55) {
    const a = vertical ? y : x, b = vertical ? x : y
    const slash = signed() * .68, taper = signed() * .75
    const dir = random() < .5 ? -1 : 1
    const bend = signed()*.018 * length
    let load = 1, lead = 0, tail = 0
    const radius = Math.max(1, Math.round(width))*.5
    for (let j = -radius + .5; j < radius; j++) {
      const edge = (j/radius)**2
      if (j === .5-radius || random() < .46) {
        load = 1 + signed() * dry * .58
        lead = random() * dry * .09
        tail = random() * dry * .32
      }
      const start = Math.floor((lead + edge*.09 + random()*dry*.045)*length + j*slash)
      const end = Math.ceil(length*(1 - tail - edge*.17 - random()*dry*.14) + j*taper)
      const pressure = (load - edge*.42) * (.92 + signed()*.12)
      for (let d = start; d < end; d++) {
        const u = d / length
        const dx = dir*(d - length*.5)
        const p = Math.floor(a+dx)
        const q = Math.floor(b+j + slope*dx + bend*(1-4*(u-.5)*(u-.5)))
        const i = vertical ? index(q,p) : index(p,q)
        const strength = pressure - dry*(u*u*.7 + grit[i]*.3 + fleck[i]*.34)
        if (strength < .18) continue
        const k = 4*i
        data[k]   += tone*strength
        data[k+1] += heat*strength
        data[k+2] += height*strength
        data[k+3] += gloss*strength
      }
    }
  }

  function strokes(count, length, width, angle, spread, vertical, tone, heat, height, gloss, dry) {
    for (let i = 0; i < count; i++) {
      const f = signed(), g = signed()
      pull(random()*size, random()*size, length*(.4 + random()), width*(.35 + random()),
        angle + signed()*spread, vertical, f*tone, (.52*f + g*.68)*heat,
        (.8*f - .2*g)*height, g*gloss, dry)
    }
  }

  // Broken patches of pigment, pores, and chips. The lower lip catches light.
  function chip(x, y, radius, tone, heat, height, gloss, lip = .3) {
    y = Math.floor(y)
    const ry = radius * (.35 + .62*random())
    const lean = signed()*.55
    for (let j = -Math.floor(ry); j <= ry; j++) {
      const side = radius * (1.05 - .55*Math.abs(j/ry))
      const left = Math.floor(x + lean*j - side*(.57 + .62*random()))
      const right = x + lean*j + side*(.5 + .51*random())
      for (let dx = left; dx < right; dx++) {
        const i = index(dx, y+j)
        const v = .85 + .2*grit[i] + .18*fleck[i]
        const k = i*4
        data[k] += tone*v
        data[k+1] += heat*v
        data[k+2] += height*v
        data[k+3] += gloss*v
        if (j === -Math.floor(ry)) {
          const l = 4*index(dx,y+j-1)
          data[l] -= tone*lip
          data[l+2] -= height*lip
        }
      }
    }
  }

  function crumble(count, radius, scatter, tone, heat, height, gloss, lip) {
    for (let i = 0; i < count; i++) {
      const x = Math.floor(random()*size), y = Math.floor(random()*size)
      const n = 2 + Math.floor(random()*random()*18)
      const f = .35 + random()*.7
      for (let j = 0; j < n; j++) {
        const d = j > 0 ? scatter*random() : 0
        const r = .3 + radius*random()**2 * (j > 0 ? .55 : 1)
        const t = f*(random() < .23 ? -.48 : 1)
        chip(x + Math.round(signed()*d), y + Math.round(signed()*d*.65),
          r, t*tone, t*heat, t*height, t*gloss, lip)
      }
    }
  }
  return {data, ...fields, random, signed, ground, pull, strokes, chip, crumble}
}
