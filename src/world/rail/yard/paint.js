import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'

// Fragments of a produce company's signs, repaired windows and freight
// stencils. The painted lettering stays put when the light changes.
export function yardPaint() {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const g=canvas.getContext('2d',{willReadFrequently:true}), rand=rng(925511)
  const pick=choices=>choices[Math.floor(rand()*choices.length)]
  const rect=(x,y,w,h,ink)=>{ g.fillStyle=ink; g.fillRect(x,y,w,h) }
  const path=(d,ink,stroke=0)=>{
    const s=new Path2D(d)
    if(stroke) {g.lineWidth=stroke;g.strokeStyle=ink;g.stroke(s)}
    else {g.fillStyle=ink;g.fill(s)}
  }
  function tile(x,y,w,h,draw) {
    g.save()
    g.translate(x,y)
    g.beginPath()
    g.rect(0,0,w,h)
    g.clip()
    draw(w,h)
    g.restore()
    const l=(x+3)/1024, r=(x+w-3)/1024, t=1-(y+3)/1024, b=1-(y+h-3)/1024
    return [[l,b],[r,b],[r,t],[l,t]]
  }
  function text(str,x,y,px,width,ink,face='sans-serif') {
    g.save()
    g.font='900 '+px+'px '+face
    g.fillStyle=ink
    g.textAlign='center'
    g.fillText(str,x,y,width)
    g.restore()
  }
  function rub(w,h,n) {
    for(let i=0;i<n;i++) {
      const x=w*rand(), y=h*rand(), size=rand()**3*12+1
      const ink=pick(['#120f3561','#cdb79a53','#45233567','#8f574350','#c478583a'])
      rect(x,y,size,size*.19,ink)
      if(i%3===0)rect(x+size*.25,y-1,size*.44,size*.54,ink)
      if(i%5===0)rect(x+size*.15,y,1,size*1.43,ink)
    }
  }
  function wash(h,a,b) {
    const fill=g.createLinearGradient(0,0,0,h)
    fill.addColorStop(0,a);fill.addColorStop(1,b)
    return fill
  }
  function bricks(w,h,alpha) {
    g.globalAlpha=alpha
    for(let i=0;i<h/9;i++)for(let j=-1;j<w/24;j++) {
      const x=24*j+12*(i%2), y=i*9
      rect(x,y,24,1,'#3d3444')
      rect(x+23,y,1,9,'#402d3b')
      if(rand()<.4)rect(x,y+1,23,7,pick(['#cf947044','#63314880','#521e2850']))
      if(rand()<.3)rect(x+2,y+1,19,.54,'#dda784')
    }
    g.globalAlpha=1
  }
  function citrus(x,y,r,angle,fruit,shadow) {
    g.save()
    g.translate(x,y)
    g.rotate(angle)
    g.scale(r/65,r/65)
    const round='M-10 -52C33 -75 73 -42 65 8Q58 58 10 63C-48 72 -78 18 -59 -26Q-39 -62 -10 -52'
    path(round,'#39273b',10)
    path(round,shadow)
    path('M44 -45Q60 -24 46 7C31 41 -24 51 -57 16C-66 -11 -48 -61 -7 -50Q16 -61 44 -45',fruit)
    path('M-16 -39Q-42 -31 -44 -8Q-27 -29 -10 -32M7 -36L12 -31 4 -23 -7 -33','#ffe0a0')
    path('M-49 -2l4 5 -6 7 -1 -7M17 23l8 -9 -1 9 -10 6M18 30l6 -4 0 6 -5 2','#ef8550')
    path('M-10 -47Q-21 -64 -51 -85Q-8 -89 -6 -56Q7 -82 63 -80Q35 -47 -10 -47','#39273b',7)
    path('M-10 -47Q-21 -64 -51 -85Q-8 -89 -6 -56Q7 -82 63 -80Q35 -47 -10 -47','#2d665c')
    path('M-10 -47Q16 -68 54 -76L19 -64M-10 -47L-37 -78L-21 -69','#9baa73')
    g.restore()
  }
  const mural=tile(0,0,768,192,(w,h)=>{
    rect(0,0,w,h,'#754044')
    path('M-7 -2L777 1 740 172 653 168 656 186 5 181Z','#d79c64')
    rect(10,11,w-20,166,'#496a69')
    path('M10 141L234 12H271L13 164M122 177L523 12H579L168 177M535 177L756 45V83L554 177','#668477')
    path('M27 153L666 142 652 171 30 168Z','#26384a')
    g.save()
    g.translate(20,0)
    g.transform(.96,-.02,-.09,1,0,0)
    text('WEST SLIP',308,120,132,548,'#412739','serif')
    text('WEST SLIP',312,114,132,548,'#e7825d','serif')
    text('WEST SLIP',316,108,132,548,'#f1cf91','serif')
    g.restore()
    text('F R U I T   ·   I C E   ·   C O L D   S T O R A G E',294,159,24,529,'#f4c984')
    citrus(676,80,75,.35,'#eab64d','#d15b38')
    citrus(606,113,57,-.23,'#f09548','#ad443d')
    for(let i=0;i<34;i++) {
      const x=rand()*w, y=12+rand()*h
      rect(x,y,rand()*30,rand()*102,'#41233219')
    }
    bricks(w,h,.48)
    rub(w,h,1000)
  })
  const dial=tile(768,0,256,192,(w,h)=>{
    g.scale(w/h,1)
    g.translate(h/2,h/2)
    const disc=(r,c)=>{g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill()}
    disc(93,'#252436')
    disc(89,'#917353')
    disc(87,'#2a403d')
    disc(80,'#66453e')
    disc(77,'#ffdb91')
    disc(68,'#e7af78')
    disc(67,'#ffd99d')
    for(let i=0;i<60;i++) {
      rect(i%5?-1:-2.5,-76,i%5?2:5,i%5?5:15,'#3a2b39')
      g.rotate(Math.PI/30)
    }
    for(const [x,y,n] of [[0,-42,'12'],[49,6,'3'],[0,56,'6'],[-49,6,'9']])
      text(n,x,y,19,24,'#4f3743')
    text('W S',0,-21,9,24,'#754842')
    path('M6 2L-1 -5 -58 25 -45 26Z M-5 -2L5 -4 9 33 6 43 -1 32Z','#302433')
    path('M-9 4L52 -36','#a44134',2)
    disc(6,'#362536')
    disc(2,'#de8252')
  })
  const car=tile(0,192,736,176,(w,h)=>{
    rect(0,0,w,h,wash(h,'#4a3442','#ae5140'))
    for(let j=0;j<12;j++) {
      const x=1+j*61
      rect(x,9,58,153,wash(h,pick(['#91483d','#85403c','#85483f']),'#ac5243'))
      rect(x+2,12,2,140,'#ed8a6055')
      for(let i=0;i<12;i++) {
        rect(x+5,i*12+14,3,3,'#592f39')
        rect(x+6,i*12+14,2,1,'#db9779')
      }
      for(let i=0;i<7;i++)rect(x+rand()*52,6,rand()*6,rand()**3*112,'#4e26374d')
    }
    const cream='#f2d4a4'
    text('W. S.   F. R. T.',130,49,31,196,cream,'serif')
    rect(34,61,178,2,cream)
    text('7 1 8 0 5',126,92,28,164,cream,'monospace')
    text('BROOKLYN',618,48,19,141,cream)
    text('LIGHT WT   55400',90,134,12,117,cream,'monospace')
    text('LD LIMIT   97800',90,149,12,117,cream,'monospace')
    for(let i=0;i<5;i++)rect(551,61+6*i,64+rand()*64,3,cream)
    g.save()
    g.translate(477,86)
    g.transform(.88,-.11,-.24,.85,0,0)
    const ink='M0 42Q-12 -11 40 18L25 53L44 42L67 -5L86 4L63 49L95 12L111 13L109 35Q139 2 146 15Q157 35 132 56L168 34Q162 13 206 10L205 27L166 40L194 37L184 54L158 56L162 72L219 40M9 61L125 44L90 72L207 52'
    g.lineJoin='round'
    for(const [c,r] of [['#ffb04e',20],['#2f2541',14],['#8ca1b5',7]])path(ink,c,r)
    path('M6 66L144 51M179 21L194 15M41 9L50 -5M34 11L31 0','#ffe5ad',2)
    g.restore()
    rect(5,154,w-10,18,'#6134444a')
    rub(w,h,1200)
  })
  const fence=tile(736,192,288,176,(w,h)=>{
    for(let i=-12;i<24;i++) {
      const x=i*16
      for(const d of [-1,1]) {
        path('M'+x+' 0l'+d*144+' '+h,'#293340',2)
        path('M'+x+' 0l'+d*144+' '+h,'#8f7c78',.66)
      }
    }
  })
  const crate=tile(0,368,176,176,(w,h)=>{
    rect(0,0,w,h,'#533539')
    for(let i=0;i<5;i++) {
      const y=i*35
      rect(4,y,170,31,pick(['#c98859','#b0724e','#cf955e']))
      rect(5,y,168,2,'#edba7e')
      for(let j=0;j<24;j++)rect(rand()*w,y+rand()*28,rand()*65,.5+rand(),'#532d334a')
    }
    for(const x of [6,151]){
      rect(x,0,18,h,'#875541')
      for(let i=0;i<5;i++)rect(x+8,i*35+7,4,4,'#3c3034')
    }
    rect(37,36,100,97,'#e8be79')
    rect(41,40,92,89,'#37726a')
    citrus(89,80,29,.13,'#f9b044','#d85d44')
    text('SLIP',89,125,20,77,'#ffe19a','serif')
    rub(w,h,141)
  })
  const shutter=tile(176,368,240,176,(w,h)=>{
    rect(0,0,w,h,'#312d3e')
    for(let i=0;i<24;i++) {
      const y=i*7.55
      rect(0,y,w,6.5,'#645d68')
      rect(0,y,w,1.5,'#a88a79')
    }
    rect(7,6,w-14,h-10,wash(80,'#171f3290','#45354914'))
    for(let i=0;i<5;i++)rect(6+rand()*w,5,rand()*17,rand()*174,'#82484044')
    rub(w,h,501)
  })
  function sash(w,h,n,m,warm) {
    rect(0,0,w,h,'#2c2938')
    const cw=(w-8)/n, ch=(h-8)/m
    const pops=warm ? ['#f5d09e','#ffc798','#bd6253','#eab779'] : ['#466275','#4f495e','#516375','#867382']
    for(let i=0;i<n;i++)for(let j=0;j<m;j++) {
      const x=5+i*cw,y=5+j*ch
      const c=pick(pops)
      rect(x,y,cw-2,ch-2,wash(h,c,warm?'#b85c52':'#46485e'))
      rect(x,y+ch-4,cw-2,2,'#ffdfa95c')
      if(rand()<.34)rect(x,y,cw-2,rand()*ch,'#241d3466')
      if(rand()<.27)rect(x,y,cw-.5,ch-.5,'#1f344144')
    }
    if(warm){
      for(let j=0;j<n;j++) {
        const x=6+j*cw
        rect(x,h*.33,cw*.32,h*.65,'#47273d53')
        if(j%2)rect(x,h*.77,cw,h*.18,'#272333ad')
      }
      rect(11,h*.16,w*.54,3,'#fff1c2')
    }
    for(let x=-h;x<w;x+=w*.65)
      path('M'+x+' 0l'+h+' '+h,'#f7d7c531',w*.18)
    for(let i=0;i<=n;i++)rect(3+i*cw,0,i%4===0?5:2,h,'#352f3e')
    for(let i=0;i<=m;i++)rect(0,3+i*ch,w,i%3===0?4:2,'#393042')
    rub(w,h,Math.floor(w*h*.002))
  }
  const glass=tile(416,368,608,176,(w,h)=>sash(w,h,16,5,false))
  const windows=[0,1,2].map(i=>tile(i*128,544,128,256,(w,h)=>sash(w,h,3,6,i===1)))
  const numbers=[0,1,2,3,4].map(i=>tile(384,544+i*50,128,50,(w,h)=>{
    rect(0,0,w,h,'#2e5560')
    text('BAY   '+(i+1),w/2,36,30,109,'#f7d7a2')
    rub(w,h,42)
  }))
  const sign=tile(512,544,512,110,(w,h)=>{
    rect(0,0,w,h,'#97755a')
    rect(8,7,w-16,h-14,'#255360')
    rect(13,12,w-26,h-24,'#e9bd81')
    rect(16,15,w-32,h-30,'#375b63')
    text('SLIP  7    /    RECEIVING',w/2,69,42,449,'#ffe2a9')
    rect(31,81,450,3,'#e2ad75')
    rub(w,h,230)
  })
  const stencil=tile(512,654,512,74,(w,h)=>{
    rect(0,0,w,h,'#723f3a')
    text('KEEP TRACK CLEAR',w/2,57,55,w-29,'#f5c780')
    rub(w,h,302)
  })
  const danger=tile(512,728,512,72,(w,h)=>{
    rect(0,0,w,h,'#332f3e')
    for(let i=-1;i<9;i++)path('M'+i*64+' 0l50 75','#e5a650',24)
    rub(w,h,300)
  })
  const ghost=tile(0,800,512,224,(w,h)=>{
    rect(0,0,w,h,'#924b3d')
    text('COLD STORE',w*.5,121,118,w-32,'#ddaf79','serif')
    text('F R U I T    ·    I C E',w*.5,180,47,w-48,'#ecba82')
    rect(16,34,w-32,4,'#dda77d')
    rect(18,193,w-36,4,'#dfa77d')
    bricks(w,h,.68)
    rub(w,h,1140)
  })
  const mesh=tile(512,800,224,224,(w,h)=>{
    rect(0,0,w,h,'#312d40')
    for(let y=5;y<h;y+=10) {
      rect(0,y,w,6,'#60515b')
      rect(0,y,w,2,'#958086')
    }
    for(let x=0;x<w;x+=57)rect(x,0,5,h,'#4d4758')
    rub(w,h,221)
  })
  const poster=tile(736,800,144,224,(w,h)=>{
    rect(0,0,w,h,'#dfb97c')
    rect(10,10,w-20,h-20,'#bc5447')
    rect(10,55,w-20,99,'#3a6465')
    text('NIGHT',w/2,47,38,w-25,'#efc27c','serif')
    text('MARKET',w/2,200,37,w-26,'#efc27c','serif')
    citrus(72,110,40,.2,'#edb854','#e25c3c')
    rub(w,h,162)
  })
  const notice=tile(880,800,144,224,(w,h)=>{
    rect(0,0,w,h,'#837866')
    rect(9,9,w-18,h-18,'#dabe99')
    text('NOTICE',w/2,42,31,w-27,'#7b392e')
    text('DRIVERS',w/2,107,26,w-28,'#45334a')
    text('CHECK IN',w/2,135,26,w-28,'#45334a')
    text('AT GATE',w/2,163,26,w-28,'#45334a')
    rect(16,57,112,4,'#854137')
    rect(16,179,112,4,'#854137')
    rub(w,h,126)
  })
  const map=new CanvasTexture(canvas)
  map.name='West Slip • fruit labels, dial and glass'
  map.anisotropy=4
  return {map,mural,dial,car,fence,crate,shutter,glass,windows,numbers,sign,stencil,danger,ghost,mesh,poster,notice}
}
