import { CanvasTexture } from 'three'
import { rng } from '../batch.js'

// One sheet for enamel, the small glazed transoms, and the changing view
// into the press rooms. Leave extra room outside each item for the mip chain.
const width = 1536, height = 1024
export function dialUV(u,v) {
  return [u*height/width,v]
}
export function plateUV(row) {
  const x = 1032, y = 768 + row * 80
  return region(x,y,492,68)
}

function region(x,y,w,h,flip=false) {
  const a = (x+(flip ? w : 0))/width, b = (x+(flip ? 0 : w))/width
  const bot = 1-(y+h)/height, top = 1-y/height
  return [[a,bot],[b,bot],[b,top],[a,top]]
}
export function windowUV(i,flip) {
  return region(1032+(i%3)*170, 7+192*Math.floor(i/3), 154,178,flip)
}

function room(c,i) {
  const random = rng(11731+i*47)
  const lit = i >= 6
  const gradient = c.createLinearGradient(0,0,45,194)
  gradient.addColorStop(0,lit ? '#74404e' : '#584967')
  gradient.addColorStop(.35,lit ? '#fcad75' : '#8795bb')
  gradient.addColorStop(.71,lit ? '#ffdc96' : '#4e668c')
  gradient.addColorStop(1,lit ? '#c77662' : '#302542')
  function rect(color,x,y,w,h) {
    c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  rect(gradient,0,0,170,192)
  // A printroom skylight or the undersides of the I-beams.
  for (let j=0; j<3; ++j) {
    const x = random()*110-20, y = random()*35+3
    rect('#2b21384c',x,y,82,9)
    if (lit && j !== 0) rect('#ffefae',x+4,y+7,62,4)
  }
  if (lit) {
    const x = 21 + random()*121, y = 46 + random()*33
    const light = c.createRadialGradient(x,y,0,x,y,55)
    light.addColorStop(0,'#fffaab')
    light.addColorStop(.3,'#ffda86')
    light.addColorStop(1,'#ff786100')
    rect(light,x-55,y-55,110,110)
    rect('#493452',x-2,0,3,y)
    c.fillStyle = '#503041'
    c.beginPath()
    c.ellipse(x,y,17,11,0,Math.PI,2*Math.PI)
    c.fill()
    rect('#fff4b9',x-11,y,22,3)
  } else {
    // A broken strip of the skyline caught in the opposite glass.
    for (let k=-10; k<170; k+=16) {
      const h=32+random()*84
      rect('#43316468',k,194-h,18,h)
      if (random()<.35) rect('#ffc787b0',k+4,204-h,6,7)
    }
  }
  const ink = lit ? '#663f55b8' : '#25244391'
  const side = i%2 ? 3 : 107
  if (i % 3 === 1) {
    // Drying racks and uneven stacks of signatures.
    rect(ink,side,61,5,131)
    rect(ink,side+55,61,4,131)
    for (let k=0;k<6;++k) {
      const y = 76+18*k
      rect(ink,side,y,61,4)
      rect('#ffd79c93',side+4,y-3,44*random()+6,3)
    }
  } else {
    rect(ink,side,127,62,65)
    for (let k=0;k<7;++k) rect(ink,side+k*7,129,5,-random()*31)
  }
  rect(ink,0,157+random()*18,170,45)
  const blind = [30,2,53,86,0,1, 3,8,26,1,67,0][i]
  if (blind>10) {
    rect(lit ? '#8e5354b0' : '#ac9bad72',0,0,170,blind)
    for (let y=0;y<blind;y+=5) rect('#3423415e',0,y,170,2)
    rect('#482843',0,blind,170,4)
  }
  const edge = c.createLinearGradient(0,0,170,0)
  edge.addColorStop(0,'#2b153fac')
  edge.addColorStop(.19,'#36244c00')
  edge.addColorStop(.85,'#2b123f00')
  edge.addColorStop(1,'#1d152c9b')
  rect(edge,0,0,170,192)
  c.transform(1,-.29,0,1,0,0)
  for (let k=0;k<3;++k) rect('#ffcbd72a',0,84+random()*127,170,6+random()*17)
  for (let k=0;k<180;k++) rect('#fffad529',random()*170,random()*232,random()*5,1)
}

export function sheet(drawClock) {
  const canvas = document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  const c = canvas.getContext('2d',{willReadFrequently:true})
  c.fillStyle='#372c47'
  c.fillRect(0,0,width,height)
  c.save()
  c.scale(2,2)
  drawClock(c)
  c.restore()
  for (let i=0; i<12; i++) {
    c.save()
    c.translate(1024 + i%3 * 170,192 * Math.floor(i/3))
    c.beginPath()
    c.rect(0,0,170,192)
    c.clip()
    room(c,i)
    c.restore()
  }
  // Raised brass and shop stencils.
  c.textAlign='center'
  c.textBaseline='middle'
  c.fillStyle='#ffe6a3'
  for (const [index,title] of ['MUNICIPAL PRINTING OFFICE','PAPER  •  RECEIVING','CLOCK  •  SERVICE'].entries()) {
    c.font='bold 38px sans-serif'
    c.fillText(title,1278,804+index*80,466)
  }
  const map = new CanvasTexture(canvas)
  map.anisotropy = 4
  return map
}
