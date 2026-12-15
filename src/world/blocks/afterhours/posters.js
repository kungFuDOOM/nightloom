import {CanvasTexture} from 'three'
import {rng} from '../../batch.js'

// Designs for the two corner lightboxes and the Clipper's bulb signs.
// A little empty paper separates adjacent images even on the smaller print.
const prints={
  leap:[6,6,384,384], tide:[402,6,384,384], blade:[798,6,104,500],
  swallow:[916,6,102,298], vinyl:[916,314,102,102],
  lamps:[916,426,102,44], emitter:[916,480,60,26], bulb:[987,480,26,26],
  dance:[6,402,384,48], hotel:[6,462,384,44],
  light:[402,402,104,104], stripe:[518,402,48,104],
  lamplit:[578,402,64,104], green:[651,402,64,104], mobiles:[724,402,62,104]
}

function brush(c) {
  function fill(d,color) {
    c.fillStyle=color
    c.fill(new Path2D(d))
  }
  function stroke(d,color,w) {
    c.strokeStyle=color
    c.lineWidth=w
    c.stroke(new Path2D(d))
  }
  function fade(x,y,a,b,...colors) {
    const f=c.createLinearGradient(x,y,a,b)
    colors.forEach((p,i)=>f.addColorStop(i/(colors.length-1),p))
    return f
  }
  function disk(x,y,r,ink) {
    c.beginPath()
    c.arc(x,y,r,0,Math.PI*2)
    c.fillStyle=ink
    c.fill()
  }
  function box(x,y,w,h,p){
    c.fillStyle=p
    c.fillRect(x,y,w,h)
  }
  function letter(text,x,y,w,h,p,face='sans-serif',line=0) {
    c.save()
    c.font='900 120px '+face
    const m=c.measureText(text)
    c.translate(x,y+h)
    c.scale(w/m.width,h/(m.actualBoundingBoxAscent||88))
    if(line) {
      c.lineWidth=line
      c.strokeStyle=p
      c.strokeText(text,0,0)
    } else {
      c.fillStyle=p
      c.fillText(text,0,0)
    }
    c.restore()
  }
  function star(x,y,r,p) {
    c.save()
    c.translate(x,y)
    c.scale(r,r)
    fill('M0 -1 Q.022 -.04 .68 0Q.022 .04 0 1Q-.04 .04 -.68 0Q-.04 -.04 0 -1',p)
    c.restore()
  }
  return {fill,stroke,fade,box,letter,disk,star}
}

// The Clipper's summer ballet. Foils of stage light behind a leaping figure,
// with two passes of the same gauze scarf picked out in the spot.
function leap(c,random) {
  const {fill,stroke,fade,box,disk,star}=brush(c)
  const ink='#210e32', rose='#fb0649', apricot='#ff752b', honey='#ffdf78', blush='#fe076d'
  box(0,0,384,384,fade(0,0,155,380,'#420d47',rose,'#910751','#280d39'))
  disk(190,165,151,'#f73343')
  disk(190,165,142,fade(210,25,120,280,'#fff39b','#ffae3e','#f80857'))
  for(let j=0;j<22;j++){
    const a=j*2*Math.PI/22
    c.save()
    c.translate(190,165)
    c.rotate(a)
    fill('M-3 -156 L-5 -284 L5 -274 L0 -160Z',j%3?'#fc424750':'#ffb34077')
    c.restore()
  }
  fill('M-25 115L350 34L-5 151M84 364L409 227L399 303M372 18L90 132L272 34', '#ffefa655')
  for(let j=0;j<65;j++){
    const x=384*random(), y=384*random()
    star(x,y,2+10*random()**3,j%2?'#ffdf9499':'#ffc96ea0')
  }
  // Flight of silk above the back arm.
  fill('M228 143Q200 133 144 112Q122 98 91 98Q40 95 -15 150Q40 121 72 132Q38 131 -11 198Q45 156 84 164C150 183 170 102 228 143Z',rose)
  fill('M100 130Q61 162 33 225Q60 194 129 159Q156 134 206 136Q161 116 100 130', '#a60751')
  fill('M25 131Q99 84 152 126Q99 97 25 131M74 125Q124 115 125 130L61 142Z', '#ffe389')
  fill('M19 167Q57 132 108 134L72 143L124 138Q56 141 19 167',apricot)
  stroke('M-8 190Q127 84 222 147M13 210Q133 102 168 144',honey,1.6)
  // Pendulum of the forward hand, forearm, shoulder, face and high bun.
  fill('M220 140L241 126L255 130L290 117L317 98L329 96L349 87L339 99L328 101L344 104L325 106L301 130L266 152L235 157Z',ink)
  fill('M244 131Q259 141 315 101L273 126L245 128M306 112L319 99L328 98',blush)
  fill('M194 153Q189 141 205 132L218 129L225 119Q213 112 218 97Q218 81 236 80Q248 80 255 96L251 98L256 108L251 108L247 119L239 118L233 132Q250 135 242 151Q231 156 229 163L222 164Q201 166 196 186Q177 192 159 181Q187 161 194 153Z',ink)
  disk(212,88,13,ink)
  fill('M202 84Q188 97 171 87Q190 105 206 93M212 94Q189 106 198 122L220 102',ink)
  fill('M219 96Q223 78 240 83Q223 83 219 96M231 113L249 119L238 116L230 126',rose)
  disk(230,103,2.9,honey)
  fill('M196 148Q170 130 171 110L181 62L182 39L186 54L193 22L195 31L192 49L204 40L193 60L190 76Q192 101 190 106Q201 120 218 129L202 146Z',ink)
  fill('M175 117Q176 97 185 69L181 110L196 131M198 140L204 134L208 136L199 151','#ff6135')
  // Raked stage light cuts the leading leg and the rear slipper.
  fill('M178 183Q223 176 253 188L264 198Q272 222 281 230L307 280L326 295L333 312L324 309L301 288Q280 269 260 242L247 222L180 218Z', ink)
  fill('M239 185Q267 185 271 223L283 235L318 298L305 279L281 241Q263 233 256 211L241 195Z',blush)
  fill('M169 190L214 200Q178 221 141 231L94 246Q70 251 43 242Q10 239 5 230L23 228L49 227L85 224L124 209L139 202Z',ink)
  fill('M33 231L84 226L132 205L86 232L51 233L78 236Z',apricot)
  // Tulle and bodice.
  fill('M193 149L229 157L208 167L197 187C224 190 226 241 188 270Q179 251 146 243Q102 229 84 207Q144 209 156 176L179 171Z','#a30648')
  fill('M155 191L196 173Q209 188 176 247L169 233L144 248L105 233L67 206Q126 222 155 191Z','#eb074f')
  fill('M195 176Q155 236 120 227L89 219Q105 245 133 249L160 243L197 195L192 236Q214 215 195 176Z',ink)
  fill('M198 145Q223 161 231 153L201 161L169 189L181 170M181 188Q139 225 88 205Q132 213 160 191Z','#ff7834')
  stroke('M202 140Q220 156 237 153M154 243L176 207M190 256L201 216',honey,2)
  stroke('M30 261Q117 304 228 257L180 283M234 69L285 40', '#ff7a30',2.2)
  // Ribbons below the legs form a little proscenium.
  fill('M-60 267Q37 358 152 307Q252 266 340 330L399 374L428 420L-32 424Z',ink)
  fill('M-60 268Q44 336 165 290Q272 249 392 357L317 323Q232 280 149 314Q68 352 -60 289Z',blush)
  fill('M-8 291Q65 339 173 293Q99 336 54 327L89 335Q26 332 -8 291Z',honey)
  stroke('M-5 310Q64 372 186 308Q264 269 396 380M87 354L14 341', rose,4)
  star(316,99,17,'#fff8ae')
  star(52,260,18,'#fffbd5')
  star(172,146,12,'#fffbd5')
}

// Evening illumination in the old marine insurance exchange.
function tide(c,random) {
  const {fill,stroke,fade,box,disk,star}=brush(c)
  const ink='#100e45', white='#91fffb', mint='#08e8ee', cyan='#0086ee'
  box(0,0,384,384,fade(110,-30,197,336,ink,'#3433cf','#2c2dd8','#051446'))
  disk(213,168,154,'#e8028f')
  disk(212,166,149,fade(75,45,260,310,'#fd12ac','#7654fe',mint))
  disk(210,170,122,fade(180,4,220,312,white,mint,cyan))
  for(let j=0;j<34;j++) {
    const y=random()*299,x=random()*360
    box(x,y,5+random()*64,2+random()*1.2,'#94eaff59')
    star(x,y,1+random()**3*11,'#fff0ffbf')
  }
  // Streamers and the curled tail of the fish.
  fill('M34 322Q131 324 160 260Q161 329 117 363Q194 344 204 283L207 235L184 227Q147 287 101 291Z',ink)
  fill('M193 247Q141 317 83 313Q134 305 179 237L213 231Q194 324 148 343Q185 310 193 247Z',cyan)
  fill('M214 247Q167 252 143 203Q121 140 172 103Q218 77 277 105Q312 122 353 177Q292 154 261 163Q236 183 231 210L217 206Q224 253 193 290L171 265L200 227Z',ink)
  fill('M158 210Q119 164 177 114Q217 78 289 121Q234 98 201 119L256 107L222 120Q166 128 158 210Z',cyan)
  fill('M212 83Q221 43 284 52Q245 67 250 96L226 108Z',ink)
  // A second wash models the chin, down to a bright electric belly.
  fill('M190 256Q178 208 213 171Q231 154 270 148Q320 141 372 183Q299 164 259 193Q284 171 250 195Q216 214 190 256Z',mint)
  fill('M259 192Q309 164 341 174Q280 167 255 178L240 188L272 178',white)
  fill('M169 176Q113 161 85 217Q131 194 156 219L183 205Z',ink)
  fill('M185 180Q92 201 79 263Q119 227 184 228L207 220L186 207L106 246Z','#5256e2')
  fill('M153 193Q105 210 77 259L130 219L95 254L165 213Z',white)
  disk(291,137,7,white)
  disk(293,136,4,ink)
  stroke('M258 166Q238 139 250 116M244 170Q220 155 233 123', '#00cee8',2.6)
  for(let j=0;j<8;j++){
    const x=182+22*random(),y=112+80*random()
    disk(x,y,1+random()*2.3,j%2?white:'#ec2198')
  }
  fill('M-54 219Q26 313 138 298Q234 276 308 228Q367 177 433 234Q347 202 309 251Q179 368 0 315Z',cyan)
  fill('M-35 230Q28 305 113 288Q199 263 279 217L229 252Q70 351 -35 230Z',mint)
  fill('M-20 239Q55 320 134 278Q76 312 56 288L100 301Q40 303 -20 239Z',white)
  for(let j=0;j<8;j++) {
    c.save()
    c.translate(j*10,13*j)
    stroke('M-25 293Q152 368 281 252T427 260',j===0?white:j%2?cyan:mint,6-j*.55)
    c.restore()
  }
  for(let i=0;i<58;i++) {
    const x=24+random()*340,y=200+Math.sin(x*.015)*41+random()*49
    disk(x,y,random()**3*4+.8,i%3?white:'#f92fa1')
  }
  star(264,47,18,white)
  star(65,190,12,white)
  star(231,264,27,'#fff5ff')
}

function lettering(c,key) {
  const {letter,disk,box,fill,stroke,star}=brush(c)
  const milk='#fffcce', gold='#ff8e25', pink='#ff0749', coal='#200c24'
  if(key==='blade') {
    box(0,0,104,500,'#66102f')
    box(5,0,94,497,'#e20437')
    box(9,3,86,489,coal)
    for(let k=0;k<7;k++) {
      const a='CLIPPER'[k], y=k*57+42
      const x=k===2?34:21,w=104-2*x
      letter(a,x,y+6,w,44,pink,'sans-serif',5)
      letter(a,x,y,w,44,milk,'sans-serif',3)
      letter(a,x,y,w,44,gold)
      letter(a,x+4,y+3,w-8,39,coal)
    }
    for(const x of [4,100])for(let i=0;i<64;i++)disk(x,4+i*7.8,2.1,milk)
    star(52,20,17,milk)
    for(let i=0;i<3;i++) {
      c.save()
      c.translate(52,449+i*12)
      fill('M-34 -7L0 8L34 -7L34 0L0 15L-34 0Z',i%2?gold:pink)
      c.restore()
    }
    return
  }
  if(key==='swallow') {
    // The little bird painted over the theater's service entrance, here
    // translated into bent glass above the sidewalk vestibule.
    stroke('M12 7L13 206Q13 235 27 245M90 7L89 191Q88 237 69 245','#06aee6',4)
    stroke('M5 74L5 218M97 49L97 219','#005ff3',2)
    for(let i=0;i<3;i++){
      c.save()
      c.translate(51,260-87*i)
      c.rotate(-.3+.3*i)
      c.scale(.85,.85)
      const d='M-53 -29Q-26 -34 -6 -10Q8 -42 53 -48L19 -23L42 -29L-9 14L-37 43L-24 10L-46 -13L-30 -9Z'
      stroke(d,'#eb128d',9)
      fill(d,'#101160')
      stroke(d,'#65fffe',4)
      c.restore()
    }
    return
  }
  if(key==='vinyl') {
    disk(51,51,50,'#391058')
    for(const [r,color] of [[48,'#11faff'],[45,'#14114f'],[39,'#632bb8'],
      [37,'#210e40'],[35,'#7e2697'],[34,'#161858'],[18,'#ff0985'],
      [14,'#ffcf82'],[12,'#f21a60'],[4,'#fff5ca'],[2.4,coal]])
      disk(51,51,r,color)
    fill('M13 27Q24 10 39 9L45 31L34 39ZM87 80Q73 95 65 94L59 72L70 64Z','#56d6f4aa')
    fill('M18 21L37 39L33 41L15 26Z','#d6fff7')
    stroke('M88 8L87 36L78 60L67 65','#ffbf82',3.3)
    disk(87,10,6,'#ea128d')
    disk(87,10,3,'#fffde8')
    fill('M61 66L72 57L76 65L64 70Z','#ffedef')
    star(17,27,10,'#fffbde')
    return
  }
  if(key==='dance'||key==='hotel') {
    const dance=key==='dance',h=dance?48:44
    box(0,0,384,h,dance?coal:'#441039')
    box(2,3,380,1.8,pink)
    box(9,h-5,366,1.6,gold)
    if(dance) {
      letter('D A N C E',17,10,148,28,milk)
      letter('H A L L',214,10,141,28,milk)
    } else {
      letter('S U L L I V A N',31,10,322,24,milk,'serif')
      for(const x of [17,367])star(x,21,12,gold)
    }
    return
  }
  for(let j=0;j<8;j++) {
    const x=j*12.75+6.37
    disk(x,22,6,gold)
    disk(x,22,3.9,milk)
  }
}

// Three little flats seen at the end of a swing. The cat has the light on,
// the kitchen plants are taking over, and a mobile turns in a blue room.
function room(c,key) {
  const {fill,stroke,fade,disk,box,star}=brush(c)
  const blue=key==='mobiles', ink=blue?'#281b4a':'#4e1b33'
  box(0,0,65,104,blue?fade(12,13,33,102,'#25317c','#2979cc','#e34899'):
    fade(54,1,17,121,'#842541','#f95e57','#ffbb54','#8c3a43'))
  if(key==='lamplit') {
    disk(23,60,24,'#ffa64974')
    disk(23,58,14,'#ffe5a470')
    box(21,45,2,41,ink)
    fill('M10 54L16 34L29 34L35 54Z','#ffde6b')
    box(11,51,23,3,'#fff3b5')
    box(5,83,56,12,ink)
    // Silhouette against the light from the sofa.
    fill('M36 85Q35 76 44 69L39 65L39 56L43 61L49 60L53 56L52 66L49 70Q58 75 54 85Z',ink)
    stroke('M49 83Q58 86 59 75T56 68',ink,2)
    disk(43,64,.9,'#ffcf62')
    disk(47,64,.9,'#ffcf62')
  } else if(key==='green') {
    box(0,73,64,3,ink)
    box(0,86,64,4,ink)
    for(const x of [14,45]) {
      c.save()
      c.translate(x,59)
      c.scale(x===14?.8:1,x===14?.65:1)
      fill('M-10 0L-6 14L6 14L10 0Z',ink)
      stroke('M-1 2Q2 -10 0 -21L-6 -40M0 -9L9 -26',ink,2)
      fill('M0 -17Q-5 -33 -17 -22Q-9 -10 0 -17M1 -29Q17 -45 18 -31L7 -29L10 -26L0 -21M-4 -36Q6 -39 2 -52Q-12 -49 -4 -36M1 -4Q8 -20 19 -14L15 -7L9 -8L12 -5Z',ink)
      c.restore()
    }
    for(let i=0;i<3;i++)box(8+9*i,77-2*(i%2),6,9,ink)
  } else {
    fill('M2 102L15 74Q27 64 40 83L50 76Q59 78 64 87L64 105Z',ink)
    for(let i=0;i<5;i++) {
      const x=8+11*i,y=16+((i*17)%41)
      stroke('M'+x+' 0V'+y,'#302259',.85)
      star(x,y,i%2?9:6,'#ffe294')
    }
    disk(14,63,8,'#fff7b6')
    disk(17.5,60,7.4,'#3879cd')
  }
  fill('M0 -2L18 -2Q15 52 7 59L12 106L0 106M64 -4L51 -2Q50 35 58 63L54 106L64 106',blue?'#812668':'#a62844')
  box(0,0,64,6,ink)
  box(0,50,64,3,ink)
  box(0,50,57,.8,'#f4968c')
  box(0,53,64,2,'#25234780')
  box(7,98,45,1,'#ffc699')
  for(let j=0;j<26;j++)box(3+((j*13)%48),12+17*j%81,j%4===0?8:2,.84,'#ffecd025')
  box(0,99,64,7,ink)
  box(0,0,4,104,ink)
  box(60,0,4,104,ink)
  fill('M3 80L64 13L64 5L3 61M21 73L63 34L64 39','#ffebb42b')
}

export function posters(low) {
  const card=document.createElement('canvas')
  const scale=low?.5:1
  card.width=1024*scale
  card.height=512*scale
  const c=card.getContext('2d',{willReadFrequently:true})
  const random=rng(9173)
  c.scale(scale,scale)
  c.lineJoin='round'
  for(const [key,[x,y,w,h]] of Object.entries(prints)) {
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    if(key==='leap'||key==='tide') {
      if(key==='leap') leap(c,random)
      else tide(c,random)
      // Misregistered ink scuffs, small enough to merge across the street.
      for(let j=0;j<1000;j++) {
        c.fillStyle=j%2?'#fffce024':'#28043128'
        c.fillRect(random()*w,random()*h,1+random()**4*28,.6+random()**3*2.5)
      }
    } else if(key==='lamplit'||key==='green'||key==='mobiles') {
      room(c,key)
    } else if(key==='light'||key==='stripe') {
      const f=key==='light'?c.createRadialGradient(52,52,1,52,52,52):c.createLinearGradient(0,0,0,h)
      if(key==='stripe') {
        f.addColorStop(0,'#ffffff00')
        f.addColorStop(.36,'#ffffff21')
        f.addColorStop(.462,'#ffffff8e')
        f.addColorStop(.479,'#ffffffff')
        f.addColorStop(.521,'#ffffffff')
        f.addColorStop(.538,'#ffffff8e')
        f.addColorStop(.64,'#ffffff21')
      } else {
        f.addColorStop(0,'#ffffffff')
        f.addColorStop(.185,'#ffffffae')
        f.addColorStop(.46,'#ffffff46')
        f.addColorStop(.75,'#ffffff0d')
      }
      f.addColorStop(1,'#ffffff00')
      c.fillStyle=f
      c.fillRect(0,0,w,h)
    } else if(key==='bulb') {
      const {disk}=brush(c)
      disk(13,13,12,'#ffa44619')
      disk(13,13,8,'#ffd76845')
      disk(13,13,4.8,'#ffe085')
      disk(13,13,3.4,'#ffffe0')
    } else if(key==='emitter') {
      c.fillStyle='white'
      c.fillRect(0,0,w,h)
    } else lettering(c,key)
    c.restore()
  }
  const map=new CanvasTexture(card)
  map.anisotropy=low?2:4
  return {map,uv(key,left=0,bottom=0,right=1,top=1){
    const [x,y,w,h]=prints[key]
    const u=(s)=>(x+1+(w-2)*s)/1024,v=(t)=>1-(y+1+(h-2)*(1-t))/512
    return [[u(left),v(bottom)],[u(right),v(bottom)],[u(right),v(top)],[u(left),v(top)]]
  }}
}
