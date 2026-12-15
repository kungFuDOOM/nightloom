import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'
import { nightShift, sideB, topFloor, crossTown } from './boards.js'
import { sunspill, mica, dusk, whale, gusset, tailor, flour } from './walls.js'
import { wick, laundry, blueHour, cordage } from './paintings.js'
import { blades, bladeFace } from './blades.js'
import { rect } from './letter.js'

const SIZE = 2048

function canvas(width, height) {
  const el = document.createElement('canvas')
  el.width = width
  el.height = height
  return el.getContext('2d', {willReadFrequently:true})
}

// One repeating field of fine flecks, flaking paint and broader lacunae.
// The larger rain stains and brush drag marks are unique to each wall.
function wear(random) {
  const c = canvas(512,512)
  const img = c.createImageData(512,512), p = img.data
  const n = new Uint8Array(512*512)
  for (let i=0; i<n.length; ++i) n[i] = random()*256
  for (let y = 0; y < 512; ++y) for (let x = 0; x < 512; ++x) {
    const i = x + 512*y
    const grain = n[i] * .48 + n[(y>>1)*512+(x>>2)] * .35 + n[(y>>3)*512+(x>>3)] * .32
    const wash = n[(y>>4)*512+(x>>5)] * .15
    const grey = grain + wash - 152
    p[4*i+3] = 87 + grey * (grey>47 ? 2.3 : .91)
  }
  c.putImageData(img,0,0)
  return c.canvas
}

function age(c, paper, erosion, random, base, wear=1) {
  const w = paper ? 1000 : 640, h = paper ? 340 : 540
  c.save()
  c.globalCompositeOperation = paper ? 'source-atop' : 'destination-out'
  const amount = paper ? .28 : .88*wear
  if (paper) {
    // Sheets of pasted paper and sun bleaching along the top rail.
    const fade = c.createLinearGradient(0,0,0,h)
    fade.addColorStop(0,'#ffe5c444')
    fade.addColorStop(.43,'#fff5d617')
    fade.addColorStop(.8,'#c8937b23')
    fade.addColorStop(1,'#5f414c47')
    rect(c,fade,0,0,w,h)
    for(let x=0;x<w;x+=125){
      rect(c,'#43284331',x-.8,0,2,h)
      rect(c,'#fff3bd55',x+1,0,1,h)
      rect(c,random()<.5?'#ffddb00e':'#562e4511',x,0,125,h)
    }
  } else {
    c.globalAlpha = base
    rect(c,'#000',0,0,w,h)
    for (let i = 0; i < 52; ++i) {
      const x = random()*w, y = random()*h
      const mark = c.createRadialGradient(x,y,0,x,y,40+random()*96)
      mark.addColorStop(0,'#000')
      mark.addColorStop(1,'#0000')
      c.globalAlpha = random()**2 * .75*wear
      rect(c,mark,x-140,y-140,280,280)
    }
  }
  for(let i = 0; i < 310; ++i) {
    c.globalAlpha = amount * random()**2
    const x = random()*w, y = random()*h
    const color = paper && random()<.6 ? '#fff8dd' : '#563542'
    if (i%3) rect(c,color,x,y,random()**4*26+.4,random()**4*200)
    else rect(c,color,x,y,random()**2*81,random()**3*5+.7)
  }
  c.globalCompositeOperation = 'destination-out'
  c.globalAlpha = paper ? .2 : wear
  c.fillStyle = erosion
  c.translate(-100*random(),-100*random())
  c.fillRect(0,0,w+100,h+100)
  c.restore()
}

export function signAtlas(low) {
  // Keep the artwork and all UVs in one coordinate system. On smaller
  // devices paint straight into the smaller backing store.
  const scale = low ? .5 : 1
  const c = canvas(SIZE*scale,SIZE*scale), random = rng(36511)
  c.scale(scale,scale)
  const erosion = c.createPattern(wear(random),'repeat')
  function tile(x,y,w,h,sw,sh,draw,turn=false) {
    const u = (x+7)/SIZE, v = 1-(y+7)/SIZE, r = (x+w-7)/SIZE, t = 1-(y+h-7)/SIZE
    c.save()
    if (turn) {
      // Fit the three long murals into the shallow strip below the blades.
      c.translate(x+w-4,y+4)
      c.rotate(Math.PI*.5)
      c.scale((h-8)/sw,(w-8)/sh)
    } else {
      c.translate(x+4,y+4)
      c.scale((w-8)/sw,(h-8)/sh)
    }
    c.beginPath()
    c.rect(0,0,sw,sh)
    c.clip()
    draw(c)
    c.restore()
    return turn ? [[u,v],[u,t],[r,t],[r,v]] : [[u,t],[r,t],[r,v],[u,v]]
  }
  const board = [nightShift,sideB,topFloor,crossTown].map((draw,i) =>
    tile((i%2)*1024,(i>>1)*352,1024,352,1000,340,c=>{
      draw(c)
      age(c,true,erosion,random)
    }))
  const wall = [
    [0,704,680,512,820,840,sunspill,.085],
    [680,704,488,512,640,540,mica,.29],
    [1168,704,400,512,506,540,dusk,.15],
    [1568,704,480,512,576,570,whale,.095],
    [0,1216,504,512,676,576,gusset,.25],
    [504,1216,472,512,472,1040,tailor,.19],
    [976,1216,368,512,384,540,flour,.33],
    [0,1728,448,320,550,705,wick,.1,true,.86],
    [448,1728,544,320,500,900,laundry,.085,true,.69],
    [992,1728,624,320,440,1070,blueHour,.03,true,.46],
    [1616,1728,432,320,980,162,cordage,.1,false,.84]
  ].map(([x,y,w,h,sw,sh,draw,fade,turn,wear]) =>
    tile(x,y,w,h,sw,sh,c=>{
      draw(c)
      c.scale(sw/640,sh/540)
      age(c,false,erosion,random,fade,wear)
    },turn))
  const blade = blades.map((_,i) =>
    tile(1344+i*88,1216,88,512,100,540,c=>bladeFace(c,i)))
  const map = new CanvasTexture(c.canvas)
  map.anisotropy = 4
  return {map,board,blade,wall}
}
