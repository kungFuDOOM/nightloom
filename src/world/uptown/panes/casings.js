// Each frame has a dark arris, a plane in bounce light, and a thin
// bevel picking up the last of the sky. Keep the lower lip broken.
const enamels = [
  ['#382945','#6e5970','#b899a0'],
  ['#251c36','#4b435a','#906469'],
  ['#493046','#956248','#f5b970'],
  ['#223049','#477393','#a0cad7'],
  ['#2a2c48','#4a5c7a','#ac99aa'],
  ['#3d3756','#7886a0','#ceb3a9']
]

function reveal({w,h,edge:e,row,rand,box,line,shape,shade,ink}, [low,mid,high]) {
  const metal = shade(1,6,6,h-4,low,mid,low)
  shape(metal, 1,2, e-2,e, e-2,h-e, 1,h-2)
  shape(low, w-1,2, w-e+2,e, w-e+2,h-e, w-1,h-2)
  shape(metal, 2,h-2, e,h-e+2, w-e,h-e+2, w-2,h-2)
  line(high, 1.8, e-3,e, e-3,h-e, w-e,h-e)
  box(low, 2,3,w-4,1.8)
  box(mid, e,e-3,w-2*e,1.6)
  box(mid, w-3,e,1.8,h-e-5)
  box(ink, w-e,e,2.2,h-2*e)
  if (row !== 3) {
    box(ink, 4,e,2,h-2*e)
    box(mid, 6,e,1.5,h-2*e)
    box('#100d245c', e,e,4,h-2*e)
    box('#120b2b67', e,e,w-e*2,6)
    box('#ffcf9d50', w-e+3,e+12,1.8,h*.43)
    box(ink, e,h-5,w-e*2,1.5)
    for (let a=31+rand()*115; a<h-16; a+=6) {
      line('#0f132861', 1.8, w-e+1,a+4, w-2,a-5)
    }
    if (row === 2 || row === 5) box(high, e,h-7,w-e*2-15,1.8)
  }
  const x = e+rand()*w*.31
  shape('#ffdab2c9', x,h-e, x+12,h-e-1.6, x+44,h-e, x+8,h-e+1)
  if (row!==3 && row!==4) {
    const y=e+rand()*h*.62
    shape('#ffce9665',e-6,y-3, e-3,y, e-4,y+42, e-6,y+15)
    shape('#0c0c267e',w-e+2,y+6, w-e+5,y, w-e+4,y+48)
    for (let i=0;i<5;i++) {
      const a=e+rand()*(w-e*2-18), b=h-4-rand()*5
      shape(i%2 ? '#20112e78' : '#eb9b795b', a,b, a+7,b-2, a+19,b)
    }
  }
  for (let i=0;i<6;i++) {
    const y = e+(h-e*2)*rand()
    const u = i%2 ? e-4 : w-4
    box(i%3 ? '#e3c3ba69' : '#28172f87', u,y,2,3+rand()*13)
  }
}

function casement({w,h,edge:e,col,ink,box,shape}, [low,mid,high]) {
  // Vary the opening of the bottom sash, leaving the lock on its rail.
  const lift = ({3:42,7:31,12:21})[col] || 0
  const y = h*.5-lift
  box('#190f2963',e,y-5,w-2*e,16)
  box(ink, e,y-4,w-2*e,10)
  box(mid, e,y-3,w-2*e,4)
  box(high, e,y-4,w-2*e-3,1.7)
  shape(ink, 66,y-3, 69,y-8, 78,y-8, 80,y-3)
  box('#fec682a3',70,y-8,8,1.5)
  box(low, e,y+3,5,h-e-y-lift-5)
  box(high, e+4,y+3,1.5,h-e-y-lift-12)
  box(ink, w-e-5,y+4,5,h-e-y-lift-4)
  box(ink, e,h-e-lift-7,w-e*2,7)
  box(mid, e,h-e-lift-6,w-e*2-4,3)
  box(high, e,h-e-lift-7,w-e*2-4,1.6)
  if (lift > 0) box('#21122e89', e,h-e-lift,w-e*2,lift)
}

function factory({w,h,edge:e,rand,ink,box,line,shape}, [low,mid,high]) {
  const dx = (w-2*e)/5, dy=(h-2*e)/4
  for (let i=0;i<5;i++) for (let j=0;j<4;j++) {
    const x=e+i*dx, y=e+j*dy, tint=rand()
    if (tint<.13) box('#2514333d',x,y,dx,dy)
    if (tint>.85) box('#ffc29427',x,y,dx,dy)
    if (tint>.96) {
      shape('#a5909355', x,y+12, x+dx,y+2, x+dx,y+dy, x,y+dy)
      line('#2b182f78', 2, x,y+12, x+dx,y+2)
    }
  }
  for (let i=1;i<5;i++) {
    const x=e+i*dx
    const y=e+rand()*120
    box('#1d133957', x+2,e,4,h-2*e)
    box(ink, x-2.6,e,5.2,h-2*e)
    box(mid, x-1.7,e,2,h-2*e)
    box(high, x-1.7,y,2,18)
    shape('#d1756282',x-2,y+7,x+2,y+5,x-1,y+23,x-3,y+19)
    shape('#6e2d3b79',x-3,y+12,x-3,y+64,x-6,y+26)
  }
  for (let i=1;i<4;i++) {
    const y=e+i*dy
    box(ink, e,y-2,w-2*e,5)
    box(mid, e,y-2,w-2*e,1.5)
    const x=e+rand()*142
    box(high, x,y-2,67,1.5)
    shape('#ffc8988b',x-9,y-1,x+6,y-4,x+23,y-2,x,y-1)
  }
  // Two courses rotate together in the middle, on an iron pivot.
  const x=e+dx, y=e+dy, b=y+dy*2
  line(low, 4, x+3,y+3, x+3,b-3, w-x-3,b-3, w-x-3,y+3)
  box(ink, x,b-5,w-x*2,4)
  box(high, x,b-5,w*.33,1.5)
  box(ink, w*.5-11,b-9,22,6)
  box(mid, w*.5-6,b-9,14,2)
}

function fanlight({c,w,h,edge:e,box,shape,oval,line,ink,shade}, [low,mid,high]) {
  // Folded brass fan with smoked side lights.
  const top = 61, x=w*.5, b=h-e, r=x-e
  const gold=shade(-r,22,r,top,low,high,mid,high,low)
  c.save()
  c.translate(x,0)
  box('#25143531', -r,e,2*r,top-e)
  for (const sign of [1,-1]) {
    c.save()
    c.scale(sign,1)
    shape(shade(0,top,r,e,'#ffaf7741','#82c5e731'),1,top, r-18,e, r,e, r,top-24)
    shape('#fcd78325',1,top,1,e,16,e)
    box('#4122404d', r-19,top,19,b-top)
    box(ink, r-21,top,4,b-top)
    box(mid, r-21,top,1.6,b-top)
    box(high, r-21,top,1.7,27)
    box(high, r-21,b-31,1.5,29)
    line(mid, 2.5, r-18,b-17, r-10,b-30, r-10,b)
    line(ink, 4.5, 0,top, r-18,e)
    line(ink, 4.5, 0,top, r,top-24)
    line(gold, 1.8, 0,top-2, r-18,e-2)
    line(mid, 1.7, 0,top-2, r,top-26)
    line(ink, 4.2, 0,top-31, 16,top-47)
    line(high, 1.4, 0,top-32, 16,top-48)
    c.restore()
  }
  shape(ink, -9,top, 0,top-44, 9,top)
  shape(gold, -6,top, 0,top-40, 6,top)
  box(ink, -r,top-3,2*r,7)
  box(gold, -r,top-2,2*r,2)
  oval(ink, 0,top-3,11,10)
  oval(mid, 0,top-3,7,7)
  oval(high, -1,top-6,5,3)
  box(gold, -11,top+6,22,2)
  c.restore()
}

function suite({w,h,edge:e,ink,box,line,shade}, [low,mid,high]) {
  const x=w*.5, y=66, b=h-e
  box('#130f2867', x-10,e,25,b-e)
  box(ink, x-7,e,14,b-e)
  box(shade(0,e,0,b,low,mid,low), x-5,e,7,b-e)
  box(high,x-4,e+2,2,b-e-3)
  box(ink, e,y-4,w-2*e,9)
  box(mid, e,y-3,w-2*e,4)
  box(high, e,y-4,w-2*e,1.7)
  for (const k of [-1,1]) {
    const a=x+28*k
    box(ink, a-2,e,4,y-e)
    box(mid, a-1,e,2,y-e-4)
    line(ink, 6, x+5*k,145, x+13*k,145, x+13*k,159)
    line('#e8ae7f', 2, x+6*k,143, x+13*k,143, x+13*k,152)
    box(low, x+112*k-3,y+4,6,b-y-4)
  }
}

function tower({w,h,edge:e,row,ink,box,shade}, [low,mid,high]) {
  const strip = row === 4
  const y=strip ? 54 : h-29
  const glass = shade(0,y,0,h,'#1a254684','#191632c9')
  if (strip) {
    for (const x of [137,263]) {
      box('#19132c5c',x-2,e,14,h-e*2)
      box(ink, x-4,e,8,h-e*2)
      box(mid, x-3,e,3,h-e*2)
      box(high, x-3,e+24,2,48)
    }
    box('#24173535',e,e,w-e*2,y-e)
    box(ink, e,y-3,w-2*e,7)
    box(mid, e,y-2,w-2*e,2)
    box(high, 46,y-3,w*.22,1.3)
  } else {
    box(glass, e,y,w-2*e,h-e-y)
    box(ink, e,y-2,w-2*e,4)
    box(mid, e,y-1,w-2*e,1.5)
    box(low,e,e,w-e*2,4)
    box('#20264475',e,e+4,w-e*2,11)
  }
}

const frames = [casement, factory, fanlight, tower, tower, suite]
export function frame(d) {
  const enamel = enamels[d.row]
  reveal(d,enamel)
  frames[d.row](d,enamel)
}
