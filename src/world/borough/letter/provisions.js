import {ink,pine,paper,pearl,rose,sky,gold,plum,rect,stroke,oval,cut,turn,frame,label,fade,plane,leaf,glow} from './ink.js'
import {type} from './paintedType.js'
import {neighbor} from './neighbors.js'
import {pendant,tube,paintings,desk,note,mug,bottle,bottles,counterLight,plant} from './stage.js'

function chalk(c,r,x,y,w,h,title) {
  rect(c,'#38203891',x+2,y+2,w,h)
  rect(c,'#87544f',x,y,w,h)
  rect(c,'#23323c',x+2,y+2,w-4,h-4)
  label(c,paper,title,x+w*.5,y+7,w*.69,4.2,'italic bold 20px serif')
  for(let v=y+12;v<y+h-3;v+=3.4) {
    rect(c,paper,x+5,v,w*(.24+.28*r()),.68)
    rect(c,gold,x+w-11,v,4+r()*2,.8)
  }
}

function bell(c,x,y) {
  stroke(c,ink,1,x,0,x,y)
  oval(c,'#8e3c3d',x,y,10.5)
  oval(c,paper,x,y,8.7)
  for(let j=0;j<12;j++) {
    const a=Math.PI*j/6
    oval(c,plum,x+Math.cos(a)*7,y+Math.sin(a)*7,j%3===0?.85:.42)
  }
  stroke(c,ink,1,x-3.5,y-3,x,y,x+4,y-2)
}

function fruit(c,r,x,y,w,color,light) {
  plane(c,'#3d2436',x-3,y+4,x+1,y-9,x+w-1,y-9,x+w+3,y+4,x+w,y+18,x,y+18)
  for(let row=0;row<3;row++) {
    const n=Math.floor(w/7)-2+row
    for(let j=0;j<n;j++) {
      const u=x+4+w*(j/n)+r()*1.5+(2-row)*2,v=y+row*5-r()*4-5
      oval(c,color,u,v,3.9,3.5)
      oval(c,light,u-1.4,v-1.3,1.8,1.1,-.3)
      if(r()>.63) leaf(c,'#688146',u,v-2,2.4,3,3)
    }
  }
  rect(c,fade(c,x,y,x+w,y,'#824945','#d59052','#6a3942'),x-2,y+6,w+4,11)
  rect(c,ink,x,y+11,w,1.4)
  rect(c,'#ffd19c',x-1,y+6,w,1.3)
  rect(c,'#76403a',x+3,y+6,3,11)
  rect(c,'#76403a',x+w-7,y+6,3,11)
}

function market(c,r) {
  tube(c,14,29,57)
  tube(c,97,29,45)
  bottles(c,r,19,72,125,17)
  bottles(c,r,15,91,133,24)
  plant(c,r,127,98,1.25)
  plant(c,r,144,100,1.14)
  desk(c,1,102,159,48,plum,rose)
  fruit(c,r,4,87,38,'#a43835',rose)
  fruit(c,r,49,87,44,'#e5ac45',paper)
  fruit(c,r,96,93,42,'#70485d','#cca57e')
  fruit(c,r,4,109,53,'#d94131','#f8a155')
  fruit(c,r,62,109,48,'#ee7e28','#ffda5f')
  fruit(c,r,116,109,44,'#7f964a','#e2df6d')
  turn(c,101,45,-.076)
  stroke(c,ink,.8,-22,-6,-20,-61)
  stroke(c,ink,.8,23,-5,24,-61)
  rect(c,fade(c,0,-13,0,13,'#d34230','#b13639'),-32,-14,64,28)
  frame(c,paper,-30,-12,60,24,.9)
  type(c,'APPLES',0,-5.6,47,8,pearl,{weight:2.3})
  label(c,gold,'2 lb   $3',0,4.5,34,9,'italic bold 20px serif')
  c.restore()
  note(c,25,71,16,11,'$3',paper,ink,-.1)
  note(c,83,100,19,11,'99¢',gold,ink,.04)
}

function scales(c,r) {
  pendant(c,27,33,.77)
  pendant(c,90,34,.66)
  chalk(c,r,102,28,39,43,'Today')
  for(let j=0;j<3;j++) {
    const x=11+j*16
    stroke(c,'#75635f',1,x,0,x,14+9*(j%2))
    for(let k=0;k<4;k++) {
      oval(c,k===1 ? gold : '#b83f38',x+3*Math.sin(k*2),15+k*5+9*(j%2),2.5,3.9,.51*Math.cos(k))
    }
  }
  neighbor(c,11,97,64,.69,-1,'serve')
  desk(c,19,94,130,52,'#77383e',warmMetal)
  // Dial scale, steel pan and a brown lunch sack.
  rect(c,'#825755',54,88,23,6)
  rect(c,ink,58,89,15,2.5)
  rect(c,'#8d6760',63,65,4,24)
  oval(c,'#5e4b50',65,77,12)
  oval(c,paper,65,77,9.8)
  stroke(c,rose,1.3,65,78,60,71)
  for(let j=0;j<9;j++) oval(c,ink,65+8*Math.cos(j*.68),77+8*Math.sin(j*.68),.68)
  label(c,ink,'lb',65,81,4,2.8,'bold 20px serif')
  cut(c,'#563848','M45 60 Q65 71 85 60Z')
  oval(c,'#d98b55',65,60,20,1.6)
  oval(c,'#d4442f',61,58,4)
  oval(c,'#dd5848',70,57,4.5)
  plane(c,'#c98d50',108,92,106,66,111,69,117,66,124,67,126,92)
  plane(c,'#743d3c',119,92,122,69,126,67,130,92)
  plant(c,r,33,101,1.42,'#763d3b',true)
  fruit(c,r,4,112,48,'#839646','#d5da5e')
  fruit(c,r,56,116,45,'#932f39',rose)
  note(c,130,104,23,29,'FARM',paper,rust,-.075)
}

const rust='#a93833', warmMetal='#d18c62'

function coffee(c,r) {
  chalk(c,r,39,31,48,32,'Roast')
  bottles(c,r,92,60,51,7)
  pendant(c,28,35,.92)
  pendant(c,124,35,.92)
  neighbor(c,4,92,54,.87,-1,'pour')
  desk(c,8,90,146,49,'#66404b',gold)
  // Two-group espresso machine, cups above and copper boiler face.
  rect(c,ink,15,64,48,26)
  rect(c,fade(c,14,0,62,0,'#7f4b4a','#fb9b66','#b44d38','#663f4d'),14,66,50,11)
  rect(c,paper,14,66,50,1.4)
  rect(c,warmMetal,17,86,44,2.3)
  for(let j=0;j<4;j++) mug(c,21+j*11,64,.73)
  for(const x of [26,42]) {
    oval(c,paper,x,71,2)
    rect(c,'#ddbd92',x-2,77,4,2)
    mug(c,x+1,86,.82,pearl)
  }
  rect(c,ink,52,78,2,5)
  mug(c,117,90,1.2)
  plant(c,r,140,94,.98,'#4f5c61')
  label(c,pearl,'ROASTERY',77,104,63,5.8,'bold 20px serif')
  stroke(c,gold,.84,34,104,42,104)
  stroke(c,gold,.84,112,104,120,104)
  stools(c,[40,119],120)
}

function stools(c,xs,y) {
  for(const x of xs) {
    stroke(c,ink,3,x-12,148,x-7,y,x+7,y,x+12,148)
    stroke(c,'#dbb489',1,x-11,146,x-6,y,x+5,y,x+11,146)
    oval(c,ink,x,y,14,3.6)
    oval(c,'#983139',x,y-2.2,14,2.7)
    oval(c,'#f7995a',x-5,y-3,5.3,.62)
  }
}

function reading(c,r) {
  paintings(c,r,22,42,73,20,3)
  pendant(c,108,35,1.2,'#542939')
  rect(c,'#74363f',0,78,160,17)
  rect(c,'#4e253d',0,83,160,57)
  for(let i=0;i<12;i++) {
    rect(c,plum,i*14,83,1,22)
    oval(c,'#96514b',i*14+6,91,1.5)
  }
  rect(c,'#362538',32,116,37,24)
  oval(c,leather,51,117,22,3.9)
  neighbor(c,5,58,66,.95,1,'read')
  table(c,103,107,57)
  mug(c,99,105)
  plant(c,r,126,105,.57)
  note(c,129,69,22,27,'MUSIC',gold,plum,.073)
  plant(c,r,8,123,1.81)
}

function table(c,x,y,w) {
  rect(c,ink,x-3,y,6,40)
  rect(c,warmMetal,x-1.8,y,1.2,38)
  oval(c,ink,x,y+2,w*.5,4.5)
  oval(c,'#c7886c',x,y,w*.5,3.8)
  rect(c,paper,x-w*.39,y,w*.76,1)
}

function cake(c,x,y,w,col,icing) {
  turn(c,x,y,0,w/32)
  oval(c,ink,0,1,19,2.6)
  oval(c,paper,0,0,18,2)
  rect(c,col,-15,-12,30,12)
  rect(c,icing,-15,-5,30,1.6)
  oval(c,icing,0,-12,15,2.5)
  for(let j=0;j<6;j++) {
    const u=j*5-12.5
    oval(c,icing,u,-10,2.5,1.7)
    oval(c,j%2 ? rose : rust,u,-13.5,1.6)
  }
  c.restore()
}

function dessert(c,r) {
  pendant(c,38,38,.75,'#9b3c42')
  pendant(c,118,38,.75,'#9b3c42')
  paintings(c,r,58,41,48,22,2)
  neighbor(c,0,33,59,.71,1,'serve')
  desk(c,0,78,160,68,'#6f3346',paper)
  rect(c,fade(c,0,82,0,131,'#48213e','#99383e','#321d35'),7,83,146,48)
  for(let row=0;row<2;row++) {
    const y=103+23*row
    for(let j=0;j<4;j++) {
      const x=24+36*j
      cake(c,x,y,23+r()*6,j%2?rust:'#85514f',j===row?paper:'#e9ac70')
    }
    rect(c,gold,9,y+2,141,1.6)
    rect(c,ink,9,y+4,141,1.7)
  }
  plane(c,'#ffe6cc33',83,82,115,82,87,131,64,131)
  rect(c,warmMetal,78,79,2,54)
  cake(c,104,77,35,'#b35147',paper)
  cake(c,104,64,22,'#b35147',paper)
  stroke(c,gold,1.4,99,52,99,45)
  stroke(c,gold,1.4,108,52,108,45)
  note(c,52,65,22,13,'CAKES',paper,rust,-.06)
}

function rolls(c,r) {
  tube(c,88,31,42)
  for(const y of [74,87,100]) {
    rect(c,'#622f36',53,y,93,3)
    for(let j=0;j<8;j++) {
      const x=60+j*11
      if(j===2 && y===87 || j===7 && y===74) continue
      oval(c,'#d66c34',x,y-3.8,4+r()*1.2,3.8)
      oval(c,'#ffc26c',x-1,y-4.9,3.2,2.25)
    }
    rect(c,'#deb97c',54,y,88,1)
  }
  desk(c,6,106,149,40,'#8d533e')
  for(let j=0;j<7;j++) {
    turn(c,24+6.1*j,108,(j-3)*.19+r()*.07)
    const h=37+r()*29
    oval(c,'#a54c2e',0,-h*.5,4.1,h*.5)
    oval(c,gold,-1,-h*.55,3,h*.4)
    for(let k=0;k<4;k++) stroke(c,'#a74d3a',1.2,-3,-h*.84+k*6,2,-h*.84+k*6-3)
    c.restore()
  }
  plane(c,'#8d5335',9,89,71,89,64,125,18,125)
  for(let j=0;j<7;j++) stroke(c,'#cf8142',2.6,13+j,91+j*5,69-j,91+j*5)
  stroke(c,paper,1.4,9,89,71,89)
  note(c,24,100,36,19,'$2.50',paper,ink,-.045)
  type(c,'BREAD',108,47,64,12,paper,{arch:1.4,shadow:plum})
  label(c,gold,'FRESH  DAILY',108,58,43,4.6)
  plane(c,'#d5a371',78,110,132,110,136,114,74,114)
  oval(c,'#532738',104,110,21,2)
  oval(c,'#efac52',104,105,18,6.5)
  for(let j=0;j<3;j++) stroke(c,'#a75a38',2.5,93+j*8,105,99+j*8,100)
}

const leather='#a43b43'

function diner(c,r) {
  rect(c,'#884345',0,59,160,51)
  paintings(c,r,43,35,72,22,3)
  rect(c,'#ed8d5e',0,59,160,2)
  rect(c,'#413045',0,65,160,4)
  pendant(c,78,42,.96)
  for(const x of [0,126]) {
    rect(c,ink,x,75,34,62)
    rect(c,leather,x+2,75,30,54)
    rect(c,paper,x,76,33,2.4)
    for(let j=0;j<4;j++) rect(c,'#d14a48',x+5+j*7,79,1.6,45)
  }
  for(const x of [0,103]) {
    rect(c,'#302139',x,116,57,26)
    rect(c,leather,x,114,57,9)
    rect(c,'#f38a56',x,114,57,1.3)
  }
  neighbor(c,8,41,63,.92,1,'coffee')
  neighbor(c,13,121,67,.87,-1,'seated')
  table(c,82,103,62)
  mug(c,104,101,.83)
  bottle(c,92,101,11,4,rose)
  bottle(c,86,101,11,4,gold)
  oval(c,paper,70,101,12,1.4)
  oval(c,'#f7a644',71,99,8,2)
  cut(c,pearl,'M56 67 Q54 62 57 60',.67)
}

function booth(c,r) {
  bell(c,104,47)
  tube(c,34,33,48)
  rect(c,'#5f363f',13,57,72,34)
  rect(c,warmMetal,11,55,78,2.3)
  bottles(c,r,24,75,48,8)
  neighbor(c,9,96,58,.85,-1,'serve')
  desk(c,0,94,159,53,'#95333e',paper)
  for(let j=0;j<5;j++) mug(c,19+j*7,93,.68)
  stools(c,[25,79,134],114)
  note(c,116,77,21,17,'PIE',gold,rust,-.11)
  // A little gas tube, hung on wire just behind the glass.
  for (const x of [28,74]) stroke(c,ink,.7,x,0,x,26)
  rect(c,'#251632cd',15,24,72,27)
  frame(c,'#3fa5bb',17,26,68,23,1.5)
  glow(c,53,38,42,'#f5406454')
  type(c,'OPEN',51,37.5,56,15,'#fe5d58',{weight:2.15,inline:'#fff4b8',slant:.16})
}

function cases(c,r) {
  const colors=['#6e2940',pine,'#8a583e','#33466a','#af483a','#41304f']
  for(let i=0;i<3;i++) {
    const x=5+i*51
    rect(c,ink,x,20,50,111)
    rect(c,fade(c,0,25,0,112,'#88c0bf','#477477','#445572'),x+2,29,46,97)
    tube(c,x+3,29,44)
    for(let j=0;j<5;j++) {
      const y=48+17*j
      for(let k=0;k<5;k++) bottle(c,x+8+k*8,y,12+r()*3,6,colors[(j*3+Math.floor(k/3)+i)%6])
      rect(c,ink,x+1,y,47,2.2)
      rect(c,pearl,x+2,y,45,.75)
    }
    rect(c,paper,x+44,63,1.8,35)
    frame(c,'#8faeaf',x+1,27,47,100,1.3)
    plane(c,'#d6ffec34',x+29,33,x+43,33,x+15,121,x+3,121)
  }
}

function cold(c,r) {
  cases(c,r)
  note(c,17,60,38,27,'ICE',rose,pearl,.054)
  note(c,105,89,37,25,'SODA',gold,rust,-.08)
  label(c,paper,'COLD  DRINKS',79,22,80,7.3)
}

function deli(c,r) {
  bottles(c,r,15,58,85,13)
  bottles(c,r,15,74,85,13)
  chalk(c,r,103,30,37,38,'Heroes')
  for(let j=0;j<6;j++) {
    const x=16+12*j,h=28+7*(j%3)
    stroke(c,ink,.8,x,0,x,h-8)
    oval(c,j%2?'#ab4238':'#80343d',x,h,5.1,12,j%2?.24:-.13)
    for(let k=0;k<3;k++) stroke(c,'#efb470bd',.8,x-4,h-7+k*6,x+4,h-6+k*6)
  }
  neighbor(c,16,88,61,.74,1,'serve')
  desk(c,0,90,160,60,'#5b535a',sky)
  plane(c,fade(c,0,88,0,128,'#342b3d','#b85d50','#532d3e'),1,92,103,92,117,132,2,132)
  for(let j=0;j<5;j++) {
    const x=10+j*21
    oval(c,'#6a333f',x,111,8.5,6)
    oval(c,j%2 ? '#e89c7c' : '#ddb778',x,112,6,5.5)
    rect(c,paper,x-5,119,10,6)
    rect(c,rust,x-3,121,6,1.2)
  }
  rect(c,'#507475',1,128,113,4)
  rect(c,pearl,3,128,99,1.5)
  plane(c,'#e1ded641',19,93,39,93,24,125,8,125)
  rect(c,ink,119,76,25,14)
  rect(c,'#8b7673',121,78,21,4)
  label(c,sky,'5.99',131,79,14,3)
  note(c,118,104,34,27,'HEROES',paper,rust,-.05)
}

function oven(c,r) {
  for(let j=0;j<10;j++) for(let x=5-j%2*9;x<104;x+=18) {
    rect(c,r()>.5?'#834443':'#954735',x,20+j*8,17,7)
  }
  cut(c,ink,'M12 88 V68 C12 29 83 29 83 68 V88Z')
  glow(c,46,76,34,'#ff7a2ac9')
  cut(c,'#e7512a','M18 79 L29 62 27 72 42 57 41 72 53 68 60 56 61 70 75 66 79 79Z')
  cut(c,gold,'M18 79 L31 73 37 66 40 74 52 71 57 66 60 77 76 71 79 80Z')
  rect(c,paper,13,80,71,2.1)
  pendant(c,128,35,.84)
  neighbor(c,2,104,55,.98,-1,'box')
  desk(c,0,97,160,52,'#9e3f38')
  for(let j=0;j<4;j++) {
    rect(c,j%2 ? '#d9a370' : paper,13,94-j*5,40,4.5)
    rect(c,rose,17,95-j*5,22,1.6)
  }
  plane(c,'#c8875c',66,97,60,74,94,75,99,97)
  rect(c,paper,66,93,42,4)
  oval(c,'#e29046',88,92,19,2)
  oval(c,'#ffcb67',83,91,14,1.4)
  for(let j=0;j<13;j++) rect(c,j%2 ? rose : paper,j*13,102,13,8)
  label(c,paper,'HOT  PIES',79,121,66,9,'italic bold 20px serif')
}

function pie(c,r) {
  tube(c,35,25,87)
  chalk(c,r,93,37,43,45,'Slices')
  rect(c,'#542d44',0,83,160,44)
  for(let h=0;h<2;h++) {
    const y=99+h*19
    for(let j=0;j<3;j++) {
      const x=30+j*52
      oval(c,ink,x,y+2,25,5)
      oval(c,'#bf5f2c',x,y,23,5)
      oval(c,'#f3ae4e',x,y-1,21,4)
      for(let k=0;k<8;k++) oval(c,j===0 ? pine : rust,x-14+r()*28,y-4+r()*5,1.5,1)
    }
    rect(c,warmMetal,0,y+4,160,3)
    rect(c,paper,0,y+4,160,1)
  }
  for (const x of [4,106,150]) rect(c,'#7a6e6b',x,82,2,44)
  plane(c,'#d1d5db3c',36,84,48,84,31,122,18,122)
  turn(c,54,54,-.037)
  oval(c,'#a93239',0,0,27)
  oval(c,paper,0,0,24.5)
  oval(c,rust,0,0,23)
  type(c,'SLICE',0,-7,36,7.7,paper)
  label(c,pearl,'$3',0,7,27,15,'italic bold 20px serif')
  c.restore()
}

function smallCafe(c,r) {
  paintings(c,r,32,38,85,25,3)
  pendant(c,68,39,1.01)
  desk(c,0,81,160,34,'#4e2c40',warmMetal)
  plant(c,r,133,80,1)
  mug(c,29,80,.72)
  mug(c,38,80,.72)
  stools(c,[34,92],103)
  counterLight(c,108,123,1.4)
}

export const provisions={
  0:market,1:scales,2:coffee,3:reading,6:dessert,7:rolls,8:diner,9:booth,
  18:cold,19:deli,22:oven,23:pie,31:smallCafe
}
