import { CanvasTexture } from 'three'
import { rng } from '../batch.js'

const ink = '#263044', pencil = '#876b70', paper = '#ffedcc'
const shell = '#e56450', honey = '#ffbd56', tide = '#377f8b'

// Draw the notebook, deli cup and paper scraps at print scale. A few
// translucent fills deliberately sit just outside the ink contours.
export function press() {
  const page = document.createElement('canvas')
  page.width = 1024
  page.height = 512
  const c = page.getContext('2d',{willReadFrequently:true})
  const rand = rng(32918)
  const rect = (color,x,y,w,h) => {
    c.fillStyle = color
    c.fillRect(x,y,w,h)
  }
  const wash = (color,d) => {
    c.fillStyle = color
    c.fill(new Path2D(d))
  }
  const pen = (color,w,d) => {
    c.strokeStyle = color
    c.lineWidth = w
    c.stroke(new Path2D(d))
  }
  const spot = (x,y,r,color) => {
    c.beginPath()
    c.arc(x,y,r,0,Math.PI*2)
    c.fillStyle = color
    c.fill()
  }
  c.lineCap = 'round'
  c.lineJoin = 'round'
  // Pencil study, fat city pigeon on a bent pipe.
  rect(paper,0,0,540,363)
  wash('#e0b79577','M2 6L235 0L275 323L269 355L1 337Z')
  pen('#ca9684',3,'M266 0 L271 352')
  pen('#ffeed2',6,'M272 1L275 331')
  spot(158,125,90,'#ee8258')
  spot(157,126,89,'#f79959')
  for (let i=0;i<6;i++) rect(paper, 50, 144+i*12, 204, 1+i*.74)
  wash('#d3b18d','M15 263L209 230L246 243L77 291Z')
  pen(ink,5,'M21 267L231 231M103 284L230 254')
  pen(pencil,2,'M35 257L230 228M91 288L229 256M39 267L59 277L59 286')
  const body = 'M70 138Q70 94 103 100Q121 104 123 130Q128 152 179 177L229 222L193 216Q163 241 119 234Q59 229 64 178L78 144Z'
  wash('#8e96a1',body)
  wash('#596078','M116 198L229 223L180 211Q140 249 86 223Z')
  wash(tide,'M71 113Q108 83 126 133L139 153L116 178L69 155Z')
  wash('#b16580','M70 150L108 142L121 157L89 176L68 162Z')
  wash(paper,'M65 181Q78 223 134 219L87 227Q64 216 65 181')
  wash(ink,'M76 120L42 144L79 136M151 169Q167 196 138 207L151 211L169 201Z')
  wash('#ddbf9c','M51 136L71 122L66 132Z')
  pen(ink,4,body)
  pen(ink,5,'M107 205Q87 146 146 161Q179 166 206 206L182 198M196 215L111 198')
  pen(ink,3,'M102 230L98 251L83 255M96 250L102 254M145 230L146 244L133 249M146 245L155 247M124 167L143 176')
  pen(pencil,1.7,'M107 93Q57 95 63 165M79 130L44 146M136 142L218 195M115 218L122 236M123 219L129 236')
  pen(paper,4,'M79 106L92 102M93 148L116 133M87 155L100 150M158 174L183 196')
  for(let i=0;i<6;i++) pen(ink,1.8,'M'+(162+i*5)+' '+(183+i*3)+'l-7 14')
  spot(90,120,10,honey)
  spot(90,119,5,ink)
  spot(88,117,2.6,paper)
  // Warm-up gestures, ink blots, and the same bird seen from below.
  pen(ink,4,'M53 65Q74 36 86 74Q91 46 121 57M180 48Q196 55 204 69Q223 43 244 50')
  pen(pencil,2,'M65 54Q75 41 89 67M185 53L204 67L218 50')
  for(let i=0;i<4;i++) pen([shell,honey,tide,ink][i],12,'M'+(39+i*26)+' 312l20 -12')
  pen(ink,2.1,'M173 289l30 -9l-17 9l39 -10l-21 13l30 -4M177 298l47 -7')
  // Facing page, a long view under the wires.
  spot(439,121,67,'#e8bf96')
  wash('#69a49e','M287 146Q334 159 398 113L493 108L444 124L509 124Q454 144 365 179Z')
  for(let i=0,x=282;i<16;i++){
    const w=8+21*rand(), h=60+49*rand()
    rect(i%2 ? '#b4a4a1' : '#e8a788',x,242-h,w,h)
    rect('#62435c66',x+4+w*.52,250-h,w*.3,h-7)
    x+=w*.92
    if(x>505) break
  }
  pen(ink,4,'M289 278L515 247M307 239L308 257L460 224L460 277L494 296M353 270L514 243')
  wash('#784d59','M347 111L387 91L419 112L414 175L350 175Z')
  wash(shell,'M384 100L417 109L412 166L380 173Z')
  pen(ink,5,'M347 108L387 89L420 109M348 112L351 175L413 175L416 110M348 118L402 120M354 132L412 133M352 162L417 160M357 175L354 242M409 174L412 236M356 178L410 236M408 179L355 236')
  pen(ink,3,'M342 111L424 109M380 93L384 87M371 112L369 175M378 128L374 161M460 182L458 65M479 88L429 93M292 47Q363 125 518 64M289 38Q368 105 524 58')
  pen(paper,3,'M401 104L412 110L409 166M394 128V138M388 151V157')
  pen(ink,6,'M313 94Q342 33 379 62Q359 50 351 39M471 115Q495 109 504 121L520 99')
  pen(pencil,2,'M340 183L419 182M366 114L364 175M346 202L408 236M447 193L453 246M336 311l79 -13M315 320l113 -17')
  for(let i=0;i<7;i++) pen(ink,2,'M'+(469+i*6)+' 193l-10 21')
  const stain = '#a64c2966'
  pen(stain,4,'M463 299A55 55 0 0 0 509 333M454 282A55 55 0 0 1 527 226')
  pen(stain,1.5,'M457 290A54 54 0 0 1 520 230')
  spot(489,314,5,stain)
  spot(481,324,3,stain)
  cup()
  paperStubs()
  for(let i=0;i<5000;i++) {
    const x=rand()*1024,y=rand()*512
    rect(rand()<.5?'#ffe6c64d':'#5c3f5833',x,y,rand()*2.6,rand()*2)
  }
  const map = new CanvasTexture(page)
  map.anisotropy = 4
  map.name = 'Overlook • morning pages'
  return map

  function cup() {
    c.save()
    c.translate(548,0)
    c.beginPath()
    c.rect(0,0,476,222)
    c.clip()
    rect('#24566c',0,0,476,222)
    for (const y of [12,174]) {
      rect(paper,0,y,476,30)
      rect('#24566c',0,y+4,476,22)
      for(let i=0;i<13;i++) {
        pen(honey,4,'M'+(i*40-21)+' '+(y+19)+'v-9h24v10h-12v-6')
      }
    }
    for (const x of [0,238,476]){
      c.save()
      c.translate(x,106)
      spot(0,0,53,honey)
      spot(0,0,47,shell)
      spot(0,0,41,'#ffdaa1')
      wash(ink,'M-44 13L-29 7V-7H-24V-15H-16V-4H-4V-22H0V-31H3V-21H7V3H19V-13H31V8L42 13Q0 76-44 13')
      pen(paper,3,'M-67 -2Q-38 9-19 -10Q6 18 25 -12Q50 8 64 3M-66 14L67 13M-18 12V-12M26 13V-12')
      pen(honey,4,'M-31 21L26 21M-13 29L19 29M-16 35L-8 35')
      c.restore()
    }
    c.restore()
  }

  function paperStubs() {
    rect('#ead4a8',0,372,540,140)
    rect(tide,0,372,540,43)
    rect(honey,0,415,540,7)
    for(let x=0;x<537;x+=16) rect(ink,x,436,7,8)
    spot(66,446,55,ink)
    pen(paper,14,'M46 467L58 415H81Q115 431 61 442Q110 472 50 472')
    for(let i=0;i<8;i++) rect(paper,159+39*i,390,23,11)
    for(let i=0;i<12;i++) rect(ink,167+21*i,455,15,1+18*rand())
    rect(shell,410,372,29,140)
    for(let i=0;i<25;i++) rect(ink,451+rand()*68,438,1+rand()*3,53)
    rect('#d56765',548,231,476,281)
    rect('#f7cf9a',562,243,448,257)
    rect(ink,574,255,424,233)
    rect('#ee8680',579,260,414,223)
    pen(ink,12,'M604 404L624 309L652 311Q696 341 624 358L660 399M618 357L632 357M740 313C695 298 656 407 700 404C742 403 770 313 740 313M778 313L767 402L811 342L806 400L853 307')
    pen(paper,4,'M608 425L834 424M621 286L823 284')
    for(let x=0;x<10;x++) rect(ink,874,266+x*23,3,10)
    spot(943,326,30,honey)
    pen(ink,12,'M907 315L965 318L914 422M913 367L958 364')
  }
}
