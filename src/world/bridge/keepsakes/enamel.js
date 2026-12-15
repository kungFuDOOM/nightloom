import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'

// One little sheet for everything printed, struck or stencilled on the walk.
// Pixel boxes have gutters so the cream lettering survives a few mip levels.
const W=800, H=448
const plates={
  west:[4,4,376,100], east:[388,4,376,100],
  heron:[4,112,384,150], packet:[396,112,384,150],
  walk:[4,270,104,174], bend:[118,270,118,174],
  bird:[246,270,103,76], moon:[357,270,83,83], tide:[447,270,106,76],
  wheel:[561,270,82,82], tape:[653,270,136,77],
  badge:[246,361,118,50], coin:[372,361,64,81], paint:[444,361,134,70],
  diary:[586,361,117,80], warning:[711,361,85,78]
}

export function uv(name,u=0,v=0,x=1,y=1) {
  const [a,b,w,h]=plates[name]
  const p=(s,t)=>[(a+1+s*(w-2))/W,1-(b+1+(1-t)*(h-2))/H]
  return [p(u,v),p(x,v),p(x,y),p(u,y)]
}

const ink='#222637', sea='#355764', wash='#80b4ac', gilt='#f7bf66'
const flax='#ffe9bd', rust='#c4553d', shell='#f59e77'
const tau=2*Math.PI

// The counters in the condensed capitals are punched out as separate paths.
const alphabet={
  A:'M0 52L9 0H19L28 52H20L18 42H10L8 52ZM11 34H17L14 12Z',
  B:'M1 0H21L26 5V20L22 25L27 29V46L21 52H1ZM9 7V22H16L18 20V9L16 7ZM9 29V45H17L19 43V31L17 29Z',
  H:'M1 0H9V21H19V0H27V52H19V29H9V52H1Z',
  K:'M1 0H9V23L19 0H28L17 23L29 52H20L12 32L9 38V52H1Z',
  L:'M1 0H9V44H26V52H1Z',
  M:'M1 52V0H11L17 29L23 0H33V52H25V20L19 41H15L9 20V52Z',
  N:'M1 0H9L20 33L19 0H27V52H19L8 20L9 52H1Z',
  O:'M1 6L7 0H21L27 6V46L21 52H7L1 46ZM9 10V42L12 45H16L19 42V10L16 7H12Z',
  R:'M1 0H20L26 6V24L20 30L28 52H19L12 31H9V52H1ZM9 8V24H16L18 21V10L16 8Z',
  T:'M0 0H28V8H18V52H10V8H0Z',
  Y:'M0 0H8L14 20L20 0H28L18 29V52H10V29Z'
}

function tools(g,random) {
  const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  function dot(c,x,y,r) {
    g.fillStyle=c
    g.beginPath()
    g.arc(x,y,r,0,tau)
    g.fill()
  }
  function path(c,d,width=0) {
    const p=new Path2D(d)
    if (width) {g.strokeStyle=c;g.lineWidth=width;g.stroke(p)}
    else {g.fillStyle=c;g.fill(p,'evenodd')}
  }
  function type(c,text,x,y,size,width,family='sans-serif') {
    g.font='bold '+size+'px '+family
    g.fillStyle=c
    g.textAlign='center'
    g.fillText(text,x,y,width)
  }
  function scratch(n,w,h,deep=false) {
    g.save()
    if (deep) g.globalCompositeOperation='destination-out'
    for (let j=0;j<n;j++) {
      const x=random()*w,y=random()*h
      const c=random()>.35?'#39293657':'#fff7c761'
      rect(c,x,y,1+random()**3*10,.4+random()**2*2.3)
      if (j%7===0) rect(c,x-3.2,y+1.9,4,1)
    }
    g.restore()
  }
  return {g,dot,rect,path,type,scratch,random}
}

function direction({g,dot,rect,path,scratch},west) {
  const enamel=west?'#236565':'#395367'
  rect(ink,0,0,376,100)
  rect(flax,4,4,368,92)
  rect(enamel,7,7,362,86)
  path('#ffffff13','M7 7H311L208 29L119 30L7 65Z')
  path('#06163538','M7 93H368V71L238 87H106Z')
  path(west?gilt:shell,'M14 50L35 19L56 50H43V78H28V50Z')
  path(flax,'M14 50L35 19V78H28V50Z')
  rect(flax,63,16,2,68)
  const text=west?'MANHATTAN':'BROOKLYN'
  for (const shadow of [true,false]) {
    g.save()
    g.translate(shadow?78:77,shadow?26:23)
    g.scale(west?.945:1.09,1.02)
    for (const ch of text) {
      path(shadow?'#201c3059':flax,alphabet[ch])
      g.translate(ch==='M'?38:33,0)
    }
    g.restore()
  }
  for (const x of [13,363]) for (const y of [14,86]) {
    dot(ink,x,y,3.4)
    dot(gilt,x,y-1,2.5)
    rect(flax,x-1.5,y-2,3,1.5)
  }
  scratch(270,376,100)
}

// Two copperplate panels, one for each lookout. The silhouettes meet the
// same tide at the same height. Above it, a rookery and the morning shift.
function engraving({g,dot,rect,path,scratch,random,type},bird) {
  const ocean=bird?'#255863':'#34485a', bronze='#df9257'
  rect(ink,0,0,384,150)
  rect(bronze,4,4,376,142)
  rect(ocean,7,7,370,136)
  g.save()
  g.beginPath()
  g.rect(12,12,360,100)
  g.clip()
  const x=bird?116:270
  const grad=g.createLinearGradient(0,0,0,96)
  grad.addColorStop(0,bird?'#387483':'#9a4c45')
  grad.addColorStop(1,bird?wash:shell)
  rect(grad,12,12,360,100)
  dot(gilt,x,66,50)
  dot(flax,x,66,44)
  for (let j=0;j<8;j++) {
    const y=17+j*10
    rect('#c55f4855',12,y,360,1+j*.24)
  }
  path('#ffdc9d','M18 45L76 39L88 34L146 32L118 42L67 46Z M235 30L293 25L302 23L380 19L345 29Z')
  for (let j=0;j<39;j++) {
    const x=11+9.8*j,h=random()**2*28+5
    rect(ocean,x,91-h,11,h)
    if (h>24) {
      rect(ocean,x+2,86-h,6,8)
      rect(ocean,x+4,77-h,1.6,12)
    }
    if (j%3===0) rect(gilt,x+1,93-h,2,h*.5)
  }
  rect(ink,12,87,360,25)
  for (let i=0;i<63;i++) {
    const u=12+random()*357,v=89+random()*21
    rect(Math.abs(u-x)<42?gilt:wash,u,v,random()*24+3,1.2)
  }
  if (bird) {
    // Long trailing feet, folded neck and raised pinions.
    path(ink,'M25 28L82 52L125 63L198 52L231 55Q232 40 253 41L303 54L253 51Q249 58 260 64Q264 75 233 77L167 78L76 86L153 70L61 62Z')
    path(flax,'M46 40L160 70L202 55L235 59Q235 39 256 45L266 50L249 50Q245 57 256 65Q256 73 228 74L173 76Z')
    path(ink,'M121 66L66 15L104 22L136 41L105 9L150 14L170 25L157 8L229 21L199 60L185 71Z')
    path(flax,'M132 62L81 23L133 36L182 63L129 22L163 30L193 55L175 16L225 23L213 31L194 62L178 69Z')
    path(wash,'M140 62L108 36L182 67L151 38L190 62L196 32L215 27L201 56L184 72Z')
    path(gilt,'M254 47L302 54L254 51Z')
    dot(ink,248,46.5,2.6)
    for (const t of [30,323,350]) {
      g.save()
      g.translate(t,111)
      path(ink,'M0 4L-13 -37L-2 -17L-4 -63L3 -31L19 -52L5 -12L14 -20L7 3Z')
      path(gilt,'M2 4L-2 -22L6 4Z')
      g.restore()
    }
  } else {
    path(ink,'M2 14Q70 60 188 65H367L385 54V62L362 71H182Q65 66 2 21Z M62 84V7H90V84H80V27L76 22L71 27V84Z')
    for (let j=0;j<17;j++) {
      const x=18+j*9
      rect(ink,x,9,1.4,32+x*.14)
    }
    path(ink,'M156 75L157 56H170V42H199L190 27L214 27L219 43H239V32H259V56L282 61L291 73L325 68L305 98H150L124 70Z')
    path(gilt,'M161 76L163 57H187V46H236V58H267L284 73Z')
    path(rust,'M202 30H210L216 43H208Z M133 74L315 74L311 82L146 81Z')
    for (let j=0;j<10;j++) rect(ink,168+j*11,62,8,9)
    for (let j=0;j<4;j++) rect(flax,192+j*10,48,8,7)
    path(flax,'M56 94L114 88L160 92L233 92L175 99L105 97Z M261 96L312 90L346 100L299 96L280 101Z')
    path(ink,'M209 24Q200 10 186 15Q174 10 162 18L106 24L158 24L197 20Z')
  }
  g.restore()
  type(flax,bird?'N I G H T   H E R O N':'M O R N I N G   F E R R Y',192,135,17,237,'serif')
  path(gilt,'M22 128L83 125L91 128L83 131Z M362 128L301 125L293 128L301 131Z')
  for (const x of [12,372]) for (const y of [12,138]) {
    dot(ink,x,y,4.5)
    dot(gilt,x,y-.6,3)
  }
  scratch(205,384,150)
}

function stencil({g,rect,dot,path,random},fork) {
  if (fork) {
    path(flax,'M9 169C13 108 26 88 63 51L49 40L116 4L102 78L88 67C55 97 47 117 44 166Z')
    path(gilt,'M13 165C14 127 28 88 68 51L56 41L111 10L99 70L87 61Q42 99 40 164Z')
  } else {
    path(flax,'M12 47L52 2L92 47H67V61H37V47Z')
    dot(flax,59,79,12.5)
    path(flax,'M25 112L40 93L61 94L77 111L89 113L87 124L72 122L62 115L60 128L86 162L74 171L48 141L31 171L18 166L36 130L39 109L33 116L30 131L18 130Z')
  }
  // Rubbed through along the grain, a few whole splinters lifted away.
  g.globalCompositeOperation='destination-out'
  for (let i=0;i<300;i++) {
    const x=random()*118,y=random()*174
    rect(ink,x,y,1+random()**3*13,random()*1.8+.3)
    if (i%11===0) rect(ink,x-4,y+2,4,1.8)
  }
}

function scraps({g,rect,dot,path,scratch,type},name) {
  if (name==='bird') {
    path(flax,'M3 25L29 5L65 3L71 14L98 23L90 43L52 49L62 66L45 70L32 52L9 43Z')
    path(ink,'M13 27L31 8L54 10L42 14L66 17L85 27L64 36L41 32L58 64L43 59L14 40Z')
    dot(gilt,58,22,5)
    path(rust,'M67 25L97 26L70 33Z')
  } else if (name==='moon') {
    dot(flax,41,41,39)
    dot(rust,41,41,36)
    dot(gilt,40,41,27)
    dot(rust,51,32,23)
    path(flax,'M47 54L51 32L38 27L54 25L61 12L59 25L71 30L57 33Z')
  } else if (name==='tide') {
    rect(flax,1,1,103,74)
    rect(sea,4,4,97,68)
    dot(gilt,29,28,19)
    path(wash,'M3 47Q25 54 50 32Q81 10 99 26Q59 20 64 41Q68 56 102 43V66H4Z')
    path(flax,'M2 39L36 40L67 19L95 18L71 22L54 42L20 49Z')
  } else if (name==='wheel') {
    dot(ink,41,41,39)
    dot(flax,41,41,35)
    dot(ink,41,41,29)
    g.translate(41,41)
    for (let i=0;i<8;i++) {
      g.rotate(tau/8)
      path(wash,'M0 23L-4 9L0 0L4 12Z')
    }
    dot(shell,0,0,7)
  } else if (name==='tape') {
    rect(rust,0,0,136,77)
    rect(flax,3,16,130,47)
    path(ink,'M5 56Q3 6 31 25T20 44Q37 21 41 49Q53 17 52 39T66 32Q53 73 88 27T81 43L113 22Q87 52 115 45L130 31M18 67L122 51',4)
  } else if (name==='badge') {
    rect(gilt,0,0,118,50)
    rect(ink,3,3,112,44)
    type(flax,'IN MEMORY',59,21,14,86,'serif')
    type(gilt,'J. & M.',59,40,19,66,'serif')
    for (const x of [9,109]) dot(gilt,x,25,3)
  } else if (name==='coin') {
    rect(sea,0,0,64,81)
    rect(flax,2,2,60,77)
    rect(ink,5,5,54,71)
    type(gilt,'25¢',32,40,30,46)
    type(flax,'TURN',32,59,14,42)
    path(gilt,'M16 65H42V62L52 67L42 71V69H16Z')
  } else if (name==='paint') {
    rect(flax,0,0,134,70)
    rect(sea,4,4,126,62)
    path(rust,'M4 66L4 43L130 20V66Z')
    type(flax,'OXIDE',67,37,28,116,'serif')
    type(flax,'NO. 07',67,59,18,90)
  } else if (name==='diary') {
    rect(flax,0,0,117,80)
    path(sea,'M1 46L20 48L39 39L51 45L68 43L90 49L116 50 M4 60L18 59L23 63L33 61L46 63M17 48L18 21L23 21L23 49M61 48L61 12L66 12L67 47M10 14Q28 41 62 11Q84 31 112 30M8 45L20 18L28 43M73 46L65 12L98 49M67 62L90 65L108 58',1.4)
    path(rust,'M70 53L99 53L92 60H74ZM81 52V32L96 49Z M79 52L69 51L80 38Z')
    rect('#99694a55',55,0,3,80)
  } else {
    rect(gilt,0,0,85,78)
    rect(ink,2,2,81,74)
    rect(gilt,5,5,75,68)
    type(ink,'WET',42,33,29,66)
    type(ink,'PAINT',42,62,29,67)
  }
  scratch(14,plates[name][2],plates[name][3])
}

export function enamel(low) {
  if (typeof document==='undefined') return null
  const sheet=document.createElement('canvas'),scale=low?.5:1
  sheet.width=W*scale
  sheet.height=H*scale
  const g=sheet.getContext('2d',{willReadFrequently:true})
  g.scale(scale,scale)
  const brush=tools(g,rng(1619))
  for (const [name,[x,y,w,h]] of Object.entries(plates)) {
    g.save()
    g.translate(x,y)
    g.beginPath()
    g.rect(0,0,w,h)
    g.clip()
    if (name==='west' || name==='east') direction(brush,name==='west')
    else if (name==='heron' || name==='packet') engraving(brush,name==='heron')
    else if (name==='walk' || name==='bend') stencil(brush,name==='bend')
    else scraps(brush,name)
    g.restore()
  }
  const map=new CanvasTexture(sheet)
  map.name='Promenade · wayfinding and small prints'
  map.anisotropy=4
  return map
}
