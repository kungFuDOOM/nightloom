import {ink,pearl,paper,plum,pine,sky,gold,rose,rect,stroke,oval,cut,turn,frame,label,fade,plane,leaf} from './ink.js'
import {type} from './paintedType.js'

// Two local workshops in each district. The name on the counter and
// the two-colour illustration on the street come from the same press.
const blue='#235578', coral='#c93a3c', leafGreen='#347766', yolk='#ffc239'
const plates=[
  ['OARS','SUNDAY  •  DAWN','BOAT CLUB',blue,pearl,rose],
  ['MACKEREL','FROM THE BAY','FISH MARKET',paper,ink,'#2f918d'],
  ['NIGHT OWL','LATE WORKSHOP','PRINT CLUB',ink,yolk,rose],
  ['FOLD','BOOK EXCHANGE','BOOK SWAP',coral,pearl,'#43335c'],
  ['SEEDS','BRING A CUTTING','SEED BANK',leafGreen,paper,'#fa5740'],
  ['HONEY','SPRING HARVEST','APIARY',yolk,ink,'#cb442f'],
  ['ECLIPSE','TELESCOPE NIGHT','SKY WATCH',plum,sky,'#ff955e'],
  ['CLAY','OPEN WHEEL','POTTERY',paper,blue,'#c84829'],
  ['SWING','THE BRASS FIVE','BAND ROOM','#9f2439',gold,'#281f45'],
  ['TIME','SMALL REPAIRS','WATCHMAKER',pine,pearl,'#e49848']
]

function drawing(c,i,bg,fg,accent) {
  const dot=(x,y,size)=>oval(c,fg,x,y,size)
  turn(c,40,47)
  switch(i) {
    case 0: // Racing shell and the stripes on its oars
      oval(c,accent,7,-7,17)
      for(let j=0;j<4;j++) rect(c,bg,-10,j*3,35,1)
      cut(c,fg,'M-33 6 Q-3 8 32 2 Q29 13 13 14 L-21 15Z')
      for(const x of [-21,-6,9]) {
        dot(x,-4,3)
        stroke(c,fg,4,x,-1,x+4,6)
        stroke(c,fg,2,x-4,2,x+12,-6)
        stroke(c,fg,4,x+6,-3,x+13,-7)
      }
      stroke(c,fg,1.6,-26,19,10,17)
      break
    case 1:
      c.rotate(-.38)
      for(const x of [-24,-15,21]) dot(x,-17,1.7)
      cut(c,accent,'M-32 -2 Q-14 -24 17 -1 L32 -13 Q29 -2 32 9 L17 2 Q-10 24 -32 -2')
      cut(c,fg,'M-32 -2 Q-13 -22 17 -1 Q-1 -6 -32 -2 M-22 -10 Q-13 -4 -21 8',2)
      dot(-24,-3,2.2)
      for(let j=0;j<4;j++) stroke(c,fg,2,-12+j*6,-9+j,-15+j*6,-3)
      stroke(c,fg,2,5,14,21,11)
      break
    case 2:
      cut(c,accent,'M-22 -21 L-9 -14 Q0 -18 9 -14 L21 -21 Q26 11 0 23 Q-24 14 -22 -21')
      for(const s of [-1,1]) {
        dot(s*10,-4,10)
        oval(c,bg,s*9,-4,6)
        dot(s*9-1,-6,2)
        for(let j=0;j<3;j++) stroke(c,bg,1.3,5*s,8+j*3,9*s,6+j*3)
      }
      plane(c,fg,-4,2,4,2,0,10)
      break
    case 3:
      plane(c,accent,-29,16,-6,-18,32,13)
      plane(c,fg,-30,0,-6,-4,0,-20,5,-4,31,-18,13,9,19,22,-1,14)
      plane(c,bg,-14,0,3,6,15,-7,4,10)
      stroke(c,bg,1.5,-5,-5,-1,1,0,-10)
      break
    case 4:
      for(const [x,y] of [[-17,0],[14,-4],[-3,-15]]) {
        stroke(c,fg,1.6,x,y,1,21)
        leaf(c,fg,x*.34,14,5,12,x>0?13:-13)
        oval(c,accent,x,y,10,9,.3)
        oval(c,accent,x-6,y-5,6,5,-.4)
        oval(c,yolk,x-3,y-2,4)
        oval(c,bg,x-3,y-2,2)
      }
      break
    case 5:
      c.rotate(-.38)
      for(const s of [-1,1]) {
        oval(c,pearl,11*s,-8,6,14,s*.88)
        oval(c,accent,15*s,3,6,9,s*1.8)
        stroke(c,fg,1.7,0,-12,7*s,-20)
      }
      oval(c,fg,0,4,10,15)
      dot(0,-10,7)
      for(const y of [0,7]) rect(c,bg,-9,y,18,3.5)
      break
    case 6:
      oval(c,accent,0,0,18)
      oval(c,fg,0,0,16)
      oval(c,bg,-4,-3,15.5)
      cut(c,fg,'M-30 14 Q16 1 30 -17 Q16 5 -30 14')
      for(const [x,y] of [[-23,-8],[20,14],[6,-3]]) {
        stroke(c,fg,1.6,x-4,y,x+4,y)
        stroke(c,fg,1.6,x,y-4,x,y+4)
      }
      break
    case 7:
      cut(c,fg,'M9 -13 C32 -19 28 3 12 1 M-9 -13 C-32 -19 -28 3 -12 1',3)
      cut(c,accent,'M-9 -20 H9 Q6 -10 14 -5 Q21 2 8 16 L11 20 H-11 L-8 16 Q-20 2 -14 -5 Q-6 -10 -9 -20')
      for(const y of [-14,9]) rect(c,fg,-9,y,18,3)
      for(let j=-1;j<=1;j++) stroke(c,bg,2.3,j*8-4,-2,j*8,3,j*8+4,-2)
      break
    case 8:
      c.rotate(-.41)
      oval(c,accent,0,1,22)
      cut(c,fg,'M-24 -2 H9 Q22 -3 25 -14 V13 Q21 1 9 1 H-24')
      cut(c,fg,'M13 1 Q17 11 8 11 H-11 Q-19 11 -15 1',3)
      for(const x of [-10,-3,4]) {
        rect(c,fg,x,-9,3.5,23)
        rect(c,fg,x-1,-10,5.5,2.5)
      }
      break
    case 9:
      oval(c,accent,0,1,21)
      dot(0,1,18)
      for(let j=0;j<12;j++) {
        c.rotate(Math.PI/6)
        rect(c,bg,-.8,-15,1.6,3)
      }
      stroke(c,bg,2.5,-9,-5,0,1,10,-9)
      oval(c,accent,0,1,2.4)
  }
  c.restore()
}

export function edition(c,i,r) {
  const [title,sub,,bg,fg,accent]=plates[i]
  rect(c,bg,0,0,80,96)
  type(c,title,40,14,64,14,fg,{weight:2.76,slant:i%3===0?.17:0,arch:i%3===1?1.34:0})
  drawing(c,i,bg,fg,accent)
  label(c,fg,sub,40,77,64,6)
  for(let j=0;j<2;j++) for(let k=0;k<4;k++) rect(c,fg,9+k*16,84+j*2.8,11+r()*4,1.2)
  rect(c,fade(c,0,0,9,96,'#230e3237','#fff6cb17','#35143132'),0,0,80,96)
  for(let j=0;j<82;j++) rect(c,j%2?'#fffce24c':'#36133736',r()*80,r()*96,.4+r()*1.6,.4+r())
  plane(c,'#36204166',68,94,78,82,80,96)
  plane(c,paper,68,93,70,84,78,82)
}

export function plaque(c,i,r) {
  const [,,name,bg,fg]=plates[i]
  rect(c,bg,0,0,160,48)
  frame(c,fg,5,5,150,38,1.7)
  if(i%3===1) label(c,fg,name,80,24,126,19,'bold 20px serif')
  else type(c,name,80,24,124,21,fg,{slant:i%3===2?.18:0,weight:2.42})
  for(const x of [10,150]) {
    oval(c,ink,x,24,2.1)
    oval(c,pearl,x,23,1.15)
  }
  rect(c,fade(c,0,0,0,48,'#30163330','#fff6dd23','#230e3346'),0,0,160,48)
  for(let j=0;j<56;j++) rect(c,j%2?'#fff4d657':'#310c2f51',r()*160,j%3?r()*48:42+r()*3,.4+r()*2,.4+r())
}
