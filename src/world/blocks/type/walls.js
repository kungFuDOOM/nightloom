import { caps, ink, oval, rect } from './letter.js'

const bone = '#f8deae', chalk = '#f6e7c9', coal = '#352838'

function brush(c, color) {
  // A swash under the long word and a cut-in just clear of the p's descender.
  ink(c, color, 'M38 263Q119 232 356 238L348 259Q155 248 38 263M421 250Q589 242 652 277Q585 224 429 222Z')
  ink(c, color, 'M132 103C235 6 114-11 59 47C-17 129 145 114 98 178C63 226-30 196 60 154C5 150-20 199 16 219C68 247 168 185 127 135C104 108 50 106 84 66C118 26 174 34 114 92Z')
  ink(c, color, 'M110 181Q147 163 177 109L203 109C147 222 184 219 226 109H255C229 171 201 227 274 147L277 155C237 217 190 240 198 191C143 256 121 200 167 131L113 193Z')
  ink(c, color, 'M240 211L280 105H306L298 128C343 84 360 108 347 136C311 219 336 194 375 145L382 151C337 227 283 229 303 179C338 93 300 112 269 211Z')
  ink(c, color, 'M365 156Q384 125 381 106L410 98C394 122 441 184 384 206C345 222 329 177 375 165C363 176 356 199 376 188C396 176 381 157 388 125L368 159Z')
  ink(c, color, 'M365 285L436 101H463L457 119C517 61 519 176 457 199Q428 210 432 182C473 193 496 73 449 146L395 285Z')
  ink(c, color, 'M475 183Q506 157 524 99H551C532 146 489 236 564 142L571 150C510 244 468 196 522 119Q499 172 474 193Z')
  oval(c, color, 549, 65, 14, 19, .56)
  for (let i = 0; i < 2; ++i) {
    c.save()
    if (i) c.translate(57,-2)
    ink(c, color, 'M547 159C594-49 685-8 599 104Q591 115 575 129C544 217 593 163 616 130L622 136C572 226 532 208 547 159M578 113C609 79 635 1 606 50Z')
    c.restore()
  }
}

export function sunspill(c) {
  const red = '#90313a', honey = '#f5a64b'
  // The fruit wedges double as a sunrise against the brick.
  oval(c, red, 411, 219, 159)
  oval(c, bone, 411, 219, 149)
  for (let i = 0; i < 12; ++i) {
    c.save()
    c.translate(411,219)
    c.rotate(i * Math.PI / 6)
    ink(c, i % 2 ? honey : '#ed853c', 'M-31-132Q0-139 31-132L4-12H-4Z')
    c.restore()
  }
  caps(c, 'DRINK', 62, 63, 164, 54, chalk, 16, .19)
  c.save()
  c.transform(1.03,-.083,0,1.06,60,141)
  ink(c, red, 'M-18 62Q363 9 686 46L675 218Q319 208-23 253Z')
  c.save()
  c.translate(8,6)
  brush(c, '#482332')
  c.restore()
  brush(c, chalk)
  c.restore()
  caps(c, 'ORANGE FIZZ', 195, 439, 442, 66, bone, 15, .1)

  // A second run of paint further down the wall at loading-bay level.
  // The bottle's shoulder and the citrus label catch the same edge light.
  const glass = '#25464e', teal = '#599083'
  c.save()
  c.translate(118,732)
  c.rotate(-.268)
  ink(c,glass,'M34-72H265C335-72 319-29 388-29L491-21L509-25H528V25H509L491 21L388 29C319 29 335 72 265 72H34Q0 72 0 43V-43Q0-72 34-72')
  ink(c,teal,'M37 58Q-7-15 37-60H265Q306-60 329-28Q362-8 492-13L511 2L375 8Q330 16 313 38Q271 77 37 58')
  ink(c,chalk,'M13 31V-38Q13-64 42-64H259Q295-64 322-33L265-48H52Q20-47 13 31M321-37Q355-20 489-18L437-12Q351-9 321-37M507-18H519V12L513-10H507')
  for (const x of [34,48,62,300,312]) rect(c,glass,x,-37,5,77)
  rect(c,bone,84,-71,193,142)
  rect(c,red,91,-71,177,142)
  oval(c,bone,177,1,58)
  oval(c,honey,177,1,50)
  for (let i=0; i<8; ++i) {
    const a = i*Math.PI/4
    ink(c,bone,`M177 1l${50*Math.cos(a)} ${50*Math.sin(a)}`,5)
  }
  ink(c,bone,'M541-5Q609-23 670-19L570-9M557 9Q597 6 646 22L562 15')
  for (const [x,y,r] of [[557,-32,7],[610,-49,15],[652,-68,5],[592,38,9],[667,30,6]]) {
    oval(c,bone,x,y,r)
    oval(c,red,x+.8,y+.8,r*.57)
  }
  c.restore()
}

export function mica(c) {
  const red = '#a54737'
  // Gilded slab serifs over a missing lower coat of lampblack.
  rect(c, coal, 9, 10, 620, 524)
  rect(c, bone, 20, 19, 600, 7)
  caps(c, 'BROOKLYN', 211, 43, 227, 29, bone, 29)
  for (const x of [58,480]) {
    rect(c, bone, x, 53, 102, 3)
    oval(c, red, x + 51, 55, 11)
    oval(c, bone, x + 51, 55, 4)
  }
  for (const [off,col] of [[9,red],[0,chalk]]) {
    c.save()
    c.translate(off + 27, off + 93)
    ink(c,col,'M0 0H70L95 106L122 0H188V15H172V161H188V176H108V161H126V39L90 177H67L31 45V161H47V176H0V161H12V15H0Z')
    ink(c,col,'M201 0H279V15H263V161H279V176H201V161H216V15H201Z')
    ink(c,col,'M416 57H397C382-2 340-3 340 53V123C340 189 390 168 399 116H418Q414 180 355 180Q289 180 289 88Q289-4 354-4Q383-4 394 9L400 0H416Z')
    ink(c,col,'M414 176V161H428L473 0H521L562 161H576V176H494V161H512L503 123H459L450 161H469V176ZM464 104H499L481 32Z')
    c.restore()
  }
  caps(c, 'SIGNS', 31, 297, 576, 137, bone, 5)
  rect(c, red, 19, 458, 601, 62)
  caps(c, 'PAINTED TO LAST', 46, 469, 545, 39, chalk, 24)
}

export function dusk(c) {
  // The half-submerged skein gradually changes colour in its reflection.
  const indigo = '#292b49', lake = '#316276', pink = '#e57b68'
  oval(c, bone, 253, 174, 149)
  oval(c, indigo, 253, 174, 139)
  oval(c, pink, 254, 195, 116)
  for (let i = 0; i < 7; ++i) {
    c.save()
    c.translate(253, 163)
    c.rotate(i * .34 - 1.02)
    ink(c, bone, 'M0 0C-42-119 31-119 0 0Z', 5)
    c.restore()
  }
  rect(c, indigo, 19, 154, 468, 365)
  for (let i = 0; i < 5; ++i) {
    const w = 141 - i * i * 4
    rect(c, i < 2 ? pink : lake, 255 - w * .5 - 20 * (i%2), 160 + i * 7, w, 4)
  }
  caps(c, 'DUSK', 34, 215, 442, 131, pink, 6, 0, 4)
  caps(c, 'DUSK', 30, 211, 442, 131, chalk, 6, 0, 4)
  caps(c, 'DYES', 30, 365, 440, 135, chalk, 6)
}

export function whale(c) {
  const deep = '#274353', blue = '#478a96', red = '#ae4c38'
  // A steamship whale.
  oval(c, bone, 279, 209, 197, 169)
  ink(c, red, 'M238 128V53H291V132M317 131V70H361V131')
  rect(c, deep, 231, 49, 67, 15)
  rect(c, deep, 312, 69, 54, 12)
  ink(c, deep, 'M52 232C49 87 171 100 243 108Q420 128 467 202C515 145 407 123 393 88Q482 101 501 156Q513 91 571 107C523 169 539 211 471 248Q192 318 52 232')
  ink(c, blue, 'M84 187Q108 113 174 120Q123 129 84 187M72 225L170 222Q214 217 215 196C223 226 143 249 72 225')
  ink(c,bone,'M78 180Q97 112 184 116Q110 126 78 180M78 225Q161 231 199 216Q176 235 78 225')
  ink(c,blue,'M258 191L318 188L287 211M371 182Q428 196 467 218L429 211L440 221Q411 195 371 182')
  oval(c, bone, 190, 173, 15)
  oval(c, deep, 185, 169, 7)
  for (let i = 0; i < 7; ++i) oval(c, bone, 254+i*25, 149+i*i*1.35, 6)
  for (let i = 0; i < 3; ++i) {
    c.save()
    c.translate(i*7,235+i*18)
    ink(c, i === 1 ? blue : bone, 'M15 0Q250 27 549-4Q278 43 15 0')
    c.restore()
  }
  rect(c, deep, 9, 300, 558, 183)
  caps(c, 'WHALE', 19, 312, 538, 102, chalk, 8)
  caps(c, 'LINES', 160, 435, 261, 37, bone, 32)
  for(const x of [29,445]) for(let i=0; i<3; i++) rect(c, bone, x, 439 + 11*i, 104, 5)
  caps(c, 'FAST COASTAL FREIGHT', 28, 500, 524, 47, bone, 12)
}

export function gusset(c) {
  // An iron manufacturer's truss is the lintel over the lettering.
  ink(c,coal,'M90 95L209 38H466L580 95H90Z',9)
  ink(c,bone,'M90 91L209 34H466L580 91H90ZM166 91L209 34L250 91L294 34L337 91L380 34L424 91L466 34L508 91',6)
  for(let i=0;i<5;i++) oval(c,bone,166+85.5*i,91,7)
  for (const x of [21,524]) {
    rect(c, chalk, x, 139, 123, 7)
    rect(c, chalk, x, 157, 123, 3)
  }
  caps(c, 'BROOKLYN', 161, 124, 343, 45, bone, 36)
  caps(c, 'GUSSET BROS.', 18, 196, 637, 134, coal, 7)
  caps(c, 'GUSSET BROS.', 11, 188, 637, 134, bone, 7)
  rect(c, coal, 11, 351, 654, 115)
  caps(c, 'IRON WORKS', 23, 365, 631, 87, bone, 14)
  caps(c, 'STRUCTURAL STEEL', 83, 490, 519, 39, chalk, 30)
}

export function tailor(c) {
  const red = '#a1363b', gold = '#f8b258', lake = '#347877'
  // Two different pairs of stitches, a running stitch down each edge.
  for (let i=0;i<48;i++) {
    rect(c,gold,22,i*21+18,5,12)
    rect(c,gold,446,i*21+18,5,12)
  }
  ink(c,bone,'M295 79C319-17 422 1 417 104Q420 161 387 268',8)
  for (const [x,y,a,scale] of [[316,134,-.67,.91],[160,179,.16,1.2]]) {
    c.save()
    c.translate(x,y)
    c.rotate(a)
    c.scale(scale,scale)
    for(const [r,color] of [[94,coal],[86,bone],[71,red],[63,scale<1?lake:gold]]) oval(c,color,0,0,r)
    if (scale<1) {
      for (const u of [-1,1]) oval(c,coal,u*24,0,13)
      ink(c,bone,'M-24 0H24',8)
    } else {
      for (const u of [-1,1]) for (const v of [-1,1]) oval(c,coal,u*20,v*20,10)
      ink(c,red,'M-18-18L19 19M18-18L-19 19',7)
    }
    c.restore()
  }
  c.save()
  c.translate(22,331)
  c.rotate(-.086)
  rect(c,red,-9,-15,433,320)
  for(const [text,y] of [['ODD',0],['PAIR',158]]) {
    caps(c,text,12,y+9,371,133,coal,6,.12)
    caps(c,text,5,y,371,133,chalk,6,.12)
  }
  c.restore()
  caps(c,'BUTTONS',42,661,389,79,chalk,7)
  caps(c,'ALL SIZES',77,764,319,39,gold,21)
  // A dropped stitch leaves a long tail on the needle.
  ink(c,coal,'M49 984L370 821Q405 811 413 828Q424 851 389 855Z')
  ink(c,bone,'M49 975L371 816Q405 808 411 824Q422 840 388 850ZM361 841Q409 833 394 822Q387 819 361 841Z')
  ink(c,gold,'M387 832C467 935 364 1015 225 936C93 854 31 870 28 907Q27 954 127 877',7)
}

export function flour(c) {
  const red = '#b5412e', wheat = '#f3be68'
  rect(c,bone,15,16,355,506)
  rect(c,coal,31,30,324,478)
  for (let i=-2; i<=2; ++i) {
    c.save()
    c.translate(193,147)
    c.rotate(i*.4)
    rect(c,wheat,-3,-87,6,91)
    for (const d of [-1,1]) for (let k=0;k<4;k++) oval(c,wheat,d*9,-44-16*k,6,11,d*.7)
    oval(c,wheat,0,-99,7,13)
    c.restore()
  }
  caps(c,'NORTH',47,157,294,62,wheat,12)
  caps(c,'PIER',45,238,291,116,bone,9)
  rect(c,red,5,376,373,79)
  caps(c,'FLOUR',24,386,337,57,chalk,14)
  caps(c,'STONE GROUND',68,470,250,22,bone,18)
}
