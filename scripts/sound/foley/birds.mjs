import { air, bounce, buffer, drift, edge, high, low, mix, random, range, rate, shape, sin, strike, swell, vary, write } from './dsp.mjs'

// The rolled onset opens out into a rounder, steadier coo. The closed
// throat at the end damps the harmonics before it cuts off the air.
function throat(dst, start, len, pitch, climb, level, roll) {
  const phrase = buffer(len)
  const breath = drift(30), rasp = drift(190)
  const r = range(22, 34)
  let phase = random()
  write(phrase, t => {
    const u = t / len
    const throat = swell(u, -0.09, 1.11, 0.39, 0.48)
    const trill = roll * Math.exp(-u * 4.37) * (1 + sin(t * r + 0.18 * sin(t * 7.4))) / 2
    const flutter = 0.018 * breath(t) + 0.011 * rasp(t) + 0.018 * sin(10.7 * t)
    phase += pitch / rate * (0.92 + climb * throat - 0.119 * u * u + 0.149 * trill + flutter)
    const voice = sin(phase) + (0.68 - 0.26 * throat) * sin(phase * 2 + 0.075)
      + (0.14 + 0.13 * trill) * sin(3 * phase + 0.46) + 0.061 * sin(4 * phase + 0.35)
    return voice * (1 - trill) * (1 + 0.136 * breath(t) + 0.098 * sin(t * 13.8))
  })
  air(phrase, 0.14, pitch, 6)
  air(phrase, 0.087, pitch * 2.37, 3.41)
  air(phrase, 0.028, 1317, 1.62)
  shape(phrase, t => level * swell(t / len, 0, 1, roll ? 0.27 : 0.11, 0.33))
  mix(dst, phrase, 1, start)
}

export function coo(dst) {
  throat(dst, 0.033, 0.47, 343, 0.19, 0.72, 0.98)
  throat(dst, 0.484, 0.57, 362, 0.144, 1, 0.28)
  throat(dst, 1.133, 0.234, 318, 0.108, 0.41, 0)
  throat(dst, 1.533, 0.391, 334, 0.184, 0.59, 0.94)
  throat(dst, 1.887, 0.527, 352, 0.128, 0.78, 0.17)
  low(dst, 1330)
  high(dst, 197)
  bounce(dst, [[0.0084, 0.22], [0.024, -0.17], [0.079, 0.13], [0.145, -0.066]], 1240)
  edge(dst)
}

function flap(dst, at, gain, speed, down) {
  const len = (down ? 0.086 : 0.051) / speed
  const wing = buffer(len)
  const freq = speed * vary(0.23)
  if (down) {
    air(wing, 0.78, 133 * freq, 1.04)
    air(wing, 0.48, 282 * freq, 1.82)
  }
  air(wing, 0.59, 563 * freq, 1.5)
  air(wing, 0.36, 1178 * freq, 1.6)
  air(wing, 0.29, 2252 * freq, 1.22)
  air(wing, 0.21, 5449 * freq, 1.33)
  // Primary feathers brushing together.
  const split = range(0.27, 0.47)
  for (let i = 0; i < 29; ++i) {
    strike(wing, random() * len, random(), [[1244, 0.51, 0.0014], [2360, 0.74, 0.0011], [5253, 0.44, 0.00074]], range(0.59, 1.54))
  }
  shape(wing, t => gain * swell(t / len, 0, 1, split, 1 - split))
  mix(dst, wing, 1, at)
}

export function wings(dst) {
  // Toes pushing off, first few downstrokes clap, then climb out of earshot.
  strike(dst, 0.006, 0.64, [[324, 0.88, 0.027], [612, -0.71, 0.021], [2003, 0.34, 0.015]], 1, 1, 0.006)
  for (let i = 0, at = 0.019; i < 11; ++i) {
    const len = (0.112 + i * 0.0032) * vary(0.07)
    const speed = 0.124 / len
    const g = Math.exp(-at * 1.76) * vary(0.23)
    flap(dst, at, g, speed, true)
    flap(dst, at + 0.009, g * 0.58, speed * 0.94, true)
    flap(dst, at + len * 0.58, g * 0.53, speed, false)
    if (i < 3) {
      const clap = buffer(0.036)
      air(clap, 1.19, 682, 1.21)
      air(clap, 0.7, 1670, 1.76)
      air(clap, 0.51, 3913, 1.17)
      shape(clap, t => g * 0.82 * swell(t, 0, 0.036, 0.0016, 0.035))
      mix(dst, clap, 1, at + len * 0.81)
    }
    at += len
  }
  bounce(dst, [[0.0107, 0.14], [0.0417, -0.13], [0.075, 0.087]], 3170)
  high(dst, 86)
  low(dst, 9530)
  edge(dst, 0.006, 0.17)
}

// A route mark turns one downstroke and the tip of the returning wing
// into the tapered sound of dry bristles lifting off rough paper.
export function flick(dst) {
  flap(dst, .008, .74, .84, true)
  flap(dst, .036, .47, 1.16, true)
  flap(dst, .124, .31, .83, false)
  const bristles = drift(146)
  air(dst, .38, 3123, 1.8, t => swell(t, .016, .188, .034, .146) * (1 + .56 * bristles(t)))
  air(dst, .27, 5264, 1.3, t => swell(t, .031, .217, .068, .125))
  high(dst, 346)
  bounce(dst, [[.017, .13], [.061, -.089]], 3900)
  edge(dst)
}

// A cedar pencil bouncing on the edge of a sketchbook, tuned to Eb5.
// The small ring from its metal end trails the first wooden click.
export function pencil(dst) {
  const body = [[417, .63, .016], [1237, -.46, .029], [1780, .8, .013], [3631, .66, .006]]
  strike(dst, .003, 1.22, body, 1, 1, .0007)
  strike(dst, .035, .36, body, 1.03, .62, .001)
  strike(dst, .005, .76, [[622.25, 1, .129], [1245, .35, .091], [2491, .28, .037], [4979, .22, .018]])
  air(dst, .41, 3926, 1.22, t => swell(t, .001, .02, .002, .016))
  bounce(dst, [[.014, .18], [.074, -.12], [.173, .083]], 3650)
  high(dst, 234)
  edge(dst, .003, .105)
}

// Quick, irregularly double-voiced calls. Each phrase has a different
// contour and a slightly delayed, softer answer across the garden.
function sparrow(dst, start, len, hz, weight, accent) {
  const bird = buffer(len)
  const jitter = drift(354), wobble = drift(72)
  let a = random(), b = random()
  const excursion = range(0.13, 0.27)
  const trill = range(23, 47)
  write(bird, t => {
    const u = t / len
    const y = 1 + excursion * sin(0.93 * u - 0.16) + accent * u + 0.062 * wobble(t) + 0.011 * jitter(t)
    const second = 1.08 + 0.27 * u + 0.053 * sin(t * trill)
    a += hz * y / rate
    b += hz * (second - 0.19 * wobble(t)) / rate
    const tone = sin(a) + 0.18 * sin(2 * a) + 0.066 * sin(3 * a) + 0.29 * sin(b)
    return tone * (0.77 + 0.24 * sin(trill * t + 0.07 * wobble(t)))
  })
  air(bird, 0.14, hz, 3.78)
  air(bird, 0.066, hz * 1.94, 2.1)
  shape(bird, t => weight * swell(t / len, 0, 1, 0.34, 0.56))
  mix(dst, bird, 1, start)
}

export function chirp(dst) {
  sparrow(dst, 0.092, 0.161, 2970, 0.9, -0.13)
  sparrow(dst, 0.337, 0.097, 3215, 0.66, 0.04)
  sparrow(dst, 0.43, 0.123, 2783, 0.47, -0.091)
  sparrow(dst, 0.927, 0.138, 3540, 0.36, 0.09)
  sparrow(dst, 1.167, 0.184, 3380, 0.38, -0.24)
  sparrow(dst, 1.68, 0.177, 2975, 0.81, -0.16)
  sparrow(dst, 2.11, 0.132, 3152, 0.75, -0.07)
  sparrow(dst, 2.243, 0.087, 2880, 0.45, -0.08)
  sparrow(dst, 2.681, 0.158, 3724, 0.29, 0.034)
  bounce(dst, [[0.0092, 0.12], [0.034, -0.21], [0.062, 0.17], [0.15, 0.081]], 3840)
  low(dst, 6370)
  high(dst, 1300)
  edge(dst)
}
