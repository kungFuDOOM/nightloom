import { Matrix4 } from 'three'
import { Batch, rng } from './batch.js'
import { flight } from './links/stairs.js'
import { finish, plankUV, rect } from './links/finish.js'
import { marks, keepsakes } from './links/keepsakes.js'

const iron = color => ({ color, kind: 'iron' })
const trim = color => ({ color, kind: 'zinc' })
const flange = iron(0x31394a), girder = iron(0x426075), ink = iron(0x282b3a)
const steel = iron(0x465770), rail = iron(0x735461), bronze = trim(0xa9725c)
const pitch = 1.78, end = 3 * pitch

// A pair of latticed riveted girders carry the old timber runway and two drain grates.
// Coordinates are relative to the span center. Local +X points outboard on either side.
function undercarriage(b, rand) {
  for (let i = -6; i <= 6; ++i) {
    const z = i * pitch / 2
    b.box(0, -.105, z, 3.22, .077, .166, ink)
    b.box(0, -.235, z, 3.42, .165, .043, girder)
    b.box(0, -.155, z, 3.42, .025, .132, steel)
    b.box(0, -.327, z, 3.42, .022, .132, flange)
  }
  for (const x of [-1.2, -.6, 0, .6, 1.2]) {
    b.box(x, -.105, 0, .045, .071, 10.72, steel)
    b.box(x, -.073, 0, .094, .017, 10.72, flange)
  }
  for (const side of [-1, 1]) {
    b.push(new Matrix4().makeScale(side, 1, 1))
    b.box(1.699, -.214, 0, .082, .5, 11, girder)
    b.box(1.686, -.45, 0, .223, .036, 11, steel)
    b.box(1.686, -.475, 0, .214, .014, 11, ink)
    b.box(1.699, -.04, 0, .196, .048, 11, flange)
    for (let i = -3; i <= 3; ++i) {
      const z = i * pitch
      b.box(1.755, -.247, z, .059, .371, .028, steel)
      b.box(1.779, -.247, z, .016, .371, .102, flange)
      b.box(1.627, -.247, z, .077, .371, .037, ink)
      b.box(1.718, -.25, z, .09, .46, .124, steel)
      for (const y of [-.116, -.193, -.309, -.388]) rivet(b, 1.786, y, z, 1)
      // Seat for the crossed wind braces, with a pair of rivets through the heel.
      b.box(1.571, -.389, z, .235, .044, .201, flange)
      for (const dz of [-.052, .052]) {
        b.rod([1.531, -.405, z + dz], [1.531, -.431, z + dz], .026, steel, 6, .018)
      }
      if (i === 3) continue
      const y = -.368 + side * .015
      b.beam([-1.64, y, z], [1.64, y, z + pitch], .067, .029, flange)
      if (side === 1) {
        b.box(0, -.374, z + pitch / 2, .266, .082, .162, ink)
        for (const x of [-.085, .085]) {
          b.rod([x, -.41, z + pitch / 2], [x, -.435, z + pitch / 2], .023, girder, 6, .017)
        }
      }
      // Water stained webs below the drip lip, warm oxidation above the lower flange.
      const x = 1.743
      b.quad([x, -.065, z], [x, -.065, z + pitch], [x, -.106, z + pitch],
        [x, -.127, z], steel)
      b.box(1.744, -.424, z + pitch * .5, .015, .02, pitch - .036, iron(0x765358))
      for (let j = 0; j < 27; ++j) {
        const u = z + (.045 + rand() * .91) * pitch
        const v = j % 2 ? -.067 : -.419
        const height = (.02 + rand() ** 3 * .19) * (j % 2 ? -1 : 1)
        const f = 1.747 + .001 * (j % 3)
        b.tri([f, v, u], [f, v, u + .006 + rand() ** 2 * .052],
          [f, v + height, u + .006], j % 2 ? steel : iron(0x5b5162))
      }
    }
    for (const s of [-1, 1]) {
      b.box(1.609, -.925, 5.413 * s, .292, 1.18, .166, ink)
      b.box(1.609, -.523, 5.242 * s, .302, .09, .513, steel)
      b.box(1.609, -.497, 4.144 * s, .239, .067, .442, flange)
      b.box(1.609, -1.364, 5.332 * s, .279, .288, .065, flange)
      b.beam([1.609, -1.41, 5.349 * s], [1.609, -.498, 4.037 * s], .107, .124, girder)
      for (const dx of [-.078, .078]) {
        b.beam([1.609 + dx, -1.41, 5.349 * s], [1.609 + dx, -.498, 4.037 * s], .054, .146, steel)
        for (const h of [-.75, -1.245, -1.435]) {
          b.rod([1.609 + dx, h, 5.354 * s], [1.609 + dx, h, 5.274 * s], .028, steel, 6, .023)
        }
      }
    }
    b.pop()
  }
}

function floor(b, art, rand) {
  const boards = [0xfff7f3, 0xe8dfeb, 0xe2e3f9, 0xf8e2e1, 0xded0e6, 0xe9e5e5]
  for (let i = 0; i < 12; ++i) {
    const x = (i - 5.5) * .2
    const joints = [-6, ...[[-2, 2], [-3, 1], [-1, 3], [-3, 0, 4]][i % 4], 6]
    for (let k = 1; k < joints.length; ++k) {
      const z0 = joints[k - 1] * pitch / 2 + .004, z1 = joints[k] * pitch / 2 - .004
      const wood = { color: boards[Math.floor(rand() * boards.length)], kind: 'wood' }
      const y = -.001 - rand() * .002
      b.box(x, -.036 + y, (z0 + z1) * .5, .193, .062, z1 - z0, { color: 0x523847, kind: 'wood' })
      for (const s of [-1, 1]) {
        const x0 = x + s * .0965, x1 = x + s * .092
        b.quad([x0, y - .005, z1], [x1, y, z1], [x1, y, z0], [x0, y - .005, z0],
          { color: s === 1 ? 0x986f6a : 0x6d505c, kind: 'wood' })
      }
      for (const t of [z0, z1]) {
        b.quad([x - .092, y - .005, t], [x + .092, y - .005, t], [x + .092, y, t], [x - .092, y, t], 0x674454)
        for (const side of [-1, 1]) {
          const u = x + side * .052, v = t + (t === z0 ? .048 : -.048)
          b.rod([u, y - .003, v], [u, y + .003, v], .013, ink, 6, .012)
          b.rod([u, y + .002, v], [u, y + .005, v], .009, rail, 5, .008)
        }
      }
      const panel = (a, c) => art.quad([x - .092, y, c], [x + .092, y, c],
        [x + .092, y, a], [x - .092, y, a], wood, plankUV(i, a, c))
      if (z0 < 0 && z1 > 0) { panel(z0, 0); panel(0, z1) }
      else panel(z0, z1)
    }
  }
  for (const s of [-1, 1]) {
    b.push(new Matrix4().makeScale(s, 1, 1))
    b.box(1.22, -.029, 0, .046, .063, 10.68, girder)
    b.box(1.251, -.03, 0, .018, .054, 10.68, ink)
    b.box(1.61, -.029, 0, .063, .059, 10.68, flange)
    b.box(1.587, -.003, 0, .011, .009, 10.68, bronze)
    for (let j = 0; j < 7; ++j) {
      b.box(1.28 + j * .046, -.032, 0, .016, .062, 10.68, j % 3 ? iron(0x586079) : rail)
    }
    for (let j = -54; j <= 54; ++j) {
      b.box(1.414, -.021, j * pitch / 18, .35, .036, j % 9 ? .011 : .039, j % 9 ? steel : girder)
    }
    b.pop()
    b.box(0, -.031, 5.41 * s, 3.328, .055, .18, girder)
    for (const dir of [-1, 1]) {
      const edge = 1.664 * dir
      art.quad([edge, .001, 5.5 * s], [0, .001, 5.5 * s], [0, .001, 5.32 * s],
        [edge, .001, 5.32 * s], { color: 0xffffff, kind: 'iron' }, rect(788, 709, 227, 28))
    }
    b.box(0, -.006, 5.342 * s, 3.306, .028, .016, trim(0x998184))
    for (const x of [-1.55, -1.23, -.6, 0, .6, 1.23, 1.55]) {
      b.rod([x, 0, 5.419 * s], [x, .009, 5.419 * s], .019, flange, 6, .016)
    }
  }
}

function rivet(b, x, y, z, side, r = .02) {
  b.rod([x, y, z], [x + side * .013, y, z], r, trim(0x986e6d), 6, .64 * r)
}

// The exposed crowns are polished by hands. Distinct strokes along two facets
// keep the scuffs legible from both sides without interrupting the silhouette.
function wornRail(b, x, rand, side) {
  for (let i = -3; i < 3; ++i) {
    const z = i * pitch
    const a = z + .096 + rand() * .35
    const c = z + pitch - .112 - rand() * .21
    const u = x + side * .007
    b.quad([u, 1.0005, a], [u + side * .009, .9975, a + .14],
      [u + side * .008, .9985, c], [u - side * .002, 1.001, c - .18], trim(0xb57c72))
    for (let j = 0; j < 14; ++j) {
      const v = z + .081 + rand() * (pitch - .34)
      const w = .013 + rand() ** 3 * .2
      const f = x - .043
      const y = .946 + rand() * .027
      b.tri([f, y, v], [f, y + rand() * .01, v + .011], [f, y + .004, v + w],
        j % 3 ? iron(0x925e56) : iron(0x413546))
    }
    if (i % 2 === side || rand() > .5) {
      const t = .5 * (a + c)
      b.tri([x - .004, 1.002, t - .162], [x + .007, 1.001, t - .087],
        [x + .002, 1.003, t + .32], trim(0xf0aa83))
    }
  }
}

function handrail(b, rand, side) {
  const x = 1.726
  // Toe guard and layered seam at the deck joint.
  b.box(x, .038, 0, .068, .157, 10.91, girder)
  b.box(x, .117, 0, .109, .023, 10.91, rail)
  b.box(1.673, .019, 0, .075, .028, 10.91, flange)
  b.box(1.665, .034, 0, .013, .011, 10.91, ink)
  b.box(x, .902, 0, .078, .047, 10.74, flange)
  b.box(x, .918, 0, .095, .015, 10.74, bronze)
  b.rod([x, .959, -end], [x, .959, end], .04, rail, 12)
  b.rod([1.768, .469, -end], [1.768, .469, end], .012, girder, 6)
  wornRail(b, x, rand, side)
  for (let i = -3; i <= 3; ++i) {
    const z = i * pitch, isEnd = Math.abs(i) === 3
    if (isEnd) {
      b.box(x, .443, z, .12, .896, .156, flange)
      b.box(x, .847, z, .14, .039, .174, bronze)
      b.box(x, .922, z, .132, .118, .161, steel)
      b.box(x, .978, z, .146, .034, .179, rail)
      b.box(x, 1.002, z, .125, .015, .15, bronze)
      b.box(x, .151, z, .143, .309, .211, steel)
      b.box(x, .302, z, .148, .037, .223, flange)
      b.box(x, .698, z, .124, .062, .16, iron(0xbc7245))
      b.box(x, .643, z, .124, .017, .16, iron(0x886658))
      b.box(x - .058, .472, z, .009, .31, .107, steel)
      for (const h of [.357, .598, .764]) rivet(b, x - .062, h, z, -1, .014)
      const out = Math.sign(i)
      for (const y of [.186, .399, .79]) {
        const front = z + (y < .3 ? .105 : .077) * out
        b.rod([x, y, front], [x, y, front + .019 * out], .026, bronze, 6, .019)
      }
    } else {
      b.box(x, .481, z, .064, .814, .071, steel)
      b.box(x, .168, z, .119, .171, .154, flange)
      b.box(x, .849, z, .112, .101, .139, steel)
      b.box(x, .266, z, .078, .027, .092, iron(0x755765))
      b.box(x, .787, z, .078, .022, .092, iron(0x715567))
      b.rod([x, .959, z - .048], [x, .959, z + .048], .051, girder, 10)
      b.rod([x, .959, z - .038], [x, .959, z - .026], .054, bronze, 10)
      rivet(b, x - .059, .2, z, -1)
      rivet(b, x - .055, .849, z, -1)
      rivet(b, x + .059, .2, z, 1)
    }
    if (i === 3) continue
    for (let k = 0; k < 4; ++k) {
      const peak = k % 2 === 1
      const left = z + k * pitch / 4
      const right = left + pitch / 4
      const a = [x, peak ? .898 : .115, left]
      const c = [x, peak ? .115 : .898, right]
      b.beam(a, c, .04, .04, rand() > .3 ? steel : girder)
      const gleam = peak ? iron(0x987075) : iron(0x695a71)
      b.beam([1.709, a[1] + .008, left - .009], [1.709, c[1] + .008, right - .009], .011, .016, gleam)
      if (!k) continue
      // Gussets at the alternating peaks of the lattice.
      const y = peak ? .896 : .108, dy = peak ? -.108 : .108
      const f = x - .029
      b.quad([f, y, left - .096], [f, y, left + .096], [f, y + dy, left + .046], [f, y + dy, left - .046], girder)
      rivet(b, f, y + .42 * dy, left, -1, .015)
      const g = x + .026
      b.quad([g, y, left - .093], [g, y, left + .093], [g, y + dy, left + .046], [g, y + dy, left - .046], flange)
      rivet(b, g, y + .42 * dy, left, 1, .016)
    }
  }
}

export function links(ctx) {
  const b = new Batch(), art = new Batch(), rand = rng(23265)
  b.push(-1.5, 0, -3.5)
  art.push(-1.5, 0, -3.5)
  undercarriage(b, rng(771))
  floor(b, art, rand)
  marks(b, art)
  keepsakes(ctx, b)
  for (const side of [-1, 1]) {
    b.push(new Matrix4().makeScale(side, 1, 1))
    handrail(b, rand, side)
    b.pop()
  }
  b.pop()
  art.pop()
  b.build(ctx, { name: 'Running bridge' })
  for (const z of [12, -18]) {
    const s = new Batch()
    s.push(16, 0, z)
    art.push(16, 0, z)
    flight(s, art, rand, z < 0)
    s.pop()
    art.pop()
    s.build(ctx, { name: 'Garden stair' })
  }
  art.build(ctx, { name: 'Cypress & checker plate', map: finish(), shadow: false })
}
