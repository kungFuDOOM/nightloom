import { air, bounce, buffer, edge, high, low, mix, ramp, random, range, seconds, shape, sin, strike, swell, vary, write } from './dsp.mjs'

// A fabric fold, brush of grit, or soft compression. The little impacts share
// the same velocity envelope as the continuous friction underneath them.
function brush(dst, at, len, gain, bands, rise, grains = 0, brightness = 1) {
  const patch = buffer(len)
  const pitch = vary(0.14)
  for (const [level, freq, q] of bands) air(patch, level, freq * pitch, q)
  for (let i = 0; i < grains; ++i) {
    const t = random() * len
    const pressure = random() ** 2
    strike(patch, t, pressure * vary(0.4), [
      [range(690, 2340), 1, range(0.00055, 0.002)],
      [range(2350, 4600), -0.68, 0.00067],
      [range(4900, 7030), 0.24, 0.00038],
    ], brightness * vary(0.26), vary(0.34), 0.0002)
  }
  shape(patch, t => gain * swell(t, 0, len, rise * len, (1 - rise) * len))
  mix(dst, patch, 1, at)
}

const rubber = [[0.46, 220, 1.05], [0.35, 470, 1.35], [0.18, 891, 1.2], [0.058, 2400, 1]]
const dust = [[0.24, 525, 1.1], [0.29, 1440, 1.45], [0.26, 3070, 1.8], [0.11, 6200, 1.24]]
const weave = [[0.46, 690, 1.6], [0.36, 1130, 1.4], [0.33, 2030, 1.72], [0.2, 3750, 1.48], [0.13, 7300, 1]]
const paper = [[0.21, 920, 1.1], [0.38, 2450, 1.2], [0.48, 5430, 1.4], [0.28, 9060, 1.8]]

// Soft foam compresses progressively. A broad band of body sound
// cushions the short, low flex.
function cushion(dst, at, pitch, weight) {
  const pulse = buffer(0.148), phase = random()
  const peak = range(89, 125) * pitch
  const attack = range(0.008, 0.016)
  write(pulse, t => 0.28 * sin(t * peak + phase) * Math.exp(-t * 29))
  air(pulse, 0.81, peak * 1.42, 1.24)
  air(pulse, 0.53, 296 * pitch, 1.18)
  low(pulse, 485)
  shape(pulse, t => ramp(t / attack) * Math.exp(-t * 32))
  mix(dst, pulse, weight, at)
}

// Short, interrupted stick-slip of rubber. Use a noisy resonance, avoiding
// an isolated whistle on each contact.
function skid(dst, at, len, pitch, gain) {
  const b = buffer(len)
  const a = range(32, 56)
  const f = range(730, 960) * pitch
  write(b, t => {
    const u = t / len
    const phase = f * t * (1.24 - u * 0.15) + 0.036 * sin(a * t)
    return (sin(phase) + 0.32 * sin(phase * 2.031)) * (0.56 + 0.44 * sin(t * a * 1.5))
  })
  air(b, 0.71, f, 5)
  air(b, 0.41, 2.31 * f, 9)
  shape(b, t => gain * swell(t, 0, len, len * 0.35, len * 0.72))
  mix(dst, b, 1, at)
}

const deck = [
  [76, 0.46, 0.068], [113, -0.35, 0.085], [157, 0.47, 0.038], [229, 0.44, 0.073],
  [304, -0.39, 0.053], [447, 0.28, 0.047], [624, -0.14, 0.061], [897, 0.2, 0.041],
  [928, -0.12, 0.037], [1309, 0.14, 0.046], [1792, -0.085, 0.039],
  [1981, 0.066, 0.03], [2609, 0.085, 0.017], [3948, -0.044, 0.013],
]
const looseLink = [[478, 0.4, 0.021], [1318, -0.46, 0.028], [2314, 0.28, 0.057], [3221, 0.19, 0.033], [5448, 0.23, 0.01]]
const tar = [[63, 0.32, 0.044], [102, -0.28, 0.034], [169, 0.48, 0.02], [328, 0.23, 0.016], [477, -0.17, 0.011], [571, 0.095, 0.0082]]

export function step(dst, steel, take) {
  const density = [1.1, 0.72, 1.42, 0.83, 1.24, 0.67, 1][take]
  const heel = range(0.007, 0.012)
  const toe = heel + [0.064, 0.052, 0.077, 0.039, 0.071, 0.058, 0.068][take] * vary(0.09)
  const transfer = [0.49, 0.58, 0.4, 0.65, 0.42, 0.63, 0.52][take]
  const pitch = vary(0.079)
  const surface = (steel ? deck : tar).map(([f, g, d]) => [f * vary(0.018), g * vary(0.54), d * vary(0.14)])
  const damping = vary(0.21)
  // Keep contact through the arch as weight rolls onto the forefoot.
  brush(dst, heel, toe + 0.066, range(0.61, 0.81), rubber, 0.43)
  brush(dst, heel, toe + 0.1, density * (steel ? 0.064 : 0.134), dust, 0.49, 54)
  for (const [time, weight, forward] of [[heel, 1, false], [toe, transfer, true]]) {
    brush(dst, time - 0.003, range(0.066, 0.089), weight, rubber, forward ? 0.34 : 0.21)
    cushion(dst, time + 0.002, pitch * (forward ? 1.22 : 1), weight * (steel ? 0.83 : 1))
    const load = weight * (forward ? 0.68 : 1)
    strike(dst, time + 0.006, load * (steel ? 0.59 : 0.49), surface, pitch, damping, 0.009)
    const grit = (steel ? 0.12 : 0.23) * density * weight
    brush(dst, time - 0.005, range(0.056, 0.1), grit, dust, 0.27, steel ? 13 : 57)
    for (let i = 0; i < (steel ? 3 : 7); ++i) {
      brush(dst, time + random() * 0.067, range(0.003, 0.018), vary(0.6) * grit, dust, 0.19, 5)
    }
  }
  if (steel) {
    const t = toe + range(0.009, 0.048)
    strike(dst, t, range(0.061, 0.14), looseLink, pitch, vary(0.3), 0.002)
    strike(dst, t + range(0.014, 0.049), 0.053, looseLink, pitch, 0.66, 0.002)
    // Low secondary flex through the truss.
    strike(dst, heel + 0.017, 0.14, [[58, 0.91, 0.076], [95, -0.74, 0.082], [185, 0.46, 0.112]], vary(0.03), 1, 0.009)
  }
  const slide = toe + range(0.038, 0.12)
  if (take === 1 || take === 4) skid(dst, slide, range(0.022, 0.056), pitch, steel ? 0.13 : 0.059)
  brush(dst, slide, range(0.049, 0.132), (steel ? 0.057 : 0.092) * density, dust, 0.39, steel ? 9 : 42)
  brush(dst, toe - 0.032, 0.183, 0.056, weave, 0.23, 26)
  bounce(dst, [[0.0057, 0.15], [0.0137, -0.095], [0.0331, 0.078], [0.0617, 0.035]], 3450)
  high(dst, 57)
  low(dst, steel ? 7420 : 5520)
  edge(dst, 0.003, 0.061)
}

export function scuff(dst, take) {
  const length = [0.31, 0.19, 0.41][take]
  const onset = 0.02
  const impulse = onset + length * range(0.37, 0.63)
  const grit = vary(0.22)
  brush(dst, onset, length, 0.68, dust, 0.51, 280, grit)
  brush(dst, onset, length * 0.8, 0.74, rubber, 0.51)
  for (let i = 0; i < 56; ++i) {
    const u = random()
    brush(dst, onset + u * length, range(0.004, 0.026), vary(0.7) * sin(0.49 * u), dust, 0.17, 13, grit)
  }
  if (take === 0) skid(dst, impulse, 0.096, 1.24, 0.32)
  if (take !== 2) cushion(dst, impulse, 1.33, 0.53)
  brush(dst, impulse + 0.106, 0.17, 0.126, dust, 0.26, 34)
  high(dst, 74)
  low(dst, 7360)
  edge(dst)
}

export function cloth(dst, take) {
  const middle = [0.16, 0.19, 0.107, 0.213][take]
  const end = middle + range(0.15, 0.23)
  for (const [t, len, g] of [[0, middle, 0.5], [middle * 0.47, middle, 1], [middle, end - middle, 0.47]]) {
    brush(dst, t, len, g, weave, range(0.23, 0.54), 46, 0.8)
    for (let i = 0; i < 7; ++i) {
      brush(dst, t + range(0, len * 0.79), range(0.008, 0.038), vary(0.65) * g * 0.64, weave, 0.34, 3)
    }
  }
  if (take === 2) brush(dst, end - 0.071, 0.086, 0.38, paper, 0.14, 42)
  high(dst, 255)
  low(dst, 8950)
  edge(dst)
}

export function leaves(dst) {
  for (const [start, length, gain] of [[0, 0.48, 0.5], [0.32, 1.47, 1], [1.68, 0.73, 0.42]]) {
    brush(dst, start, length, gain * 0.11, paper, 0.43)
    for (let i = 0; i < 114; ++i) {
      const x = random()
      const weight = gain * sin(x * 0.5) * random() ** 2
      const t = start + x * length
      brush(dst, t, range(0.013, 0.096), weight * 0.43, paper, 0.27, 31)
      if (i % 4 === 0) {
        const pitch = range(0.75, 1.82)
        strike(dst, t + 0.009, weight, [[1121, 0.24, 0.006], [2585, 0.44, 0.004], [5253, -0.37, 0.0016]], pitch, vary(0.47))
      }
    }
  }
  high(dst, 786)
  low(dst, 8590)
  edge(dst, 0.064, seconds(dst) * 0.08)
}
