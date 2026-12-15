import { caps, path, dot, rect, wash } from './ink.js'

const milk='#ffebbd', wheat='#eebe71', lampblack='#342839', rust='#b24535'

// The tug was painted over an early warehouse sign. A few limbs of the
// capitals and a second waterline show through, in different proportions.
export function tug(c) {
  const slate='#324051', river='#4b7d83'
  c.globalAlpha=.6
  caps(c,'COLD',24,46,391,99,wheat,15,18)
  caps(c,'STORES',19,161,407,71,wheat,15,19)
  c.globalAlpha=1
  dot(c,milk,231,146,136,119)
  dot(c,wheat,231,142,126,109)
  path(c,milk,'M91 169L226 144L108 103L228 126L119 61L234 119L162 34L242 102L223 23L259 112L291 30L275 112L331 62L291 132L361 101L301 154L351 157L285 184')
  path(c,slate,'M313 84Q379 19 432 12Q369 10 294 65Q288 57 305 47Q258 57 271 81Z')
  rect(c,rust,245,74,49,97)
  rect(c,slate,241,68,58,16)
  rect(c,milk,245,99,49,16)
  path(c,slate,'M141 183V103H199V136H289V147H328V185M130 103V94H209V103M175 91V49H180V91')
  path(c,milk,'M151 113H166V132H151M175 113H190V132H175')
  for(let i=0;i<7;i++) dot(c,wheat,165+20*i,158,6)
  path(c,slate,'M41 162Q170 184 369 172Q355 190 335 216L102 213')
  path(c,rust,'M49 163L91 164L108 184L223 195H107Q103 200 124 211L99 208M356 189L339 208L220 209')
  for(let j=0;j<4;j++) {
    c.save()
    c.translate(-3+8*(j%2),209+13*j)
    path(c,j===3?river:slate,'M14 0Q52-26 95-6T172 0Q194-16 262-3Q300 7 326-4L410-14Q366 7 308 10L219 8Q176 5 135 14Q70-2 14 0')
    c.restore()
  }
  rect(c,slate,13,270,414,119)
  for(const [dx,dy,col] of [[6,8,rust],[0,0,milk]]) caps(c,'TUGS',25+dx,278+dy,383,98,col,26,21)
  caps(c,'EAST RIVER',35,402,377,45,milk,18,21)
  rect(c,river,12,460,414,5)
}

export function scale(c) {
  const blue='#284259'
  rect(c,milk,9,14,423,459)
  rect(c,rust,14,18,412,449)
  rect(c,milk,20,24,400,437)
  rect(c,blue,25,29,390,70)
  caps(c,'WEIGH HOUSE',36,45,366,42,milk,17,12)
  // Deep dropped keyline and a narrow sunlit third pass.
  for(const [dx,dy,col] of [[9,8,blue],[2,1,wheat],[0,0,rust]]) {
    caps(c,'39',38+dx,113+dy,353,262,col,24,7)
  }
  rect(c,blue,25,398,390,51)
  caps(c,'PUBLIC SCALES',49,409,340,29,milk,16,26)
}

// A winged piano on a moving dolly, surrounded by brass type.
export function piano(c) {
  const velvet='#582b40', red='#c95542'
  for(const [x,y,w] of [[32,16,375],[67,27,307],[32,458,375],[67,448,307]]) rect(c,wheat,x,y,w,4)
  caps(c,'SAFE HANDS',69,43,305,36,milk,14,23)
  for(const direction of [-1,1]) {
    c.save()
    c.translate(217,75)
    c.scale(direction,1)
    path(c,milk,'M48 64L196 11Q194 40 147 55L184 49Q172 83 127 86L148 89Q141 123 45 128')
    path(c,red,'M64 83L163 44L91 78L150 66L100 94L120 93L96 107L74 105')
    c.restore()
  }
  path(c,lampblack,'M98 124L286 92L332 115L335 180L344 185V206H333V238H323L319 208H108L104 238H94V206H85V185L98 178')
  path(c,wheat,'M98 126L286 99L312 115L101 131M107 164L322 150V157L107 171M91 185L339 177V200H91Z')
  for(let i=0;i<22;i++) {
    const x=94+i*11
    rect(c,milk,x,186-i/3,9.5,13+i/3)
    if (![2,6].includes(i%7)) rect(c,lampblack,x+7,184-i/3,6,8+i/5)
  }
  for (const x of [96,329]) dot(c,velvet,x,235,10)
  for(const [dx,dy,col] of [[6,7,red],[0,0,milk]]) {
    c.save()
    c.translate(18+dx,249+dy)
    // Slab serifs are inlaid separately from the uprights.
    path(c,col,'M1 0H48Q84 0 84 30Q84 60 48 60H36V89H47V98H1V89H10V9H1ZM36 10V50H42Q56 50 56 30Q56 10 42 10')
    path(c,col,'M90 0H132V9H123V89H132V98H90V89H99V9H90Z')
    path(c,col,'M136 98V89H144L165 0H193L216 89H221V98H181V89H189L185 69H161L157 89H165V98ZM164 57H182L173 19Z')
    path(c,col,'M222 0H258L287 65V9H278V0H308V9H300V98H277L243 24V89H252V98H222V89H230V9H222Z')
    path(c,col,'M312 49Q312-2 355-2Q398-2 398 49Q398 100 355 100Q312 100 312 49M341 49Q341 90 355 90Q369 90 369 49Q369 8 355 8Q341 8 341 49')
    c.restore()
  }
  rect(c,velvet,14,364,411,71)
  caps(c,'MOVERS',21,372,394,57,milk,22,34)
}

export function spool(c) {
  const twine='#e9a760', teal='#31505a'
  rect(c,teal,12,78,417,376)
  rect(c,milk,20,84,400,6)
  rect(c,milk,20,442,400,6)
  dot(c,teal,220,120,112)
  dot(c,milk,220,117,102)
  c.save()
  c.translate(229,133)
  c.rotate(-.68)
  for(const x of [-74,74]) {
    dot(c,lampblack,x,0,28,84)
    dot(c,rust,x-11,0,28,84)
    dot(c,lampblack,x-16,0,8,24)
  }
  rect(c,lampblack,-74,-61,134,122)
  for(let j=0;j<16;j++) {
    const x=-61+8*j
    c.save()
    c.translate(x,0)
    path(c,j%2?twine:milk,'M0-60C-35-19-12 57 3 60C-15 33-20-27 4-60')
    c.restore()
  }
  dot(c,lampblack,74,0,27,83)
  dot(c,rust,71,0,27,76)
  dot(c,milk,73,0,10,31)
  dot(c,lampblack,75,-1,9,22)
  c.restore()
  path(c,twine,'M153 108C46 108 56 196 71 194C2 184 52 105 6 92Q99 97 82 155Q75 130 153 108')
  path(c,rust,'M388 93C301 143 392 165 322 196C428 204 351 136 388 93')
  caps(c,'COPPER',36,225,369,48,twine,16,26)
  caps(c,'WIRE',22,288,392,92,milk,26,21)
  caps(c,'BRAIDED CORD',43,400,355,28,milk,16,33)
}

function petal(c,jade,gold) {
  path(c,jade,'M1-99Q5-107 37-136L34-94L72-122Q51-51 14-73L4-55V0H-4V-55L-14-73Q-51-51-72-122L-34-94L-37-136')
  path(c,milk,'M-21-98L-14-85L-49-103Q-38-79-7-81M21-98L14-85L49-103Q38-79 7-81')
  path(c,gold,'M0-74L19-108L0-136L-19-108Z')
  dot(c,jade,0,-63,7)
  dot(c,gold,0,-108,7)
}

export function tile(c) {
  const glaze='#346669'
  c.save()
  c.translate(220,157)
  c.rotate(Math.PI/4)
  rect(c,milk,-107,-107,214,214)
  rect(c,glaze,-102,-102,204,204)
  rect(c,milk,-95,-95,190,190)
  c.rotate(-Math.PI/4)
  c.scale(.89,.89)
  for(let i=0;i<4;i++) {
    petal(c,glaze,rust)
    c.rotate(Math.PI/2)
  }
  dot(c,rust,0,0,29)
  dot(c,wheat,0,0,22)
  dot(c,glaze,0,0,11)
  c.restore()
  for(const [dx,dy,col] of [[6,5,glaze],[0,0,milk]]) caps(c,'TILE',49+dx,307+dy,337,95,col,24,23)
  caps(c,'FIRED HERE',49,431,342,26,wheat,18,37)
}

export function silks(c) {
  const violet='#4e324d', berry='#b05157'
  dot(c,violet,220,151,133)
  dot(c,berry,220,151,122)
  dot(c,wheat,220,151,118)
  for(let d of [-1,1]) {
    c.save()
    c.translate(220,149)
    c.scale(d,1)
    path(c,violet,'M0-7C82-104 200-96 214-51Q163 26 96 22Q158 85 69 112Q41 100 0 19')
    path(c,milk,'M12-4Q122-102 187-60Q155-16 86 11L18 17Q114 43 79 88Q46 78 12 4')
    path(c,berry,'M13-4Q103-76 156-61Q126-19 14 8Q116 14 145-10Q89 27 15 13M23 18Q85 44 76 73Q36 54 23 18')
    path(c,wheat,'M69-14Q125-37 124-54Q77-40 69-14M66 59Q41 40 35 23Q66 43 66 59')
    dot(c,violet,109,-43,19,13,-.49)
    dot(c,milk,107,-44,8)
    dot(c,violet,61,54,11)
    dot(c,wheat,59,51,5)
    path(c,violet,'M6 0Q5-76 62-87Q17-62 11-15')
    dot(c,violet,54,-83,6)
    c.restore()
  }
  dot(c,berry,220,143,14,62)
  dot(c,violet,220,151,9,56)
  dot(c,milk,220,99,6,7)
  caps(c,'FINE',133,296,175,33,wheat,12,30)
  for(const x of [31,323]) {
    rect(c,milk,x,305,83,3)
    rect(c,milk,x,316,83,3)
  }
  for(const [dx,dy,col] of [[5,7,violet],[0,0,milk]]) caps(c,'SILKS',18+dx,341+dy,401,95,col,18,17,.07)
  rect(c,wheat,21,458,401,6)
}
