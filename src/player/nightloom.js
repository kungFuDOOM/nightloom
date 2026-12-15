// NIGHTLOOM's gear, cut onto the figure after the tailor: glowing amber
// thread lines down the arms, the spine and the legs, two amber eye lenses
// and a close indigo hood over the skull in place of hair. Everything here is
// in millimetres in bind space, like the rest of the cutting table, and is
// placed from the figure's own joints and cut surface, so it follows any body.
import { V, PI, TAU, sin, cos, max, min, smooth, sat, CLOTH, ribbon } from './atelier.js'

export const GLOW = 13
export const AMBER = 0xffa632
const HOOD_DYE = 0x232040, HOOD_SHADE = 0x17152b

// Push a line, sampled along a joint chain, out to just above whatever has
// been cut there so far (sleeve, jacket, trousers), in the direction `out`.
function surfaceLine(table, chain, out, cut, {steps = 22, lift = 2.6, reach = .92, down = false} = {}) {
  const points = [], weights = []
  const joints = chain.map(table.joint)
  for (let s = 0; s < joints.length - 1; s++) {
    const a = joints[s], b = joints[s + 1]
    const axis = b.clone().sub(a), length = axis.length()
    axis.normalize()
    const o = out(a, b).clone()
    o.addScaledVector(axis, -o.dot(axis)).normalize()
    const near = cut.filter(p => {
      const d = p.clone().sub(a), along = d.dot(axis)
      return along > -40 && along < length + 40 && d.addScaledVector(axis, -along).length() < 220
    })
    for (let i = s ? 1 : 0; i <= steps; i++) {
      const t = i / steps, c = a.clone().addScaledVector(axis, t * length)
      let r = 0
      for (const p of near) {
        const d = p.clone().sub(c), along = d.dot(axis)
        if (Math.abs(along) > 14) continue
        d.addScaledVector(axis, -along)
        const radius = d.length()
        if (radius > 1 && d.dot(o) / radius > reach) r = max(r, radius)
      }
      if (!r) continue
      points.push(c.addScaledVector(o, r + lift))
      // The bone that carries this stretch, easing into the next at the joint.
      weights.push(down ? ribbon(chain[s + 1], chain[s], smooth(.22, 0, t))
        : ribbon(chain[s], chain[s + 1], smooth(.78, 1, t)))
    }
  }
  return {points, weights}
}

function thread(table, line, width = 2.3) {
  if (line.points.length < 2) return
  table.cord(line.points, width, (p, v, j) => line.weights[j], AMBER, GLOW, {n: 5})
}

export function threads(table) {
  const cut = table.cut()
  const lateral = side => (a, b) => V(side, .25, 0)
  for (const side of [1, -1]) {
    const k = side > 0 ? '_l' : '_r'
    thread(table, surfaceLine(table, ['shoulder' + k, 'upperarm' + k, 'lowerarm' + k, 'hand' + k], lateral(side), cut))
    thread(table, surfaceLine(table, ['upperleg' + k, 'lowerleg' + k, 'foot' + k], (a, b) => V(side, 0, .15), cut, {reach: .9}))
  }
  // The spine: from the base of the neck down the back to the belt.
  thread(table, surfaceLine(table, ['neck', 'spine_03', 'spine_02', 'spine_01', 'hip'], () => V(0, 0, -1), cut, {reach: .95, down: true}), 2.8)
}

// Two amber lenses over the painted eyes, raked back a little at the sides.
export function lenses(table) {
  for (const side of [1, -1]) {
    const eye = table.joint(side > 0 ? 'eye_l' : 'eye_r')
    const centre = V(side * (Math.abs(eye.x) + 1.5), eye.y + 1, 113)
    table.ellipsoid(centre, V(17.5, 10.5, 3.2), 'head', AMBER, GLOW, {
      n: 16, m: 8,
      shape: p => {
        // Teardrop: the outer corner sweeps up and back.
        const outer = sat(side * p.x / 17.5)
        p.y += 4.5 * outer * outer
        p.z -= 7 * outer * outer
      }
    })
  }
}

// A close hood over the skull and the back of the neck, open round the face.
export function hood(table) {
  const head = table.joint('head'), eyes = table.joint('eye_l').add(table.joint('eye_r')).multiplyScalar(.5)
  const centre = V(0, eyes.y + 22, eyes.z - 92)
  const radii = V(90, 128, 106)
  const open = .37 * PI
  table.panel(26, 14, (u, v) => {
    const a = open + u * (TAU - 2 * open), b = PI * (-.36 + .86 * v)
    const p = V(sin(a) * cos(b), sin(b), cos(a) * cos(b)).multiply(radii)
    // A peak over the brow, and a looser drape at the nape.
    p.z += 16 * smooth(.25, .5, b / PI) * smooth(-.4, .6, cos(a))
    p.z -= 10 * smooth(-.1, -.36, b / PI)
    p.add(centre)
    const low = smooth(head.y + 10, head.y - 45, p.y)
    const edge = min(u, 1 - u)
    const tint = edge < .03 ? AMBER : low > .6 ? HOOD_SHADE : HOOD_DYE
    return table.put(p, low > 0 ? ribbon('head', 'neck', low) : 'head', tint, edge < .03 ? GLOW : CLOTH, [u, v])
  })
}
