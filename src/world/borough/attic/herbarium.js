import {rng} from '../../batch.js'
import {etching} from './etching.js'

const tau=Math.PI*2
const tiles={
  sage:[0,0,128,128],sumac:[128,0,128,128],thyme:[0,128,128,128],aster:[128,128,128,128],
  litter:[0,256,159,128],press:[159,256,97,128],
  meter:[0,384,90,128],patch:[90,384,166,128]
}

export function stamp(name,flip=false) {
  const [x,y,w,h]=tiles[name]
  const l=(512+x+4.5)/768,a=(512+x+w-4.5)/768
  const t=1-(y+4.5)/512,b=1-(y+h-4.5)/512
  return flip?[[a,b],[l,b],[l,t],[a,t]]:[[l,b],[a,b],[a,t],[l,t]]
}
const palettes=[
  ['#3d3947','#4c5d4b','#7c8647','#a7a94b','#f3bc60'],
  ['#483045','#853d45','#bd513e','#e87935','#ffb54e'],
  ['#2e3944','#395b50','#528368','#91a561','#e3c868'],
  ['#353345','#4b5d4c','#786545','#a6823f','#f4b44f']
]

function spray(c,species) {
  const random=rng(7203+139*species), colors=palettes[species]
  const sage=species===2, flower=species===0||species===3
  function line(x,y,u,v,color,w) {
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(u,v)
    c.lineWidth=w
    c.strokeStyle=color
    c.stroke()
  }
  function oval(x,y,r,d,angle,color) {
    c.beginPath()
    c.ellipse(x,y,r,d,angle,0,tau)
    c.fillStyle=color
    c.fill()
  }
  function leaf(x,y,length,angle,tone) {
    const tint=colors[tone], edge=colors[tone+1]
    const w=(sage?.123:.279)*length
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    c.beginPath()
    c.moveTo(0,0)
    c.quadraticCurveTo(-w*1.27,-.32*length,-w*.72,-.59*length)
    if (!sage) {
      c.lineTo(-w*.53,-.47*length)
      c.lineTo(-w*.81,-.81*length)
      c.lineTo(-w*.32,-.66*length)
    }
    c.lineTo(w*.126,-length)
    c.lineTo(w*.43,-.62*length)
    if (!sage) {
      c.lineTo(w,-.784*length)
      c.lineTo(w*.641,-.397*length)
      c.lineTo(w*.911,-.443*length)
    }
    c.quadraticCurveTo(w*.64,-.068*length,0,0)
    c.fillStyle=tint
    c.fill()
    c.beginPath()
    c.moveTo(0,0)
    c.quadraticCurveTo(w*.81,-length*.26,w*.126,-length)
    c.lineTo(-w*.131,-length*.426)
    c.closePath()
    c.fillStyle=edge
    c.fill()
    line(0,0,w*.111,-length*.81,colors[Math.max(0,tone-1)],.74)
    c.restore()
  }
  function bud(x,y,gold) {
    const color=gold?'#ef9635':'#cf4b39'
    for (let i=0; i<8; i++) {
      const a=i*tau/8, d=1.45+random()*1.39
      oval(x+Math.sin(a)*d,y-Math.cos(a)*d,1.28,d,a,i%3?color:gold?'#ffd976':'#ee6946')
    }
    oval(x,y,1.78,1.55,.317,'#702d36')
    oval(x+.52,y-.7,1.22,.87,.24,'#ffda67')
  }
  for (let i=0; i<23; i++) {
    const x0=40+random()*44, y0=123-random()*16
    const x1=16+random()*94, y1=17+random()*62+Math.abs(x1-60)*.23
    const x2=(x0+x1)*.5+random()*9-4.5,y2=(y0+y1)*.5
    line(x0,y0,x2,y2,colors[0],2.7)
    line(x2,y2,x1,y1,colors[1],1.82)
    for (let k=0;k<10;k++) {
      const t=k/10
      const x=x0+(x1-x0)*t,y=y0+(y1-y0)*t
      const a=(k%2?1:-1)*(.35+random()*1.046)+(x1-x0)*.017
      const tone=Math.min(3,Math.floor(t*1.82+random()*2.21))
      leaf(x,y,7+random()*12,a,tone)
    }
    if (flower && i%2) bud(x1,y1,!!(i%3))
    else leaf(x1,y1,8+random()*9,(x1-x0)*.021,2)
  }
  if (flower) {
    for (let k=0; k<7; k++) {
      const x=17+random()*88,y=18+random()*71
      line(x,y,x-2,y+10,colors[0],1.4)
      bud(x,y,species===0)
    }
  }
  // Tiny flecks along the light-facing edges merge into the brush grain
  // when the crown is seen across a street.
  c.globalCompositeOperation='source-atop'
  for (let k=0; k<136; k++) {
    const x=random()*120,y=random()*120
    line(x,y,x+random()*3,y-random()*3,k%3?'#ffed9b99':'#4020338f',.92)
  }
}

export function herbarium(c,x,y) {
  let i=0
  for (const [name,[u,v,w,h]] of Object.entries(tiles)) {
    c.save()
    c.translate(x+u+4,y+v+4)
    c.beginPath()
    c.rect(0,0,w-8,h-8)
    c.clip()
    if (i<4) spray(c,i)
    else etching(c,name,w-8,h-8)
    c.restore()
    i++
  }
}
