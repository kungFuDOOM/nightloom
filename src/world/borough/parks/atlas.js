import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'
import { type } from '../letter/paintedType.js'

// A sheet of silk screens used by the park department and the leagues. Masks
// have white ink. The courts, cast iron, plants and sunbursts are tinted in situ.
const plates = {
  slab: [0,0,256,256], lawn: [256,0,256,256],
  rally: [512,0,256,128], harvest: [512,128,256,128],
  fence: [0,256,128,128], iron: [128,256,128,128],
  reed: [0,384,128,128], fern: [128,384,128,128],
  wild: [256,256,128,128], sedge: [384,256,128,128],
  aster: [256,384,128,128], nettle: [384,384,128,128],
  dial: [512,256,128,128], rose: [640,256,128,128],
  hop: [512,384,64,128], grate: [576,384,64,64], ball: [576,448,64,64], plaque: [640,384,96,96],
  apples: [736,384,32,48], stems: [736,432,32,48],
  last: [640,500,64,12], pair: [704,500,64,12]
}
// A small brush alphabet for the price cards. White cutouts let each
// stallholder pick a wax pencil or chalk color.
const numerals = {
  dollar:'M12 6 C10 2 3 4 4 7 C5 10 12 9 12 13 C12 16 4 17 3 14 M9 2 L7 18',
  2:'M4 8 C5 1 14 3 12 8 C11 11 7 12 4 16 L13 15',
  3:'M4 5 L12 4 L7 10 C17 8 11 20 4 15',
  4:'M9 4 L3 12 L13 11 M11 6 L10 16',
  5:'M13 4 L6 4 L4 10 C17 4 12 20 4 15',
  6:'M12 4 C6 3 1 15 7 16 C14 17 14 6 5 11',
  7:'M4 5 L13 4 L6 16 M6 10 L12 10',
  8:'M9 10 C15 7 13 2 7 4 C0 8 13 11 11 14 C8 19 0 14 9 10'
}
for (const [i,name] of Object.keys(numerals).entries()) plates[name]=[640+i*16,480,16,20]

const signs = [
  ['dock','CABLE  &  KEEL','PIER   9    •    PUBLIC HALL','#184052','#f6c369'],
  ['garden','THE SEED BANK','BEDS FOR ALL    /    LOT 16','#3e5740','#e4cb89'],
  ['reserve','SALT REACH','ROOKERY  /  BOARDWALK','#164a50','#f5d89d'],
  ['tin','TIN ROOF','BANDSTAND   •   MUSIC AT SIX','#81413c','#ffd485'],
  ['stars','S T A R S','DEPT. OF CELESTIAL MECHANICS','#34335a','#efcb82'],
  ['club','THE RACQUET','COURT   •   01','#254c4d','#fcdfa4'],
  ['score','04      02','HOME       38:51       AWAY','#252735','#ffba56'],
  ['league','LARKS','NEIGHBORHOOD LEAGUE','#994937','#ffe7b3'],
  ['tide','T I D E   2','FERRY GARDENS   •   BASIN','#307078','#fff0ba'],
  ['glass','WINTER HOUSE','PALMS  &  RARE FERNS','#264349','#ebda82'],
  ['form','DAY   /   NIGHT','PUBLIC SUNDIAL     •     1937','#5c3439','#ffda88'],
  ['line','LATE TRAIN','HOT DOGS   •   SOFT DRINKS','#af4837','#ffe5a3']
]

for (let i=0; i<signs.length; i++) plates[signs[i][0]] = [768+128*(i%2),64*(i>>1),128,64]

// The market occupies the final two rows of the sign column. Keep the
// long names on the wider boards and give each stall its own printer's mark.
const merchants = [
  ['pear','ORCHARD','APPLES  •  QUINCE','#325143','#ffdc7d','fruit'],
  ['veg','Green Basket','CUT THIS MORNING','#3c5e52','#ffdb90','sprig'],
  ['bread','RISE EARLY','RYE   /   COUNTRY','#985033','#fff2c6','wheat'],
  ['jam','PRESERVES','CURRANT  •  PEACH','#702a45','#ffd7af','fruit'],
  ['flowers','Marigold','CUT FLOWERS','#f2bc81','#61334c','flower'],
  ['cider','CIDER MILL','FRESH PRESSED','#e8b962','#623332','fruit'],
  ['dill','Dill','MINT & BASIL','#d1df9b','#225648','sprig'],
  ['farm','FLATS','FAMILY FARM','#233f54','#f4d685','sprig'],
  ['plum','Plum','JELLIES','#eca797','#662d4c','fruit'],
  ['fig','FIGS','SPICED JAM','#50384a','#ffb870','fruit'],
  ['roll','Rolls','HOT BREAD','#96382c','#ffe9b1','wheat'],
  ['grain','STONE','MILLED RYE','#2f485d','#e9dba3','wheat'],
  ['pippin','PIP','HEIRLOOMS','#864432','#ffd286','fruit'],
  ['soda','FIZZ','COLD SODA','#af4837','#ffe5a3','star']
]
for (const [i,[name]] of merchants.entries()) {
  const w=i<6?85:64, col=i<6?i%3:(i-6)%4, row=i<6?i/3:2+(i-6)/4
  plates[name]=[768+w*col,384+32*Math.floor(row),w,32]
}

export const uv = {}
for (const [name,[x,y,w,h]] of Object.entries(plates)) {
  const l=(x+2)/1024, r=(x+w-2)/1024, t=1-(y+2)/512, b=1-(y+h-2)/512
  uv[name] = [[l,b],[r,b],[r,t],[l,t]]
}

const PI = Math.PI
const tau = 2*PI
export function makePark() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const c = canvas.getContext('2d',{willReadFrequently:true})
  const r = rng(573432)
  const plate = (name, painter) => {
    const [x,y,w,h] = plates[name]
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    painter(w,h)
    c.restore()
  }
  function line(color,width,...points) {
    c.strokeStyle = color
    c.lineWidth = width
    c.beginPath()
    c.moveTo(points[0],points[1])
    for (let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1])
    c.stroke()
  }
  function box(x,y,w,h,color) {
    c.fillStyle = color
    c.fillRect(x,y,w,h)
  }
  function circle(x,y,r,color,width=0) {
    c.beginPath()
    c.arc(x,y,r,0,tau)
    if (width) { c.lineWidth = width; c.strokeStyle = color; c.stroke() }
    else { c.fillStyle = color; c.fill() }
  }
  function letters(text,x,y,w,h,color,type='bold 32px sans-serif') {
    c.save()
    c.translate(x,y)
    c.font = type
    c.scale(w / Math.max(.1,c.measureText(text).width), h/24)
    c.fillStyle = color
    c.fillText(text,0,0)
    c.restore()
  }

  // Joint cuts, varied pours and a few old cracks. The 4 x 4 slab panel
  // meets itself two pixels in from each border.
  plate('slab', () => {
    box(0,0,256,256,'#aaa')
    for (let j=0;j<4;j++) for (let i=0;i<4;i++) {
      const x=2+i*63, y=2+j*63
      const v = (228 + 21*r()) | 0
      box(x+.6,y+.6,62,62,'rgb('+v+','+v+','+v+')')
      box(x+2,y+1,60,.9,'#fff')
      if (r()<.28) {
        c.beginPath()
        c.moveTo(x,y+23)
        c.lineTo(x+15,y+13)
        c.lineTo(x+35,y+21)
        c.lineTo(x+45,y+15)
        c.lineTo(x+55,y+17)
        c.lineTo(x+63,y+4)
        c.lineWidth = .8
        c.strokeStyle = '#a9a9a9'
        c.stroke()
        line('#aaa',.6,x+45,y+15,x+42,y+11,x+44,y)
      }
    }
    for (let i=0;i<220;i++) box(r()*256,r()*256,r()*2+1,.6,'#a8a8a87f')
    for (let i=0;i<15;i++) circle(r()*256,r()*256,1+r()*7,'#65566b10')
  })
  plate('lawn', () => {
    box(0,0,256,256,'#ededdf')
    for (let i=0;i<160;i++) {
      const x = r()*256, y = r()*256, w = r()*42
      c.fillStyle = r()<.5 ? '#91827726' : '#fffdd532'
      c.beginPath()
      c.ellipse(x,y,w,w*(.13+r()*.42),r()-.5,0,tau)
      c.fill()
    }
    for (let i=0;i<780;i++) {
      const x = r()*256, y = r()*256
      line(i%3 ? '#b4abb882' : '#ffffefcc',.6+r(),x,y,x+1+4*r(),y-1-3*r())
    }
  })
  plate('fence', () => {
    // Repeat exactly every 124px between the two-pixel texture guards.
    for (let i=-11;i<=11;i++) {
      const y=2+12.4*i
      line('#ddd',1.54,-2,y-4,130,y+128)
      line('#bbb',1.49,-2,y+4,130,y-128)
    }
  })
  plate('iron', () => {
    for (let i=0;i<8;i++) {
      const x=9.75+15.5*i
      box(x-1.35,10,2.7,118,'#bbb')
      box(x-.6,12,.9,112,'#fff')
      circle(x,8,3.15,'#fff')
      circle(x,30,4,'#ddd',1.4)
      box(x-3,15,6,3,'#fff')
    }
    for (const y of [20,38,111]) box(0,y,128,3.8,'#eee')
  })
  for (const name of ['reed','fern','wild','sedge','aster','nettle']) plate(name, () => {
    const tall = name==='reed' || name==='sedge'
    const flowers = name==='aster' || name==='wild'
    const leaf = (x,y,a,w,h,light) => {
      c.fillStyle = light
      c.beginPath()
      c.ellipse(x,y,w,h,a,0,tau)
      c.fill()
    }
    const colors = ['#676071','#9a9297','#a3a09c','#d2cca7','#e6e6c5','#fff9d9']
    for (let i=0;i<(tall ? 46 : 17);i++) {
      const x0 = 64+(r()-.5)*62, x1 = 12+105*r()
      const h = (tall ? 45 : 36)+r()*70
      const y1 = 124-h
      const a = (x1-x0)*.36
      const color = colors[i%5]
      c.beginPath()
      c.moveTo(x0,129)
      c.quadraticCurveTo(x0,95,x1,y1)
      c.quadraticCurveTo(x0+4+r()*6,81,x0+3,129)
      c.fillStyle = color
      c.fill()
      if (tall && i%6===0) leaf(x1,y1,.022*a,name==='reed'?2:1,8,color)
      if (tall) continue
      for (let j=1;j<=5;j++) {
        const t=j/6
        const x = x0 + (x1-x0)*t*t
        const y = 124 - t*h
        const w = name==='nettle' ? 5.5 : 3.7
        leaf(x-6,y-3,-1, w,8,colors[j-1])
        leaf(x+7,y-8,1.2, w+r(),9,colors[j])
      }
      if (flowers) for (let j=0;j<5;j++) {
        const t = j*tau/5 + a
        leaf(x1+Math.sin(t)*3,y1-Math.cos(t)*3,t,1.9,3.5,name==='wild' ? '#fff8be' : '#ffbdd4')
      }
      if (flowers) circle(x1,y1,2,'#faac42')
    }
  })

  // One wall over a handball court. The sun becomes the ball.
  plate('rally', () => {
    box(0,0,256,128,'#305872')
    for (let i=0;i<15;i++) {
      const a = .19*i+.26
      line(i%2 ? '#488f96' : '#427d8a',5,153,72,153+223*Math.cos(a),72-223*Math.sin(a))
    }
    circle(153,68,51,'#e88b61')
    circle(153,68,42,'#ffca73',3)
    c.save()
    c.beginPath(); c.arc(153,68,40,0,tau); c.clip()
    circle(94,82,68,'#a53c41',3)
    circle(206,24,62,'#a53c41',3)
    line('#a53c41',3,90,49,222,88)
    line('#a53c41',3,170,9,136,119)
    c.restore()
    for (let i=0;i<3;i++) {
      const color=['#233452','#408697','#1e465e'][i]
      c.fillStyle = color
      c.beginPath()
      c.moveTo(-5,145)
      c.lineTo(-5,57+19*i)
      c.bezierCurveTo(94,16+22*i,115,151+14*i,270,60+18*i)
      c.lineTo(266,148)
      c.fill()
    }
    for (let j=0;j<3;j++) {
      const x=28+j*31, y=23+(j%2)*12
      line('#ffe3ab',2,x-8,y+1,x-3,y+2,x+2,y+7,x+5,y+2,x+13,y-2)
    }
    letters('PLAY',12,97,78,35,'#edbe7e','italic bold 32px serif')
  })
  plate('harvest', () => {
    box(0,0,256,128,'#864438')
    box(7,7,242,114,'#f6c58c')
    box(9,9,238,110,'#374940')
    letters('OPEN  AIR',42,37,172,15,'#ffca76')
    letters('M A R K E T',19,83,218,37,'#ffe2b8','bold 32px serif')
    letters('S A T U R D A Y    /    8   T O   4',49,106,158,10,'#f9a95f')
    for (let i=0;i<4;i++) circle(14+(i%2)*228,14+(i>>1)*100,2.3,'#ffd895')
  })
  for (const name of ['dial','rose']) plate(name, () => {
    c.translate(64,64)
    for (const rad of [11,44,50,59]) circle(0,0,rad,'#fff',1.6)
    for (let i=0;i<24;i++) {
      line('#fff',1.4,0,52,0,i%3 ? 55 : 59)
      if (i%2===0) {
        if (name==='rose') circle(0,26,9,'#fff',2.5)
        else line('#fff',2,-5,13,0,40,5,13)
      }
      c.rotate(tau/24)
    }
    circle(0,0,6,'#fff')
  })
  plate('hop', () => {
    for (let i=0;i<8;i++) {
      const y = 122-i*14.5
      const wide = [1,3,6].includes(i)
      const w = wide?50:25
      line('#fff',1.8,32-w*.5,y-.5,32+w*.5,y,32+w*.5,y-14,32-w*.5,y-13,32-w*.5,y)
      if (wide) line('#fff',1.7,32,y,32,y-14)
      letters(String(i+1),wide?16:29,y-3,6,8,'#ffffd9')
    }
  })
  plate('grate', () => {
    for (const rad of [14,18,26,28]) circle(32,32,rad,'#fff',1.2)
    c.translate(32,32)
    for (let j=0;j<18;j++) { line('#fff',1.5,0,9,0,28); c.rotate(tau/18) }
  })
  plate('ball', () => {
    circle(32,32,28,'#fff',2)
    c.beginPath()
    c.arc(32,32,27,0,tau)
    c.clip()
    for (const side of [-1,1]) {
      circle(32+side*43,32,32,'#fff',2)
      for (let j=0;j<7;j++) {
        const y=14+j*6, x=32+side*(43-Math.sqrt(32**2-(y-32)**2))
        line('#fff',2,x-3,y-2,x+3,y+2)
      }
    }
  })
  // Two small lino prints for the market stalls and a set of price slips.
  plate('apples',()=>{
    box(0,0,32,48,'#ffe4b8')
    letters('FRESH',5,10,22,5,'#7b3d30')
    for(const x of [12,20]) circle(x,25,7,'#b44338')
    line('#614739',1.6,16,22,17,16)
    line('#597236',2.5,16,18,10,14,7,14)
    line('#f48b55',1.7,9,24,11,21)
    letters('TODAY',5,42,22,5,'#753726')
  })
  plate('stems',()=>{
    box(0,0,32,48,'#294b42')
    letters('LOCAL',5,11,22,6,'#fff0ce')
    line('#f4bd57',1,16,31,16,14)
    for(let j=0;j<4;j++) for(const side of [-1,1]) {
      line('#dbbe73',2.4,16,21+j*3,16+side*6,16+j*3)
    }
    letters('GROWERS',5,42,22,5,'#f2d896')
  })
  for (const [name,stroke] of Object.entries(numerals)) plate(name,()=>{
    c.lineWidth=name==='dollar'?1.74:2.42
    c.strokeStyle='#fff'
    c.lineCap=c.lineJoin='round'
    c.stroke(new Path2D(stroke))
  })
  for (const name of ['last','pair']) plate(name,()=>{
    const text=name==='last'?'LAST BATCH':'BUY 2'
    type(c,text,32,6,name==='last'?57:38,7.7,'#fff',{slant:.14,weight:2.56,gap:4.1})
  })
  plate('plaque', () => {
    c.scale(.75,.75)
    box(0,0,128,128,'#2a4746')
    for (let i=0;i<5;i++) {
      const x=14+(i%2)*73,y=17+i*19
      line('#d4cc99',4,x,y,x+21,y)
      line('#7caaa0',1.4,x,y+5,x+22,y+5)
      line('#7caaa0',1.4,x,y+9,x+16,y+9)
      line('#ceb77e',2,63,54,x+12,y)
    }
    circle(63,54,13,'#c9b762')
    circle(63,54,8,'#a46c47')
    letters('VISITOR MAP',16,119,98,10,'#ffe8bf')
  })

  for (const [name,title,small,bg,ink] of signs) plate(name, () => {
    box(0,0,128,64,bg)
    if (name!=='score') {
      for (const y of [5,58]) box(5,y,118,1,ink)
      for (const x of [5,122]) box(x,5,1,54,ink)
    }
    const plain = ['line','score','reserve','glass','stars'].includes(name)
    const face = plain ? 'bold 32px sans-serif' : 'bold 32px serif'
    letters(title,10,35,108,title.length<10?22:19,ink,face)
    letters(small,12,50,104,7,ink)
    if (name==='score') {
      for (let x=0;x<128;x+=3) box(x,0,.45,64,bg)
      for (let y=0;y<64;y+=3) box(0,y,128,.5,bg)
    } else {
      for (let j=0;j<14;j++) box(6+r()*115,8+r()*46,r()*3,1,bg)
    }
  })
  for (const [name,title,small,bg,ink,mark] of merchants) plate(name, w => {
    box(0,0,w,32,bg)
    const script=title!==title.toUpperCase()
    const arch=!script && mark==='fruit'
    type(c,title,w*.5+6,12,w-25,script?12:10.5,ink,{
      script, weight:script?1.55:2.52, gap:script?2.4:4.3, slant:script ? .21 : 0, arch:arch?1.7:0
    })
    letters(small,20,25,w-28,5.1,ink)
    if (script) {
      for (const y of [4,27]) line(ink,.75,5,y,w-5,y)
    } else {
      for (const x of [4.5,w-4.5]) for (const y of [4.5,27.5]) circle(x,y,1,ink)
    }
    if (mark==='fruit') {
      circle(11,17,4.9,ink)
      line(ink,1.7,10,14,12,9,15,8)
      line(bg,.95,8,17,8.5,15,10,14)
    } else if (mark==='sprig'||mark==='wheat') {
      line(ink,1.1,11,24,11,9)
      for (let j=0;j<3;j++) for (const sign of [-1,1]) {
        const y=13+j*4
        line(ink,mark==='sprig'?2.3:1.5,11,y,11+sign*(4-j*.45),y-3.4)
      }
    } else {
      const n=mark==='flower'?6:8
      for (let j=0;j<n;j++) circle(11+4*Math.sin(j*tau/n),16+4*Math.cos(j*tau/n),n===6?2.1:1.2,ink)
      circle(11,16,1.6,ink)
    }
    for (let j=0;j<8;j++) box(6+r()*(w-12),5+r()*22,r()*2,.6,bg)
  })
  const texture = new CanvasTexture(canvas)
  texture.anisotropy = 4
  return texture
}
