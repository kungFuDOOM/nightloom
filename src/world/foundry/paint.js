import { CanvasTexture } from 'three'
import { rng } from '../batch.js'

// Painted surfaces share one atlas. The three families of tiles are the coping,
// the brick upstand beneath it, and lit and unlit workshop interiors.
function tile(group, id) {
  if (group === 'cap') return [512 * (id % 3), 128 * Math.floor(id / 3), 512, 128]
  if (group === 'base') return [768 * (id % 2), 768 + 96 * Math.floor(id / 2), 768, 96]
  return [192 * (id % 8), 1056 + 240 * Math.floor(id / 8), 192, 240]
}

export function uv(group, id, reverse = false) {
  const [x,y,w,h] = tile(group, id)
  const a = (x+5)/1536, b = (x+w-5)/1536
  const low = 1-(y+h-5)/1536, high = 1-(y+5)/1536
  return reverse ? [[b,low],[a,low],[a,high],[b,high]] : [[a,low],[b,low],[b,high],[a,high]]
}

export function canvas(w, h) {
  const page = document.createElement('canvas')
  page.width = w
  page.height = h
  return page.getContext('2d',{willReadFrequently:true})
}

export function texture(g) {
  return new CanvasTexture(g.canvas)
}

function wash(g, colors, w,h) {
  const brush = g.createLinearGradient(0,0,0,h)
  for (const [offset,color] of colors) brush.addColorStop(offset,color)
  g.fillStyle = brush
  g.fillRect(0,0,w,h)
}

function chip(g, x,y, w,h, color) {
  g.fillStyle=color
  g.beginPath()
  g.moveTo(x-w,y)
  g.lineTo(x-.65*w,y-.65*h)
  g.lineTo(x+.4*w,y-h)
  g.lineTo(x+w,y+.25*h)
  g.lineTo(x+.2*w,y+.7*h)
  g.lineTo(x-.85*w,y+h)
  g.fill()
}

function stone(g, rnd, id) {
  wash(g, [[0,'#b49d95'],[.09,'#daccc3'],[.22,'#efebe7'],[.53,'#e8e1dc'],[.86,'#ded8d6'],[1,'#c0afaa']],512,128)
  // Aggregate, scoured areas left by puddles and quiet, dragged brush marks.
  for(let i=0;i<52;i++) {
    const x=rnd()*512,y=rnd()*128,w=4+48*rnd(),h=1+16*rnd()**3
    chip(g,x,y,w,h,rnd()<.75?'#71536113':'#ffffff40')
    for(let j=0;j<7;j++) {
      const px=x+(rnd()-.5)*w*2,py=y+(rnd()-.5)*h*2
      chip(g,px,py,.7+2.2*rnd(),.45+1.7*rnd(), rnd()<.7?'#6047554d':'#ffffffa0')
    }
  }
  for(const edge of [5,123]){
    for(let i=0;i<60;i++){
      const x=rnd()*512, y=edge+8*(rnd()-.5)
      chip(g,x,y,1+9*rnd(),rnd()*3,'#49323c42')
      if(i%3===0) chip(g,x,y-1.5,rnd()*10,1.4,'#fff4e6')
    }
  }
  if(id%4===2 || id===7){
    // Capillary fissures, a lifted flake on the sunward bank.
    let x=55+rnd()*396, y=0, drift=52*(rnd()-.5)
    for(let i=0;i<16;i++){
      const dx=drift*.1+(rnd()-.5)*12, dy=4+10*rnd()
      for(const shift of [1.5,0]){
        g.strokeStyle=shift?'#fffbebc9':'#4d3b4dc0'
        g.lineWidth=shift?2.4:.7+1.4*rnd()
        g.beginPath()
        g.moveTo(x+shift,y)
        g.lineTo(x+dx+shift,y+dy)
        g.stroke()
      }
      if(i===6) chip(g,x+1,y,6,4,'#644e56a6')
      x+=dx
      y+=dy
    }
  }
  if(id%3===1){
    const x=id%2===0?2:508, y=8+rnd()*110
    for(let i=0;i<115;i++){
      const px=x+(rnd()-.5)*108, py=y+(rnd()-.5)*45
      chip(g,px,py,.8+6*rnd()**2,1+5*rnd()**2,
        ['#7378477b','#acbc838e','#e9e8baa9','#858562af'][i%4])
    }
  }
}

function brick(g, rnd) {
  g.fillStyle='#998887'
  g.fillRect(0,0,768,96)
  for(let y=0;y<3;y++){
    for(let j=-1;j<8;j++){
      const x=96*j+48*(y%2), top=y*32
      g.fillStyle=['#d8a892','#bc8c7d','#d19781','#cb9177','#b47869','#dda684'][Math.floor(rnd()*6)]
      g.fillRect(x+1,top+2,93,29)
      g.fillStyle='#ffdec890'
      g.fillRect(x+1,top+2,75*rnd(),1.5)
      g.fillStyle='#48293860'
      g.fillRect(x+95,top+3,-2,27)
      g.fillRect(x+1,top+30,93,1)
      for(let k=0;k<20;k++){
        chip(g,x+94*rnd(),top+30*rnd(),1+13*rnd()**3,1+3*rnd(),k%3?'#4c214024':'#ffe0bb36')
      }
    }
  }
  for(let i=0;i<55;i++) {
    const x=768*rnd()
    chip(g,x,6,rnd()*8,rnd()**2*85,'#30233342')
    chip(g,x,94,rnd()*32,rnd()*16,'#2e1d3099')
  }
  wash(g,[[0,'#251726de'],[.2,'#28183038'],[.6,'#24142904'],[1,'#20142acc']],768,96)
}

function workshop(g,i) {
  g.fillStyle='#3b2b40'
  g.strokeStyle='#4a3440'
  if(i===0 || i===3 || i===7) {
    // The small printing press has its flywheel and feed table in silhouette.
    g.fillRect(19,166,85,9)
    g.fillRect(40,155,57,11)
    g.fillRect(54,131,46,8)
    g.fillRect(89,124,10,41)
    g.beginPath()
    g.arc(40,155,19,0,Math.PI*2)
    g.lineWidth=4
    g.stroke()
    g.lineWidth=2
    g.beginPath()
    g.moveTo(24,144)
    g.lineTo(56,166)
    g.moveTo(40,136)
    g.lineTo(40,173)
    g.stroke()
    g.fillRect(14,176,172,6)
    g.fillRect(21,181,8,59)
    g.fillRect(152,181,8,59)
    for(let j=0;j<5;j++)g.fillRect(116+j,174-j*4,41,3)
  }
  if(i===2 || i===4) {
    g.fillRect(43,181,131,9)
    g.fillRect(46,187,7,50)
    g.fillRect(151,187,7,50)
    g.fillRect(76,177,36,8)
    g.fillRect(82,149,25,29)
    for(let j=0;j<10;j++){
      const x=87+3*j,y=144-(j%4)*7
      g.beginPath()
      g.moveTo(97,151)
      g.lineTo(x,y)
      g.lineWidth=2
      g.stroke()
    }
    g.fillRect(133,154,17,28)
    g.fillRect(153,152,11,30)
    g.fillRect(141,135,27,12)
    g.fillRect(136,147,21,7)
  }
  if(i===1 || i===5 || i===6) {
    g.fillRect(46,182,33,6)
    g.fillRect(50,188,25,22)
    g.fillRect(61,148,3,36)
    for(let j=0;j<8;j++) {
      const h=126+(j%4)*13, sign=j%2?1:-1, x=62+sign*(23-1.25*j)
      g.beginPath()
      g.moveTo(62,166+2*j)
      g.quadraticCurveTo(x,h-3,x+10*sign,h+19)
      g.quadraticCurveTo(x-5*sign,h+4,62,166+2*j)
      g.fill()
    }
  }
}

function room(g, rnd, id) {
  const lit=id>=8, i=id%8
  wash(g,lit
    ? [[0,'#88585b'],[.25,'#ffdabb'],[.59,'#fff2d4'],[1,'#bd846f']]
    : [[0,'#4f4e78'],[.24,'#7d7e9d'],[.65,'#a3a3b0'],[1,'#464963']],192,240)
  // Glints from opposite lofts caught in a few pieces of glass.
  for(let j=0;j<3;j++){
    const x=j*64
    g.fillStyle=['#62558145','#ffedcb20','#d4def227','#48365248'][Math.floor(rnd()*4)]
    g.fillRect(x,0,64,240)
    g.fillStyle=lit?'#ffeed587':'#ffeafa6e'
    g.fillRect(x+4,0,1+rnd()*4,120+rnd()*190)
    if(rnd()<.6) chip(g,x+33,rnd()*153,38,15*rnd(),lit?'#ffebce40':'#c6d7ff2c')
  }
  if(i===1 || i===4 || i===6){
    // Half-drawn cotton blinds
    const drop=[0,133,0,0,55,0,189][i]
    g.fillStyle=lit?'#ce877b':'#756778'
    g.fillRect(0,0,192,drop)
    g.fillStyle='#ffdfb562'
    for(let y=8;y<drop;y+=6) g.fillRect(0,y,192,2)
    g.fillStyle='#38273fb8'
    g.fillRect(0,drop,192,4)
    g.fillRect(165,drop,1.5,52)
    g.fillRect(164,drop+51,4,8)
  } else if (lit){
    const x=48+84*rnd(), y=54+48*rnd()
    g.fillStyle='#6d4652'
    g.fillRect(x,0,2,y)
    g.fillStyle='#ffc58b'
    g.beginPath()
    g.arc(x,y,14,Math.PI,Math.PI*2)
    g.fill()
    g.fillStyle='#ffffff'
    g.fillRect(x-13,y-2,29,5)
  }
  for(let k=0;k<2;k++){
    let x=-6
    for(let j=0;j<10;j++){
      const w=7+rnd()*36, h=25+rnd()*(lit?(k?22:53):(k?46:91))
      g.fillStyle=lit?(k?'#3b304bc4':'#80445063'):(k?'#2c2746ae':'#43385d8b')
      g.fillRect(x,249-h,w,h)
      if(!lit && rnd()<.4){
        g.fillStyle='#ffc29792'
        g.fillRect(x+2,256-h,4,6)
      }
      x+=w-2
    }
  }
  if(lit) workshop(g,i)
  wash(g,[[0,'#110924b5'],[.17,'#11092400'],[.83,'#1b102c00'],[1,'#1b102caa']],192,240)
}

export function finishes() {
  const g=canvas(1536,1536), rnd=rng(5862)
  for(const [name,n,draw] of [['cap',18,stone],['base',6,brick],['room',16,room]]){
    for(let i=0;i<n;i++){
      const [x,y,w,h]=tile(name,i)
      g.save()
      g.translate(x,y)
      g.beginPath()
      g.rect(0,0,w,h)
      g.clip()
      draw(g,rnd,i)
      g.restore()
    }
  }
  return texture(g)
}
