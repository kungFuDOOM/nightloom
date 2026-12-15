import { caps, ink, oval, rect } from './letter.js'

const cream = '#ffe3ac', inkBlue = '#202443', vermilion = '#bb473c'

export function wick(c) {
  // A single light and its reflection on the channel.
  const sea = '#286475', amber = '#efac54'
  c.save()
  c.translate(0,148)
  oval(c,cream,275,248,233)
  oval(c,sea,275,248,221)
  oval(c,inkBlue,275,248,202)
  ink(c,cream,'M279 148L5 50L2 162M279 148L545 78L547 214')
  ink(c,amber,'M279 148L7 67L6 123M279 148L544 100L544 144')
  ink(c,cream,'M204 361L238 184H312L340 373Z')
  ink(c,sea,'M307 338L282 194H314L346 373Z')
  ink(c,vermilion,'M232 212L317 254L324 299L224 254Z')
  ink(c,inkBlue,'M216 307L306 318L332 366H188Z')
  rect(c,vermilion,236,105,79,77)
  rect(c,cream,249,117,53,53)
  rect(c,inkBlue,270,111,9,63)
  rect(c,inkBlue,211,173,128,13)
  rect(c,amber,209,184,131,7)
  ink(c,inkBlue,'M212 108L266 69L275 35L281 69L337 108Z')
  for(const x of [214,334]) rect(c,cream,x,151,4,24)
  rect(c,cream,212,150,127,4)
  for(let i=0; i<4; i++) {
    c.save()
    c.translate(5*i,318+20*i)
    ink(c,i%2?sea:cream,'M9 4Q74-17 136 1Q183 13 276-5Q345 13 401 0Q445-15 516 10Q455 4 401 15Q334 21 276 11Q187 28 137 14Q63 0 9 4')
    c.restore()
  }
  ink(c,cream,'M85 209Q128 198 161 236Q169 205 202 201Q183 207 163 257Q139 220 85 209M335 230Q373 202 410 213Q419 190 452 185Q422 199 415 229Q372 216 335 230')
  c.restore()
  // Nailhead terminals and a wedge serif cut for this particular wall.
  for (const [off,color] of [[9,inkBlue],[0,cream]]) {
    c.save()
    c.translate(12+off,17+off)
    c.scale(.97,1)
    ink(c,color,'M0 0H84V14H65L83 106L109 0H137L161 111L181 14H165V0H218V14H204L165 172H131L107 79L86 172H48L14 14H0Z')
    ink(c,color,'M225 0H296V14H281V156H296V171H221V156H236V14H225Z')
    ink(c,color,'M411 56H397C387-8 351 6 351 68V111C351 162 386 175 395 115H415Q414 177 363 177Q307 177 307 85Q307-6 364-6Q386-6 393 6L400-1H411Z')
    ink(c,color,'M419 0H481V14H469V66L504 14H491V0H535V14H526L493 64L530 156H538V171H478V156H486L467 95V156H476V171H418V156H428V14H419Z')
    c.restore()
  }
  rect(c,sea,12,619,525,68)
  caps(c,'SHIP CHANDLERS',27,631,495,41,cream,16)
}

export function laundry(c) {
  const sea = '#286b76', wash = '#80bdac', linen = '#fff1cd'
  // The tie and turned-up cuffs catch the river wind.
  oval(c,cream,248,264,222)
  oval(c,sea,248,264,209)
  for(const [x,y,k] of [[15,144,1],[64,289,.78],[231,100,.7]]) {
    c.save()
    c.translate(x,y)
    c.scale(k,k)
    ink(c,wash,'M0 16L230-2C286-8 271 70 236 42Q266 52 256 23Q251 14 236 15Z')
    c.restore()
  }
  ink(c,inkBlue,'M195 128L102 172L4 271L42 315L146 251L113 444L311 447L336 253L457 316L490 261L378 151L299 116Z')
  ink(c,linen,'M195 117L104 159L8 256L38 302L152 224L117 427Q166 456 222 410Q245 449 303 429L334 218L457 305L483 250L383 146L299 107Z')
  ink(c,wash,'M120 426L151 219L100 256L159 191L179 179L141 375L201 327ZM283 431L310 170L407 257L334 218L303 429Z')
  ink(c,inkBlue,'M188 118L204 76L287 66L305 111L269 179L244 140L216 181Z')
  ink(c,wash,'M193 106L205 76L247 129L286 67L300 107L267 165L246 130L214 160Z')
  ink(c,vermilion,'M230 146L244 130L260 141L248 163C240 263 132 243 62 349L5 351L29 296C129 194 212 248 235 164Z')
  ink(c,cream,'M75 258L88 315L105 301L93 248M158 228L173 263L188 256L173 224')
  for (let j=0;j<4;j++) oval(c,sea,246-j*7,237+j*46,5)
  ink(c,inkBlue,'M-5 19Q240 102 503 14',7)
  for(const x of [198,285]) rect(c,'#e29b50',x,33,16,63)
  c.save()
  c.translate(39,496)
  c.rotate(-.068)
  for(const [off,color] of [[10,inkBlue],[0,linen]]) {
    caps(c,'FLY',off,off,375,136,color,4,.22)
    caps(c,'DRY',-19+off,147+off,395,136,color,4,.22)
  }
  c.restore()
  rect(c,vermilion,18,803,463,79)
  caps(c,'LAUNDRY',39,814,420,58,cream,23)
}

export function blueHour(c) {
  const deep = '#192849', blue = '#216092', coral = '#f57242', gold = '#fbb749'
  rect(c,deep,0,0,440,1070)
  ink(c,blue,'M0 224L440 194L440 626L0 924')
  ink(c,coral,'M440 131V375L194 395Z')
  ink(c,gold,'M0 361L95 393L0 471')
  c.save()
  c.translate(14,46)
  c.rotate(-.073)
  caps(c,'BLUE',0,0,393,148,cream,4)
  caps(c,'HOUR',-2,156,392,144,cream,4)
  c.restore()
  // Keys, rods and the sweep of a tenor sax in three separate inks.
  ink(c,deep,'M29 435C55 371 150 357 161 440L173 721C173 806 279 788 262 703L219 578L419 470C338 597 444 825 262 847Q72 884 71 722L97 465Q99 384 29 435')
  ink(c,gold,'M40 421C91 351 154 374 155 447L160 717C158 804 287 788 251 693L210 570L409 463C354 568 421 807 250 829Q75 854 81 716L110 446C110 410 98 389 40 421')
  ink(c,coral,'M99 719Q117 857 269 784Q339 749 293 557L384 501Q337 563 336 682Q327 820 202 816Q87 816 99 719')
  oval(c,deep,301,504,140,61,-.51)
  oval(c,coral,298,499,139,59,-.51)
  oval(c,deep,299,498,113,40,-.51)
  ink(c,gold,'M159 541Q204 441 397 415L309 457L317 432L200 516')
  ink(c,deep,'M114 392L40 432L19 432L45 407L90 384M96 446L166 438V455L92 463')
  ink(c,cream,'M141 464V709M309 608Q332 753 238 811',8)
  for(let i=0;i<6;i++){
    const x=100-i*3, y=491+i*38
    rect(c,coral,x,y,83,10)
    oval(c,deep,x,y,24,17,-.1)
    oval(c,cream,x-2,y-5,18,10,-.1)
  }
  for(let i=0;i<3;i++){
    c.save()
    c.translate(-4,815+i*18)
    ink(c,i===2?blue:cream,'M0 12Q98-7 220 4Q344 15 455-20Q378 16 226 13Q35 10 0 22')
    c.restore()
  }
  caps(c,'JAZZ',12,858,412,150,coral,4)
  caps(c,'UNDER THE STARS',18,1025,397,24,cream,20)
}

export function cordage(c) {
  const sea = '#235452', straw = '#efc37c'
  rect(c,sea,10,18,960,126)
  for (const y of [13,149]) {
    rect(c,straw,11,y-5,958,10)
    for(let j=0;j<62;j++) {
      const x=13+j*15.5
      ink(c,inkBlue,`M${x} ${y+5}l9 -10`,3)
    }
  }
  for(const x of [82,899]) {
    oval(c,inkBlue,x,81,54)
    oval(c,straw,x,81,49)
    oval(c,sea,x,81,38)
    for(const s of [-1,1]){
      c.save()
      c.translate(x,81)
      c.rotate(s*.81)
      ink(c,cream,'M-54-12C-23 29 13-23 55 18M-54 4C-22 42 24-4 56 31',8)
      c.restore()
    }
  }
  caps(c,'SLACKTIDE',154,38,428,86,inkBlue,5,.08)
  caps(c,'SLACKTIDE',149,32,428,86,cream,5,.08)
  caps(c,'ROPE CO.',616,49,203,59,straw,9)
}
