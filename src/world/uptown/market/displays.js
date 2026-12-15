const ink='#18132b', egg='#ffefbd', copper='#b56049'
const candy=['#b64c58','#378b83','#659cb4','#e28250','#d3ab6d','#5e5066']

function loaves(g,{lamp}) {
  const {box,path,oval,shape,grad,stroke,at,random,type}=g
  box(grad(0,58,0,172,'#4e2843','#ffd895','#b76850'),0,44,408,145)
  for(let x=52;x<432;x+=110)lamp(x,31)
  // Three shelves of loose bagels, flour-dusted boules and long bâtards.
  for(let k=0;k<2;k++) {
    const y=107+59*k
    for(let j=0;j<11;j++) {
      const x=16+j*34
      if(j===4||j===5) continue
      if(j<4) {
        at(x,y,-.38+random()*.22,()=>{
          oval('#723239',0,0,20,13)
          oval('#e49552',0,-4,20,12)
          oval('#ffcf74',-4,-9,13,6)
          for(let u=-13;u<16;u+=8)stroke(egg,2,u,-13,u+4,-9)
        })
      } else {
        oval('#8f413c',x,y,19,16)
        oval('#e39655',x,y-4,18,16)
        oval('#ffdb73',x,y-8,16,10)
        oval('#8f413c',x,y-6,7,6)
        oval('#4e2437',x,y-4,6,4)
        for(let n=0;n<8;n++)oval(egg,x-11+random()*22,y-17+random()*4,1.2,.8,-.6)
      }
    }
    box(ink,0,y+10,408,11)
    box('#bf7256',3,y+10,404,3)
    box('#ffd59c',0,y+12,91,1)
    for(const x of [77,291]) {
      box(egg,x,y+11,20,8)
      box(copper,x+4,y+14,13,1.8)
    }
  }
  for(let j=0;j<8;j++) {
    at(169+random()*31,96+random()*20,-.6+random()*.95,()=>{
      oval('#80363a',0,0,13,61)
      oval('#d48854',-2,-4,10,58)
      for(let y=-44;y<30;y+=14)oval('#ffbf6a',-4,y,4,8,-.51)
    })
  }
  path('#fbce8b','M137 119L221 116L214 197L148 195Z')
  shape('#b05e47',159,117,221,116,214,197,181,197)
  stroke('#773344',2,143,148,218,148)
  type(ink,'FRESH',181,159,53,12,'bold')
  type(ink,'DAILY',181,173,45,10,'bold')
}

function noodleBar(g) {
  const {path,stroke,oval,box,shape,type,grad,glare,random}=g
  box(grad(25,37,348,155,'#671e34','#ffb75b','#be4b36'),0,32,408,161)
  for(let j=0;j<15;j++)box(j%2?'#f08e4d':'#c14836',j*27,35,22,28+random()*8)
  for(const x of [18,44,174,351,366])box('#54243e',x,45,4,106)
  for(let j=0;j<6;j++) {
    const x=172+j*23
    box('#4a223a',x+3,57,19,58)
    box('#ffe096',x,55,19,58)
    for(let k=0;k<8;k++)box(k===7?'#df4b3c':'#622632',x+4,63+k*5,5+random()*6,2)
  }
  // A cook tying up the last order, seen through steam.
  oval(ink,109,104,15,18,.27)
  path('#3c1c34','M123 119L150 149L99 159L67 145L80 116Z M114 127L151 134L180 120L186 126L153 145L135 144Z')
  shape(egg,91,89,128,98,132,90,86,82)
  path('#ffd78e','M113 113L119 119L127 137L139 149H103L110 136L106 117Z')
  for(const x of [42,327]) {
    stroke(ink,2,x,0,x,49)
    oval('#a23032',x,63,29,37)
    oval('#f34f28',x,65,25,33)
    box(ink,x-13,27,26,6)
    box(ink,x-12,94,24,6)
    for(let j=-3;j<4;j++)box('#91213c7b',x-18,61+j*7,36,2)
    glare(x,64,48,'#ffae42b1')
    type('#fff3a4','HOT',x,62,38,16,'bold')
  }
  box(ink,0,147,408,23)
  box('#ffc367',0,148,408,4)
  for(let j=0;j<4;j++) {
    const x=32+j*106
    path('#fff2bf',`M${x} 134h29q-3 14 -15 14t-14 -14`)
    stroke('#da593e',2,x+2,138,x+27,138)
    path('#fff7d484',`M${x+13} 134q10 -12 0 -18t5 -21`,2.4)
    stroke(ink,1.6,x+17,135,x+40,111)
    stroke(ink,1.5,x+20,135,x+44,114)
    oval('#451934',x+6,180,26,6)
    box('#c14642',x-17,177,48,4)
    box(ink,x+5,184,6,36)
  }
}

function cycles(g) {
  const {path,box,oval,stroke,at,type}=g
  box('#402a39',0,143,408,66)
  box('#1e263c',0,156,408,32)
  for(let j=0;j<12;j++){
    const x=46+j*28
    box('#28192f',x,54,6,60+j%5*9)
    box('#ffb764',x,68,5,18)
  }
  for(let j=0;j<4;j++)at(354+j*3,109,0,()=>{
    path('#231c32','M0 -64A37 64 0 1 0 1 -64Z',6)
    path('#7fb7bd','M-36 18A37 64 0 0 1 -2 -64',1.2)
  })
  box('#fbf1b2',43,45,229,4)
  box('#70bfc7',19,185,372,3)
  // A lugged racing frame hanging over a bench by both wheels.
  for(const x of [89,257]) {
    stroke(ink,2,x,0,x,77)
    at(x,127,0,()=>{
      for(let k=0;k<30;k++)stroke('#96c0c0',.9,0,0,51*Math.cos(k*.20944),51*Math.sin(k*.20944))
      path(ink,'M0 -51A51 51 0 1 1 -.01 -51Z',7.2)
      path('#ffd57f','M-49 10A50 50 0 0 1 25 -43',1.8)
      oval(ink,0,0,7)
    })
  }
  stroke('#26192c',9,89,127,161,138,231,78,140,83,89,127)
  stroke('#f58644',6,89,127,161,138,231,78,140,83,89,127)
  stroke('#ef7243',6,161,138,132,63)
  stroke('#ffb04b',6,257,127,226,64)
  path(ink,'M226 65L242 58Q275 58 252 77M113 63L150 62',6)
  path('#e4ceae','M203 96L222 98L212 124L195 119Z')
  oval('#1e182c',161,138,12)
  oval('#ffd488',161,138,6)
  stroke(ink,4,169,145,182,157,196,157)
  type(ink,'54',210,107,12,9)
}

function orchard(g,{lamp}) {
  const {box,oval,shape,stroke,random,at,type}=g
  for(const x of [70,232,396])lamp(x,33)
  const colors=[
    ['#db5136','#ff8157','#9e263c'],['#34856a','#75bb70','#184458'],
    ['#e89b36','#ffc45b','#d77634'],['#7f3981','#d08392','#48254e']
  ]
  for(let k=0;k<3;k++) for(let j=0;j<4;j++) {
    const x=j*102, y=65+k*51
    const [mid,lit,shade]=colors[(j+k)%4]
    box('#301d2c',x,y,101,51)
    for(let m=0;m<18;m++) {
      const a=x+8+(m%6)*17+random()*7,b=y+5+Math.floor(m/6)*14+random()*5
      const rx=8+random()*6
      oval(shade,a,b,rx,11)
      oval(m%4?mid:shade,a-2,b-2,rx-1,9,-.45)
      oval(lit,a-2,b-5,rx*.68,4,-.36)
      oval('#fff288b5',a+1,b-7,3,1.3,.21)
      if(m%3===0)oval('#67a067',a-5,b-11,5,2,-.46)
    }
    shape('#542938',x,y+36,x+99,y+38,x+96,y+51,x+4,y+53)
    box('#855340',x+6,y+42,79,6)
    stroke('#d89962',2,x+3,y+37,x+52,y+39)
    if((j+k)%2)at(x+29,y+41,-.17+random()*.23,()=>{
      box('#23172f',-1,-15,47,28)
      box('#ffdc81',-4,-18,47,28)
      type('#a53031',j===2?'1.99':'99¢',19,-3,38,17,'italic bold')
    })
  }
}

function flowers(g) {
  const {path,box,oval,shape,stroke,random,grad}=g
  box(grad(0,0,367,200,'#b86a67','#ffd679','#9a4262'),0,0,408,193)
  path('#621c42','M0 0V89Q50 39 51 0 M408 0H333Q347 72 408 108Z')
  for(let k=0;k<9;k++) {
    const x=k*48+16, y=k%2?174:211, h=70+random()*56
    for(let j=0;j<11;j++) {
      const a=x+random()*78-39, b=y-h+random()*25
      stroke(j%2?'#1f4252':'#193246',2,x,y-28,a,b)
      oval(j%2?'#275a54':'#93a860',a,b+17,6,16,random()*2-.8)
      if(j%3) {
        const paint=['#da465b','#e8853c','#f5e8a6'][k%3]
        oval('#922b51',a,b,11,12)
        for(let p=0;p<5;p++)oval(paint,a+7*Math.cos(p*1.26),b-4+6*Math.sin(p*1.26),6,5,p*1.26)
        oval('#ffb452',a,b-4,4,4)
        oval(egg,a-2,b-6,2)
      }
    }
    shape(k%3?ink:'#a04e45',x-18,y,x+18,y,x+26,y-41,x-24,y-41)
    box('#70465a',x-24,y-43,49,6)
    stroke('#ffc76b',1.8,x-24,y-43,x+15,y-43)
    stroke('#ab6e61',1.8,x-20,y-34,x-16,y-6)
  }
}

function coffee(g,{lamp,leafPot}) {
  const {path,box,shape,oval,stroke,type,grad}=g
  box(grad(0,71,0,191,'#e5a270','#ffda90','#602739'),15,50,377,139)
  box('#4d2a37',52,62,96,76)
  box('#26223a',56,66,88,67)
  type(egg,'DRINKS',100,77,53,11,'italic bold serif')
  for(let j=0;j<4;j++) {
    box('#ddd4b5',66,90+j*10,36+j*3,2)
    box('#ee9454',127,90+j*10,9,2)
  }
  for(const x of [24,189,285])lamp(x,39)
  for(let x=201;x<362;x+=67) {
    box('#54253c',x,39,6,118)
    for(let k=0;k<5;k++) {
      box('#533744',x+10+k*9,114-k%3*7,7,19+k%3*7)
      box('#e98948',x+11+k*9,118,5,9)
    }
  }
  // Two quiet readers at a counter lit against the back wall.
  path('#492337','M138 176L145 141L176 121L191 125L209 156L244 162L233 166L195 164L182 149L191 179Z')
  oval('#502537',188,116,12,16,.23)
  oval('#342238',187,105,17,10,.32)
  path(ink,'M198 106Q191 126 176 127Q162 142 159 125L166 121Q158 98 176 99Z')
  shape('#d57553',199,132,239,129,232,160,206,159)
  shape(egg,198,132,211,136,223,128,239,129,220,144)
  path(ink,'M302 178L289 145L307 127L325 127L349 160L369 176Z')
  oval(ink,304,121,15,18,-.23)
  stroke('#f1a463',2,289,116,291,104,301,101)
  box(ink,0,159,408,9)
  box('#95503e',0,168,408,22)
  box('#ffb569',0,159,408,3)
  for(const x of [36,127,254]) {
    oval(ink,x,191,29,9)
    box(ink,x-3,192,6,26)
    path('#fff0ba',`M${x-8} 146h17v8q-7 9 -17 0Z`)
    stroke(egg,2,x+8,149,x+12,149,x+12,153,x+9,154)
  }
  leafPot(64,210,.84)
  leafPot(382,207,.97)
}

function music(g,{record}) {
  const {box,oval,stroke,random,at}=g
  box('#221631',0,34,408,174)
  for(let j=0;j<5;j++) {
    const y=58+j*34
    for(let x=12;x<400;x+=4)box(random()<.52?'#955265':candy[Math.floor(random()*6)],x,y,2+random(),21+random()*7)
    box(ink,0,y+29,408,7)
    box('#ba835e',0,y+29,408,1.7)
  }
  box('#33183288',0,0,408,220)
  for(const [x,j] of [[62,1],[137,2],[342,4]])record(x,111,68,j)
  at(243,87,-.15,()=>{
    oval('#de634e',2,2,53)
    oval(ink,0,0,52)
    for(let r=24;r<48;r+=4) {
      oval('#774655',0,0,r,1.4,-.53)
      stroke('#59415d',1,-22,-r*.82,-14,-r*.95,0,-r,9,-r*.95)
    }
    oval('#ffa44d',0,0,19)
    oval(ink,0,0,4)
  })
  box(ink,0,148,408,11)
  box('#f6c585',0,148,408,3)
  for(let j=0;j<6;j++)record(11+j*66,192,59,j+5)
}

function colorShop(g,{lamp}) {
  const {box,oval,stroke,type,path}=g
  for(let j=0;j<7;j++){
    const x=30+j*56
    box('#291d37',x,43,36,94)
    stroke('#d5af85',3,x+19,63,x+19,99)
    box(candy[j%6],x+13,49,12,28)
    path('#c49a6b',`M${x+12} 93q-8 10 6 18q16 -8 6 -18l-1 9h-8Z`)
  }
  lamp(65,26)
  lamp(271,28)
  for(let k=0;k<2;k++) {
    const y=127+k*48
    for(let j=0;j<12;j++) {
      const x=20+j*33, color=candy[(k*3+j)%6]
      box(ink,x-16,y-12,32,39)
      box(color,x-14,y-8,29,34)
      oval('#e4c98c',x,y-9,15,4)
      oval(color,x,y-9,13,2)
      box(egg,x-10,y,21,14)
      box(color,x-6,y+4,14,2)
      box('#ffdb8b9f',x-13,y-8,2,29)
    }
    box(ink,0,y+26,408,11)
    box('#f3a260',0,y+26,408,2)
  }
  box('#ffac4f',123,112,166,47)
  type(ink,'S U P P L Y',206,135,140,22)
}

function tailor(g,{lamp}) {
  const {box,shape,oval,path,stroke,at}=g
  for(let j=0;j<18;j++) {
    const x=j*23
    shape(j%2?'#ae775e':'#413148',x,38,x+17,39,x+22,186,x-10,186)
  }
  box('#39163397',0,33,408,150)
  for(let j=0;j<3;j++)at(61+142*j,0,0,()=>{
    lamp(0,13)
    box(ink,-3,58,6,144)
    oval(ink,0,196,35,5)
    oval('#d49972',1,62,9,16,.11)
    if(j===1){
      path('#bc3e52','M-4 69L7 69L21 77L13 111Q45 137 49 163Q10 180 -55 157Q-38 124 -13 109L-18 78Z')
      shape('#f9b460',-21,76,1,83,23,75,2,98)
      path('#e77e6f','M-8 110L-30 158L-8 163ZM10 110L25 153L14 156Z')
      stroke('#ffe297',3,-13,109,13,111)
    } else {
      path(j===0?'#293349':'#567872','M-6 70L6 70L22 79L38 134L28 139L16 105L20 163L-21 163L-17 105L-32 138L-41 130L-23 78Z')
      shape('#f5b880',-10,74,12,74,0,116)
      stroke('#e1a574',2,-19,79,-1,122,15,80)
      for(let y=122;y<=142;y+=9)oval(egg,0,y,1.6)
      stroke('#ffa471',1.3,24,86,35,129)
    }
  })
}

function fridge(g) {
  const {box,stroke,shape,grad,random,oval}=g
  box(grad(0,51,0,192,'#bffed7','#5c98a0','#1f2846'),0,51,408,160)
  for(let j=0;j<4;j++) {
    const x=j*102
    for(let k=0;k<4;k++) {
      const y=85+k*33
      for(let n=0;n<7;n++) {
        const a=x+9+n*13, h=14+random()*8, col=candy[(j+k+n%3)%6]
        box(ink,a,y-h,11,h)
        box(col,a,y-h,9,h)
        box(col,a+2,y-h-5,5,6)
        box('#cdd6c2',a+2,y-h-6,6,2)
        box('#fde295',a,y-h+5,8,6)
        box('#ffeabc',a,y-h+1,1.4,h)
      }
      box(ink,x,y,102,5)
      box('#85ddcd',x,y,101,1.2)
    }
    shape('#c0e7ff37',x+7,52,x+73,52,x+17,178)
    stroke(ink,8,x+1,39,x+1,213)
    stroke('#f7ffd0',4,x+6,52,x+98,52)
    stroke('#fff6bb',1.2,x+4,51,x+4,180)
    box(ink,x+5,111,8,39)
    box('#b89476',x+9,113,3,35)
  }
  oval('#c14b42',121,121,32,24,-.16)
  stroke('#ffe984',5,96,129,103,113,127,123,146,103)
}

const views=[loaves,noodleBar,cycles,orchard,flowers,coffee,music,colorShop,tailor,fridge]
export function merchandise(g,room,i) {
  views[i-2](g,room)
}
