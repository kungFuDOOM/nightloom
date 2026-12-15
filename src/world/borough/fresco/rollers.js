import { brush } from './ink.js'

const tar='#191626', silver='#c1cdcb', mint='#58cea9', blue='#3678a2', pink='#e74474', white='#ffe9c2', mango='#ff9d29'

// Short pieces on stair cores and the backs of hoardings. Each has its
// own hand, pressure and speed. Sharp cut-ins are left for the brick.
export function kite(c) {
  const {path,line,daub,wash,star}=brush(c)
  path(blue,'M7 17L40 12L28 5L84 15L90 4L97 16L119 9L108 26L116 36L103 45L117 53L87 55L65 67L10 56L2 42L12 33')
  path(tar,'M7 56L15 34L8 18L23 16L39 11L45 15L52 8L55 18L85 18L108 11L110 24L90 32L112 31L105 42L87 44L114 52L76 56L63 52L39 61L19 50')
  path(wash(0,14,0,48,'#ffcf55',mango,'#dc5040'),'M8 51L19 29L15 21L22 18L27 25L45 15L29 33L41 54L20 39ZM33 33L49 18L55 26L41 47L42 35ZM51 18L83 21L79 26L70 28L60 49L46 51L58 30L51 33ZM67 49L83 25L78 19L106 14L103 20L88 27L82 35L104 33L81 41L103 49L71 48L84 53')
  path(white,'M15 41L24 31L21 32M34 30L49 20L44 25M55 21L73 22L66 24M85 20L98 17L95 19')
  line(tar,1.4,'M10 60L88 53L39 58M45 52V67M90 49V61')
  daub(white,93,7,2)
  star(white,22,17,7)
}

export function foam(c) {
  const {path,line,daub,star}=brush(c)
  for(const [x,y,r] of [[12,24,10],[22,21,16],[42,33,20],[63,35,25],[84,22,13],[98,37,20],[48,53,10],[76,50,14]])daub(pink,x,y,r)
  c.lineCap='round'
  c.lineJoin='round'
  const hand='M11 46L17 26Q20 11 34 18L17 27L29 31L17 32M40 23Q25 45 40 48Q55 46 50 26Q50 19 40 23M55 47L63 24Q69 16 72 47M59 38L69 36M80 44Q83 14 87 23L93 37L101 22L108 42'
  line(tar,14,hand)
  line(silver,9,hand)
  line(tar,1,'M11 42L17 26L27 21M42 29L39 41M64 32V29M86 32L92 42L97 36')
  path(white,'M14 23L23 13L30 16L23 17M42 46Q48 42 52 31L51 43M58 28L65 19L65 22M105 31L100 18L103 19')
  path(tar,'M10 58Q74 48 115 54L52 57L75 59L27 60')
  path(pink,'M28 53L30 68L31 54M86 56L87 64L89 56')
  for(const [x,y,r] of [[13,8,2],[6,16,1],[29,68,1.3],[100,56,2.2],[106,53,1.2]])daub(pink,x,y,r)
  star(white,109,36,6,.59)
}

export function halo(c) {
  const {path,line,daub,wash}=brush(c)
  const d='M10 62L28 10M6 26L42 19L22 56L41 47L96 23L111 16M37 50L62 19L49 58L70 44L85 7L63 52L101 40M96 28C108 11 73 51 93 47Q112 43 109 27L100 31'
  c.lineJoin='round';c.lineCap='round'
  line(tar,7,d)
  line(wash(0,14,0,37,white,mint),3.4,d)
  daub(tar,52,11,14,6,-.16)
  daub(mango,54,10,14,5,-.16)
  daub(tar,54,10,11,3,-.17)
  path(pink,'M9 55L101 48L84 52L104 50L93 56L82 55L76 66L78 54L25 63L26 57')
  path(tar,'M99 58L115 46L116 51L106 62L108 54')
  path(mint,'M26 38L27 52L28 36M63 46L65 51L65 46')
  daub(mint,27,53,1.17)
  daub(pink,17,61,1.2)
}

export function dive(c) {
  const {path,line,daub}=brush(c)
  path(tar,'M3 43L59 16L44 9Q84 8 99 35L119 44L95 47L80 64L27 37L37 51')
  path(mint,'M7 42L66 16L53 9L73 12L87 30L60 24L83 38L54 36L78 52L51 48L16 40')
  path(pink,'M7 43L70 40L77 52L61 49L89 58L80 62L49 47M98 40L115 44L94 44')
  path(blue,'M4 31L70 22L47 18M1 45L52 32L31 41M32 56L34 43L37 61')
  daub(mango,90,36,4.7)
  daub(tar,91,35,3)
  path(pink,'M56 46L57 61L59 47M65 51L66 59L67 51')
  daub(pink,57,63,1.1)
  line(mango,1.5,'M82 23L101 16M95 25L109 22M110 27L99 29')
}

export function feet(c) {
  const {path,line,daub}=brush(c)
  path(tar,'M8 55L9 36L42 29L51 13L69 23L106 7L102 26L82 38L73 61L22 64')
  path(white,'M61 30L110 8L89 23L108 18L87 31L108 26L77 43')
  path(blue,'M10 51L12 39L44 31L51 17L73 32L63 50L40 54L37 44L25 53')
  path(mint,'M11 49Q12 36 35 35L42 39L23 42L27 48M40 50L68 33L67 46')
  path(pink,'M34 34L53 17L60 27L42 39M9 53L24 58L71 49L73 58L24 62L12 59')
  for(let i=0;i<4;i++)line(white,1.5,`M${37+4*i} ${34-i*4}l8 6`)
  daub(white,60,34,3)
  line(tar,1.4,'M11 46L2 44M27 30L8 28M17 33L6 31M24 23L3 20')
}

export function eyes(c) {
  const {path,line,daub,star}=brush(c)
  for(const x of [31,80]) {
    daub(tar,x,35,27,24)
    daub(white,x,34,24,19)
    daub(blue,x+6,34,14)
    daub(tar,x+7,34,10)
    star(white,x+11,30,6)
  }
  path(tar,'M4 14L61 29L108 8L105 14L117 13L59 36L3 20L10 19M20 50L27 69L30 46M85 52L88 66L89 52')
  line(pink,2,'M13 12L56 23L113 5M64 30L109 13')
}

export function snail(c) {
  const {path,line,daub,slab}=brush(c)
  path(tar,'M10 58L95 47L102 29L114 35L99 62')
  path(mint,'M15 57L95 50L104 31L111 34L99 58')
  for(const x of [100,112]){
    line(tar,2.5,`M106 38L${x} 18`)
    daub(tar,x,17,5)
    daub(white,x+1,17,3)
    daub(tar,x+2,17,1.5)
  }
  daub(tar,59,41,30,22)
  daub(pink,58,40,27,20)
  line(tar,2.5,'M57 58C97 46 54 6 40 37C30 54 67 60 66 40Q64 28 54 35L53 40')
  path(tar,'M33 34V16H46V23L49 22V8L57 4L63 13H72V22H82V34L65 30L45 33')
  for(let i=0;i<6;i++)slab(mango,36+i*8,i%2?20:23,4,5)
  path(white,'M39 36L53 31L45 36M69 55L79 39L78 48')
  daub(mint,6,56,2.1)
  daub(mint,13,62,1.2)
  line(mint,1.5,'M5 62L23 65L74 64')
}

export function hello(c) {
  const {path,line,daub,star}=brush(c)
  const d='M41 68L36 53Q30 35 43 29L31 9Q30-1 43 5L59 27L74 4Q84-3 86 9L75 31Q89 37 83 46L74 62L74 66'
  path(tar,d);line(tar,5,d);path(mango,d)
  line(tar,3,'M41 30L57 42L65 38L81 46M36 45L46 39L61 52L65 42M45 55L49 49M60 56L73 40')
  path(white,'M39 11L56 29L49 26M69 24L80 5L79 14M70 52L76 45L75 53')
  daub(pink,60,60,4)
  star(pink,99,27,10,.6)
  star(white,15,33,8,.5)
}

export function fish(c) {
  const {path,line,daub,slab}=brush(c)
  slab(tar,13,16,86,44)
  path(pink,'M9 4Q38 12 35 27Q63 7 91 24L116 40L90 59Q61 66 30 42L4 57L15 34M56 17L70 7L78 16')
  path(white,'M89 26Q77 51 93 55Q68 41 89 26M10 15L31 28L15 25M31 36L16 46L23 37')
  daub(tar,96,37,5)
  daub(white,97,36,2.5)
  for(let i=0;i<4;i++)line(mango,2,`M${46+i*9} 25q-13 12 1 23`)
  line(tar,2,'M101 47L113 45')
  path(pink,'M39 44L42 58L43 44M77 57L79 69L81 56')
  daub(mango,41,61,1.2)
  daub(white,99,19,1.8)
  daub(white,103,11,2.2)
}

export function rain(c) {
  const {path,line,daub}=brush(c)
  for(const [x,y,r] of [[28,31,17],[50,23,19],[75,29,18],[89,34,13]]) {
    daub(tar,x,y,r+3)
    daub(silver,x,y,r)
  }
  path(silver,'M18 29L50 17L89 28L86 40L21 43')
  path(tar,'M30 27L51 30L47 36M62 30L82 28L63 37M55 28L56 40L49 38')
  path(mango,'M30 40L48 40L42 48L54 49L25 70L35 53L25 52')
  line(blue,3,'M63 47L56 61M80 49L72 65M95 47L89 57M24 54L16 61')
  path(white,'M13 27L21 17L32 16L22 21M32 24L48 8L62 12L49 13')
}
