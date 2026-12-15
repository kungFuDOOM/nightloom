// Small portraits cut out against the fluorescent light. Coordinates on the
// car are metres. Each drawing is in cm, down from the base of the neck.
const ink = '#162537', jade = '#73bda3', gold = '#efb16c'
const cloth = {
  ocean: ['#17324c', '#26536b', '#569794'],
  pine:  ['#123f43', '#1f605d', '#50a082'],
  plum:  ['#382740', '#573855', '#a05e77'],
  grape: ['#262846', '#403b66', '#716482'],
  sage:  ['#295958', '#49776b', '#76ab83'],
  clay:  ['#563543', '#8a4854', '#c67b69'],
}

export function riders(c, index) {
  const paint = (color, d) => {
    c.fillStyle = color
    c.fill(new Path2D(d))
  }
  const oval = (color, x, y, a, b = a) => {
    const ellipse = new Path2D()
    ellipse.ellipse(x, y, a, b, 0, 0, Math.PI * 2)
    c.fillStyle = color
    c.fill(ellipse)
  }

  function profile(hair, tilt, pose, light, accent) {
    c.save()
    c.translate(0, -8)
    c.rotate(tilt * Math.PI / 180)
    if (hair === 'fade' || hair === 'locs') {
      // The near bench faces into the car. Just one ear catches the light.
      paint('#334453', 'M-11 -14 Q-10 -25 3 -23 L11 -17 L11 -8 L6 0 L-6 1Z')
      oval('#5c7569', 10, -8, 2.6, 4)
      if (hair === 'fade') {
        paint(ink, 'M-11 -7 L-16 -16 L-14 -16 L-15 -27 L10 -30 L13 -19 L10 -13 L7 -13 L7 -6Z')
        paint('#31545b', 'M-11 -6 L-12 -11 L7 -10 L5 -5Z')
        paint(jade, 'M-14 -28 L6 -30 L-11 -26 L-14 -21Z')
      } else {
        paint(ink, 'M-13 7 Q-23 -29 -4 -28 C7 -31 14 -21 13 -13 L9 -12 L7 -3 L2 14 L-1 7 L-4 14 L-6 6 L-7 12Z')
        paint('#42606b', 'M-12 -16 L-12 5 L-15 -12Z M-6 -20 L-5 3 L-8 -10Z M6 -13 L1 8 L2 -2Z')
        paint(jade, 'M-15 -11 Q-19 -28 -4 -28 L-12 -23Z M-7 -25 Q-1 -30 7 -26Z')
        paint(gold, 'M-16 -3 L-10 -3 L-10 -1 L-16 -1Z M0 4 L4 4 L3 6 L0 6Z')
      }
      c.restore()
      return
    }
    const beard = hair === 'wool' || hair === 'bare' || (hair === 'driver' && index === 0)
    const skin = beard ? '#445462' : '#344253'
    const glow = pose === 'phone' || pose === 'scroll' ? '#6fdaba' : '#618079'
    if (beard) {
      paint(skin, 'M-7 -3 Q-18 -22 -3 -25 Q11 -27 11 -14 L16 -9 L13 -8 L14 -1 L10 2 L2 2Z')
      paint(ink, 'M-2 -10 L5 -5 L9 -7 L14 -7 L16 3 L9 7 L1 4 L-4 -2Z')
      paint(glow, 'M9 -16 L16 -9 L11 -9 L7 -13 L11 -13 M14 0 L16 3 L10 6Z')
    } else if (hair === 'curls' && pose === 'coat') {
      paint(skin, 'M-8 -2 Q-17 -23 -1 -24 Q10 -23 10 -13 L14 -9 L11 -8 L12 -6 L5 -7 L10 -2 L9 2 L5 2 L-3 -3Z')
      paint(glow, 'M9 -18 L14 -9 L6 -11 L10 -12Z M9 -3 L9 2 L6 2Z')
      paint('#b1c391', 'M4 -8 L11 -7 L8 -5Z')
    } else {
      paint(skin, 'M-8 -2 Q-17 -23 -1 -24 Q11 -24 10 -15 L10 -13 L14 -8 L11 -7 L12 -5 L11 -4 Q13 1 9 1 L3 0 L-3 -3Z')
      paint(glow, 'M9 -18 L10 -13 L14 -8 L11 -7 L5 -11 L10 -12 M11 -3 L11 1 L3 0 L7 -1Z')
    }
    paint(ink, 'M5 -14 L11 -14 L10 -12Z')
    oval('#52616a', -2, -9, 2.5, 3.5)

    switch (hair) {
      case 'cap':
        paint(ink, 'M-8 -2 Q-15 -8 -12 -20 Q-10 -28 1 -27 Q13 -27 13 -17 L22 -15 L23 -13 L-1 -15 L-3 -11 L-6 -13Z')
        paint(light, 'M-12 -16 Q-14 -26 -1 -27 L-4 -18Z')
        paint(accent, 'M-12 -19 Q-12 -27 1 -27 Q-7 -25 -8 -19Z M6 -17 L15 -17 L23 -14 L12 -15Z')
        break
      case 'driver':
        paint(ink, 'M-7 -2 L-13 -10 L-13 -18 Q-16 -28 0 -27 L8 -25 L14 -20 L22 -16 L21 -14 L-3 -15 L-3 -11 L-6 -12Z')
        paint(light, 'M-13 -19 Q-14 -26 1 -27 L7 -23 L-10 -17Z')
        paint(jade, 'M-13 -20 Q-13 -29 3 -27 L-7 -24Z M9 -20 L16 -19 L22 -16Z')
        if (!beard) {
          oval(ink, -13, -8, 7)
          oval(gold, -2, -6, 1.5)
        }
        break
      case 'wool':
        paint(ink, 'M-8 -3 Q-22 -18 -11 -30 Q-7 -36 6 -29 Q13 -26 13 -15 L-8 -9Z')
        paint(light, 'M-16 -11 L-16 -17 L13 -22 L14 -16 L-15 -9Z')
        paint(jade, 'M-16 -18 L-14 -27 L-8 -32 L-11 -26 L-14 -19 L10 -22Z')
        paint(gold, 'M5 -20 L9 -21 L10 -16 L6 -16Z')
        break
      case 'puff':
      case 'curls':
        for (const [x, y, r] of [[-8,-23,7],[-1,-24,7],[5,-22,6],[-11,-17,6],[-10,-9,5],[-6,-16,6],[1,-19,5]]) oval(ink, x, y, r)
        if (hair === 'puff') {
          oval(accent, -12, -24, 5)
          for (const [x, y] of [[-22,-20],[-24,-27],[-18,-32],[-13,-30],[-17,-25]]) oval(ink, x, y, 7)
          paint(jade, 'M-30 -30 Q-28 -36 -24 -34 Q-21 -41 -14 -38 L-21 -35 L-22 -32Z')
        } else {
          for (const [x, y] of [[-16,-10],[-18,-19],[-13,-26],[-4,-29],[4,-28],[10,-23]]) oval(ink, x, y, 6)
          paint(jade, 'M-23 -21 Q-24 -26 -19 -25 Q-19 -32 -11 -31 L-16 -29 L-19 -23Z M2 -33 Q9 -36 10 -29Z')
        }
        oval(gold, -3, -5, 1.6, 2.7)
        break
      case 'bob':
        paint(ink, 'M-19 1 C-12 -9 -19 -28 -2 -28 Q10 -29 14 -16 L8 -16 L6 -20 L6 -16 L1 -16 Q3 -6 -2 2 L-3 -4 L-6 2Z')
        paint('#315264', 'M-19 1 Q-15 -3 -15 -18 L-10 -15 L-13 1Z M-9 -17 L-7 -8 L-10 -4Z')
        paint(jade, 'M-15 -13 Q-16 -29 0 -28 Q-10 -27 -15 -13Z')
        break
      case 'knot':
      case 'tail':
        paint(ink, 'M-10 -1 C-17 -8 -16 -22 -6 -26 Q6 -30 12 -18 L4 -20 L0 -12 L-4 -13Z')
        if (hair === 'knot') {
          oval(ink, -10, -29, 9, 8)
          paint(jade, 'M-19 -25 Q-22 -36 -10 -37 L-16 -34Z M-3 -26 Q6 -30 11 -21Z')
          paint(accent, 'M-18 -21 L-5 -26 L-16 -19Z')
        } else {
          paint(ink, 'M-10 -12 C-27 -22 -16 19 -34 21 Q-23 18 -26 0 Q-34 -31 -12 -21Z')
          paint(jade, 'M-29 -7 Q-31 -24 -18 -23 L-24 -20Z')
          paint(gold, 'M-17 -22 L-13 -22 L-15 -13 L-19 -15Z')
        }
        oval(gold, -2, -5, 1.5)
        break
      case 'bare':
        paint(ink, 'M-8 -2 Q-14 -10 -11 -17 L-5 -12Z')
        paint(jade, 'M-11 -17 Q-8 -30 5 -24 Q-6 -24 -11 -17Z')
        break
      case 'phones':
        paint(ink, 'M-8 -2 Q-15 -6 -15 -22 L-12 -20 C-12 -30 7 -32 15 -24 L12 -23 L16 -21 Q13 -14 1 -17 L-2 -10 L-4 -11Z')
        paint(accent, 'M-3 -8 L-6 -8 Q-11 -25 0 -29 Q-6 -22 -3 -8Z')
        oval(ink, -4, -10, 6, 7)
        oval(light, -4, -10, 4, 5)
        paint(accent, 'M-6 -14 Q0 -14 -2 -9Z')
        break
      case 'wrap':
        paint(ink, 'M-21 13 Q-13 -2 -15 -16 Q-15 -27 -1 -28 Q11 -28 12 -16 L8 -21 L-1 -14 Q-3 -2 12 1 L16 12 L7 20Z')
        paint(light, 'M-19 7 Q-10 0 -13 -18 Q-10 0 13 5 L13 13 L-7 1 L5 13Z')
        paint(jade, 'M-15 -12 Q-17 -29 0 -28 Q-12 -26 -15 -12 M2 -19 L8 -21 L-1 -13Z')
        break
      default:
        paint(ink, 'M-8 -1 L-14 -12 L-11 -12 Q-20 -27 1 -28 L12 -31 L9 -28 L15 -28 Q14 -20 9 -18 L2 -19 L0 -11 L-4 -13Z')
        paint(jade, 'M-14 -17 Q-16 -27 1 -28 L-8 -25 L-11 -21Z')
    }

    if (hair === 'part' || hair === 'knot' || hair === 'bare') {
      paint(ink, 'M-3 -13 L15 -15 L14 -9 L8 -8 L6 -12 L-2 -11Z')
      paint('#90d2b9', 'M8 -13 L13 -14 L9 -10Z')
    }
    c.restore()
  }

  function rider(x, y, side, hair, color, pose, tilt = 0, width = 1, lean = 0) {
    const [base, light, accent] = cloth[color]
    const screen = pose === 'phone' || pose === 'scroll'
    const reading = pose === 'paper' || pose === 'book'
    c.save()
    c.translate(x, y)
    c.scale(.01 * side, -.01)
    c.transform(1, 0, lean, 1, 0, 0)

    c.save()
    c.scale(width, 1)
    const backpack = pose === 'pack' || hair === 'phones'
    if (backpack) {
      paint(ink, 'M-23 4 Q-41 3 -42 18 L-46 42 L-42 59 L-18 62 L-8 44 L-14 5Z')
      paint(light, 'M-44 34 L-39 13 Q-36 6 -22 7 L-36 15 L-37 32Z')
      paint(accent, 'M-43 32 L-31 31 L-32 34 L-44 37Z')
    }
    if (pose === 'guitar') {
      paint(ink, 'M-48 -58 L-36 -60 L-26 -18 Q-12 -18 -10 -3 L-6 7 Q4 10 6 30 L-4 51 L-31 54 Q-44 47 -42 33 L-37 4 Q-48 -14 -39 -16Z')
      paint('#43736e', 'M-49 -57 L-46 -57 L-37 -16 Q-45 -12 -37 6 Q-49 -11 -40 -16Z')
      paint(accent, 'M-41 -30 L-31 -33 L-30 -29 L-40 -26Z')
      oval('#9c625e', -33, -4, 4)
    }
    paint(ink, 'M-16 51 L15 50 L19 85 L10 113 L18 145 L0 148 L-2 102 L-9 145 L-24 145 L-20 106Z')
    if (pose === 'coat' || pose === 'cup') {
      paint(base, 'M-23 70 L-25 19 L-22 6 L-10 -1 L-12 -7 L7 -4 L8 0 Q21 4 21 17 L17 40 L24 80 L11 86 L-27 84Z')
      paint(light, 'M-21 4 L-11 -2 L-13 -8 L-2 -6 L6 8 L-5 7 L-1 12 L1 38 L-10 9 L-21 10Z M7 2 L15 4 L9 10 L9 25Z')
      paint(accent, 'M-21 5 L-12 0 L-6 3 L-14 2Z M-12 -7 L-5 -5 L-10 -3Z')
      if (pose === 'coat') {
        paint(ink, 'M-15 13 L-7 5 L-6 30 L9 44 L7 58 L-24 37Z M-2 56 L11 45 L15 51 L0 61Z')
        paint(base, 'M-24 12 Q-14 4 -10 12 L-9 29 L7 47 L0 55 L-23 42 L-27 31Z')
        paint(light, 'M-26 29 L-22 12 L-14 10 L-20 25 L-21 32 L-17 30 L0 51 L-23 38Z')
      }
    } else {
      paint(base, 'M-18 64 L-23 33 L-24 16 Q-25 2 -5 -1 L6 -2 Q20 1 21 16 L19 37 L23 58 L20 64 L12 63 L-9 65Z')
      paint(light, 'M-24 21 Q-25 -3 -3 -1 L9 7 L-5 6 L-15 10 L-9 10 L-22 21 L-18 42Z M12 4 L21 11 L19 37 L16 21Z')
      paint(jade, 'M-24 13 Q-24 1 -8 0 L-17 4Z')
    }
    c.restore()
    if (backpack || pose === 'guitar') {
      paint(ink, 'M-28 10 Q-5 -13 3 4 L8 37 L-25 59 L-24 49 L1 31 L-4 4Z')
      paint(accent, 'M-22 8 Q-8 -8 2 1 L-5 1Z M0 17 L6 15 L7 22 L1 23Z')
      paint(base, 'M-21 12 Q-16 4 -9 12 L-6 38 L-2 55 L-15 61 L-22 39Z')
      paint(light, 'M-21 19 L-14 9 L-17 17 L-11 34 L-16 32 L-7 54 L-12 56 L-20 41Z')
      paint(ink, 'M-14 58 L-3 54 L1 62 L-2 71 L-9 70Z')
    }
    if (pose === 'hood' || pose === 'hold') {
      paint(ink, 'M-18 13 L-9 6 L-6 30 L9 38 L14 48 L8 55 L-17 38Z')
      paint(base, 'M-23 11 L-15 8 L-11 32 L8 45 L2 56 L-24 40 L-26 30Z')
      paint(light, 'M-21 10 L-19 29 L-16 35 L-14 34 L3 49 L-2 47 L-4 49 L-21 38 L-24 25Z')
    }
    c.save()
    if (screen || reading) c.translate(5, 1)
    paint('#283545', 'M-10 0 L-6 -14 L4 -13 L6 0 L9 8Z')
    if (pose === 'hood' || screen) {
      paint(ink, 'M-27 5 L-22 -9 L-11 -11 L-2 -3 L8 6 L-10 1 L-24 12Z')
      paint(light, 'M-26 4 L-23 -8 L-12 -10 L-3 -3 L-17 -6Z')
      paint(accent, 'M-24 -6 L-21 -10 L-10 -11 L-4 -5 L-13 -8Z')
    }
    profile(hair, tilt, pose, light, accent)
    c.restore()

    if (screen || reading) {
      // Pull the screen in close in the narrow door windows.
      c.save()
      if (pose === 'scroll') c.scale(.78, 1)
      if (pose === 'phone') c.translate(0, 3)
      paint(base, 'M-16 14 Q-11 38 9 42 L36 25 L32 16 L11 26 L0 8Z')
      paint(light, 'M-17 14 L-8 17 L12 34 L32 20 L31 26 L8 39 L-5 32Z')
      if (screen) {
        paint(ink, 'M29 18 L30 12 L33 11 L34 16 L39 14 L44 0 L48 1 L44 12 L45 14 L40 21 L34 24Z')
        paint('#a5ffcc', 'M36 13 L43 -1 L45 0 L39 14Z M29 18 L30 12 L33 11 L32 16Z')
        paint('#52bfa4', 'M10 7 L19 10 L22 20Z M11 26 L29 16 L32 19 L23 19Z')
      } else if (pose === 'book') {
        paint('#e3cf98', 'M23 -7 Q30 -10 38 -6 Q41 -13 52 -14 L50 8 L35 18 L24 13Z')
        paint('#733c57', 'M22 -6 L37 -3 L54 -12 L51 10 L35 19 L24 15Z')
        paint('#ae5666', 'M37 -3 L54 -12 L51 10 L35 19Z')
        paint(gold, 'M39 -1 L50 -7 L49 -4 L39 2Z M28 -3 L29 0 L25 0 L25 -3Z')
        paint(ink, 'M31 15 L38 12 L40 18 L37 24 L31 21Z')
      } else {
        paint('#558477', 'M21 18 L17 -6 L36 -2 L56 -12 L53 14 L36 27Z')
        paint('#93b28d', 'M36 -2 L56 -12 L53 14 L36 27Z')
        paint(ink, 'M38 -1 L54 -9 L53 -5 L38 3Z M39 6 L46 3 L45 11 L39 14Z M47 3 L53 0 L53 2 L47 5Z M32 17 L37 16 L38 23 L32 26Z')
        paint(jade, 'M17 -6 L36 -2 L56 -12 L52 -8 L36 0 L18 -4Z')
      }
      c.restore()
    }
    if (pose === 'flowers') {
      // The bouquet leans out over the empty seat.
      paint('#173d45', 'M27 16 L20 -20 L30 -3 L37 -28 L35 -5 L46 -21 L41 -2 L52 -9 L39 14 L25 40Z')
      paint('#3e7d6f', 'M28 14 L24 -10 L32 1 L33 -26 L36 0 L50 -17 L36 13Z')
      paint('#b96569', 'M22 -14 L17 -19 L20 -25 L24 -24 L27 -26 L30 -21 L28 -15Z M38 -23 L46 -26 L51 -19 L47 -17 L41 -16Z')
      paint(gold, 'M28 -26 L27 -31 L32 -36 L36 -33 L40 -34 L42 -28 L38 -23 L32 -23Z M45 -11 L53 -15 L55 -8 L50 -5Z')
      paint('#7e7b60', 'M20 -6 L34 -1 L50 -4 L27 36 L23 32Z')
      paint('#bea071', 'M20 -6 L34 -1 L38 17 L30 29Z')
      paint(ink, 'M-11 18 L7 27 L26 17 L29 11 L38 10 L32 16 L39 15 L36 21 L29 24 L8 40 L-14 33Z')
      paint(light, 'M-18 12 L7 29 L22 18 L29 25 L6 35 L-11 29Z')
    }
    if (pose === 'cup') {
      paint('#993f50', 'M15 -10 L30 -12 L29 5 L20 7Z')
      paint(ink, 'M14 -9 L15 -13 L30 -15 L32 -11Z M-17 13 Q-5 38 6 37 L24 23 L27 8 L32 1 L29 -6 L21 -5 L21 1 L17 -2 L15 0 L18 9 L4 21 L-3 9Z')
      paint(light, 'M-15 14 L3 24 L17 9 L24 13 L7 34 L-6 28Z')
      paint(gold, 'M13 -10 L15 -13 L29 -15 L31 -13Z')
    }
    if (pose === 'call') {
      paint(ink, 'M-6 -21 L1 -23 L10 -8 L5 -5Z M-19 11 L-7 25 L7 1 L2 -5 L-4 -7 L-6 -16 L-3 -18 L5 -14 L8 -8 L16 2 L7 32 Q3 37 -6 36 L-21 27Z')
      paint(light, 'M-18 5 L-5 24 L5 0 L17 4 L10 15 L12 17 L3 33 L-13 25Z')
      paint(accent, 'M3 4 L7 -1 L17 4 L16 8Z')
      paint(jade, 'M-7 -19 L-6 -22 L1 -23 L-3 -21Z M-5 -16 L1 -16 L4 -13Z')
    }
    if (pose === 'operate') {
      paint(ink, 'M-16 6 L-6 10 L6 35 L35 33 L38 46 L1 50 L-18 30Z')
      paint(light, 'M-17 10 L-10 13 L4 39 L31 35 L22 41 L0 44Z')
      paint(ink, 'M21 41 L35 37 L42 28 L47 33 L41 58 L29 72 L24 64Z')
      paint('#739895', 'M22 42 L39 34 L28 43Z')
    }
    if (pose === 'hold') {
      paint('#344660', 'M45 -78 H50 V132 H45Z')
      paint(jade, 'M46 -78 H48 V132 H46Z')
      c.save()
      c.scale(1, y > 2.4 ? .62 : .79)
      paint(base, 'M3 8 L16 2 L32 -10 L41 -36 L49 -33 L42 -5 L26 10 L11 19Z')
      paint(ink, 'M41 -32 L41 -42 L44 -48 L46 -42 L51 -44 L53 -39 L49 -33 L49 -30Z')
      paint(light, 'M7 6 L31 -11 L40 -35 L46 -31 L36 -7 L22 6 L24 3Z')
      paint(jade, 'M26 -6 L31 -11 L41 -36 L34 -9Z M42 -42 L51 -44 L51 -42Z')
      c.restore()
    }
    c.restore()
  }

  c.save()
  const strip = new Path2D()
  strip.rect(-9.1, 1, 18.2, 2.04)
  c.clip(strip)
  // The two leading cabs are at opposite ends. Mix open stretches of
  // light with pairs of riders sharing a window as the cars go by.
  switch (index % 6) {
    case 0:
      rider(-7.24, 2.37, -1, 'wool', 'ocean', 'coat', 6, 1.18, .12)
      rider(-5.22, 1.93, 1, 'knot', 'plum', 'book', 14)
      rider(-4.43, 1.83, -1, 'curls', 'pine', 'hood', 8, .86)
      rider(-1.84, 2.32, -1, 'tail', 'grape', 'pack', -4, .92, -.09)
      rider(.03, 1.94, 1, 'cap', 'ocean', 'hood', -14)
      rider(5.02, 2.43, 1, 'part', 'pine', 'hold', 4)
      rider(4.09, 1.88, -1, 'wrap', 'sage', 'coat', 11)
      rider(8.23, 2.08, 1, 'driver', 'ocean', 'operate', 4, 1.12, -.05)
      break
    case 1:
      rider(-8.27, 2.39, 1, 'cap', 'sage', 'pack', -5, 1.06, -.14)
      rider(-6.58, 2.36, 1, 'puff', 'pine', 'coat', -8, .9, .13)
      rider(-4.24, 1.9, -1, 'phones', 'grape', 'hood', 18)
      rider(-2.85, 2.41, 1, 'bare', 'pine', 'scroll', 20, 1.14, -.08)
      rider(-.26, 2.37, 1, 'bob', 'ocean', 'guitar', 12, .92, -.13)
      rider(.4, 1.95, -1, 'knot', 'plum', 'coat', -19)
      rider(2.65, 2.41, 1, 'part', 'grape', 'call', 0, 1, .08)
      rider(6.48, 2.35, -1, 'wrap', 'clay', 'coat', -7, 1.15, -.07)
      break
    case 2:
      rider(-6.43, 2.36, -1, 'wool', 'grape', 'pack', 17, 1.11, -.15)
      rider(-4.15, 1.97, -1, 'bare', 'ocean', 'cup', -3, 1.24)
      rider(4.02, 1.93, 1, 'part', 'plum', 'coat', -17)
      rider(4.85, 2.34, -1, 'puff', 'ocean', 'phone', 18)
      rider(7.36, 2.43, -1, 'cap', 'pine', 'hood', 11, 1.08, -.08)
      break
    case 3:
      rider(-8.37, 2.42, 1, 'locs', 'ocean', 'coat', 0, .93, .1)
      rider(-5, 2.39, 1, 'curls', 'grape', 'cup', -4, .91, -.13)
      rider(-4.16, 1.87, -1, 'bob', 'sage', 'hood', -24)
      rider(-2.62, 2.32, -1, 'phones', 'pine', 'pack', 13, .92, -.13)
      rider(-1.77, 2.41, -1, 'bare', 'plum', 'coat', -6, 1.24, .08)
      rider(-.54, 1.93, 1, 'wrap', 'ocean', 'flowers', 21)
      rider(2.61, 2.34, 1, 'knot', 'pine', 'coat', 7, .88, .15)
      rider(4.77, 1.94, -1, 'wool', 'pine', 'paper', 9)
      rider(6.57, 2.39, -1, 'tail', 'clay', 'pack', 4, 1, .09)
      rider(8.38, 2.35, -1, 'fade', 'sage', 'hood', -9, 1.15, -.11)
      break
    case 4:
      rider(-8.24, 2.12, -1, 'driver', 'pine', 'operate', -4, .91, -.1)
      rider(-6.65, 2.34, 1, 'bob', 'plum', 'scroll', 19)
      rider(-5.03, 2.46, -1, 'cap', 'grape', 'hold', 2, 1.18)
      rider(-4.01, 1.93, -1, 'puff', 'ocean', 'coat', 22)
      rider(-.31, 1.87, 1, 'curls', 'sage', 'hood', -12)
      rider(.04, 1.83, -1, 'tail', 'plum', 'hood', 36, .84, -.18)
      rider(1.82, 2.35, 1, 'wrap', 'pine', 'pack', 7, .96, -.17)
      rider(2.82, 2.4, -1, 'part', 'ocean', 'cup', -5, 1.13, .1)
      rider(7.28, 2.43, -1, 'phones', 'grape', 'pack', 0, .83, .11)
      break
    case 5:
      rider(-7.27, 2.42, -1, 'bare', 'grape', 'pack', 7, 1.19, -.08)
      rider(-4.92, 1.86, 1, 'locs', 'pine', 'hood', 11)
      rider(-4.18, 1.94, 1, 'fade', 'sage', 'hood', -12, 1.24)
      rider(-2.76, 2.4, 1, 'part', 'ocean', 'coat', 17, .97, -.15)
      rider(.43, 2.38, 1, 'wool', 'clay', 'hold', -4)
      rider(-.38, 1.94, -1, 'phones', 'grape', 'hood', -19)
      rider(4.25, 1.98, 1, 'tail', 'plum', 'cup', -3)
      rider(5.07, 1.88, -1, 'curls', 'ocean', 'coat', -17)
      rider(8.34, 2.31, -1, 'cap', 'pine', 'hood', -12, .87, .13)
      break
  }
  c.restore()
}
