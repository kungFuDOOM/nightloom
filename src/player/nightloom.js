// Rafi Vasquez, Nightloom: a charcoal and deep-indigo suit cut onto the
// figure after the tailor. Amber thread runs the limbs and the torso,
// a full mask carries two amber lenses, an indigo hood sits over the
// mask, and an amber silk scarf trails from the nape. Everything here is
// in millimetres in bind space, like the rest of the cutting table, and is
// placed from the figure's own joints and cut surface, so it follows any body.
// The scarf is a short ribbon on the neck and the upper spine; the shader
// trails it (layers.js, SILK). No extra bones, and a couple of hundred
// triangles, so a phone can carry it.
import { V, PI, TAU, sin, cos, max, min, smooth, mix, sat, CLOTH, JACKET, ribbon } from './atelier.js'

export const GLOW = 13
export const SILK = 14
export const AMBER = 0xffa632
const HOOD_DYE = 0x232040, HOOD_SHADE = 0x14122a
const MASK = 0x14131c, MASK_INDIGO = 0x2a2748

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
  table.cord(line.points, width, (p, v, j) => line.weights[j], AMBER, GLOW, {n: 4})
}

export function threads(table) {
  const cut = table.cut()
  const lateral = side => (a, b) => V(side, .25, 0)
  for (const side of [1, -1]) {
    const k = side > 0 ? '_l' : '_r'
    thread(table, surfaceLine(table, ['shoulder' + k, 'upperarm' + k, 'lowerarm' + k, 'hand' + k], lateral(side), cut), 1.5)
    thread(table, surfaceLine(table, ['upperleg' + k, 'lowerleg' + k, 'foot' + k], (a, b) => V(side, 0, .15), cut, {reach: .9}), 1.5)
  }
  // The spine, and a matching line down the chest, so the torso reads as
  // stitched, not as a plain jacket.
  thread(table, surfaceLine(table, ['neck', 'spine_03', 'spine_02', 'spine_01', 'hip'], () => V(0, 0, -1), cut, {reach: .95, down: true}), 1.8)
  thread(table, surfaceLine(table, ['neck', 'spine_03', 'spine_02', 'spine_01'], () => V(0, .15, 1), cut, {reach: .88, down: true}), 1.5)
  thread(table, surfaceLine(table, ['shoulder_l', 'spine_03', 'shoulder_r'], () => V(0, .35, 1), cut, {reach: .8}), 1.4)
}

// Two amber lenses over the painted eyes, raked back a little at the sides.
export function lenses(table) {
  for (const side of [1, -1]) {
    const eye = table.joint(side > 0 ? 'eye_l' : 'eye_r')
    const centre = V(side * (Math.abs(eye.x) + 1.5), eye.y + 1, 126)
    table.ellipsoid(centre, V(18.5, 11, 4.2), 'head', AMBER, GLOW, {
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
  const centre = V(0, eyes.y + 26, eyes.z - 98)
  const radii = V(100, 140, 118)
  // Wide enough that the mask and the lenses show through the opening.
  const open = .5 * PI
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

// A full mask over the painted face: charcoal, an indigo brow, amber
// piping, and two sockets the lenses sit in. Skinned to the head.
export function mask(table) {
  const eyeL = table.joint('eye_l'), eyeR = table.joint('eye_r')
  const eyes = eyeL.clone().add(eyeR).multiplyScalar(.5)
  table.panel(24, 18, (u, v) => {
    const a = (u - .5) * 1.5
    const brow = smooth(.55, 1, v)
    const chin = smooth(.28, 0, v)
    const p = V(
      sin(a) * mix(46, 68, smooth(0, .55, v) * smooth(1, .7, v)),
      mix(eyes.y - 88, eyes.y + 54, v) + chin * 4,
      98 + cos(a) * 22 + brow * 12 - chin * 6
    )
    for (const side of [1, -1]) {
      const ex = (p.x - side * 29) / 15
      const ey = (p.y - (eyes.y + 2)) / 11
      const e = ex * ex + ey * ey
      if (e < 1) p.z -= (1 - e) * 6
    }
    const edge = min(u, 1 - u, min(v, 1 - v) * 1.4)
    const tint = edge < .035 ? AMBER : (v > .7 || edge < .08) ? MASK_INDIGO : MASK
    return table.put(p, 'head', tint, edge < .035 ? GLOW : JACKET, [u, v])
  })
}

// One amber silk tail from the nape. The root rides the neck, the length
// the upper spine; layers.js trails the free end in the wind.
export function scarf(table) {
  const neck = table.joint('neck')
  const rootY = neck.y + 8, rootZ = neck.z - 55
  table.panel(6, 18, (u, v) => {
    const along = v, side = u - .5
    const width = mix(76, 34, along)
    const p = V(
      side * width + sin(along * 2.4) * 22 * along,
      rootY - along * 36 - along * along * 150 - Math.abs(side) * 12 * along,
      rootZ - 24 - along * 440
    )
    const deep = along > .84
    return table.put(p, ribbon('neck', 'spine_03', smooth(.08, .72, along)),
      deep ? 0xb47832 : 0xe6a24a, SILK, [u, v], [along, u])
  })
}
