const ink='#17142c', brass='#febc78', lemon='#ffe39e'

// All entries share a real threshold. Paired door leaves place their grips
// slightly off centre, below the last line of the leaded transom.
export function entrance(g,i) {
  const {box,grad,shape,oval,stroke,path,type,glare,drag}=g
  const bronze= i===1||i===2, wood=i===3||i===4, steel=i===5
  const warm=[1,2,3,6,7].includes(i)
  const jamb=['#426375','#6c5151','#6e393f','#704035','#395a59','#4f5360','#8b4744','#2d4053'][i]
  const edge=bronze?brass:wood?'#d99263':'#abacaa'
  const tint=warm?'#fdaf76':'#82babc'
  const glass=grad(26,0,71,206,ink,'#58364a',tint,'#563047',ink)
  box(ink,0,0,152,220)
  box(jamb,3,4,146,212)
  box(ink,7,10,138,33)
  box(glass,10,13,132,28)
  if(bronze) {
    for(let j=0;j<7;j++)stroke(ink,2.5,76,42,16+20*j,11)
    shape(lemon,63,42,76,18,88,42)
    stroke(brass,2,10,39,141,39)
  } else if(wood||steel) {
    if(steel) {
      box('#33273a',12,14,128,25)
      type('#ffc483','SERVICE',76,26,64,12)
    } else if(i===3) {
      type(lemon,'18',76,26,28,12,'bold serif')
      for(const x of [22,91])box('#b38469',x,26,37,1.5)
    } else {
      for(const x of [29,60,91,122]) {
        shape('#87c8b4',x-15,26,x,13,x+15,26,x,39)
        shape('#46374a',x-11,26,x,17,x+11,26,x,35)
        oval('#e7bf8d',x,26,2)
      }
    }
  } else {
    box('#fff1a1',19,21,114,2)
    for(const j of [38,73,110])box(ink,j,11,4,29)
    glare(87,24,29,'#ffe49d76')
  }
  box(ink,7,47,138,162)
  for(let j=0;j<2;j++) {
    const x=10+j*67
    box(jamb,x,50,64,157)
    box(edge,x,52,1.7,149)
    box(ink,x+6,55,52,142)
    const h=steel?48:wood?74:bronze?117:132
    box(glass,x+9,58,46,h)
    box('#221535c1',x+9,72,46,7)
    shape('#d4dce940',x+9,58,x+42,58,x+12,58+h,x+9,58+h)
    shape('#e3dcc652',x+45,58,x+51,58,x+22,58+h)
    box('#41234088',x+17,85,4,h-26)
    if(wood||bronze) {
      box(ink,x+30,58,2.5,h)
      for(let k=0;k<2;k++) {
        const y=58+h*(k+1)/3
        box(ink,x+9,y,46,2)
        if(bronze)stroke(brass,1.4,x+13,y,x+31,y-22,x+52,y,x+31,y+22,x+13,y)
      }
    }
    if(steel||wood) {
      box(jamb,x+9,64+h,46,130-h)
      box(ink,x+16,69+h,32,120-h)
      box(edge,x+16,69+h,32,2)
      if(steel)for(let y=122;y<188;y+=6)box(jamb,x+17,y,31,3)
      else box(jamb,x+19,73+h,26,114-h)
    }
    box(edge,x+7,198,48,2)
    if(wood||steel) {
      oval(ink,x+(j?6:56),131,6)
      oval(brass,x+(j?6:56),130,3.5)
    } else {
      const u=x+(j?10:54)
      box(ink,u-4,107,9,48)
      box(edge,u-2,109,3,41)
      box(lemon,u-1,113,1.2,24)
    }
    box(ink,x+6,203,54,2)
  }
  if(wood) {
    box(ink,24,154,36,15)
    box('#ac774f',25,155,34,9)
    box(brass,27,156,29,2)
    for(const x of [27,56])oval(ink,x,161,1.2)
  }
  if(i===0) {
    for(const x of [22,89]) {
      box('#23253b',x,130,40,6)
      box('#8ba6b1',x,130,40,2)
    }
    box('#ffe1a2',100,94,24,18)
    box('#862739',103,96,18,5)
    for(let j=0;j<3;j++)box(ink,104,103+j*2.4,14-j*3,1.1)
  }
  if(i===6||i===7) {
    const color=i===7?'#75fce6':'#ffce86'
    const x=42
    stroke(ink,2,x-18,107,x,84,x+18,107)
    box(ink,x-20,100,40,19)
    type(color,'OPEN',x,109,33,10)
    glare(x,107,18,i===7?'#35f4db96':'#ff9c5ca5')
  }
  if(i===6) {
    // A clipped permit on the right pane, tucked under a strip of tape.
    box('#8d97a3',102,94,23,31)
    box('#ffe9bc',103,95,20,28)
    type('#246795','A',113,108,15,15,'bold',4)
    box('#45708a',106,119,14,1.4)
    box('#f5d882a9',108,92,11,6)
  } else if(i===7) {
    box('#46364b',98,120,27,30)
    for(let j=0;j<5;j++) {
      box(j===0?brass:'#fdcd9c',101,123+j*5,j===0?21:16-j,1.4)
      if(j)box('#ffdc9a',118,123+j*5,3,1.4)
    }
  }
  drag(7,186,127,25,49)
  box(ink,0,211,152,7)
  box(edge,8,211,131,2)
  box('#f8d994',26,211,61,1)
}

export function broadside(g,i) {
  const {box,path,type,oval,stroke,shape,at,grad,random,drag}=g
  const accent=['#ec7153','#477c79','#ffba61','#df7869','#a15d68','#95b1a5','#546784','#cb645c'][i]
  box(ink,0,0,152,220)
  box(accent,4,4,144,212)
  if(i===0||i===1) {
    box('#fcd897',11,12,130,147)
    oval(ink,75,97,48)
    oval(accent,75,97,22)
    oval('#fbda93',75,97,7)
    for(let j=0;j<11;j++) {
      const t=j*2.35
      stroke(accent,1.7,75+28*Math.cos(t),97+28*Math.sin(t),75+42*Math.cos(t),97+42*Math.sin(t))
    }
    type(ink,i?'S W I N G':'D A N C E',76,31,118,23,'italic bold')
    type(ink,i?'NIGHTLY':'FRIDAY',76,178,115,24)
    box(ink,20,199,112,3)
  } else if(i===2) {
    box(ink,11,12,129,198)
    type('#ffdf94','TODAY',76,38,104,28,'bold serif')
    path('#ee9579','M27 64H107Q104 99 86 100H57Q28 100 27 64M107 71Q143 57 121 86L100 92V86L114 80L119 73L107 76Z')
    stroke(lemon,3,29,108,119,108)
    for(let j=0;j<4;j++) {
      type(lemon,['LATTE','OAT','BREW','TEA'][j],57,128+21*j,63,13,'italic bold')
      type(brass,['4','3','4','2'][j],121,128+21*j,13,14)
    }
  } else if(i===3||i===4) {
    box(grad(0,0,0,205,ink,accent,ink),0,0,152,220)
    for(let j=0;j<10;j++)at(6+random()*84,4+random()*102,-.24+random()*.46,()=>{
      const paper=j%3?'#fff1c5':'#b0b8b7'
      box('#17162a88',3,4,61,92)
      box(paper,0,0,61,92)
      box(j%2?ink:'#af4843',3,3,56,70)
      type(paper,['NOW','SHOW','OPEN'][j%3],31,14,50,12,'bold')
      oval(accent,31,43,21)
      if(j%2)shape(ink,29,23,51,57,24,56)
      else stroke(paper,3,24,52,37,34,40,63)
      for(let k=0;k<3;k++)box(ink,9,77+4*k,24+random()*17,2)
    })
  } else if(i===5) {
    box(ink,12,12,128,195)
    type(lemon,'OPEN',76,48,104,37,'bold')
    type(lemon,'L A T E',76,89,99,24)
    for(let j=0;j<12;j++) {
      const a=j*.524
      oval(accent,76+36*Math.cos(a),151+36*Math.sin(a),3)
    }
    stroke('#fff0ba',5,76,118,76,151,59,161)
  } else if(i===6) {
    box('#f0cf9d',8,9,136,203)
    box('#932b37',12,13,128,77)
    type(lemon,'NO',76,37,58,32)
    type(lemon,'PARKING',76,70,114,19)
    type(ink,'ACTIVE',76,114,113,22)
    type(ink,'DRIVEWAY',76,141,117,18)
    path(ink,'M18 179L47 161V172H105V161L134 179L105 198V186H47V198Z')
  } else {
    box(ink,12,13,128,194)
    type(lemon,'ART',76,37,108,38,'bold',5)
    shape('#ad4d68',15,179,39,74,138,75,97,136)
    oval('#ff9d51',70,126,37)
    shape('#508e9c',43,181,120,73,122,173)
    type(lemon,'S T U D I O',76,192,102,13)
  }
  drag(0,0,143,216,86,'#ffddb536','#41162355')
}
