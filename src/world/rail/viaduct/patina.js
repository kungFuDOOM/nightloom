import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'

// Painted in elevation. Separate UV islands keep rust, runs and inspection
// marks tied to the steel plates, even on the short bays by an intersection.
export function patina() {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 1024
  const g = canvas.getContext('2d',{willReadFrequently:true}), random = rng(631227)
  const pick = a => a[Math.floor(random() * a.length)]
  function rect(c,x,y,w,h) { g.fillStyle=c; g.fillRect(x,y,w,h) }
  function gradient(h, colors) {
    const grad = g.createLinearGradient(0,0,0,h)
    for (const [p,c] of colors) grad.addColorStop(p,c)
    return grad
  }
  function draw(d, color, size=0) {
    const path = new Path2D(d)
    if (size) { g.strokeStyle=color; g.lineWidth=size; g.stroke(path) }
    else { g.fillStyle=color; g.fill(path) }
  }
  function tile(x,y,w,h,paint) {
    g.save()
    g.translate(x,y)
    g.beginPath()
    g.rect(0,0,w,h)
    g.clip()
    paint(w,h)
    g.restore()
    const a=(x+4)/2048, b=(x+w-4)/2048, c=1-(y+h-4)/1024, d=1-(y+4)/1024
    return [[a,c],[b,c],[b,d],[a,d]]
  }
  function rivet(x,y,s=1) {
    const dot=(dx,dy,r,col)=>{
      g.beginPath()
      g.arc(x+dx*s,y+dy*s,r*s,0,2*Math.PI)
      g.fillStyle=col
      g.fill()
    }
    dot(-1,1.6,4.2,'#182035b0')
    dot(0,0,3.8,'#384153')
    dot(.7,-.9,3,'#677586')
    dot(1,-2.2,1.65,'#b3a392')
  }
  function flecks(w,h,count,size) {
    for (let i=0; i<count; i++) {
      const x=random()*w, y=random()*h
      const k=1+size*random()**3
      const c=pick(['#201a347a','#d2936759','#0c223c68','#8bb2bf48','#db6b4c55'])
      rect(c,x,y,k*.7,k*.25)
      rect(c,x+k*.58,y-k*.21,k*.39,k*.38)
      if (i%4===0) rect(c,x+k*1.1,y-k*.5,1,2)
    }
  }
  // Hand-drawn grease pencil names and a little paper glider.
  function scrawl(index) {
    const strokes=[
      'M10 39L27 29 33 69 61 26 51 75 77 41Q89 28 83 54Q66 79 76 42M93 39L99 62 136 26M125 38L117 65 146 49M140 36Q179 3 168 30L120 90M45 80L165 63 91 76M95 23Q63 25 52 12L84 19 90 7Z',
      'M7 61Q46 2 73 28Q79 42 38 44Q94 49 26 72L43 19 52 24M72 67L88 24 76 51 109 19 79 49 104 68M104 50Q146 8 130 44Q110 74 114 41L123 28M11 78Q85 66 153 72L114 77M132 48L148 26 150 51M150 31L167 23 158 48 169 38',
      'M12 60L156 11 103 83 76 59 48 84 48 63ZM48 63L141 19 76 59 48 84ZM65 40L35 21M37 43L8 29M97 19L71 4',
    ]
    const d=strokes[index%strokes.length]
    g.save()
    g.translate(16+random()*115,32+random()*36)
    g.transform(.75+random()*.53,-.15,-.04,.81+random()*.22,0,0)
    g.lineJoin='round'
    g.lineCap='round'
    g.globalAlpha=.7
    draw(d,'#182037',6)
    g.translate(1,-2)
    draw(d,pick(['#f4d6c7','#8cccc3','#d28d94','#292334']),3.5)
    g.restore()
  }
  function plate(w,h,i) {
    const mid=pick(['#4b737b','#486779','#436476','#52667b','#546878'])
    rect(gradient(h,[[0,'#242636'],[.16,'#364458'],[.59,mid],[.93,'#595167'],[1,'#303344']]),0,0,w,h)
    for (let j=0;j<14;j++) {
      const x=random()*w, d=8+random()*w*.2, y=15+random()*h
      rect(pick(['#61a5b618','#94787418','#15244315']),x,y,d,random()*h)
      rect('#16234513',x+2,y,d*.16,h)
    }
    for (let j=0;j<18;j++) {
      const x=random()*w, r=1+random()**3*10, y=j%3===0? h*.85:15
      const d=(.08+random()**3*.9)*h
      g.save()
      g.translate(x,y)
      g.scale(r,d)
      draw('M-1 0L1 -.05 .45 .15 .2 .74 0 1 -.07 .48 -.27 .5 -.35 .12Z',
        pick(['#543139aa','#814b42a0','#23283e91','#76434160']))
      g.restore()
      rect('#d7704459',x-.25*r,y,1,d*.55)
    }
    if (i>=12) scrawl(i)
    if (i===8 || i===16) {
      rect('#21324580',155,37,130,106)
      rect('#4a6974',150,33,132,106)
      rect('#7d8186',150,32,132,1.5)
      for (const x of [157,275]) for (const y of [39,132]) rivet(x,y)
      rect('#243645',176,57,80,57)
      g.fillStyle='#dee0d1'
      g.font='bold 28px monospace'
      g.fillText('E '+(97+i),180,89,73)
      for (let j=0;j<7;j++) rect('#b5b7b9',182+j*10,97,2+random()*7,3)
    }
    flecks(w,h,220,14)
    rect('#0b183e60',0,0,17,h)
    rect('#26314955',w-18,0,18,h)
    rect('#412d414e',0,h-18,w,18)
    for (const y of [16,h-16])
      for(let x=20;x<w-10;x+=23) rivet(x,y,.81)
    for (const x of [20,w-17])
      for(let y=38;y<h-30;y+=22) rivet(x,y,.96)
  }

  function throwUp(w,h) {
    plate(w,h,1)
    g.save()
    g.translate(38,18)
    g.transform(.98,-.022,-.14,1,0,0)
    const letters = [
      'M72 141L97 45Q110 9 146 32Q172 46 145 103C251 81 216 164 150 161L87 166Q60 165 72 141Z',
      'M201 93C202 11 364 -15 354 94C342 199 194 193 201 93ZM274 121Q286 113 289 82Q288 56 275 79C266 98 264 123 274 121Z',
      'M336 97C348 -10 516 8 500 111C490 191 317 199 336 97ZM412 120C424 128 452 61 429 70Q413 69 412 120Z',
      'M482 154L496 76C432 53 511 11 585 24C696 46 643 144 555 125Q563 171 510 166Q488 166 482 154ZM559 84Q605 76 562 62Z'
    ]
    g.lineJoin='round'
    g.lineCap='round'
    const ink='#271e36'
    for (let pass=0; pass<2; pass++) {
      g.save()
      if (!pass) g.translate(-7,8)
      for (const d of letters) draw(d,pass?'#f08165':ink,pass?27:35)
      g.restore()
    }
    for (const d of letters) {
      draw(d,ink,17)
      draw(d,gradient(160,[[0,'#7aacae'],[.39,'#c0ddd0'],[.68,'#9dc2c0'],[.685,'#6288a1'],[.97,'#4b6b87'],[1,'#322a4e']]))
      draw(d,ink,5)
    }
    draw('M110 55Q119 30 136 45M229 67Q243 44 276 43M371 59Q392 38 420 43M526 49Q534 37 571 39','#fff1cc',6)
    draw('M451 81L484 63 476 98 446 134 479 121 456 143 433 135 438 110Z',ink)
    draw('M649 144L735 99 714 159 689 144 674 169 674 146ZM674 146L735 99 689 144 674 169Z',ink,10)
    draw('M649 144L735 99 714 159 689 144 674 169 674 146ZM674 146L735 99 689 144 674 169Z','#edc580',4)
    for (const [x,y,d] of [[95,162,15],[120,159,27],[247,159,25],[481,152,32],[493,152,20],[380,155,14]]) {
      rect(ink,x,y,2,d)
      rect(ink,x-1,y+d-3,4,5)
    }
    g.restore()
    flecks(w,h,200,9)
  }
  function tread(w,h,center) {
    rect('#2b3040',0,0,w,h)
    for (let i=0;i<25;i++) {
      const x=4+i*(w-8)/25
      rect('#111a2bbf',x,0,11,h)
      rect('#625968',x+6,0,5,h)
      rect('#a5867a',x+6,0,1,h)
    }
    const pitch = (h-8)/(center?11:15)
    for (let i=4;i<h-6;i+=pitch) {
      rect('#493f50',0,i+4,w,4)
      rect(pick(['#97898c','#857986','#827580']),0,i,w,5)
      rect('#ceaa99',0,i,w,1.8)
      rect('#64575c',random()*w,i,w*.12,4)
    }
    for (const x of [4,w-13]) rect('#94818a',x,0,9,h)
    flecks(w,h,570,22)
  }
  const panels=Array.from({length:18},(_,i)=>tile((i%6)*336,Math.floor(i/6)*176,336,176,(w,h)=>plate(w,h,i)))
  const mural=tile(0,528,800,224,throwUp)
  const lattice=tile(800,528,864,224,(w,h)=>{
    rect('#242238',0,0,w,h)
    for(let x=4;x<w;x+=107) {
      g.save()
      g.translate(x,0)
      draw('M-57 18L50 205M-57 205L50 18','#445567',21)
      draw('M-57 18L50 205M-57 205L50 18','#586474',8)
      g.restore()
    }
    rect('#485064',0,0,w,43)
    rect('#54495e',0,h-43,w,43)
    for(let x=28;x<w;x+=53) {
      rivet(x,24,2.5)
      rivet(x,h-24,2.5)
    }
    flecks(w,h,380,28)
  })
  const stripe=tile(1664,528,384,224,(w,h)=>{
    rect('#633d45',0,0,w,h)
    for(let x=-370;x<500;x+=110) {
      g.save()
      g.translate(x,0)
      draw('M0 250L210 -20','#ffce80',48)
      g.restore()
    }
    flecks(w,h,600,28)
  })
  const grate=[tile(0,752,512,272,tread),tile(512,752,512,272,(w,h)=>tread(w,h,true))]
  const wood=[]
  for (let i=0;i<3;i++) wood.push(tile(1024,752+64*i,1024,64,(w,h)=>{
    rect(pick(['#684747','#745050','#57424b']),0,0,w,h)
    for (let j=0;j<280;j++) rect(pick(['#161b3440','#b7897833']),random()*w,random()*h,20+random()**2*180,1+random()**4*6)
    for (const x of [229,795]) {
      rect('#18192996',x-93,0,186,h)
      rect('#453748',x-68,0,136,h)
      for (const dx of [-51,51]) {
        rect('#786266',x+dx-12,7,24,h-14)
        for (const y of [15,49]) rivet(x+dx,y,2)
      }
    }
    flecks(w,h,90,20)
  }))
  const handrail=[]
  for(let i=0;i<2;i++) handrail.push(tile(1024,944+i*40,1024,40,(w,h)=>{
    const paint=i===0?'#777886':'#8d8191'
    rect(gradient(h,[[0,'#d4b29f'],[.18,'#a49aa4'],[.2,paint],[.77,paint],[1,'#50485e']]),0,0,w,h)
    for (let j=0;j<14;j++) {
      const a=random()*w, y=6+random()*25
      rect('#51475766',a,y,8+random()**3*66,1+random()*4)
      rect('#d8ac9752',a-6,y-1,4+random()**3*62,1)
    }
    for (const x of i===0?[64,77,323,857,865]:[117,298,312,563,580,787]) {
      g.save()
      g.translate(x,0)
      g.scale(.32+random(),.32+random()*.83)
      draw('M-4 0L25 1 22 5 14 7 12 11 5 10 2 20 1 34 -1 19 -3 15 -9 12 -10 5Z','#844637')
      draw('M-7 3L18 1 9 8 2 8 0 17 -2 10 -9 8Z','#622e3a')
      g.restore()
    }
    if(i===0) {
      rect('#34303d',698,0,4,h)
      for(const x of [686,714]) rivet(x,21,1.24)
    }
    flecks(w,h,120,12)
  }))
  // At the far ends of the avenue a single narrow island carries 65 ties
  // and their bolt plates. The setting sun catches a sliver of each edge.
  const ties=tile(2016,0,32,528,(w,h)=>{
    rect('#252438',0,0,w,h)
    for(const x of [9,23]) rect('#302738',x-2,0,4,h)
    for(let y=6;y<h;y+=8) {
      rect(pick(['#684747','#745050','#57424b']),4,y,24,3.5)
      rect('#89605a',4,y,24,.72)
      for(const x of [9,23]) rect('#403242',x-1.5,y,3,3.5)
    }
  })
  const map = new CanvasTexture(canvas)
  map.anisotropy=4
  map.name='El • paint, rust and stencils'
  return {map,panels,mural,lattice,stripe,grate,wood,handrail,ties}
}
