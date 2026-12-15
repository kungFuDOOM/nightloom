import { CanvasTexture } from 'three'
import { rng } from '../batch.js'

function canvas(w,h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d',{willReadFrequently:true})
}

function texture(g) {
  const t = new CanvasTexture(g.canvas)
  t.anisotropy = 4
  return t
}

function dab(g,x,y,w,h,color,opacity,slant=0) {
  g.fillStyle = color
  g.globalAlpha = opacity
  g.beginPath()
  g.moveTo(x,y)
  g.lineTo(x+w*.72,y+.07*h)
  g.lineTo(x+w+slant,y+.93*h)
  g.lineTo(x+slant+.19*w,y+h)
  g.lineTo(x+slant*.3,y+.52*h)
  g.fill()
}

function weather(g,random,amount) {
  const {width:w,height:h} = g.canvas
  for (let i=0;i<amount;i++) {
    const x = random()*w, y = random()*h
    const tone = i%2?'#ffeeaa':'#291938'
    const opacity = .035+.11*random()
    const width = 1+Math.pow(random(),3)*6
    for (let j=0;j<4;j++) {
      dab(g,x+random()*20,y+random()*16,width,random()*width*2.6,tone,opacity,-width*.4)
    }
  }
  g.globalAlpha = 1
}

// A sign painter's script with a cast shadow and a long, tapered return.
const canal = `
 M 83,42 C 65,70 45,33 88,18 C 103,-4 33,7 15,54
 C -11,121 72,94 99,55 L 101,60 C 73,103 5,114 3,76
 C -1,33 55,-6 90,4 C 113,11 88,37 83,42 Z
 M 80,41 Q 84,24 90,20 Q 67,33 80,41 Z
 M 121,40 Q 130,33 136,38 L 116,75 Q 110,91 143,55 L 146,59
 C 121,95 98,95 102,76 C 89,93 76,91 76,78 C 75,55 111,24 121,40 Z
 M 118,46 C 118,34 89,67 90,78 Q 93,84 118,46 Z
 M 131,58 L 147,37 L 159,35 L 149,55 C 190,15 192,36 172,66
 Q 154,96 198,48 L 201,53 C 175,93 144,100 155,72
 Q 181,28 155,55 Q 144,65 134,85 L 119,87 L 141,50 L 134,61 Z
 M 229,39 Q 237,32 244,36 L 224,74 Q 218,91 254,51 L 257,54
 C 229,96 202,94 209,74 C 196,92 180,91 182,73 C 185,53 218,24 229,39 Z
 M 225,45 C 225,33 197,64 195,76 Q 199,83 225,45 Z
 M 236,63 C 246,36 268,-3 284,2 Q 309,7 251,59
 C 232,100 264,72 277,54 L 281,57 C 256,100 223,94 236,63 Z
 M 256,48 Q 285,22 283,9 Q 279,5 256,48 Z
 M 53,124 Q 117,87 267,92 L 248,102 Q 134,95 70,127 Z`
const ice = `
 M305,26 h20 v62 h-20z
 M376,48 h-18 v-9 h-7 v36 h7 v-11 h18 v14 l-8,10 h-28 l-8,-10 v-41 l8,-11 h28 l8,11 Z
 M382,26 h38 v14 h-19 v9 h16 v14 h-16 v11 h20 v14 h-39 Z
 M305,94 h114 l-9,5 h-106 Z`

function ghost(g,y) {
  const sign = canvas(540,154), random = rng(572)
  sign.setTransform(1.06,-.043,-.065,.96,51,26)
  const mark = new Path2D(canal + ice)
  for (const [color,x,dy] of [['#632632',5,7],['#d69066',3,3],['#ffe8af',0,0]]) {
    sign.save()
    sign.translate(x,dy)
    sign.fillStyle = color
    sign.fill(mark,'evenodd')
    sign.restore()
  }
  sign.resetTransform()
  sign.globalCompositeOperation = 'destination-out'
  for (let i=0;i<1350;i++) {
    const x = random()*540, yy = random()*155
    const width = random()**4*10+.65
    dab(sign,x,yy,width,1+random()*12,'#000',.12+.88*random(),-1.2)
  }
  for (let i=0;i<48;i++) {
    dab(sign,random()*540,random()*150-60,2+random()*26,32+random()*105,'#000',.47)
  }
  g.globalAlpha = .73
  g.drawImage(sign.canvas,754,y-77)
  g.globalAlpha = 1
}

function knot(g,x,y,random) {
  g.save()
  g.translate(x,y)
  g.scale(.55,.76+random()*.42)
  for (let k=3;k>=0;k--) {
    g.strokeStyle = k%2?'#3e2e3f':'#ffcca8'
    g.globalAlpha = .25
    g.lineWidth = 1+random()*2
    g.beginPath()
    const w = 3+k*4
    g.moveTo(-3,-3.8*w)
    g.bezierCurveTo(-3,-1.5*w,-w,.23*w,-.28*w,w)
    g.bezierCurveTo(.34*w,w*1.8,w*1.45,w*.71,2,-w*2)
    g.stroke()
  }
  g.fillStyle = '#362631'
  g.beginPath()
  g.ellipse(0,0,4,8,.18,0,Math.PI*2)
  g.fill()
  g.restore()
}

function shade(g) {
  const {width:w,height:h} = g.canvas
  const dark = g.createLinearGradient(0,0,0,h)
  dark.addColorStop(0,'#1b132aca')
  dark.addColorStop(.107,'#29134539')
  dark.addColorStop(.45,'#39374900')
  dark.addColorStop(.80,'#2f413c22')
  dark.addColorStop(.98,'#25153485')
  dark.addColorStop(1,'#1c132ba5')
  g.globalAlpha = 1
  g.fillStyle = dark
  g.fillRect(0,0,w,h)
}

export function cedarMap(n, belts) {
  const g = canvas(2048,704), w = 2048/n
  const rand = rng(5201)
  const colors = ['#946962','#946663','#9e7364','#94706a','#796065',
    '#8d6060','#9b786a','#76565b','#896867','#976562','#796366','#896466']
  const pick = a=>a[Math.floor(rand()*a.length)]
  for (let i=0;i<n;i++) {
    const x = i*w
    g.globalAlpha = 1
    g.fillStyle = pick(colors)
    g.fillRect(x,0,w+1,704)
    for (let j=0;j<19;j++) {
      dab(g,x+w*rand(),rand()*804-100,1+rand()**3*w*.63,40+rand()**2*360,
        pick(['#50274a','#e89c64','#ffe4bd','#293455']),.02+rand()*.15,2-rand()*4)
    }
    // Damp end grain follows the bottom of the tank with a broken tide line.
    const damp = 590-38*Math.sin(i*.32)-17*rand()
    dab(g,x-2,damp,w+3,200,'#303745',.42)
    for (let j=0;j<7;j++)
      dab(g,x+rand()*w,damp-59*rand(),1+rand()*5,148,'#414650',.3)
    if (rand()<.41) knot(g,x+w*.5,42+rand()*621,rand)
  }
  ghost(g,704*(1-.445))
  for (let i=0;i<n;i++) {
    const x = i*w
    g.globalAlpha = .8
    g.fillStyle = '#382e41'
    g.fillRect(x,0,1+rand()*.8,704)
    for(let j=0;j<5;j++) {
      dab(g,x+1.6,rand()*759-100,1+rand(),rand()*280,'#efbf92',.46)
      dab(g,x+rand()*w,rand()*758-64,rand()*2,14+rand()*136,'#44222a',.51,rand()-1)
    }
    if (rand()<.22) dab(g,x,3,w*.64,480+rand()*230,pick(colors),.4,1)
  }
  for (const y of belts) {
    g.fillStyle = '#241829'
    g.globalAlpha = .55
    g.fillRect(0,(1-y)*704-1,2048,10)
    g.globalAlpha = .19
    g.fillRect(0,(1-y)*704+9,2048,5)
    for (let i=0;i<57;i++)
      dab(g,rand()*2048,(1-y)*704,2+rand()*8,rand()**2*83,'#663032',rand()*.42,-1)
  }
  weather(g,rand,1550)
  shade(g)
  return texture(g)
}

export function steelMap() {
  const g = canvas(1536,512), rand = rng(996)
  const hues = ['#73828b','#858894','#7a7a83','#6b777e','#718892','#6a777f']
  g.fillStyle = '#768388'
  g.fillRect(0,0,1536,512)
  for (let j=0;j<4;j++) {
    for (let i=0;i<9;i++) {
      const x = (i-(j%2)*.5)*192, y = 128*j
      g.fillStyle = hues[Math.floor(rand()*hues.length)]
      g.globalAlpha = .65
      g.fillRect(x,y,192,128)
      for (let k=0;k<11;k++) {
        dab(g,x+rand()*180,y+rand()*118,4+rand()*85,rand()*90,
          k%2?'#ffd9bb':'#313258',.115,-8)
      }
      g.globalAlpha = .54
      g.fillStyle = '#442638'
      g.fillRect(x,y,2,128)
      g.fillRect(x,y,192,4)
      for (let k=0;k<26;k++) {
        const dx = k<16?k*12:3, dy = k<16?2:(k-15)*12
        dab(g,x+dx-1,y+dy,2+rand()*8,rand()**3*92,'#78373b',rand()*.51,-2)
        g.globalAlpha = .81
        g.fillStyle = '#4f4351'
        g.fillRect(x+dx,y+dy,4,4)
        g.fillStyle = '#d6b49e'
        g.fillRect(x+dx,y+dy,3,1.5)
      }
    }
  }
  weather(g,rand,1200)
  shade(g)
  return texture(g)
}

// Zinc weathers from each folded seam. A few long wiping strokes cross the
// wedges, binding them into a single surface when seen from above.
export function flashing(n) {
  const g = canvas(640,640), rand = rng(189+n)
  g.translate(320,320)
  g.fillStyle = '#ede9ea'
  g.fillRect(-320,-320,640,640)
  for (let i=0;i<n;i++) {
    g.save()
    g.rotate(-Math.PI*2*i/n)
    for (let j=0;j<13;j++) {
      dab(g,-1-rand()*2,38+rand()*268,3+rand()**2*16,rand()*135,
        j%3?'#432d48':'#358464',.12+rand()*.19,rand()*4)
    }
    for (let j=0;j<45;j++) {
      const color = j%2?'#6b3854':'#fff8cb'
      dab(g,rand()*56,32+rand()*315,1+rand()**2*13,1+rand()**2*68,color,
        j%2 ? .09 : .72,-rand()*2)
    }
    if (rand()>.58) {
      const c = i%2?'#8f563c':'#446e97'
      for (let j=0;j<12;j++) {
        const h = 5+rand()**2*53
        dab(g,rand()*71,327-h,3+rand()*14,h,c,.2+rand()*.14,-5)
      }
    }
    g.restore()
  }
  g.resetTransform()
  weather(g,rand,1580)
  const fall = g.createRadialGradient(320,320,15,320,320,320)
  fall.addColorStop(0,'#ffffff00')
  fall.addColorStop(.101,'#ffffff00')
  fall.addColorStop(.12,'#19112a8e')
  fall.addColorStop(.22,'#251c3c22')
  fall.addColorStop(.4,'#3b2f5100')
  fall.addColorStop(.95,'#3b2f5100')
  fall.addColorStop(1,'#3b2f5142')
  g.fillStyle = fall
  g.fillRect(0,0,640,640)
  return texture(g)
}
