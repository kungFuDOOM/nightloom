import { air, bounce, buffer, drift, edge, high, low, mix, random, range, rate, seconds, shape, sin, strike, swell, vary, write } from './dsp.mjs'

// Hammering on the rail web sends a lower, slower pulse down through the
// viaduct. Excite them independently so the span can ring under the next axle.
const girder = [
  [48, 0.57, 0.077], [72, 0.7, 0.085], [98, -0.43, 0.11], [111, 0.44, 0.056],
  [137, 0.46, 0.038], [188, -0.66, 0.093], [239, 0.58, 0.046], [355, -0.34, 0.053],
  [511, 0.16, 0.062], [735, 0.21, 0.031], [1211, -0.11, 0.04],
]
const rail = [
  [223, -0.52, 0.024], [321, 0.63, 0.033], [447, 0.35, 0.055], [683, -0.48, 0.054],
  [901, 0.18, 0.072], [1104, -0.26, 0.039], [1532, 0.33, 0.031], [1591, 0.22, 0.026],
  [2046, -0.14, 0.047], [2411, -0.33, 0.037], [3222, 0.22, 0.031], [4858, 0.095, 0.016],
]

export function clack(dst, second = false) {
  const stretch = second ? 0.945 : 1
  for (const [at, strength] of [[0.01, second ? 0.76 : 1], [0.165, second ? 1 : 0.83]]) {
    const shock = buffer(0.119)
    air(shock, 0.59, 147, 1.14)
    air(shock, 0.64, 571, 1.81)
    air(shock, 0.47, 1290, 1.12)
    air(shock, 0.31, 3710, 1.32)
    shape(shock, t => swell(t, 0, 0.119, 0.002, 0.112) * Math.exp(-t * 44))
    mix(dst, shock, strength, at)
    strike(dst, at, strength, rail, stretch * vary(0.026), vary(0.11), 0.0027)
    strike(dst, at + range(0.0026, 0.009), strength * 0.55, rail, stretch * vary(0.067), 0.64, 0.003)
    strike(dst, at + 0.011, strength * 0.78, girder, stretch, 0.94, 0.011)
    strike(dst, at + range(0.032, 0.06), strength * range(0.21, 0.36), rail, stretch * 0.83, 1.15, 0.012)
    strike(dst, at + 0.057, strength * 0.24, girder, stretch, 1.27, 0.03)
  }
  bounce(dst, [[0.0171, 0.22], [0.0386, -0.25], [0.0675, 0.21], [0.1237, -0.12], [0.1992, 0.075]], 3350)
  high(dst, 40)
  low(dst, 7910)
  edge(dst)
}

export function railBody(dst) {
  const roll = drift(3.1), press = drift(8.4), frame = drift(0.81), jitter = drift(71)
  // Roughness of the wheel treads and transfer to the elevated steelwork.
  const woofer = buffer(seconds(dst))
  air(woofer, 0.44, 42, 1.6)
  air(woofer, 0.73, 71, 1.65)
  air(woofer, 0.55, 104, 3.9)
  air(woofer, 0.52, 164, 1.63)
  air(woofer, 0.31, 228, 3.8)
  low(woofer, 290)
  shape(woofer, t => 1 + 0.17 * frame(t) + 0.19 * roll(t) + 0.16 * press(t))
  mix(dst, woofer)

  const cabin = buffer(seconds(dst))
  air(cabin, 0.38, 326, 1.74)
  air(cabin, 0.27, 448, 4.9)
  air(cabin, 0.16, 627, 11.5)
  air(cabin, 0.2, 848, 1.7)
  let wheel = 0, motor = 0
  write(cabin, t => {
    wheel += 5.74 * (1 + 0.007 * frame(t) + 0.013 * roll(t)) / rate
    motor += 173 * (1 + 0.016 * frame(t) + 0.007 * press(t) + 0.013 * jitter(t)) / rate
    return (0.15 * sin(motor) + 0.082 * sin(2 * motor) + 0.052 * sin(motor * 3.14 + sin(wheel) * 0.17))
      * (0.96 + 0.57 * frame(t) + 0.18 * press(t))
  })
  low(cabin, 1370)
  shape(cabin, t => 0.96 + 0.28 * roll(t) + 0.14 * press(t) + 0.12 * sin(t * 5.8 + roll(t)) + 0.085 * sin(t * 24.7))
  mix(dst, cabin)
  // Staggered bogies pass through the microphone's field. Keep the hard
  // expansion joints separate for the engine to locate on the track.
  for (let t = 0; t < seconds(dst); t += range(0.57, 0.759)) {
    for (const offset of [0, range(0.145, 0.166)]) {
      const weight = range(0.33, 0.8)
      for (let k = 0; k < 3; ++k) {
        strike(dst, t + offset + k * 0.041, weight * vary(0.58), girder, vary(0.16), vary(0.46), 0.014)
      }
    }
  }
  high(dst, 33)
  low(dst, 1510)
}

// Stick-slip at the flange. The pressure of the contact affects both pitch
// and the moment at which each partial breaks into self-oscillation.
function grind(dst, at, len, pitch, weight) {
  const src = buffer(len)
  const slow = drift(7.3), rough = drift(38), fine = drift(482), chatter = drift(135)
  const strain = t => 0.55 + 0.32 * slow(t) + 0.16 * rough(t) + 0.11 * chatter(t)
  for (const [hz, level, threshold] of [[674, 0.42, 0.07], [1283, 0.49, 0.2], [1965, 0.61, 0.27], [3184, 0.34, 0.42], [4180, 0.19, 0.49]]) {
    const flutter = drift(88)
    let phase = random()
    const freq = hz * pitch * vary(0.027)
    const bend = range(0.006, 0.044)
    write(src, t => {
      const p = strain(t)
      phase += freq / rate * (1 + bend * (p - 0.5) + 0.004 * flutter(t) + 0.021 * fine(t))
      return level * Math.max(0, p - threshold) * (sin(phase) + 0.23 * sin(phase * 2.007 + 0.21 * rough(t)))
    })
    air(src, level * 0.14, freq, 34)
  }
  air(src, 0.066, 2164 * pitch, 1.52)
  shape(src, t => weight * swell(t, 0, len, 0.36 * len, 0.58 * len) * (0.54 + strain(t)))
  mix(dst, src, 1, at)
}

export function railMetal(dst) {
  const load = drift(1.34), flicker = drift(12.7), wear = drift(4.8)
  air(dst, 0.45, 438, 1.21)
  air(dst, 0.43, 701, 3.77)
  air(dst, 0.21, 966, 17.1)
  air(dst, 0.25, 1211, 6)
  air(dst, 0.36, 1610, 2.68)
  air(dst, 0.16, 2355, 12)
  air(dst, 0.19, 3287, 2.41)
  air(dst, 0.12, 5641, 2.42)
  shape(dst, t => (0.97 + 0.28 * wear(t) + 0.19 * load(t) + 0.14 * flicker(t)) * (1 + 0.096 * sin(24 * t + wear(t))))
  // Fasteners chattering and momentary flares where the rail curves.
  for (let t = 0; t < seconds(dst); t += range(0.041, 0.17)) {
    const pressure = range(0.04, 1.04), pitch = vary(0.2)
    strike(dst, t, pressure, rail, pitch, vary(0.4), 0.003)
    strike(dst, t + range(0.014, 0.041), pressure * 0.56, rail, pitch * 1.08, 0.71, 0.012)
  }
  for (let t = 0; t < seconds(dst); t += range(0.77, 2.1)) {
    grind(dst, t, range(0.54, 1.32), vary(0.27), range(0.81, 2.32))
  }
  low(dst, 7580)
  high(dst, 243)
}

export function squeal(dst) {
  grind(dst, 0.01, 0.91, 0.94, 0.73)
  grind(dst, 0.24, 1.66, 0.82, 1)
  grind(dst, 0.83, 1.78, 1.02, 0.68)
  grind(dst, 1.92, 0.52, 0.88, 0.51)
  air(dst, 0.046, 348, 1.63, t => swell(t, 0, 2.61, 0.49, 1.18))
  bounce(dst, [[0.007, -0.29], [0.0375, 0.22], [0.057, 0.18], [0.132, -0.13]], 3520)
  low(dst, 6090)
  edge(dst, 0.052, 0.154)
}
