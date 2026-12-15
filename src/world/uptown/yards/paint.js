import {CanvasTexture} from 'three'
import {rng} from '../../batch.js'

const panels={
  game:[0,0,512,272],
  ribs:[0,280,352,144],
  doors:[360,280,144,144],
  ocean:[0,432,504,80],
  plate:[520,0,156,120],
  menu:[684,0,84,76],
  cup:[684,84,84,36],
  grill:[520,128,248,80],
  number:[520,216,88,128],
  frond:[616,216,152,128],
  wire:[520,352,144,160],
  lading:[672,352,96,80],
  stripe:[672,440,96,72]
}
function rect([x,y,w,h]) {
  const a=(x+3)/768,b=(x+w-3)/768,c=1-(y+h-3)/512,d=1-(y+3)/512
  return [[a,c],[b,c],[b,d],[a,d]]
}
export const uv=Object.fromEntries(Object.entries(panels).map(([k,v])=>[k,rect(v)]))

function brush(c,r) {
  const fill=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  function wash(h,...colors) {
    const g=c.createLinearGradient(0,0,0,h)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function shape(col,path) {
    c.fillStyle=col
    c.fill(new Path2D(path))
  }
  function circle(col,x,y,r) {
    c.fillStyle=col
    c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
  }
  function type(col,str,x,y,px,width,font='bold sans-serif') {
    c.font=font.replace(' ', ' '+px+'px ')
    c.fillStyle=col;c.fillText(str,x,y,width)
  }
  function rub(w,h,n,scale=1) {
    for(let i=0;i<n;i++) {
      const x=r()*w,y=r()*h
      fill(i%4?'#36233b27':'#ffeac865',x,y,scale*(1+r()**3*11),.6+r()**4*1.7)
    }
  }
  return {c,r,fill,shape,circle,wash,type,rub}
}

// A neighborhood repaint. Two swifts cross the old factory roofs on the
// center line. The lanes and boundaries have been chalked back in over it.
function game({c,r,fill,shape,circle,wash,rub}) {
  fill(wash(272,'#21435b','#427487','#946075'),0,0,512,272)
  shape('#347c87','M0 26L323 200 126 227 0 273Z')
  shape('#395670','M139 275L446 77 342 254Z')
  shape('#39677e','M174 0L512 213 519 0Z')
  shape('#ea7661','M0 37L88 13 14 39 97 22 0 66ZM461 249L512 224 512 249 377 273Z')
  shape('#eeb565','M0 158L8 52 89 12 42 40 59 37 4 90ZM377 273L495 238 513 199 513 249Z')
  circle(wash(189,'#ecc367','#ffb044','#fb665a'),256,136,64)
  for(let i=0;i<15;i++) {
    const x=160+r()*143,y=103+r()*62
    fill(i%3?'#fce8a9aa':'#ea7169ac',x,y,12+r()**2*38,.6+r()*2)
  }
  for(let i=0;i<26;i++) {
    const x=166+i*7, y=136+r()*26
    fill(i%3?'#654560':'#443953',x,y,8,41-r()*15)
    if(i%4===0)fill('#453b57',x+2,y-8,3,12)
    if(i%2) fill('#f18364',x+2,y+4,2,5)
  }
  shape('#19405d','M60 176L420 155 349 164 411 168 248 199 337 196 299 219 236 210 143 241 197 203 113 212 208 185Z')
  shape('#eb7964','M109 231L304 173 234 202 263 199 194 219 204 213ZM297 201L386 164 389 175Z')
  shape('#78c6b4','M130 188L199 152 178 171 284 153 204 176ZM221 224L377 178 344 195 251 236Z')
  // The outstretched wing spans much of the playing surface.
  shape('#252a4a','M79 154Q148 104 219 109Q247 60 430 24Q362 44 330 83L366 66 329 99Q301 120 258 119L297 133 226 135 174 166 207 131Q146 117 79 154Z')
  shape('#ffe2a4','M93 143Q158 99 218 110Q259 53 430 24Q346 52 329 74L350 69Q298 107 239 115L216 136 223 118Q159 109 93 143Z')
  shape('#ea7953','M334 45L246 99 289 65 286 73ZM111 138L209 106 175 121Z')
  shape('#f6c982','M295 125L348 112Q389 74 447 88Q414 85 364 118L396 122 349 124 353 139 338 121Z')
  for(let i=0;i<300;i++) {
    const t=r(),x=t*244+141,y=162-86*t-r()*33
    circle('#1f3c5666',x,y,1.35*t)
  }
  const cream='#fff1cd'
  c.lineWidth=1.65;c.strokeStyle=cream
  c.strokeRect(17,9,478,254)
  c.beginPath();c.moveTo(256,9);c.lineTo(256,263);c.stroke()
  c.beginPath();c.arc(256,136,31,0,Math.PI*2);c.stroke()
  for(const q of [1,-1]) {
    c.save()
    if(q<0){c.translate(512,272);c.rotate(Math.PI)}
    fill('#cf594a',17,95,98,82)
    fill('#e57853',17,96,91,17)
    fill('#de785e',18,161,96,16)
    circle('#fab868',115,136,30)
    c.strokeRect(17,95,98,82)
    c.beginPath();c.arc(115,136,30,0,2*Math.PI);c.stroke()
    c.beginPath();c.arc(46,136,20,-1.57,1.57);c.stroke()
    c.beginPath();c.moveTo(17,26);c.lineTo(58,26)
    c.arc(46,136,110,-1.46,1.46);c.lineTo(17,246);c.stroke()
    for(let j=0;j<4;j++)for(const y of [91,178]) fill(cream,47+j*15,y,2,4)
    c.restore()
  }
  rub(512,272,1750,1.45)
}

function steel(p,w,h,key) {
  const {r,fill,circle,wash,rub}=p
  const dark='#665e70',trim='#fff9d7'
  fill(wash(h,'#6b5a71','#e5ddcf','#edeadd','#aaa6b2','#706978'),0,0,w,h)
  if(key==='ribs') {
    for(let i=0;i<16;i++) {
      const x=9+i*21
      fill('#28182f48',x,8,11,124)
      fill('#2e253552',x,11,2.75,118)
      fill('#fff5d088',x+10,9,2.8,121)
      fill('#776d7b',x+2,6,9,2)
      fill('#f1dcca',x+8,132,4,2)
    }
  } else if(key==='doors') {
    for(const x of [8,76]) {
      fill('#403642',x,7,64,134)
      fill(wash(h,'#6c5466','#e9e4d9','#adb2b8','#46394e'),x+1.5,12,61,127)
      for(let j=0;j<4;j++) {
        const y=j*32+12
        fill('#958e97bb',x+5,y,52,22)
        fill('#635366',x+5,y,52,3)
        fill(trim,x+5,y+22,52,1.5)
        fill('#5c5060',x===8?2:124,y+11,18,6)
        fill('#b1b2c7',x===8?2:124,y+10,18,2)
      }
      for(const i of [13,47]) {
        fill('#524859',x+i,6,6,134)
        fill('#d6cabb',x+i,5,4,131)
        fill('#ffffff',x+i,9,1.7,128)
        fill('#494558',x+i-9,87,16,6)
        fill(trim,x+i-8,87,14,2)
      }
    }
  } else {
    for(const x of [5,w-22]) {
      fill('#67465499',x+9,0,8,h)
      fill(trim,x+6,0,4,h)
    }
    for(const y of [7,h-11])fill('#533f4e88',0,y,w,2)
    for(const x of [22,w-24])for(let y=14;y<h;y+=13) {
      circle(dark,x+1,y+1,3.5)
      circle('#ddd8cf',x,y,2.9)
      circle(trim,x-1,y-1,1.75)
    }
  }
  for(let i=0;i<45;i++) {
    const x=r()*w,y=i%2?8:h-r()**3*36
    fill('#6b393963',x,y,1+r()**3*6,1+r()**3*24)
    fill('#e5c3ab85',x-1,y+1,1,r()*12)
  }
  fill('#494057',0,3,w,2)
  fill(trim,0,h-5,w,2)
  rub(w,h,290)
}

function signs(p,w,h,key) {
  const {c,r,fill,shape,circle,wash,type,rub}=p
  const dark='#352e43',warm='#ffdc93',pale='#fff3cc'
  switch(key) {
    case 'frond':
      // Branchlets for the azaleas. Light tips and deep inner stems.
      for(let i=0;i<12;i++) {
        const tx=9+r()*130,ty=18+r()*58
        c.strokeStyle='#73636a';c.lineWidth=2.6
        c.beginPath();c.moveTo(74,134);c.lineTo(tx,ty);c.stroke()
        for(let j=0;j<10;j++){
          const t=j/10
          c.save()
          c.translate(74*(1-t)+tx*t,133*(1-t)+ty*t)
          c.rotate((j%2?1:-1)*(.4+r()*.89))
          const scale=.53+r()*.88
          c.scale(scale,scale)
          shape(['#4c4b57','#64616a','#96929b','#cfced0','#f5eacb'][j>>1],
            'M0 0Q-14-8 0-23Q13-13 0 0Z')
          if(j>6)shape('#fff8db','M0 0L-1-16 2-8Z')
          c.restore()
        }
      }
      return
    case 'wire':
      c.strokeStyle='#596279';c.lineWidth=1.4;c.beginPath()
      for(let i=-140;i<280;i+=12){
        c.moveTo(i+2,0);c.lineTo(i+119,160)
        c.moveTo(i+2,0);c.lineTo(i-115,160)
      }
      c.stroke()
      return
    case 'stripe':
      fill('#ffc65b',0,0,w,h)
      for(let i=-1;i<5;i++) {
        c.save();c.translate(i*33,0)
        shape(dark,'M-24 0L-9 0 19 72 4 72Z'); c.restore()
      }
      break
    case 'ocean':
      fill(wash(h,'#536580','#f88d62','#ffe48f'),0,0,w,h)
      circle('#f2b765',197,45,33)
      for(let i=0;i<3;i++) {
        c.save(); c.translate(i*13,42+i*12)
        for(let x=-1;x<7;x++) {
          c.save();c.translate(x*83,0)
          shape(['#9ee6cb','#286f87','#333b60'][i],'M0 8Q31-20 70-14Q49-5 64 3L84 8 84 49 0 49Z')
          shape('#d9edd1','M21-2Q38-15 76-14Q62-8 59-3L50-6 46-2 38-7Z')
          c.restore()
        }
        c.restore()
      }
      shape(dark,'M215 22L256 19 321 8 257 23 253 31 250 23ZM140 13L162 11 183 16 163 15 161 19 158 14Z')
      break
    case 'number':
      fill('#df503c',0,0,w,h)
      type('#753448','08',8,94,100,w-16)
      type(pale,'08',7,90,100,w-16)
      fill(dark,6,101,w-12,15)
      type(warm,'8 T   •   S W L',10,112,12,w-19)
      fill('#e24d3a',4,56,w-8,1.5)
      break
    case 'grill':
      fill('#287677',0,0,w,h)
      fill('#ff9c60',0,8,w,2); fill('#ffce84',0,70,w,2)
      type(warm,'•   HOT    PLATES   •',59,22,12,138)
      type(dark,'CANTEEN',16,64,51,214)
      type(pale,'CANTEEN',14,61,51,214)
      break
    case 'lading':
      c.scale(w/152,h/128)
      fill('#e5dbcc',0,0,152,128)
      fill(dark,9,11,134,34)
      type(pale,'MAX  30 480',14,36,27,125,'bold monospace')
      type(dark,'22G1   US',15,63,19,86)
      for(let i=0;i<4;i++){
        fill(dark,14,71+7*i,38,3)
        fill('#6e6462',57,71+7*i,23+i*3,3)
      }
      for(let i=0;i<32;i++)if(i%3)fill(dark,14+i*2.4,102,1.5+i%4,13)
      fill('#de6641',107,50,36,64)
      shape('#ffca75','M125 61L141 81 125 101 110 81Z')
      type(dark,'!',122,89,22,9)
      break
    case 'menu':
      c.scale(w/96,h/80)
      fill('#263643',0,0,96,80)
      type(warm,'T O D A Y',15,17,13,68)
      fill('#c67756',7,22,82,1)
      for(const [i,v] of ['EGG ROLL   3','CHILI      4','FRIES      2','LEMONADE   2'].entries())
        type(pale,v,9,34+i*12,10,76,'bold monospace')
      break
    case 'cup':
      fill('#cf4a41',0,0,w,h)
      shape(pale,'M12 10L28 10Q36 10 34 16Q32 20 27 20L24 23 17 23ZM28 13L28 17Q36 14 28 13Z')
      fill(pale,11,24,21,1.7)
      type(pale,'25¢',38,23,18,38)
      break
  }
  rub(w,h,w*.76,.7)
}

export function paint() {
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=512
  const c=canvas.getContext('2d',{willReadFrequently:true}),p=brush(c,rng(71421))
  for(const [key,[x,y,w,h]] of Object.entries(panels)) {
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
    if(key==='game')game(p)
    else if(['ribs','doors','plate'].includes(key))steel(p,w,h,key)
    else signs(p,w,h,key)
    c.restore()
  }
  return new CanvasTexture(canvas)
}
