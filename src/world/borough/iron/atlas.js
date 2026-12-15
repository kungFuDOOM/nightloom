import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'
import { herbarium } from '../attic/herbarium.js'

// Details too fine to model in the round. Keep the iron and stone nearly
// monochrome here, so paint and masonry can follow the building underneath.
const cells = {
  pickets: [0,0,256,64],    scrolls: [0,64,256,64],
  grate: [0,128,256,64],    glass: [0,192,256,64],
  roses: [0,256,256,80],    herbs: [0,336,256,80],
  line: [0,416,256,96],     linen: [256,288,256,96],
  vent: [256,0,128,96],     fan: [384,0,128,96],
  garland: [256,96,256,64], fanlight: [256,160,256,64],
  louvre: [256,224,256,64], quilt: [256,384,128,128],
  medallion: [384,384,128,128],
}

export function tile(name, l=0, r=1, b=0, t=1) {
  const [x,y,w,h] = cells[name]
  const u = a => (x+4.5+(w-9)*a)/768
  const v = a => 1-(y+4.5+(h-9)*(1-a))/512
  return [[u(l),v(b)], [u(r),v(b)], [u(r),v(t)], [u(l),v(t)]]
}

export function makeIron() {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 512
  const c = canvas.getContext('2d',{willReadFrequently:true})
  const random = rng(32179)
  const white = '#fff3dc', ink = '#453d50'
  const paint = (name, draw) => {
    const [x,y,w,h] = cells[name]
    c.save()
    c.translate(x+4,y+4)
    c.beginPath()
    c.rect(-1,-1,w-6,h-6)
    c.clip()
    draw(w-8,h-8)
    c.restore()
  }
  const rect = (x,y,w,h,col) => {
    c.fillStyle = col
    c.fillRect(x,y,w,h)
  }
  const oval = (x,y,rx,ry,col,angle=0) => {
    c.fillStyle = col
    c.beginPath()
    c.ellipse(x,y,rx,ry,angle,0,Math.PI*2)
    c.fill()
  }
  const stroke = (path,col,width=1) => {
    c.strokeStyle = col
    c.lineWidth = width
    c.stroke(new Path2D(path))
  }
  const fill = (path,col) => {
    c.fillStyle = col
    c.fill(new Path2D(path))
  }
  const line = (x,y,u,v,col,width=1) => {
    c.strokeStyle = col
    c.lineWidth = width
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(u,v)
    c.stroke()
  }
  const ramp = (h, ...colors) => {
    const g = c.createLinearGradient(0,0,0,h)
    colors.forEach((color,i) => g.addColorStop(i/(colors.length-1), color))
    return g
  }
  const bolt = (x,y) => {
    oval(x,y+1,1.8,1.8,ink)
    oval(x,y-.2,1.6,1.4,white)
  }
  const speckle = (w,h,n) => {
    c.save()
    c.globalCompositeOperation = 'source-atop'
    for (let i=0;i<n;i++) {
      const x = random()*w, y = random()*h
      line(x,y,x+1+random()*6,y-random()*2,
        random()<.55 ? '#7838354f' : '#fffbe555', .4+1.7*random())
    }
    c.restore()
  }
  // Different foundries. Riveted angle iron on the mills, beaten scrolls
  // and collars on the apartments. A quarter of a run makes a side return.
  paint('pickets', (w,h) => {
    for (let i=0;i<=24;i++) {
      const x = w*i/24
      const r = i%6 ? 1.25 : 2.5
      rect(x-r,0,2*r,h,'#af9d99')
      rect(x-r,0,.9,h,'#fff7f4')
      rect(x+r-.85,0,.85,h,'#756475')
    }
    for (const y of [1,12,49,54]) {
      rect(-1,y-1,w+2,3,'#b8a8af')
      rect(-1,y-1,w+2,1,white)
    }
    for (let i=0;i<=4;i++) {
      const x = w*i/4
      fill('M'+(x-9)+' 56l9 -9 9 9z','#c99786')
      bolt(x,51)
      bolt(x,11.8)
    }
    speckle(w,h,215)
  })
  paint('scrolls', (w,h) => {
    for (let i=0;i<8;i++) {
      c.save()
      c.translate(15.5+i*31,0)
      for (const side of [1,-1]) {
        c.save()
        c.scale(side,1)
        const path = 'M0 53 Q0 40 9 31 C18 22 14 8 6 9 C0 10 3 20 9 16'
        stroke(path,'#d8c3aa',2.75)
        stroke(path,'#ffefd5',.9)
        stroke('M8 35 C13 28 20 44 11 45 Q6 45 8 40','#deceb2',2.35)
        rect(14.1,0,2.7,55,'#c0b2af')
        c.restore()
      }
      rect(-1.7,0,3.4,55,'#e0d0c5')
      for (const y of [5,41,47]) rect(-3.5,y,7,2.9,'#f6c77f')
      fill('M0 18l4 9-4 8-4-8z','#f4dfba')
      c.restore()
    }
    for (const y of [0,51]) {
      rect(-1,y,w+2,5,'#c8ac9b')
      rect(-1,y,w+2,1.5,white)
    }
    speckle(w,h,170)
  })
  paint('grate', (w,h) => {
    for (let x=-2;x<=w+1;x+=6) {
      rect(x,-1,3.5,h+2,'#9f99a7')
      rect(x,-1,1.1,h+2,'#dfceca')
    }
    for (let y=0;y<=h;y+=14) {
      rect(-1,y-1,w+2,2.5,'#a09194')
      rect(-1,y-1,w+2,.9,'#d9bfb7')
    }
    speckle(w,h,230)
  })
  paint('glass', (w,h) => {
    rect(-1,5,w+2,h-4,ramp(h,'#e3e8ff','#b2c9e7','#9eb8b7','#687a84'))
    fill('M-1 10L113 3L82 56H38L76 19L-1 42Z M122 55L182 4H205L139 56Z','#f6ffff60')
    fill('M125 26L190 6L223 6L199 22L174 24L124 47Z','#fffde42f')
    for (const y of [0,6,48,52]) rect(-1,y,w+2,2,'#f8fae9')
    for (let x=0;x<=w;x+=62) {
      rect(x-2,0,4,h,'#7c8088')
      rect(x-2,0,1.6,h,'#f6e4c5')
      bolt(x,10)
      bolt(x,50)
    }
    speckle(w,h,44)
  })

  // Window boxes. Keep a few stalks above the main volume and let the
  // leaves drape well below the planting line, over the lip of the box.
  function plants(w,h,fall) {
    const leaves = fall ?
      ['#363d40','#45533d','#67763e','#af883b','#eab055'] :
      ['#223138','#315245','#407459','#74a35f','#b8bb63']
    const flower = fall ? ['#8c4624','#f08a36','#f9cf54'] : ['#ad3844','#ed5853','#f98f75']
    // Each half of the long box also works as its own plant. Round off the
    // ends against the glass and give the trailing vines a few long tips.
    for (const left of [0,w/2]) {
      const right=left+w/2
      const inside=(x,pad)=>Math.min(right-pad,Math.max(left+pad,x))
      for (let i=0;i<18;i++) {
        const x = left+11+(w/2-22)*random()
        const end = i%6 ? 46+random()*17 : h-4
        const dx = inside(x+(random()-.5)*19,9)-x
        line(x,38,x+dx,end,leaves[1],1.6)
        for (let j=0;j<7;j++) {
          const t = (j+random())/7
          oval(x+dx*t+(j%2 ? 3 : -3),38+(end-38)*t,4.5-t*1.6,2.7-t,
            leaves[(random()*3)|0],j%2 ? -.8 : .8)
        }
      }
      for (let i=0;i<10;i++) {
        const x = left+16+(w/2-32)*i/9
        const height = 15+random()*(i===0||i===9 ? 9 : 22)
        const tilt = inside(x+(random()-.5)*24,14)-x
        line(x,44,x+tilt,44-height,leaves[2],1.4)
        for (let j=0;j<20;j++) {
          const t = random(), side = random()<.5 ? 1 : -1
          const u = x+tilt*t+side*random()*13, v = 44-t*height
          if (u<left+8 || u>right-8) continue
          const color = leaves[Math.min(4,Math.floor(3.6*random()+t))]
          const a = side*(1+random()*.9)
          oval(u,v,3+random()*1.5,3+random()*5,color,a)
          if (j%4===0) line(u,v,u+2*Math.sin(a),v-5*Math.cos(a),leaves[4],.85)
        }
        if (random()<.65) {
          const u = x+tilt, v = 44-height
          for (let j=0;j<7;j++) oval(u+random()*12-6,v+random()*7-3,3,2.8,flower[j%3])
          oval(u,v,2.8,2.8,white)
        }
      }
    }
  }
  paint('roses',(w,h) => plants(w,h,false))
  paint('herbs',(w,h) => plants(w,h,true))

  // The cloth follows a curved line in the geometry. Folds and hems are
  // inked at window scale here. The other laundry is towels and a duvet.
  function laundry(w,h,heavy) {
    rect(-1,2,w+2,2,'#74554e')
    rect(-1,1,w+2,1,'#fadab6')
    if (heavy) {
      fill('M7 2H104L109 71L88 82L70 76L8 79Z', ramp(83,'#e5bb99','#f6e2c8','#b48e95'))
      fill('M14 5L24 32L19 72L37 74L23 55L26 29Z M68 3L73 39L62 64L69 72L81 40Z','#61495d42')
      stroke('M9 62L65 60L90 65L107 57M9 68L65 66L90 71L107 64','#7b4954',3)
      fill('M119 2H170L162 55L148 58L112 51Z','#80bcaf')
      for (let i=0;i<6;i++) line(118-i,10+i*7,169-i,12+i*7,'#27566a',3.2)
      fill('M185 3H230L244 74L224 76L182 70Z',ramp(80,'#bb4655','#d87e5f','#e3ab70'))
      fill('M212 3L215 53L220 26L229 73L236 73Z','#924e546d')
      stroke('M182 63L226 68L241 68',white,3)
    } else {
      fill('M3 3H46L51 78L34 81L25 28L22 78L6 78Z','#485777')
      fill('M6 11L13 7L16 74H11Z M27 14L40 24L42 77H35Z','#263654')
      stroke('M4 11L45 12M9 74H21M35 76L50 74','#a2a2aa',1.6)
      fill('M67 3H112L125 26L113 33L110 23L114 61L74 63L70 23L61 34L51 25Z',
        ramp(60,'#d1a991','#fbdfba','#d8c8c2'))
      fill('M81 3Q86 20 99 3Z M73 20L79 52L76 61Z M109 23L107 51L101 59Z','#827282')
      stroke('M75 27Q83 19 91 25Q101 32 109 26M75 32Q83 24 91 30Q101 37 109 31','#da6155',2.6)
      for (const x of [134,153]) {
        rect(x,2,9,28,'#e89c46')
        rect(x,26,15,8,'#e89c46')
        rect(x,6,9,4,'#a53243')
      }
      fill('M192 3H225L248 27L241 37L227 24L240 63L218 72L185 65L192 25L180 43L171 39Z',
        ramp(74,'#9c3946','#d05043','#a92745'))
      fill('M202 4Q209 18 218 5Z M194 30L193 56L187 65L198 65Z M225 19L221 57L232 63Z','#873040')
      stroke('M203 14L207 62M174 36L182 40M239 30L246 23','#ffbc94',2.4)
    }
    const pins = heavy ? [8,101,121,168,186,229] : [6,43,71,108,138,156,195,223]
    for (const x of pins) line(x,0,x+1,8,'#eac489',2.6)
  }
  paint('line',(w,h) => laundry(w,h,false))
  paint('linen',(w,h) => laundry(w,h,true))

  function cooler(w,h,fan) {
    rect(-1,-1,w+2,h+2,ramp(h,'#fffcdd','#d0cacb','#a49497'))
    if (fan) {
      oval(48,44,41,40,'#8a828a')
      oval(48,44,37,36,'#333440')
      c.save()
      c.translate(48,44)
      for (let i=0;i<5;i++) {
        c.rotate(2*Math.PI/5)
        fill('M-3 -5C-29 -13 -19 -32 1 -35Q13 -29 2 -6Z','#78778a')
      }
      for (let i=0;i<16;i++) {
        c.rotate(Math.PI/8)
        line(0,0,38,0,'#cfc8be',1.2)
      }
      for (let r=7;r<39;r+=5) {
        c.beginPath()
        c.arc(0,0,r,0,Math.PI*2)
        c.strokeStyle = '#cdc6bd'
        c.stroke()
      }
      oval(0,0,8,8,'#dcd8bb')
      c.restore()
    } else {
      rect(5,5,85,78,'#776977')
      rect(10,9,76,69,'#34324a')
      for (let j=0;j<12;j++) {
        rect(8,8+j*6,79,2.8,'#999097')
        rect(8,8+j*6,79,1,'#e9dad0')
      }
      for (let x=18;x<84;x+=19) rect(x,8,2,71,'#a59ca5')
    }
    rect(93,5,1,h-9,'#95848a')
    rect(98,10,16,7,'#b85a4c')
    rect(101,12,11,2,white)
    rect(98,67,16,10,'#706973')
    for (let y=68;y<=75;y+=2) rect(100,y,12,1,'#bdb6b9')
    for (const x of [4,w-4]) for (const y of [4,h-4]) bolt(x,y)
    speckle(w,h,95)
  }
  paint('fan',(w,h)=>cooler(w,h,true))
  paint('vent',(w,h)=>cooler(w,h,false))

  paint('garland', (w,h) => {
    rect(-1,-1,w+2,h+2,ramp(h,'#544356','#ac9490','#e0caae'))
    for (let i=0;i<4;i++) {
      c.save()
      c.translate(31+62*i,22)
      stroke('M-31 -9 Q0 45 31 -9','#684758',8)
      stroke('M-31 -12 Q0 42 31 -12',white,5)
      for (let x=-20;x<22;x+=7) {
        const y = 15-x*x*.026
        oval(x,y+3,5,2.9,'#cea67f',x*.09)
        oval(x,y,4.5,1.3,white,x*.09)
      }
      for (let j=0;j<8;j++) {
        c.rotate(Math.PI/4)
        oval(0,-7,3,5,'#604958')
        oval(-1,-8,2,4,white)
      }
      oval(0,0,3,3,'#dfbc85')
      c.restore()
    }
    for (const y of [2,h-5]) rect(-1,y,w+2,2.5,white)
    speckle(w,h,90)
  })
  paint('fanlight', (w,h) => {
    rect(-1,-1,w+2,h+2,ramp(h,'#64505b','#485058','#6e514c'))
    for (let i=0;i<4;i++) {
      c.save()
      c.translate(i*62+31,51)
      for (let j=-5;j<=5;j++) {
        c.save()
        c.rotate(.198*j)
        const r = 47-Math.abs(j)*3
        fill('M0 0L-4 -'+(r-4)+'L0 -'+r+'L4 -'+(r-4)+'Z',j%2 ? '#ba8a5e' : '#efc88e')
        line(0,0,0,-r,white,1.2)
        c.restore()
      }
      oval(0,0,12,12,'#484152')
      oval(0,0,9,9,'#e5ab75')
      c.restore()
    }
    rect(-1,h-4,w+2,4,white)
    speckle(w,h,90)
  })
  paint('louvre',(w,h) => {
    rect(-1,-1,w+2,h+2,'#423951')
    for (let y=0;y<h;y+=8) {
      rect(-1,y,w+2,4,'#aba3a2')
      rect(-1,y,w+2,1.5,white)
    }
    for (let x=0;x<=w;x+=62) {
      rect(x-1.6,-1,3.2,h+2,'#c6c6d4')
      bolt(x,4)
      bolt(x,52)
    }
    speckle(w,h,122)
  })
  paint('quilt',(w,h) => {
    rect(-1,-1,w+2,h+2,'#be4850')
    for (let x=0;x<w;x+=30) for (let y=0;y<h;y+=30) {
      c.save()
      c.translate(x+15,y+15)
      fill('M0 -15L15 0L0 15L-15 0Z',white)
      fill('M-15 -15L0 -9L15 -15L9 0L15 15L0 9L-15 15L-9 0Z',
        (x+y)%60 ? '#374c70' : '#439d96')
      fill('M0 -9L9 0L0 9L-9 0Z','#da9c59')
      c.restore()
    }
    for (const x of [4,115]) rect(x,0,1,h,white)
    fill('M12 -1L31 90L24 120L15 120L24 86Z M80 0L62 71L75 125H85L74 68Z','#58133754')
    speckle(w,h,86)
  })
  paint('medallion',(w,h) => {
    rect(-1,-1,w+2,h+2,ramp(h,'#867372','#d4c6ae','#e2caaa'))
    rect(5,5,110,110,'#705263')
    rect(8,10,104,102,'#b69681')
    c.translate(60,60)
    for (let i=0;i<4;i++) {
      c.rotate(Math.PI*.5)
      fill('M0 -49L31 -15L35 0L0 -24L-35 0L-31 -15Z','#724953')
      fill('M0 -49L26 -15L0 -29L-26 -15Z',white)
      stroke('M-32 -28L-45 -44L-25 -44',white,4)
      oval(0,-13,9,13,'#86606a')
      oval(-2,-16,7,10,'#fbe2be')
    }
    oval(0,0,10,10,'#834f4a')
    oval(-1,-2,8,8,'#fac379')
  })

  herbarium(c,512,0)
  const texture = new CanvasTexture(canvas)
  texture.name = 'Castings and window gardens'
  texture.anisotropy = 4
  return texture
}
