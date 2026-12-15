import {size} from './brush.js'
import {brick} from './brick.js'

// Stroke groups specify count, length, width, slope, spread, vertical,
// then pigment strength on tone / temperature / relief / gloss, and dryness.
function plain({ground, strokes}) {
  ground(5, 13, 3, 12, 1.6)
  strokes(93, 98, 26, .04, .32, false, 8, 21, 5, 7, .52)
}

function stone({ground, strokes, crumble}) {
  ground(19, 38, 15, 21, 5)
  strokes(126, 107, 32, -.055, .31, false, 22, 31, 24, 19, .51)
  strokes(155, 64, 10, -.28, .11, true, 19, 32, 16, 16, .83)
  strokes(80, 49, 2.4, .24, .45, false, 28, 21, 23, 11, .32)
  crumble(309, 3.4, 17, -68, 42, -57, -33)
  crumble(359, 1.3, 15, 52, -39, 29, 43)
}

function paint({ground, strokes, crumble}) {
  ground(11, 28, 6, 33, 2)
  strokes(108, 152, 36, .03, .17, true, 17, 35, 13, 33, .59)
  strokes(70, 103, 16, .04, .03, true, 13, 26, 9, 21, .83)
  strokes(75, 57, 8, -.04, .41, false, 19, 30, 13, 36, .75)
  crumble(59, 3.1, 11, -48, 75, -52, -67, .64)
  crumble(35, 1.41, 11, 56, -43, 8, 29)
}

function iron({ground, strokes, crumble, random, signed, pull, chip}) {
  ground(18, 42, 9, 43, 3)
  strokes(80, 133, 21, .025, .08, true, 18, 44, 12, 66, .46)
  strokes(210, 71, 6, -.08, .28, false, 17, 37, 15, 45, .77)
  // Little rust runs under the largest pits, with a cold glint along the edge.
  for (let i=0; i<21; i++) {
    const x = random()*size, y = random()*size, depth = 15 + random()**2*83
    const rad = 1.4 + random()*3.6
    pull(x, y-depth*.31, depth, rad*3, signed()*.085, true, -8, 58, -6, -46, .84)
    for (let j=0; j<depth; j++) {
      const f = (1-j/depth)*(.16 + random()*.46)
      if (f < .07) continue
      chip(x+.8*signed(), y-j, .43 + f*rad, -21*f, 53*f, -12*f, -39*f, .04)
    }
    chip(x, y, rad, -58, 109, -64, -97, .56)
    for (let j=0; j<8; j++) {
      chip(x+signed()*rad*1.8, y+signed()*rad*1.12, rad*random()*.45,
        -39, 81, -32, -66, .45)
    }
    if (random() < .46) pull(x-1, y-rad, 4+random()*8, 1,
      signed()*.51, false, 51, -36, 25, 77, .68)
  }
  strokes(72, 46, 1.1, .42, .65, false, 53, -45, 32, 76, .5)
  crumble(145, 2.1, 13, -57, 85, -45, -84, .54)
  crumble(39, 1.47, 10, 73, -54, 7, 72, .14)
}

function zinc({ground, strokes, crumble}) {
  ground(13, 31, 7, 28, 3)
  strokes(186, 137, 11, -.015, .048, true, 16, 25, 6, 39, .45)
  strokes(790, 29, 13, -.28, .81, false, 21, 42, 13, 42, .17)
  strokes(166, 31, 4, -.62, .32, true, 21, 36, 12, 44, .34)
  strokes(56, 99, 1, .35, .67, true, 39, -56, 19, 53, .26)
  crumble(91, 1.6, 8, -43, 59, -33, -58, .62)
}

function wood({data, pool, bloom, silk, random, signed, ground, strokes, crumble}) {
  ground(13, 27, 6, 22, 3)
  // Draw the fibres around a few old knots. A local shift in the grain
  // coordinate leaves both the outer silhouette and the tiling undisturbed.
  const bend = new Float32Array(pool.length)
  for (let n = 0; n < 14; n++) {
    const cx = Math.floor(size*random()), cy = Math.floor(size*random())
    const rx = 15 + random()*23, ry = rx*(1.65 + random())
    const tilt = signed()*.18
    for (let y = -Math.floor(ry); y < ry; y++) {
      for (let x = -Math.floor(rx); x < rx; x++) {
        const i = ((cx+x) & (size-1)) + size*((cy+y) & (size-1))
        const dx = x/rx - tilt*y/ry*(1 - (x/rx)**2)
        const d = Math.sqrt(dx*dx + (y/ry)**2)
        if (d >= 1) continue
        bend[i] -= rx*dx*1.76*(1-d)**2
        if (d < .34) {
          const mark = ((d<.13 ? -44 : 0) + Math.cos(d*42 + silk[i])*28)*(1 - d/.34)
          data[4*i] += mark
          data[4*i+1] += mark*.7
          data[4*i+2] += mark*.56
        }
      }
    }
  }
  for (let i=0; i<pool.length; i++) {
    const x = i % size
    const u = x + 7*pool[i] + bloom[i]*1.9 + bend[i]
    const ix = Math.floor(u)
    const left = silk[i-x + (ix & (size-1))]
    const right = silk[i-x + ((ix+1) & (size-1))]
    const v = left + (u-ix)*(right-left)
    const vein = .5 + .5*Math.cos(u * (Math.PI*2*33/size) + silk[i]*.54)
    const grain = v*17 + (0.31 - vein**3)*22
    data[4*i] += grain
    data[4*i+1] -= grain*1.5
    data[4*i+2] += grain*1.1
    data[4*i+3] += grain
  }
  strokes(170, 160, 7, 0, .025, true, 24, 47, 15, 38, .67)
  strokes(424, 93, 1.35, 0, .043, true, 46, 36, 36, 26, .32)
  crumble(62, 1.35, 9, -55, -37, -42, -19)
}

function tar({ground, strokes, crumble}) {
  ground(17, 39, 14, 56, 6)
  strokes(123, 110, 31, .11, .42, false, 23, 42, 24, 57, .61)
  strokes(142, 61, 13, -.3, .18, true, 19, 27, 14, 43, .68)
  strokes(133, 46, 2.7, -.28, .6, false, 27, 41, 23, 41, .78)
  crumble(492, 1.4, 22, 58, 25, 55, 42, .31)
  crumble(185, 2.6, 13, -56, -25, -47, -43, .63)
}

function glass({ground, strokes, crumble}) {
  ground(5, 21, 2, 21, 1.5)
  strokes(38, 224, 29, .51, .015, true, 17, -47, 4, 34, .25)
  strokes(59, 129, 2, .51, .01, true, 23, -34, 3, 41, .6)
  strokes(89, 107, 8, -.01, .035, true, 9, 19, 1, 36, .76)
  crumble(49, 1.1, 19, -27, 21, 3, -63)
}

function cloth({data, ground, strokes}) {
  ground(8, 22, 7, 18, 4)
  for (let y=0; y<size; y++) {
    for (let x=0; x<size; x++) {
      const k = 4*(x+y*size)
      const weave = ((x-y)&4 ? x&3 : y&3)
      const strand = (weave === 0 ? -16 : weave === 2 ? 12 : 2)
      data[k] += strand
      data[k+2] += strand*1.5
      data[k+3] += strand
    }
  }
  strokes(94, 133, 14, -.14, .08, true, 13, 29, 14, 12, .42)
}

function leaf({ground, strokes, crumble}) {
  ground(14, 51, 5, 34, 3)
  strokes(233, 57, 14, .48, .28, true, 24, 54, 15, 49, .36)
  strokes(326, 26, 2, -.43, .23, false, 23, 41, 17, 42, .37)
  crumble(109, 1.66, 11, 36, 42, 13, 35)
}

function paper({ground, strokes, crumble}) {
  ground(6, 14, 4, 14, 5)
  strokes(57, 169, 23, -.03, .45, false, 8, 17, 4, 14, .56)
  strokes(360, 14, 1, 0, .86, false, 33, 27, 21, 26, .38)
  crumble(99, 1.3, 13, -29, 36, 9, 17)
}

function asphalt({ground, strokes, crumble}) {
  ground(16, 35, 17, 51, 12)
  strokes(171, 118, 23, -.025, .13, true, 26, 42, 24, 58, .72)
  strokes(156, 57, 8, -.23, .48, false, 18, 32, 22, 37, .62)
  crumble(1160, 2.3, 24, 54, 43, 53, 44)
  crumble(786, 1.51, 19, -49, -38, -51, -38)
}

function sand({ground, strokes, crumble}) {
  ground(12, 38, 16, 22, 9)
  strokes(164, 74, 24, .23, .66, false, 21, 42, 18, 31, .67)
  strokes(109, 92, 21, -.02, .26, true, 17, 34, 23, 31, .72)
  crumble(542, 2.1, 18, -43, 37, -56, -34, .72)
  crumble(390, 1.34, 15, 43, -32, 41, 19)
}

function ceramic({ground, strokes, crumble}) {
  ground(6, 22, 4, 26, 2.4)
  strokes(91, 131, 23, -.065, .12, false, 9, 24, 4, 14, .38)
  crumble(51, 1.42, 18, -39, 51, -31, -21, .65)
}

function light({data}) {
  data.fill(128)
}

export const surfaces = [plain, brick, stone, paint, iron, zinc, wood, tar,
  glass, cloth, leaf, paper, asphalt, sand, ceramic, light]
