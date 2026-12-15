import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'
import { current } from './current.js'
import { hotel, poster, tickets } from './show.js'

function inks(c) {
  function rect(color,...args) {
    c.fillStyle=color
    c.fillRect(...args)
  }
  function shape(color,d) {
    c.fillStyle=color
    c.fill(new Path2D(d))
  }
  function line(color,width,d) {
    c.lineWidth=width
    c.strokeStyle=color
    c.stroke(new Path2D(d))
  }
  function spot(color,x,y,r) {
    c.beginPath()
    c.arc(x,y,r,0,Math.PI*2)
    c.fillStyle=color
    c.fill()
  }
  function fade(x,y,u,v,...stops) {
    const g=c.createLinearGradient(x,y,u,v)
    stops.forEach((color,i)=>g.addColorStop(i/(stops.length-1),color))
    return g
  }
  function type(text,x,y,w,h,color,face='sans-serif') {
    c.save()
    c.font='900 100px '+face
    const run=c.measureText(text)
    c.translate(x,y+h)
    c.scale(w/run.width,h/run.actualBoundingBoxAscent)
    c.fillStyle=color
    c.fillText(text,0,0)
    c.restore()
  }
  return {c,rect,line,spot,shape,fade,type,random:rng(4256)}
}

export function murals(low) {
  const sheet=document.createElement('canvas')
  sheet.width=low?768:1536
  sheet.height=low?1024:2048
  const c=sheet.getContext('2d',{alpha:false})
  c.scale(sheet.width/768,sheet.height/1024)
  c.lineJoin='round'
  c.lineCap='round'
  const g=inks(c)
  for(const [x,y,w,h,paint] of [[0,0,256,1024,current],[256,0,128,1024,hotel],
    [384,0,384,400,poster],[384,400,384,624,tickets]]){
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    paint(g)
    // Ink catches in dense bands along the horizontal panel seams.
    for(let i=0;i<.007*w*h;i++){
      const u=g.random()*w,v=g.random()*h
      g.rect(i%3?'#0c123a42':'#ffe6af40',u,v,g.random()**4*37+1.5,1+g.random()**3*5)
    }
    c.restore()
  }
  const map=new CanvasTexture(sheet)
  map.anisotropy=low?2:4
  return map
}

export const bill={
  record:[388,4,764,396],
  rose:[388,404,764,586],
  tide:[388,594,764,792],
  tea:[388,800,764,906],
  after:[388,914,764,1020],
  marble:[259,4,381,1020]
}
