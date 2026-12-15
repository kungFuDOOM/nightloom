// An elevation in the opposite street is only a few shapes in the old
// glass. The facing plane catches the pink sky, then breaks up at the
// edges of the frame. Most of the room stays visible through it.
function elevation({ rect, poly, random }, x, y, w, tint, near) {
  const k = near ? .7 : .38
  const ink = near ? '#1b1843d9' : '#413365ad'
  const lip = near ? '#201634bb' : '#3224458a'
  const front = near ? '#d16f7894' : '#bb97ce93'
  poly(ink,x-w,y+w*.09,x,y,x,208,x-w,208)
  poly(front,x,y,x+w*.29,y+w*.094,x+w*.29,208,x,208)
  poly(lip,x-w,y+w*.09,x,y,x+1,y+4*k,x-w,y+w*.09+5*k)
  poly(tint,x,y,x+w*.29,y+w*.094,x+w*.31,y+w*.094+1,x-1,y+1)
  rect(tint,x,y,1.5*k,21+random()*53)
  rect(lip,x-w*.7,y-6*k,w*.32,8*k)
  const cols = Math.max(2,Math.floor(w/(19*k)))
  const dx = w/cols
  for (let i=0; i<cols; i++) {
    const u = x-(i+.6)*dx
    for (let j=0; j<3; j++) {
      const v = y+15*k+27*k*j+(x-u)*.09
      const light = random() < .14
      rect(light ? tint : '#151039a8',u,v,5*k,(light ? 7 : 13)*k)
      if (light) rect('#fff8b799',u+3*k,v,1.2,3*k)
    }
  }
}

// A little silhouette above the parapet, and thin aerials picked out
// against the last band of sunset.
function roof({ c, rect, path, poly }, x, y, tank) {
  c.save()
  c.translate(x,y)
  const ink = '#201c47cd'
  if (tank) {
    path(ink,'M-12 -9 L-12 -33 L0 -42 L13 -33 L13 -9Z')
    rect(ink,-8,-10,3,13)
    rect(ink,8,-10,3,12)
    rect('#ff9b7563',7,-32,4,20)
    rect('#0d124090',-13,-21,27,2)
    poly('#ffd3a6c9',-1,-42,2,-42,16,-32,10,-34)
  } else {
    rect(ink,-12,-13,11,17)
    rect('#ffa377af',-12,-13,11,1)
    rect(ink,4,-34,1.5,37)
    rect(ink,0,-28,21,1.2)
    rect(ink,14,-32,1.2,9)
    rect(ink,1,-20,9,1)
  }
  c.restore()
}

function skyline(d, w, variant) {
  const { c, rect, poly, random, fade, dots } = d
  const y = 57 + 70*random()
  const x = w * (.24 + .36*random())
  const tint = variant % 2 ? '#ffb19dc9' : '#a0ccf8c9'
  const steel = w > 100
  const sky = fade(0,5,0,y+18,'#7fa6f031','#9286c471',tint)
  poly(sky,0,0,w,0,w,y-15,0,y+17)
  poly(dots,0,y+13,w,y-26,w,y-13,0,y+34)
  poly('#f9b7bc70',0,y-34,w*.55,y-46,w,y-48,w*.58,y-39,w*.22,y-33)
  c.save()
  if (variant % 3 === 0) {
    c.translate(w,0)
    c.scale(-1,1)
  }
  if (steel) {
    const tall = y-15-37*random()
    elevation(d,w*.78,tall,33,tint,false)
    rect('#b698d778',w*.78-8,tall-10,7,11)
    rect('#dedafaad',w*.78,tall+.5,1,39)
  }
  rect('#4835629f',x+13,y-6,21,160)
  rect('#955d8437',x+34,y-6,7,146)
  rect('#35244552',0,y+7,w,182)
  elevation(d,x,y-2,x+3,tint,true)
  if (x>38) roof(d,x-23,y,variant===2 && steel)
  const edge = w*(.84+.12*random())
  elevation(d,edge,y+21+36*random(),steel ? 54 : 33,tint,true)
  c.restore()
}

function street({ rect, poly, halo, random }, w, variant) {
  const x = w * (.25+random()*.37)
  const y = 94+random()*57
  const tint = variant%2 ? '#53bfee' : '#ff705f'
  halo(x,y,44,tint+'62')
  poly('#21183f8a',0,y-52,x-6,y-40,x-6,200,0,200)
  poly('#351c3c65',x+11,y-25,w,y-47,w,200,x+11,200)
  rect(tint+'70',x-4,y-33,12,58)
  rect('#f5d4c591',x-4,y-32,3,41)
  rect(tint+'60',x-7,y+22,7,37)
  for (let i=0; i<5; i++) {
    const u=10+random()*(w-27), v=y+18*random()
    rect('#39306396',u,v,9,9)
    rect(tint+'ad',u,v,3+6*random(),2)
    rect('#ffebb69d',u+2,v,1.5,3)
  }
}

function wash({ rect, poly, path, random, dots }, w, variant) {
  const y = 45+random()*81
  const tint = variant%2 ? '#9da8f264' : '#fcb6a565'
  poly(tint,0,0,w,0,w,y-24,0,y+4)
  poly('#4f599949',0,0,w,0,w,y-39,0,y-21)
  poly('#efd9cd74',0,y-2,w*.74,y-20,w*.58,y-14,0,y+3)
  poly(dots,0,y-21,w,y-38,w,y-24,0,y+9)
  if (variant%2) {
    path('#110f3995',`M0 ${y-18} Q${w*.53} ${y+29} ${w} ${y-34} L${w} ${y-31} Q${w*.5} ${y+32} 0 ${y-16}Z`)
    rect('#211442c3',w*.73,0,4.5,170)
    rect('#ffa78687',w*.73,0,1.6,y)
  }
}

const factory = [
  [skyline,wash,skyline,street,null,null,street,skyline,null,wash],
  [street,wash,skyline,street],
  [null,wash,null,skyline]
]
const apartments = [street,null,skyline,wash,null,null,skyline,null,wash,skyline,street]

// Broken swipes of light stop at different putty lines. Leave the
// silhouettes in the bright windows clear.
export function reflection(d, w, light, idx) {
  const { c, poly, rect, random, dots } = d
  const steel = w>100
  c.save()
  c.globalAlpha = [.80,.50,.23][light]
  const effect = steel ? factory[light][idx] : apartments[idx%apartments.length]
  effect?.(d,w,idx)
  if (idx%4===0 || steel && idx===5) {
    const x = 11+random()*(w-57)
    const y = 52+random()*104
    const top = x+y*(.09+.28*random())
    poly('#8bb5fa58',top+6,0,top+27,0,x+12,y+2,x,y+9)
    poly('#ffc1ac94',top+4,0,top+7,0,x+1,y,x,y+2)
    poly(dots,top+8,0,top+38,0,x+16,y-1,x,y+10)
    poly('#ffecda96',x-4,y+14,x+7,y-9,x+3,y+7)
  } else if (effect) {
    const x=13+random()*(w-35), y=23+random()*106
    rect('#ffd6baa7',x,y,1.3,7+random()*30)
    rect('#8ae4fa9e',x+2,y+4,1,24)
    poly('#d2dcff54',x+3,y,x+9,y-5,x+3,y+55)
  }
  c.restore()
}
