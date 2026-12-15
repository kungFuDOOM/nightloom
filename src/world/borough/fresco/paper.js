import { brush } from './ink.js'

// Broad strokes, simple values and one joke per board. Readable from
// the opposite platform even with a few letters lost to the ironwork.
const ink='#231f37', ivory='#ffe7b8', gold='#ffbf53', mint='#a8e3bf', brick='#b83737'

export function pies(c) {
  const {path,line,daub,slab,wash,turn,type,star}=brush(c)
  const red='#eb4337', raisin='#7e1d38'
  slab(wash(30,4,158,74,raisin,red,'#f78d3e'),-3,-3,254,102)
  path(raisin,'M-4 78L255 35V99H-4M68-3L250 12L139 7')
  path(red,'M0 99L254 54L202 86L225 87L212 99')
  turn(10,20,-.108)
  type(ink,'POCKET',2,2,116,24,.91,.16)
  type(ivory,'POCKET',0,0,116,24,.91,.16)
  type(ink,'PIES',0,29,91,37,1,.15)
  type(gold,'PIES',-2,26,91,37,1,.15)
  c.restore()
  star(gold,116,55,9)
  star(ivory,104,72,4)
  type(ivory,'PIPING HOT',9,83,93,8.4,4)
  daub(ink,184,81,54,8,-.068)
  // Flaky crust, bitten on the right. Little crumbs hit the paper.
  turn(126,65,-.22)
  path(ink,'M-6 14Q3-34 33-36Q67-43 97-20L101-13L97-8L106-4L104 2L111 10Q99 25 76 26L1 22')
  path('#d36b33','M-4 13Q11-37 37-34Q68-38 99-17L90-11L104-4L99 4L109 11L95 21L6 20')
  path(gold,'M0 8Q20-46 71-27L91-19L67-12L79-9L62-3L79 3L37 9L56 5L21 10')
  path(ivory,'M10-4L31-24L44-30L53-27L33-21L21-12M40-14L59-24L50-13M59-16L74-20L71-16M4 13L83 6L43 14')
  path(raisin,'M68-7Q75-15 92-15L105-4L98-1L100 8Q97 20 92 19L85 8L72 6')
  daub(red,87,-4,7)
  daub(brick,76,-3,4)
  daub(ivory,87,-7,2.3)
  for(let i=0;i<9;i++)line(raisin,1.5,`M${i*9+6} 17l3-3`)
  c.restore()
  daub(gold,232,65,3.2,1.8)
  daub(gold,219,73,2,1.4)
  daub(ivory,224,79,2.7,1.3)
  path(ivory,'M153 33C172 19 135 23 158 6Q152 16 162 18Q177 24 153 33M172 19Q179 9 173 3Q188 8 172 19M141 29Q129 23 144 16L138 23')
}

export function radio(c) {
  const {path,line,daub,slab,wash,turn,type}=brush(c)
  const iris='#644585', plum='#561d52', punch='#ee426c', blush='#ff9c87'
  slab(wash(10,6,195,65,iris,plum,ink),-3,-3,254,102)
  for(let j=0;j<31;j++) {
    const h=8+Math.sin(j*.68)*10+Math.abs(Math.cos(j*1.18)*24)
    slab('#dd40774f',j*8,51-h,4,h*2)
  }
  daub(punch,52,49,43)
  line(ink,9,'M17 54Q14 10 49 9Q88 5 91 43')
  line(mint,3,'M13 54Q10 9 49 5Q88 1 94 39')
  path(ink,'M53 29Q53 18 72 15L65 29L74 29L62 40L36 43L19 30L31 29L27 20L48 29L45 18')
  path(mint,'M52 36L44 25L53 30L65 20L59 32L66 30L61 37M31 32L41 34L39 37')
  for(let j=0;j<4;j++)for(let i=0;i<4-j;i++) {
    const x=31+(j*.47+i)*14, y=40+j*12+Math.sin(i*2)*3
    daub(plum,x,y,10)
    daub(j%2?punch:'#d42d55',x,y-2,8)
    daub(blush,x-2,y-5,3.1,1.7,-.29)
  }
  for(const [x,y] of [[18,55],[88,48]]) {
    turn(x,y,-.16)
    daub(ink,0,0,11,19)
    daub(iris,0,-2,7,14)
    slab(mint,-4,-10,3,19)
    c.restore()
  }
  line(mint,2,'M86 65Q83 99 112 82Q124 71 113 65Q100 70 122 98')
  type(punch,'BERRY',108,16,134,32,.82)
  type(ivory,'BERRY',105,13,134,32,.82)
  type(mint,'FM',128,51,68,34,1.1)
  type(blush,'LIVE',202,52,38,14,1.6)
  type(blush,'LOCAL',202,70,38,13,1.6)
}

export function taxi(c) {
  const {path,line,daub,slab,wash,turn,type}=brush(c)
  const tide='#277a8b', copper='#c4542f', jade='#318580'
  slab(wash(0,0,0,94,mint,ivory,gold),-3,-3,254,102)
  path(tide,'M-2 64L248 51V98H-2')
  path(ink,'M-2 87L73 66L42 76L107 81L135 67L119 87L249 68L251 99H-2')
  path(ink,'M11 57L113 47L97 80L34 85')
  path(gold,'M13 59L110 50L98 69L33 80')
  path(jade,'M27 63L85 56L73 64L40 71')
  line(ink,4.2,'M32 55L31 32L16 18M48 53L45 27')
  path(ink,'M11 20L49 16L54 25L25 30')
  slab(gold,21,20,25,3)
  daub(ink,30,65,8)
  daub(tide,30,65,4.5)
  daub(ink,89,58,7)
  daub(copper,89,58,4)
  // The skipper has discovered a very strong headwind.
  path(ink,'M48 51L54 30L29 38L35 31L25 32Q44 13 69 20Q80 22 84 31L99 29Q106 46 84 45L76 52')
  path(copper,'M55 51L58 29Q57 22 71 22L84 33L72 38L71 51')
  path(ivory,'M64 23L70 24L78 36L97 31Q101 43 81 43L73 50L65 40')
  path(ink,'M38 21L42 14L47 9L73 11L79 17L86 17L85 20L55 24')
  path(ivory,'M40 19L48 10L73 12L77 16L56 20')
  daub(ink,74,29,2.7)
  daub(ink,96,32,4.5,3.3,-.23)
  path(ink,'M82 38L91 36Q88 43 82 38')
  path(ivory,'M3 69L58 82L34 82L51 94L13 81L30 83M90 79L132 46L109 74L122 72M67 88L98 81L87 87')
  turn(133,10,-.049)
  type(ink,'RIVER',0,2,106,31,.96,.09)
  type(ink,'TAXI',0,38,98,38,.95,.1)
  type(gold,'TAXI',-2,35,97,38,.95,.1)
  c.restore()
  for(let i=0;i<11;i++)slab(ivory,130+i*10,i%2?88:84,10,4)
}

export function drift(c) {
  const {path,line,daub,slab,wash,turn,type,star}=brush(c)
  const plum='#632b59', sky='#6db4bb', silk='#f6e6d3', dusk='#ed7874', midnight='#29304a'
  slab(wash(0,97,220,-68,midnight,plum,dusk),-3,-3,254,102)
  daub(wash(170,0,0,95,'#ffe0a2',dusk,plum),192,47,59)
  path(midnight,'M1 78Q172 87 249 53V99H0M144 19L242 21L197 22')
  path(sky,'M100 92L211 81L249 82L208 86M221 66L248 62L246 66M2 93L35 94L9 96')
  path(plum,'M181 32L250 24V28M230 44L196 46L236 40')
  path(midnight,'M165 77L168 37L182 27L180 11L205 10L201 27L214 34L217 79')
  path(sky,'M167 72L171 37L188 27L200 31L210 38L213 75L183 79')
  path(mint,'M170 64L171 42L177 33L177 56L202 34L213 39L205 71L186 76L174 76')
  path(midnight,'M170 73L180 63L202 43L200 60L212 59L210 72L184 76')
  path(dusk,'M179 69L197 42L201 45L183 71M199 65L210 66L201 72')
  slab(ink,180,10,26,11)
  slab(silk,179,10,26,2)
  slab(gold,184,23,17,3)
  line(silk,1,'M179 34L206 37L210 70L178 73Z')
  path(silk,'M186 61Q192 37 206 48Q197 51 189 62')
  // A splash forms the D, the tail of the f trails into its reflection.
  turn(4,17,-.08,1.06)
  const hand='M8 48Q24 11 27 10L34 7Q33 12 15 46C47 53 67-16 16 14Q4 23 15 23L12 27Q-8 28 12 11C69-22 64 54 14 50L8 58H3L6 51L0 50M40 50Q50 40 55 30L59 20H67L62 30Q80 8 70 28L65 30Q71 20 58 37L51 51M68 46L82 24H89L77 44L90 38L89 42Q63 61 68 46M84 15L88 10L93 12L90 17ZM85 50Q105 1 113 3Q126 0 114 13L111 12Q118 0 106 17L102 25L115 24L113 28L101 29L92 48Q85 67 54 61L50 57Q78 67 85 50M110 40L116 28H111L114 24H118L128 9H136L127 24L139 24L137 28H125C103 65 134 37 140 33L139 38Q106 68 110 40'
  path(plum,hand)
  c.translate(0,-1)
  path(silk,hand)
  c.restore()
  type(mint,'SEA SALT PERFUME',24,79,118,7,4.2)
  for(const [x,y,r] of [[64,11,3],[220,37,9],[174,63,4],[157,17,5],[99,65,3]])star(silk,x,y,r,.64)
}

export function pigeon(c) {
  const {path,line,daub,slab,wash,turn,type}=brush(c)
  const blue='#344664', green='#347e74', grey='#888b9a'
  slab(wash(16,92,131,-65,'#e97937',gold,'#ffe192'),-3,-3,254,102)
  path(ink,'M-5 71L255 61L253 83L-4 98')
  type(brick,'LOST?',11,14,128,49,.87)
  type(ink,'LOST?',9,12,127,49,.87)
  turn(10,73,-.048)
  type(ivory,'ASK A PIGEON',0,0,119,16,2)
  c.restore()
  // Neck ruff shades from petrol blue to bottle green.
  path(ink,'M149 99Q146 77 165 62L169 49L155 39L165 31Q171 1 191 7Q214 7 213 39L242 71L252 97')
  path(blue,'M153 98Q149 77 169 60L169 35Q170 6 192 9Q215 12 207 40L240 75L242 101')
  path(green,'M170 45L195 35L188 41L208 37L213 47L194 52L201 54L171 62L174 57L166 56')
  path(grey,'M175 68Q190 71 207 57Q231 66 246 94L163 101M173 16Q193 2 206 19Q188 9 173 16')
  daub(gold,181,27,7)
  daub(ink,180,27,4)
  daub(ivory,179,25,1)
  path(brick,'M168 31L146 41L168 40')
  path(ivory,'M168 31L151 37L167 36')
  // A map upside down under one wing.
  path(ink,'M130 52L151 43L161 50L182 48L192 100L137 98')
  path(ivory,'M133 53L151 46L161 53L181 51L189 96L140 98')
  path(mint,'M151 46L161 52L167 98L156 96M137 73L152 61L157 98L142 95M164 62L181 55L184 75')
  line(brick,2,'M141 62L150 58L158 72L176 68L179 85L164 80')
  line(ink,2,'M144 79L151 84M151 77L145 86')
  path(blue,'M210 61Q227 71 210 88L180 96L176 91L171 88L169 83L192 78L176 77')
  path(grey,'M201 70L177 79L204 73M187 84L209 77L201 83')
  type(ink,'?',220,8,13,19)
  type(ink,'?',236,22,7,12)
}

export function jam(c) {
  const {path,line,daub,slab,turn,type}=brush(c)
  const pink='#e43964', blue='#21a0b0', ochre='#f8be37'
  slab(ivory,-3,-3,254,102)
  path(blue,'M-2 12L132 3L96 41L193 9L246 97L106 72L4 98')
  path(pink,'M-3 43L150 7L238 98L151 42L39 97M23 0L62-4L101 23')
  // A wide ink roller, paint drops and the screw head.
  turn(38,42,-.58)
  path(ink,'M-8 6L2 9L8 68L-16 69')
  line(ink,4.2,'M-22-8L-24 11H26L24-8')
  slab(ochre,-24,-26,51,28)
  slab(ink,-24,-26,50,7)
  daub(ink,-24,-12,7,14)
  daub(ivory,-24,-12,4)
  slab(pink,9,-27,6,25)
  slab(blue,-14,-27,3,26)
  c.restore()
  for (const [x,y,r] of [[8,58,4],[61,60,8],[14,75,5],[26,88,3],[75,15,9],[70,28,3]])daub(ink,x,y,r,r*.48,-.3)
  turn(82,16,-.043)
  type(ivory,'INK',2,1,59,43,.8,.1)
  type(ink,'INK',0,0,59,43,.8,.09)
  type(ivory,'JAM',64,1,84,45,.8,.15)
  type(ink,'JAM',62,0,84,45,.8,.15)
  slab(ink,-3,49,148,19)
  type(ivory,'LIVE LETTERPRESS',2,53,138,10.5,2.6)
  c.restore()
}

export function earth(c) {
  const {path,line,daub,slab,wash,turn,type,star}=brush(c)
  const pink='#ef4875', plum='#592b5b', tide='#2f7eaa', blue='#4ed2cd'
  slab(wash(88,12,133,48,plum,ink,'#294482'),-3,-3,254,102)
  path(pink,'M0 12L248 56L248 65L1 27M146 55L-1 74L-1 60')
  daub(tide,51,50,34)
  path(blue,'M18 50Q21 17 52 16L46 25L59 29L34 35L37 51L30 54M84 43L69 35L61 42L58 62L75 58L84 51M41 66L52 57L50 73L44 79')
  line(ivory,2.5,'M16 47Q16 18 47 15M74 74Q82 68 83 59')
  turn(53,45,-.55)
  path(ink,'M-51-4Q-48-32 0-30Q45-31 52-7Q52 1 27 1L19-13Q-3-22-20-11L-27 1Q-47 1-51-4')
  path(pink,'M-49-5Q-45-27 0-27Q45-27 49-6L28-2L22-15Q2-25-23-14L-28-2')
  path(ivory,'M-40-16Q-10-39 31-18Q3-29-40-16M-46-12L-33-6L-42-7')
  c.restore()
  c.lineCap='round'
  for(let j=0;j<7;j++)line(pink,2.6,`M${78+j*4} ${9+j*7}q14 11 6 16q-8 1-8-9`)
  type(ink,'HELLO',119,15,117,25,2)
  type(ivory,'HELLO',116,13,117,25,2)
  type(ink,'EARTH',102,44,135,39,1.2,.08)
  type(blue,'EARTH',99,41,135,39,1.2,.08)
  for (const [x,y,r] of [[8,28,6],[96,84,7],[23,78,3],[73,56,4],[196,89,4],[152,8,3]])star(ivory,x,y,r,.72)
}

export function hours(c) {
  const {path,line,daub,slab,wash,turn,type,star}=brush(c)
  const black='#191929', navy='#19343e', brass='#bc8551'
  slab(wash(0,2,200,91,black,navy,black),-3,-3,254,102)
  for (const side of [-1,1]) {
    turn(124,48,0,side)
    line(brass,.94,'M-123-46H122V46M-116-42H114V40M-104-46L-124-28M-98-46L-124-22')
    c.restore()
  }
  type(ivory,'ORRA',24,30,105,31,4.3)
  type(brass,'THE SMALL HOURS',27,67,100,6.5,5)
  // Gold case and hands on a nearly black face.
  turn(187,48,.38)
  slab(brass,-15,-65,31,130)
  slab(ink,-12,-65,25,130)
  for(let i=-10;i<=10;i++)slab(brass,-13,i*6,26,1.5)
  daub(brass,0,0,33)
  daub(ivory,-1,-1,31.5)
  daub(black,0,0,29)
  for(let i=0;i<12;i++) {
    c.rotate(Math.PI/6)
    slab(i%3?brass:ivory,-.7,20,1.4,7)
  }
  path(ivory,'M-16 11L-2-2L9-23L1 2M-4-3L3 0L12 12')
  daub(brass,0,0,2.6)
  c.restore()
  star(ivory,212,26,10,.56)
  star(gold,150,65,5,.68)
}

export function spin(c) {
  const {path,line,daub,slab,wash,turn,type,star}=brush(c)
  const aqua='#0b9581', fuchsia='#e63363'
  slab(wash(2,16,215,60,aqua,mint,'#fff18a'),-3,-3,254,102)
  path(aqua,'M1 87L253 61L191 91L30 100')
  daub(ink,171,86,36,4)
  // A tin top with a brass tip. Curving motion lines almost lift it off
  // the roof, leaving just a narrow shadow.
  turn(177,40,.21)
  daub(aqua,0,-12,44,16)
  path(ink,'M-44-1Q0-44 44-1L12 34L1 50L-12 34')
  path(fuchsia,'M-41-1Q0-38 41-1L0 39')
  path(ink,'M-35 4Q0 12 35 2L28 13Q0 21-29 11')
  path(ivory,'M-30-7Q0-28 32-6L18-3L-8-8L-18-4M-24 16Q0 24 24 15L20 20L1 29')
  daub(gold,0,0,6)
  slab(ink,-4,-30,8,24)
  daub(ink,0,-30,10,4)
  slab(gold,-2,-28,2,20)
  line(fuchsia,2,'M35-8C95 9 14 35-57 12C-83 4-67-10-50-12')
  line(ink,1.4,'M-29 24Q8 35 49 19M-30-25Q-71-20-69-10')
  c.restore()
  turn(9,17,-.087)
  type(ink,'GIVE IT A',8,1,89,13,3,.06)
  type(fuchsia,'SPIN',2,22,97,44,.93,.13)
  type(ivory,'SPIN',-1,19,97,44,.93,.13)
  c.restore()
  star(ivory,113,22,9)
  star(ivory,231,78,11,.63)
}

export function weekend(c) {
  const {path,line,daub,slab,wash,turn,type}=brush(c)
  const plum='#613c65', rust='#af4a2e', salmon='#f88372', sand='#f9b462'
  slab(wash(0,92,60,-91,plum,salmon,sand),-3,-3,254,102)
  daub(ivory,189,44,39)
  path(rust,'M5 52L248 24L199 33M63 65L249 38L190 49')
  path(plum,'M-3 71L240 49L251 56L252 101L-3 97')
  // A hound stretches the entire length of the bench.
  path(ink,'M26 67Q11 61 19 48Q10 67 43 56L176 46Q219 23 221 59Q244 53 246 62L230 72Q189 70 169 66L76 77L22 81')
  path(rust,'M32 64Q39 53 61 56L173 49L183 58L55 70L37 75M198 58L195 47Q223 31 220 64L238 62L234 69L206 67')
  path(ink,'M211 54Q217 56 220 53Q215 62 211 54M180 60C169 94 211 92 203 58')
  path(salmon,'M209 43L217 50L220 58L215 47M184 68Q179 83 192 79Q177 89 184 68')
  path(ivory,'M228 63L238 62L236 67L219 67M13 72Q23 64 35 74L66 74L44 80L11 78M155 66L166 72L206 71L206 79L149 76')
  daub(ink,236,62,6,3.5,-.22)
  line(sand,1.7,'M146 54L170 52M63 59L141 54')
  turn(6,12,-.055)
  type(ink,'A VERY LONG',1,1,103,13,2.8)
  type(ink,'WEEKEND',0,18,144,27,.91)
  type(ivory,'WEEKEND',-1,16,144,26,.91)
  c.restore()
  slab(salmon,173,50,3,20)
  type(ink,'Z',165,23,9,10)
  type(ink,'Z',177,16,12,13)
  type(ink,'Z',192,6,16,17)
}
