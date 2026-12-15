// A pair of plate-glass windows. The shared painting is split at the stile
// so the entrance can sit between them, or at one end of the display.
export function display(d,i) {
  const {c,rect,poly,disc,path,text,line,fade,light,random} = d
  const black='#18142e', dusk='#392039', sun='#ffedb9'
  const cool=i===0||i===6||i===8||i===10
  const middle=cool?'#5e8295':'#b16157', bright=cool?'#aff7e1':'#ffcf85'
  const paper=['#dc634d','#577485','#f8c790','#7da093','#f69456','#864258']
  const pick=()=>paper[Math.floor(random()*paper.length)]
  rect(fade(0,5,0,234,black,middle,dusk,black),0,0,500,240)
  // Shelves in the gloaming, an occasional slit of warm light from a back room.
  for(let j=0;j<13;j++){
    rect(random()<.45?'#1312356e':'#fffec039',j*44-8,39+random()*29,31+random()*15,140)
  }
  for(let x=18;x<500;x+=118){
    const y=61+random()*20
    poly(black,x,0,x+56,0,x+39,y,x+1,y)
    rect(bright,x+3,y+4,34,1.6)
  }
  function lamp(x,y) {
    line(black,2,x,0,x,y)
    disc(black,x,y+2,5,7)
    poly(dusk,x-5,y,x+5,y,x+22,y+16,x-22,y+16)
    disc(sun,x,y+16,19,3)
    light(x,y+20,44,'#ffa14c98')
  }
  function shelf(x,y,width,books=false) {
    rect(dusk,x,y,width,8)
    rect('#ffd093',x+3,y,width-13,1.4)
    for(let a=x+4;a<x+width-13;) {
      const h=13+random()*16,w=books?2+random()*6:6+random()*11
      const color=random()<(books ? .19 : .3)?black:pick()
      rect(color,a,y-h,w,h)
      rect('#271a326c',a+w-3,y-h,3,h)
      if(books) rect(sun,a,y-h+3,w,1.4)
      else if(i===6){
        rect(color,a+w*.2,y-h-3,w*.6,4)
        rect('#f5e5c2',a-1,y-h-5,w+2,4)
        rect('#ffebd3',a,y-h+5,w,h*.44)
      }else if(i===1&&a>257){
        rect(color,a+w*.32,y-h-3,w*.36,4)
        rect(sun,a+w*.28,y-h-5,w*.44,3)
        rect('#edac73',a+1,y-h+6,w-2,7)
        rect('#fff4d9c9',a+1,y-h,1,h-2)
      }else rect(sun,a+2,y-h+5,w-4,3)
      a+=w+random()*2
    }
  }
  if(i===0){
    for(const x of [74,327]){
      line(black,1.8,x,0,x,69)
      poly('#203a48',x-28,65,x+27,65,x+55,83,x-55,83)
      rect(bright,x-52,82,104,4)
      poly('#8af7c63e',x-51,86,x+51,86,x+94,173,x-102,173)
      light(x,88,69,'#71efb980')
      poly('#28968b',x-60,146,x+53,146,x+95,167,x-96,167)
      rect(black,x-96,167,191,12)
      for(let j=0;j<7;j++) disc(pick(),x-35+random()*45,149+random()*13,3)
    }
    for(let j=0;j<9;j++) line(j%2?'#945e54':dusk,3,183+j*6,72,176+j*6,179)
    // The last player leans into a shot, under the far pool light.
    line('#e4a17c',2,155,132,56,154)
    path(black,'M186 216L154 146L113 137L88 149L80 144L108 119Q128 109 153 121L170 126L178 140L201 161L219 209Z')
    disc(black,107,114,11,13,-.18)
    disc(black,110,106,14,8,-.18)
    line('#327782',2,100,120,94,108,99,101,110,98)
    line('#366668',3,116,116,129,112,150,121)
    disc('#edc594',448,107,22,32)
    disc(dusk,448,107,19,28)
    text(sun,'9',448,108,14,32)
  }else if(i===2) {
    // Three-sheet lobby posters for the two features.
    for(const x of [126,374]){
      rect(dusk,x-78,12,156,224)
      rect('#f9c889',x-71,18,142,209)
      rect('#271935',x-67,22,134,201)
      for(let j=0;j<24;j++){
        const a=Math.PI*j/12
        line('#fdba6c',2,x+31*Math.cos(a),120+31*Math.sin(a),x+54*Math.cos(a),120+54*Math.sin(a))
      }
      disc(x===126?'#e76b54':'#4196a0',x,120,38)
      text(sun,x===126?'THE  LAST':'THE  LOST',x,45,99,14,'bold serif')
      text(sun,x===126?'LANTERN':'TIDE',x,67,110,20,'bold serif')
      text('#eb9070','F R I D A Y',x,198,74,10)
      for(let j=0;j<5;j++) rect('#ffead781',x-40,208+j*2,80-j*4,1)
    }
    path(dusk,'M73 174L121 141L121 115L107 115L126 100L145 115L132 115L132 151L153 146L189 177Z M323 133L345 145L375 132L409 144L427 133L427 164L323 164Z M364 126L377 87L377 126Z M381 126V102L397 126Z')
    disc(sun,126,115,5)
    light(126,115,24,'#ffbb43b7')
  }else if(i===1||i===3||i===6){
    const books=i===3
    for(let x=6;x<500;x+=125) {
      if(!books&&x===131) continue
      for(let j=0;j<(books?4:3);j++) shelf(x,94+39*j,116,books)
    }
    if(books){
      rect('#38223c8c',0,52,500,114)
      for(const [x,w,h,col,title] of [[26,47,81,'#95475d','ROSE'],[80,58,96,'#e3bd76','ATLAS'],[183,38,67,'#54929b','REEF'],[390,44,64,'#ae5142','JAZZ']]){
        rect(black,x-4,202-h,w+7,h+4)
        rect(col,x,202-h,w,h)
        if(x>100){
          for(let k=0;k<4;k++)poly(dusk,x+4,194-k*7,x+4,184-k*7,x+w-3,171-k*7,x+w-3,176-k*7)
        }else disc(dusk,x+w/2,197-h/2,w*.31)
        text(sun,title,x+w/2,213-h,w*.74,6,'bold serif')
        rect(sun,x+8,191,w-16,1.2)
      }
      for(let j=0;j<7;j++){
        rect(pick(),293+random()*7,196-8*j,76-j,7)
        rect('#edad82',300,197-8*j,59,3)
      }
    }else{
      const deli=i===1
      rect(fade(0,96,0,204,'#fff3c2','#ff9760','#542237'),118,72,112,116)
      rect(dusk,117,64,114,34)
      text(sun,deli?'HOT  FOOD':'Rx',175,82,deli?84:43,17,'bold serif')
      for(let j=0;j<5;j++){
        const item=['Coffee','Omelet','Turkey','Melt','Hero'][j]
        if(deli)text(dusk,item,169,114+j*11,31,6)
        else rect(dusk,153,114+j*10,42-random()*16,2)
        rect(dusk,201,114+j*11,10,2)
      }
      rect(black,0,181,500,29)
      rect(bright,0,181,500,4)
    }
    lamp(308,27)
    lamp(78,24)
  }else if(i===4){
    for(let n=0;n<14;n++){
      const x=n*38,y=n%2?224:171,h=55+random()*37
      for(let j=0;j<13;j++){
        const a=x+random()*65-32,b=y-h+random()*42-21
        line(j%3?'#274c43':'#589374',3,a,b,x,y-24)
        disc(['#f99276','#f9bd5e','#dd5878','#9b3154','#6a9480'][j%5],a,b,3+random()*5,5)
        disc(sun,a-1,b-3,1.5)
      }
      poly(n%3===0?'#bf7361':black,x-17,y-39,x+17,y-39,x+11,y,x-12,y)
      rect('#a18e83',x-17,y-40,35,3)
    }
    for(let n=0;n<4;n++)lamp(52+n*126,30+14*random())
  }else if(i===5 || i===7){
    rect(fade(0,72,0,173,'#ffbb7e','#fde8ae','#bc6570'),0,72,500,101)
    // Light leaks through gaps in the shelves. Keep long, quiet patches
    // of bare plaster against the dark clusters of tins and tea glasses.
    const tins=['#497f77','#863039','#b56c45','#643852','#416371']
    for(let j=0;j<2;j++){
      const y=99+j*26
      rect('#63324388',0,y,500,3.7)
      rect('#ffd386',0,y-.6,500,1.2)
      for(let k=0;k<31;k++){
        const a=random(),b=random()
        const x=14+15.85*k+(a-.5)*2
        if(k%8===3||a<.17)continue
        const w=7+5*b,h=9+8*a
        rect('#99474d60',x-1,y-h-3,w+3,h+3)
        if(k%5===j||k%7===2){
          poly('#da6e45ba',x+2,y,x,y-h,x+w,y-h,x+w-1,y)
          rect('#ffefb5',x+1,y-h+1,1.5,h-3)
          rect('#9e413f',x-1,y-h,w+2,2)
          continue
        }
        rect(tins[(k+2*j)%5],x,y-h,w,h)
        rect('#ffdc9d',x+1,y-h+3,w-2,4)
        rect('#f9bb75',x-1,y-h-2,w+2,1.6)
        rect('#5b263db8',x+w-3,y-h,w*.27,h)
        disc('#482645',x+w*.5,y-h+5,1.35)
      }
    }
    for(const x of [64,298,416]){
      path('#865044',`M${x} 103h13l-13 10ZM${x} 129h13l-13 10Z`)
      rect('#77453f',x,91,2,47)
    }
    light(310,96,80,'#ffcc8838')
    for(let x=25;x<500;x+=118) {
      rect(dusk,x,65,6,91)
      lamp(x+53,48)
      const y=150
      rect(dusk,x-14,y,73,4)
      rect(black,x+31,y+2,7,40)
      // A pool of reflected light below the handles. Two half-empty
      // tables interrupt the rhythm of the row of ceiling lamps.
      if(x===143||x===379)continue
      rect('#ffefb4',x+3,y-1,33,2)
      disc('#a63c38',x+13,y-8,8,7)
      disc('#ffe9ad',x+13,y-12,8,2)
      disc('#572736',x+13,y-12,6,1)
      line('#8e3b3d',2,x+18,y-10,x+25,y-10,x+25,y-6,x+19,y-4)
      line('#ffefb098',1.4,x+15,y-15,x+12,y-19,x+15,y-23)
      poly('#87483c',x+34,y,x+35,y-15,x+43,y-15,x+43,y)
      line('#ffe0a3',1.4,x+36,y-13,x+36,y-3)
      disc('#ffe7b2',x+39,y-15,5,1)
    }
    if(i===5){
      // One reader facing the light and the folded paper above the booth.
      path(dusk,'M329 183L344 140L367 128L369 121L381 121L389 130Q399 131 400 146L402 192Z')
      disc(dusk,374,118,9,15,-.35)
      disc(dusk,378,110,11,9,-.35)
      path('#793f4a','M364 111L363 124L356 132L365 132L362 137L353 134L361 126Z')
      poly('#f0bc90',324,141,319,109,329,112,334,108,356,112,352,143)
      rect('#994841',325,115,26,3)
      for(let j=0;j<7;j++)rect('#834846',326,121+2*j,17+random()*5,.76)
      line(dusk,4,383,140,363,145,345,135)
      for(const x of [-9,162,259,465]){
        path('#753343',`M${x} 240v-100q0 -12 12 -12h12v57h46v55Z`)
        rect(sun,x+4,133,15,2)
      }
    }else{
      for(let x=33;x<500;x+=71){
        disc(black,x,168,16,5)
        rect(black,x-2,168,5,57)
      }
      for(const x of [108,429]){
        for(let j=0;j<19;j++){
          const u=x+(random()-.5)*62,y=61+random()*69
          line('#392536',2,x,151,u,y)
          disc('#33243b',u,y,7,16,random()*2-1)
        }
        poly(dusk,x-17,130,x+17,130,x+12,167,x-11,167)
      }
    }
  }else if(i===8){
    // Used receivers stacked against an old wooden wall unit.
    rect(dusk,0,54,500,157)
    for(let j=0;j<8;j++){
      const x=9+122*(j%4), y=66+68*Math.floor(j/4)
      rect(j%2?'#75413c':'#593949',x,y,112,62)
      rect(black,x+5,y+4,102,53)
      rect(j%3?'#7eb8bb':'#d2b190',x+9,y+8,73,44)
      for(let k=0;k<10;k++)rect('#29203b80',x+10,y+10+k*4,71,1)
      disc('#a67f6c',x+94,y+19,9)
      disc('#755f5b',x+94,y+38,8)
    }
  }else if(i===9 || i===11){
    // A refrigerated case and trays of bread share a silhouette.
    for(let x=52;x<500;x+=123)lamp(x,32)
    rect(dusk,0,90,500,112)
    for(let j=0;j<3;j++){
      const y=111+j*36
      for(let k=0;k<19;k++){
        const x=14+k*26
        disc(i===9?'#d09157':'#b86768',x,y,19,10,-.21)
        disc(i===9?'#e9b67d':'#cf8b7d',x-4,y-4,8,3,-.2)
      }
      rect(black,0,y+8,500,13)
      rect('#ffcb98',0,y+10,500,2)
    }
  }else if(i===14||i===15){
    const bagels=i===15
    rect(fade(0,12,0,231,'#342039','#e69751','#71313a','#30192e'),0,8,500,225)
    // Tile, old pendant shades and the high shelf over the counter.
    for(let x=0;x<500;x+=19)rect('#54213c74',x,8,1,181)
    for(let y=8;y<190;y+=19)rect('#54213c74',0,y,500,2)
    for(const x of [37,201,291,458])lamp(x,27)
    for(const x of [6,262]){
      rect(bagels?'#23374b':'#2b454b',x,57,232,39)
      text(sun,bagels?(x<250?'HAND ROLLED':'FRESH LOX'):(x<250?'PASTELITOS':'CAFÉ CON LECHE'),x+116,76,194,19,'italic bold serif')
      rect('#e78643',x+4,60,224,1.8)
      rect('#e78643',x+4,91,224,1.8)
      rect(dusk,x,193,232,42)
      for(let k=0;k<12;k++)rect('#a15343',x+4+k*19,194,3,41)
    }
    shelf(6,129,122)
    for(let k=0;k<4;k++){
      disc(k%2?'#ffbf72':'#d9834e',151+k*20,128,8,23,.3)
    }
    // Small gaps on the trays, paper flags and a brass ticket rail.
    const trays=(x,y,items,rolls)=>{
      rect('#693338',x,y-17,items*24+5,18)
      for(let k=0;k<items;k++){
        if((k===3||k===6)&&random()<.59)continue
        const a=x+14+24*k
        if(rolls){
          disc('#b9532c',a,y-6,11,8)
          disc('#ed9f4d',a,y-9,11,7)
          disc('#663132',a,y-10,3.6,2.8)
          for(let j=0;j<6;j++)disc('#ffe595',a+7*Math.cos(j),y-10+4*Math.sin(j),1.25)
        }else{
          poly('#d64730',a-11,y,a-6,y-11,a+11,y-11,a+6,y)
          poly('#ffbe48',a-11,y-4,a-5,y-13,a+10,y-13,a+6,y-4)
          line('#ffe6ab',2,a-6,y-6,a-3,y-11,a+1,y-6,a+4,y-11)
        }
      }
      rect(dusk,x,y,items*24+5,5)
      rect('#ebc691',x,y,items*24+5,2)
      rect(sun,x+13+Math.floor(random()*(items-2))*24,y+3,16,6)
    }
    rect(black,6,132,235,65)
    trays(14,154,9,bagels)
    trays(14,183,9,bagels)
    rect('#ffe3b5',8,135,230,3)
    poly('#fff7c532',6,134,84,134,51,186,6,186)
    rect('#341829',260,174,239,22)
    rect('#ffdda6',260,175,230,3)
    if(bagels){
      // Salted bagels on a dowel beside the smoked fish case.
      for(let j=0;j<2;j++){
        const u=279+31*j
        rect(black,u-2,101,4,76)
        for(let k=0;k<4+j;k++)disc(k%2?'#ce783e':'#9e5034',u,168-k*13,15,7,-.13)
      }
      rect(black,341,138,142,51)
      for(let k=0;k<8;k++){
        const u=347+14*k
        poly(k%2?'#dc6752':'#ffa26f',u,167,u+9,150,u+20,144,u+15,166)
      }
      rect('#d8d4be',345,167,128,7)
      rect('#ffe4bd',343,139,138,3)
      shelf(342,131,137)
    }else{
      // The barista, steam from the wand and a stack of warm cups.
      path(dusk,'M256 173Q259 136 281 134L280 128Q270 110 285 105Q304 98 307 114L312 122L306 123L304 132H296L296 137Q309 137 312 148L343 156L343 164L389 174Z')
      disc('#24182e',279,111,10,9)
      poly('#427775',272,174,275,139,283,138,292,161,298,141,306,145,316,175)
      rect('#a4473d',357,124,107,50)
      rect('#ed9766',354,124,116,5)
      rect('#31233c',355,141,74,31)
      rect(sun,362,153,19,16)
      rect(sun,389,153,21,16)
      for(let k=0;k<5;k++)rect('#ffdda5',360+21*k,110,18,12)
      for(let k=0;k<3;k++)disc(k%2?sun:bright,371+19*k,135,4)
      line('#ffe7ca9e',2,345,153,338,143,343,132,338,124)
    }
  }else if(i===13){
    // Portholes, loading labels and a fluorescent strip at the laundromat.
    rect(bright,0,64,500,4)
    for(let k=0;k<8;k++){
      const x=k*62.5+31
      rect('#91acb8',x-30,98,60,100)
      rect('#454563',x-29,103,58,14)
      rect('#efa07d',x-21,107,18,6)
      disc('#f7dbaa',x,155,23,33)
      disc('#393349',x,155,18,26)
      disc('#96717c',x,169,11,7)
    }
  }else{
    // Narrow second-room bays. These also form the recessed office glass.
    for(let x=0;x<500;x+=78)rect('#14163696',x,23,12,217)
    if(i===12) for(let y=55;y<158;y+=9)rect('#30213acd',0,y,500,6)
    else for(let x=62;x<500;x+=125)lamp(x,38)
    rect(black,0,175,500,62)
    rect('#b87964',0,175,500,4)
  }
  // The nearest edge of the plate catches the opposite block.
  rect(fade(0,0,5,243,'#1a132ecc','#41224417','#2c2d4c24','#13102cb9'),0,0,500,240)
  poly('#9077af3e',0,13,152,36,152,71,317,51,317,0,500,0,500,240,413,240,302,167,266,168,0,142)
  for(let j=0;j<20;j++){
    const x=random()*530,y=random()*176
    poly('#a6bdd62d',x,y,x+13,y,x+12,y+16,x+1,y+16)
  }
  for(const x of [72,302,467]){
    poly('#bdd3e72b',x,0,x+25,0,x-82,240,x-126,240)
    poly('#f4dec13b',x-9,0,x-6,0,x-117,220,x-122,221)
  }
  // Public notices slowly take over one corner of the pane.
  if(i===3||i===1||i===7){
    c.save()
    c.translate(i===3?286:458,134)
    c.rotate(i===1?-.08:.045)
    rect('#28163588',-21,0,43,73)
    rect('#ffe0a9',-21,-2,41,69)
    rect('#9a3649',-18,2,35,18)
    text(sun,i===3?'POETRY':i===1?'SALE':'LIVE',0,11,32,10)
    disc('#443251',0,36,12,14)
    disc('#f56a62',-3,35,8,10)
    for(let j=0;j<4;j++)rect('#864858',-14,53+2.4*j,27-j*3,1.3)
    rect('#fff5cf9a',-14,-5,25,8)
    c.restore()
  }
  for(let j=0;j<85;j++){
    const x=random()*500,y=random()**2*240
    line(j%2?'#ffc59721':'#20153421',random()*2,x,y,x+2,y-random()*36)
  }
  for(const x of [0,250]){
    rect(black,x,0,250,8)
    rect(black,x,228,250,12)
    rect(black,x,0,6,240)
    rect(black,x+243,0,7,240)
    rect('#b5989a',x+8,9,1,213)
    rect('#d29c86',x+7,228,188,1)
    if(i!==2) rect(black,x,42,250,6)
  }
}
