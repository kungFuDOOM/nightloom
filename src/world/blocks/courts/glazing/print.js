import {CanvasTexture} from 'three'
import {rng} from '../../../batch.js'
import {caps,ink,oval,rect} from '../../type/letter.js'

const black='#17162e', indigo='#2a3260', mint='#78f6da', blue='#208cb0'
const cream='#fff2bb', yellow='#ffb941', orange='#ff553a', pink='#ef3161'

// The large gestures are the underprinting. Run excess ink down the wall
// beneath the overpainting and leave a few lines outside the registration.
function splash(c,r,w,h,color) {
  for(let j=0;j<13;j++) {
    const x=w*(.1+.77*r()),y=h*(.19+.47*r())
    for(let k=0;k<16;k++) {
      const a=x+(r()-.5)*85,b=y+(r()-.5)*101
      oval(c,color,a,b,.6+r()**3*5)
      if(k<4)rect(c,color,a,b,r()*3+.5,h*r()*.23)
    }
  }
}

function dive(c,r) {
  splash(c,r,500,352,orange)
  oval(c,orange,202,163,135)
  oval(c,yellow,206,155,125)
  ink(c,pink,'M35 155Q218 102 466 20L386 84L45 189L103 152Z')
  ink(c,blue,'M10 271Q128 213 454 168Q355 176 156 280L172 254L44 314L89 257Z')
  ink(c,mint,'M33 296Q161 200 484 186Q307 204 21 324L68 281Z')
  splash(c,r,500,352,blue)
  const body='M32 290L134 190Q145 98 260 115L417 62L384 105L469 89L394 146Q316 237 164 221Z'
  ink(c,cream,body,14)
  ink(c,black,body)
  ink(c,orange,'M158 210Q281 230 390 134Q292 247 158 210')
  ink(c,yellow,'M151 208L347 156Q271 214 151 208')
  ink(c,cream,'M140 191L166 202L191 215L153 215L49 278Z')
  ink(c,orange,'M205 200Q252 193 276 157Q263 209 205 200')
  ink(c,mint,'M134 187Q155 98 282 120L242 139L277 142L214 166L160 164Z')
  ink(c,blue,'M143 182L183 125L256 126L223 150L239 147L182 168Z')
  ink(c,black,'M46 278L138 184L219 148L196 184L229 180L148 209Z')
  ink(c,yellow,'M131 187L184 155L156 187Z')
  ink(c,cream,'M198 170L238 162L217 177L210 175L224 169L205 181Z')
  oval(c,cream,171,176,16)
  oval(c,black,172,176,13)
  oval(c,cream,167,171,4)
  ink(c,black,'M48 279L163 198L162 210Z')
  ink(c,orange,'M53 278L160 201L151 207Z')
  // Flight feathers fan from a dark wrist. Each has its own shaft and tip.
  ink(c,black,'M252 174Q235 95 298 61L468 20L387 116Z')
  for(let j=0;j<6;j++) {
    c.save()
    c.translate(265,154)
    c.rotate(j*.091-.69)
    const l=160+j*12
    c.scale(l/200,1)
    const feather='M-15 5Q60 -47 200 0Q59 18 -15 16Z'
    ink(c,black,feather,9)
    ink(c,j%2?blue:indigo,feather)
    ink(c,mint,'M-5 1Q60 -37 182 -3Q51 -21 -5 1')
    ink(c,cream,'M121 -6L182 -1L130 -2Z')
    c.restore()
  }
  ink(c,indigo,'M230 185Q256 110 347 134Q306 185 230 185')
  for(let i=0;i<52;i++) {
    const t=r()
    const x=i<16?172+t*68:256+t*65,y=i<16?145-t*16:171-t*26
    oval(c,i%4?mint:cream,x,y-11*r(),2+r()*2,1.4,-.48)
  }
  ink(c,cream,'M18 304Q93 253 289 255T470 210M121 245Q168 247 191 271T399 239',3)
  ink(c,orange,'M48 312Q147 225 434 252L377 257L424 269Q223 240 48 312')
  ink(c,black,'M143 320Q225 274 358 279L209 299Z')
  caps(c,'INDIGO',223,275,130,30,cream,3,.3)
}

function wax(c,r) {
  splash(c,r,700,340,pink)
  ink(c,pink,'M4 186Q154 67 431 88L397 58L658 68L554 125L674 136L518 180L633 214L52 294L201 215Z')
  ink(c,orange,'M16 213L336 122L609 161L593 219L105 272L155 230Z')
  ink(c,cream,'M37 153Q124 78 604 104M134 275L603 228',4)
  // Tail across the old paint. The curl echoes the runout groove.
  const tail='M386 212C431 153 511 235 577 188C684 109 492 10 518 110Q528 141 556 113'
  for(const [tone,width] of [[mint,67],[black,54]])ink(c,tone,tail,width)
  ink(c,blue,'M541 43Q607 33 634 123Q611 52 541 43M442 206L604 147L507 209Z')
  ink(c,cream,'M625 78L597 81L608 97L592 104L600 121L618 109L616 130L635 118Z')
  const head='M248 182L246 28L316 77Q345 65 392 70L471 13L460 149Q490 177 479 243L274 263Z'
  ink(c,mint,head,16)
  ink(c,black,head)
  ink(c,pink,'M259 58L271 121L293 98ZM445 92L450 44L415 83Z')
  ink(c,indigo,'M295 92L353 71L325 111L373 82L354 117L398 85L393 111L454 58L436 134L452 129L437 201L409 173L347 185Z')
  for(const x of [326,401]) {
    c.save()
    c.translate(x,x===326?148:141)
    c.rotate(x===326?.25:-.26)
    ink(c,yellow,'M-35 -8Q3 -20 34 -7Q7 41 -35 -8')
    oval(c,black,-5,0,8,16)
    oval(c,cream,-10,-4,3)
    c.restore()
  }
  ink(c,pink,'M356 161L379 159L367 172Z')
  ink(c,cream,'M366 173Q371 184 387 174M366 173Q360 184 347 178M416 170L504 145M417 174L493 176M321 176L211 167',3)
  for(const [x,y] of [[505,64],[635,174],[271,15],[70,129],[402,270]]) {
    ink(c,yellow,`M${x} ${y}l6 16 17 1 -16 6 -1 18 -7 -17 -18 -2 17 -6Z`)
  }
  // Vinyl, highlights and concentric hairlines.
  oval(c,mint,211,177,143)
  oval(c,black,211,177,135)
  for(let j=0;j<9;j++) {
    c.beginPath()
    c.arc(211,177,58+j*9,.5,6.78)
    c.lineWidth=j%2?1:2
    c.strokeStyle=indigo
    c.stroke()
  }
  ink(c,blue,'M149 66L214 176L91 129ZM251 76L216 159L288 97ZM314 243L211 179L255 292Z')
  ink(c,mint,'M111 114L189 157L125 95ZM275 281L236 202L303 255Z')
  oval(c,orange,211,177,49)
  oval(c,yellow,211,177,40)
  caps(c,'45',193,149,34,18,black,1,.2)
  oval(c,black,211,177,6)
  // One paw on the grooves, one hanging over the lettering.
  for(const [x,y] of [[308,209],[445,226]]) {
    c.save()
    c.translate(x,y)
    ink(c,mint,'M-41 -4Q-35 -37 -6 -34Q40 -34 39 -5Q39 21 13 13Q4 26 -11 17Q-31 29 -41 -4')
    ink(c,black,'M-29 14L-18 -7L-20 18M-3 19L7 -4L5 20')
    c.restore()
  }
  c.save()
  c.transform(1,-.11,0,1,325,248)
  for(const [col,edge] of [[black,28],[cream,0]])caps(c,'NINE LIVES',0,0,311,47,col,6,.24,edge)
  caps(c,'RECORD PRESSING',53,53,224,15,mint,26)
  c.restore()
}

function tag(c,r) {
  splash(c,r,380,162,orange)
  ink(c,blue,'M4 112L68 21L63 55L317 8L279 39L365 16L314 114L22 147Z')
  const d='M20 73L99 28L71 104Q172 31 62 55M182 22L128 113L230 36M152 96L259 29L220 119M253 42Q370 0 233 97M302 70L352 18M299 84L279 105M35 138Q139 89 329 116L299 99'
  c.lineJoin='round'
  for(const [col,size] of [[pink,26],[black,19],[cream,10]])ink(c,col,d,size)
  ink(c,mint,'M116 45L99 15L131 32L144 9L150 32L166 27',5)
}

function shop(c) {
  rect(c,black,0,0,380,98)
  rect(c,pink,0,8,380,4)
  rect(c,orange,0,15,380,2)
  for(let j=0;j<4;j++)for(let k=0;k<4;k++) {
    if((j+k)%2)continue
    rect(c,cream,12+15*j,25+k*15,15,15)
  }
  caps(c,'REVVY 8',88,22,267,43,cream,8,.25)
  caps(c,'S P E E D   S H O P',101,73,232,12,orange)
}

export function prints(low) {
  const canvas=document.createElement('canvas')
  const W=896,H=704,s=low?.5:1
  canvas.width=s*W
  canvas.height=s*H
  const c=canvas.getContext('2d'),r=rng(3190)
  c.scale(s,s)
  function tile(x,y,w,h,draw) {
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    draw(c,r)
    // Cracks and dry-brush skips, made by lifting pigment.
    c.globalCompositeOperation='destination-out'
    for(let i=0;i<w;i++)rect(c,'#0007',r()*w,r()*h,1+r()**4*14,1+r()**5*16)
    c.restore()
    return [[x/W,1-(y+h)/H],[(x+w)/W,1-(y+h)/H],[(x+w)/W,1-y/H],[x/W,1-y/H]]
  }
  const bird=tile(4,2,500,352,dive)
  const cat=tile(4,360,700,340,wax)
  const dip=tile(512,5,380,162,tag)
  const speed=tile(512,176,380,98,shop)
  const trade=tile(512,283,380,68,c=>{
    caps(c,'COLOR WORKS',6,4,365,41,cream,11,.15)
    caps(c,'SCREEN PRINTING',98,51,192,13,yellow,15)
  })
  const bill=tile(711,361,178,336,c=>{
    rect(c,cream,0,0,178,336)
    rect(c,black,6,6,166,323)
    caps(c,'LATE',14,15,149,47,mint)
    caps(c,'SHOW',14,65,149,46,cream)
    for(let j=0;j<9;j++)oval(c,j%2?black:pink,88,177,72-j*6,56-j*5,-.47)
    caps(c,'11 PM',20,244,138,28,yellow)
    caps(c,'FRI  26',28,286,122,18,cream)
  })
  return {bird,cat,dip,speed,trade,bill,map:new CanvasTexture(canvas)}
}
