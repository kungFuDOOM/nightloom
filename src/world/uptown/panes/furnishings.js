// Small silhouettes in the clear parts of the glass. Props rest at the
// local origin. Hanging lamps are located by the bottom of the shade.
function deskLight({shape, box, oval, line, pool, shade, dark, rim, bulb, light}) {
  if (light) {
    shape(shade(24,-45,52,0,'#ffffbe84','#ffb35716'), 10,-47,37,-55,74,0,4,0)
    pool('#ffca6ca8',32,-44,58)
  }
  oval(dark,0,-2,16,3)
  line(dark,3, -4,-4, -14,-37, 18,-57)
  line(dark,2, 2,-4, -8,-36, 20,-54)
  oval(dark,-11,-36,5,5)
  shape(dark, 12,-61,20,-64,26,-57,38,-54,41,-48,14,-38,14,-50,17,-54)
  line(rim,2, 25,-56,37,-53,40,-49)
  oval(bulb,28,-43,14,2,-.35)
  box(rim,-11,-5,17,1.5)
}

function pendant({box,oval,shape,pool,bulb,dark,light,rim}) {
  box(dark,-1.3,-175,2.6,162)
  if (light) pool('#ffc05c93', 0,6,79)
  shape(dark,-28,0,-27,-5,-14,-13,-8,-24,8,-24,14,-13,27,-5,28,0)
  shape(rim,-19,-8,-13,-13,-7,-23,-5,-23,-9,-13)
  oval(bulb,0,0,27,3)
  oval(bulb,0,3,5,4)
}

function pearl({dark, box, pool, oval, bulb, light, line, shade}) {
  box(dark,-1,-212,2,190)
  box(dark,-5,-31,10,8)
  if (light) pool('#ffd0969b',0,-10,49)
  oval(shade(0,-25,7,4,bulb,bulb,'#ffab74b5'),0,-12,14,14)
  line('#6a3d5a99',2,-15,-9,15,-9)
  box(dark,-2,1,4,4)
}

function spray({c,dark,rim,box,oval,curve,shape,rand,shade}) {
  // Bird of paradise. Long stems, torn leaves and a turned ceramic pot.
  for (let i=-3;i<=3;i++) {
    const height = 57 - 10*Math.abs(i) + 19*rand()
    c.save()
    c.translate(i,-20)
    c.rotate(.28*i+(rand()-.5)*.38)
    shape(dark,-1,0, -2,-height-7, 1,-height-6, 1,0)
    c.translate(0,-height)
    c.scale(i%2 ? -.86 : 1,.71+rand()*.46)
    if (Math.abs(i)===3) {
      curve(dark,'M0 5 Q-9 -28 25 -39 Q13 -32 12 -23 L6 -23 L11 -20 Q10 -7 0 5')
      shape(rim,18,-36,16,-34,4,-17)
    } else {
      curve(dark, 'M0 6 Q-19 -23 2 -43 Q11 -36 12 -25 L6 -27 L13 -21 Q12 -6 0 6')
      shape(rim,2,-42,4,-37,-1,-3)
      shape(shade(-1,-8,10,-26,'#d0777806','#eba07d4d'),1,-40,8,-30,11,-18,2,-6)
    }
    c.restore()
  }
  shape(dark,-17,-29,17,-29,13,-2,8,0,-8,0,-13,-2)
  oval(dark,0,-28,19,4)
  box(rim,-15,-26,29,2)
  shape(rim,-12,-21,-9,-21,-9,-6)
}

function flowers({dark,rim,oval,shape,box,line,curve}) {
  // A few tall stems in a wide jug.
  for (const [x,y] of [[-14,-53],[5,-70],[19,-51],[-6,-61]]) {
    line(dark,1.9,0,-16, x*.5,-47, x,y)
    oval(dark,x,y,7,6)
    oval(rim,x-3,y-4,4,3)
  }
  shape(dark,-4,-21,-24,-34,-24,-42,-10,-39,0,-27,14,-41,22,-41,14,-31)
  curve(dark,'M-7 -30 L7 -30 Q6 -22 10 -20 Q24 -12 10 0 L-9 0 Q-22 -11 -11 -18 Q-4 -23 -7 -30')
  box(rim,-7,-29,14,2)
  oval(rim,-10,-15,1.8,5,.48)
}

function basket({dark,rim,oval,shape,line,curve,rand}) {
  line(dark,1.8,-19,-13, 0,-72, 19,-13)
  line(dark,2.4,0,-117,0,-65)
  shape(dark,-20,-16,21,-16,13,0,-12,0)
  shape(rim,-18,-15,17,-15,9,-13,-16,-13)
  for (let n=-3;n<4;n++) {
    const x=6*n
    oval(dark,x,-23-rand()*12,5,10,n*.5)
    oval(dark,x*1.1,-20,8,5,n*.61)
  }
  curve(dark,'M-22 -22 Q-42 11 -21 49 Q-45 19 -25 -22 M24 -23 Q35 4 19 24 Q30 3 21 -22')
  for (let i=0;i<6;i++) {
    oval(dark,-33+i*1.5,7+i*7,5,8,i%2 ? -.72 : .92)
    if (i<3) oval(dark,27-i*2,-6+i*8,5,8,i%2 ? -.61 : .62)
  }
}

function kettle({dark,rim,oval,box,line,curve,shape}) {
  // Enamel kettle on the draining board, and a single cup.
  curve(dark,'M-15 -22 C-24 -62 26 -62 14 -21 L10 -21 C21 -55 -18 -55 -11 -21')
  curve(dark,'M-13 0 Q-28 -10 -10 -26 L10 -26 Q29 -10 14 0 M14 -15 Q22 -12 26 -25 L34 -23 Q31 -9 14 -5')
  oval(dark,0,-27,13,2.6)
  box(dark,-3,-31,6,4)
  shape(rim,-15,-19,-12,-20,-16,-6,-18,-9)
  line(rim,2.2,-11,-27, 8,-27)
  curve(dark,'M44 0 L41 -15 L60 -15 L57 0 M56 -14 C75 -17 66 -3 56 -3 L56 -5 C66 -6 70 -14 56 -11')
  box(rim,43,-14,15,1.6)
}

function stacks({dark,rim,box,rand}) {
  for (let i=0;i<5;i++) {
    const x = -18+rand()*7, y = -4-i*4.6
    box(dark,x,y,35,5)
    box(rim,x+2,y+1,28,1.5)
  }
}

function rolls({dark,rim,box,shape}) {
  shape(dark,-17,0,-22,-58,-13,-59,-11,-29,-11,-70,-4,-70,-3,-26,1,-47,7,-47,6,-16,12,-64,19,-63,10,0)
  shape(dark,-16,0,-17,-34,13,-34,12,0)
  box(rim,-15,-33,26,2)
  box(rim,-11,-68,5,29)
  shape(rim,13,-64,17,-63,12,-39)
}

function monitor({dark,rim,box,shape}) {
  shape(dark,-20,-43,22,-41,22,-12,-20,-13)
  box(dark,-2,-16,7,16)
  box(dark,-11,-3,24,4)
  shape(rim,-18,-42,21,-40,21,-37,-18,-40)
  box(rim,19,-36,2,20)
  box('#ffbd9487',-16,-16,4,1.5)
}

function chair({dark,rim,shape,box,line,oval}) {
  shape(dark,-14,-4,-22,-41,-19,-57,-8,-60,7,-58,10,-53,8,-8,30,-6,32,0,-12,0)
  line(rim,2, -19,-56, -9,-59, 5,-57)
  box(dark,-3,-3,7,35)
  line(dark,4, -19,37, 0,30, 20,37)
  for (const x of [-19,20]) oval(dark,x,39,4,4)
  line(dark,4, -2,-24, 20,-24, 20,-5)
  box(rim,-13,-27,6,13)
}

function lounge({dark,rim,shape,curve,box}) {
  curve(dark,'M-20 0 Q-38 -30 -52 -58 Q-52 -78 -36 -72 L-20 -61 L-2 -32 L34 -34 Q49 -28 36 -16 L24 0 Z')
  shape(rim,-49,-70,-36,-71,-27,-65,-16,-48,-31,-64)
  shape(rim,-13,-28,30,-34,37,-30,24,-30)
  shape(dark,-18,0,-14,0,-24,32,-28,32)
  shape(dark,18,0,25,0,35,32,31,32)
  box(dark,-17,-21,58,6)
}

function cello({dark,rim,box,shape,curve,oval,line}) {
  box(dark,-1.5,-17,3,17)
  curve(dark,'M0 -12 C-35 -9 -25 -39 -15 -45 Q-8 -56 -18 -58 Q-19 -76 -5 -76 L5 -76 Q20 -73 17 -58 Q8 -54 14 -44 C27 -40 31 -8 0 -12')
  shape(dark,-6,-62,-3,-111,4,-111,6,-62)
  oval(dark,-1,-112,5,6)
  box(dark,-8,-106,16,3)
  box(dark,-7,-100,14,3)
  curve(rim,'M-14 -43 Q-29 -26 -13 -16 Q-34 -21 -14 -43')
  line(rim,2, 0,-101, 0,-37)
  box(rim,-7,-36,14,2)
  line(dark,2, 9,-5, 31,-81)
}

const props = {spray, flowers, basket, kettle, stacks, rolls, pendant, pearl, deskLight, monitor, chair, lounge, cello}

export function furnish(d,name,x,y,scale=1,mirror=false) {
  const {c} = d
  c.save()
  c.translate(x,y)
  c.scale(mirror ? -scale : scale,scale)
  props[name](d)
  c.restore()
}
