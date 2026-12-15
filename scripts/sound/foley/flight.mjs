import { air, bounce, buffer, drift, edge, high, low, mix, random, range, rate, seconds, shape, sin, strike, swell, tau, vary, write } from './dsp.mjs'
import { cloth, scuff, step } from './contact.mjs'

// A bundle of independently tensioned strands. Model each as a delay line
// with moving, interpolated read position and loss on every round trip.
// The same model can be plucked, dragged across the spool or left humming.
function strands(dst, start, len, gain, frequencies, pitch, force, decay) {
  const source = buffer(len)
  air(source, 0.55, 643, 1.24)
  air(source, 0.47, 1340, 1.36)
  air(source, 0.41, 2860, 1.42)
  air(source, 0.32, 5810, 1.17)
  shape(source, force)
  const bundle = buffer(len)
  for (const hz of frequencies) {
    const wobble = drift(range(19, 47))
    const line = buffer(len)
    const scale = vary(0.19) / Math.sqrt(frequencies.length)
    const loss = Math.exp(-1 / (decay * hz))
    let last = 0
    for (let i = 0; i < line.length; ++i) {
      const t = i / rate
      const frequency = hz * pitch(t) * (1 + 0.013 * wobble(t))
      const read = i - rate / frequency + 0.5
      const j = Math.floor(read)
      const wave = j < 0 ? 0 : line[j] + (read - j) * (line[j + 1] - line[j])
      const returned = 0.5 * (wave + last)
      line[i] = scale * source[i] + returned * loss
      last = wave
      bundle[i] += line[i]
    }
  }
  high(bundle, 166)
  edge(bundle, 0.0008, Math.min(0.141, len * 0.34))
  mix(dst, bundle, gain, start)
}

// Moving band of turbulent air around a hand or a fast loop of cord.
function sweep(dst, start, len, gain, from, to, apex) {
  const src = buffer(len)
  const flicker = drift(37)
  const q = 2.46
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0
  write(src, t => {
    const hz = from * (to / from) ** (t / len) * (1 + 0.087 * flicker(t))
    const w = tau * hz / rate, alpha = Math.sin(w) / (2 * q)
    const x = 2 * random() - 1
    const y = (alpha * (x - x2) + 2 * Math.cos(w) * y1 - (1 - alpha) * y2) / (1 + alpha)
    x2 = x1
    x1 = x
    y2 = y1
    y1 = y
    return y * Math.sqrt(3 * (1 + alpha) / alpha)
  })
  air(src, 0.69, 184, 1.28)
  air(src, 0.45, 522, 1.1)
  air(src, 0.28, 1780, 1.63)
  air(src, 0.21, 3760, 1.45)
  shape(src, t => swell(t / len, 0, 1, apex, 1 - apex) ** 1.44 * (1 + 0.19 * flicker(t)))
  mix(dst, src, gain, start)
}

// Compact wooden core, metal ferrule and spring. Keep the same object
// resonances in the grip, the winding clicks and the release.
const spoolCore = [[287, 0.71, 0.019], [511, -0.77, 0.026], [899, 0.5, 0.018], [1197, 0.56, 0.013]]
const ferrule = [[1373, 0.35, 0.039], [2113, -0.41, 0.054], [2850, 0.31, 0.033], [3998, 0.25, 0.037], [6745, -0.21, 0.018]]

function mechanism(dst, t, g) {
  strike(dst, t, g, spoolCore, 1, 1, 0.001)
  strike(dst, t + 0.0011, g, ferrule, 1, 1, 0.0006)
  strike(dst, t + 0.0174, g * 0.42, ferrule, 1.04, 0.68, 0.0016)
}

export function snap(dst) {
  sweep(dst, 0, 0.12, 0.44, 761, 1640, 0.21)
  mechanism(dst, 0.007, 1.34)
  mechanism(dst, 0.036, 0.53)
  strike(dst, 0.011, 1.36, [[136, 0.96, 0.019], [218, -0.57, 0.017], [662, 0.41, 0.011]], 1, 1, 0.003)
  strands(dst, 0.009, 0.41, 0.66, [411, 498, 784, 1338],
    t => 0.79 + 0.61 * Math.exp(-39 * t), t => Math.exp(-73 * t), 0.054)
  bounce(dst, [[0.0065, 0.17], [0.037, -0.11]], 4193)
  high(dst, 78)
  low(dst, 10600)
  edge(dst, 0.002, 0.061)
}

export function spool(dst) {
  const motion = drift(19)
  const speed = t => 0.53 + 0.79 * swell(t, -0.029, 0.789, 0.136, 0.68)
  // A rapid patter from the reel, slowing with the unspooling line.
  for (let t = 0.013; t < 0.7; t += vary(0.067) / (103 * speed(t))) {
    const g = swell(t, 0, 0.71, 0.029, 0.42) * vary(0.41)
    strike(dst, t, g * 0.41, spoolCore, vary(0.048), 0.19, 0.0009)
    strike(dst, t, g * 0.24, ferrule, vary(0.036), 0.089, 0.0006)
  }
  sweep(dst, 0.009, 0.44, 0.37, 540, 2104, 0.36)
  sweep(dst, 0.121, 0.612, 0.18, 2900, 992, 0.29)
  strands(dst, 0.021, 0.79, 0.113, [262, 441, 733, 966],
    t => speed(t) * (1 + 0.012 * motion(t)), t => swell(t, 0, 0.71, 0.083, 0.51), 0.022)
  air(dst, 0.124, 5312, 1.36, t => swell(t, 0, 0.79, 0.076, 0.58))
  low(dst, 9310)
  high(dst, 136)
  edge(dst, 0.01, 0.096)
}

export function whip(dst) {
  sweep(dst, 0, 0.171, 0.77, 3217, 263, 0.34)
  sweep(dst, 0.037, 0.249, 0.32, 980, 217, 0.14)
  const crack = buffer(0.081)
  air(crack, 1.23, 391, 1.28)
  air(crack, 1.22, 1260, 1.91)
  air(crack, 0.87, 3870, 1.18)
  shape(crack, t => swell(t, 0, 0.081, 0.0017, 0.079) * Math.exp(-t * 71))
  mix(dst, crack, 1, 0.054)
  strike(dst, 0.055, 1.06, [[79, 1.36, 0.051], [147, -0.93, 0.04], [239, 0.68, 0.032], [674, 0.34, 0.025]], 1, 1, 0.0027)
  strands(dst, 0.054, 0.55, 0.47, [145, 166, 238, 318, 584],
    t => 0.84 + 0.61 * Math.exp(-30 * t) + 0.093 * sin(11.7 * t) * Math.exp(-16 * t),
    t => Math.exp(-58 * t), 0.123)
  bounce(dst, [[0.0167, 0.21], [0.041, -0.16], [0.084, 0.11], [0.123, -0.061]], 3610)
  high(dst, 48)
  low(dst, 9790)
  edge(dst)
}

export function release(dst) {
  mechanism(dst, 0.008, 0.68)
  sweep(dst, 0, 0.315, 0.47, 416, 2088, 0.26)
  sweep(dst, 0.056, 0.399, 0.21, 1524, 3508, 0.33)
  // Three loose ends catch the light in quick succession.
  for (let i = 0; i < 3; ++i) {
    strands(dst, 0.021 + i * 0.052, 0.46, 0.41 - i * 0.087, [279, 483, 728],
      t => 0.61 + i * 0.098 + 0.73 * (1 - Math.exp(-15 * t)), t => Math.exp(-47 * t), 0.071)
  }
  air(dst, 0.072, 7311, 1.84, t => swell(t, 0.026, 0.59, 0.133, 0.43))
  high(dst, 171)
  low(dst, 10700)
  edge(dst)
}

export function tension(dst) {
  const sag = drift(1.39), strain = drift(3.8), pulls = drift(9.1), quiver = drift(37)
  const load = t => 0.82 + 0.36 * sag(t) + 0.23 * strain(t) + 0.11 * pulls(t)
  const pitch = t => 0.94 + 0.098 * sag(t) + 0.062 * strain(t) + 0.023 * quiver(t)
  strands(dst, 0, seconds(dst), 0.174, [141, 186, 227, 329, 512],
    pitch, t => load(t) ** 2, 0.066)
  air(dst, 0.34, 198, 3.51, load)
  air(dst, 0.24, 524, 4.28, load)
  air(dst, 0.18, 1241, 1.41, load)
  air(dst, 0.17, 2471, 2.24, t => 0.73 + 0.37 * pulls(t) + 0.31 * quiver(t))
  // Uneven groaning as fibres rub on one another under load.
  for (let at = 0; at < seconds(dst); at += range(0.17, 0.79)) {
    const len = range(0.082, 0.28)
    const size = range(0.61, 1.11)
    for (let t = 0; t < len; t += range(0.004, 0.019)) {
      const g = load(at) * swell(t / len, 0, 1, 0.39, 0.61)
      strike(dst, at + t, g * 0.53, spoolCore, size * vary(0.081), 0.47, 0.002)
      strike(dst, at + t, g * 0.28, ferrule, size * 0.72, 0.19, 0.001)
    }
  }
  high(dst, 113)
  low(dst, 4730)
}

export function rush(dst) {
  const front = drift(0.83), pulse = drift(3.9), ripple = drift(14.6), flutter = drift(37)
  const buffeting = t => 0.83 + 0.19 * front(t) + 0.23 * pulse(t) + 0.12 * ripple(t)
  const jet = t => 0.81 - 0.27 * front(t) + 0.13 * pulse(t) + 0.15 * flutter(t)
  const pressure = buffer(seconds(dst))
  air(pressure, 0.62, 61, 1.31)
  air(pressure, 0.68, 119, 1.58)
  air(pressure, 0.47, 239, 1.68)
  low(pressure, 408)
  shape(pressure, buffeting)
  mix(dst, pressure)
  air(dst, 0.39, 395, 1.61, jet)
  air(dst, 0.31, 776, 1.23, jet)
  air(dst, 0.23, 1236, 1.73, jet)
  air(dst, 0.17, 2114, 1.26, buffeting)
  air(dst, 0.14, 4160, 1.63, jet)
  air(dst, 0.094, 6930, 1.73, jet)
  // A thin whistle changing shape and a sleeve snapping in the slipstream.
  air(dst, 0.18, 899, 31, t => Math.max(0, jet(t) - 0.63) * 1.71)
  air(dst, 0.13, 1478, 22, t => Math.max(0, buffeting(t) - 0.66) * 1.41)
  for (let t = 0; t < seconds(dst); t += range(0.34, 1.65)) {
    const depth = range(0.11, 0.34)
    for (let n = 0; n < 6; ++n) {
      sweep(dst, t + n * range(0.037, 0.064), range(0.043, 0.113), depth * vary(0.36), 661, 231, 0.26)
    }
  }
  high(dst, 39)
  low(dst, 8110)
}

export function jump(dst) {
  const push = buffer(0.5), jacket = buffer(0.5)
  step(push, false, 3)
  cloth(jacket, 2)
  mix(dst, push, 0.76)
  mix(dst, jacket, 0.36, 0.03)
  sweep(dst, 0.017, 0.289, 0.4, 247, 864, 0.34)
  sweep(dst, 0.12, 0.34, 0.12, 613, 1672, 0.24)
  air(dst, 0.41, 181, 1.12, t => swell(t, 0.013, 0.143, 0.036, 0.099))
  high(dst, 66)
  low(dst, 7010)
  edge(dst)
}

export function landing(dst, heavy = false) {
  const first = buffer(0.5), second = buffer(0.5), skid = buffer(0.65), coat = buffer(0.5)
  step(first, false, heavy ? 0 : 4)
  step(second, false, heavy ? 6 : 1)
  scuff(skid, heavy ? 2 : 1)
  cloth(coat, heavy ? 3 : 0)
  mix(dst, first, 1.14)
  mix(dst, second, 0.79, heavy ? 0.092 : 0.052)
  mix(dst, skid, heavy ? 0.64 : 0.52, 0.061)
  mix(dst, coat, 0.42, 0.021)
  const floor = [[51, 0.87, 0.079], [78, -0.94, 0.058], [131, 0.71, 0.039], [232, 0.58, 0.027]]
  strike(dst, 0.014, 1.46, floor, heavy ? 0.87 : 1.04, 1, 0.007)
  strike(dst, 0.057, 0.74, floor, 0.84, 1.01, 0.021)
  sweep(dst, 0.004, 0.27, 0.66, 479, 102, 0.16)
  // Loose hardware settles a beat after the shoes.
  mechanism(dst, heavy ? 0.27 : 0.17, 0.24)
  if (heavy) {
    mix(dst, second, 0.41, 0.41)
    mix(dst, coat, 0.17, 0.37)
  }
  bounce(dst, [[0.011, 0.19], [0.031, -0.16], [0.063, 0.14], [0.131, -0.086]], 2260)
  low(dst, 7960)
  high(dst, 31)
  edge(dst)
}
