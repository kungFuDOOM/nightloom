import {CanvasTexture} from 'three'
import {rng} from '../../batch.js'
import {lettering} from './lettering.js'
import {windowArt} from './windows.js'
import {entrance, broadside} from './doors.js'

// A single RGB sheet. Lettering has a high-resolution band for the painted
// signs, a shallow one for type, then come the plate-glass and door panels.
const width = 2048, height = 1280

function brushes(c, random) {
  function box(color,x,y,w,h) {
    c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  function oval(color,x,y,w,h=w,angle=0) {
    c.fillStyle=color
    c.beginPath()
    c.ellipse(x,y,w,h,angle,0,Math.PI*2)
    c.fill()
  }
  function shape(color,...p) {
    c.fillStyle=color
    c.beginPath()
    c.moveTo(p[0],p[1])
    for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1])
    c.fill()
  }
  function path(color,s,pen=0) {
    const p = typeof s === 'string' ? new Path2D(s) : s
    if(pen) {
      c.strokeStyle=color
      c.lineWidth=pen
      c.stroke(p)
    } else {
      c.fillStyle=color
      c.fill(p)
    }
  }
  function stroke(color,pen,...p) {
    c.strokeStyle=color
    c.lineWidth=pen
    c.beginPath()
    c.moveTo(p[0],p[1])
    for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1])
    c.stroke()
  }
  function type(color,word,x,y,w,h,font='bold',edge=0) {
    const family = font.includes('serif') ? 'Georgia,serif'
      : font.includes('mono') ? 'Courier New,monospace' : 'Arial,sans-serif'
    c.font=font.replace(/serif|mono/g,'')+' 80px '+family
    const m=c.measureText(word)
    const a=m.actualBoundingBoxAscent, b=m.actualBoundingBoxDescent
    c.save()
    c.translate(x,y)
    c.scale(w/m.width,h/(a+b||62))
    c.fillStyle=color
    if(edge) {
      c.strokeStyle=color
      c.lineWidth=edge
      c.strokeText(word,-m.width/2,(a-b)/2)
    }
    c.fillText(word,-m.width/2,(a-b)/2)
    c.restore()
  }
  function grad(l,t,r,b,...colors) {
    const g=c.createLinearGradient(l,t,r,b)
    colors.forEach((color,j)=>g.addColorStop(j/(colors.length-1),color))
    return g
  }
  function glare(x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color)
    g.addColorStop(.46,color.slice(0,7)+'36')
    g.addColorStop(1,color.slice(0,7)+'00')
    box(g,x-r,y-r,2*r,2*r)
  }
  function at(x,y,angle,fn) {
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    fn()
    c.restore()
  }
  // Drag a dry brush along the edge or the seam of a panel.
  function drag(x,y,w,h,count,light='#ffe0ac57',dark='#24122e48') {
    for(let j=0;j<count;j++) {
      const a=x+w*random(), b=y+h*random(), pigment=random()<.4?light:dark
      const len=2+random()*13
      shape(pigment,a,b,a+len,b+random()-.5,a+len*random(),b+.55+random()*1.4,a-1,b+1)
    }
  }
  return {c,random,box,oval,shape,path,stroke,type,grad,glare,at,drag}
}

export function atlas(low) {
  const canvas=document.createElement('canvas')
  const scale=low ? .5 : 1
  canvas.width=width*scale
  canvas.height=height*scale
  const c=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  c.scale(scale,scale)
  function tile(i,cols,y0,h,w,hDraw,draw) {
    const span=width/cols, x=Math.round(i%cols*span), y=y0+Math.floor(i/cols)*h
    const r=Math.round((i%cols+1)*span)
    c.save()
    c.translate(x,y)
    c.scale((r-x)/w,h/hDraw)
    c.beginPath()
    c.rect(0,0,w,hDraw)
    c.clip()
    draw(brushes(c,rng(7301+i*2399+y0)),i)
    c.restore()
    const inset=1.3/scale, l=(x+inset)/width, u=(r-inset)/width
    const b=1-(y+h-inset)/height, t=1-(y+inset)/height
    return [[l,b],[u,b],[u,t],[l,t]]
  }
  const signs=[],glass=[],doors=[],posters=[]
  for(let i=0;i<6;i++) signs.push(tile(i,3,0,80,680,80,lettering))
  for(let i=0;i<28;i++)signs.push(tile(i,7,160,50,544,80,(g,j)=>lettering(g,j+6)))
  for(let i=0;i<24;i++)glass.push(tile(i,6,360,184,408,220,windowArt))
  for(let i=0;i<8;i++) {
    doors.push(tile(i,16,1096,184,152,220,entrance))
    posters.push(tile(i%4+16,32,1096+(i>>2)*92,92,152,220,g=>broadside(g,i)))
  }
  for(let i=0;i<3;i++)glass.push(tile(i+5,8,1096,184,328,220,g=>windowArt(g,24+i)))
  const map=new CanvasTexture(canvas)
  map.anisotropy=4
  return {map,signs,glass,doors,posters}
}
