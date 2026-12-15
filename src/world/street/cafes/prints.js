import { BufferAttribute, CanvasTexture } from 'three'
import { caps, ink, oval, rect } from '../../blocks/type/letter.js'
import { rng } from '../../batch.js'

// One column of the print sheet per café. From top to bottom, the sandwich
// board, one gore of the parasol, the table surface, then a few small papers.
const size = 448
const chalk = '#ffeac9', ochre = '#ffbd5a', rose = '#f66863'
const carbon = '#26233d', tide = '#52a5a0', mulberry = '#732644'

function guava(c) {
  rect(c,'#25434b',0,0,112,160)
  oval(c,'#206064',54,71,46,44)
  ink(c,'#204048','M4 40L110 30V83L6 85Z')
  ink(c,ochre,'M26 10l-4 7m67-8-3 7M4 38l103-9M6 84l96-6',1.6)
  caps(c,'HOY',40,10,32,8,chalk,29)
  c.save()
  c.rotate(-.067)
  caps(c,'PASTELITOS',4,23,94,16,mulberry,6,.1)
  caps(c,'PASTELITOS',5,21,94,16,ochre,6,.1)
  c.restore()
  // A fruit cut open against the leaves. Hand-lettered price in the corner.
  ink(c,'#369884','M29 90Q15 45 61 43Q58 64 29 90M35 75Q32 42 10 53Q7 70 35 75')
  ink(c,'#8cd7a2','M31 82Q35 62 51 52M30 75L14 57',1.7)
  oval(c,'#cba334',52,79,21,25,.57)
  oval(c,chalk,53,79,18,22,.57)
  oval(c,rose,52,80,15,19,.57)
  for(let i=0;i<8;i++)oval(c,ochre,51+Math.cos(i*.79)*8,80+Math.sin(i*.79)*11,1.5)
  ink(c,rose,'M65 95Q93 97 97 71L68 75Z')
  ink(c,chalk,'M66 95Q95 97 97 71',3)
  ink(c,ochre,'M71 55q4-10 8-6q3 5-9 12h10M86 61l1-6h5v6h-6M88 54l1-6h7M99 50l-1 11q6 2 5-11Z',1.6)
  oval(c,ochre,83,61,1.3)
  caps(c,'GUAYABA',16,108,80,13,rose,9,.1)
  caps(c,'Y QUESO',23,124,66,11,chalk,12)
  ink(c,ochre,'M12 144Q36 139 97 142M25 148L65 145',1.5)
}

function bagel(c) {
  rect(c,'#252b43',0,0,112,160)
  oval(c,'#5999a3',56,73,45)
  oval(c,'#2b4455',56,73,41)
  for(let i=0;i<19;i++){
    c.save()
    c.translate(56,73)
    c.rotate(i*.329)
    rect(c,'#6e9da0',-1.5,26,3,12)
    c.restore()
  }
  ink(c,'#b34749','M4 11H107L100 40H10Z')
  caps(c,'BAGELS',12,17,86,19,chalk,2,.046)
  // Everything seasoning, a serrated bed of lettuce, three folds of lox.
  oval(c,mulberry,57,89,34,11)
  oval(c,'#e78e43',56,86,34,10)
  ink(c,'#b0ca72','M18 78L26 86L33 83L43 89L54 84L61 87L78 82L90 85L96 75L28 69Z')
  ink(c,rose,'M17 72Q20 88 41 74Q60 86 70 76Q94 85 95 71L64 62Z')
  oval(c,chalk,56,70,35,9)
  oval(c,'#e38141',56,65,35,12)
  oval(c,ochre,56,62,32,11)
  oval(c,'#a0433b',55,61,13,4)
  for(let i=0;i<15;i++){
    const a=i*2.42
    oval(c,i%3?carbon:chalk,56+23*Math.cos(a),62+7*Math.sin(a),2,.9,a)
  }
  caps(c,'HAND ROLLED',14,111,84,10,ochre)
  caps(c,'FRESH LOX',16,126,80,13,chalk,4,.08)
  ink(c,rose,'M23 147Q48 143 92 146',2)
}

function blossom(c) {
  rect(c,'#f3cf99',0,0,112,160)
  oval(c,'#d34a49',51,65,43)
  // 茶, brush drawn. A sprig of jasmine crosses the lower right of the seal.
  ink(c,chalk,'M19 46L77 41L83 46L20 51ZM30 35L38 36L40 56L34 52ZM59 33L66 34L59 55L55 53ZM50 48Q41 67 16 73Q31 73 50 58Q67 72 84 69Q69 65 53 51ZM26 77L71 72L75 78L31 81ZM45 66L53 65L52 96L41 89L46 91ZM37 81L42 85L22 91ZM57 83L64 80L74 92Z')
  ink(c,'#317575','M104 66Q73 73 80 98Q98 99 104 66M93 104Q92 87 65 86Q63 103 93 104M91 101Q65 109 62 116Q82 120 91 101')
  for(let i=0;i<5;i++){
    const a=i*1.256
    oval(c,'#fff5ce',86+7*Math.sin(a),97+7*Math.cos(a),4,8,-a)
  }
  oval(c,ochre,86,97,4)
  caps(c,'JASMINE',12,117,88,19,'#213c50',5)
  caps(c,'TEA HOUSE',19,141,74,9,'#a33c40',16)
  ink(c,'#a33c40','M13 23V11H28M88 11H99V22',2)
}

function jazz(c) {
  rect(c,'#482638',0,0,112,160)
  oval(c,'#bd3c48',56,85,49)
  oval(c,'#ed765a',54,82,42)
  ink(c,ochre,'M5 13L98 7V19L7 25Z')
  caps(c,'TONIGHT',20,13,62,7,carbon,14)
  // The steam from the cup becomes a bass clef.
  ink(c,'#31203c','M6 43L108 60V124L6 115Z')
  caps(c,'LIVE JAZZ',9,28,90,23,ochre,6,.105)
  caps(c,'LIVE JAZZ',8,27,90,23,chalk,6,.105)
  oval(c,rose,53,111,33,4)
  ink(c,ochre,'M31 94Q33 118 67 108L74 94Z')
  ink(c,ochre,'M70 96Q95 88 76 107H68',3)
  oval(c,chalk,52,94,22,4.8)
  oval(c,'#642d45',52,95,18,3)
  ink(c,chalk,'M53 91Q25 81 39 66C52 51 76 69 48 80Q64 65 48 65Q36 66 40 76Z')
  oval(c,ochre,47,71,4)
  for(const y of [66,73])oval(c,chalk,65,y,2)
  caps(c,'7 PM',10,128,42,19,chalk)
  caps(c,'NO',63,128,21,7,rose)
  caps(c,'COVER',62,138,40,9,ochre)
}

function parasol(c,i,random) {
  // The two steep lines are the turned seams of the canvas, not stripes
  // projected across the whole umbrella. Keep their highlights off-centre.
  const [body,seam] = [
    ['#da4745','#ffcf78'], ['#52799a','#ffedc1'],
    ['#369480','#fbcd71'], ['#9e3446','#fb8564']
  ][i]
  rect(c,body,0,0,112,120)
  ink(c,'#52163833','M56 0L14 119H38ZM56 0L110 120H86L89 100Z')
  ink(c,'#ffe2ae3f','M56 0L0 120H14ZM56 0L93 120L84 105Z')
  ink(c,seam,'M5 116L56 4L107 116',1.75)
  ink(c,seam,'M0 105Q52 111 112 105V111Q55 116 0 111')
  if(i===1)ink(c,seam,'M56 0L20 120H37L56 0L77 120H94Z')
  if(i===2){
    // A faint five-petal rosette, sun-bleached in the middle of each panel.
    for(let j=0;j<5;j++){
      const a=j*1.256
      oval(c,'#edd39188',56+7*Math.sin(a),81+7*Math.cos(a),4,9,-a)
    }
    oval(c,seam,56,81,4)
  }
  if(i===3)ink(c,'#ffcf7da6','M9 103L30 87L46 98L55 62L67 98L86 88L103 101L56 82Z')
  for(let n=0;n<36;n++){
    const x=random()*112, y=36+random()*84
    rect(c,'#ffdea14f',x,y,.5+random()*.8,random()*5)
  }
}

function tabletop(c,i,random) {
  const brass='#c99552'
  if(i===0) {
    rect(c,'#e2b290',0,0,112,112)
    for(let x=0;x<112;x+=16)for(let y=0;y<112;y+=16) {
      rect(c,random()<.22?'#267382':'#3e8084',x+1,y+1,15,15)
      ink(c,'#7fbbaf','M'+(x+1)+' '+(y+8)+'l7 -6 7 6-7 6Z')
      oval(c,brass,x+8,y+8,2)
    }
  } else if(i===1) {
    rect(c,'#eadabc',0,0,112,112)
    c.fillStyle='#7d383a65'
    for(let x=0;x<112;x+=16){
      c.fillRect(x,0,7,112)
      c.fillRect(0,x,112,7)
    }
  } else if(i===2) {
    rect(c,'#9b6148',0,0,112,112)
    for(let j=0;j<7;j++){
      rect(c,random()<.5?'#ce8c61':'#c07850',0,j*16,112,15)
      for(let k=0;k<5;k++)rect(c,'#72413957',random()*102,j*16+random()*15,8+random()*38,random())
    }
  } else {
    rect(c,'#604451',0,0,112,112)
    for(let j=0;j<95;j++)oval(c,j%4?'#8e6c71':'#dfa088',random()*112,random()*112,1.4,.52,random()*3)
    ink(c,'#ffc66a','M8 56L56 8L104 56L56 104ZM14 56L56 14L98 56L56 98Z',1.2)
  }
  c.lineWidth=1
  for(const [r,tint] of [[52,brass],[54,carbon],[50,'#fae2ae']]){
    c.strokeStyle=tint
    c.beginPath();c.arc(56,56,r,0,6.284);c.stroke()
  }
  c.strokeStyle='#69252690'
  c.beginPath();c.arc(33,82,8,.8,5.5);c.stroke()
  oval(c,'#71273c66',40,89,2.3,1.4)
}

function papers(c,i,random) {
  rect(c,'#f6e7c8',0,0,56,56)
  if(i===0){
    oval(c,'#b15432',28,28,26)
    oval(c,'#e18e56',27,29,23)
    ink(c,chalk,'M26 43C30 36 12 35 13 23Q15 14 23 19Q28 21 30 25Q40 11 44 22C48 29 35 35 26 43')
    ink(c,'#ad542f','M18 24Q26 36 39 23Q31 35 26 34Q22 29 18 24')
    ink(c,chalk,'M5 26Q9 44 23 47L12 40Z')
  }else if(i===1) {
    caps(c,'THE ALMANAC',3,3,49,7,carbon,2)
    caps(c,'DAILY MINI',3,13,21,4,mulberry)
    for(let x=0;x<8;x++)for(let y=0;y<8;y++){
      rect(c,random()<.24?carbon:'#b2a795',3+x*4,19+y*4,3.45,3.45)
    }
    for(let j=0;j<11;j++)rect(c,'#5e5050',37,17+j*3,6+random()*10,1.3)
    ink(c,'#475386','M7 25q4 3 6-1t5 1m-4 5 9 4 8 11',1.1)
  }else if(i===2) {
    for(let y=8;y<=42;y+=17){
      for(let j=0;j<5;j++)rect(c,'#9b8477',5,y+2*j,46,.72)
      for(let x=9;x<50;x+=6){
        const n=y+random()*8
        oval(c,carbon,x,n,1.8,1.3,-.28)
        rect(c,carbon,x+1,n-6,1,6)
      }
    }
    ink(c,rose,'M19 27q4-11 12-7t-5 15q-12 0-5-9',1.25)
  }else if(i===3) {
    // A coffee-stained sketch of a skyline on a folded napkin.
    ink(c,'#303959','M4 36L5 28L12 32V24L18 25L19 20L24 21V32L27 31V15L31 13L35 18V26L41 22V25L46 27L48 35L51 36M27 15L32 18L31 33M13 37L39 35L43 33M31 16V7M17 21L22 16L27 22M7 42l23-2m3 1 14-1M13 45l29-2',1.23)
    ink(c,'#9244397c','M2 21C4 9 21 8 20 20Q19 27 11 29',2)
  }else if(i===4){
    rect(c,'#f7cf84',0,0,56,56)
    oval(c,'#bd5d22',28,28,26)
    oval(c,'#db7d28',26,29,22)
    ink(c,'#73964b','M28 10Q8 11 13 28Q25 24 28 10M20 25Q36 22 42 38Q23 45 20 25')
    ink(c,chalk,'M30 7Q50 15 47 38Q47 16 30 7')
  }else if(i===5) {
    rect(c,'#fae7be',0,0,56,56)
    for(let j=0;j<6;j++)rect(c,'#ae5247',7,14+j*4,17+random()*22,1)
    caps(c,'THANK YOU',7,5,42,5,mulberry)
    ink(c,mulberry,'M9 47L16 40L15 47L26 39L21 46L42 41M8 49L48 40',1.5)
  }else if(i===6){
    // The remaining crate-paper liner, folded on the diagonal.
    for(let x=-40;x<56;x+=11)for(let y=0;y<56;y+=11){
      const r=x+y*.7
      rect(c,'#c85143',r,y,5,5)
      rect(c,'#d07853',r+5,y+5,5,5)
    }
  }else rect(c,'#ffffff',0,0,56,56)
}

export function printSheet() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const c = canvas.getContext('2d',{willReadFrequently:true})
  const random = rng(4212)
  const boards = [guava,bagel,blossom,jazz]
  function cell(x,y,w,h,draw,i) {
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    draw(c,i,random)
    c.restore()
  }
  for(let i=0;i<4;i++){
    cell(i*112,0,112,160,boards[i],i)
    cell(i*112,160,112,120,parasol,i)
    cell(i*112,280,112,112,tabletop,i)
  }
  for(let i=0;i<8;i++)cell(i*56,392,56,56,papers,i)
  const map = new CanvasTexture(canvas)
  map.name='Pastry cases and set lists'
  return map
}

// Negative U marks drawn shapes through Batch. Unprinted surfaces use the
// white chip on the last row. Inset all illustrations for the mip chain.
function crop(x,y,w,h) {
  return (u,v)=>[-(x+2+(w-4)*u)/size,1-(y+2+(h-4)*(1-v))/size]
}

export const menu = i=>crop(i*112,0,112,160)
export const canopy = i=>crop(i*112,160,112,120)
export const table = i=>crop(i*112,280,112,112)
export const slip = i=>crop(i*56,392,56,56)
export const corners = uv=>[uv(0,0),uv(1,0),uv(1,1),uv(0,1)]

export function applyPrints(geometry,tables) {
  const a=geometry.attributes
  const coords=a.uv.array, points=a.position.array
  const source=a.color.array, surface=a.surface.array
  const uv=new Uint16Array(coords.length), colors=new Uint8Array(source.length)
  for(let j=0,k=0;j<coords.length;j+=2,k+=3){
    const u=coords[j]
    uv[j]=Math.round((u<0?-u:.9375)*65535)
    uv[j+1]=Math.round((u<0?coords[j+1]:.0625)*65535)
    // Broad strokes of amber from the paper lamps. Keep the cooler iron
    // in the shade, darkening where each chair leg meets its rubber foot.
    const x=points[k], y=points[k+1]
    const d=Math.min(Math.abs(x-tables[0][0]),Math.abs(x-tables[1][0]))
    const amber=Math.max(0,1-d*.86-Math.abs(y-.886)*1.22)
    if(y<.189)surface[k+2]*=.67+1.73*y
    if(!surface[k+1] && amber>0)surface[k+1]=-.182*amber
    colors[k]=Math.min(255,Math.round(255*source[k]+amber*27))
    colors[k+1]=Math.min(255,Math.round(255*source[k+1]+amber*7))
    colors[k+2]=Math.round((255-amber*21)*source[k+2])
  }
  geometry.setAttribute('uv',new BufferAttribute(uv,2,true))
  geometry.setAttribute('color',new BufferAttribute(colors,3,true))
}
