import { caps, path, dot, rect, wash, glint } from './ink.js'

const cream='#ffefc2', butter='#ffcd70', ink='#241d38'

// A cat's cradle folded from a ferry timetable.
export function ferry(c) {
  const night='#37345d', dusk='#755681', water='#407695', salmon='#ed816b'
  rect(c,wash(c,0,0,0,300,night,'#575184',dusk),0,0,800,300)
  dot(c,wash(c,0,0,0,240,butter,salmon,'#c6556c'),183,148,131)
  path(c,dusk,'M1 54L90 59L-3 62M-2 69L145 70L-2 74M223 111L382 84L410 91')
  path(c,'#efa39a','M85 68L182 67L98 70M252 99L295 89L296 92M210 47L246 39L266 40')
  for(const [x,y,r] of [[31,33,6],[127,30,3],[59,104,11],[279,35,8],[330,65,6],[365,25,4],[312,134,15],[762,217,8]]) {
    glint(c,cream,x,y,r)
  }
  path(c,night,'M0 217L800 193V300H0')
  path(c,water,'M0 225L81 231L41 234L237 251L0 250M57 272L799 215V281L375 264')
  path(c,night,'M333 244L800 206V303L309 274L645 269L425 259L721 230')
  path(c,salmon,'M0 237L101 240L36 241L94 245L1 243M218 268L172 281L131 276M264 272L192 281L226 276M43 266L74 267L51 270')
  // Tail turns in a loose spiral behind the raised prow.
  path(c,ink,'M191 183C237 124 290 184 313 159C340 125 304 115 288 126C299 97 350 99 341 146Q333 189 268 191')
  path(c,dusk,'M299 117Q340 97 333 147Q331 109 299 117M209 168Q241 137 290 165Q244 152 209 168')
  path(c,ink,'M97 169Q108 86 175 80Q253 74 275 177L234 209L119 224')
  path(c,night,'M135 113Q198 37 256 142Q209 75 171 118L154 104L154 139Z')
  path(c,water,'M144 95Q208 50 247 121Q204 61 144 95')
  path(c,ink,'M85 175L75 96L124 122L190 83L179 135Q220 201 103 203')
  path(c,salmon,'M85 112L110 126L89 139M160 118L180 99L171 127M118 167L130 165Q128 173 124 173')
  path(c,butter,'M93 157Q106 166 116 153Q111 176 93 157M133 150Q145 160 161 144Q152 168 133 150')
  path(c,cream,'M103 174L44 171L100 177M108 179L36 197L113 182M154 167L216 140L156 169M149 173L220 164L155 176')
  path(c,'#db7271','M215 179Q242 137 258 177L236 176L234 182')
  path(c,cream,'M18 167L213 209L362 154L279 236L128 260')
  path(c,salmon,'M149 195L213 209L276 185L209 224M128 260L212 222L189 246M256 234L296 198L271 229')
  path(c,'#6e6988','M19 168L185 206L93 206M179 250L210 225L279 236M220 217L363 154L237 196')
  path(c,water,'M34 258L272 236L399 246L189 254L227 257M285 214L366 204L287 218')
  path(c,cream,'M290 230L435 215L303 231M95 235L45 226L83 235')
  dot(c,ink,112,190,20,13,-.32)
  dot(c,ink,158,196,19,14,-.16)
  path(c,dusk,'M107 196L110 189M114 197L117 189M153 203L154 196M160 204L161 197',2.6)
  // Typeset on an ascending line with two passes of ink in poor register.
  c.save()
  c.transform(1,-.063,0,1,352,54)
  for(const [dx,dy,col] of [[8,7,ink],[3,2,salmon],[0,0,cream]]) {
    caps(c,'DREAM',dx+26,dy,391,88,col,23,11)
    caps(c,'BOAT',dx+26,dy+100,357,91,col,23,12)
  }
  caps(c,'THE LAST FERRY HOME',27,208,375,20,butter,14,28)
  c.restore()
}

export function goldfin(c) {
  const sea='#214958', tide='#408886', mint='#99cfaf', vermilion='#bd4539', ochre='#df8140'
  rect(c,wash(c,0,0,112,299,sea,'#265467',tide),0,0,800,300)
  // Concentric ripples pass behind vermilion fins.
  for(let i=0;i<6;i++) {
    c.strokeStyle=i===1?mint:tide
    c.lineWidth=i===1?4:2
    c.beginPath()
    c.ellipse(236,258,109+50*i,9+8*i,-.05,0,Math.PI*2)
    c.stroke()
  }
  dot(c,'#af4241',243,146,124)
  dot(c,'#e96745',237,137,115)
  path(c,vermilion,'M65 197Q61 249 11 266Q63 274 81 244Q95 274 145 271Q93 246 86 201Z')
  path(c,butter,'M29 260Q72 226 67 196L78 210Q70 248 29 260M83 219Q100 254 124 264Q94 256 83 219')
  path(c,vermilion,'M89 113Q62 69 30 98Q71 29 152 53Q163 7 227 19L216 49Q265 8 303 46L269 57')
  path(c,butter,'M58 74Q87 52 127 63L116 75M115 74L94 47L129 65M151 60L174 32L166 57M181 47L212 28L199 52')
  path(c,wash(c,50,55,55,136,cream,butter,ochre),'M65 215Q32 94 128 54Q239 2 339 90L374 89L350 108L374 110Q332 183 236 162Q126 145 79 219')
  // Scale rows taper into solid bands of reflected sky at the back.
  for(let j=0;j<4;j++) for(let i=0;i<7-j;i++) {
    const x=80+i*19+j*12,y=152+j*12-i*17+i*i*1.63-j*7
    c.save()
    c.translate(x,y)
    c.rotate(-.9+i*.14)
    path(c,j%2?ochre:'#bd673c','M-4-9Q-18 0-5 11Q5 14 11 5Q-4 14-4-9')
    c.restore()
  }
  path(c,cream,'M84 164Q96 87 203 65Q100 72 84 164M74 202Q108 151 179 150Q108 148 74 202')
  path(c,ochre,'M232 53Q186 139 284 154Q212 132 232 53M248 62Q215 135 292 148Q234 130 248 62')
  path(c,sea,'M239 58Q189 132 290 155Q214 131 239 58')
  path(c,cream,'M239 47Q312 50 332 89Q308 63 239 47M268 69Q292 69 300 77L291 79M344 85L371 89L345 93')
  dot(c,sea,293,95,19)
  dot(c,cream,295,94,14)
  dot(c,ink,299,94,9)
  dot(c,butter,295,89,4)
  path(c,vermilion,'M217 122Q168 124 146 204Q219 185 217 122M266 150Q249 207 189 230L208 198L194 209L205 150')
  path(c,butter,'M166 190L208 135L192 164M214 205L255 157L227 197M207 185L234 163L211 194')
  path(c,cream,'M353 117C448 140 329 186 381 200M343 123Q360 156 331 177',3)
  for(const [x,y,r] of [[384,38,6],[36,149,9],[316,194,5],[314,231,8],[231,13,4],[759,61,15]]) {
    glint(c,cream,x,y,r)
  }
  rect(c,mint,414,67,346,2)
  caps(c,'BROOKLYN',412,26,291,32,mint,14,32)
  for(const [dx,dy,col] of [[7,8,sea],[1,1,cream]]) {
    caps(c,'GOLD',400+dx,79+dy,362,112,col,22,17)
    caps(c,'FIN',400+dx,204+dy,147,59,col,22,17)
  }
  rect(c,vermilion,562,207,200,52)
  caps(c,'FISH MARKET',570,218,182,29,cream,18,6)
}

// Long pink sweep of a skate across the floor, the laces coming undone.
export function skates(c) {
  const punch='#cf355a', cherry='#871d40', teal='#308687', mint='#adf1ce'
  rect(c,wash(c,44,228,20,-228,punch,'#f36264','#ffaf63'),0,0,800,300)
  path(c,cream,'M-4 277L800 110L813 246L4 280')
  path(c,cherry,'M-4 288L803 144V299H-4M268 198L800 7L800 25M170 208L761 4L752 4')
  path(c,ink,'M43 306L800 194L800 304M393 278L800 183L800 191')
  c.save()
  c.transform(1,-.055,0,1,18,32)
  for (const [dx,dy,col] of [[16,12,cherry],[10,7,teal],[0,0,cream]]) {
    caps(c,'ZIG',11+dx,dy,319,101,col,26,14,.27)
    caps(c,'ZAG',-6+dx,114+dy,380,99,col,26,13,.27)
  }
  path(c,cherry,'M-25 222L410 216L402 253L-25 259')
  caps(c,'FRIDAY NIGHT SKATE',10,228,375,20,cream,16,29)
  c.restore()
  c.save()
  c.translate(491,9)
  c.scale(.94,.94)
  c.rotate(-.101)
  // Deck with pressed steel trucks and a ribbed toe stop.
  path(c,ink,'M-29 196L218 223L205 244L156 243L151 260L139 262L138 240L31 229L22 243L8 241L5 225L-39 219')
  path(c,teal,'M-31 213L214 232L206 240L123 229L70 232L30 223L-23 221')
  path(c,cherry,'M-19 220L-27 241L-50 235L-43 213ZM-15 224L-28 252L-54 241L-50 231Z')
  for(const x of [23,172]) {
    const y=246+x*.099
    dot(c,ink,x+12,y-1,31)
    dot(c,punch,x,y,30)
    dot(c,cream,x,y,24)
    dot(c,cherry,x+2,y,18)
    dot(c,ink,x+3,y,11.5)
    dot(c,mint,x+3,y-1,5)
    path(c,cream,`M${x-22} ${y-16}q16 -20 39 -3q-23 -14 -39 3`)
  }
  // Boot upper, ankle roll and stitched suede panels.
  path(c,ink,'M83 69L65 25L97 8L121 43L211 55L224 183L218 231L-31 211Q-60 165 4 153L39 144Z')
  path(c,cream,'M90 73L76 29L94 17L119 52L212 61L216 185L215 213L-30 200Q-46 163 11 159L46 149Z')
  path(c,teal,'M106 76L193 86L209 192L199 210L8 193Q40 153 68 139')
  path(c,mint,'M199 88L213 188Q195 203 117 194L40 183L79 138L103 109Q132 91 199 88')
  path(c,punch,'M169 103L193 104L209 169L179 175Q180 147 169 103M41 183L162 119L110 167L161 151L122 186L11 192')
  path(c,cherry,'M96 56L215 65L207 79L96 66M193 176L218 166L215 214L155 211Q160 184 193 176M-35 192L-1 189L16 161Q-24 160-35 192')
  path(c,cream,'M-24 194L213 215L209 221L-28 204M41 183L145 134L105 174L139 162L119 184L47 187')
  for(let i=0;i<5;i++) {
    const x=48+i*13, y=152-i*16
    dot(c,ink,x+11,y+3,7)
    path(c,cherry,`M${x-8} ${y-10}l18 12`,7)
    path(c,cream,`M${x-9} ${y-11}l18 12`,3)
  }
  path(c,ink,'M121 74Q95 99 77 63C4 64 12 22 47 35Q81 49 79 66Q68 14 99 22C126 37 97 70 81 67C7 61 20 135 -61 61M80 66Q64 160 12 132Q-17 115-42 154',5)
  path(c,cream,'M76 63Q27 62 33 42M77 66Q4 64 18 132 -61 60',2)
  path(c,mint,'M163 58L214 48L208 62L161 66')
  c.restore()
  for(const [x,y,r] of [[338,156,15],[751,162,17],[704,227,7],[404,27,6],[370,73,21],[706,51,24],[687,105,6]]) {
    glint(c,butter,x,y,r)
  }
  path(c,cream,'M13 295L557 281L397 290M0 292L311 282L1 291M708 246L792 236L770 241')
}

function anemone(c,x,y,r,angle,top,base) {
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  c.scale(r/100,r/100)
  const shade=wash(c,0,-98,0,106,top,base)
  for(let j=0;j<6;j++) {
    c.rotate(Math.PI/3)
    path(c,shade,'M0 17Q-58-31-43-84Q-37-99-17-94Q4-105 24-93C80-105 42-11 0 17')
    path(c,base,'M-10 0L-26-67L-9-23L-9-73L2-36L21-81L7-33L31-61L3 4')
    path(c,'#ffeb9944','M-39-70Q-43-95-15-91Q-30-87-39-70')
  }
  dot(c,ink,0,0,27)
  for(let j=0;j<17;j++) {
    c.rotate(Math.PI*2/17)
    const a=28+3*Math.sin(j*4)
    rect(c,ink,-1,-a,2,14)
    dot(c,butter,0,-a,2,3)
  }
  dot(c,'#70526e',2,4,12)
  dot(c,ink,-1,2,9)
  c.restore()
}

export function garden(c) {
  const spruce='#21515e', jade='#5ba692', sage='#c6dca0', ruby='#ad3056', rose='#f28d8a'
  rect(c,wash(c,34,250,570,-15,'#27223c',spruce,'#498989'),0,0,800,300)
  path(c,spruce,'M0 298L800 182V300')
  path(c,jade,'M219 309Q387 229 434 253L491 272Q423 88 286 16Q430 70 488 175Q476 92 486 68L511 206Q544 102 521 8Q570 61 567 218Q626 133 800 84L657 216L800 184V300')
  path(c,sage,'M372 60Q478 129 504 256Q469 144 372 60M506 240L537 72L510 178M475 260Q417 248 375 268L473 265M719 156L800 125L756 161')
  dot(c,cream,606,174,127)
  dot(c,spruce,613,190,122)
  anemone(c,535,270,111,-.2,rose,ruby)
  anemone(c,734,225,87,.1,cream,'#d38a4c')
  anemone(c,672,85,135,-.24,butter,'#bf4749')
  anemone(c,516,114,65,.12,cream,'#de7c5a')
  path(c,spruce,'M380 268Q403 220 447 240Q496 264 518 296Q458 237 380 268M719 301Q707 262 656 257Q685 254 719 279Q699 192 581 150Q708 181 735 268Q733 215 810 164V303')
  path(c,jade,'M699 227Q641 165 602 163Q649 186 699 227M746 277L790 204L743 259M722 296L678 267L707 275')
  // A flourish from the L cradles the smaller lettering.
  c.save()
  c.transform(1,-.105,0,1,33,48)
  for(const [dx,dy,col] of [[4,5,ink],[0,0,butter]]) {
    c.save()
    c.translate(dx,dy)
    path(c,col,'M36 84Q50 59 68 20Q49 2 18 46Q46-14 81 2C98 10 95 29 80 53L64 84Q204 121 376 86Q239 143 51 100C11 141-37 76 36 84M26 95C4 90 5 111 26 95')
    path(c,col,'M97 69C109 33 159 8 159 35L164 29L180 29Q145 100 194 55L188 68Q150 112 139 76C124 98 85 100 97 69M122 65Q109 104 156 47Q152 20 122 65')
    path(c,col,'M187 37L201 20H192L200 13H206L217-2H242L234 13H259L252 21H228C195 79 205 89 258 44L253 59C179 126 163 85 202 26Z')
    path(c,col,'M245 55C269 2 343 28 278 57L263 61Q259 88 328 48L324 57Q226 121 245 55M266 53Q303 42 285 34Q276 35 266 53')
    c.restore()
  }
  caps(c,'BLOOM',-1,125,375,85,cream,12,15,.12)
  caps(c,'A GARDEN AFTER DARK',-3,224,379,17,sage,16,31)
  c.restore()
  for (const [x,y,r] of [[144,25,5],[377,61,16],[414,126,9],[440,46,5],[479,200,6],[628,218,9]]) glint(c,cream,x,y,r)
}
