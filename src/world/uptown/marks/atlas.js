import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'
import { wash, rect } from './ink.js'
import { ferry, goldfin, skates, garden } from './paper.js'
import { tug, scale, piano, spool, tile, silks } from './masonry.js'
import { lark, echo } from './posters.js'
import { enamel, faces } from './neon.js'

const width=1536, height=1024

// Overlaps of adjacent printed sheets. The floodlights are set low and
// outside the frame, so the center of each beam lands on the lower rail.
function finish(c,random,w,h,sheets,lights) {
  const fade=wash(c,0,0,0,h,'#fffde82a','#74556517','#7032580b','#4827391f')
  rect(c,fade,0,0,w,h)
  for(let i=0;i<sheets;i++) {
    const x=w*i/sheets
    rect(c,i%3?'#44132b0c':'#ffdea40e',x,0,w/sheets,h)
    rect(c,'#351a3e30',x-1,0,2,h)
    rect(c,'#fff4c738',x+1,0,1.5,h)
    for(let j=0;j<12;j++) {
      rect(c,j%2?'#48315026':'#fff4c71e',x-1,random()*h,1.8,random()**3*h*.38)
    }
    // Rust from the clips above the overlaps, under the top rail.
    rect(c,wash(c,0,0,0,58,'#61253566','#61253500'),x-2,0,5.5,58)
    rect(c,'#51223280',x+4,2,3,9)
    rect(c,'#fff7ca99',x+4,3,4,2)
  }
  const r=w/lights*.66
  c.save()
  c.scale(1,1.48)
  for(let i=0;i<lights;i++) {
    const x=w*(i+.5)/lights, y=h/1.48
    const pool=c.createRadialGradient(x,y,8,x,y,r)
    pool.addColorStop(0,'#ffebae68')
    pool.addColorStop(.39,'#fff3cb2c')
    pool.addColorStop(1,'#ffda7800')
    rect(c,pool,x-r,y-r,r*2,r)
  }
  c.restore()
}

function scour(c,random,wear) {
  // Old roller tracks with a few whole areas scoured away by the rain.
  c.globalCompositeOperation='source-atop'
  for(let j=0;j<137;j++) {
    rect(c,j%2?'#fff3cc33':'#30213030',random()*440,random()*480,random()**3*24+.9,random()*69)
  }
  c.globalCompositeOperation='destination-out'
  for(let j=0;j<25;j++) {
    const x=random()*440,y=random()*480,r=12+random()*93
    const hole=c.createRadialGradient(x,y,0,x,y,r)
    hole.addColorStop(0,'#000e')
    hole.addColorStop(1,'#0000')
    const edge=Math.max(Math.abs(x-220)/220,Math.abs(y-240)/240)
    c.globalAlpha=Math.min(1,wear*(.52+edge))
    rect(c,hole,x-r,y-r,2*r,2*r)
  }
  c.globalAlpha=wear
  for(let j=0;j<105;j++) {
    const x=random()*440,y=random()*480
    rect(c,'#0007',x,y,random()**3*47+1,random()*6)
    rect(c,'#0004',x,y,random()*7,random()**3*196)
  }
}

// One small field, sampled at three different scales, breaks the paint
// into flakes without drawing thousands of individual marks on each wall.
function distress(c,s,random) {
  const n=new Uint8Array(65536)
  for(let j=0;j<n.length;j++) n[j]=random()*255
  const image=c.getImageData(0,384*s,1024*s,640*s)
  const p=image.data
  for(let y=0,i=3;y<image.height;y++) for(let x=0;x<image.width;x++,i+=4) {
    if(!p[i]) continue
    const grain=n[(2741*y+x)&65535]+n[(((y>>1)*631)+(x>>2))&65535]+n[(((y>>3)*137)+(x>>3))&65535]
    p[i]=p[i]+(grain-412)*.86
  }
  c.putImageData(image,0,384*s)
}

export function press(low) {
  const s=low ? .5 : .875, random=rng(38291)
  const canvas=document.createElement('canvas')
  canvas.width=width*s
  canvas.height=height*s
  const c=canvas.getContext('2d',{willReadFrequently:true})
  c.scale(s,s)
  function place(x,y,w,h,pad,bleed,sw,sh,draw) {
    c.save()
    c.translate(x+pad,y+pad)
    c.scale((w-2*pad)/sw,(h-2*pad)/sh)
    c.beginPath()
    c.rect(0,0,sw,sh)
    c.clip()
    draw(c)
    c.restore()
    const inset=pad+bleed
    const left=(x+inset)/width,right=(x+w-inset)/width
    const bottom=1-(y+h-inset)/height,top=1-(y+inset)/height
    return [[left,bottom],[right,bottom],[right,top],[left,top]]
  }
  const rooftop=[ferry,goldfin,skates,garden].map((paint,i)=>
    place((i%2)*512,(i>>1)*192,512,192,3,2.5,800,300,c=>{
      paint(c)
      finish(c,random,800,300,8,4)
    }))
  const poster=[lark,echo].map((paint,i)=>
    place(1024+i*256,0,256,512,3,3,400,800,c=>{
      paint(c)
      finish(c,random,400,800,4,3)
    }))
  const blade=faces.map((_,i)=>
    place(1024+i*64,512,64,512,2,.75,100,760,c=>enamel(c,i)))
  const wall=[tug,scale,piano,spool,tile,silks].map((paint,i)=>
    place((i%3)*340,384+Math.floor(i/3)*320,340,320,3,0,440,480,c=>{
      paint(c)
      scour(c,random,[.42,.8,.69,.47,.55,.45][i])
    }))
  distress(c,s,random)
  const map=new CanvasTexture(canvas)
  map.anisotropy=4
  return {map,rooftop,poster,blade,wall}
}
