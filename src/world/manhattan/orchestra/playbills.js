import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'

// Four local bills, a painted foyer, cut enamel letters, etched glass,
// and the actual running order on the changeable-letter boxes.
function uv(x,y,w,h,inset=2) {
  const l=(x+inset)/512, r=(x+w-inset)/512, b=1-(y+h-inset)/384, t=1-(y+inset)/384
  return [[l,b],[r,b],[r,t],[l,t]]
}
export const bill=i=>uv(i*88,0,88,144,3)
export const foyer=uv(352,0,160,144,3)
export const window=uv(0,240,128,144,3)
export const bulbs=uv(128,240,128,48)
export const curtain=uv(128,288,128,96)
export const running=i=>uv(256+i%2*128,240+Math.floor(i/2)*36,128,36)
export const cashier=uv(64,192,64,48)
export const lounge=uv(128,192,144,48)
export const tide=uv(272,192,240,48)
export function slice(sheet,start,end) {
  const a=sheet[0][0], x=sheet[1][0]-a
  const lo=sheet[0][1], hi=sheet[2][1]
  return [[a+x*start,lo],[a+x*end,lo],[a+x*end,hi],[a+x*start,hi]]
}
const alphabet={
  A:'M6 41L15 7H17L26 41 M10 30H22',
  B:'M7 7V41H16C30 41 29 24 17 24H7 M7 7H15C27 7 27 24 16 24',
  D:'M7 7V41H12Q25 41 25 25Q25 7 12 7Z',
  E:'M25 7H8V41H25 M8 26H20', H:'M7 7V41 M25 7V41 M7 26H25',
  I:'M16 7V41 M9 7H23 M9 41H23', L:'M8 7V41H25',
  M:'M5 41V7L16 27L27 7V41', N:'M7 41V7L25 41V7',
  O:'M16 7Q26 7 26 24T16 41Q6 41 6 24T16 7Z',
  P:'M7 41V7H16C29 7 29 27 16 27H7',
  R:'M7 41V7H16C29 7 29 26 16 26H7 M15 26L26 41',
  S:'M24 14C23 4 7 4 7 15C7 24 25 23 25 33C25 44 8 44 7 34',
  T:'M5 7H27 M16 7V41', U:'M7 7V31C7 45 25 45 25 31V7',
  W:'M5 7L10 41L16 23L22 41L27 7', Y:'M6 7L16 25L26 7 M16 25V41',
  Z:'M7 7H25L7 41H25'
}
const letters=Object.keys(alphabet)
export function name(b,text,x,y,z,size,paint,vertical=false) {
  const pitch=size*(vertical?.93:.66)
  for(let i=0;i<text.length;i++) {
    if(text[i]===' ') continue
    const at=(i-(text.length-1)*.5)*pitch
    const t=y-(vertical?at:0), a=x+(vertical?0:at)
    const l=a-size*.35,r=a+size*.35,u=t+size*.52,d=t-size*.52
    const j=letters.indexOf(text[i])
    b.quad([l,d,z],[r,d,z],[r,u,z],[l,u,z],paint,uv(j%16*32,144+Math.floor(j/16)*48,32,48,1))
  }
}

function ink(c) {
  function rect(x,y,w,h,tone) {
    c.fillStyle=tone
    c.fillRect(x,y,w,h)
  }
  function path(d,tone,w=0) {
    if(w) {
      c.lineWidth=w
      c.strokeStyle=tone
      c.stroke(new Path2D(d))
    } else {
      c.fillStyle=tone
      c.fill(new Path2D(d))
    }
  }
  function dot(x,y,r,tone) {
    c.beginPath()
    c.arc(x,y,r,0,2*Math.PI)
    c.fillStyle=tone
    c.fill()
  }
  function label(text,x,y,w,h,tone,font='bold sans-serif') {
    c.save()
    c.translate(x,y)
    c.font=font.replace(' ',' '+h+'px ')
    c.fillStyle=tone
    c.textAlign='center'
    c.scale(Math.min(1.22,w/c.measureText(text).width),1)
    c.fillText(text,0,0)
    c.restore()
  }
  return {path,rect,dot,label}
}
const ivory='#fff2c9',wine='#752340',black='#251c39',coral='#f25c57',ochre='#ffb749',jade='#5fd3b4'
const titles=['High C','Tidal','Trio','Lyric']
const features=['HIGH C   /   8 PM','THE TIDAL REVUE','MAYA COLE TRIO','LYRIC   •   DANCE','EVENING SUITES','ROOMS   •   LOBBY','GRAND  HOTEL','SUNDAY BRUNCH']

function paper(c,i) {
  const r=rng(13312+i), {rect,path,dot,label}=ink(c)
  const base=[ochre,black,jade,wine][i]
  rect(0,0,88,144,base)
  const light=i%2?ivory:black
  if(i===0) {
    // Brass bell and three valves.
    path('M-1 78L94 19V52L-1 111Z',coral)
    path('M-3 82L38 68Q69 57 65 29L86 84Q70 68 48 76L-3 95Z',black)
    path('M2 95L67 69Q44 91 2 95',ivory)
    for(let j=0;j<3;j++) {
      c.save()
      c.translate(19+j*8,76-j*3)
      c.rotate(-.38)
      rect(-2,-19,4,40,black)
      rect(-3,-22,6,3,ivory)
      c.restore()
    }
    for(let j=0;j<6;j++) dot(10+r()*42,20+r()*26,1+r()*3,ivory)
  } else if(i===1) {
    dot(37,57,26,ivory)
    dot(48,54,25,coral)
    for(let j=0;j<6;j++) {
      c.save()
      c.translate(0,j*7)
      path('M-3 56C25 87 48 36 91 43L91 72H-3Z',j%2?black:'#3969aa')
      path('M-3 56C25 87 48 36 91 43',j%2?ochre:jade,1)
      c.restore()
    }
  } else if(i===2) {
    for(let j=0;j<3;j++) {
      const x=10+j*23
      dot(x+8,38+j*8,14,[wine,black,coral][j])
      dot(x+9,42+j*8,8,[coral,ochre,black][j])
      path('M'+x+' '+(55+j*8)+'l19 2 19 40h-44Z',[black,wine,ivory][j])
    }
    for(let j=0;j<13;j++) {
      rect(5+j*6,83-j*.4,5,18,ivory)
      if(j%7!==2&&j%7!==6) rect(9+j*6,83-j*.4,3,10,black)
    }
  } else {
    for(let j=0;j<5;j++) {
      path('M-6 '+(65+j*7)+'Q28 43 93 '+(26+10*j),[ochre,coral,ivory,coral,ochre][j],5-j*.56)
    }
    dot(47,32,6,ivory)
    path('M43 40L17 21L37 45L24 67L51 60L58 40L82 17L50 41Z',black)
    path('M39 62L-5 95L36 75L65 112L47 60Z',ivory)
  }
  label('ORCHESTRA   •   LIVE',44,15,70,8,light)
  label(titles[i],44,123,74,27,light,'bold serif')
  rect(8,127,72,1.2,light)
  label('WED — SUN    8.00',44,136,72,7,light)
  for(let j=0;j<421;j++) rect(88*r(),144*r(),1+r()*2,.86,r()>.52?'#ffdda52d':'#2b173827')
}

function interior(c) {
  const {path,rect,dot}=ink(c), r=rng(7175)
  rect(0,0,160,144,'#483049')
  rect(7,28,144,80,'#8a3548')
  for(let i=0;i<25;i++) rect(7+i*6,29,3+2*r(),80,i%3?'#ac4146':'#632b41')
  path('M11 104H139L174 144H-2Z','#41233b')
  path('M48 104H109L135 144H30Z','#d34843')
  path('M0 4H160L125 36H31Z','#da7459')
  for(let i=0;i<6;i++) {
    const x=i%2?126+i*5:28-i*6
    rect(x,26,4,89,'#2d2233')
    rect(x,26,1,89,'#fbb15e')
    dot(x,52,4,'#ffbb61')
    dot(x,50,2,ivory)
  }
  rect(79,0,2,29,black)
  path('M54 22Q80 55 107 22Z',ochre)
  for(let j=0;j<26;j++) {
    const x=r()*46+57,y=26+Math.sin((x-57)/46*Math.PI)*13*r()
    rect(x,y,2,2+r()*5,ivory)
  }
  for(const [x,y] of [[27,74],[41,71],[102,67],[116,70],[132,75]]) {
    dot(x,y-7,5,black)
    path('M'+(x-2)+' '+(y-4)+'l-6 5 -4 39 21 1 -1 -36 -5 -9Z',black)
    rect(x-2,y,3,6,'#ccb693')
  }
  path('M2 36L91 0H106L2 48Z M89 134L162 100V125L104 143Z','#fff2c92c')
  path('M-2 35L136 0L-2 72Z M0 94L167 38V60L1 120Z','#5c9bd348')
  for(let i=0;i<80;i++) rect(r()*160,r()*144,1+r()*22,.8,'#ffdda21c')
}

function glass(c) {
  const {path,rect,dot}=ink(c)
  rect(0,0,128,144,'#2d243a')
  for(let i=0;i<12;i++) {
    const x=i*11
    rect(x,16,7,118,['#98443f','#7f4051','#543752'][i%3])
    rect(x+2,42,2,83,'#df734b')
  }
  dot(64,63,54,'#e88d59')
  for(let i=0;i<24;i++) {
    c.save()
    c.translate(64,63)
    c.rotate(i*Math.PI/12)
    path('M0 0L-1 -60L6 -50Z',i%3?'#763247':'#443048')
    path('M0 -21L4 -42L0 -50L-4 -42Z',i%3?ochre:ivory)
    c.restore()
  }
  dot(64,63,24,black)
  dot(64,63,22,ochre)
  dot(64,63,14,'#9e3e52')
  dot(64,63,8,ivory)
  rect(0,121,128,4,'#402036')
  rect(0,128,128,1,ochre)
}

function counter(c) {
  const {rect,path,label,dot}=ink(c)
  rect(0,0,64,48,'#632e43')
  rect(0,0,64,14,ivory)
  label('TICKETS',32,12,52,10,wine)
  for(let i=0;i<7;i++) {
    rect(4+i*9,16,3,30,i%2?'#ad6752':'#fe9164')
    rect(4,18+i*6,9,2,'#fbd293')
  }
  c.save()
  c.translate(10,0)
  dot(34,27,8,black)
  dot(32,29,5,'#a0544e')
  path('M24 25L34 20L37 26Z M18 51L19 39L27 34L34 36L44 37L48 51Z',black)
  path('M28 36L32 45L36 36Z',ivory)
  c.restore()
  path('M6 36L64 16V21L6 41Z','#d0e6e949')
}

function salon(c) {
  const {rect,path,dot}=ink(c)
  rect(0,0,144,48,'#53354c')
  for(let i=0;i<24;i++) {
    rect(i*6,4,4,35,i%4?'#75374d':'#9d4949')
    for(let j=0;j<3;j++) rect(i*6+1,13+j*6,2,4,j===1?'#db6b51':'#886261')
  }
  for(const x of [28,62,124]) {
    rect(x,3,1,29,ivory)
    dot(x,14,5,ochre)
    rect(x-7,13,13,2,ivory)
  }
  for(const x of [22,89,118]) {
    dot(x,24,5,black)
    path('M'+(x-6)+' 48L'+(x-5)+' 30l6 -3 7 4 2 18Z',black)
  }
  rect(0,34,144,14,'#272337')
  rect(0,35,144,2,'#c77654')
  for(let i=0;i<8;i++) rect(34+i*5,31-i%3,3,4+i%3,i%2?'#eec27e':'#637c76')
  path('M0 36L46 2H87L15 43Z M64 48L142 4V19Z','#639ab953')
}

// The night club commissioned a single panorama across its five windows.
function moon(c) {
  const {rect,path,dot}=ink(c), r=rng(6434)
  rect(0,0,240,48,'#24364b')
  for(let i=0;i<160;i++) dot(r()*240,r()*35,.3+r()*.54,i%5?jade:ivory)
  dot(116,20,17,ivory)
  dot(122,17,16,'#de7449')
  for(let j=0;j<6;j++) {
    c.save()
    c.translate(0,j*4.8)
    const swell='M-6 18Q21 8 48 20T99 25T148 21T200 19T248 14'
    path(swell+'V51H-6Z',['#367988','#2b5269','#254159'][j%3])
    path(swell,j%2?jade:ochre,j%2?.61:1.22)
    c.restore()
  }
  for(let i=0;i<330;i++) rect(240*r(),48*r(),1+3*r(),.82,'#ffe6ac16')
}

export function orchestraMaterial(ctx) {
  const canvas=document.createElement('canvas')
  canvas.width=512
  canvas.height=384
  const c=canvas.getContext('2d',{willReadFrequently:true})
  const {path,dot,rect,label}=ink(c)
  function tile(x,y,w,h,paint) {
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    paint()
    c.restore()
  }
  for(let i=0;i<4;i++) tile(88*i,0,88,144,()=>paper(c,i))
  tile(352,0,160,144,()=>interior(c))
  tile(64,192,64,48,()=>counter(c))
  tile(128,192,144,48,()=>salon(c))
  tile(272,192,240,48,()=>moon(c))
  for(let i=0;i<letters.length;i++) tile(i%16*32,144+Math.floor(i/16)*48,32,48,()=>{
    c.lineJoin='bevel'
    c.lineCap='square'
    path(alphabet[letters[i]],'#c3bdbe',4.4)
    path(alphabet[letters[i]],'#fff',2.8)
  })
  tile(0,240,128,144,()=>glass(c))
  tile(128,240,128,48,()=>{
    rect(0,0,128,48,'#69302f')
    for(let i=0;i<12;i++) for(let j=0;j<4;j++) {
      const x=9+10*i, y=9+10*j
      dot(x,y,4.2,'#bf6041')
      dot(x,y,3,(i===5&&j===0)?wine:ivory)
    }
  })
  tile(128,288,128,96,()=>{
    rect(0,0,128,96,'#491a36')
    for(let i=0;i<12;i++) {
      const x=i*12-4
      rect(x,0,8,96,i%2?'#892947':'#b63a49')
      rect(x+1,0,2,96,coral)
    }
    path('M0 7Q64 73 128 7V-1H-1Z','#631b36')
    path('M-4 2Q64 76 132 2',ochre,3)
  })
  features.forEach((text,i)=>tile(256+i%2*128,240+Math.floor(i/2)*36,128,36,()=>{
    rect(0,0,128,36,'#fff3dc')
    for(let j=0;j<4;j++) rect(0,3+10*j,128,1,'#e2baa4')
    label(text,64,24,117,17,black)
  }))
  const map=new CanvasTexture(canvas)
  map.anisotropy=4
  return ctx.material({map,name:'Orchestra · playbills'})
}
