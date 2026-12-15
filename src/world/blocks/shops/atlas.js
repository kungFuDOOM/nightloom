import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'
import { lettering } from './lettering.js'
import { frieze } from './frieze.js'
import { display } from './display.js'

const size=2048, ink='#17142b', rim='#cc9982', brass='#ffcb77'
function tools(c){
  const random=rng(92273)
  const rect=(fill,x,y,w,h)=>{
    c.fillStyle=fill
    c.fillRect(x,y,w,h)
  }
  const poly=(fill,...p)=>{
    c.fillStyle=fill
    c.beginPath()
    for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.fill()
  }
  const disc=(fill,x,y,r,h=r,angle=0)=>{
    c.fillStyle=fill
    c.beginPath()
    c.ellipse(x,y,r,h,angle,0,Math.PI*2)
    c.fill()
  }
  const line=(col,w,...p)=>{
    c.lineWidth=w
    c.strokeStyle=col
    c.beginPath()
    for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.stroke()
  }
  const path=(col,str)=>{
    c.fillStyle=col
    c.fill(new Path2D(str))
  }
  const text=(col,str,x,y,w,h,style='900',stroke=0)=>{
    const serif=style.includes('serif')
    c.font=style.replace('serif','')+' 96px '+(serif?'Georgia,serif':'Impact,Arial,sans-serif')
    const m=c.measureText(str)
    const top=m.actualBoundingBoxAscent,bot=m.actualBoundingBoxDescent
    c.save()
    c.translate(x,y)
    c.scale(w/m.width,h/(top+bot))
    c.fillStyle=col
    const X=-m.width/2,Y=(top-bot)/2
    if(stroke>0){
      c.strokeStyle=col
      c.lineWidth=stroke
      c.strokeText(str,X,Y)
    }
    c.fillText(str,X,Y)
    c.restore()
  }
  const fade=(x,y,a,b,...colors)=>{
    const f=c.createLinearGradient(x,y,a,b)
    colors.forEach((col,j)=>f.addColorStop(j/(colors.length-1),col))
    return f
  }
  const light=(x,y,r,col)=>{
    const f=c.createRadialGradient(x,y,0,x,y,r)
    f.addColorStop(0,col)
    f.addColorStop(1,col.slice(0,7)+'00')
    rect(f,x-r,y-r,2*r,2*r)
  }
  return {c,rect,poly,disc,path,line,text,fade,light,random}
}

function entrance({rect,fade,poly,disc,text,line},i){
  const steel=i>5, oak=i>=3&&!steel
  const paint=['#565775','#7d6970','#527475','#7f4a44','#41354d','#744442','#4d5564','#43545d'][i]
  rect(ink,0,0,120,240)
  rect(paint,5,3,110,234)
  rect(rim,6,8,1,181)
  rect(ink,11,10,99,29)
  rect(i%3===1?'#d89b70':'#413651',14,13,92,23)
  if(i===1){
    for(let x=23;x<=97;x+=12)poly(brass,x,16,x+5,24,x,33,x-5,24)
  }else if(!steel)text('#efdbaa',['OPEN','','OPEN','382','74','105'][i],60,24,32,10,'bold serif')
  rect(ink,10,42,100,187)
  for(let j=0;j<2;j++){
    const x=12+j*49
    rect(paint,x,45,47,181)
    rect(rim,x,45,1,179)
    for(let k=0;k<2;k++){
      const y=oak?140:174
      const Y=k===0?51:y+8,H=k===0?y-51:211-y
      rect(ink,x+4,Y,39,H)
      if(k===1||steel&&i===7){
        rect(paint,x+6,Y+3,35,H-5)
        rect(rim,x+6,Y+H-2,35,1)
        if(steel&&k===1) for(let y=Y+7;y<Y+H-3;y+=5)rect(ink,x+9,y,30,3)
      }else{
        rect(fade(x,56,x+35,180,ink,oak?'#ad6e5b':'#79728a',i===1?'#f4b385':'#423453',ink),x+7,54,33,H-6)
        poly('#a8bbc445',x+24,54,x+40,54,x+17,126,x+7,126)
        if(oak){
          rect(ink,x+22,53,2,H-3)
          for(const y of [73,117])rect(ink,x+7,y,33,3)
          disc(brass,x+23,95,5)
        }
      }
    }
    if(oak || steel){
      disc(ink,x+(j===0?38:8),145,5)
      disc(brass,x+(j===0?38:8),143,3)
    }else{
      const a=x+(j===0?37:10)
      line(ink,5,a,118,a,160)
      line(brass,2,a-1,118,a-1,158)
    }
  }
  if(i===0||i===6){
    rect('#e5d7ba',27,101,23,31)
    rect('#973847',27,101,23,8)
    for(let y=112;y<124;y+=3)rect('#4e384d',30,y,16,1)
  }
  rect(ink,7,231,108,6)
  rect(rim,8,234,106,2)
}

function shutter({rect,poly,text,fade,line,path,random},i){
  const color=['#665769','#594353','#44546e','#4c4d63','#726d79','#765769','#535875','#687477'][i]
  rect(color,0,0,300,240)
  for(let j=0;j<92;j++){
    rect(random()<.5?'#c4876d25':'#28152f18',random()*300,random()*217,random()*13,random()*65)
  }
  if(i===1||i===5){
    rect('#d5926f',0,102,300,19)
    text(ink,'KEEP  CLEAR',151,111,124,13)
  }
  if(i===4||i===6){
    for(let x=15;x<286;x+=55){
      rect(ink,x,57,49,38)
      rect(i===4?'#e7a883':'#70677c',x+4,61,41,30)
      poly('#fedda64a',x+4,61,x+37,61,x+21,91,x+4,91)
    }
  }
  for(let y=6;y<231;y+=i>3?13:7){
    if((i===4||i===6)&&y>51&&y<95)continue
    rect('#18132f82',5,y,290,1.7)
    rect('#f8d6b941',5,y+2,290,1)
    rect('#fedab860',random()*243,y+2,29,1)
  }
  if(i===2){
    path('#271f3978','M32 172Q55 135 107 150Q144 118 172 162Q265 129 261 186L249 217L34 214Z')
    path('#8aacb0','M43 198L70 150Q129 118 113 157Q107 172 84 171L112 196L101 203L73 175L55 201Z M75 163Q107 158 108 147Q104 139 84 151ZM102 183L155 137L157 153L129 177L132 189L164 152L176 160L146 196ZM149 212L209 136L220 147L192 184L238 140L249 148L220 186L259 166L211 207L199 204L214 175L171 205Z')
    line('#da957a',5,49,215,113,206,197,212,263,195)
    line('#c87564',3,150,140,165,129,160,139,175,129,168,141,185,133,173,146)
    line('#e49576',2,38,173,62,133,76,132)
    line('#d09995',2,166,209,163,219,163,226)
  }
  for(let n=0;n<120;n++){
    const x=random()*300,y=random()<.7?226-random()*24:random()*220
    rect(n%4===0?'#f4c7ae2c':'#2718343a',x,y,random()*8,random()*2)
  }
  if(i===3||i===7){
    for(let j=0;j<4;j++){
      const x=47+random()*49,y=83+random()*54
      rect(j%2?'#ae7865':'#d2b79d',x,y,27,44)
      rect('#59465a',x+3,y+6,21,14)
      for(let k=0;k<5;k++)rect(ink,x+3,y+24+k*3,random()*21,1)
    }
  }
  rect(fade(0,0,0,238,'#17112abb','#17112a00','#17112a13','#17112a86'),0,0,300,240)
  for(const x of [0,291]){
    rect(ink,x,0,9,240)
    rect(rim,x+6,0,1,221)
  }
  rect(ink,0,226,300,14)
  rect('#957c79',11,225,172,2)
}

function cellar({rect,fade,poly,random},i){
  const colors=['#625568','#c17a61','#63455f','#557086']
  rect(ink,0,0,180,240)
  rect(fade(0,5,10,211,ink,colors[i],ink),9,13,162,216)
  poly('#9f8fb346',12,16,136,14,101,134,11,157)
  for(let j=0;j<13;j++){
    const x=10+random()*142
    rect('#17142b75',x,135+random()*36,16,88)
  }
  if(i===1||i===2)for(let y=17;y<96;y+=10)rect('#31172eae',9,y,162,7)
  if(i<2){
    for(let x=19;x<175;x+=17)rect(ink,x,108,4,132)
    for(const y of [111,196,223])rect(ink,9,y,162,6)
  }
  for(let x=i===3?46:88;x<162;x+=i===3?43:100)rect(ink,x,7,5,232)
  for(const y of i===3?[84,157]:[106])rect(ink,9,y,162,8)
  rect(rim,3,12,1,220)
  rect(rim,9,232,151,2)
}

// The café board, an offset gig poster and two sheets of handbills.
function card({rect,text,line,path,disc,random},i){
  if(i===0){
    rect('#263642',0,0,120,215)
    text('#ffdca3','TODAY',60,27,94,19,'bold serif')
    path('#c8cebf','M32 57H78Q77 90 55 90Q32 89 32 57ZM76 61Q95 52 94 68Q93 79 74 78L75 75Q91 73 90 66Q89 60 76 65Z')
    line('#becac9',3,21,94,85,95)
    for(const [j,str] of ['Drip','Cortado','Latte','Tea'].entries()){
      text('#f1ebc9',str,39,119+j*22,8*str.length,12,'italic bold serif')
      text('#dfba94',['2.50','4.00','4.50','3.00'][j],93,118+j*22,23,9)
    }
  }else if(i===1){
    rect('#f1c28d',0,0,120,215)
    rect('#a93842',5,4,110,154)
    text('#ffc871','BLUE',60,33,101,46)
    disc('#2d364b',60,105,48)
    disc('#ed965f',61,104,19)
    line('#f8d495',6,28,147,47,126,82,57,80,90,67,119,54,132)
    text(ink,'SATURDAY',60,172,109,18)
    text(ink,'LIVE  JAZZ',60,194,78,12,'bold serif')
  }else if(i===2){
    rect('#d4bd92',0,0,120,215)
    rect(ink,6,7,108,201)
    rect('#c0b49b',10,11,100,194)
    rect('#9b3442',10,11,100,79)
    text('#f4dab7','NO',60,37,46,33)
    text('#f4dab7','PARKING',60,71,92,20)
    text(ink,'LOADING',60,112,87,23)
    text(ink,'ZONE',60,141,71,24)
    path(ink,'M21 180L41 164V175H79V164L99 180L79 196V185H41V196Z')
  }else{
    rect('#503b4c',0,0,120,215)
    for(let y=7;y<190;y+=22)rect(y%3===0?'#866354':'#4a4756',0,y,120,19)
    for(let n=0;n<8;n++){
      const x=random()*56,y=random()*128
      rect(n%3?'#e3cfaa':'#d7886a',x,y,58,72)
      rect('#774a5c',x+3,y+3,52,11)
      disc('#423450',x+29,y+32,12)
      for(let j=0;j<6;j++)rect('#4f3648',x+7,y+49+j*3,24+random()*18,2)
    }
  }
}

export function atlas(low=false){
  const canvas=document.createElement('canvas')
  // Paint in the same logical units at both budgets. No full-size temporary
  // or resampling pass on mobile, and the atlas layout stays identical.
  const scale=low ? .5 : 1
  canvas.width=canvas.height=size*scale
  const c=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  c.scale(scale,scale)
  const paint=tools(c)
  paint.rect('#4b3850',0,0,size,size)
  const signs=[],glass=[],doors=[],grilles=[],sashes=[],cards=[],bands=[]
  function tile(x,y,w,h,width,height,draw,i) {
    const pad=5
    c.save()
    c.translate(x+pad,y+pad)
    c.scale((w-2*pad)/width,(h-2*pad)/height)
    c.beginPath()
    c.rect(0,0,width,height)
    c.clip()
    draw(paint,i)
    c.restore()
    const u=(x+pad+1)/size,v=1-(y+h-pad-1)/size
    const r=(x+w-pad-1)/size,t=1-(y+pad+1)/size
    return [[u,v],[r,v],[r,t],[u,t]]
  }
  for(let i=0;i<8;i++){
    signs.push(tile(i%2*1024,Math.floor(i/2)*112,1024,112,1000,112,lettering,i))
    glass.push(tile(i%4*512,688+Math.floor(i/4)*256,512,256,500,240,display,i))
    doors.push(tile(i*128,1408,128,224,120,240,entrance,i))
  }
  for(let i=0;i<12;i++){
    const w=i<4?512:368
    signs.push(tile(i%4*w,448+Math.floor(i/4)*80,w,80,1000,112,lettering,i+8))
  }
  for(let i=0;i<6;i++)glass.push(tile(i*168,1200,168,208,500,240,display,i+8))
  for(let i=0;i<4;i++){
    cards.push(tile(1536+i*128,1200,128,208,120,215,card,i))
    grilles.push(tile(1024+i*256,1408,256,224,300,240,shutter,i))
    sashes.push(tile(1280+i*192,1632,192,224,180,240,cellar,i))
  }
  for(let i=0;i<4;i++)grilles.push(tile(i*320,1632,320,224,300,240,shutter,i+4))
  for(let i=0;i<8;i++)bands.push(tile(i%4*512,1856+Math.floor(i/4)*96,512,96,500,88,frieze,i))
  for(let i=0;i<2;i++){
    signs.push(tile(1472,528+80*i,576,80,1000,112,lettering,i+20))
    glass.push(tile(1008+264*i,1200,264,208,500,240,display,i+14))
  }
  const map=new CanvasTexture(canvas)
  map.anisotropy=4
  return {map,signs,doors,glass,grilles,sashes,cards,bands}
}
