import { caps, path, rect, dot, glint, wash } from './ink.js'

// Glass, trim, enamel and the much darker color of the metal returns.
export const faces=[
  ['ROLL','#84ffeb','#ff788e','#512846','#863358'],
  ['CODA','#ffd671','#deb379','#19162a','#514055'],
  ['HOTEL','#ff8598','#fdac49','#641e3c','#a84546'],
  ['CRAB','#ffb25a','#ff6755','#243745','#79414d'],
  ['JAZZ','#ffe584','#ff5e51','#342342','#643744'],
  ['BIKES','#9ffcf1','#ce925c','#1b4752','#42646a'],
  ['OPTIC','#93e8ff','#76aca9','#23284d','#465f70'],
  ['BLOOM','#ffd2a2','#8cdbbd','#344843','#475662']
]

function roller(c,mint,pink,dark) {
  path(c,pink,'M31 22L58 28V56Q60 69 85 74L89 89H16L23 38Z')
  path(c,dark,'M33 45L57 52L40 54L57 61L37 62L55 67L31 71L27 80L30 53')
  path(c,mint,'M13 92L89 91M21 15L59 24',5)
  dot(c,mint,36,106,11)
  dot(c,mint,72,106,11)
  dot(c,dark,36,106,5)
  path(c,dark,'M65 106Q72 112 78 104',4)
  glint(c,mint,80,47,12)
}

function horn(c,honey,gilt,dark) {
  c.save()
  c.translate(49,64)
  c.rotate(-.54)
  path(c,honey,'M-39-10H23Q35-10 44-38V29Q35 5 23 3H-39')
  path(c,honey,'M-11-4Q-51 29-11 29H15Q30 29 19 16',5)
  for(const x of [-8,2,12]) {
    rect(c,gilt,x-2,-23,5,43)
    rect(c,honey,x-4,-23,8,4)
    rect(c,dark,x-1,-7,4,8)
  }
  c.restore()
}

function hotel(c,rose,gold,dark) {
  path(c,gold,'M18 54L72 95L67 102L12 60M12 95L73 57L79 67L30 103L12 103Z')
  path(c,rose,'M11 20Q48 23 50 63Q41 36 11 42M89 16Q56 27 51 60Q69 36 90 43M45 60L29 38L18 34V19L37 26L50 54L61 21L79 9V22L66 32')
  dot(c,gold,52,65,23)
  dot(c,dark,52,65,17)
  glint(c,rose,52,65,11)
}

function crab(c,yellow,shell,dark) {
  path(c,shell,'M19 56Q-4 32 13 19L21 33L34 24Q38 47 26 49L34 62Q17 89 17 96Q9 95 17 70M81 56Q104 32 87 19L79 33L66 24Q62 47 74 49L66 62Q83 89 83 96Q91 95 83 70')
  dot(c,yellow,50,71,31,19)
  for(const x of [39,61]) {
    dot(c,yellow,x,48,7)
    dot(c,dark,x,48,3)
  }
  path(c,shell,'M32 83L27 103M41 83L38 111M59 83L61 111M68 83L73 103',6)
}

function music(c,gold,red) {
  path(c,gold,'M26 95V30L79 13V78M27 48L77 31',7)
  dot(c,red,20,93,14,10,-.35)
  dot(c,red,70,79,14,10,-.35)
  path(c,gold,'M33 69H56M16 113H75M54 100H89',3)
}

function cycle(c,mint,brass) {
  for(const x of [23,77]) {
    c.beginPath()
    c.arc(x,86,17,0,Math.PI*2)
    c.lineWidth=4
    c.strokeStyle=mint
    c.stroke()
  }
  path(c,brass,'M77 86L61 34L75 31M45 84L30 44M23 44H38M23 86L38 59H66L45 84Z',4)
}

function eye(c,mint,green,dark) {
  path(c,mint,'M5 62Q47 3 95 62Q50 118 5 62')
  dot(c,dark,50,62,23)
  dot(c,green,50,62,16)
  dot(c,dark,50,62,10)
  glint(c,mint,44,52,8)
  path(c,green,'M17 28L30 39M50 12V27M83 30L72 40M16 100H84',4)
}

function flower(c,butter,green,dark) {
  path(c,green,'M49 111Q81 103 83 71Q58 72 49 111M49 111Q28 112 12 80Q43 81 49 111')
  rect(c,green,47,51,5,60)
  c.save()
  c.translate(50,51)
  for(let i=0;i<6;i++) {
    c.rotate(Math.PI/3)
    dot(c,butter,0,20,10,19)
  }
  dot(c,dark,0,0,13)
  dot(c,green,0,0,8)
  c.restore()
}

const emblem=[roller,horn,hotel,crab,music,cycle,eye,flower]

export function enamel(c,i) {
  const [word,glass,rim,base,sides]=faces[i]
  rect(c,wash(c,6,0,52,720,sides,base,base,sides),0,0,100,760)
  rect(c,base,1,134,98,590)
  c.lineCap=c.lineJoin='round'
  emblem[i](c,glass,rim,base)
  rect(c,rim,14,122,71,4)
  rect(c,rim,29,131,44,2)
  const step=553/word.length
  for(let j=0;j<word.length;j++) {
    const ch=word[j], x=ch==='I'?35:16
    const y=153+step*j,h=step-24
    const tube=(i+j)%4!==0
    if(tube) caps(c,ch,x,y,100-2*x,h,glass+'45',32)
    caps(c,ch,x,y,100-2*x,h,tube?glass:rim,21)
    caps(c,ch,x,y,100-2*x,h,tube?base:'#fff4cd',7)
  }
  if (i===1) {
    for(let j=0;j<11;j++) {
      rect(c,'#ffe6b7',7.5+8*j,712,7,35)
      if (![2,6,9].includes(j)) rect(c,base,12+8*j,709,5,21)
    }
  } else {
    path(c,rim,'M21 709L50 733L79 709M35 705L50 716L65 705',5)
    dot(c,glass,50,745,4)
  }
  for(const x of [5,95]) {
    rect(c,rim,x-1,140,3,554)
    for(let j=0;j<23;j++) dot(c,j%7?glass:rim,x,142+j*25,2.5)
  }
}
