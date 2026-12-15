import { CanvasTexture, Uint16BufferAttribute, Uint8BufferAttribute } from 'three'
import { caps, ink, oval, rect } from '../../blocks/type/letter.js'
import { rng } from '../../batch.js'

const width=480, height=448
const paper='#fff5db', tar='#292239', ochre='#f6b534', red='#ff571b'

// UVs on painted surfaces carry a negative U until the unprinted
// vertices have been moved to a small white corner of the sheet.
const tiles={
  stack:[6,6,206,302], plate:[222,6,252,148],
  stripe:[222,164,252,53], spool:[222,227,145,145],
  cone:[377,227,97,96], lower:[6,318,206,39],
  hot:[6,366,121,76], hose:[137,366,75,76],
  chalk:[222,382,145,60], glove:[377,333,43,64],
  lens:[430,333,44,44], coffee:[377,408,97,34], blank:[439,384,30,17]
}

export function sample(key,u,v) {
  const [x,y,w,h]=tiles[key]
  return [-(x+.5+u*(w-1))/width,1-(y+.5+(1-v)*(h-1))/height]
}

export function patch(key) {
  return [sample(key,0,0),sample(key,1,0),sample(key,1,1),sample(key,0,1)]
}

export function bindSheet(g) {
  // These models are shared by many meshes. Store the final sheet
  // coordinates as normalized 16-bit values, the tints as bytes.
  const {uv,color}=g.attributes
  const coords=new Uint16BufferAttribute(uv.count*2,2,true)
  const tint=new Uint8BufferAttribute(uv.count*3,3,true)
  const [u,v]=sample('blank',.5,.5)
  for(let i=0;i<uv.count;i++){
    if(uv.getX(i)<0)coords.setXY(i,-uv.getX(i),uv.getY(i))
    else coords.setXY(i,-u,v)
    tint.setXYZ(i,color.getX(i),color.getY(i),color.getZ(i))
  }
  return g.setAttribute('uv',coords).setAttribute('color',tint)
}

// Broken runs of paint. A gouge often leaves a bright, upturned edge.
function chips(c,r,n,w,h) {
  for(let i=0;i<n;i++){
    const x=r()*w, y=r()*h, d=.45+r()**3*5
    rect(c,'#642c3277',x,y,d,.55+r()*1.6)
    rect(c,'#ffe6b860',x+d*.2,y+1.2,d*.8,.8)
    if(i%4===0)rect(c,'#35233588',x-1.6,y+1,r()*1.5,1)
  }
}

function bolt(c,x,y,r) {
  oval(c,'#37263e99',x,y+1.5,r*1.34)
  oval(c,'#423541',x,y,r)
  oval(c,'#988780',x,y,r*.79)
  oval(c,'#e4ccb2',x,y-r*.32,r*.7,r*.36)
  rect(c,'#514559',x-r*.52,y,r,1)
}

function stack(c,r,w,h) {
  // Corrugated sections with a lap joint. Low stripes take the worst wear.
  for(let i=0;i<4;i++){
    const y=33+i*67
    rect(c,'#e1d7c9',0,y,w,32)
    rect(c,paper,0,y+1,w,28)
    rect(c,'#ff9c58',0,y+32,w,1.4)
  }
  for(let j=0;j<58;j++){
    const y=6*j-2
    rect(c,'#55294b29',0,y,w,.85)
    rect(c,'#fff1bd45',0,y+1,w,.72)
  }
  ink(c,'#c132222b','M0 0H44L41 263L31 206L29 302H0ZM166 0H183L168 302L163 193Z')
  ink(c,'#ffdf9966','M50 0H55L50 118L48 54ZM45 137L49 64L45 270L42 218ZM123 42L122 151L118 67Z')
  for(let i=0;i<44;i++){
    const x=r()*w, y=r()**.6*h
    ink(c,i%4?'#6c323436':'#ffebc561',
      'M'+x+' '+y+'l'+(.6+r()*3)+' -2 -1 '+(4+52*r())+'Z')
  }
  for(const x of [21,162]){
    rect(c,'#7625378b',x,0,1.55,h)
    rect(c,'#ffeebe77',x+1.6,0,1.3,h)
    for(let y=15;y<h;y+=41)bolt(c,x+4,y,1.05)
  }
  // Heat stains, one old patch beneath the fresh one.
  ink(c,'#5c314e61','M0 0H206V14L183 7L179 18L177 6L144 9L143 37L139 17L90 7L74 10L0 7ZM0 301V267L13 285L32 280L68 289L71 266L83 282L130 291L157 269L148 283L206 273V302Z')
  ink(c,'#69303e62','M31 292L36 249L68 253L62 298Z')
  rect(c,'#b4b2a6',32,255,31,32)
  rect(c,'#40465e',34,258,27,5)
  for(let i=0;i<4;i++)rect(c,'#4e425a',35,265+4*i,23-i,1)
  chips(c,r,212,w,h)
  for(let i=0;i<47;i++){
    const x=r()*w,y=h-43*r()**2
    rect(c,'#5b365c80',x,y,.87+r()*3,r()*6)
  }
}

function hot(c,r,w,h) {
  // Decal curling up at one corner. Keep the letters sharp at eye level.
  ink(c,'#482538','M0 0H121V76H0Z')
  ink(c,'#ffeacb','M2 2H119V61L107 72H2Z')
  rect(c,'#a3241c',4,4,113,31)
  caps(c,'HOT',25,7,71,25,paper,18)
  caps(c,'STEAM',8,39,104,27,tar,7)
  ink(c,'#937262','M103 72L119 56L117 66Z')
  ink(c,paper,'M104 72L108 58L119 56Z')
  chips(c,r,19,w,h)
}

function plate(c,r,w,h) {
  // Rust is heaviest at the bevel and around the two lifting sockets.
  rect(c,'#713d37',0,0,w,h)
  rect(c,'#a06340',2,2,w-4,h-4)
  rect(c,'#5c5360',5,5,w-10,h-10)
  ink(c,'#99756c77','M5 5H210L75 26L90 30L6 47ZM19 144L243 77L245 140Z')
  for(let i=0;i<90;i++){
    const x=r()*w, y=r()*h
    ink(c,i%3?'#2725374f':'#be958866','M'+x+' '+y+'l'+(4+59*r())+' -4 -8 3Z')
  }
  rect(c,ochre,5,5,w-10,4)
  rect(c,ochre,5,h-9,w-10,4)
  ink(c,ochre,'M5 8V65L10 62L11 10ZM247 73V142H242V78Z')
  for(let i=0;i<180;i++){
    const d=r()*4, y=i%2 ? 4+d : h-6-d
    rect(c,'#4a3542dc',r()*w,y,.75+r()*6,.8+r()*2.2)
  }
  // Shallow welds with intermittent glints.
  for(let i=0;i<84;i++){
    rect(c,'#d1966a',i*3,1+r(),2,.8)
    rect(c,tar,i*3,145+r(),2,1.2)
  }
  for(const x of [21,231]){
    oval(c,'#af6b4d',x,74,12)
    oval(c,'#393144',x,74,9)
    oval(c,'#b8a487',x,75,7.3)
    oval(c,tar,x,73.8,6.7)
    rect(c,'#463842',x-8,71,16,5)
    rect(c,'#957b67',x-8,71,16,1)
  }
  caps(c,'BK   23',163,107,66,19,'#f1cb84',14)
  for(let x=169;x<=217;x+=15)rect(c,'#66515b',x,107,1.2,20)
  // A boot track crossing the last two digits.
  for(let i=0;i<3;i++){
    c.save()
    c.translate(62+52*i,20+47*i)
    c.rotate(-.47+i*.07)
    for(let j=0;j<6;j++)ink(c,'#322937aa','M-5 '+(j*3)+'l5 2 5 -2v1.6l-5 2 -5 -2Z')
    rect(c,'#302439aa',-3,22,7,4)
    c.restore()
  }
  chips(c,r,258,w,h)
}

function stripe(c,r,w,h) {
  for(let x=-90;x<w;x+=62)
    ink(c,red,'M'+x+' 0h31l52 53H'+(x+52)+'Z')
  ink(c,'#77152544','M0 0H70L128 53L81 40L96 53H0ZM167 53L243 0H252V53Z')
  ink(c,'#ffe8c554','M0 0L108 0L176 2L95 5L65 4L0 9Z')
  rect(c,'#592239a8',0,h-5,w,4)
  rect(c,'#ffdaad',0,1,w,1.5)
  for(const x of [16,w-16]){
    bolt(c,x,10,3.6)
    bolt(c,x,h-13,3.6)
  }
  chips(c,r,145,w,h)
  ink(c,'#6c3f44','M0 47L7 28L6 46L24 49L12 53H0ZM152 48L215 43L198 47ZM240 4L252 0V15Z')
}

function lower(c,r,w,h) {
  ink(c,red,'M0 0H16L50 41H32ZM190 41L156 0H174L206 41ZM0 18L18 41H0ZM191 0H207V18Z')
  caps(c,'UTILITY WORK',46,9,114,22,tar,6)
  rect(c,'#8d38355c',0,h-3,w,3)
  for(const x of [14,w-14])bolt(c,x,20,2.8)
  chips(c,r,72,w,h)
}

function cone(c,r,w,h) {
  for(const [y,d] of [[13,21],[41,15]]){
    rect(c,'#efdbc9',0,y,w,d)
    rect(c,'#fff9f2',0,y+1,w,d-3)
    rect(c,'#a32d32',0,y+d,w,.8)
  }
  ink(c,'#9d1c265c','M0 0H13L19 96H0ZM54 96L55 42L60 9L61 38L71 0H88L80 96Z')
  ink(c,'#ffe7b377','M18 8L23 89L16 67ZM38 0L38 51L35 35ZM29 24L30 77L28 83Z')
  for(const y of [3,75,87]){
    rect(c,'#932036',0,y,w,1.3)
    rect(c,'#ffd193',0,y-1,w,1.1)
  }
  rect(c,'#842531',0,h-5,w,5)
  chips(c,r,48,w,h)
}

function spool(c,r,w,h) {
  for(let i=0;i<7;i++){
    const x=i*21
    rect(c,['#d09559','#ae704c','#c4844d'][i%3],x,0,21,h)
    for(let j=0;j<16;j++)rect(c,j%3?'#91554274':'#e8cc869c',x+r()*20,r()*h,1,r()**2*72)
    rect(c,'#4e3641',x,0,1.4,h)
    rect(c,'#ebc681',x+1.4,0,1,h)
  }
  ink(c,'#6b392bcc','M59 4L54 35L54 14ZM105 142L117 109L114 124Z')
  for(const [x,y] of [[44,45],[100,45],[44,99],[100,99],[40,72]])bolt(c,x,y,4)
  oval(c,'#74463e',72,72,18)
  oval(c,'#bf9673',72,72,15)
  oval(c,'#856358',72,72,13)
  oval(c,tar,72,71,9)
  caps(c,'RETURN',43,19,57,12,tar,16)
  ink(c,'#24344c','M48 118H97V112L112 121L97 129V124H52Z')
  ink(c,'#dbc88f','M51 117L89 119L71 121Z')
  chips(c,r,90,w,h)
}

function hose(c,r,w,h) {
  for(let j=0;j<8;j++){
    const y=j*9.5
    rect(c,'#19172b',0,y,w,9.5)
    rect(c,'#30515e',0,y+1.5,w,6.5)
    rect(c,'#67a3a3',0,y+2,w,2.5)
    rect(c,'#242541',r()*w,y+1,r()*15,5.5)
    rect(c,'#c2c9bc',r()*w,y+2,r()*16,1)
  }
  rect(c,'#16333c37',0,0,w,h)
}

// Oil crayon and blue spray on the old pavement. A second measurement
// has been corrected, leaving a broken line under the W.
function chalk(c,r,w,h) {
  c.scale(w/206,h/71)
  const white='#f4e2c4', blue='#42c6ff'
  c.lineCap='round'
  ink(c,'#1a1a2bcc','M1 55L64 50L155 53L210 47M138 28L139 47M167 21L168 65M7 27L198 23',1.2)
  ink(c,white,'M7 38L11 10L32 8M6 14L74 10M44 12L52 10M143 9L193 5L188 24M100 64L11 68L15 48',2.3)
  ink(c,blue,'M0 44L31 40M42 39L96 36M87 31L99 36L86 42M165 32L204 28M114 25L118 44L124 31L130 41L134 22M153 15L147 51',3.5)
  ink(c,white,'M42 20L61 18L52 30M68 16L67 22M74 15L73 20',2)
  for(let i=0;i<176;i++)oval(c,i%2?'#44bbf8bb':'#e9ddc699',r()*206,r()*71,r()*.84)
  c.globalCompositeOperation='destination-out'
  for(let i=0;i<275;i++)rect(c,'#0009',r()*206,r()*71,.8+r()*4,.5+r())
}

function glove(c) {
  c.scale(1,.9)
  ink(c,'#633a33','M11 70L12 59L5 51L1 30Q2 27 6 28L12 39L9 9Q13 5 15 9L17 25V3Q20 0 23 3L24 26L26 6Q30 4 31 7L30 28L34 15Q37 13 39 17L36 47L34 57L37 69Z')
  ink(c,'#d08b3f','M12 68L14 59L6 49L2 30L5 29L15 42L10 9H14L18 31V4H22L24 31L27 7H30L28 34L35 16H38L35 47L32 57L35 67Z')
  ink(c,'#ffcf6e','M17 34L16 48L4 32L5 29L14 42ZM20 6L21 34L33 33L31 42L20 38ZM34 21L31 35L36 30Z')
  ink(c,'#825043','M19 35L22 52L32 43L33 52L16 56ZM21 4H18L18 27Z')
  rect(c,'#63353b',11,56,24,11)
  rect(c,'#c56440',12,57,22,8)
  rect(c,'#e0cda3',19,58,9,5)
}

function lens(c) {
  for(let i=0;i<8;i++)oval(c,i%2?'#ffae47':'#ff5b19',22,22,21-2*i)
  oval(c,'#fff499',22,22,6)
  ink(c,'#fff9b8','M5 21Q6 7 23 5Q13 8 5 21M27 33L37 27Q35 35 22 38Z')
}

function coffee(c){
  for(let x=0;x<97;x+=8){
    ink(c,paper,'M'+x+' 2h5v4h-3M'+x+' 28h5v4h-3',1.2)
  }
  rect(c,paper,0,8,97,1)
  rect(c,paper,0,26,97,1)
  for(const x of [13,61]){
    oval(c,paper,x,17,10)
    c.save()
    c.translate(x,17)
    ink(c,'#bf4b32','M-7 5Q-11-3 0-7Q11-4 7 5Z')
    ink(c,paper,'M-3 3Q-7-2 0-6Q8-2 3 3Z')
    c.restore()
  }
}

export function worksSheet(low) {
  const sheet=document.createElement('canvas')
  sheet.width=low?360:width
  sheet.height=low?336:height
  const c=sheet.getContext('2d',{willReadFrequently:true}), r=rng(517882)
  c.scale(sheet.width/width,sheet.height/height)
  function paint(key,bg,draw) {
    const [x,y,w,h]=tiles[key]
    c.save()
    c.translate(x,y)
    if(bg)rect(c,bg,-3,-3,w+6,h+6)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    draw?.(c,r,w,h)
    c.restore()
  }
  paint('stack',red,stack)
  paint('plate','#86494a',plate)
  paint('stripe',paper,stripe)
  paint('spool','#884836',spool)
  paint('cone',red,cone)
  paint('lower','#efdbb9',lower)
  paint('hot',tar,hot)
  paint('chalk',null,chalk)
  paint('hose','#282336',hose)
  paint('glove',null,glove)
  paint('lens','#d54419',lens)
  paint('coffee','#2578a0',coffee)
  paint('blank','#ffffff')
  const map=new CanvasTexture(sheet)
  map.name='Pipe jackets, warning boards and utility paint'
  return map
}
