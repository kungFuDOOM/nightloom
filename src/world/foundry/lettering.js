import { rng } from '../batch.js'
import { canvas, texture } from './paint.js'

const patches={
  mill:[0,512,512,512], mark:[512,512,512,512], trim:[1024,0,512,384],
  doors:[1024,384,512,128], ink:[1024,512,512,128], script:[1024,640,512,128],
  seed:[1024,768,512,128], labels:[1024,896,512,128]
}

// Allow a window bay to be cut from a tile, with unbroken staining around
// the corners of each opening.
export function region(id,l=0,b=0,r=1,t=1) {
  const [x,y,w,h]=typeof id==='number' ? [(id%4)*256,(id>>2)*256,256,256] : patches[id]
  const u=s=>(x+5+s*(w-10))/1536, v=s=>1-(y+5+(1-s)*(h-10))/1024
  return [[u(l),v(b)],[u(r),v(b)],[u(r),v(t)],[u(l),v(t)]]
}

function patch(g,box,fn) {
  const [x,y,w,h]=box
  g.save()
  g.translate(x,y)
  g.beginPath()
  g.rect(0,0,w,h)
  g.clip()
  fn()
  g.restore()
}

function letter(g,text,color,y,w,h,family='sans-serif') {
  g.save()
  g.fillStyle=color
  g.font='900 100px '+family
  g.textAlign='center'
  g.translate(256,y)
  const m=g.measureText(text)
  g.scale(w/m.width,h/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
  g.fillText(text,0,0)
  g.restore()
}

const bone='#ffe2ad', crimson='#9a3843', lake='#39596b'
function emblem(g,x,y,r,col) {
  g.save()
  g.translate(x,y)
  g.scale(r,r)
  g.fillStyle=col
  g.beginPath()
  g.moveTo(-1,-.51)
  g.lineTo(-.23,-.3)
  g.lineTo(.17,.12)
  g.lineTo(.38,-.41)
  g.lineTo(.87,-.81)
  g.lineTo(.73,-.28)
  g.lineTo(.41,.23)
  g.lineTo(1,.22)
  g.lineTo(.39,.47)
  g.lineTo(-.36,.61)
  g.lineTo(-.88,.94)
  g.lineTo(-.61,.61)
  g.lineTo(-.87,.46)
  g.lineTo(-.19,.35)
  g.lineTo(-.75,-.11)
  g.closePath()
  g.fill()
  g.restore()
}

function distress(g,rnd,h,fade=1) {
  g.globalCompositeOperation='destination-out'
  for(let i=0;i<175*fade;i++){
    const x=512*rnd(),y=h*rnd(),w=7+rnd()*28
    for(let j=0;j<19;j++){
      g.globalAlpha=.14+.69*rnd()
      g.fillRect(x+w*(rnd()-.5),y+.6*w*(rnd()-.5),.9+8*rnd()**2,1+5*rnd()**2)
    }
    if(i%3===0){
      g.globalAlpha=.19
      g.fillRect(x,y,5*rnd(),64*rnd())
    }
  }
  g.globalAlpha=.6
  for(let y=0;y<h;y+=8.5){
    g.fillRect(12,y,490,.78)
    for(let x=0;x<500;x+=24) if(rnd()<.36) g.fillRect(x,y,.89,8.5)
  }
}

function wall(g,rnd,id) {
  const l=256*(id%4), t=256*(id>>2)
  patch(g,[l,t,256,256],()=>{
    g.fillStyle='#f9f6ef'
    g.fillRect(0,0,256,256)
    // Rain wash and the ghost of whitewash, clustered at the jambs.
    for(let i=0;i<95;i++){
      const x=rnd()*256,y=rnd()<.7?202:rnd()*256
      const w=1+12*rnd()**2,h=4+87*rnd()**2
      g.fillStyle=rnd()<.25?'#93787f30':'#61435b1e'
      g.fillRect(x,y,w,h)
      g.fillStyle='#76434e19'
      g.fillRect(x+w*rnd(),y-rnd()*8,w*.23,h*2)
    }
    for(let i=0;i<57;i++){
      const x=rnd()*256,y=rnd()*256
      g.fillStyle=rnd()<.48?'#fffdf383':'#81565f20'
      for(let j=0;j<5;j++){
        g.fillRect(x+14*(rnd()-.5),y+14*(rnd()-.5),2+16*rnd(),.8+4*rnd())
      }
    }
    const shade=g.createLinearGradient(0,0,256,0)
    for(const [t,c] of [[0,'#32263784'],[.12,'#3d2f4300'],[.83,'#52334700'],[1,'#55374754']]){
      shade.addColorStop(t,c)
    }
    g.fillStyle=shade
    g.fillRect(0,0,256,256)
    g.fillStyle='#361d3652'
    g.fillRect(37,204,183,13)
    g.fillStyle='#301b3128'
    g.fillRect(31,216,192,5)
  })
}

function hand(g,id) {
  const col=id==='ink'?'#f5dec1':id==='script'?'#2f263e':'#efb786'
  g.lineCap='round'
  g.lineJoin='round'
  g.strokeStyle=col
  g.lineWidth=7
  const strokes={
    ink:[
      'M68,80 Q112,17 174,22 Q185,43 102,98 M143,57 C170,58 175,62 145,90 Q159,93 223,42 Q161,116 236,67 C257,45 265,52 237,77 C225,100 286,75 323,18 Q258,112 293,80 L328,51 Q266,113 351,69',
      'M98,106 Q268,69 409,89 M211,100 L323,91 M83,61 L50,38 M82,49 L80,26 M97,42 L106,17'
    ],
    script:[
      'M119,102 L167,18 L183,78 L139,57 L194,95 M180,88 L219,38 L204,76 L256,30 L220,90 Q263,45 276,48 Q273,67 259,72 L290,62 Q282,82 259,98 Q324,57 357,15 L316,87 L388,45 L361,82',
      'M107,35 C89,7 64,69 166,80 C305,102 447,33 413,87 Q392,106 240,104 M397,56 L404,32 M402,95 L417,111'
    ],
    seed:[
      'M135,72 L177,25 L190,75 L244,21 L207,91 Q285,16 251,56 C233,89 261,84 268,67 L283,37 L309,91 L299,29 L339,60 L365,26 L349,82 L394,51',
      'M116,95 L413,84 L285,95 M92,63 L119,64 M123,48 L94,34 M144,33 L133,14'
    ]
  }
  for(const path of strokes[id]) g.stroke(new Path2D(path))
  g.fillStyle=col
  g.fillRect(230,82,2,28)
  g.fillRect(334,74,1.5,19)
}

export function walls() {
  const g=canvas(1536,1024),rnd=rng(41307)
  for(let i=0;i<8;i++) wall(g,rnd,i)
  patch(g,patches.mill,()=>{
    g.fillStyle=lake
    g.fillRect(15,15,482,482)
    g.strokeStyle=bone
    g.lineWidth=4
    g.strokeRect(24,24,464,464)
    g.fillStyle=bone
    g.fillRect(40,243,432,173)
    letter(g,'LARK',crimson,224,419,180,'serif')
    letter(g,'LARK',bone,216,419,180,'serif')
    letter(g,'PAPER',crimson,353,410,103)
    letter(g,'M  I  L  L  S',lake,404,391,38)
    letter(g,'BROOKLYN    •    N.Y.',bone,468,400,32)
    distress(g,rnd,512,2.9)
  })
  patch(g,patches.mark,()=>{
    g.fillStyle=bone
    g.beginPath()
    g.arc(256,256,226,0,Math.PI*2)
    g.fill()
    g.strokeStyle=crimson
    g.lineWidth=12
    g.stroke()
    emblem(g,249,180,150,lake)
    letter(g,'LARK',crimson,371,302,57,'serif')
    letter(g,'EST.    1908',lake,406,187,20)
    distress(g,rnd,512,2.4)
  })
  patch(g,patches.trim,()=>{
    letter(g,'LOFTS',bone,203,464,178)
    g.fillStyle=bone
    g.fillRect(22,231,468,5)
    letter(g,'LARK  BUILDING',bone,313,464,53)
    distress(g,rnd,384,1.7)
  })
  patch(g,patches.doors,()=>{
    g.fillStyle='#a04f43'
    g.fillRect(8,9,496,110)
    letter(g,'RECEIVING',bone,97,449,69)
    distress(g,rnd,128,.27)
  })
  for(const id of ['ink','script','seed']) patch(g,patches[id],()=>{
    hand(g,id)
    distress(g,rnd,128,.43)
  })
  patch(g,patches.labels,()=>{
    g.fillStyle='#523a4a'
    g.fillRect(15,10,482,108)
    letter(g,'L A R K   •   P R E S S',bone,88,435,53)
    distress(g,rnd,128,.27)
  })
  return texture(g)
}
