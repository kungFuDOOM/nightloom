// Ruby Vale's quartet between verses. Make one performance, heard
// through the piano window downstairs and the little radio monitors.
import { rosePitch } from '../../../src/sound/clips.js'
import { filter, hz, plate, reset } from '../studio.mjs'
import { upright } from '../samples.mjs'
import { air, bounce, buffer, drift, edge, high, low, mix, ramp, rate, seconds,
  seed, sin, strike, swell, write } from './dsp.mjs'

// Subtone tenor. The key closes just ahead of the reed speaking. A
// change of fingering under held breath makes the little two-note turn.
function tenor(dst, note, length, bend, turn) {
  const f = hz(note) / rate
  const bore = filter('bp', 691, 1.4), bell = filter('bp', 1460, 1.18)
  const sway = drift(3.9), rasp = drift(47), grain = drift(2190)
  const attack = length < .42 ? .044 : .083
  const release = length < .42 ? .088 : .158
  let phase = 0
  write(dst, t => {
    const puff = swell(t, .021, length, attack, release)
    const air = grain(t)
    const lip = bend * Math.exp(-23*t) + .038*sway(t) + .009*rasp(t)
    const vibrato = .103*sin(5.13*t + .21*sway(t)) * ramp((t-.12)*2.7)
    const pitch = lip + vibrato + (turn ? 2*ramp((.183-t)/.057) : 0) - .34*ramp((t-length+release)/release)
    phase += f * 2**(pitch/12)
    const p = phase + .004*air
    const push = puff * (.87 + .085*sway(t) + .033*rasp(t) - .15*t/length)
    const buzz = .59*sin(2*p-.13) + .37*sin(3*p-.08) + .24*sin(4*p+.37)
      + .12*sin(5*p) + .063*sin(6*p-.17) + .047*sin(7*p-.17)
    const reed = push * (sin(p) + (.52+.52*push)*buzz)
    return reed + .36*bore(reed) + .24*bell(reed) + .12*air*swell(t, 0, length+.062, .032, release)
  })
  strike(dst, .006, .027, [[351, 1, .014], [1187, -.57, .006]])
  strike(dst, length-.037, .017, [[293, 1, .016], [915, -.55, .009]])
}

// One brush circles back over the skin. Only the broadcast picks it up.
function brush(dst) {
  const bristles = drift(63)
  air(dst, .18, 1566, 1.4, t => swell(t, .023, .83, .17, .51))
  air(dst, .35, 4620, .91, t => swell(t, 0, .77, .29, .39) * (.76+.22*bristles(t)))
  air(dst, .39, 3790, .83, t => swell(t, .568, .87, .014, .27))
  strike(dst, .581, .58, [[181, 1, .069], [292, -.51, .059], [665, .43, .034]])
}

export function roseTake(dst, name) {
  const radio = name.startsWith('fm')
  const take = name.slice(radio ? 2 : 4)
  const note = rosePitch[take]
  seed(take)
  switch (take) {
    case 'Piano': reset(); mix(dst, upright(note, .87, .54)); break
    case 'Grace': tenor(dst, note, .281, -.31); break
    case 'Lean': tenor(dst, note, .568, -.18); break
    case 'Fall': tenor(dst, note, 1.084, -.71); break
    case 'Turn': tenor(dst, note, .788, -.16, true); break
    case 'Brush': brush(dst); break
  }

  // Close reflections off the low ceiling, with some space behind
  // the piano. Pad the return so the plate doesn't wrap to the attack.
  bounce(dst, [[.0072,.21], [.0183,-.18], [.0311,.119], [.047,.138]], 2390)
  const send = buffer(seconds(dst)+2)
  mix(send, dst)
  mix(dst, plate([send,send])[0], radio ? .15 : .34)
  if (radio) {
    high(dst, 168, .94)
    low(dst, 3960)
  } else {
    high(dst, 93)
    low(dst, 763)
    low(dst, 1160)
  }
  edge(dst, .004, .157)
}
