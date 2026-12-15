import { CanvasTexture } from 'three'
import { Batch, rng } from '../batch.js'
import { radial, turn } from './sheet.js'

// One sheet shared by all the cabinets. The lower cells are broken-edge
// transfers, some oriented for a door edge and others for a cylinder seam.
const mark = { wings:0, service:1, volts:2, seven:3, drip:4, nick:5, patina:6, scrape:7,
  window:8, wire:9, plume:10, flow:11, triangle:12, dot:13, chip:14, stripe:15 }

function sheet() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const c = canvas.getContext('2d',{willReadFrequently:true}), random = rng(13458546)
  const blue='#253654', bone='#f4d5ad', coal='#302334', red='#ad3d39'
  function rect(fill,...args) { c.fillStyle=fill; c.fillRect(...args) }
  function text(s,x,y,h,w,fill=blue,face='900') {
    c.font=face+' '+h+'px sans-serif'
    c.fillStyle=fill
    c.fillText(s,x,y,w)
  }
  function ink(color,...points) {
    c.beginPath()
    for(let j=0;j<points.length;j+=2) c.lineTo(points[j],points[j+1])
    c.closePath()
    c.fillStyle=color
    c.fill()
  }
  function spot(x,y,r,color) {
    c.beginPath()
    c.arc(x,y,r,0,turn)
    c.fillStyle=color
    c.fill()
  }
  function draw(tile,fn,wear=0) {
    c.save()
    c.translate(tile%4*256+8,Math.floor(tile/4)*256+8)
    c.beginPath()
    c.rect(0,0,240,240)
    c.clip()
    fn()
    c.globalCompositeOperation='destination-out'
    for(let j=0;j<wear;j++){
      const x=random()*240, y=random()*240
      rect(blue,x,y,1+random()*6,1+random()*2)
      if(j%8===0) rect(blue,x/5,y,random()*18,random()*5)
    }
    c.restore()
  }

  draw(mark.wings,()=>{
    rect(blue,0,0,240,240)
    rect(bone,5,9,230,222)
    rect(red,10,19,220,18)
    rect(blue,10,194,220,25)
    for (let i=0; i<3; i++){
      const y=54+41*i
      ink(blue,10+5*i,y,61-4*i,y,50-4*i,y+32,14+5*i,y+32)
    }
    text('Skylark',63,163,133,161,blue,'italic 900')
  },167)
  draw(mark.service,()=>{
    rect('#79b8af',0,0,240,240)
    rect(blue,0,0,240,52)
    text('SERVICE RECORD',8,37,34,223,bone)
    for(let i=0;i<4;i++) rect(blue,9,95+i*44,221,2)
    for(let i=0;i<2;i++) rect(blue,85+62*i,52,2,188)
    text('DATE',10,82,19,70)
    text('PSI',96,82,19,48)
    text('TECH',158,82,19,61)
    c.rotate(-.1)
    text('9/28    52   A.M.',3,142,25,229,blue,'italic')
    text('1/03    57   L.C.',-3,190,25,226,blue,'italic')
    text('3/14    55   L.C.',-6,229,25,226,blue,'italic')
  },126)
  draw(mark.volts,()=>{
    rect('#ffbc64',0,0,240,240)
    rect(coal,5,80,230,155)
    text('WARNING',12,69,72,216,coal)
    text('208 V',19,190,110,198,bone)
  },154)
  draw(mark.seven,()=>{
    text('07',4,217,259,231,'#e4b894')
    c.clearRect(59,0,6,240)
  },490)
  draw(mark.flow,()=>{
    c.translate(0,240)
    c.rotate(-Math.PI/2)
    ink('#dec9a3',15,73,138,73,139,8,233,123,138,231,138,157,15,157)
    c.clearRect(124,0,8,240)
  },351)
  draw(mark.triangle,()=>{
    ink(coal,120,0,240,224,0,224)
    ink('#e9a04f',120,16,225,215,15,215)
    ink(coal,113,60,152,60,121,114,157,114,90,193,114,132,84,136)
  },90)
  draw(mark.dot,()=>{
    spot(120,120,114,blue)
    spot(120,120,106,'#efb65a')
    text('QC',33,144,109,174,blue,'italic 900')
    text('PASS',74,183,32,90)
  },81)
  draw(mark.stripe,()=>{
    rect('#c15a42',0,0,240,240)
    rect('#eda377',0,28,240,21)
  },617)

  // Water finds the seams. Stagger broad rust stains, hairline drips and the
  // bright broken edge where the enamel is freshly exposed.
  const colors=['#47303b','#694045','#9d5344','#cb764c','#d3a488']
  for(const tile of [mark.drip,mark.nick,mark.patina,mark.scrape,mark.chip]){
    draw(tile,()=>{
      const vertical=tile===mark.drip, seam=tile===mark.nick
      const count=seam ? 19 : tile===mark.chip ? 7 : 12
      for(let i=0;i<count;i++) {
        const x=7+random()*223, y=seam ? 224-random()*25 : vertical ? 12+random()*18 : 40+random()*155
        const w=random()**2*36+6, h=(vertical ? 21 : 6)*random()+5
        const tone=Math.floor(random()*3)
        if(vertical || (i%3===0 && !seam))
          ink(colors[tone+1],x,y,x+w*.53,y,x+2,y+h+180*random(),x-1,y+h)
        if(seam) ink(colors[tone+1],x,y,x+w,y+5,x+w*.6,242,x-1,242)
        ink(colors[tone],x-4,y+3,x+w*.34,y-5,x+w,y,x+w*.6,y+h*.6,x-4,y+h)
        for(let j=0;j<21;j++) {
          const px=x+(random()-.38)*w*1.5, py=y+(random()-.48)*h*2.5
          rect(colors[tone+(j%3)],px,py,random()*w*.51+1,random()*6+1)
        }
        if(i%2) rect(colors[4],x+3,y+h,w*.49,2)
      }
    },tile===mark.scrape ? 1310 : 310)
  }
  draw(mark.wire,()=>{
    for(let j=-15;j<=15;j++){
      const x=j*17
      ink('#51495c',x,0,x+1.6,0,x+241,240,x+240,240)
      ink('#544559',x+240,0,x+241.6,0,x+1.6,240,x,240)
    }
  })
  draw(mark.window,()=>{
    for(let j=0;j<16;j++){
      const x=122+random()*36, y=random()*67
      ink(j%3===0?'#978794':'#ac98a4',x,y,x+11,y,x-86,239)
    }
    ink('#ac98a4',200,0,207,0,104,220)
  },476)
  draw(mark.plume,()=>{
    for(let j=0;j<55;j++){
      const x=random()*231,y=random()*31+93
      ink(j%4===1?'#a3abba':'#738992',x,y,x+random()*53,y,x-4,y+random()*12)
    }
  },207)
  const map = new CanvasTexture(canvas)
  map.anisotropy = 4
  return map
}

export class Decals extends Batch {
  face(name,a,b,c,d,from=0,to=1) {
    const tile=mark[name]
    const u=(tile%4*256+8)/1024, v=1-(Math.floor(tile/4)*256+248)/1024
    const du=240/1024, p=u+from*du, q=u+to*du
    this.quad(a,b,c,d,{kind:'paint'},[[p,v],[q,v],[q,v+du],[p,v+du]])
  }

  flat(tile,x,y,z,w,h,angle=0) {
    const dx=Math.cos(angle),dy=Math.sin(angle)
    const point=(a,b)=>[x+dx*a*w-dy*b*h,y+dy*a*w+dx*b*h,z]
    this.face(tile,point(-.5,-.5),point(.5,-.5),point(.5,.5),point(-.5,.5))
  }

  wrap(tile,r,a,y,width,h) {
    const count=Math.ceil(width/(r*.16))
    const point=(i,s)=>radial(r+.004,a+(i/count-.5)*width/r,y+s*h/2)
    for(let i=0;i<count;i++)
      this.face(tile,point(i,-1),point(i+1,-1),point(i+1,1),point(i,1),i/count,(i+1)/count)
  }

  finish(ctx) {
    if(typeof document !== 'undefined') this.build(ctx,{map:sheet(),name:'Transfers • signs of wear',shadow:false})
  }
}
