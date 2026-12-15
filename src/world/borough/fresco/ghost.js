import { brush } from './ink.js'

// Signs in several generations of paint. Patches of transparent colour
// leave the mortar visible. Strong strokes are retouched on top.
const zinc='#ddd5b0', ivory='#f9e4b8', mustard='#dfa74f', rust='#994335', green='#32665f', tar='#342e38', navy='#384457'

export function tackle(c) {
  const {path,line,daub,slab,type}=brush(c)
  slab('#313c43a2',3,3,114,146)
  line(zinc,1.3,'M8 67V7H112V66M9 107V144H111V107')
  type(ivory,'HOOK & HAUL',13,12,94,14,1.4)
  line(tar,7,'M60 29V40M60 50V59Q60 68 70 70C100 73 94 115 65 107Q51 103 46 79')
  line(mustard,5,'M60 28V40M60 50V59Q60 68 70 70C100 73 94 115 65 107Q51 103 46 79')
  daub(tar,60,47,15)
  daub(zinc,60,47,13)
  daub(navy,60,47,9)
  daub(mustard,60,47,3)
  path(zinc,'M52 31L68 30L73 39L65 37M47 40L52 35L52 58L47 57')
  path(mustard,'M58 63Q50 73 37 70Q21 63 30 40L35 44L36 40Q30 59 40 61L58 55M55 59Q52 67 45 68Q54 67 55 59')
  path(ivory,'M27 56Q35 75 57 61Q33 83 27 56M33 42L41 46L32 57')
  // A new price stripe covers the lower portion of a second hook.
  slab(rust,1,76,118,37)
  type(tar,'HOISTS',7,82,108,28,.96)
  type(ivory,'HOISTS',5.5,80,108,28,.96)
  type(zinc,'EAST RIVER',13,117,94,11,2.4)
  type(mustard,'BROOKLYN N.Y.',14,132,92,7.5,4)
}

export function match(c) {
  const {path,line,slab,type,turn}=brush(c)
  slab('#b23d2b88',3,3,114,145)
  path(tar,'M6 5H114V29L6 36M6 129L113 117L114 146H6')
  type(ivory,'FIRST LIGHT',11,11,96,14,2)
  path(mustard,'M57 104Q10 85 43 58L51 44Q57 50 54 61Q64 57 73 27Q91 43 80 65L92 52Q117 101 57 104')
  path(rust,'M50 98Q34 85 53 65Q51 78 61 75L74 48Q82 64 72 78L91 71Q78 104 50 98')
  path(ivory,'M60 92Q55 85 67 72L65 84L75 76Q75 99 60 92')
  line(tar,9,'M25 70L79 133')
  line(zinc,5,'M25 70L79 133')
  path(tar,'M23 74Q3 42 33 64Q40 76 23 74')
  turn(8,105,-.14)
  type(tar,'TEN',3,2,96,26,2,.12)
  type(ivory,'TEN',0,0,96,26,2,.12)
  c.restore()
  type(ivory,'MATCHES',13,132,94,10,3.5)
}

export function snap(c) {
  const {path,line,daub,slab,type,turn}=brush(c)
  slab('#335e5f73',1,2,118,148)
  daub(rust,64,53,43)
  daub(mustard,59,52,43)
  for(let i=0;i<18;i++) {
    turn(59,52,i*Math.PI/9)
    slab(mustard,-4,-47,8,11)
    slab(rust,-4,-47,1,10)
    c.restore()
  }
  daub(green,59,52,39)
  daub(zinc,59,52,37)
  line(rust,1.7,'M29 51Q62 15 90 45M29 62Q48 83 88 58')
  // Looped S and descender are drawn as one broad brush stroke.
  turn(4,36,-.18,.91)
  const cursive='M26 24C55 1 7 16 31 38C46 55 0 75 0 54Q0 46 9 43C-1 63 33 56 18 40C-1 17 42 0 42 18Q42 26 29 29ZM32 57L44 30H52L50 35Q70 22 60 43Q55 54 67 44L64 50Q45 68 52 47Q60 31 48 43L40 57ZM62 46Q68 29 81 32L87 30Q70 62 87 48L84 55Q74 65 72 55Q55 65 62 46M68 46Q66 59 79 38Q75 33 68 46ZM82 76H73L94 32H101L99 35Q121 24 106 49Q96 64 89 56ZM92 51Q96 57 103 38Q101 33 92 51'
  path(green,cursive)
  c.translate(-1,-1.5)
  path(rust,cursive)
  c.restore()
  path(ivory,'M11 92Q46 104 109 79Q75 106 11 92')
  type(ivory,'TIN CAPS',9,104,101,26,1.8)
  type(mustard,'TIGHT SEALS',14,134,94,8.5,3.6)
}

export function kiln(c) {
  const {path,line,daub,slab,type,turn}=brush(c)
  path('#254e4db3','M2 149V57Q2 3 60 3Q118 3 118 57V149')
  line(zinc,1.8,'M7 144V56Q7 8 60 8Q113 8 113 56V144Z')
  path(zinc,'M46 16H74Q65 34 76 40Q109 57 77 81H43Q13 58 44 40Q54 33 46 16M83 43Q108 31 89 67L86 62Q98 44 87 48')
  line(green,2,'M49 23H71M40 44L80 44M34 53H86M39 73H81')
  for(let i=0;i<7;i++) {
    turn(40+6.8*i,48,0)
    path(green,'M-3-2L3-2L0 3')
    c.restore()
  }
  for(const side of [-1,1]) {
    turn(60+side*8,63,side*.4)
    for(let i=0;i<6;i++){
      c.rotate(Math.PI/3)
      daub(green,0,-5,1.9,3.6)
    }
    daub(rust,0,0,2.3)
    c.restore()
  }
  path(mustard,'M23 37L28 27L33 37L28 46M88 30L94 23L99 30L94 38')
  type(ivory,'ARCH KILN',13,87,94,16,1)
  type(mustard,'CHINA',13,106,94,25,1.2)
  type(zinc,'STONEWARE',13,134,94,6.5,4)
}

export function lace(c) {
  const {path,line,daub,slab,type,turn}=brush(c)
  slab('#76313a6d',4,0,112,152)
  for (const flip of [1,-1]) {
    turn(60,76,0,flip)
    line(ivory,1.7,'M-52-5Q-54-61 0-72Q54-61 52-5M-47-5Q-49-58 0-68Q49-58 47-5')
    for(let i=-4;i<5;i++) {
      turn(0,0,i*.217)
      path(zinc,'M-6-46Q0-72 6-46L4-34L0-41L-4-34M0-56L-2-46L0-43L2-46')
      daub(zinc,0,-31,1.7)
      c.restore()
    }
    c.restore()
  }
  slab('#4d3642e5',6,46,108,60)
  line(ivory,1.5,'M9 47H111M9 104H111')
  type(ivory,'RIVER',11,51,100,17,3.8)
  type(ivory,'LACE',11,71,100,29,1.25,.04)
  slab('#60323f',23,133,74,13)
  type(zinc,'MILLS',26,135,68,9,5)
}

export function tidings(c) {
  const {path,line,daub,slab,type,turn}=brush(c)
  slab('#efe2b6ab',2,2,116,148)
  line(tar,1.3,'M5 5H115V146H5Z')
  type(navy,'DAILY',34,9,52,10,4.2)
  slab(rust,9,13,20,1.4)
  slab(rust,91,13,20,1.4)
  // Outlined nameplate with a sliced shadow behind it.
  type(rust,'TIDINGS',10,24,103,24,1.4)
  type(tar,'TIDINGS',8,22,103,24,1.4)
  slab(navy,7,50,107,1)
  slab(navy,7,53,107,1.7)
  type(rust,'2',11,60,61,67,3)
  turn(88,80,.13)
  type(rust,'C',-12,-12,26,28)
  line(rust,2,'M1-17V20')
  c.restore()
  path(navy,'M77 109L111 103L109 117L79 127L85 116L77 120M72 105L108 99L99 105L72 108')
  path(zinc,'M81 110L107 107L97 110L104 111L87 114')
  type(tar,'LATE EDITION',10,131,100,10,1.9)
}

export function bindery(c) {
  const {path,line,slab,type,turn}=brush(c)
  slab('#345058a2',5,3,111,145)
  type(ivory,'DARROW',10,8,100,17,3)
  type(zinc,'& SONS',40,30,45,8,1.9)
  line(mustard,1.5,'M13 34H34M89 34H110')
  turn(55,73,-.13)
  path(rust,'M-40-25L-4-15L39-24L43 5L0 18L-41 11')
  path(zinc,'M-42-21L-3-25L0-12L35-26L39 5L-1 16L-37 8')
  path(green,'M-41-27L-5-22L-4-11L-11-16L-35-17M-1-8L18-27L30-27L22-24L9-9L26-16M-32-7L-5 2L-29-3M5 6L31-5L27-2')
  line(tar,2,'M-3-11L-1 15M-40-17L-38 7L0 16L40 5L37-22')
  path(mustard,'M-42-24L-35-27L-32 5L-40 11M0-9L17-30L24-29')
  c.restore()
  type(mustard,'BOOK',14,94,91,26,1.45)
  type(ivory,'BINDING',12,124,96,16,2.1)
}

export function litho(c) {
  const {line,slab,type}=brush(c)
  slab('#dcc4927a',3,3,114,145)
  type(tar,'LITHOGRAPHY',8,8,104,13,1.3)
  for(const [col,x,y] of [['#236778b8',4,29],['#b93341c4',12,27],['#e1b53e75',8,34]]) {
    type(col,'16',x,y,103,63,1)
  }
  line(tar,1,'M6 24H114M6 101H114M6 129H114')
  type(tar,'COLORS',8,105,104,21,1.4)
  type(rust,'PRINTED HERE',12,133,96,10,2)
}

export function lifts(c) {
  const {path,line,slab,type}=brush(c)
  slab('#25223873',5,4,110,144)
  path(rust,'M47 146V70H15L60 5L105 70H72V146')
  line(zinc,1.2,'M8 120V64L45 11H8V49M112 120V64L75 11H112V49')
  type(ivory,'UP',33,42,54,25)
  type(mustard,'& UP',16,72,86,29,1.3)
  type(ivory,'FREIGHT',12,106,96,10,3.7)
  slab(green,6,121,108,25)
  type(zinc,'LIFTS',11,124,98,19,2.5)
}

export function inkpot(c) {
  const {path,line,daub,slab,type}=brush(c)
  slab('#2622398d',3,3,114,145)
  line(mustard,1,'M7 29V8H113V29M7 111V144H113V111')
  type(ivory,'NIGHT',11,12,98,13,3.5)
  daub(mustard,60,64,34)
  path(navy,'M37 90L22 32L50 43L72 42L97 32L87 85L62 107L48 103')
  for (const x of [44,76]) {
    daub(zinc,x,63,15)
    daub(tar,x,63,11)
    daub(mustard,x,63,6)
    daub(zinc,x-2,61,1.6)
  }
  path(mustard,'M29 41L59 52L57 57L61 89L66 58L91 41L60 49M53 69L61 81L68 68')
  path(zinc,'M47 84L60 91L73 84L60 102')
  line(tar,1.8,'M60 92V103')
  daub(tar,60,93,2)
  type(ivory,'OWL',30,103,60,12.5,2.5)
  type(mustard,'INK',14,119,92,21,2.6)
}
