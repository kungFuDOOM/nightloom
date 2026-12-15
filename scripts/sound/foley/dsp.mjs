// Small offline mono instrument kit. All envelopes and offsets are in seconds.
export const rate = 48000
export const tau = Math.PI * 2
export const frames = s => Math.round(s * rate)
export const buffer = s => new Float32Array(frames(s))
export const seconds = b => b.length / rate
export const sin = cycles => Math.sin(cycles * tau)
export const clip = t => Math.max(0, Math.min(1, t))
export function ramp(t) {
  const x = clip(t)
  return x * x * (3 - 2 * x)
}
export const swell = (t, start, end, rise, fall) => ramp((t - start) / rise) * ramp((end - t) / fall)

// Re-seed by clip so changing one patch doesn't change any other takes.
let state
export function seed(name) {
  state = 2166136261
  for (const c of name) state = Math.imul(state ^ c.charCodeAt(0), 16777619)
}
export function random() {
  state ^= state << 13
  state ^= state >>> 17
  state ^= state << 5
  return (state >>> 0) / 4294967296
}
export const range = (low, high) => low + random() * (high - low)
export const vary = amount => range(1 - amount, 1 + amount)

// Smooth aperiodic control signal. Table length exceeds the longest take.
export function drift(hz) {
  const knots = Float32Array.from({ length: Math.ceil(24 * hz) + 2 }, () => range(-1, 1))
  return t => {
    const x = t * hz, k = x | 0
    return knots[k] + ramp(x - k) * (knots[k + 1] - knots[k])
  }
}

export function write(dst, sample) {
  for (let i = 0; i < dst.length; ++i) dst[i] += sample(i / rate, i)
}
export function mix(dst, src, gain = 1, start = 0) {
  const offset = frames(start)
  const n = Math.min(src.length, dst.length - offset)
  for (let i = Math.max(0, -offset); i < n; ++i) dst[i + offset] += src[i] * gain
}
export function shape(dst, envelope) {
  for (let i = 0; i < dst.length; ++i) dst[i] *= envelope(i / rate, i)
}
export function edge(dst, attack = 0.004, release = 0.05) {
  const end = seconds(dst)
  for (let i = 0; i < frames(attack); ++i) dst[i] *= ramp(i / rate / attack)
  for (let i = dst.length - frames(release); i < dst.length; ++i) dst[i] *= ramp((end - i / rate) / release)
}

// Resonant noise bank. The variance of the constant-peak bandpass is
// alpha/(1+alpha) for unit white noise, so levels specify RMS at any Q.
export function air(dst, level, hz, q, envelope = null) {
  const w = tau * hz / rate, alpha = Math.sin(w) / (2 * q)
  const b = alpha / (1 + alpha)
  const a1 = 2 * Math.cos(w) / (1 + alpha), a2 = 2 * b - 1
  const gain = Math.sqrt(3 * b) * level
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0
  for (let i = 0; i < dst.length; ++i) {
    const x = (2 * random() - 1) * gain
    const y = x - x2 + a1 * y1 + a2 * y2
    x2 = x1
    x1 = x
    y2 = y1
    y1 = y
    dst[i] += envelope ? y * envelope(i / rate, i) : y
  }
}

// Two-pole filters. Use both slopes for narrow transmission through walls.
function cut(dst, hz, high, q) {
  const w = tau * hz / rate, c = Math.cos(w)
  const a0 = 1 + Math.sin(w) / (2 * q)
  const a1 = 2 * c / a0, a2 = 1 - 2 / a0
  const sign = high ? -1 : 1
  const b = (1 - c * sign) / (2 * a0)
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0
  for (let i = 0; i < dst.length; ++i) {
    const x = dst[i] * b
    const y = x + 2 * sign * x1 + x2 + a1 * y1 + a2 * y2
    x2 = x1
    x1 = x
    y2 = y1
    y1 = y
    dst[i] = y
  }
}
export const low = (dst, hz, q = Math.SQRT1_2) => cut(dst, hz, false, q)
export const high = (dst, hz, q = Math.SQRT1_2) => cut(dst, hz, true, q)

// A brief contact excites modes of the struck surface. Decay times
// are time constants, not hard gates. Damp the tail below -60 dB.
export function strike(dst, start, gain, modes, pitch = 1, damping = 1, scatter = 0) {
  for (const [hz, level, decay] of modes) {
    const offset = frames(start + random() * scatter)
    const delay = decay * damping
    const length = Math.min(frames(7 * delay), dst.length - offset)
    const w = hz * pitch * tau / rate, pole = Math.exp(-1 / (delay * rate))
    const a = 2 * pole * Math.cos(w), b = -(pole * pole)
    let last = 0, now = gain * level * Math.sin(w)
    for (let i = 0; i < length; ++i) {
      dst[i + offset] += now
      const next = a * now + b * last
      last = now
      now = next
    }
  }
}

// Local acoustic shading, before the shared world-space reverberation.
// Alternating polarity here breaks up the strong combs of a single slap.
export function bounce(dst, taps, cutoff) {
  const returns = new Float32Array(dst.length)
  for (const [time, gain] of taps) mix(returns, dst, gain, time)
  low(returns, cutoff)
  mix(dst, returns)
}

// Print through the splice. Equal power over the overlap, no silent lead-in.
export function join(src, length) {
  const extra = src.length - length
  const dst = src.slice(extra)
  for (let i = 0; i < extra; ++i) {
    const x = 0.25 * ramp(i / extra)
    dst[length - extra + i] = src[length + i] * sin(0.25 + x) + src[i] * sin(x)
  }
  return dst
}

export function master(src) {
  // Measure active RMS over short blocks so a long decay doesn't drive up
  // the attack. Leave peak headroom for the excursion of a lossy codec.
  let loudest = 0
  const blocks = []
  for (let i = 0; i < src.length; i += 960) {
    let sum = 0
    const end = Math.min(src.length, i + 960)
    for (let k = i; k < end; ++k) sum += src[k] ** 2
    blocks.push(sum)
    loudest = Math.max(loudest, sum)
  }
  let power = 0, count = 0
  for (const p of blocks) if (p > loudest * 0.0063) {
    power += p
    ++count
  }
  const gain = 0.1122 / Math.sqrt(power / (count * 960))
  if (!Number.isFinite(gain)) throw new Error('Invalid signal')
  for (let i = 0; i < src.length; ++i) {
    const v = src[i] * gain
    src[i] = Math.abs(v) > 0.61 ? Math.sign(v) * (0.61 + 0.24 * Math.tanh((Math.abs(v) - 0.61) / 0.24)) : v
  }
  return src
}
