import {size} from './brush.js'

export function brick({data, pool, bloom, fleck, silk, grit, random, signed, strokes, crumble}) {
  // 240 x 80 mm running bond, including the joints. A short run of bricks
  // changes kiln colour together. Individual faces have their own lean and wear.
  const rows = 30, cols = 10, h = size/rows, w = size/cols
  const bed = []
  for (let row = 0; row < rows; row++) {
    let batch = signed()
    const shift = (row & 1)*w*.5 + signed()*1.3
    const course = []
    for (let col = 0; col < cols; col++) {
      if (random() < .44) batch = signed()
      const clay = signed()
      const proud = random()**3
      course.push({
        edge: signed()*1.25,
        lean: signed()*.4,
        tone: 6 + batch*10 + clay*22 + (random() < .096 ? signed()*27 : 0),
        heat: batch*36 + signed()*62 + clay*24,
        wear: random()*.5,
        tooth: random()**2,
        proud
      })
    }
    bed.push({shift, course})
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y*size + x, k = 4*i
      const grain = grit[i]
      const edge = fleck[i]*.51 + grain*.29
      const v = y + .5 + edge + .58*bloom[i] + .51*pool[i]
      const row = Math.floor(v/h)
      const {shift, course} = bed[(rows + row) % rows]
      const dy = v - row*h
      const u = x + .5 + shift + .57*silk[i] + edge*.64
      const cell = Math.floor(u/w)
      let bx = u - cell*w
      let col = (cell+cols) % cols
      if (bx < course[col].edge) {
        col = (col+cols-1) % cols
        bx += w
      } else if (bx >= w + course[(col+1) % cols].edge) {
        col = (col+1) % cols
        bx -= w
      }
      const b = course[col], next = course[(col+1) % cols]
      const side = Math.min(bx-b.edge, w-bx+next.edge)
      const bottom = dy + b.lean*(bx/w-.5)
      const top = h-bottom
      const vertical = Math.min(top,bottom)
      const chip = Math.max(0, fleck[i]*1.28 + grain*.36 + b.wear - 1.11)
      // Nicks are deepest at corners. Round a corner or lose one altogether.
      const distance = Math.min(vertical, side, (side+vertical)*.68 - .64) - chip*2.7
      const face = Math.min(1, Math.max(0, (distance-b.wear-.15)*1.45))
      const light = top < bottom && top < 1.7 + b.wear + chip && side > 1
      const lip = light ? (12 + b.proud*54)*(1 + fleck[i]*.54) : 0
      const shadow = bottom < 1.85 + b.wear ? 16 + b.proud*34 : 0
      const tooth = b.tooth*(silk[i]*14 + grain*5)
      const plane = b.tone + tooth + lip - shadow - chip*27
      const joint = -39 - shadow*.85 + bloom[i]*23 + fleck[i]*13
      data[k]   = 128 + joint + (plane-joint)*face + pool[i]*11 + fleck[i]*8 + grain*4
      data[k+1] = 128 + b.heat*face - (1-face)*38 + bloom[i]*17
      data[k+2] = 68 + face*(64 + b.proud*26 - chip*38) + fleck[i]*9 + grain*5
      data[k+3] = 96 + face*(35 + b.heat*.23) - chip*34 - silk[i]*11
    }
  }
  strokes(160, 51, 6, .02, .07, false, 24, 40, 13, 17, .78)
  strokes(85, 73, 11, -.08, .16, true, 17, 36, 8, 19, .64)
  crumble(143, 2.1, 14, -54, -34, -43, -22)
  crumble(59, 2.6, 11, 60, -48, 22, -36, .09)
}
