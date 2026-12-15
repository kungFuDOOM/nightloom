import { brush } from './ink.js'

export function oriole(c) {
  const {path,line,daub,slab,wash,type,star}=brush(c)
  const ink='#191c34', cobalt='#353962', jade='#4a9599', iris='#655783', poppy='#dc3f52', flame='#fc7756', cream='#f6dda9'
  slab(cream,0,0,200,244)
  slab(wash(0,0,50,188,ink,cobalt,jade),3,3,194,238)
  // Night train, lit in strips. The sky behind the moon is doubled in
  // the water and the umbrella crosses from one world into the other.
  path(iris,'M3 50L190 15L43 49M18 77L162 54L27 80M68 99L197 67L197 78')
  daub(cream,133,54,40)
  path(iris,'M113 31Q143 10 166 42Q144 16 113 31M124 80L175 67L164 72')
  path(cobalt,'M3 66L190 41L154 49M74 64L196 48L152 58M5 96L132 73L30 96')
  path(jade,'M102 84L165 76L130 86M66 55L133 50L97 55M60 42L160 35L107 40')
  path(ink,'M3 3L54 3L3 54M197 43L171 75L197 58')
  type(cream,'ORIOLE',12,11,55,8,4)
  type(cream,'PICTURES',12,22,38,4.8,3)
  for (const [x,y,r] of [[31,60,5],[79,47,7],[88,79,3],[184,19,6],[93,21,2],[150,90,5],[29,35,2]]) star(cream,x,y,r,.52)
  path(cobalt,'M3 119L197 80L197 129L3 152')
  for(let i=0;i<21;i++) {
    const x=3+i*9, y=103-i*1.46+Math.cos(i*6.82)*13, h=131-y
    slab(i%4===2?cobalt:ink,x,y,10,h+3)
    if (i%4===1)slab(ink,x+5,y-13,.7,15)
    for (let j=0;j<4;j++)if((i*3+j*5)%9>4) slab((i+j)%3?cream:flame,x+3+j%2*3,y+2+(j>>1)*4,1.6,2)
  }
  path(cobalt,'M3 120L197 85V241H3')
  daub('#90bcb0',132,133,34)
  path(jade,'M90 129L153 120L189 121L103 129M37 148L160 137L141 142M110 108L196 112L150 113')
  path(ink,'M3 114L197 80V102L3 128M3 172L197 138V241H3')
  line(cream,1,'M3 113L197 79M87 117L180 105')
  for(let i=0;i<23;i++) {
    const y=116-i*1.45
    slab(i%7===2?iris:i%6===0?flame:cream,5+8.4*i,y,5,4)
  }
  path(flame,'M9 159L137 138L197 129L197 132L28 158M91 156L197 137V140')
  path(iris,'M39 142L154 124L96 136M118 151L188 137L173 142')
  // The scarlet umbrella, a wedge of moving coat and a foot above water.
  path(ink,'M63 81L75 91L69 100L76 109L74 121L91 145L69 143L68 157L81 163L64 161L62 144L56 145L46 160L51 162L35 165L42 159L44 144L32 144Q53 120 54 107L58 101Q46 96 52 87')
  path(poppy,'M64 86L71 89L68 95L65 95M67 104L69 115L76 135L68 133L60 109M55 108L43 137L57 125L53 138L61 125M55 95L72 97L45 103L25 101')
  line(ink,1.9,'M72 119Q77 117 76 113L52 52')
  path(poppy,'M20 98Q15 70 49 58Q78 48 101 72Q88 67 80 79Q65 75 53 88Q31 86 20 98')
  path(flame,'M23 89Q28 61 64 59Q31 62 23 89M60 59Q76 60 80 78Q72 64 60 59M51 85Q44 68 53 61Q49 70 51 85')
  path(cream,'M32 71L48 62L43 67M52 59L52 51L55 59')
  // Title set on the diagonal of the train. A small second crescent
  // bites the tail of the final S.
  c.save()
  c.transform(1,-.157,0,1,13,178)
  type(poppy,'TWIN',4,2,80,18,1.6,.15)
  type(cream,'TWIN',2,0,80,18,1.6,.15)
  type(flame,'MIDNIGHT SHOW',91,8,76,8,2)
  type(iris,'MOONS',2,24,170,35,1.4,.1)
  type(cream,'MOONS',0,21,170,35,1.4,.1)
  c.restore()
  path(poppy,'M90 230L196 213L196 216L135 224')
  star(cream,172,226,7,.63)
  star(cream,181,219,3,.64)
}

export function quartet(c) {
  const {path,line,daub,slab,wash,turn,type,star}=brush(c)
  const ink='#201c38', gold='#eda23d', butter='#ffda81', brass='#bc5332', wine='#872448', cyan='#5ec4bf', pink='#e64463'
  slab(ink,0,0,200,244)
  path(wash(0,0,33,194,wine,pink,brass),'M5 9L195 4L187 225L7 239')
  path(ink,'M0 73L92 86L115 239L21 240M38 0L134 71L128 2M179 0L72 145L196 61M125 211L200 116V244')
  path(cyan,'M123 118L194 55L142 108M130 89L167 4L180 4M71 64L2 45L5 30M66 93L3 104L63 97')
  daub(wine,133,101,54)
  daub(ink,134,102,46)
  for(let i=0;i<6;i++) {
    turn(134,102,.075*i)
    line(i===4?gold:brass,1.2,`M-${40-i*3} 0a${40-i*3} ${40-i*3} 0 1 1 ${26-i*3} ${38-i*3}`)
    c.restore()
  }
  daub(cyan,134,102,14)
  daub(ink,134,102,5)
  turn(15,33,-.075)
  type(butter,'THE QUARTET',0,-18,91,10,1.8)
  type(ink,'IN THE',3,4,61,20,1.3)
  type('#ffead4','IN THE',1,1,61,20,1.3)
  c.restore()
  // A brass horn, valves set at right angles to the bent tubing.
  turn(0,124,-.36)
  const slide='M15 5H139M92 5H48Q32 5 32 22Q32 37 49 37H124Q139 37 139 21Q139 5 123 5'
  line(ink,12,slide)
  line(gold,7.7,slide)
  line(butter,2,'M15 2H122Q135 2 139 15M32 21Q32 33 52 34H129M37 24Q32 10 46 9')
  path(brass,'M6 1L27 2L26 8L7 10M110 8Q142 4 163 38L162-40Q139 1 110 1')
  path(butter,'M8 0L26 2L21 4L9 5M110 1Q141 0 163-40L160-18Q145 3 114 5')
  path(gold,'M112 6L155 4L160 29L138 12')
  daub(ink,165,0,19,41)
  daub(gold,165,0,17,40)
  daub(brass,166,0,14,37)
  daub(ink,168,-3,11,34)
  path(butter,'M165 36Q139 4 158-33Q147 6 165 36')
  for(const x of [64,83,102]) {
    slab(ink,x-5,-15,10,61)
    slab(brass,x-4,-6,8,51)
    slab(gold,x-4,-6,5,50)
    slab(butter,x-4,-6,2,48)
    slab(gold,x-2,-16,4,10)
    daub(gold,x,-16,7,2.5)
    slab(butter,x-6,-17,11,1)
    slab(butter,x-7,-4,13,2)
    slab(butter,x-7,38,13,2)
  }
  // A hand just behind the bell.
  path(ink,'M30 82L37 35L24 8Q25-8 34-15L57-32Q69-38 74-18L63-16L59-20L46-4L54 7L66-5Q77-4 69 14L82 9Q91 11 81 26L91 24Q100 28 86 43L69 55L71 92')
  path(wine,'M37 43L30 12L40 2L44 7L51 11L64 1L48 21L63 16L51 30L68 22L58 35L74 31L49 51')
  path(pink,'M27 8L29-7L60-30L66-27L50-22L35-5L33 5M53 16L65-2L69 1L61 7M64 20L77 11L79 14M71 33L85 26L86 31')
  c.restore()
  path(cyan,'M16 173L114 155L196 140L182 197L11 226')
  turn(14,175,-.184)
  type(ink,'POCKET',2,7,163,41,.9,.08)
  type(butter,'POCKET',0,4,162,41,.9,.08)
  c.restore()
  type(butter,'A JAZZ REVUE',75,220,106,11,3)
  for(const [x,y,s] of [[42,79,8],[144,39,6],[118,118,9],[177,121,3],[193,19,5],[38,231,4],[12,148,4]]) star(butter,x,y,s,.6)
}

// The last sheet on a roll is coming loose. Its corners repeat the
// torn paper that the paste-up crew used under the lettering.
export function extra(c) {
  const {path,line,daub,slab,wash,turn,type}=brush(c)
  const ink='#262338', spruce='#204e56', green='#3b877e', mint='#95c6a4', paper='#ebd6ab', red='#d54c42', butter='#ed9742'
  path(wash(0,0,0,228,spruce,green,ink),'M10 62L80 35L64 57L183 9L180 157L194 127L173 224L46 238L13 190')
  daub(red,96,120,82)
  path(butter,'M37 39L10 4L49 31L50 8L59 35M39 108L1 96L20 95L8 82L31 93M159 106L194 77L185 95L194 97L167 112')
  path(paper,'M100 20Q135 40 183 4Q172 47 185 89L166 126L54 127L54 35')
  path('#bc977c','M105 28Q158 37 183 4L171 38L172 61L166 41M133 94L170 79L164 104L155 117L112 122')
  path(paper,'M28 13L99 9L168 58L138 95L47 126L49 64')
  path(mint,'M28 13L49 64L44 32L76 12M41 103L57 85L45 117')
  turn(41,48,-.19)
  type(red,'EXTRA',3,2,112,29,1.6,.16)
  type(ink,'EXTRA',0,0,112,29,1.6,.16)
  slab(red,0,35,116,2)
  for(let i=0;i<6;i++) {
    slab(ink,0,40+i*4,30+(i%2?3:0),1.75)
    slab(spruce,40,40+i*4,27+i*1.3,1.75)
    slab(ink,76,40+i*4,30+(i%3?5:0),1.75)
  }
  c.restore()
  daub(ink,105,193,90,32,-.031)
  path(green,'M24 127Q53 118 154 117L182 195L160 209L36 207L17 195')
  path(ink,'M27 109L174 107L171 121L178 184L23 188')
  path(mint,'M27 105L172 102L172 108L26 112M24 130L41 119L33 170L24 180M165 119L170 120L177 186')
  line(ink,8,'M12 117L189 113')
  for(const x of [17,182]) {
    slab(ink,x-4,103,8,21)
    slab(red,x-2,105,2,13)
  }
  daub(red,100,143,40,20)
  for(let i=0;i<15;i++) {
    turn(100,160,i*.158-1.08)
    slab(butter,-1,-35,1.8,34)
    c.restore()
  }
  path(mint,'M27 128L61 126Q70 143 99 144Q129 144 139 126L169 124L173 184L26 184')
  path(green,'M27 130L61 128Q77 151 102 150Q131 149 139 129L169 126L173 184L28 184')
  daub(ink,49,139,7)
  daub(butter,49,137,4)
  type(paper,'PICA',85,152,32,5,3)
  path(ink,'M38 158L163 158L175 196L22 196')
  for(let j=0;j<3;j++)for(let i=0;i<10+j;i++) {
    const x=44+12.2*i-6*j, y=164+10.5*j
    daub(j===1&&i===0?red:paper,x,y,4.5,3.3)
    daub(spruce,x,y-.3,3.65,2.58)
    slab(mint,x-1,y-.8,1.85,1.3)
  }
  path(ink,'M36 199L153 198L163 205L40 206')
  slab(red,64,192,75,4)
  slab(butter,66,192,71,1)
  // Keys jump out of alignment on the pavement.
  for(const [x,y,r,ch] of [[24,49,13,'A'],[148,17,13,'Z'],[171,228,10,'?'],[34,224,12,'B'],[61,233,7,'I'],[181,47,7,'!']]) {
    turn(x,y,(x%5-2)*.26,r/10)
    daub(ink,0,2,10)
    daub(paper,0,0,10)
    daub(spruce,0,0,8.5)
    type(paper,ch,-3.4,-5,7,9.6)
    c.restore()
  }
}
