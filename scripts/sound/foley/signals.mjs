import { air, bounce, buffer, drift, edge, high, low, mix, random, range, rate, seconds, shape, sin, strike, swell, vary, write } from './dsp.mjs'

// Harmonics of two slightly mismatched diaphragms. Mechanical contact
// pressure changes the pitch and progressively lights the upper partials.
function bell(dst, start, length, hz, gain, marine = false) {
  const attack = marine ? 0.156 : 0.013
  const release = marine ? 0.42 : 0.082
  const src = buffer(length + release)
  const hiss = drift(233), breath = drift(8.7), shake = drift(56)
  const partials = marine
    ? [1, 0.69, 0.52, 0.29, 0.32, 0.11, 0.18, 0.081, 0.048, 0.043]
    : [0.77, 0.94, 0.73, 0.48, 0.59, 0.31, 0.21, 0.19, 0.11, 0.06]
  const harmonics = partials.map((amplitude, h) => [h + 1, amplitude * vary(0.29), random()])
  let phase = random()
  write(src, t => {
    const p = swell(t, 0, length + release, attack, release)
    const flutter = 0.0028 * shake(t) + 0.0016 * breath(t) + 0.0037 * hiss(t)
    const bend = marine ? 0.011 * (p - 1) : -0.045 * (1 - p) + 0.034 * Math.exp(-59 * t) - 0.008 * t
    phase += hz * (1 + flutter + bend) / rate
    let wave = 0
    for (const [h, amp, offset] of harmonics) wave += amp * sin(h * phase + offset) * (h > 3 ? p : 1)
    return Math.tanh(wave * 0.83) * (1 + 0.043 * shake(t) + 0.057 * breath(t))
  })
  air(src, 0.083, hz * 1.014, 13.7)
  air(src, 0.059, hz * 2.16, 7.2)
  shape(src, t => gain * swell(t, 0, length + release, attack, release))
  mix(dst, src, 1, start)
}

export function horn(dst, single = false) {
  const pair = single ? [444, 546] : [404, 502]
  const pulses = single ? [[0.016, 0.242, 1]] : [[0.018, 0.166, 0.96], [0.34, 0.346, 1.04]]
  for (const [at, length, gain] of pulses) {
    bell(dst, at, length, pair[0], gain)
    bell(dst, at + 0.0048, length - 0.009, pair[1] * vary(0.002), gain * (single ? 0.56 : 0.88))
    strike(dst, at + 0.003, 0.18, [[139, 0.68, 0.019], [646, 0.44, 0.011], [2242, 0.6, 0.004]])
  }
  bounce(dst, [[0.0058, -0.23], [0.0267, 0.16], [0.0539, 0.34], [0.0722, -0.17], [0.137, 0.19], [0.253, 0.075]], 2310)
  bounce(dst, [[0.0774, 0.143], [0.112, 0.09], [0.195, -0.068]], 1490)
  high(dst, 269)
  low(dst, single ? 3010 : 3640)
  edge(dst, 0.007, 0.11)
}

export function ferry(dst) {
  bell(dst, 0.08, 1.41, 157.1, 1, true)
  bell(dst, 0.107, 1.45, 207.8, 0.53, true)
  air(dst, 0.14, 642, 1.36, t => swell(t, 0.026, 2.2, 0.24, 0.71))
  // Reflection off water, then a diffuse return from the far shore.
  bounce(dst, [[0.0034, 0.35], [0.0391, 0.26], [0.071, -0.16], [0.168, 0.19]], 1090)
  const returns = []
  for (let t = 0.23; t < 1.54; t += range(0.034, 0.104)) returns.push([t, vary(0.34) * Math.exp(-t * 2.9) * 0.22])
  bounce(dst, returns, 794)
  low(dst, 1070)
  high(dst, 88)
  edge(dst, 0.12, 0.43)
}

export function siren(dst) {
  const shimmer = drift(76)
  // Long sweep into a short, more distant yelp as it turns a corner.
  const sweep = t => {
    if (t < 5.82) return 643 + 714 * swell(t, -0.18, 5.82, 2.56, 3.44)
    const x = (t - 5.82) % 0.683
    return 643 + 724 * swell(x, 0, 0.683, 0.281, 0.402)
  }
  // Reflections carry a slightly different pitch as paths diverge.
  for (const [offset, gain, shift] of [[0, 1, 0], [0.063, 0.31, -0.011], [0.139, 0.21, 0.017], [0.248, 0.16, -0.023]]) {
    const path = buffer(seconds(dst))
    let phase = random()
    write(path, t => {
      const w = sweep(t) * (0.974 + shift - 0.013 * t / 9.5 + 0.0011 * shimmer(t))
      phase += w / rate
      const source = sin(phase) + 0.193 * sin(phase * 2) + 0.39 * sin(phase * 3 + 0.11) + 0.21 * sin(phase * 5)
      const shade = 1 - 0.38 * swell(t, 2.82, 4.56, 0.44, 0.91) - 0.52 * swell(t, 5.1, 6.56, 0.38, 0.54)
      return source * shade * swell(t, 0, 9.22, 0.83, 1.89) * Math.exp(-t * 0.22)
    })
    low(path, 1970 - offset * 3410)
    mix(dst, path, gain, offset)
  }
  bounce(dst, [[0.018, 0.35], [0.0432, -0.3], [0.103, 0.32], [0.157, -0.18], [0.21, 0.13], [0.31, 0.087]], 1320)
  high(dst, 492)
  low(dst, 2120)
  edge(dst, 0.22, 0.41)
}
