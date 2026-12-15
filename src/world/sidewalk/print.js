import { CanvasTexture } from 'three'
import { rng } from '../batch.js'
import { cast } from './wardrobe.js'

const tiles = {
  mac:[640,0,256,224], varsity:[640,224,256,224], quilt:[640,448,256,192],
  knit:[0,640,256,256], crease:[256,640,256,256], denim:[512,640,256,256],
  hair:[768,640,256,192], paper:[768,832,232,184], pack:[0,896,208,128],
  knitBand:[208,896,256,128], laces:[464,896,184,128], apron:[896,0,128,224],
  canvas:[896,224,128,224], phone:[896,448,128,192], sleeve:[648,896,120,128],
  white:[1000,1000,24,24]
}
cast.slice(0,16).forEach((_,i)=>tiles[i]=[(i%4)*160,Math.floor(i/4)*160,160,160])

// UV origin is the hem. Leave gutters for minification.
export function texel(name,u,v) {
  const [x,y,w,h]=tiles[name]
  return [(x+3+u*(w-6))/1024,1-(y+3+(1-v)*(h-6))/1024]
}

const hex = n=>'#'+n.toString(16).padStart(6,'0')
const soot='#201724', light='#ffedc2'

function printFace(p,d,i) {
  const {g,rect,draw,oval,line}=p
  const hue=hex(d.complexion)
  rect(0,0,192,192,hue)
  // A warm raccoon of bounced light, then the nose, cheek and lip planes.
  const grad=g.createLinearGradient(0,0,192,0)
  for(const [t,v] of [[0,'#321b3b99'],[.26,'#321b3b16'],[.54,'#fff0ac3b'],[.79,'#4d15252e'],[1,'#321b3b88']])grad.addColorStop(t,v)
  rect(0,0,192,192,grad)
  draw('M22 95Q35 75 79 60L36 127 10 130 M160 68L157 122 176 136 169 46Z','#fa86802b')
  draw('M0 143Q82 194 172 154L192 192H0Z','#48183263')
  draw('M45 74Q80 47 125 63L110 69 98 65 56 78Z','#ffda9b4d')
  const long=i%3===0, lash=d.lip||i===6, angled=i%4===2
  const black=i===0||i===8 ? '#503843' : soot
  for(const sign of [-1,1]) {
    g.save()
    g.translate(96,0)
    g.scale(sign,1)
    oval(30,127,17,12,'#de4d4751',.3)
    draw('M15 117L44 107 51 122 42 119 47 131 42 127 30 126Z','#ffb8904a')
    draw('M8 112Q8 85 29 84L51 92 54 98 15 110Z','#49173676')
    // Slivers of warmer light on the raised lids and a deliberate dry edge.
    draw('M10 107Q23 89 43 103L31 102 18 103Z','#ffe7c856')
    draw('M11 108Q23 119 42 107Q29 121 14 113Z','#61243765')
    if(angled)g.transform(1,-.083,0,1,0,1.91)
    const y=long?105:106
    g.translate(25,y)
    g.scale(1.02,lash?1:long?.86:.92)
    draw('M-13 2Q-6 -9 4 -6L15 -2Q9 6 -4 5Z','#f8d2b7')
    draw('M-12 2L-4 -6 4 -5 14 -1Q3 -3 -12 2Z','#6230425c')
    oval(-.5+sign*(i%2?1:-1),-.79,5.98,5.98,soot)
    oval(-1+sign*(i%2?1:-1),1.65,4,2.39,'#854431')
    oval(-.5+sign*(i%2?1:-1),-.7,3.9,4.6,'#150f21')
    oval(-2*sign,-2.86,1.48,1.55,'#fff9df')
    draw('M-14 3Q-5 -14 14 -5L19 -7 15 -1Q-4 -10 -14 3Z','#251427')
    if(lash)draw('M7 -5L19 -9 17 -5 21 -6 14 0Z','#221322')
    line('M-6 5Q0 7 8 3','#622737',1)
    line('M-7 -8Q-2 -13 11 -9','#4c1b2a',1.1)
    g.translate(0,-17+(i%2?1:-2)*sign)
    g.scale(1,lash?.79:1.12)
    draw('M-17 0L-11 -4Q4 -10 10 -7L23 -1 11 -3Q-9 2 -13 2Z',black)
    line('M-10 -5Q2 -11 14 -6 M-16 -2L-11 -6','#392339',1.18)
    g.restore()
  }
  if([1,3,7,10].includes(i))for(let k=0;k<28;k++){
    const x=96+(k%2?1:-1)*(9+p.random()*27)
    oval(x,118+p.random()*9,.56+.6*p.random(),.75,'#572131a0')
  }
  draw('M88 115L94 121 101 87 102 116 108 132 97 135 83 131 91 129Z','#79273745')
  draw('M92 105L95 126 89 131 92 128Z','#ffcb936b')
  draw('M84 131Q91 127 96 134L100 131 108 130 103 135 94 138 90 134 85 134Z','#55203799')
  draw('M85 132L87 130 94 134Z M99 134L105 130 108 132Z','#422033')
  line('M91 129L96 128 M91 115L94 121','#ffe2b49a',1.82)
  if(d.beard){
    draw('M0 104L37 120Q68 158 78 138L89 136 111 139Q125 151 155 113L192 89V192H0Z',hex(d.dye))
    draw('M73 153Q96 134 118 153L112 162 82 164Z',hue)
    for(let i=0;i<108;i++){
      const x=28+p.random()*141, y=178-Math.abs(90-x)*.55+p.random()*13
      line('M'+x+' '+y+'l2 -7','#db897745',.58+p.random())
    }
  }
  const smile=[1,5,9,11,14,15].includes(i)
  if(d.lip){
    draw('M75 152L91 146 96 148 101 146 117 151 102 159 88 158Z','#a33541')
    draw('M77 152Q97 163 115 151L104 161 91 162Z','#e26a59')
  }else draw('M76 152Q97 146 114 152L102 159 92 159Z','#a630376c')
  line(smile?'M73 150Q89 155 95 154L119 149':'M77 152L94 153 102 152 116 153','#4a1e32',smile?2.4:1.83)
  line('M88 158L98 159','#ffb896bb',1.7)
  line('M90 164L102 164','#64263888',2.31)
  if(d.moustache||d.beard){
    draw('M59 155Q71 144 91 137L99 139 105 137Q121 138 131 153L120 149 127 154 98 146 79 150 75 153Z',d.beard?hex(d.dye):black)
    line('M66 155L78 148M100 141L114 145 M109 141L119 146','#efb98f55',1.21)
  }
}

function cloth(p,key){
  const {g,rect,draw,line,oval,random}=p
  const shadow='#251738', paper='#fff4de'
  rect(0,0,256,256,'#f8f1ef')
  for(let j=0;j<32;j++){
    const x=random()*257,y=random()*226
    draw('M'+x+' '+y+'l'+(9+random()*19)+' '+(-6+random()*8)+' -4 3 9 0 -15 4Z',j%3?'#3c124018':'#ffdd9d30')
  }
  if(['knit','knitBand'].includes(key)){
    for(let x=0;x<256;x+=7){
      rect(x,0,2.1,256,'#402c463f')
      for(let y=0;y<270;y+=13)line('M'+x+' '+y+'l3 7 3 -7','#56374a31',1.62)
    }
    for(const y of (key==='knit'?[33,58,184,214]:[18,210])){
      rect(0,y,256,11,'#44193381')
      rect(0,y+12,256,3,light)
      rect(0,y+20,256,3,'#381c3679')
    }
    if(key==='knit') {
      for(let x=-16;x<270;x+=32){
        draw('M'+x+' 122l16 -37 16 37 -16 37Z','#6227478e')
        line('M'+x+' 86l16 36 -16 36','#f4debd',1.8)
        line('M'+x+' 108l16 36 16 -36 M'+x+' 136l16 -36 16 36','#fff7c7aa',1.66)
        line('M'+(x+16)+' 85l16 -14 16 14 M'+(x+16)+' 159l16 14 16 -14','#33153891',4.32)
        rect(x+13,112,6,20,'#e5b88877')
        rect(x+10,117,12,9,'#fff4c2d1')
      }
    }
    return
  }
  if(key==='hair'){
    rect(0,0,256,256,'#c0b6c8')
    for(let i=0;i<192;i++){
      const x=random()*296-20,y=random()*250
      const dx=(random()-.45)*13
      line('M'+x+' '+y+'q-12 -46 '+dx+' -95',i%3?'#36223d99':'#fff9e099',.74+random()**3*6)
    }
    return
  }
  if(key==='quilt'){
    for(let y=25;y<256;y+=43){
      const d='M0 '+y+'Q64 '+(y-32)+' 128 '+(y+2)+'Q192 '+(y-27)+' 256 '+y
      line(d,'#30213c4e',17)
      line(d,'#381d388c',4)
      g.translate(0,8)
      line(d,paper,4)
      g.translate(0,-8)
    }
  }
  const leg=key==='denim'||key==='crease'
  for (const s of [-1,1]) {
    g.save()
    g.translate(s<0?256:0,0)
    g.scale(s,1)
    draw('M35 0L73 0 61 64 76 104 58 142 66 174 72 249 36 256 48 182 42 78Z','#37274628')
    line('M62 0L60 84 65 167 62 256','#26163077',1.6)
    if(key==='mac'){
      draw('M96 17L117 21 129 118 87 42 100 38 91 33Z','#562e4354')
      line('M94 20L110 45 93 46 127 117','#251c346f',1.5)
      draw('M73 131L93 138 90 148 71 143Z',shadow)
      draw('M72 129L95 135 93 143 71 139Z','#b1a5ab')
      line('M70 128L95 135',paper,1.63)
    }else if(leg){
      line('M89 2L85 26 62 41','#351e3771',2.7)
      line('M13 29L46 30 44 64 28 72 11 65Z','#492b3959',2.1)
      line('M3 0L53 12 62 26','#341c3283',1.73)
      draw('M66 123L115 130 80 130 96 137 69 136ZM64 208L124 199 67 212 96 222 73 223Z','#23173566')
    }else {
      draw('M67 196L94 142 99 146 73 199Z','#3c2946ad')
      line('M67 196L94 142',paper,1.63)
      if(key==='varsity')draw('M63 0L90 0 113 37 73 48Z','#39173384')
    }
    for(let k=0;k<6;k++){
      const y=69+random()*181, x=random()*28+48
      draw('M'+x+' '+y+'l24 -6 -11 5 21 0 -12 2 -28 0Z','#512a4328')
    }
    g.restore()
  }
  if(leg)return
  rect(125,1,6,255,'#412c44ae')
  rect(126,2,1.5,255,paper)
  if(key==='mac'){
    line('M130 113L131 149 132 222 131 245','#34253a52',2.5)
    for(const x of [3,251]){
      line('M'+x+' 16l2 51 -3 56 1 57 -2 64','#68445d54',1.7)
    }
  }else{
    for(let y=3;y<256;y+=4)rect(127,y,3,1.1,'#ac9ba1')
    draw('M132 58L137 59 136 69 132 68Z','#ffe6b1')
    line('M13 3L14 9 127 81 242 13','#21152a49',2)
    rect(0,231,256,7,'#281d3c71')
    rect(0,248,256,3,'#3829419c')
  }
}

function printObject(p,key) {
  const {g,rect,draw,oval,line,random}=p
  if(key==='paper'){
    rect(0,0,256,256,'#dfcdb3')
    rect(9,14,125,22,'#6b333c')
    for(let k=0;k<9;k++)rect(14+13*k,18,5+random()*5,14,'#eedab3')
    rect(145,14,84,8,soot)
    rect(145,25,93,5,'#8b5a48')
    rect(9,40,238,4,soot)
    for(let j=0;j<8;j++)for(let k=0;k<43;k++){
      const x=9+j*30, y=51+4.4*k
      rect(x,y,14+10*random(),1.9,'#8f7062')
    }
    rect(130,45,117,121,'#ceb9a4')
    rect(131,52,113,17,'#3a3749')
    g.save()
    g.translate(64,0)
    g.scale(.972,1)
    rect(69,73,116,87,'#e3885f')
    oval(132,101,23,23,'#ffca7e')
    draw('M69 133L92 92 108 137 109 106 110 109 124 139 141 116 153 134 167 96 185 147 185 160 69 160Z','#40334e')
    g.restore()
    rect(8,118,109,69,'#b67c57')
    draw('M11 183L12 163 31 155 36 132 56 141 73 137 73 159 86 151 104 182Z','#583648')
    for(let k=0;k<4;k++)rect(22+23*k,164+random()*8,11,7,'#f6cd8e')
    rect(0,124,256,4,'#46303d55')
    rect(128,0,6,256,'#46303d33')
  }else if(key==='phone'){
    rect(0,0,256,256,'#3e4d78')
    rect(0,0,256,34,'#263055')
    rect(13,11,39,5,light)
    for(let j=0;j<5;j++){
      const x=j%2?107:12,y=j*37+53
      rect(x,y,132,31,j%2?'#ec9558':'#66c4c9')
      for(let i=0;i<3;i++)rect(x+6,y+4+i*8,66+50*random(),4,'#fff9e0')
    }
  }else if(key==='canvas'){
    rect(0,0,256,256,'#e7d6bf')
    oval(130,128,81,72,'#ad4139')
    draw('M103 153Q65 105 46 128L108 89 135 104 180 62 173 112 206 122 143 131 130 174Z','#f4d499')
    draw('M94 116L155 120 113 168 50 185Z','#303957')
    line('M78 158L136 133 113 175 M112 142L86 164','#f7f0c7',4)
    for(let i=0;i<23;i++)rect(43+random()*170,201+random()*16,12,3,'#62333a86')
  }else if(key==='apron'){
    rect(0,0,256,256,'#efdbc0')
    for(let j=0;j<24;j++)rect(9+j*10,0,4,256,'#c05545')
    rect(59,112,138,82,soot)
    rect(61,102,133,87,'#f2d8ab')
    oval(127,57,33,26,'#8c2841')
    for(let k=0;k<9;k++)rect(83+random()*81,121+random()*26,8,3,'#bd7457')
  }else if(key==='pack'){
    rect(0,0,256,256,'#3d2937')
    draw('M5 14L249 8 250 238 7 246Z','#ffe2a9')
    rect(17,28,220,191,'#315669')
    oval(147,101,53,76,'#ffbb61')
    draw('M17 169L43 79 86 161 113 127 159 198 177 135 196 161 228 57 237 81 237 218H17Z','#bf4442')
    draw('M17 188L43 128 67 158 91 118 129 201 161 178 191 194 208 145 237 208 237 219H17Z','#3c3854')
    draw('M70 100L51 73 72 84 96 63Z M144 160L126 135 145 145 167 125Z','#ffe3b4')
    for(let i=0;i<12;i++){
      rect(17+18*i,15,9,4,'#64323f')
      rect(13+19*i,228,8,4,'#64323f')
    }
  }else if(key==='laces'){
    rect(0,0,256,256,'#b8adc3')
    line('M88 0L102 180 154 180 168 0','#3920369c',5)
    for(let i=0;i<5;i++){
      const y=i*30+15
      line('M95 '+y+'l67 14 M95 '+(y+12)+'l67 -13',light,5)
    }
  }else {
    rect(0,0,256,256,'#fcf4ef')
    for(let x=0;x<256;x+=13)line('M'+x+' 0l3 44 -4 65 2 51 -1 96','#94152e17',1.56)
    draw('M21 42L36 48 49 72 25 64 17 79Z M238 49L227 53 207 84 234 66Z','#51284125')
    draw('M84 107L137 129 180 118 139 134 174 132 147 142 133 143Z M26 134L68 143 47 145Z','#4d293853')
    draw('M42 149L91 144 47 154Z M69 204L109 213 82 213 101 221 55 216Z M220 177L153 192 213 185Z','#6135514a')
    line('M3 96L57 102 90 116 M92 135L168 123 M52 217L89 223 122 216','#fff6b5cb',2.16)
    line('M67 45L65 74 60 131 64 161 63 256 M187 40L193 91 188 144 194 220 192 255','#43223d64',1.7)
  }
}

export function printAtlas() {
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=1024
  const g=sheet.getContext('2d',{willReadFrequently:true})
  const p={g,random:rng(611011),
    rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)},
    draw(path,color){g.fillStyle=color;g.fill(new Path2D(path))},
    line(path,color,width){g.strokeStyle=color;g.lineWidth=width;g.stroke(new Path2D(path))},
    oval(x,y,w,h,c,r=0){g.beginPath();g.ellipse(x,y,w,h,r,0,2*Math.PI);g.fillStyle=c;g.fill()}
  }
  p.rect(0,0,1024,1024,'#fff')
  for(const [key,[x,y,w,h]] of Object.entries(tiles)){
    if(key==='white')continue
    const face=cast[key], side=face?192:256
    g.save()
    g.translate(x,y)
    g.scale(w/side,h/side)
    g.beginPath()
    g.rect(0,0,side,side)
    g.clip()
    if(face)printFace(p,face,+key)
    else if(['mac','varsity','quilt','knit','knitBand','crease','denim','hair'].includes(key))cloth(p,key)
    else printObject(p,key)
    for(let j=0;j<side*4;j++){
      p.rect(side*p.random(),side*p.random(),1+p.random()*3,p.random()*1.7,j%2?'#32264117':'#ffe9b616')
    }
    g.restore()
  }
  const atlas=new CanvasTexture(sheet)
  atlas.name='Sidewalk • portraits and dress patterns'
  atlas.anisotropy=2
  return atlas
}
