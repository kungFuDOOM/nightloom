import { CanvasTexture, RepeatWrapping } from 'three'
import { rng } from '../../batch.js'

// A long exposure to steam, acid rain and summer sun. Red stores the
// broad value drawing, green survives where a coat of paint hasn't
// flaked away, blue catches deposits of chalk around the exposed edges.
export function patina() {
  const rand = rng(347915)
  const sheet = document.createElement('canvas')
  const n = sheet.width = sheet.height = 256
  const c = sheet.getContext('2d',{alpha:false,willReadFrequently:true})
  c.fillStyle = '#80177c'
  c.fillRect(0,0,n,n)

  // Lay in a square-ended stroke with a torn heel. The brush lifts along
  // one side and splits into two or three drier marks at the finish.
  function mark(x,y,w,h,lean,dye,alpha) {
    const w1 = .25 + rand()*.42, w2 = .35 + rand()*.40
    const taper = .46 + rand()*.37
    const a = x + lean*w
    c.fillStyle = dye
    c.globalAlpha = alpha
    c.beginPath()
    for (let sy = y+h>n ? -n : 0; sy <= (y<0?n:0); sy += n) {
      for (let sx = x+w*1.42>n ? -n : 0; sx <= (x-w*.39<0?n:0); sx += n) {
        c.moveTo(x+sx,y+sy+h*.043)
        c.lineTo(x+sx+w*w2,y+sy)
        c.lineTo(x+sx+w,y+sy+h*.054)
        c.lineTo(a+sx+w,y+sy+h*taper)
        c.lineTo(a+sx+w*.87,y+sy+h*(taper-.04))
        c.lineTo(a+sx+w*.74,y+sy+h*.94)
        c.lineTo(a+sx+w*w1,y+sy+h*.81)
        c.lineTo(a+sx+w*.17,y+sy+h)
        c.lineTo(a+sx+w*.193,y+sy+h*taper)
        c.lineTo(a+sx,y+sy+h*(.62*taper))
        c.closePath()
      }
    }
    c.fill()
  }

  // Remnants of several painted fields, often covered up in stages.
  for (let i=0; i<13; i++) {
    const x = rand()*n, y = rand()*n
    const w = 13 + rand()*53, h = 24 + rand()*81
    const age = .29 + rand()*.54
    mark(x,y,w,h,.04,'#acdd8d',age*.8)
    for (let j=0; j<7; j++) {
      mark(x+w*rand(), y+h*(rand()-.14), w*(.12+rand()*.31),
        h*(.21+rand()*.73), -.05, j<3?'#8fd3b7':'#58185a', age*rand())
    }
  }
  for (let i=0; i<67; i++) {
    const x = rand()*n, y = rand()*n
    const w = 2.8+rand()*12.6, h = 18+rand()*77
    const soot = i%5 < 3
    const dye = soot?'#2c1747':'#d77cca'
    mark(x,y,w,h,.014,dye,.21+rand()*.22)
    for (let j=0; j<6; j++) {
      mark(x-1+rand()*w,y+rand()*h*.68,.49+rand()*2.45,
        h*(.133+.63*rand()),.119,dye,.11+.31*rand())
    }
  }
  for (let i=0; i<558; i++) {
    const x = rand()*n, y = rand()*n
    mark(x,y,1+14*rand(),1.4+rand()*4,.15,
      i%3?'#c7aef7':'#351f1f',.096+.23*rand())
  }
  const map = new CanvasTexture(sheet)
  map.wrapS = map.wrapT = RepeatWrapping
  return map
}
