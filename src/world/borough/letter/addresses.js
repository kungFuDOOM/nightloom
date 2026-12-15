import {ink,pine,paper,pearl,rose,gold,plum,rect,stroke,oval,cut,turn,frame,label,fade,plane,glow} from './ink.js'
import {room,pendant,reflection,desk,plant,paintings,bottles,counterLight,mug,note} from './stage.js'
import {bookcase,stack} from './specialists.js'
import {neighbor,tabby} from './neighbors.js'

const bronze='#a37248', brass='#edb466', metal='#7f888f'
const shopColors=['#4e5460','#683034','#245051','#72706d','#3b3745','#253849','#9c4239','#584251']
const homeColors=['#512d3a','#255052','#863834','#334361','#56343b','#315349']

function panel(c,x,y,w,h,col) {
  rect(c,'#251731b8',x,y,w,h)
  stroke(c,'#f1b576a8',1.2,x,y+h,x+w,y+h,x+w,y)
  rect(c,col,x+2.8,y+3,w-5.6,h-6)
  stroke(c,'#ffdca172',.96,x+3,y+h-3,x+3,y+3,x+w-4,y+3)
  stroke(c,'#191731b8',.8,x+6,y+h-6,x+w-6,y+h-6,x+w-6,y+6)
}

function grip(c,long,key=true) {
  const h=long ? 26 : 12
  const y=69-h*.5
  rect(c,'#24142ea4',50,y-2,7,h+5)
  rect(c,bronze,51,y-2,5,h+4)
  for(const y0 of [y,69+h*.5]) {
    oval(c,ink,53.5,y0,2.3)
    oval(c,brass,53.5,y0-.3,1.6)
  }
  rect(c,ink,52,y,3.1,h)
  rect(c,paper,52,y,1.52,h)
  rect(c,gold,53.46,y,.76,h)
  if(key) {
    oval(c,ink,53.5,86,2.2)
    oval(c,brass,53.5,85.5,1.68)
    rect(c,ink,53.3,85,.6,1.8)
  }
}

function kick(c,color=metal) {
  rect(c,ink,6,111,52,12.5)
  rect(c,color,6,112,52,10)
  rect(c,'#fbdbad8a',6,112,52,1)
  plane(c,'#ffe2b32a',22,112,39,112,32,122,17,122)
  for(const x of [8,55]) for(const y of [114,119]) oval(c,ink,x,y,.67)
}

function passage(c,i,r) {
  rect(c,fade(c,0,10,0,123,'#212034','#534062',i%3===1?'#ea8260':'#9f8a83','#211f32'),0,0,64,128)
  plane(c,'#20233688',0,0,15,36,15,84,0,112)
  rect(c,'#2b2037a6',43,33,17,57)
  rect(c,'#402838',11,77,48,5)
  rect(c,plum,15,87,40,4)
  if(i===0 || i===3) {
    rect(c,'#22203964',10,26,39,70)
    rect(c,ink,22,39,13,42)
    rect(c,'#945652',24,42,9,36)
    rect(c,paper,21,38,15,1)
    if(i===0) {
      for(let j=0;j<7;j++) rect(c,'#674055',6,18+j*3.8,51,1.9)
      plant(c,r,23,87,.81)
    } else {
      for(let j=0;j<5;j++) {
        rect(c,'#a16e66',9,40+6*j,11,4.8)
        rect(c,paper,10,41+6*j,5,.85)
      }
      rect(c,'#efbb896e',34,43,13,30)
    }
  } else if(i<8) {
    for(let row=0;row<2;row++) {
      for(let j=0;j<5;j++) {
        const y=57+row*15
        rect(c,j%2?pine:plum,14+j*4,y-r()*6,3,6)
      }
      rect(c,ink,10,58+row*15,24,2)
    }
    pendant(c,36,41,.55)
    if(i%3===2) plant(c,r,25,92,.66)
  } else {
    rect(c,'#49374b',23,31,2,63)
    rect(c,'#d19569',41,29,1.6,63)
    rect(c,'#fffbdb',26,41,12,1.35)
    glow(c,36,40,17,'#ff9d5cbb')
    rect(c,'#ead9b764',13,66,34,1.6)
  }
  reflection(c,r,i,64,128)
}

// Sight line is consistent between the side lights and the door glass.
// Only single doors (slots four through seven) carry readable stickers.
function shopDoor(c,i,r) {
  const col=shopColors[i]
  passage(c,i,r)
  frame(c,col,4,4,56,120,8)
  frame(c,ink,8,8,48,99,1.5)
  frame(c,'#ffc5837a',9,9,46,97,.7)
  rect(c,col,48,7,9,110)
  rect(c,col,6,98,52,19)
  rect(c,ink,5,96,52,2)
  rect(c,'#fff4c366',6,98,52,.8)
  if(i%2) {
    rect(c,col,6,24,51,3)
    rect(c,ink,6,27,51,.95)
    panel(c,10,101,44,19,col)
  } else kick(c)
  if(i===1 || i===3 || i===6) {
    rect(c,ink,5,66,50,5)
    rect(c,brass,5,66,49,1.6)
    rect(c,paper,5,66,42,.68)
  }
  if(i===4 || i===6) {
    note(c,12,54,15,20,'HRS',paper,ink,-.072)
    note(c,31,77,11,8,'PUSH',rose,paper,.024)
    if(i===6) {
      rect(c,paper,32,36,13,15)
      label(c,'#3469a0','A',38.5,42.6,8,8.8)
      rect(c,'#3469a0',34,48,9,.75)
    }
  }
  if(i===5 || i===7) {
    const angle=i===7 ? -.117 : .063
    turn(c,29,48,angle)
    stroke(c,ink,.9,-12,-5,0,-20,13,-6)
    rect(c,ink,-16,-6,32,13)
    rect(c,i===7 ? pine : '#bc4243',-15,-5,30,11)
    frame(c,paper,-14,-4,28,9,.59)
    label(c,pearl,i===7 ? 'COME IN' : 'OPEN',0,0,22,5.4)
    c.restore()
    oval(c,gold,39,77,4)
    rect(c,rose,36,83,8,4)
    rect(c,pearl,38,84,4,1)
  }
  grip(c,true)
}

function office(c,i,r) {
  const deco=i>=11
  const col=deco ? bronze : [metal,'#27293e','#676972'][i-8]
  const edge=deco ? '#f2c37c' : '#d5c4a7'
  passage(c,i,r)
  frame(c,col,3,3,58,122,6)
  frame(c,ink,6,6,52,106,1.4)
  frame(c,edge,7.6,7.6,48.8,104,.8)
  if(deco) {
    const x=32
    // Stepped bronze lights and ornamental rods, safe to mirror in pairs.
    for(let j=0;j<3;j++) {
      const a=10+j*5,b=39-j*6
      stroke(c,ink,2,a,95,a,b,x,b-18,64-a,b,64-a,95)
      stroke(c,brass,1,a+.2,95,a+.2,b,x,b-18,64-a,b,64-a,95)
    }
    if(i===11) {
      plane(c,'#eea86591',32,12,46,39,32,66,18,39)
      stroke(c,paper,1,32,12,46,39,32,66,18,39,32,12)
      plane(c,ink,32,33,36,39,32,45,28,39)
    } else {
      for(let k=-1;k<=1;k++) {
        const y=50+k*8
        stroke(c,brass,2,11,y,32,y-8,53,y)
      }
    }
    rect(c,'#3f2632',6,89,52,31)
    panel(c,9,92,45,25,bronze)
    stroke(c,paper,.88,12,114,12,95,51,95)
    rect(c,brass,7,88,49,2.3)
    for(let k=0;k<5;k++) rect(c,'#55343f',19+6*k,98,2,13)
    kick(c,bronze)
  } else {
    if(i===8 || i===10) {
      rect(c,'#efd8bb67',7,58,50,5.5)
      rect(c,'#efd8bb83',7,65,50,1.5)
    }
    if(i===9) {
      rect(c,col,4,65,55,6.5)
      rect(c,paper,7,65,50,1.2)
      rect(c,metal,5,30,53,2.6)
    }
    kick(c)
  }
  grip(c,true,false)
}

function industrial(c,i,r) {
  const col=['#476476','#85463c','#5d726c','#384354'][i-14]
  rect(c,col,0,0,64,128)
  frame(c,'#2b203c',4,4,56,121,2)
  frame(c,'#9b8f79',6,6,52,117,1)
  if(i===14 || i===17) {
    rect(c,ink,15,16,34,40)
    rect(c,fade(c,15,18,41,54,'#293048','#86a5a1','#6d5159'),18,19,28,34)
    frame(c,metal,16.5,17,31,37,.87)
    c.save()
    c.beginPath()
    c.rect(18,19,28,34)
    c.clip()
    for(let x=-18;x<85;x+=6) {
      stroke(c,'#231930a6',.65,x,18,x+32,55)
      stroke(c,'#231930a6',.65,x,18,x-32,55)
    }
    c.restore()
  } else {
    panel(c,14,20,35,25,col)
    for(let y=24;y<42;y+=3) rect(c,ink,18,y,27,1.35)
    rect(c,paper,19,49,26,11)
    rect(c,rose,21,51,22,3)
    rect(c,ink,24,56,16,1.5)
  }
  rect(c,'#1a1c3759',8,89,48,2)
  if(i%2) kick(c)
  for(let j=0;j<6;j++) {
    const y=j*19+11
    oval(c,ink,8,y,1)
    oval(c,'#eed8a4',8,y-.62,.6)
  }
  grip(c,false)
}

function residence(c,i,r) {
  const col=homeColors[i-18]
  rect(c,col,0,0,64,128)
  // Sun-bleached grain on the rails, deep bevels on the recessed panels.
  for(let j=0;j<38;j++) rect(c,'#2a112b39',r()*64,r()*105,.32+r(),7+r()*20)
  frame(c,'#1f172cc2',4,3,56,121,2)
  frame(c,'#ffe6ad8a',6,6,52,116,.82)
  if(i===18 || i===22) {
    panel(c,10,10,44,45,col)
    for(const x of [10,33]) panel(c,x,61,20,20,col)
    oval(c,ink,32,35,7)
    oval(c,bronze,32,33,6.5)
    oval(c,col,32,33,5)
    oval(c,gold,32,29,2.9)
    stroke(c,paper,.96,28,36,32,39,36,36)
  } else if(i===19 || i===23) {
    cut(c,ink,'M11 55 V29 C11 4 53 3 53 29 V55Z')
    cut(c,fade(c,13,20,42,62,'#233452','#bd7458','#633043'),'M14 52 V30 C14 8 50 7 50 30 V52Z')
    for(let j=-2;j<=2;j++) {
      const a=j*.57
      stroke(c,col,2,32,32,32+18*Math.sin(a),32-17*Math.cos(a))
    }
    rect(c,ink,12,32,42,3)
    rect(c,col,31,33,2,20)
    oval(c,paper,32,31,2.3)
    panel(c,11,58,41,17,col)
  } else {
    for(const x of [11,34]) {
      if(i===20) {
        rect(c,ink,x,13,19,49)
        rect(c,fade(c,x,15,x+7,58,'#38466d','#e98454','#533446'),x+2,15,15,45)
        rect(c,col,x,27,19,2)
        rect(c,col,x,43,19,2)
        stroke(c,paper,.6,x,14,x,60)
      } else panel(c,x,11,19,53,col)
    }
  }
  if(i%3===0) panel(c,10,86,44,31,col)
  else for(const x of [10,33]) panel(c,x,86,20,31,col)
  if(i!==18) {
    rect(c,ink,18,76,28,7)
    rect(c,bronze,19,77,26,4)
    rect(c,paper,19,77,26,1)
    rect(c,ink,20,80,24,1)
  }
  grip(c,false)
}

export function doors(c,i,r) {
  if(i<8) shopDoor(c,i,r)
  else if(i<14) office(c,i,r)
  else if(i<18) industrial(c,i,r)
  else residence(c,i,r)
  rect(c,fade(c,0,0,0,128,'#1511247a','#18183300','#29223407','#1c152563'),0,0,64,128)
  for(let j=0;j<19;j++) {
    const x=r()*54+5
    rect(c,r()<.5?'#fff2c83d':'#24203559',x,98+r()*25,.45+r()*1.35,.4+r())
  }
}

// Individual brass digits, a space, and the terminal rosette.
export function houseNumber(c,i) {
  rect(c,fade(c,0,0,0,32,'#352639','#503844','#2d2035'),0,0,21,32)
  if(i<10) {
    const font='bold 20px serif'
    label(c,'#211627',String(i),11.5,17.5,13.6,20,font)
    label(c,fade(c,0,5,0,27,brass,'#fff5c3',brass),String(i),10.5,16,13.6,20,font)
  } else if(i===11) {
    turn(c,10.5,16)
    for(let j=0;j<6;j++) {
      oval(c,brass,4,0,3.2,1.47)
      c.rotate(Math.PI/3)
    }
    oval(c,paper,0,0,2.4)
    c.restore()
  }
}

function curtain(c,left,col) {
  turn(c,left ? 0 : 80,0,0,left ? 1 : -1,1)
  cut(c,col,'M0 0 H30 Q30 31 16 83 L27 129 0 134Z')
  cut(c,'#150d2b5e','M5 0 Q9 38 8 77 L2 131 14 130 10 80 16 0Z M25 0 Q27 26 14 80 L19 126 23 127 16 82 29 0Z')
  cut(c,'#f9c09570','M19 4 Q19 52 13 81 L18 115 10 82 16 27Z')
  rect(c,bronze,1,80,16,3)
  c.restore()
}

function blind(c,end,col) {
  rect(c,'#1613319a',0,0,80,end+4)
  rect(c,col,0,0,80,end)
  for(let j=1;j<end;j+=4.6) {
    rect(c,'#15133295',0,j,80,1.4)
    rect(c,'#ffe8af7c',0,j+1.6,80,.65)
  }
  stroke(c,paper,.45,15,0,15,end)
  stroke(c,paper,.45,61,0,61,end+21)
  oval(c,paper,61,end+21,1.3,2)
}

// A row of narrower sashes. Street level, not the upstairs apartments.
export function homes(c,i,r) {
  const scheme=[2,4,0,1,6,7,4,2][i]
  room(c,r,i,scheme)
  if(i===0) {
    pendant(c,43,41,.79)
    desk(c,0,109,80)
    counterLight(c,24,108)
    tabby(c,47,108)
    curtain(c,true,'#954044')
    curtain(c,false,'#7f3743')
  } else if(i===1) {
    paintings(c,r,27,49,41,27,1)
    desk(c,2,121,77)
    plant(c,r,28,119,1.56)
    plant(c,r,62,118,.99,plum,true)
    blind(c,58,'#876b6d')
  } else if(i===2) {
    bookcase(c,r,18,24,48,5)
    desk(c,2,118,76)
    stack(c,r,24,116,4)
    counterLight(c,54,117,1.22)
    curtain(c,true,'#344251')
  } else if(i===3) {
    bottles(c,r,21,70,54,8)
    pendant(c,43,32,.78)
    desk(c,0,98,80)
    mug(c,38,97,1.02)
    mug(c,54,97,.94)
    plant(c,r,15,103,1.21)
    curtain(c,false,'#684356')
  } else if(i===4) {
    rect(c,'#3a2136',11,56,68,60)
    rect(c,ink,8,56,74,4)
    rect(c,brass,9,56,70,1)
    counterLight(c,37,55,.78)
    rect(c,paper,19,87,56,6)
    for(let j=0;j<18;j++) rect(c,ink,19+j*3.13,87,j%3 ? 1.8 : .6,j%3 ? 4 : 6)
    note(c,32,68,15,17,'',paper,ink,-.07)
    note(c,47,68,15,17,'',paper,ink,.07)
    oval(c,ink,46,113,20,4)
    rect(c,ink,33,113,3,28)
    rect(c,ink,60,113,3,28)
    curtain(c,true,'#77404c')
  } else if(i===5) {
    for(let j=0;j<7;j++) rect(c,'#523242',j*12,96-j*11,12,43+j*11)
    stroke(c,ink,3,0,73,80,4)
    for(let j=0;j<6;j++) rect(c,pine,j*14,72-j*12,1.8,31)
    curtain(c,true,'#e7bb96bd')
    curtain(c,false,'#d5906ba8')
  } else if(i===6) {
    blind(c,102,'#675d67')
    for(let j=0;j<12;j++) {
      rect(c,ink,8+j*5,109,4,29)
      rect(c,'#b8a190',8+j*5,109,1,29)
    }
  } else {
    pendant(c,55,35,.66)
    neighbor(c,1,40,61,.91,1,'phone')
    desk(c,1,104,79)
    plant(c,r,21,104,.72)
    curtain(c,true,'#7c3e46')
    curtain(c,false,'#7c3e46')
  }
  reflection(c,r,i,80)
}
