const ink='#17172c', gilt='#ffcf83', plum='#532044'

function lobby(g,{leafPot},cool) {
  const {box,grad,stroke,oval,path,shape,glare}=g
  const dark=cool?'#17334b':'#482345'
  const light=cool?'#82e2c8':'#ffbd80'
  box(grad(0,37,0,207,ink,dark,light,dark),0,0,408,220)
  for(let x=32;x<405;x+=68) {
    box(dark,x,0,10,175)
    box('#e2c8839d',x+10,36,1,125)
  }
  for(const x of [77,330]) {
    box(ink,x-9,83,18,54)
    box(gilt,x-5,87,10,43)
    box('#fff0b8',x-4,92,8,32)
    glare(x,104,42,'#fd9e4ed0')
    for(let j=-1;j<=1;j++) {
      box(gilt,x+4*j,77+6*Math.abs(j),1.5,66-11*Math.abs(j))
    }
  }
  // A stepped travertine desk under a cluster of glass pendants.
  shape(dark,98,133,315,133,297,185,112,185)
  box(ink,93,132,230,8)
  box(light,92,132,202,2)
  for(let x=125;x<304;x+=16)box('#d9976a',x,145,2,32)
  for(let j=-3;j<=3;j++) {
    const x=204+19*j,y=89-j*j*3.2
    stroke(gilt,1,x,0,x,y)
    oval('#ffebad',x,y,7,20)
    glare(x,y,37,'#ffb14ec7')
    box(ink,x-2,y-24,4,6)
  }
  for(const x of [45,359])leafPot(x,197,.86)
  if(cool){
    // Split radial fanlight repeated in the transom above the doors.
    path(ink,'M15 104Q204 -58 393 104 M15 104H393',7)
    path('#efa65d','M15 114Q204 -48 393 114',2)
    for(let j=0;j<10;j++) {
      const x=30+j*38
      stroke(ink,3,203,104,x,29+.0022*(x-204)**2)
    }
    oval(ink,204,104,30,24)
    oval('#eab762',204,104,23,18)
    oval(ink,204,104,12,10)
  } else {
    path(ink,'M-4 185L0 -3H415V189L374 153V62H345V36H299V23H107V36H62V65H31V153Z')
    path(gilt,'M23 151V57H53V28H97V14H310V28H354V55H381V150',2)
  }
}

function gallery(g,{lamp}) {
  const {box,grad,oval,stroke,shape,path}=g
  box(grad(0,34,0,176,'#694157','#ddb889','#865257'),0,14,408,166)
  box('#302640',31,41,144,135)
  box('#f5e4bf',39,47,131,122)
  box('#e28354',44,52,119,111)
  oval('#ffdc84',117,85,25)
  shape('#4c294c',44,128,126,91,83,135,163,89,163,163,44,163)
  shape(ink,44,135,137,114,80,144,163,137,163,163,44,163)
  box('#322541',221,35,149,141)
  box('#d2ae7c',229,41,136,130)
  box('#426271',236,47,122,117)
  path('#7ec5bd','M244 153L256 71L283 143L284 54L325 98L350 60L324 149L294 109L290 161Z')
  path('#f4cd81','M241 72L348 135L289 75L297 102Z')
  stroke('#de7a61',3,256,154,289,116,338,56)
  lamp(101,13)
  lamp(298,20)
  box(ink,0,187,408,26)
  box('#baa16f',9,186,390,2)
}

function rollgate(g,blue) {
  const {box,path,shape,stroke,grad,drag,random,at,type}=g
  const body=blue?'#586a7c':'#7b5860'
  box(grad(8,37,393,100,ink,body,body,body,ink),0,0,408,220)
  for(let n=0;n<48;n++) {
    const x=random()*408, y=random()*207
    box(n%4?'#24204319':'#dbaf7d20',x,y,random()*9,random()*46)
  }
  if(blue) {
    // Painted winged lettering under the raised ribs of the steel.
    path('#2a203c','M44 183Q19 118 78 129L153 77L220 80Q297 39 356 102L327 169L221 163L179 187Z')
    path('#a25454','M66 162L110 94L191 113L153 149L300 72L278 122L361 101L284 147L312 166L211 149L164 192Z')
    path('#8eb5b3','M76 164L151 89L165 97L116 143L183 110L151 148L259 78L274 92L250 125L304 93L319 102L276 143L355 119L317 148L352 148L307 166L244 159L274 124L206 157L231 114L129 174L145 150L102 168Z')
    stroke('#f8c777',3,96,183,181,165,239,162,290,173)
    stroke('#cb7969',4,141,78,150,53,157,65,174,41,174,61,193,50,184,73,139,79)
    stroke('#352847',3,247,174,247,200)
    stroke('#d6be95',1.5,254,168,255,184)
  } else {
    for(let x=26;x<380;x+=62) {
      box(ink,x,50,48,38)
      box(grad(0,51,0,88,'#432137','#cb7561','#ea9b74'),x+4,55,40,29)
      shape('#f9ca984c',x+4,55,x+40,55,x+19,84,x+4,84)
      box(ink,x+23,52,3,35)
    }
    box('#f3c06f',13,126,381,26)
    type('#372532','L O A D I N G',204,139,158,15,'bold')
    for(const dir of [-1,1])for(let j=0;j<4;j++) {
      const x=204+dir*(104+j*19)
      shape(ink,x,126,x+9,126,x+23,152,x+14,152)
    }
  }
  const h=blue?9:15
  for(let y=2;y<207;y+=h) {
    if(!blue&&(y>49&&y<89||y>125&&y<151))continue
    box('#231631a5',11,y,383,2)
    box('#ffc7966c',12,y+2,374,1)
    box('#ffebb669',29+random()*288,y+3,17+random()*25,1.2)
  }
  for(let j=0;j<4;j++)at(blue?350+j*4:40+j*11,blue?23+j*9:161+j*4,.08-j*.06,()=>{
    box(ink,0,0,21,33)
    box(j%2?'#b2ada0':'#ae725c',0,0,18,30)
    box('#9f3c3d',2,2,14,7)
    for(let r=14;r<28;r+=3)box('#533447',3,r,random()*12,.9)
  })
  box(grad(0,0,0,220,'#190d28dc','#160c2114','#2212290f','#0c102c8c'),0,0,408,220)
  drag(11,191,382,18,124)
  drag(6,0,380,61,100)
  for(const x of [4,393]) {
    box(ink,x,0,11,214)
    box('#bd8272',x+7,4,2,185)
  }
  box(ink,0,208,408,12)
  box('#856870',14,207,316,2)
}

function workshop(g) {
  const {box,stroke,shape,oval,random,grad}=g
  box(grad(4,0,404,191,'#4c6786','#ca8e73','#8d7267','#264667'),0,0,408,220)
  for(let x=26;x<406;x+=35) {
    const y=98+random()*57
    box('#34253f',x-29,y,32,199-y)
    box('#704658',x-29,y,10,192-y)
    box('#e09563',x-25,y,19,1.5)
    stroke('#34243a',3,x,0,x,y)
  }
  stroke('#ffefb5',4,26,67,183,67)
  stroke('#e6fedc',4,235,72,378,72)
  for(let j=0;j<7;j++) {
    const x=j*56+9
    for(let y=5;y<205;y+=53) {
      box(random()<.46?'#292d4d6f':'#57b1b833',x,y,55,52)
      if(random()<.51)shape('#ffe3c921',x,y,x+46,y,x+30,y+50,x,y+50)
    }
    box(ink,x,3,5,209)
    box('#c0a18e',x+5,12,1,184)
  }
  for(let y=6;y<202;y+=53)box(ink,3,y,398,5)
  oval('#563d55',313,102,36)
  for(let j=0;j<5;j++)oval('#a79582',313+15*Math.cos(j*1.257),102+15*Math.sin(j*1.257),13,6,j*1.257+.35)
  oval(ink,313,102,8)
}

function office(g,{leafPot},shade) {
  const {box,shape,path,oval,grad,stroke,glare}=g
  box(grad(0,0,0,218,'#1f233c','#336d84','#85b7bd','#425176'),0,0,408,220)
  shape('#202745',0,0,408,0,344,40,58,40)
  for(let x=19;x<404;x+=68) {
    box('#14314c',x,0,7,182)
    shape('#7691b7',x+4,0,x+45,55,x+52,55,x+9,0)
  }
  box(ink,0,172,408,19)
  box('#ffb684',0,171,408,2)
  box('#bff8e3',13,43,381,4)
  if(shade) {
    for(let k=0;k<12;k++) {
      const y=38+8*k
      box('#17304be3',8,y,393,4)
      shape('#88b8bd99',9,y+4,398,y+4,398,y+6,9,y+6)
    }
    for(const x of [61,128,206,330]) {
      box(ink,x-13,123,44,27)
      box(ink,x+7,144,3,17)
      box('#37597a',x-9,127,31,2)
    }
    stroke(ink,7,19,159,389,159)
    for(let x=6;x<407;x+=99)box(ink,x,39,8,174)
    box('#d29172',190,39,2,170)
  } else {
    // Hammered copper mobile above a narrow black plinth.
    box(ink,147,134,113,47)
    box('#477679',154,137,22,42)
    box('#dbaf7d',147,132,113,3)
    path('#35455f','M163 122Q133 49 213 75Q182 110 242 115L199 136Z')
    path('#d48564','M157 113Q116 54 216 72Q169 92 241 116Q188 122 154 80Z')
    path('#ffbd82','M143 95Q137 54 216 72L185 78Q161 74 143 95Z')
    oval('#fcc486',226,83,22)
    oval('#ab5761',234,88,16)
    glare(210,67,46,'#ffc36e9c')
    leafPot(302,198,1.08)
    leafPot(73,199,.91)
    for(const x of [96,315])box(ink,x,4,9,208)
  }
}

function home(g,{leafPot},cat) {
  const {box,shape,path,stroke,oval,grad,glare,random}=g
  box(grad(0,11,0,206,ink,cat?'#c05d4c':'#56567d',cat?'#ffb477':'#977782',plum),0,0,408,220)
  if(cat) {
    box(ink,40,151,144,29)
    stroke(ink,4,122,151,122,87)
    shape(gilt,73,114,103,74,143,74,173,114)
    box('#fff8c3',72,113,101,3)
    glare(121,115,91,'#ffa73ec4')
    path(ink,'M270 191Q267 173 285 159L278 145L280 126L291 136L310 134L326 123L325 147L312 160L327 193Z')
    path(ink,'M281 185C204 183 251 114 225 122',9)
    oval(gilt,289,144,2)
    oval(gilt,307,144,2)
  } else {
    leafPot(247,197,1.1)
    for(let x=62;x<188;x+=20) {
      const y=108+random()*37
      box('#301b34',x,y,18,172-y)
      box('#ae745c',x+3,y+4,14,4)
    }
    box(ink,13,164,184,42)
  }
  for(let x=0;x<408;x+=39) {
    if(x>85&&x<334)continue
    shape(cat?'#553048e8':'#2f2341ec',x,0,x+53,0,x+45,165,x+58,210,x,211)
    shape('#914755b7',x,0,x+17,0,x+8,197,x,147)
  }
  const shutters=cat?3:9
  for(let j=0;j<shutters;j++) {
    box(ink,12,9+j*10,384,7)
    box('#e7a271',12,17+j*10,384,1)
  }
  box(ink,197,0,17,220)
  box(ink,0,91,407,8)
  for(let x=20;x<403;x+=39)box(ink,x,112,5,110)
  for(const y of [114,194])box(ink,0,y,408,6)
  box('#eba677',5,113,385,1.6)
}

function boxOffice(g,{lamp},disco) {
  const {box,type,grad,shape,oval,stroke,path}=g
  box(grad(0,0,0,206,ink,plum,ink),0,0,408,220)
  const main=disco?'#62eaca':'#ffae48'
  for(let x=6;x<394;x+=27) {
    box('#6b293f',x,20,11,193)
    box('#b2434e',x+8,20,3,169)
  }
  for(const x of [65,342]) {
    lamp(x,31)
    box('#291b35',x-32,79,64,73)
    box('#c58765',x-29,82,58,69)
    box('#3c2039',x-25,86,50,62)
    type('#ffdc9c',x===65?'TODAY':'TICKETS',x,98,45,11)
    type(main,x===65?'6 • 9':'$ 8',x,122,37,14)
  }
  box('#f8d892',128,15,152,195)
  box(ink,131,18,146,189)
  box(disco?'#b43567':'#ba4337',136,21,136,181)
  type(main,disco?'RENTALS':'LIVE',204,44,123,23,'italic bold')
  if(disco) {
    for(let j=0;j<7;j++)stroke('#f2bc7a',3,144,87+9*j,237,67+11*j)
    path(ink,'M168 92L200 77L216 110Q261 112 254 140L169 146Z')
    stroke(main,4,170,93,197,80,212,111,236,115)
    for(let y=86;y<113;y+=8)stroke(main,2,195,y+4,206,y)
    for(const x of [183,236]) {
      oval(ink,x,147,12)
      oval(main,x,145,9)
      oval(ink,x,145,4)
    }
  } else {
    oval(main,204,114,55)
    path(ink,'M159 120L220 99L253 70V142L217 126L158 128Z')
    stroke(ink,8,172,126,178,143,204,139,199,94)
    stroke(ink,5,188,98,194,133)
  }
  type('#fce1af',disco?'ALL SIZES':'E V E R Y   F R I',204,183,108,11)
  for(let y=22;y<209;y+=11)for(const x of [118,290])oval('#ffeaaf',x,y,3)
}

export function foyer(g,room,i) {
  switch(i) {
    case 12: case 13: lobby(g,room,i===13); break
    case 14: gallery(g,room); break
    case 15: case 17: rollgate(g,i===15); break
    case 16: workshop(g); break
    case 18: case 19: office(g,room,i===19); break
    case 20: case 21: home(g,room,i===20); break
    case 22: case 23: boxOffice(g,room,i===23); break
  }
}
