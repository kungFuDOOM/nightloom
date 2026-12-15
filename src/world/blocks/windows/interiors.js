// Cut-paper silhouettes. Coordinates measure from the head of the opening
// with the inside of the sill at y=190. The frame crops each room.
function plant({ rect, path, oval, random }, ink) {
  path(ink,'M-11 0 L-14 -18 L-16 -23 L15 -23 L13 -18 L10 0 Z')
  rect('#e079623b',6,-18,4,15)
  rect('#ffbd895e',-13,-23,25,1.2)
  for (let i = -3; i <= 3; i++) {
    const x = 6 * i + random() * 7 - 4
    const y = -62 + 15 * random() + Math.abs(x)
    path(ink,`M0 -19 Q${x * .23} ${y + 11} ${x} ${y} Q${x * .43} ${y + 8} 2 -19Z`)
    oval(ink, x, y, 3 + random() * 2, 8 + random() * 5, i * .41)
  }
}

function books({ rect, random }, ink) {
  for (let x = -18; x < 15;) {
    const w = 2 + Math.floor(random() * 6), h = 12 + random() * 16
    rect(ink,x,-h,w,h)
    rect('#ff997338',x,-h,w*.62,h-2)
    if (w > 4) rect('#ffeeaa77',x,-h+4,w-1,1)
    x += w + random()
  }
}

function bottles({ rect, path, oval }, ink) {
  path(ink,'M-18 0 L-18 -16 Q-18 -22 -12 -24 L-12 -34 L-6 -34 L-6 -24 Q0 -22 0 -16 L0 0Z')
  rect('#df8f795f',-16,-18,2.5,11)
  rect(ink,12,-38,6,31)
  rect(ink,11,-38,8,3)
  oval(ink,15,-13,11,15)
  oval('#ffcea681',21,-20,1,3,-.3)
}

function cat({ path }, ink) {
  path(ink,'M-22 0 C-29 -9 -25 -21 -15 -25 Q-6 -27 -4 -32 L-5 -40 L1 -36 L6 -36 L11 -41 L11 -33 L12 -30 L14 -28 Q13 -24 8 -23 Q12 -16 10 -9 L11 -3 L16 -2 L16 0 Z')
  path(ink,'M-22 0 Q-29 -2 -33 0 C-48 5 -47 -15 -39 -14 Q-44 -2 -34 -4 L-22 -5Z')
  path('#ffcc9975','M10 -34 L12 -30 L14 -28 L11 -29Z')
}

function deskLamp({ rect, oval, poly, halo }, ink) {
  halo(0,-36,60,'#ffb46bbc')
  rect(ink,-1,-33,2,33)
  oval(ink,0,-3,4,7)
  oval(ink,0,-1,10,2)
  poly('#fff0c2',-12,-26,-7,-46,7,-46,13,-26)
  poly('#fca466',-12,-26,-7,-46,-3,-46,-6,-26)
  rect('#fffece',-12,-27,25,2)
}

function reader({ path, oval }, ink) {
  // Looking down. The hand under the chin and the open book have to
  // read against the bare wall even at a few dozen pixels.
  path(ink,'M-24 0 L-23 -24 Q-22 -37 -12 -44 L-2 -47 L9 -38 L11 -25 L16 -6 L23 0Z')
  path(ink,'M-7 -42 L-5 -49 Q-16 -59 -10 -70 C-3 -80 15 -75 15 -63 L18 -55 L15 -55 Q14 -47 11 -47 L5 -48 L5 -40Z')
  oval(ink,-9,-73,7,6)
  path(ink,'M2 -26 L11 -11 L17 -39 L12 -45 L13 -50 L20 -46 L22 -39 L19 -4 Q15 0 10 -2 L-6 -18Z')
  path('#fec58342','M-19 -40 Q-6 -49 3 -42 L9 -28 L1 -37Z')
  path(ink,'M30 0 L24 -20 L35 -16 L46 -24 L41 -4 L33 -1 L33 0Z')
}

function easel({ rect, poly }, ink) {
  poly(ink,-25,0,-1,-92,1,-89,-20,0)
  poly(ink,29,0,1,-91,-1,-89,24,0)
  rect(ink,-3,-107,6,81)
  poly(ink,-23,-91,18,-87,24,-39,-20,-40)
  poly('#f5936651',-21,-88,13,-85,19,-40,-18,-42)
  rect(ink,-24,-43,51,5)
  rect('#fff1b65c',-21,-43,48,1)
}

function painter({ path, poly, oval }, ink) {
  path(ink,'M-12 0 L-13 -37 Q-20 -58 -10 -66 L-3 -70 L-3 -77 Q-14 -79 -11 -94 Q-7 -104 4 -99 L12 -95 L12 -87 L8 -77 L5 -77 L7 -72 Q15 -67 18 -54 L12 -23 L17 0Z')
  oval(ink,6,-97,10,6,.3)
  poly(ink,4,-69,16,-61,25,-44,37,-54,42,-61,45,-58,42,-51,26,-33,21,-35,9,-49)
  poly(ink,37,-49,55,-68,41,-49)
  path('#f3976a71','M3 -67 Q14 -63 19 -47 L11 -56 L9 -35 L7 -56Z')
}

function pendant({ rect, path, halo, oval }, ink) {
  rect(ink,-.7,-120,1.4,113)
  halo(0,3,51,'#ffbd80ba')
  path(ink,'M-15 1 Q-13 -7 -3 -9 L-3 -13 L3 -13 L3 -9 Q13 -7 16 1 Z')
  oval('#ffedb7',.5,1,15,2.2)
  oval('#fffddd',0,2,5,3)
}

// Keep the identifiable stories in the small pool of bright windows.
// A long wall of shut shops needs a quieter rhythm.
const stories = {
  home: [
    {1:'garden',3:'pendant',6:'books',10:'bottles',13:'garden',19:'books',21:'lamp'},
    {3:'pendant',4:'bottles',6:'books',7:'lamp',10:'garden'},
    {1:'garden',3:'pendant',4:'cat',6:'books',7:'lamp',9:'bottles',10:'reader'}
  ],
  arch: [
    {1:'books',7:'bottles',10:'garden'},
    {3:'garden',4:'books',7:'lamp'},
    {1:'bottles',3:'books',6:'garden'}
  ],
  steel: [
    {3:'nightShift',6:'shelves'},
    {2:'pendants',3:'emptyStudio',5:'shelves'},
    {2:'studio',4:'shelves',6:'pendants'}
  ]
}

export function room(d, type, idx, width, light) {
  const story = stories[type][light][idx]
  if (!story) return
  const { c, rect, poly, random } = d
  const ink = ['#1b1734','#48233b','#723343'][light]
  const place = (draw,x,y,s=1) => {
    c.save()
    c.translate(x,y)
    c.scale(s,s)
    draw(d,ink)
    c.restore()
  }
  // A shelf or doorway seen through the depth of the glass.
  const x = width * (.16 + random() * .64)
  rect('#3516393c',x,0,width,200)
  poly('#30193837',x,0,0,0,0,28,x,49)
  switch (story) {
    case 'pendant':
      place(pendant,37 + random()*28,54 + random()*24)
      place(books,18,190,.9)
      break
    case 'garden':
      place(plant,29,190,1.18)
      place(plant,63,190,.64)
      break
    case 'lamp':
      place(books,72,190)
      place(deskLamp,35,190)
      break
    case 'cat':
      place(cat,58,190,1.13)
      break
    case 'reader':
      place(reader,30,190,.94)
      place(deskLamp,77,190,.9)
      break
    case 'books':
      rect(ink,0,166,59,3)
      place(books,28,166)
      place(books,45,190,.76)
      place(plant,70,190,.7)
      break
    case 'bottles':
      place(bottles,37 + random()*20,190,1.16)
      break
    case 'nightShift':
      rect(ink,10,180,161,10)
      place(books,44,180)
      place(deskLamp,73,180,.87)
      rect(ink,133,113,67,3)
      break
    case 'pendants':
      for (let i = 0; i < 3; i++) place(pendant,32+70*i,48,.78)
      break
    case 'shelves':
      rect(ink,77,172,width,28)
      place(books,107,172)
      place(plant,155,172,1.25)
      break
    case 'studio':
    case 'emptyStudio':
      place(easel,135,204,.72)
      if (story === 'studio') place(painter,82,210,.74)
      else place(plant,25,190,1.4)
      break
  }
}
