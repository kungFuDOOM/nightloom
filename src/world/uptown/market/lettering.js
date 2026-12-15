import {shops} from './merchants.js'

const bulb='#fff3b5', ink='#171329', red='#ff625e'

function tubes(g) {
  const {c,type,path,stroke,shape,oval,glare}=g
  for(const dir of [1,-1]) {
    const x=dir===1?0:680
    for(const j of [16,64])stroke('#ed4979',2.6,x,j,x+dir*134,j)
    const a=x+dir*166
    shape('#ee5485',a,8,a+6,32,a+24,40,a+6,48,a,72,a-6,47,a-24,40,a-6,32)
    oval('#fffcd2',a,40,5)
    glare(a,40,36,'#ff437ed4')
    type('#ffebcd',dir===1?'S K A T E':'L A T E',x+dir*65,41,102,19,'italic bold',3)
  }
  // Bent around one jig. The long leg of the R passes below the wheels.
  const letters=new Path2D(
    'M209 37Q197 26 230 15C304 -6 301 36 246 40L277 62M250 14L215 64'+
    'M330 13C307 5 269 70 306 60C330 56 368 0 318 23'+
    'M342 54C387 28 403 3 388 9C371 15 333 89 387 51'+
    'M387 51C424 32 457 2 439 10C420 20 382 94 469 43'+
    'M467 51C430 71 342 58 276 73')
  c.save()
  c.lineJoin=c.lineCap='round'
  c.translate(2,3)
  path('#9d1f5e',letters,9)
  c.translate(-2,-3)
  path('#42d5bd',letters,6.8)
  path('#dfffe0',letters,3.2)
  c.restore()
}

function keys(g) {
  const {path,box,grad,shape}=g
  const brass=grad(0,7,0,69,'#ffe69c','#ea9d4f','#ffe5ae')
  for(let k=0;k<14;k++){
    for(const left of [0,484]) {
      const x=left+14*k
      box(k%7===2?'#dea477':'#e5c391',x,17,13,46)
      if(![2,6].includes(k%7))box(ink,x+9,17,8,28)
    }
  }
  for(const y of [9,67])box(brass,0,y,680,3)
  for(const x of [218,462]) {
    shape(brass,x,12,x+10,40,x,68,x-10,40)
    shape('#d54647',x,23,x+4,40,x,57,x-4,40)
  }
  path(brass,'M287 29L277 32C270 11 248 23 251 43Q254 66 276 49L284 55C262 81 233 59 240 33C245 12 276 2 287 29Z'+
    'M311 15A22 25 0 1 0 312 15ZM311 23A12 17 0 1 1 310 23Z'+
    'M341 15H351V65H341ZM354 15C394 14 394 66 354 65V57C381 54 378 24 354 23Z'+
    'M384 65L401 15H413L432 65H421L407 26L395 65Z M402 48H412V56H402Z')
  box('#ffecaf',305,37,12,6)
}

function painted(g,i) {
  const {shape,path,stroke,oval,type,box,at,grad}=g
  const [,,base,paint]=shops[i]
  const relief=(word,x,y,w,h,font='bold')=>{
    type('#1d16339f',word,x+3,y+4,w,h,font,5)
    type(paint,word,x,y,w,h,font,2)
  }
  if(i===2) {
    for(const x of [58,622]) at(x,40,x===58?-.32:.32,()=>{
      path('#f4ad5f','M-39 5 C-26 -24 26 -28 39 5Q22 19 -39 15Z')
      for(const u of [-20,0,20])stroke(base,3,u-8,-18,u+2,-1)
      path('#ffeaab','M-39 9 Q5 15 39 5 L32 11 Q10 18 -35 13Z')
    })
    relief('FRESH',182,39,130,25,'bold serif')
    relief('BREAD',500,39,120,25,'bold serif')
    at(338,39,-.055,()=>relief('Bakery',0,0,159,57,'italic bold serif'))
    for(const x of [119,435])for(const y of [16,61])box('#d59162',x,y,128,3)
  }
  if(i===3) {
    for(const x of [60,620]) {
      path('#ffd16e',`M${x-34} 34h68q-5 22 -27 25v6h-14v-6q-21 -2 -27 -25`)
      for(let j=-1;j<2;j++)path(bulb,`M${x+j*12} 29q6 -8 0 -12l-1 -5`,2)
      stroke(ink,3,x-32,40,x+32,40)
      stroke(ink,3,x+8,33,x+44,12)
      stroke(ink,3,x+17,33,x+44,18)
    }
    relief('N O O D L E S',340,37,267,43,'bold')
    for(const [x,title] of [[145,'SOUP'],[535,'BUNS']]) {
      type(bulb,title,x,38,84,21,'bold')
      for(const y of [18,56])box('#f29c5e',x-39,y,78,2)
    }
    for(const y of [4,73])box('#ffd673',0,y,680,3)
  }
  if(i===4) {
    for(const x of [63,617]) {
      for(let j=0;j<12;j++)stroke('#87a2ac',1,x,40,x+26*Math.cos(j*.524),40+26*Math.sin(j*.524))
      path(paint,`M${x-28} 40a28 28 0 1 0 56 0a28 28 0 1 0 -56 0`,4)
      oval(bulb,x,40,4)
    }
    for(let j=0;j<3;j++)for(const x of [102,539]) {
      const u=x+12*j
      shape(j===2?'#ef7857':paint,u,65,u+23,14,u+30,14,u+8,65)
    }
    type('#fff2c0','REPAIRS',215,40,113,22,'italic bold')
    type('#fff2c0','PARTS',477,40,89,22,'italic bold')
    relief('BIKES',346,38,139,48,'italic bold')
  }
  if(i===5) {
    const citrus=grad(0,19,0,70,'#ffcb62','#ef8052')
    for(const x of [55,625]) {
      oval(citrus,x,47,26,21,.15)
      oval('#accb8f',x-11,19,14,6,.27)
      oval('#e5da80',x+13,16,14,6,-.38)
      oval('#ffe5a3',x-11,39,7,4,-.54)
    }
    for(const x of [106,462])for(const y of [17,60])box('#758e7c',x,y,112,3)
    type(bulb,'F R U T A',162,40,94,20)
    type(bulb,'V E R D U R A',518,40,103,20)
    relief('GROCERY',340,38,207,43,'bold serif')
  }
}

function enamel(g,i) {
  const {box,type,oval,shape,stroke,path,at}=g
  const [name,,base,paint]=shops[i]
  const title=[
    'C A F É','TAILOR','RECORDS','LAUNDRY','Flowers','OPTIC',
    'HARDWARE','PIZZA','BAGELS','CRAB HOUSE','J A Z Z','Cabaret',
    'H O T E L','COFFEE','Trattoria','G A L L E R Y','Atelier','PRODUCE',
    'DELI','FREIGHT','T I L E','M U S I C','Sweets','B I S T R O'
  ][i-6] ?? name
  const fancy=[7,10,17,18,20,22,28,29].includes(i)
  const font=fancy?(title===title.toUpperCase()?'bold serif':'italic bold serif')
    :i%4===0?'italic bold':'bold'
  const w=[197,256,249,253,248,196,285,177,238,264,202,276,231,225,288,258,245,259,140,230,177,223,221,211][i-6]
  if(![9,11,14,15,23].includes(i))type(ink+'a0',title,275,43,w,fancy?43:40,font,4)
  type(paint,title,272,39,w,fancy?43:40,font,fancy?1:3)
  const sides={
    6:['TEA','CAKES'],7:['CUSTOM','SUITS'],8:['BUY','SELL'],9:['WASH','FOLD'],12:['PAINT','TOOLS'],
    13:['SLICES','PIES'],14:['HAND','ROLLED'],16:['LIVE','TONIGHT'],17:['DINNER','DANCE'],
    19:['FRESH','DAILY'],20:['VINO','PANE'],23:['FRESH','LOCAL'],24:['HEROES','SALADS'],
    25:['PICK UP','DELIVERY'],26:['GLASS','STONE'],27:['VINYL','TAPES'],28:['CAKE','CANDY']
  }[i]
  for(let j=0;j<2;j++) {
    const x=j?483:61
    if(sides) {
      const w2=i===24?112:i===13?103:88
      type(paint,sides[j],x,40,w2,18,i%2?'bold':'bold serif')
      if(i===16||i===17) {
        for(let k=0;k<5;k++)for(const y of [17,63])oval('#ffeb92',x-36+k*18,y,2.3)
      } else if(i===25||i===9||i===14) {
        box(paint,x-43,15,85,4)
        box(paint,x-43,61,85,4)
      } else {
        const a=j?428:116
        box(paint,a,18,2,45)
      }
    } else if(i===10) {
      for(let k=0;k<9;k++)oval(k%2?paint:'#ed9872',x+16*Math.sin(k*.7),40+16*Math.cos(k*.7),6,13,-k*.7)
      oval(base,x,40,9)
      oval('#ffbd56',x,40,6)
    } else if(i===11) {
      at(x,40,-.08,()=>{
        path(paint,'M-46 -10h14 M-5 -4q6 -4 10 0M34 -10h12 M-20 -14A15 14 0 1 1 -21 -14 M20 -14A15 14 0 1 1 19 -14',5)
        oval('#93b8b5',-20,1,11,10)
        oval('#93b8b5',20,1,11,10)
      })
    } else if(i===15) {
      at(x,40,0,()=>{
        oval(paint,0,4,20,12)
        for(const dir of [-1,1]) {
          stroke(paint,4,dir*15,2,dir*29,-4,dir*37,-16)
          shape(paint,dir*26,-7,dir*32,-27,dir*36,-19,dir*45,-25,dir*43,-12,dir*33,-6)
          for(let k=0;k<3;k++)stroke(paint,3,dir*12,2+k*5,dir*(26+k*2),4+k*6,dir*(36-k),7+k*9)
          oval(base,dir*7,1,3)
        }
      })
    } else if(i===18) {
      for(const y of [29,40,51])box(paint,x-62,y,125,3)
      shape(paint,x,10,x+15,40,x,71,x-15,40)
      shape(base,x,24,x+6,40,x,56,x-6,40)
    } else if(i===22||i===29) {
      for(const y of [37,43])box(paint,x-37,y,74,1.8)
      oval(base,x,40,12)
      shape(paint,x,22,x+5,40,x,58,x-5,40)
    }
  }
  if(i===21||i===23||i===19||i===12||i===27) {
    for(let j=0;j<3;j++)for(const y of [4,72])box(paint,0,y+j*1.5,544,.9)
  }
}

function table(g,i) {
  const {type,stroke,oval,path,at,box,shape}=g
  const [,,base,paint]=shops[i]
  const title=['Swing Café','Jasmine','Pastelitos','Tea House'][i-30]
  if(i===30) {
    for(const x of [59,485]) {
      oval(paint,x,41,32)
      oval(base,x,41,23)
      oval(paint,x,41,8)
      for(let j=0;j<5;j++)stroke('#dc9684',2,x-41,22+j*8,x-30,22+j*8)
    }
    at(272,39,-.04,()=>type(paint,title,0,0,303,55,'italic bold serif'))
    return
  }
  if(i===32) {
    for(const x of [64,480]) {
      for(const y of [12,68])box('#f5cb73',x-53,y,106,2.2)
      type('#ffe4b4',x===64?'GUAYABA':'QUESO',x,40,102,22,'bold')
    }
    type('#572637',title,275,42,277,47,'italic bold serif',5)
    type(paint,title,272,37,277,47,'italic bold serif',1)
    return
  }
  for(const x of [40,504]) {
    at(x,39,0,()=>{
      path(paint,'M-27 -5H27Q25 14 10 18H-12Q-24 13 -27 -5Z')
      stroke(paint,2.8,-24,22,24,22)
      path(paint,'M-10 -11Q-17 -17 -9 -26 M0 -11Q-7 -17 1 -26 M11 -11Q4 -17 12 -26',2.2)
    })
  }
  for(const x of [113,431]) {
    const label=x===113?'BAO':'DIM SUM'
    type(paint,label,x,41,x===113?65:81,20,'bold')
  }
  for(const x of [160,384])shape(paint,x,21,x+4,40,x,59,x-4,40)
  type(paint,title,272,39,198,42,'italic bold serif')
}

export function lettering(g,i) {
  const {box,grad,drag,random,shape}=g, [,,base]=shops[i]
  const w=i<6?680:544
  box(base,0,0,w,80)
  if(i===0)tubes(g)
  else if(i===1)keys(g)
  else if(i<6)painted(g,i)
  else if(i<30)enamel(g,i)
  else table(g,i)
  if(i!==0)box(grad(0,0,24,80,'#17112842','#ffce7718','#fab57900','#44142d48'),0,0,w,80)
  for(let j=0;j<16;j++) {
    const x=random()*w, y=random()>.5?0:80
    for(let k=0;k<4;k++) {
      const u=x+random()*10
      shape(k%2?'#f6e7b211':'#24152918',u,y,u+2+random()*12,y,u-3,y+(y?-35:35)*random())
    }
  }
  drag(0,0,w,7,38)
  drag(0,73,w,7,55)
  for(const y of [3,76])box('#fcdda580',0,y,w,1.2)
}
