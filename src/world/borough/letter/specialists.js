import {ink,pine,paper,pearl,rose,sky,gold,plum,rect,stroke,oval,cut,turn,label,plane,leaf,glow} from './ink.js'
import {type} from './paintedType.js'
import {neighbor,tabby} from './neighbors.js'
import {pendant,tube,desk,note,plant,counterLight} from './stage.js'

const jacket=[rose,'#425852','#b67942','#4c2a39','#866456','#72384e','#93795a','#294d5a','#ef9152','#68507e']

export function bookcase(c,r,x,y,w,count=4) {
  rect(c,'#341e32',x,y,w,count*18+4)
  for(let j=0;j<count;j++) {
    const v=y+18+18*j
    let u=x+3
    for(let k=0;k<32 && u<x+w-7;k++) {
      const h=7+r()*8,b=2+r()*3.6, lean=r()<.1
      const col=jacket[Math.floor(r()*jacket.length)]
      turn(c,u,v,lean ? .19 : 0)
      rect(c,col,0,-h,b,h)
      if(r()>.4) rect(c,'#ffda91b1',.3,-h+1.8,b-.6,1)
      if(r()>.4) rect(c,'#ffd7828c',.4,-3,b-.7,.9)
      c.restore()
      u+=b+.28+(lean?2.6:0)
    }
    rect(c,'#1c1529',x,v,w,3)
    rect(c,'#9b634c',x,v,w,1.5)
    rect(c,'#edab6e',x+3,v,w*r()*.56,.64)
  }
  rect(c,'#744238',x,y,2,count*18+4)
  rect(c,'#744238',x+w-3,y,2,count*18+4)
}

export function stack(c,r,x,y,n) {
  for(let j=0;j<n;j++) {
    const w=17+r()*11
    const u=x-w/2+r()*6
    const col=jacket[Math.floor(r()*jacket.length)]
    rect(c,ink,u,y-5,w,5)
    rect(c,col,u,y-5,w,4.5)
    if(j%3===0) rect(c,paper,u+.6,y-4.1,w-2,2.3)
    else {
      rect(c,'#ffcd74b6',u+3,y-4,1.3,2.8)
      rect(c,'#ffcd74b6',u+w-4,y-4,1.3,2.8)
      rect(c,'#ffcd74b6',u+7,y-3,w*.32,.8)
    }
    y-=5
  }
}

function library(c,r) {
  bookcase(c,r,7,22,49,5)
  bookcase(c,r,56,22,43,5)
  bookcase(c,r,99,22,52,5)
  // Rolling ladder on brass runners.
  stroke(c,ink,4,10,29,151,29)
  stroke(c,gold,.8,11,28,146,28)
  turn(c,80,29,.19)
  for(let j=0;j<9;j++) {
    rect(c,'#9c6145',0,10+j*10,17,2.5)
    rect(c,gold,0,10+j*10,16,1)
  }
  for(const x of [0,17]) {
    rect(c,'#613541',x-2,-3,4,100)
    rect(c,'#e59356',x-1,-3,1.3,98)
    oval(c,ink,x,-2,3)
    oval(c,paper,x,-2,1)
  }
  c.restore()
  pendant(c,39,46,1.1,'#214f4b')
  desk(c,5,119,150,27)
  stack(c,r,21,117,7)
  stack(c,r,52,117,4)
  note(c,98,74,39,48,'',paper,plum,.081)
  turn(c,98,74,.081)
  label(c,plum,'READING',19.5,10.2,30,7.8)
  label(c,'#cd583d','7 pm',19.5,20,23,8,'italic bold 20px serif')
  c.restore()
}

function browse(c,r) {
  bookcase(c,r,6,18,49,5)
  bookcase(c,r,117,18,39,5)
  rect(c,'#482e40',57,16,3,96)
  rect(c,'#563346',113,16,3,96)
  note(c,76,40,25,29,'BOOKS',rose,ink,.1)
  neighbor(c,10,77,59,.86,1,'read')
  desk(c,0,105,160,37,'#794237',gold)
  stack(c,r,24,103,3)
  stack(c,r,53,103,5)
  stack(c,r,132,103,1)
  // Green desk lamp with chain.
  oval(c,ink,108,103,8,1.6)
  rect(c,'#e99347',107,83,2,20)
  glow(c,109,86,28,'#ffbf55a6')
  cut(c,'#25614c','M94 81 Q95 73 101 73 H116 Q121 73 121 81Z')
  cut(c,'#a0c669','M96 78 Q98 72 109 74 L108 76Z')
  oval(c,paper,108,81,14,1.1)
  stroke(c,paper,.6,118,82,118,91)
  oval(c,gold,118,92,1)
  tabby(c,42,78,.86)
  type(c,'RARE',78,118,35,6.8,paper,{weight:1.45,gap:6})
}

function hydrangea(c,r,x,y,s,col) {
  turn(c,x,y,0,s)
  rect(c,'#241e39',-9,-14,19,15)
  plane(c,'#527378',-10,-16,10,-16,7,0,-8,0)
  rect(c,sky,-11,-16,22,1.8)
  rect(c,'#faeca288',-6,-14,2,12)
  for(let j=0;j<13;j++) {
    const length=22+r()*18,u=36*r()-18
    stroke(c,'#466651',.84,0,-15,u,-length)
    leaf(c,j%2?pine:'#78843d',0,-14,1+r()*4,length*.55,u+2)
    oval(c,j%2 ? col : '#b44445',u,-length,4,3.4)
    oval(c,col,u+1,-length-2,2.8,3.5)
    oval(c,'#ffdea694',u-1,-length-2.2,1.6)
  }
  c.restore()
}

function trailing(c,r,x,y) {
  stroke(c,ink,.86,x-11,y,x,0,x+11,y)
  plane(c,'#7c4239',x-12,y,x+11,y,x+6,y+12,x-6,y+12)
  for(let j=0;j<5;j++) {
    const end=8+r()*29
    let p=x-13+j*6
    for(let k=0;k<end;k+=4.5) {
      const q=p+r()*5-2.5
      stroke(c,pine,.78,p,y-5+k,q,y+k)
      leaf(c,k%2?pine:'#738341',q,y+k+4,3.5,7,j%2 ? 3 : -3)
      p=q
    }
  }
}

function flowers(c,r) {
  tube(c,25,38,79)
  trailing(c,r,28,24)
  trailing(c,r,70,32)
  trailing(c,r,127,17)
  desk(c,9,90,146,44,'#3b5048',sky)
  hydrangea(c,r,26,90,.84,gold)
  hydrangea(c,r,55,90,1.1,'#de4554')
  hydrangea(c,r,89,90,.92,paper)
  hydrangea(c,r,128,90,1.2,'#df698b')
  plant(c,r,15,123,1.2)
  plant(c,r,73,127,1.54,'#e2925c')
  hydrangea(c,r,38,125,1.31,paper)
  hydrangea(c,r,96,122,.93,rose)
  hydrangea(c,r,132,126,1.32,'#ffba36')
  note(c,95,66,21,13,'$5',paper,plum,-.18)
}

function wrapping(c,r) {
  rect(c,pine,15,13,7,100)
  rect(c,pine,95,14,5,92)
  rect(c,pine,17,30,80,2)
  trailing(c,r,37,25)
  neighbor(c,6,61,60,.88,1,'serve')
  pendant(c,108,36,.84,pine)
  desk(c,13,100,137,42,'#345655',paper)
  plant(c,r,28,98,.97,'#367571',true)
  turn(c,92,97,.31)
  hydrangea(c,r,0,1,.87,gold)
  plane(c,'#c78252',-18,-26,3,-17,16,-29,7,-2,-2,1)
  plane(c,paper,-15,-23,9,-14,1,-2)
  stroke(c,rose,1.7,-7,-6,9,-6)
  c.restore()
  desk(c,119,119,40,22,'#5f453f')
  hydrangea(c,r,135,117,1.42,'#f04774')
  type(c,'ROSES',73,117,62,11,paper,{gap:6,weight:1.5})
}

function conservatory(c,r) {
  for(const x of [22,59,98,134]) rect(c,pine,x,12,3,101)
  rect(c,pine,23,42,115,3)
  rect(c,pine,21,78,116,2)
  trailing(c,r,42,22)
  trailing(c,r,113,18)
  pendant(c,78,35,.74,'#32525a')
  desk(c,3,101,155,42,'#4f3841','#cfa166')
  for (const [x,scale] of [[20,1.45],[65,1.79],[105,1.19],[139,1.76]]) {
    plant(c,r,x,99,scale,'#b95d3e')
  }
  desk(c,8,123,142,17,'#693342','#dda66e')
  for(let j=0;j<6;j++) {
    const x=19+j*23
    plant(c,r,x,121,.58+r()*.48,j%2?'#9e473e':'#93725f',true)
  }
}

function mannequin(c,x,y,s,col,coat=false) {
  turn(c,x,y,0,s)
  oval(c,ink,0,2,13,2.6)
  rect(c,ink,-1.5,-28,3,30)
  rect(c,paper,-.4,-29,.6,29)
  rect(c,paper,-3,-72,6,11)
  oval(c,gold,0,-72,4,2)
  if(coat) {
    cut(c,col,'M-3 -69 L-13 -62 -17 -32 -13 -31 -9 -45 -11 -18 11 -18 9 -46 13 -31 17 -32 13 -63 3 -69Z')
    plane(c,paper,-5,-67,1,-50,6,-67,0,-64)
    plane(c,rose,-1,-62,1,-62,2,-51,0,-49)
    stroke(c,sky,.83,-7,-64,-4,-57,-8,-58,2,-44,2,-18)
    for(let j=0;j<3;j++) oval(c,gold,4,-45+j*7,.92)
    rect(c,gold,-8,-37,6,.9)
    stroke(c,'#ffbd746d',1.5,15,-34,12,-61,6,-65)
  } else {
    cut(c,col,'M-4 -69 L-11 -63 -14 -55 -8 -52 -6 -56 -6 -45 -17 -21 Q0 -17 17 -21 L6 -45 6 -56 8 -52 14 -55 11 -63 4 -69 Q1 -58 -4 -69')
    cut(c,'#521e394b','M-3 -61 L-6 -56 -6 -44 -14 -21 -6 -20 1 -43Z M2 -41 L5 -19 10 -20Z')
    rect(c,gold,-7,-46,14,2.1)
    stroke(c,paper,.7,-13,-22,1,-21,15,-22)
    cut(c,paper,'M-5 -68 Q1 -55 5 -68',1)
  }
  c.restore()
}

function needle(c,r) {
  rect(c,'#6b4a56',32,26,93,54)
  note(c,35,31,18,19,'',paper,plum,.09)
  note(c,77,28,24,23,'',gold,ink,-.085)
  pendant(c,62,31,.94,plum)
  mannequin(c,122,120,1.13,'#db4050')
  // A cast-iron sewing machine with a wooden table.
  desk(c,2,100,91,43,'#693a44',gold)
  cut(c,ink,'M25 97 H48 V84 Q47 78 30 81 L28 87 23 86 23 74 60 74 Q64 75 64 84 V97 H70 V100 H23Z')
  stroke(c,gold,.99,25,76,57,76,61,81,61,94,55,94)
  oval(c,ink,66,82,5,9)
  oval(c,'#a06752',66,82,2.7,6)
  stroke(c,pearl,.8,26,87,26,97)
  rect(c,rose,49,68,7,6)
  plane(c,'#6ba6a9',4,98,32,97,51,99,49,115,32,111,9,126)
  stroke(c,'#f6ddb0',1,14,116,30,106,48,110)
  type(c,'HEMS',65,61,40,9.5,paper,{shadow:plum})
}

function fitting(c,r) {
  // Forward display and a glimpse into the alterations room.
  rect(c,'#34304a',8,16,146,35)
  rect(c,'#756268',15,33,131,2.6)
  for(let j=0;j<16;j++) {
    const color=jacket[Math.floor(r()*jacket.length)]
    const x=17+j*8
    stroke(c,paper,.8,x,34,x,40)
    plane(c,color,x-3,42,x+1,39,x+7,42,x+10,78,x-2,75)
    plane(c,'#120d2a70',x-3,42,x+1,39,x+3,73,x-2,75)
  }
  rect(c,'#25132e55',6,32,148,68)
  glow(c,79,60,61,'#ffba6498')
  desk(c,16,123,129,26,'#772843',paper)
  mannequin(c,49,121,1.05,'#ef904a')
  mannequin(c,107,120,1.21,'#192c46',true)
  note(c,61,106,29,18,'FITTING',paper,ink,.055)
}

function album(c,x,y,w,i) {
  const bg=[gold,'#28263c','#ce3c46',sky,'#ffe1ae','#78446a'][i%6]
  const fg=[ink,rose,paper,ink,'#3a4946',gold][i%6]
  turn(c,x,y,0,w/20)
  rect(c,bg,0,0,20,20)
  if(i%3===0) {
    for(let j=0;j<5;j++) plane(c,fg,1+j*3.4,16,4+j*3.4,4,4+j*3.4,16)
    stroke(c,pearl,1,2,17,18,17)
  } else if(i%3===1) {
    oval(c,fg,10,9,7)
    oval(c,bg,10,9,3)
    rect(c,fg,4,18,12,.6)
  } else {
    plane(c,fg,2,11,9,3,17,1,14,16,9,18)
    oval(c,rose,8,9,3)
    oval(c,ink,12,13,2)
  }
  rect(c,'#fff3cc76',0,0,.72,18)
  c.restore()
}

function covers(c,r) {
  rect(c,ink,9,16,141,107)
  for(let k=0;k<4;k++) {
    for(let j=0;j<6;j++) album(c,13+j*22.6,22+k*23,19.5,Math.floor(r()*6))
    rect(c,'#765155',10,42+k*23,139,2.1)
  }
  turn(c,102,64,-.17)
  oval(c,ink,0,0,29)
  for(const radius of [20,23,26,27]) {
    c.beginPath()
    c.arc(0,0,radius,2.8,4.85)
    c.strokeStyle='#b38c80'
    c.lineWidth=.81
    c.stroke()
  }
  oval(c,rose,0,0,13)
  label(c,paper,'45',0,0,16,11,'bold 20px serif')
  c.restore()
  type(c,'JAZZ',49,89,56,16,gold,{shadow:ink,slant:.23})
  desk(c,4,117,152,24,'#295763',gold)
  note(c,94,105,31,22,'$1 LPs',gold,ink,.067)
}

function listen(c,r) {
  tube(c,55,30,74,'#ffd793')
  rect(c,'#3d2c44',16,34,51,68)
  for (let j=0;j<4;j++) album(c,19+23*(j%2),39+Math.floor(j/2)*25,21,j+2)
  note(c,113,36,19,33,'SOUL',gold,plum,.058)
  neighbor(c,3,92,57,.98,-1,'wait')
  cut(c,gold,'M84 66 Q89 45 99 60 L96 67',1.35)
  oval(c,ink,96,66,4.2,5)
  oval(c,'#a95b43',97,66,2.6,3.5)
  cut(c,ink,'M96 68 Q109 90 94 90 T111 106',.75)
  desk(c,4,96,150,39,'#523855',sky)
  rect(c,ink,81,88,44,7)
  oval(c,'#42394c',99,88,16,3.7)
  oval(c,rose,99,88,6,1.6)
  stroke(c,paper,1.5,122,88,118,84,107,87)
  for(let j=0;j<3;j++) {
    const x=6+j*48
    for(let n=0;n<7;n++) rect(c,jacket[Math.floor(r()*jacket.length)],x,98+n*2,44,21)
    album(c,x+5,108,32,j*3+1)
    rect(c,'#815345',x-2,123,48,18)
    rect(c,ink,x-2,122,48,2)
    rect(c,paper,x+3,120,15,7)
    label(c,ink,['A–F','G–Q','R–Z'][j],x+10.5,123.5,11,4.5)
  }
}

function shelf(c,r) {
  bookcase(c,r,9,27,55,4)
  bookcase(c,r,64,27,38,4)
  pendant(c,128,35,.99)
  desk(c,2,103,156,42)
  plant(c,r,134,102,.91)
  stack(c,r,34,101,3)
  stack(c,r,66,101,4)
  counterLight(c,98,101,1.08)
}

export const specialists={
  4:library,5:browse,10:flowers,11:wrapping,12:needle,13:fitting,16:covers,17:listen,30:conservatory,32:shelf
}
