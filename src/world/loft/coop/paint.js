import { CanvasTexture, RepeatWrapping } from 'three'
import { rng } from '../../batch.js'

function canvas(size) {
  const page = document.createElement('canvas')
  page.width = page.height = size
  return page.getContext('2d',{willReadFrequently:true})
}

function texture(c) {
  const map = new CanvasTexture(c.canvas)
  map.anisotropy = 4
  return map
}

function swipe(c, x, y, w, h, color) {
  c.fillStyle = color
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(x+.13*w, y-h*.18)
  c.lineTo(x+w, y+h*.5)
  c.lineTo(x+w*.47, y+h*.64)
  c.lineTo(x+w*.24, y+h)
  c.closePath()
  c.fill()
}

// Two-color racing club transfer on the keeper's door. Its wing and tail
// share the speed lines, like an old rubber stamp on the back of a race card.
function transfer(c) {
  c.save()
  c.translate(256,768)
  const milk = '#ffdfae', rust = '#c44132', blue = '#243444'
  const disk = (x,y,r,color) => {
    c.fillStyle = color
    c.beginPath()
    c.arc(x,y,r,0,2*Math.PI)
    c.fill()
  }
  function shape(color, d) {
    c.fillStyle = color
    c.fill(new Path2D(d))
  }
  disk(0,0,240,milk)
  disk(0,0,228,blue)
  disk(0,0,161,milk)
  disk(0,0,155,rust)
  for (const x of [-1,1]) {
    c.save()
    c.scale(x,1)
    shape(milk,'M184 -13l9 18 21 4-15 14 3 20-18-10-19 10 4-20-15-14 21-4Z')
    c.restore()
  }
  c.fillStyle = milk
  c.font = '900 48px sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  function arc(word, step, side) {
    for (let i = 0; i < word.length; i++) {
      c.save()
      c.rotate(side*(i-(word.length-1)*.5)*step)
      c.translate(0, -side*193)
      c.fillText(word[i],0,0)
      c.restore()
    }
  }
  arc('KINGS CO.', .226, 1)
  arc('FLYERS', .243, -1)
  c.save()
  c.rotate(-.14)
  for (let i = 0; i < 5; i++) swipe(c,-178+i*6,41+i*10,189-i*12,3,milk)
  shape(blue, 'M136 2Q114 -5 108 -17Q93 -35 67 -15L46 3Q12 -50 -106 -102L-93 -75 -120 -78Q-92 -14 -44 25L-140 21 -116 68 -44 58Q-11 104 39 72Q70 61 87 34Q106 7 136 2Z')
  shape(milk, 'M136 -8L114 -15Q98 -39 75 -24Q64 -17 51 -5Q-7 -83 -113 -110L-77 -81 -126 -94Q-96 -36 -39 15L-139 6 -132 23 -82 33 -124 35 -118 55 -42 46Q10 86 63 41Q87 23 93 10Q109 -4 136 -8Z')
  shape(blue, 'M50 -4Q-6 -56 -79 -66L-11 -32 -86 -50 -8 -8 -56 -15Q-2 28 36 23Q24 15 26 6Z')
  shape(blue, 'M85 7Q66 0 61 -14Q70 7 46 22Q69 17 85 7 M-21 44Q20 61 60 29Q32 40 -21 44')
  disk(92,-16,6,blue)
  disk(94,-18,1.7,milk)
  c.restore()
  c.font = 'bold 24px sans-serif'
  c.fillText('1 9 5 8',0,114)
  c.restore()
}

// Small chalk times for three individual ring numbers, including one still out.
function slate(c) {
  c.save()
  c.translate(530,534)
  c.fillStyle = '#314347'
  c.fillRect(0,0,468,372)
  c.strokeStyle = '#fce3be'
  c.lineWidth = 3
  c.globalAlpha = .6
  c.stroke(new Path2D('M28 86L436 80M34 164L440 164M27 246L436 243M33 329L424 328M172 31L168 348'))
  c.globalAlpha = .92
  c.font = 'bold 37px sans-serif'
  c.fillStyle = '#f5c492'
  c.fillText('BAND',34,65)
  c.fillText('IN',266,60)
  c.font = 'italic bold 54px serif'
  for (const [i,number,time] of [[0,'642','6:41:17'],[1,'087','6:44:38'],[2,'261','—']]) {
    c.save()
    c.translate(33,150+i*83)
    c.rotate(i===0?-.025:.02)
    c.fillStyle = '#f1dfcb'
    c.fillText(number,0,0)
    c.fillText(time,165,0)
    c.restore()
  }
  c.strokeStyle = '#db9274'
  c.stroke(new Path2D('M148 125C94 90 12 94 16 134C23 170 136 175 152 137L138 113'))
  c.restore()
}

export function makePaint() {
  const c = canvas(1024), r = rng(3541)
  c.fillStyle = '#f6f0e9'
  c.fillRect(0,0,1024,507)
  for (let i = 0; i < 8; i++) {
    const y = i*63
    for (let j = 0; j < 62; j++) {
      swipe(c,r()*1250-220,y+r()*54,30+r()*250,1+r()**4*7,
            j%3 ? '#4d3a3934' : '#ffffffab')
    }
    for (let j = 0; j < 13; j++) {
      const x = r()*1024, v = y+(j%2 ? 6 : 56)+(r()-.5)*8
      swipe(c,x,v,78+r()*110,3,'#593537b7')
      swipe(c,x-5,v+2,120,1,'#fff5d2')
    }
    for (let j = 0; j < 70; j++) {
      swipe(c,r()*1024,y+r()*63,2+r()*25,2+r()*3,j%3 ? '#4b25342a' : '#fff9de')
    }
    if (i%3 === 1) {
      c.save()
      c.translate(80+r()*860, y+19+r()*27)
      c.lineWidth = 1.5
      c.strokeStyle = '#53263565'
      c.stroke(new Path2D('M-145 1Q-34 -2 -6 -8Q4 -10 25 -4L98 2M-17 2Q4 -11 15 3Q1 10 -17 2'))
      swipe(c,-8,-2,16,5,'#3b1828ab')
      c.restore()
    }
    const stain = c.createLinearGradient(0,y,0,y+63)
    stain.addColorStop(0,'#402830af')
    stain.addColorStop(.16,'#5c3b441c')
    stain.addColorStop(.77,'#5a304105')
    stain.addColorStop(1,'#48233783')
    c.fillStyle = stain
    c.fillRect(0,y,1024,63)
  }
  transfer(c)
  slate(c)
  c.globalCompositeOperation = 'destination-out'
  for (let i = -2; i<=2; i++) {
    const x = 256+91*i+45
    c.fillRect(x,514,4,502)
    for (let j = 0; j < 26; j++) swipe(c,x+r()*8,536+r()*446,12*r(),5+r()*23,'#000')
  }
  for (let i = 0; i < 1500; i++) {
    swipe(c,r()*1008,513+r()*494,r()**5*23+3,1+r()**3*9,'#000')
  }
  return texture(c)
}

export function makeWire() {
  const c = canvas(256)
  for (let i = 0; i < 8; i++) {
    const v = 16 + i*32
    c.fillStyle = '#eee2cc'
    c.fillRect(0,v-1.21,256,2.42)
    c.fillStyle = '#bea39a'
    c.fillRect(v-1.22,0,2.44,256)
    c.fillStyle = '#fff6df'
    c.fillRect(v-1.22,0,.76,256)
  }
  const map = texture(c)
  map.wrapS = map.wrapT = RepeatWrapping
  return map
}
