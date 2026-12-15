import { rect } from './finish.js'

const iron = color => ({ color, kind: 'iron' })
const ink = iron(0x292b40), flange = iron(0x393e5a), rail = iron(0x735461)
const steel = iron(0x435b71), bronze = { kind: 'zinc', color: 0x9b7371 }
const drop = 2.55

// Each nosing crosses the continuous walking slope halfway up its riser.
function tread(b, art, x, y, width, first, rand) {
  const edge = x + width / 2
  const pan = rand() < .25 ? iron(0xffe9ef) : iron(0xe9efff)
  const slice = width < .4 ? Math.floor(rand() * 3) * 72 : 0
  art.quad([edge - width, y, 1.405], [edge, y, 1.405], [edge, y, -1.405], [edge - width, y, -1.405],
    pan, rect(792 + slice, 10, width * 240, 672))
  b.box(x, y - .026, 0, width, .044, 2.81, steel)
  b.box(edge - .011, y - .037, 0, .021, .071, 2.805, flange)
  b.box(edge - width + .016, y - .04, 0, .029, .069, 2.805, ink)
  b.box(edge - .041, y - .004, 0, .037, .012, 2.797, first ? iron(0xc9854d) : steel)
  b.box(edge - .019, y - .003, 0, .014, .014, 2.785, bronze)
  b.box(edge - .007, y - .018, 0, .014, .024, 2.79, first ? iron(0xc07e54) : steel)
  // Interrupted bright lips on the folded checker plate.
  for (let i = 0; i < 8; ++i) {
    const z = -1.279 + rand() * 2.36
    b.tri([edge - .023, y + .005, z], [edge - .014, y + .005, z + .016],
      [edge - .016, y + .005, z + .041 + rand() * .218], i % 3 ? rail : bronze)
  }
  for (const sign of [-1, 1]) {
    const z = sign * 1.32
    b.rod([x + .034, y - .003, z], [x + .034, y + .008, z], .021, flange, 6, .016)
    b.box(edge - .034, y - .025, z, .068, .06, .11, flange)
    if (width < .4) {
      b.box(x, y - .033, z, .236, .043, .052, ink)
      b.box(edge - .004, y - .03, sign * 1.18, .012, .029, .145, iron(0x99624e))
    }
  }
}

function handrail(b, z, rand, paint) {
  const along = (dy, w, d, material) => {
    b.box(.375, dy, z, .75, d, w, material)
    b.beam([.75, dy, z], [5.25, dy - drop, z], w, d, material)
    b.box(5.625, dy - drop, z, .75, d, w, material)
  }
  // Stringer channels carry the iron pans. Keep their flange continuous over the landings.
  along(-.089, .046, .31, steel)
  along(-.236, .124, .029, ink)
  along(.057, .118, .024, flange)
  along(.073, .083, .011, rail)
  const side = Math.sign(z)
  for (const x of [.115, .75, 2.25, 3.75, 5.25, 5.885]) {
    const y = -Math.max(0, Math.min(1, (x - .75) / 4.5)) * drop
    b.box(x, y + .493, z, .064, .907, .074, flange)
    b.box(x, y + .097, z, .117, .15, .113, steel)
    b.box(x, y + .864, z, .087, .053, .089, steel)
    b.box(x, y + .933, z, .096, .061, .089, rail)
    b.box(x, y - .078, z, .094, .233, .119, flange)
    if (x < .2 || x > 5.8) {
      b.box(x, y + .763, z, .067, .089, .077, paint)
      b.box(x, y + .68, z, .067, .024, .077, paint)
    }
    for (const h of [-.158, -.019, .116]) {
      b.rod([x, y + h, z - side * .054], [x, y + h, z - side * .07], .023, bronze, 6, .016)
      b.rod([x, y + h, z + side * .054], [x, y + h, z + side * .07], .023, bronze, 6, .016)
    }
  }
  for (const y of [.397, .634, .965]) {
    const a = [.115, y, z], b0 = [.75, y, z], c = [5.25, y - drop, z], d = [5.885, y - drop, z]
    const top = y > .9
    b.line([a, b0, c, d], top ? .036 : .016, top ? rail : steel, top ? 10 : 6)
    if (top) {
      for (const [x, h] of [a, b0, c, d]) {
        b.rod([x - .045, h, z], [x + .045, h, z], .046, steel, 10)
        b.rod([x - .057, h, z], [x - .042, h, z], .047, bronze, 10)
      }
    }
  }
  // Short turned-down ends on the grab rail.
  for (const sign of [-1, 1]) {
    const start = sign < 0 ? .115 : 5.885, y = .965 - (sign < 0 ? 0 : drop)
    let p = [start, y, z]
    for (let i = 1; i <= 6; ++i) {
      const t = Math.PI * i / 6
      const q = [start + .072 * sign * Math.sin(t), y - .072 * (1 - Math.cos(t)), z]
      b.rod(p, q, .032, rail, 8, .032, false)
      b.sphere(...q, .032, .032, .032, rail, 8, 4)
      p = q
    }
  }
  for (let j = 0; j < 15; ++j) {
    const x = .9 + .30 * j
    const y = -(.5 + j) * .17
    b.box(x, y + .345, z, .022, .577, .022, steel)
    b.box(x, y + .63, z, .036, .041, .036, flange)
    b.box(x, y - .099, z + side * .025, .137, .029, .013, flange)
    if (rand() > .35) {
      const len = .045 + rand() ** 2 * .233
      b.tri([x, y + 1.009, z - .012], [x + len, y + 1.009 - len * drop / 4.5, z - .012],
        [x + .06, y + .977, z + .003], bronze)
    }
  }
}

export function flight(b, art, rand, north) {
  tread(b, art, .45, 0, .9, true, rand)
  for (let i = 1; i < 15; ++i) {
    tread(b, art, .75 + i * .3, -.17 * i, .3, i === 14, rand)
  }
  tread(b, art, 5.55, -drop, .9, false, rand)
  for (const side of [-1, 1]) {
    handrail(b, side * 1.428, rand, iron(north ? 0x639490 : 0xc07953))
    const z = side * .725
    b.box(.423, -.119, z, .846, .135, .109, flange)
    b.beam([.742, -.151, z], [5.257, -drop - .151, z], .135, .139, ink)
    b.box(5.577, -drop - .119, z, .846, .135, .109, flange)
    for (const end of [-1, 1]) {
      const x = end < 0 ? 0 : 6, y = end < 0 ? 0 : -drop, edge = side * 1.335
      b.box(x - .101 * end, y - .546, edge, .18, .798, .25, flange)
      b.box(x - .196 * end, y - .534, edge, .03, .811, .221, ink)
      b.box(x - .426 * end, y - .248, edge, .846, .092, .233, flange)
      b.beam([x - .179 * end, y - .855, edge], [x - .781 * end, y - .259, edge],
        .122, .112, steel)
      for (const h of [-.72, -.875]) {
        b.rod([x - .096 * end, y + h, edge + side * .12],
          [x - .096 * end, y + h, edge + side * .146], .03, bronze, 6, .023)
      }
    }
  }
}
