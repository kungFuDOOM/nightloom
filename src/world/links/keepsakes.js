import { Batch } from '../batch.js'
import { rect } from './finish.js'

const brass = { kind: 'zinc', color: 0xd09057 }
const clasp = { kind: 'zinc', color: 0xa99593 }
const black = { kind: 'iron', color: 0x29283c }

export function marks(b, art) {
  // Cast plates and a pair of little paste-ups, one at each approach.
  for (let i = 0; i < 2; ++i) {
    b.push(0, 0, 0, Math.PI * i)
    art.push(0, 0, 0, Math.PI * i)
    const z = 3.56
    b.box(1.68, .554, z, .032, .217, .51, black)
    b.box(1.663, .554, z, .009, .205, .491, brass)
    art.quad([1.655, .453, z - .238], [1.655, .453, z + .238],
      [1.655, .657, z + .238], [1.655, .657, z - .238],
      { kind: 'iron', color: 0xfff6e9 }, rect(780, 758, 238, 102))
    for (const s of [-1, 1]) {
      b.rod([1.658, .554, z + s * .222], [1.648, .554, z + s * .222], .012, brass, 6, .01)
    }
    const dx = i ? .042 : .046, dy = i ? .052 : .049, a = i ? .18 : -.146
    const corner = (u, v) => [1.726 + dx * u - a * dy * v, .539 + dy * v + a * dx * u, 5.422]
    art.quad(corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1),
      { kind: 'paper', color: 0xffffff }, i ? rect(927, 883, 90, 115) : rect(783, 877, 118, 126))
    b.pop()
    art.pop()
  }
}

function lock(b, z, yaw, color) {
  b.push(1.768, .469, z, yaw)
  let p = [0, -.037, -.024]
  for (let j = 0; j <= 8; ++j) {
    const t = j * Math.PI / 8, q = [0, -.004 + .024 * Math.sin(t), -.024 * Math.cos(t)]
    b.rod(p, q, .0055, clasp, 6, .0055, false)
    p = q
  }
  b.rod(p, [0, -.037, .024], .0055, clasp, 6)
  b.box(0, -.063, 0, .042, .066, .075, { kind: 'iron', color })
  b.box(0, -.091, 0, .043, .01, .074, brass)
  b.box(0, -.035, 0, .043, .009, .076, black)
  b.rod([-.02, -.063, 0], [-.024, -.063, 0], .016, brass, 8)
  b.rod([-.024, -.063, 0], [-.026, -.063, 0], .005, black, 6)
  b.pop()
}

// Two differently cut tails share the same knot. UV.x is distance from the knot.
// The phase travels down the fabric, keeping the knot fixed even when seeking.
export function keepsakes(ctx, b) {
  lock(b, -.22, .17, 0xcd7644)
  lock(b, -.309, -.22, 0xb53750)
  const cloth = new Batch()
  const origin = [.268, .469, -3.837]
  cloth.push(...origin)
  const silk = { kind: 'cloth', color: 0xeb4056 }
  b.sphere(1.768, .469, -.337, .028, .028, .026, silk, 8, 5)
  b.rod([1.768, .469, -.359], [1.768, .469, -.349], .024, { kind: 'cloth', color: 0xfb8b71 }, 7)
  for (const side of [-1, 1]) {
    const length = side > 0 ? .39 : .26
    const edge = (t, sign) => {
      const angle = side * 1.1 + 2.6 * t
      const w = sign * (.007 + .011 * Math.min(1, 5 * t))
      const along = length * t + (t === 1 ? sign * .012 : 0)
      return [along, -along * (.67 - side * .26) + w * Math.sin(angle),
        along * (.31 + side * .24) + w * Math.cos(angle)]
    }
    for (let j = 0; j < 14; ++j) {
      const a = j / 14, c = (j + 1) / 14
      cloth.quad(edge(a, -1), edge(c, -1), edge(c, 1), edge(a, 1),
        j === 11 ? { kind: 'cloth', color: 0xf8aa88 } : silk, [[a, 0], [c, 0], [c, 1], [a, 1]])
    }
  }
  cloth.pop()
  cloth.build(ctx, {
    name: 'Wish ribbon', shadow: false, dynamic: true,
    bend: `
      float knot = uv.x;
      float phase = time * 5.15 - knot * 4.4 + wp.z * 2.9;
      float flutter = knot * (.27 + .73 * wind);
      wp.y += flutter * (.069 * sin(phase) + .024 * cos(2.6 * phase + .35));
      wp.z += flutter * .051 * sin(phase * .77);
      wp.x += flutter * .024 * cos(phase);
      norm = normalize(norm + vec3(flutter * (.34 * norm.y * cos(phase)
        + .31 * norm.z * cos(phase * .77)), 0., 0.));
    `
  })
}
