import {ink,pine,paper,pearl,sky,gold,rect,stroke,oval,cut,turn,frame,fade,plane,glow} from './ink.js'
import {desk,plant,counterLight,tube} from './stage.js'
import {neighbor} from './neighbors.js'

const brass='#c0824d', amber='#f7a856', iron='#30263c', shade='#513046'

function pillar(c,x,w=17) {
  turn(c,x,0,0,w/16,1)
  rect(c,ink,-10,0,20,122)
  rect(c,fade(c,-8,0,8,0,'#593344','#b77552','#78413b','#311f36'),-8,0,16,120)
  for(let j=-2;j<=2;j++) rect(c,'#48233998',j*3,19,1,85)
  rect(c,paper,-6.5,21,.85,82)
  for(let j=0;j<3;j++) {
    rect(c,brass,-10+j,10+j*3,20-2*j,2.2)
    rect(c,brass,-8-j,104+j*3,16+2*j,2.3)
  }
  rect(c,'#382234',-11,113,22,9)
  rect(c,'#f9a354',-11,113,22,1.5)
  c.restore()
}

function band(c) {
  rect(c,'#5e2731',0,82,160,41)
  for(let x=3;x<145;x+=18) {
    frame(c,ink,x,87,16,25,1.5)
    rect(c,'#e7a063',x+1,87,14,.86)
  }
  rect(c,brass,0,81,160,3)
  rect(c,paper,6,81,132,.82)
  rect(c,'#41203b',0,111,160,4)
}

function sconce(c,x,y,s=1) {
  turn(c,x,y,0,s)
  glow(c,0,-3,42,'#ff952eb4')
  plane(c,iron,-5,3,-7,-12,7,-12,5,3,0,13)
  plane(c,brass,-3,3,3,3,0,12)
  for(let j=-1;j<=1;j++) {
    const h=j===0 ? 24 : 17
    rect(c,j===0 ? pearl : '#ffbe59',j*4-1.7,2-h,3.3,h)
  }
  rect(c,brass,-7,2,14,1.8)
  c.restore()
}

function inlay(c) {
  plane(c,fade(c,0,101,0,140,'#aa5851','#49283a'),0,114,160,114,160,140,0,140)
  for(let j=-5;j<=5;j++) stroke(c,'#e0a46866',.94,78+14*j,114,78+33*j,140)
  for(const y of [120,132]) rect(c,'#47243d9a',0,y,160,1.2)
}

function hotel(c,r) {
  band(c)
  inlay(c)
  pillar(c,18)
  pillar(c,140)
  rect(c,'#66303d',42,27,77,49)
  for(let i=0;i<11;i++) {
    const x=44+i*6.7
    const h=22+20*Math.abs(Math.cos(i*.62))
    rect(c,ink,x,74-h,5.6,h)
    rect(c,amber,x,74-h,1.8,h)
    if(i%2) rect(c,gold,x+2,78-h,2,h-6)
  }
  frame(c,brass,42,27,77,49,2)
  sconce(c,18,55,.95)
  sconce(c,140,55,.95)
  neighbor(c,5,68,64,.63,1,'wait')
  desk(c,33,94,92,27,'#703343',amber)
  stroke(c,brass,1.38,42,98,44,117,115,117,117,98)
  counterLight(c,108,93,.95)
  oval(c,ink,46,93,4,1)
  oval(c,paper,46,91,2.1,1.72)
  plant(c,r,14,128,1.38,brass)
}

function staircase(c,r) {
  band(c)
  inlay(c)
  pillar(c,21)
  pillar(c,137)
  sconce(c,20,56)
  sconce(c,136,56)
  rect(c,'#472238',42,35,76,64)
  rect(c,'#8f473f',46,39,68,62)
  for(let j=0;j<12;j++) {
    const y=54+j*6,x=58-2.5*j
    rect(c,ink,x,y,160-2*x,6)
    rect(c,'#a83b3b',x+8,y+1,144-2*x,5)
    rect(c,'#db8156',x,y,160-2*x,1.5)
  }
  for(const d of [-1,1]) {
    for(let j=0;j<11;j++) {
      const x=80+d*(22+j*2.5)
      rect(c,iron,x-1,34+j*6,2,21)
      rect(c,'#f49f58',x-.46,34+j*6,.65,21)
    }
    stroke(c,'#522536',4,80+d*22,34,80+d*49,99)
    stroke(c,gold,1.3,80+d*22,34,80+d*49,99)
    oval(c,gold,80+d*49,96,3.7)
  }
}

function lamp(c,r) {
  band(c)
  inlay(c)
  pillar(c,31,19)
  pillar(c,129,19)
  for(let j=-3;j<=3;j++) {
    stroke(c,iron,1,80+j*8,0,80+j*8,27)
    const h=63-Math.abs(j)*8
    rect(c,brass,76+j*8,26,8,h-23)
    rect(c,j%2 ? '#ffbd66' : paper,77+j*8,27,6,h-27)
    rect(c,pearl,78+j*8,28,1,h-30)
  }
  glow(c,80,52,43,'#fec85198')
  for(let j=0;j<3;j++) stroke(c,brass,2,47,31+j*8,80,49+j*8,113,31+j*8)
  plant(c,r,53,121,1.5,brass)
  plant(c,r,107,121,1.5,brass)
}

function canopy(c) {
  rect(c,'#171d39',0,0,160,25)
  rect(c,'#49576a',19,24,124,8)
  for(let j=-3;j<=3;j++) stroke(c,'#717884',1.2,80+32*j,0,80+16*j,31)
  for(const y of [9,17,30]) rect(c,paper,22,y,113,1.6)
  rect(c,'#2d344e',14,81,132,33)
  rect(c,'#718182',15,81,130,1.4)
  rect(c,'#141d3b',0,113,160,2)
}

function frontDesk(c,r) {
  canopy(c)
  rect(c,'#363142',20,36,45,60)
  rect(c,'#b07c60',22,38,20,55)
  rect(c,'#866369',43,38,20,55)
  rect(c,paper,38,41,10,1.2)
  plant(c,r,122,111,1.7,shade)
  neighbor(c,7,83,63,.64,-1,'phone')
  desk(c,23,93,93,26,'#283453',paper)
  rect(c,'#64848a',27,100,87,15)
  rect(c,'#203043',34,73,27,16)
  rect(c,'#566265',35,74,25,1)
  rect(c,ink,44,88,7,5)
  rect(c,sky,53,86,2,1)
  rect(c,pearl,31,101,79,1.2)
}

function lounge(c,r) {
  canopy(c)
  rect(c,'#3a334c',40,41,79,39)
  rect(c,'#b36d54',43,44,73,33)
  oval(c,gold,74,61,15)
  plane(c,pine,45,57,70,60,82,47,97,54,116,75)
  rect(c,'#cd553f',71,63,43,7)
  plane(c,'#543043',56,46,79,55,78,74,72,65)
  frame(c,paper,43,44,73,33,.75)
  for(const x of [41,109]) {
    rect(c,'#252332',x-20,87,44,22)
    rect(c,'#6c3845',x-16,86,36,21)
    rect(c,'#ad654e',x-18,86,38,2)
    rect(c,'#291f33',x-16,102,38,6)
    for(const d of [-1,1]) rect(c,ink,x+16*d,108,3,8)
  }
  rect(c,ink,59,103,32,3)
  rect(c,'#efa05c',58,103,32,1)
  rect(c,ink,74,105,3,12)
  plant(c,r,76,102,.47)
  plant(c,r,135,114,1.51)
}

function elevators(c,r) {
  canopy(c)
  for(const x of [17,90]) {
    rect(c,iron,x,35,53,81)
    rect(c,fade(c,x,0,x+52,0,'#544458','#bb957c','#655963','#d6aa7d','#6b5769'),x+2,40,49,74)
    rect(c,ink,x+26,40,1.4,74)
    plane(c,'#ffe8b958',x+3,59,x+50,44,x+50,47,x+3,65)
    rect(c,ink,x+15,39,23,4)
    plane(c,gold,x+23,42,x+26,39,x+29,42)
  }
  rect(c,pine,76,68,8,13)
  oval(c,gold,80,73,1.7)
  oval(c,'#668a96',80,77,1.5)
  rect(c,brass,16,114,128,2)
  plane(c,'#b58d5f4d',17,117,65,117,40,140,-21,140)
  plane(c,'#ead07b40',94,117,137,117,160,140,105,140)
}

function cargo(c,r) {
  for(let j=0;j<3;j++) tube(c,8+j*55,24,41)
  for (let k=0;k<3;k++) {
    const y=71+k*24
    for(let j=0;j<7;j++) {
      const w=14+r()*5,h=9+r()*13,x=8+j*20
      rect(c,'#442d3b',x,y-h,w,h)
      rect(c,r()<.4?'#98654c':'#a3785f',x+1,y-h,w-3,h-1)
      rect(c,'#f6b17776',x+6,y-h,4,h)
      if(r()<.5) rect(c,paper,x+9,y-h+4,6,4)
    }
    rect(c,ink,0,y,160,3)
    rect(c,'#b67148',0,y,160,1.4)
  }
  stroke(c,ink,4,6,120,75,15)
  stroke(c,ink,4,159,120,89,15)
  rect(c,iron,79,0,4,120)
}

function shop(c,r) {
  tube(c,32,32,86)
  for(let j=0;j<2;j++) {
    const x=32+j*81
    rect(c,ink,x-8,7,16,103)
    rect(c,'#a8674b',x,12,1.5,92)
    oval(c,'#4b4152',x+7,55,16)
    oval(c,'#28243e',x+7,55,11)
    oval(c,'#c58351',x+7,55,4)
    rect(c,'#5d4951',x-10,77,29,12)
    rect(c,amber,x-8,80,12,1.7)
    rect(c,'#ca815b',x+14,11,2,96)
  }
  neighbor(c,9,70,63,.72,1,'serve')
  desk(c,3,99,154,47,'#2b3b53','#b06a49')
  rect(c,steel,77,92,32,7)
}

const steel='#686578'

function vents(c,r) {
  rect(c,'#585464',0,0,160,140)
  for(const x of [42,118]) {
    rect(c,ink,x-34,27,68,72)
    oval(c,'#4d4a56',x,63,32)
    turn(c,x,63,x*.06)
    for(let j=0;j<5;j++) {
      cut(c,'#252638','M-1 -4 Q-19 -22 -1 -31 L7 -29 Q11 -21 3 -2Z')
      c.rotate(2*Math.PI/5)
    }
    oval(c,ink,0,0,7)
    oval(c,brass,0,0,2)
    c.restore()
  }
  for(let y=12;y<135;y+=8) {
    rect(c,'#1d203ba9',0,y,160,3.6)
    rect(c,'#bca38b8a',0,y,160,.8)
  }
  rect(c,'#292138',79,0,5,140)
  for(let j=0;j<46;j++) rect(c,'#fc956922',r()*160,r()*126,r()*2.2,9+r()*20)
}

const panels=[hotel,staircase,lamp,frontDesk,lounge,elevators,null,null,null,cargo,shop,vents]

function slatted(c,i,r) {
  const metal=i===40?'#556678':i===41?'#785857':'#376465'
  rect(c,fade(c,0,0,28,140,iron,metal,metal,'#413948'),0,0,160,140)
  for(let y=0;y<140;y+=5) {
    rect(c,'#211d338c',0,y,160,1.35)
    rect(c,'#c5987564',0,y+1.5,160,.7)
    rect(c,'#fae1c54f',r()*124,y+1.7,r()*35,.6)
  }
  if(i===41) {
    for(const x of [14,60,106]) {
      rect(c,ink,x,35,39,13)
      rect(c,fade(c,0,37,0,46,'#3c3448','#b3674d'),x+1.7,36.5,35.6,9.5)
      rect(c,iron,x+18,36,1.5,10)
      rect(c,gold,x+5,41,6,1.4)
      stroke(c,'#ffcca2',.7,x,47,x+39,47)
    }
  }
  if(i===42) {
    // Old loading stripes, mostly rubbed off.
    for(let j=0;j<6;j++) {
      const x=10+j*23
      plane(c,'#efa15070',x,105,x+11,105,x+22,119,x+11,119)
    }
    rect(c,'#8c573e86',89,20,49,68)
    rect(c,'#6b565693',93,20,42,66)
    for(let j=0;j<13;j++) rect(c,'#23234078',90,24+j*5,47,1.33)
    rect(c,'#675360a8',95,28,38,32)
  }
  if(i===40) {
    turn(c,35,89,-.11)
    const tags='M-8 5 Q-2 -15 5 -14 L1 4 Q7 -11 12 -9 L8 -1 Q13 -14 17 -11 Q20 -6 10 3 M16 3 L21 -7 21 1 L30 -10 Q38 -12 30 -5 L25 0 35 -3 M24 -13 L27 -18 M-10 12 Q21 3 37 8'
    cut(c,'#331331d0',tags,4.7)
    cut(c,'#b8aec295',tags,2.2)
    c.restore()
    rect(c,'#d3af72b3',120,72,13,10)
    rect(c,'#753d47',121,74,11,3)
    rect(c,ink,123,79,6,1)
  }
  for(let k=0;k<112;k++) {
    const y=r()*137
    rect(c,r()>.3?'#2d152d42':'#f2c28b61',r()*160,y,r()*1.4+.5,r()*14)
  }
  for(const x of [4,149]) {
    rect(c,iron,x,0,7,140)
    rect(c,steel,x+2,0,1,138)
    rect(c,'#c68869',x+5,0,.86,136)
    for(let y=14;y<135;y+=24) oval(c,'#debb92',x+3,y,1)
  }
  rect(c,'#252139',5,129,150,10)
  rect(c,steel,8,128,145,1)
  rect(c,brass,73,128,14,7)
  rect(c,ink,75,130,10,3)
  rect(c,fade(c,0,0,0,36,'#1e152bc7','#23172b00'),0,0,160,37)
}

export function hall(c,i,r) {
  if(i>=40 && i<=42) slatted(c,i,r)
  else panels[i-34](c,r)
}
