import { air, bounce, buffer, drift, edge, high, low, mix, random, range, rate, seconds, shape, sin, strike, swell, vary, write } from './dsp.mjs'

// Two crank revolutions per table. The weaker orders between cylinder
// firings keep an uneven, idling quality under the open throttle sound.
function crank(cylinders) {
  const cycle = new Float32Array(4096)
  const partials = [0.78, 0.89, 0.56, 0.33, 0.39, 0.19, 0.24, 0.17, 0.11, 0.11, 0.09, 0.04]
  for (let order = 1; order <= cylinders * partials.length; ++order) {
    const h = Math.floor((order - 1) / cylinders)
    const strength = order % cylinders === 0 ? 1 : order % cylinders === cylinders / 2 ? 0.32 : 0.09
    const level = strength * partials[h] * vary(0.37)
    const phase = random()
    for (let k = 0; k < cycle.length; ++k) cycle[k] += level * sin(order * k / cycle.length + phase)
  }
  return cycle
}

function engine(dst, cylinders, rpm, gain) {
  const table = crank(cylinders)
  const chatter = drift(83), flex = drift(5), knock = drift(31)
  let phase = 0
  write(dst, t => {
    phase += rpm(t) / (120 * rate) * (1 + 0.017 * chatter(t) + 0.011 * flex(t))
    const p = phase * table.length
    const i = p | 0
    const a = table[i & 4095], b = table[(i + 1) & 4095]
    return (a + (p - i) * (b - a)) * (1 + 0.14 * knock(t)) * gain(t)
  })
}

// Pass-by as heard from above the curb. Render the whole soundfield of
// the vehicle first, then retime by the changing acoustic path length.
export function vehicle(dst, truck = false) {
  const len = seconds(dst), center = len / 2
  const motor = buffer(len), tires = buffer(len)
  const turn = drift(0.9), roll = drift(4.7), tread = drift(19)
  const rpm = truck
    ? t => 1135 + 432 * swell(t, 0, len + 1, 3.8, 3) + 63 * turn(t)
    : t => 1550 + 1380 * swell(t, 0.1, 3.02, 2.56, 0.31) + 836 * swell(t, 2.68, len + 1, 2.25, 1.06) + 59 * turn(t)
  engine(motor, truck ? 6 : 4, rpm, truck
    ? t => 0.71 + 0.26 * turn(t)
    : t => 0.37 + 0.25 * swell(t, 0.1, 2.92, 2, 0.27) + 0.09 * turn(t))
  air(motor, truck ? 0.63 : 0.41, truck ? 106 : 159, 2.1)
  air(motor, 0.35, truck ? 229 : 383, 1.61)
  air(motor, truck ? 0.34 : 0.16, truck ? 581 : 739, 3.21)
  if (truck) {
    // Tappet chatter, transmission whine and a short pneumatic sigh.
    let phase = 0
    const rattle = buffer(len)
    air(rattle, 0.16, 1240, 1.34)
    air(rattle, 0.1, 2370, 2.11)
    write(motor, (t, i) => {
      phase += rpm(t) / (20 * rate)
      return 0.083 * sin(phase * 9.3) + 0.039 * sin(phase * 19.7) + rattle[i] * (1 + 0.72 * sin(phase))
    })
    air(motor, 0.28, 1591, 1.63, t => swell(t, 4.013, 4.83, 0.058, 0.71))
  }
  low(motor, truck ? 2810 : 1980)
  air(tires, 0.4, 223, 1.29)
  air(tires, 0.47, 493, 1.78)
  air(tires, 0.52, 926, 2.54)
  air(tires, 0.32, 1219, 1.71)
  air(tires, 0.25, 1970, 1.53)
  air(tires, 0.12, 4130, 1.51)
  shape(tires, t => 1 + 0.19 * roll(t) + 0.09 * tread(t))
  // A manhole cover under each axle.
  const axle = truck ? [2.916, 3.346, 3.446] : [2.41, 2.613]
  for (const time of axle) {
    const load = truck ? 1.87 : 0.99
    strike(tires, time, load, [[87, 0.91, 0.036], [154, -0.69, 0.062], [362, 0.47, 0.042], [688, 0.41, 0.035], [992, -0.24, 0.018]], 1, 1, 0.014)
    if (truck) {
      strike(tires, time + 0.038, 0.93, [[202, 0.7, 0.084], [338, -0.49, 0.056], [651, 0.55, 0.039], [1314, 0.47, 0.026]], vary(0.1), 1, 0.033)
    }
  }
  const radius = truck ? 10 : 9
  const velocity = truck ? 10.9 : 14.8
  const road = buffer(len)
  write(road, (t, i) => {
    const d = Math.hypot(radius, (t - center) * velocity)
    const direct = radius / d
    return motor[i] * (0.35 + 0.65 * direct) + tires[i] * direct ** 1.28 * (truck ? 0.72 : 1.14)
  })
  bounce(road, [[0.0038, 0.28], [0.0169, -0.19], [0.0485, 0.21]], 1790)
  write(dst, (t, i) => {
    const path = Math.hypot(radius, (t - center) * velocity)
    const frame = i - (path - radius) * rate / 343
    if (frame < 0) return 0
    const k = frame | 0
    return road[k] + (frame - k) * (road[k + 1] - road[k])
  })
  high(dst, truck ? 35 : 47)
  low(dst, truck ? 4170 : 5140)
  edge(dst, len * 0.193, len * 0.241)
}

// Individual motors crossing the very distant diffuse traffic. Varying
// the lane and gear envelopes makes them drift in and out of the wash.
function farLane(dst, start, len, weight, heavy) {
  const vehicle = buffer(len)
  const idle = heavy ? range(920, 1330) : range(1290, 1850)
  const speed = range(0.47, 0.95)
  const apex = range(0.34, 0.63)
  const rev = drift(1.12)
  engine(vehicle, heavy ? 6 : 4,
    t => idle * (1 + speed * swell(t, 0, len * 0.96, apex * len, 0.55 * len) + 0.074 * rev(t)),
    t => 0.61 + 0.18 * rev(t))
  air(vehicle, 0.44, range(182, 406), 2.71)
  air(vehicle, 0.51, range(594, 1030), 2.13)
  air(vehicle, 0.19, 1555, 1.51)
  low(vehicle, heavy ? 971 : 1320)
  shape(vehicle, t => weight * swell(t, 0, len, apex * len, (1 - apex) * len))
  mix(dst, vehicle, 1, start)
}

// Distant indistinct conversations. Several speakers, each in a different
// register. Only vowel formants make it over the roofline.
function voices(dst, start, len, level) {
  const out = buffer(len)
  for (let speaker = 0; speaker < 6; ++speaker) {
    const base = range(109, 251)
    for (let onset = random() * 0.37; onset < len; onset += range(0.53, 1.84)) {
      const span = range(0.24, 0.97)
      const f1 = range(362, 794), f2 = range(972, 2080)
      const slope = range(-0.29, 0.21), tilt = range(0.05, 0.22), rateHz = range(3.3, 7.1)
      const pitch = base * vary(0.085)
      const fragment = buffer(span)
      const noise = drift(118)
      let phase = random()
      const table = []
      for (let h = 1; h <= 10; ++h) {
        const a = ((h * pitch - f1) / 310) ** 2, b = ((h * pitch - f2) / 327) ** 2
        table.push((Math.exp(-a) + 0.42 * Math.exp(-b) + 0.31 / h) * vary(0.39))
      }
      write(fragment, t => {
        const u = t / span
        phase += pitch * (1 + slope * u + tilt * sin(u * 0.57) + 0.029 * noise(t)) / rate
        let voice = 0
        for (let j = 0; j < table.length; ++j) voice += table[j] * sin(phase * (j + 1))
        return voice * swell(u, 0, 1, 0.26, 0.42) * (0.56 + 0.37 * sin(rateHz * t + 0.13 * sin(u)))
      })
      mix(out, fragment, vary(0.31), onset)
    }
  }
  low(out, 1380)
  high(out, 235)
  edge(out, 0.33, 0.52)
  mix(dst, out, level, start)
}

export function city(dst, east = false) {
  const len = seconds(dst)
  const swellA = drift(0.29), swellB = drift(0.71), wash = drift(1.4), breath = drift(5.8)
  const deep = buffer(len), tires = buffer(len)
  // Building reflections, rotating machinery and distant traffic.
  air(deep, 0.32, east ? 58 : 49, 1.9)
  air(deep, 0.56, east ? 83 : 95, 2.48)
  air(deep, 0.52, east ? 161 : 133, 1.68)
  air(deep, 0.38, east ? 227 : 261, 1.47)
  air(deep, 0.21, east ? 331 : 401, 2.2)
  low(deep, 573)
  shape(deep, t => 0.94 + 0.11 * swellA(t) + 0.093 * swellB(t) + 0.051 * wash(t))
  mix(dst, deep)
  air(tires, 0.29, east ? 468 : 392, 1.56)
  air(tires, 0.21, east ? 731 : 683, 2.54)
  air(tires, 0.19, east ? 1087 : 921, 1.76)
  air(tires, 0.13, east ? 1670 : 1542, 2.41)
  air(tires, 0.063, east ? 2677 : 2375, 1.67)
  air(tires, 0.043, east ? 4532 : 3856, 1.32)
  low(tires, 4270)
  shape(tires, t => 0.88 - 0.22 * swellA(t) + 0.13 * wash(t) + 0.078 * breath(t))
  mix(dst, tires)
  for (let t = -1.5; t < len; t += range(0.95, 2.13)) farLane(dst, t, range(3.16, 6.95), range(0.14, 0.38), random() < 0.45)
  voices(dst, east ? 1.12 : 7.47, 6.73, east ? 0.077 : 0.053)
  voices(dst, east ? 11.17 : 1.51, 4.64, east ? 0.051 : 0.086)
  // Sporadic muted clangs from below the parapet.
  for (let t = 0.31; t < len; t += range(0.31, 2.53)) {
    const pitch = range(0.56, 1.37)
    const metal = [[213, 0.96, 0.08], [441, -0.48, 0.12], [628, 0.49, 0.086], [1093, 0.37, 0.136], [1660, -0.28, 0.053]]
    const hit = range(0.13, 0.42)
    strike(dst, t, hit, metal, pitch, 0.91, 0.023)
    strike(dst, t + range(0.09, 0.23), hit * 0.62, metal, pitch, 0.72, 0.027)
  }
  high(dst, 37)
  low(dst, 5140)
}

export function wind(dst) {
  const front = drift(0.28), gust = drift(0.96), flicker = drift(3.7), edgeTone = drift(2.18)
  const soft = t => 0.86 + 0.41 * front(t) + 0.31 * gust(t) + 0.19 * flicker(t)
  const buffet = buffer(seconds(dst))
  air(buffet, 0.56, 56, 1.42)
  air(buffet, 0.61, 116, 1.61)
  air(buffet, 0.44, 243, 1.27)
  low(buffet, 447)
  shape(buffet, t => Math.max(0, soft(t)) ** 1.36)
  mix(dst, buffet)
  // The fine hiss is much less correlated with pressure on the microphone.
  air(dst, 0.29, 417, 1.41, t => 0.82 + 0.42 * edgeTone(t))
  air(dst, 0.19, 779, 1.52, t => 0.9 + 0.31 * front(t) - 0.32 * gust(t))
  air(dst, 0.11, 1520, 1.19, soft)
  air(dst, 0.07, 3011, 1.11, t => 1.1 + 0.21 * front(t) + 0.44 * edgeTone(t))
  air(dst, 0.038, 5382, 1.61, soft)
  air(dst, 0.17, 323, 14.2, t => Math.max(0, soft(t) - 0.82))
  air(dst, 0.085, 629, 23, t => Math.max(0, soft(t) + edgeTone(t) * 0.3 - 0.81))
  low(dst, 5890)
  high(dst, 41)
}

export function hvac(dst) {
  const load = drift(0.83), bearing = drift(41)
  // Four fan blades passing the grille at a little under twice mains.
  const turn = t => 227 * t / 7.75 + 0.047 * load(t)
  const motor = buffer(seconds(dst))
  write(motor, t => {
    const rotor = turn(t), blade = rotor * 4 + 0.014 * bearing(t)
    return 0.22 * sin(60 * t) + 0.33 * sin(120 * t) + 0.059 * sin(240 * t)
      + (0.41 * sin(blade) + 0.24 * sin(2 * blade + 0.16) + 0.097 * sin(3 * blade) + 0.044 * sin(6 * blade))
        * (0.86 + 0.12 * sin(rotor) + 0.083 * load(t))
  })
  air(motor, 0.29, 83, 2.4)
  air(motor, 0.4, 138, 2.74)
  air(motor, 0.32, 248, 2.11)
  const vent = t => 0.93 + 0.14 * sin(turn(t)) + 0.11 * sin(turn(t) * 4) + 0.16 * bearing(t)
  air(dst, 0.31, 368, 2.43, vent)
  air(dst, 0.28, 596, 2.83, vent)
  air(dst, 0.19, 886, 1.69, vent)
  air(dst, 0.111, 1580, 1.3, vent)
  air(dst, 0.064, 3140, 1.46, vent)
  mix(dst, motor)
  for (let t = 0; t < seconds(dst); t += range(0.132, 0.142)) {
    strike(dst, t, range(0.03, 0.22), [[489, 0.83, 0.013], [773, -0.51, 0.021], [1328, 0.58, 0.009]], 1, 1, 0.006)
  }
  low(dst, 3820)
  high(dst, 45)
}
