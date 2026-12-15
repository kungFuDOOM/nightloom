import {ink,pine,paper,pearl,rose,sky,gold,plum,rect,stroke,oval,cut,turn,frame,label,fade,plane,glow} from './ink.js'
import {type} from './paintedType.js'
import {neighbor} from './neighbors.js'
import {pendant,tube,desk,note,paintings,bottle,counterLight,mug} from './stage.js'

const steel='#738695', chrome='#cebca1', leather='#762b39', clay='#b05c3e'
const paint=['#a94333','#67465a','#cc8150','#3f615b','#8b3b42','#545679','#af714e']

function wheel(c,x,y,r,angle=0) {
  turn(c,x,y,angle,r/22)
  c.lineWidth=4
  c.strokeStyle=ink
  c.beginPath()
  c.arc(0,0,21,0,Math.PI*2)
  c.stroke()
  c.lineWidth=1.23
  c.strokeStyle=chrome
  c.beginPath()
  c.arc(0,0,19,0,Math.PI*2)
  c.stroke()
  for(let j=0;j<9;j++) {
    c.rotate(Math.PI/9)
    stroke(c,'#fff6c8c7',.55,-19,0,19,0)
    if(j===3 || j===8) rect(c,gold,12,-1.6,2,3.2)
  }
  oval(c,ink,0,0,2.7)
  oval(c,chrome,0,0,1.5)
  c.restore()
}

function ride(c,r) {
  tube(c,23,16,99)
  for(let x=19;x<140;x+=23) {
    rect(c,'#34394f',x,39,16,22)
    stroke(c,'#ba8a5a',1.8,x+3,45,x+13,43)
  }
  desk(c,6,116,151,32,'#384e5b',chrome)
  glow(c,90,88,50,'#ffb86a8b')
  wheel(c,39,91,22)
  wheel(c,117,91,22,.72)
  stroke(c,plum,4,39,91,67,93,99,61,57,61,39,91)
  stroke(c,'#ef5638',2.6,39,91,67,93,99,61,57,61,39,91)
  stroke(c,rose,2.7,67,93,56,53)
  stroke(c,ink,3,96,54,117,91)
  stroke(c,rose,1.5,96,54,117,91)
  stroke(c,paper,1.5,57,60,95,60)
  stroke(c,ink,2.7,100,61,96,51,107,51,110,56,105,59)
  stroke(c,ink,3,56,54,54,49)
  oval(c,ink,55,48,9,2.8,.095)
  stroke(c,steel,.9,39,88,69,87,70,98,39,94)
  oval(c,ink,67,93,7)
  oval(c,steel,67,93,5.8)
  oval(c,ink,67,93,4.2)
  stroke(c,paper,1.7,65,92,72,101,77,101)
  note(c,114,54,22,14,'SALE',gold,ink,-.12)
  type(c,'CITY',44,32,40,10,pearl,{weight:1.9,slant:.15,shadow:ink})
  type(c,'ROAD',101,32,50,10,gold,{weight:1.9,slant:.15,shadow:ink})
}

function spokes(c,r) {
  for(let j=0;j<3;j++) {
    const x=29+j*44,y=29+j%2*9
    stroke(c,ink,1.3,x,0,x,y-10)
    wheel(c,x,y,17,j*.46)
  }
  rect(c,'#462e40',28,69,103,4)
  for(let j=0;j<8;j++) bottle(c,34+j*11,69,7+r()*8,4,paint[j%7])
  neighbor(c,7,99,56,.87,-1,'serve')
  desk(c,12,101,139,44,'#6a3841')
  for(const x of [58,76]) rect(c,ink,x,80,3,21)
  wheel(c,69,80,21,.22)
  for(let j=0;j<4;j++) {
    rect(c,ink,24,97-j*6,24,6)
    rect(c,j%2?clay:steel,26,97-j*6,20,1)
  }
  rect(c,rose,121,87,20,14)
  stroke(c,ink,1.56,127,87,127,83,135,83,135,87)
  rect(c,ink,121,92,19,2)
  rect(c,gold,129,92,4,2)
}

function washer(c,x,y,n) {
  turn(c,x,y)
  rect(c,ink,0,0,41,40)
  rect(c,fade(c,0,0,40,32,'#6f8c93','#bbb8aa','#587181'),1,1,39,38)
  rect(c,'#293950',2,3,37,6)
  rect(c,paper,4,4,9,1.7)
  rect(c,sky,29,4,5,1.7)
  oval(c,ink,20,23,13.2)
  oval(c,steel,20,23,11.8)
  oval(c,'#2e2c44',20,23,10.7)
  cut(c,n%2 ? '#735674' : '#30516d','M10 23 Q17 19 24 23 L29 20 Q30 29 21 32 Q11 32 10 23')
  if(n%3) cut(c,n%2 ? '#b3676c' : '#a39682','M17 26 Q22 21 27 28 Q23 34 17 29Z')
  cut(c,'#fdf4c5ca','M12 21 Q14 13 24 14 Q17 15 15 20 Z')
  cut(c,paper,'M31 21 C31 13 17 9 12 16',.75)
  oval(c,'#ffffff8c',15,22,1.2)
  c.restore()
}

function wash(c,r) {
  tube(c,15,24,58,'#e9fff6')
  tube(c,87,24,54,'#e9fff6')
  for(let k=0;k<2;k++) for(let j=0;j<3;j++) washer(c,17+j*41,39+k*40,k*3+j)
  rect(c,'#2a3946',15,119,128,8)
  rect(c,metalBlue,15,119,128,1.5)
  type(c,'COIN',44,66,56,15,'#ffdb86',{shadow:plum,slant:.17})
  note(c,101,75,34,20,'$2.75',paper,'#30516d',.045)
}

const metalBlue='#7d9eac'

function folding(c,r) {
  washer(c,21,41,1)
  washer(c,21,81,2)
  washer(c,62,41,4)
  washer(c,62,81,5)
  rect(c,pine,103,40,5,81)
  rect(c,'#a7b1a2',108,40,38,80)
  pendant(c,125,35,.84,pine)
  neighbor(c,3,108,62,.88,1,'box')
  desk(c,74,101,80,41,'#38536a',chrome)
  for(let j=0;j<4;j++) {
    rect(c,j%2?sky:paper,117+r()*2,96-j*4,26,4)
    rect(c,j%2?steel:clay,119,99-j*4,23,1)
  }
  cut(c,'#b27484','M82 100 Q93 94 104 98 L116 100 L111 117 106 114 99 122 87 118Z')
  // A wire basket under the folding table.
  for(let j=0;j<5;j++) stroke(c,chrome,1.1,21+j*10,104,28+j*7,125)
  for(let j=0;j<4;j++) stroke(c,chrome,1.1,21+j*2,104+j*6,61-j*2,104+j*6)
  stroke(c,ink,2,24,129,58,129)
  oval(c,ink,29,131,2)
  oval(c,ink,55,131,2)
}

function pole(c,x,y,h) {
  turn(c,x,y)
  rect(c,paper,-6,0,12,h)
  c.save()
  c.beginPath()
  c.rect(-6,0,12,h)
  c.clip()
  for(let j=0;j<10;j++) stroke(c,j%2?rose:'#2a4b84',4.5,-9,j*9+6,10,j*9-7)
  c.restore()
  rect(c,'#fffce16b',-4,0,2.4,h)
  for(const u of [0,h]) {
    oval(c,ink,0,u,7.6,3.1)
    rect(c,chrome,-6.5,u-1.5,13,2.8)
    rect(c,pearl,-4,u-1.5,2,2)
  }
  oval(c,paper,0,-8,6)
  glow(c,0,-8,13,'#ffd18080')
  c.restore()
}

function mirror(c,x,y,w,h) {
  rect(c,ink,x-2,y-2,w+4,h+5)
  rect(c,fade(c,x,y,x+w,y+h,'#857482','#d5b990','#555973'),x,y,w,h)
  frame(c,chrome,x-1,y-1,w+2,h+2,1.26)
  plane(c,'#ffffff3b',x+w*.72,y,x+w*.87,y,x+w*.29,y+h,x+w*.18,y+h)
  for(let k=0;k<4;k++) oval(c,paper,x+1,y+h*(.2*k+.18),1.5)
}

function chair(c,x,y) {
  rect(c,'#2f2338',x-5,y-25,10,26)
  rect(c,steel,x-4,y-25,7,25)
  oval(c,ink,x,y,17,3.4)
  oval(c,chrome,x,y-1,15,2.5)
  rect(c,ink,x-15,y-27,32,8)
  rect(c,leather,x-15,y-28,32,6)
  rect(c,ink,x-16,y-50,8,29)
  rect(c,leather,x-15,y-49,5.8,26)
  stroke(c,paper,1.65,x-13,y-27,x-9,y-35,x+13,y-35,x+15,y-26)
  rect(c,ink,x-8,y-37,22,2.4)
  stroke(c,ink,1.7,x+11,y-20,x+19,y-10,x+24,y-10)
  rect(c,chrome,x+16,y-11,11,1.3)
}

function trim(c,r) {
  mirror(c,33,30,39,47)
  mirror(c,96,30,39,47)
  desk(c,9,79,146,36,'#4a3343',chrome)
  for(let j=0;j<5;j++) bottle(c,22+8*j,78,10+r()*4,4,paint[j])
  chair(c,93,126)
  neighbor(c,12,60,51,1.02,1,'cut')
  neighbor(c,8,88,67,.94,1,'seated')
  cut(c,'#b2a4a4','M85 81 L94 81 Q99 93 113 98 L114 113 73 110 76 88Z')
  plane(c,'#785d68',75,92,86,98,91,111,73,110)
  stroke(c,ink,1,85,81,95,81)
  stroke(c,pearl,.9,85,85,100,99,110,101)
  pole(c,137,49,43)
}

function cuts(c,r) {
  rect(c,'#774237',0,65,160,56)
  mirror(c,46,27,66,54)
  for(const x of [19,128]) {
    rect(c,'#54273c',x,31,13,78)
    for(let j=0;j<5;j++) {
      bottle(c,x+4,44+13*j,9,3.6,rose)
      bottle(c,x+9,44+13*j,7,3.6,sky)
      rect(c,chrome,x,44+13*j,13,1)
    }
  }
  desk(c,35,82,90,33,'#9e493b',chrome)
  for(let j=0;j<6;j++) bottle(c,47+j*11,81,8+r()*5,4,paint[j])
  chair(c,77,126)
  pole(c,35,42,53)
  type(c,'SHAVE',80,49,42,10,paper,{weight:1.6,arch:1.7,shadow:plum})
  label(c,paper,'&  TRIM',80,61,30,5.4)
}

function painting(c,x,y,w,h,alt=false) {
  turn(c,x,y,0,w/50,h/60)
  rect(c,ink,-1,-1,52,62)
  rect(c,paper,0,0,50,60)
  rect(c,fade(c,0,0,0,60,alt?'#40537b':'#765686','#f67e57','#ffdd90'),2,2,46,56)
  oval(c,'#ffe0a1',35,24,8)
  if(!alt) {
    rect(c,'#8b4251',4,21,5.5,20)
    rect(c,'#8b4251',12,27,13,22)
    rect(c,'#8b4251',15,24,7,6)
    stroke(c,plum,.7,17,24,17,17)
    plane(c,'#a4443f',2,36,16,27,26,36,33,34,48,40,48,58,2,58)
    for(let j=0;j<6;j++) {
      const u=2+8*j,t=31+Math.sin(j*7)*7
      rect(c,j%2?'#394365':plum,u,t,7.5,58-t)
      for(let k=0;k<2;k++) rect(c,gold,u+1,t+3+4*k,1.5,2)
    }
    plane(c,pine,2,43,18,40,21,58,2,58)
    stroke(c,sky,1.12,25,55,45,50)
  } else {
    plane(c,pine,3,32,19,27,47,42,47,58,3,58)
    plane(c,sky,3,43,35,42,47,54,47,58,3,58)
    stroke(c,paper,1.3,6,52,34,51)
  }
  c.restore()
}

function easel(c,r) {
  paintings(c,r,19,36,49,37,2)
  pendant(c,93,27,.78)
  desk(c,10,102,61,35,'#72524e',gold)
  mug(c,48,102,1,sky)
  for(let j=0;j<5;j++) stroke(c,j%2?paper:rose,1.3,49,96,38+j*5,74+r()*6)
  for(const x of [76,136]) stroke(c,clay,4,106,35,x,132)
  stroke(c,gold,1.1,107,35,137,132)
  rect(c,'#ad6d4b',104,32,4,76)
  painting(c,81,42,48,58)
  rect(c,clay,73,100,63,4.3)
  rect(c,gold,73,100,63,1.2)
  oval(c,ink,50,110,17,4)
  oval(c,'#905942',50,108,16,3)
  for(const x of [38,60]) stroke(c,ink,3,x,110,x+(x-49)*.5,139)
  oval(c,'#b99366',50,106,11,2.6)
  for(let j=0;j<4;j++) oval(c,[rose,gold,sky,plum][j],43+j*4.5,105,1.9,1.15)
}

function vase(c,x,y,s,col) {
  turn(c,x,y,0,s)
  cut(c,col,'M-7 0 Q-15 -10 -8 -15 Q-1 -21 -5 -25 H5 Q1 -21 8 -15 Q15 -8 7 0Z')
  cut(c,'#ffdda68f','M-8 -3 Q-13 -13 -3 -17 Q-8 -9 -5 -3Z')
  rect(c,paper,-5,-25,10,1.1)
  c.restore()
}

function atelier(c,r) {
  pendant(c,32,29,.9)
  pendant(c,108,29,.9)
  painting(c,25,39,30,36,true)
  paintings(c,r,75,41,71,28,2)
  for(const x of [18,57,96,131]) {
    const h=24+Math.abs(Math.sin(x*2.3))*27
    rect(c,'#3b3042',x-14,119-h,30,h)
    rect(c,'#765355',x-13,120-h,22,h-2)
    rect(c,'#ad785d',x-14,119-h,30,2)
    vase(c,x,119-h,.8+r()*.43,paint[Math.floor(r()*7)])
  }
  rect(c,ink,4,120,152,2.6)
}

function pegs(c,r) {
  rect(c,'#512e38',9,31,142,62)
  rect(c,'#ab714c',12,33,136,57)
  for(let j=0;j<7;j++) for(let i=0;i<16;i++) rect(c,'#66363f',15+8.5*i,37+8*j,1.4,1.35)
  for(let i=0;i<11;i++) {
    const x=24+i*11
    const y=42+r()*4
    const h=23+r()*15
    stroke(c,ink,4,x,y,x+1,y+h)
    stroke(c,i%2 ? '#ce493a' : '#e19f53',2.6,x,y+h*.47,x+1,y+h)
    if(i%3) {
      oval(c,steel,x,y,4.8)
      oval(c,plum,x,y-1,2.5)
      rect(c,'#d78f5a',x-1,y-6,2.5,4)
    } else {
      rect(c,ink,x-4,y-5,8,13)
      rect(c,paper,x-3,y-4,6,7)
      rect(c,chrome,x-3,y+4,6,3)
    }
  }
}

function cans(c,r,x,y,count) {
  for(let i=0;i<count;i++) {
    const u=x+15*i,col=paint[Math.floor(r()*paint.length)]
    rect(c,ink,u-7,y-16,14,16)
    rect(c,col,u-6,y-15,12,14)
    rect(c,paper,u-7,y-16,14,1.3)
    rect(c,chrome,u-7,y-2,14,1)
    rect(c,paper,u-4,y-11,8,6)
    rect(c,plum,u-3,y-9,6,1.1)
    stroke(c,steel,.8,u-7,y-11,u-7,y-4,u+5,y-4,u+7,y-9)
  }
}

function brushed(c,r) {
  pegs(c,r)
  tube(c,31,26,107)
  desk(c,4,114,152,30,'#654038',sky)
  cans(c,r,17,112,9)
  cans(c,r,32,96,4)
  note(c,92,69,41,30,'PAINT',gold,ink,-.17)
}

function key(c,x,y,s,col) {
  turn(c,x,y,-.37,s)
  oval(c,col,0,0,4.4)
  oval(c,ink,0,0,2)
  rect(c,col,-1,3,2.2,13)
  rect(c,col,0,14,5,2.2)
  rect(c,col,0,10,4,2)
  c.restore()
}

function locks(c,r) {
  rect(c,'#593849',15,29,129,69)
  for(let j=0;j<3;j++) for(let i=0;i<9;i++) key(c,22+14*i,39+19*j,.82,j%2 ? chrome : gold)
  neighbor(c,9,96,58,.91,-1,'serve')
  desk(c,8,94,143,43,'#364955',sky)
  rect(c,iron,44,78,23,14)
  rect(c,steel,48,83,31,8)
  rect(c,ink,68,77,4,13)
  oval(c,rose,70,78,2.4)
  rect(c,steel,50,67,4,15)
  oval(c,ink,54,67,9)
  oval(c,chrome,54,67,7)
  oval(c,plum,54,67,3)
  key(c,27,105,1.04,gold)
  type(c,'KEYS CUT',83,111,77,10,paper,{weight:2.15})
  cans(c,r,124,93,2)
}

const iron='#3a283a'

function tools(c,r) {
  // A wall of bins for small parts and notions.
  rect(c,iron,18,23,118,65)
  for(let j=0;j<5;j++) for(let k=0;k<6;k++) {
    const x=21+k*19,y=26+j*12
    rect(c,r()<.5?'#8c5344':'#78433c',x,y,17,10)
    rect(c,'#efad796d',x,y,17,1.3)
    rect(c,ink,x+3,y+3,11,5)
    rect(c,'#d8ad7d',x+4,y+4,9,2)
  }
  pendant(c,52,34,1.2,pine)
  rect(c,'#45344754',6,33,147,65)
  desk(c,6,101,148,43,'#435465',chrome)
  counterLight(c,105,101,.89)
  mug(c,126,100,.76)
  for(let j=0;j<4;j++) {
    const x=31+j*9,y=82+r()*6
    rect(c,paint[j],x,y,7,100-y)
    rect(c,paper,x-1,y-1,9,1.6)
    rect(c,ink,x-1,99,9,1.6)
    rect(c,chrome,x,y+5,7,1)
  }
}

export const workshops={
  14:ride,15:spokes,20:wash,21:folding,24:trim,25:cuts,26:easel,27:atelier,28:brushed,29:locks,33:tools
}
