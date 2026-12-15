import {ink,pine,paper,pearl,rose,sky,gold,plum,rect,stroke,oval,cut,turn,frame,label,fade,plane,leaf} from './ink.js'
import {type} from './paintedType.js'

// The faceplate has independent panes of enamel for the business, the owner
// and sometimes a small illustration. Either lettering treatment can stand alone.
export const trades = [
  'market','cafe','books','bakery','diner',
  'florist','tailor','cycles','records','deli',
  'laundry','pizza','barber','studio','hardware'
]
export const surnames = [
  "Nola's","June's","Rosa's","Dante's","Earl's","Ming's","Aki's",
  "Ravi's","Ida's","Lola's","Mo's","Suri's","Owen's","Kai's",
  "Vera's","Asha's","Maya's","Ivo's","Pablo's","Milo's","Zora's"
]
const corners=[
  'TIDAL','ANCHOR','VARNEY',
  'PAVILION','PEARL','BELLTREE',
  'MARLOWE','LINOTYPE','FEATHER',
  'GILT','LANTERN','EASTON',
  'JUNIPER','TWIN OAK','SENECA'
]

const rust='#ba3c32', moss='#236257', navy='#243456', red='#da4d37'
const warm='#ffe1a2', jade='#4db4ac', steel='#475971', blue='#2c547f'
const yolk='#ffb533', eggshell='#ffefd3', aubergine='#47273d'
const stripe='#cf4a3c', ochre='#ae5537', shell='#e9d5ac'

// First layer for each trade followed by a second faceplate with its own
// shop colors. Last set belongs to industrial and residential buildings.
const faces = [
  ['MARKET',             moss,     paper,   'FRUIT   •   VEGETABLES'],
  ['COFFEE',             '#573440',eggshell,'ROASTED   HERE'],
  ['B O O K S',          '#293750',shell,   'BOUGHT  AND  SOLD'],
  ['BAKERY',             warm,     rust,    'SINCE  1965'],
  ['DINER',              '#943b3c',pearl,   'BREAKFAST  •  LUNCH'],
  ['FLOWERS',            '#2b494a','#ffdcb4',''],
  ['TAILORS',            navy,     warm,    'CLEANING   •   PRESSING'],
  ['CYCLES',             yolk,     navy,    ''],
  ['RECORDS',            aubergine,pearl,   ''],
  ['DELI  •  GROCERY',   red,      eggshell,''],
  ['WASH  &  DRY',       '#357a8d',pearl,   ''],
  ['PIZZERIA',           moss,     eggshell,''],
  ['BARBER  SHOP',       warm,     navy,    ''],
  ['S T U D I O',        '#34293b',paper,   ''],
  ['HARDWARE',           '#a03a39',paper,   ''],
  ['FRESH PRODUCE',      eggshell, moss,    ''],
  ['ESPRESSO',           '#244047',shell,   ''],
  ['USED BOOKS',         '#c99663',aubergine,''],
  ['PANADERÍA',          '#a63244',eggshell,'PAN  DE  LA  CASA'],
  ['LUNCHEONETTE',       shell,    red,     ''],
  ['FLOWER SHOP',        '#f5d0b0',pine,    ''],
  ['ALTERATIONS',        '#345050',shell,   ''],
  ['BIKE SHOP',          '#34415a',yolk,    'PARTS       SALES       REPAIR'],
  ['V I N Y L',          yolk,     ink,     ''],
  ['SANDWICHES',         navy,     eggshell,'COLD  CUTS      •      HOT  LUNCH'],
  ['LAUNDROMAT',         '#ede4cf',blue,    ''],
  ['PIZZA',              stripe,   eggshell,'BY THE SLICE'],
  ['CUTS',               '#342533',eggshell,'SHAVE       TRIM       STYLE'],
  ['FINE ART',           '#ede3d2',ink,     ''],
  ['TOOLS',              navy,     shell,   'LOCKS   •   PAINT'],
  ['STORAGE',            '#58616b',paper,   ''],
  ['FREIGHT',            '#904436',shell,   ''],
  ['MACHINE CO',         '#b8875c',ink,     ''],
  ['WORKSHOPS',          '#2a4b54',shell,   ''],
  ['T O W E R',          '#383340',shell,   ''],
  ['H O U S E',          pine,     warm,    ''],
  ['ARCADE',             '#844837',paper,   ''],
  ['SAVINGS',            '#333039',shell,   ''],
  ['CENTER',             '#5c6164',eggshell,''],
  ['EXCHANGE',           '#374455',shell,   ''],
  ['BUILDING',           '#465260',eggshell,''],
  ['P L A Z A',          '#26393c',warm,    ''],
  ['COURT',              aubergine,warm,    ''],
  ['H A L L',            navy,     paper,   ''],
  ['L O F T S',          '#3a493e',shell,   '']
]
export const baseColors = faces.map(([,bg])=>parseInt(bg.slice(1),16))
export const lightColors = faces.map(([,bg,fg])=>parseInt(fg.slice(1),16))

function striped(c,x) {
  c.save()
  c.beginPath()
  c.rect(x-6,2,12,26)
  c.clip()
  rect(c,pearl,x-6,2,12,26)
  for(let i=-1;i<4;i++) stroke(c,i%2===0 ? red : blue,4,x-10,i*8+10,x+10,i*8-3)
  c.restore()
}

function sprig(c,x,y,facing,color) {
  turn(c,x,y,0,facing,1)
  cut(c,color,'M0 0 Q12 -1 17 -14',1.2)
  leaf(c,color,3,0,3,8,0)
  leaf(c,color,6,-2,4,1,10)
  leaf(c,color,10,-4,4,10,-2)
  leaf(c,color,14,-9,4,10,3)
  leaf(c,color,15,-10,4,3,9)
  c.restore()
}

function age(c,r,w,h,n=28) {
  rect(c,fade(c,0,0,0,h,'#25182b3a','#fff3cb12','#1014343b'),0,0,w,h)
  for(let i=0;i<n;i++) {
    const y=i%2 ? r()*h : (r()>.5 ? 2+r()*2 : h-2-r()*2)
    rect(c,r()<.55 ? '#221c3745' : '#fff3d448',r()*w,y,.5+r()*2.3,.35+r())
  }
}

export function marquee(c,i,r) {
  const [name,base,col,sub]=faces[i]
  rect(c,base,0,0,192,30)
  const shadow=base===warm || col===ink ? '#bf7644' : '#230f32b8'
  if(i===0 || i===5 || i===20) {
    sprig(c,36,24,-1,i===0?yolk:col)
    sprig(c,156,24,1,i===0?yolk:col)
  }
  if(i===4 || i===7 || i===10 || i===23 || i===26 || i===29) {
    for(let j=0;j<3;j++) {
      const accent=i===26 ? '#edcb71' : i===4 ? '#ffb68c' : col
      rect(c,accent,6,11+3.3*j,21-j*3,1.8)
      rect(c,accent,165+3*j,11+3.3*j,21-j*3,1.8)
    }
  }
  if(i===9 || i===11 || i===18 || i===19 || i===24 || i===25) {
    const accent=i===11 || i===19 ? red : i===25 ? jade : i===24 ? rose : gold
    for (const y of [3.2,25.2]) rect(c,accent,1,y,190,1.35)
  }
  if(i===12) { striped(c,13); striped(c,179) }
  if(i===11) {
    for(const x of [18,173]) {
      turn(c,x,14,0,.65)
      slice(c)
      c.restore()
    }
  }
  if(i===8 || i===22) {
    for(const x of [15,177]) {
      oval(c,i===8 ? plum : rose,x,15,9)
      oval(c,ink,x,15,7.8)
      if(i===22) {
        oval(c,'#455361',x,15,6.6)
        for(let j=0;j<3;j++) {
          const u=6.4*Math.sin(j*1.047),v=6.4*Math.cos(j*1.047)
          stroke(c,paper,.75,x-u,15-v,x+u,15+v)
        }
      }
      oval(c,i===8 ? gold : paper,x,15,i===8 ? 3.4 : 1.9)
      oval(c,ink,x,15,.9)
    }
  }
  if(i===17) {
    for(const x of [17,175]) {
      for(let j=0;j<3;j++) {
        rect(c,col,x-6+j,8+j*5,12,4)
        rect(c,shell,x-4+j,9+j*5,9,2)
      }
    }
  }
  if(i===27) {
    for(const x of [26,166]) {
      turn(c,x,15,-.21)
      rect(c,col,-13,-5,27,2)
      for(let j=0;j<10;j++) rect(c,col,-13+j*2.8,-4,1.6,8-j*.29)
      c.restore()
    }
  }
  if([1,2,5,6,13,16,17,20,21,27,28,34,35,37,41,42,43].includes(i)) {
    frame(c,col,5,3.5,182,23,.8)
  }
  const serif=[2,5,6,13,16,17,20,28,34,35,37,39,42,43].includes(i)
  const w=[112,105,130,115,98,107,121,122,134,166,130,126,134,135,154,
    166,128,129,144,161,112,143,121,116,142,164,83,79,116,90][i] || 150
  if(serif) {
    const font=(i===5 || i===20) ? 'italic bold 20px serif' : 'bold 20px serif'
    const text=i===5 ? 'Flowers' : i===20 ? 'Flower Shop' : name
    const h=sub ? 11 : 14
    label(c,shadow,text,96.6,sub ? 13 : 16,w,h,font)
    label(c,col,text,96,sub ? 12 : 15,w,h,font)
  } else {
    const weight=i===4||i===10||i===26 ? 2.8 : i===9 || i===11 || i===18 || i===25 ? 2.55 : i>=34 ? 1.32 : 2.27
    const slant=[3,4,7,10,14,18,19,22,26,29,31].includes(i) ? .21 : 0
    const inline=i===4 || i===26 ? rose : i===25 ? sky : undefined
    const h=sub ? 13.5 : i===9 || i===11 || i===19 || i===25 || i>=34 ? 15.5 : 17.2
    type(c,name,96,sub ? 12.4 : 14.8,w,h,col,{slant,weight,shadow,inline,
      gap:i>=34 ? 7 : 4.5,arch:[3,11,27,36].includes(i)?1.7:0})
  }
  if(sub) {
    const length=Math.min(116,sub.length*4.1)
    label(c,col,sub,96,22.1,length,3.85)
    for(const dir of [-1,1]) rect(c,col,96-length*.5*dir-10*(1+dir)*.5-dir*3,21.5,10,.9)
  }
  if(i>=30 && i<34) for(const x of [8,184]) for(const y of [6,24]) {
    oval(c,ink,x,y,1.2)
    oval(c,pearl,x+.4,y-.5,.7)
  }
  age(c,r,192,30)
}

export function proprietor(c,i,r) {
  const script=i<surnames.length
  const title=script ? surnames[i] : corners[i-surnames.length]
  const [bg,col]=script ? [
    [paper,rust],[aubergine,warm],[moss,eggshell],[red,paper],[navy,eggshell],
    [eggshell,navy],[ochre,eggshell]
  ][i%7] : [[navy,shell],[pine,paper],[aubergine,shell],['#35303a',warm],[steel,eggshell]][Math.floor((i-surnames.length)/3)]
  rect(c,bg,0,0,80,30)
  if(script) {
    turn(c,40,15,-.046)
    type(c,title,0,-.95,Math.min(65,11.7*title.length),14.8,col,
      {script:true,weight:1.55,slant:.26,gap:1.95,shadow:'#391b3899'})
    cut(c,col,'M-30 9 Q-7 5.2 27 8 Q29 9 26 9.5 Q-14 7.5 -30 9')
    c.restore()
  } else {
    if(i%3===0) type(c,title,40,15,65,12.2,col,{weight:1.66})
    else label(c,col,title,40,15,64,11.5,'bold 20px serif')
    stroke(c,col,.8,6,6,74,6)
    stroke(c,col,.8,6,24,74,24)
  }
  age(c,r,80,30,11)
}

function slice(c) {
  plane(c,gold,-13,-9,12,-10,-2,14)
  cut(c,'#df7142','M-13 -8 Q-5 -13 12 -10',4)
  cut(c,paper,'M-12 -9 Q-2 -13 9 -10',1.3)
  for(const [x,y] of [[-6,-4],[4,-5],[-1,3]]) oval(c,rust,x,y,2.5)
}

function cup(c,color) {
  cut(c,color,'M7 -4 C18 -6 16 4 7 4',2.5)
  cut(c,color,'M-12 -6 L10 -6 Q8 7 -1 7 Q-11 7 -12 -6')
  cut(c,color,'M-15 8 Q-1 13 14 8')
  cut(c,color,'M-4 -9 Q-1 -10 -4 -13 T-4 -17 M1 -8 C5 -11 -2 -11 3 -15',1.25)
}

function bloom(c,col) {
  for(let j=0;j<7;j++) {
    c.rotate(Math.PI*2/7)
    oval(c,col,9,0,6,3.3)
  }
  oval(c,gold,0,0,5)
}

// Double-faced projecting box signs, seen first from up the block. Their
// silhouettes also serve as a shorthand for the trade on wider fascias.
export function blade(c,i,r) {
  const [,bg,col]=faces[i]
  rect(c,bg,-1,-1,56,56)
  turn(c,26.5,27)
  if(i%3!==0) oval(c,col,0,0,22.5)
  if(i%3!==0) oval(c,bg,0,0,21.4)
  else frame(c,col,-21.5,-21.5,43,43,1)
  switch(i) {
    case 0:
      oval(c,rose,-4,1,9.5,11,-.45)
      oval(c,red,4,1,9.2,11,.45)
      cut(c,pearl,'M-10 3 Q-11 -3 -8 -5 M-9 6 L-8 7',1.5)
      cut(c,col,'M0 -5 Q0 -12 -3 -15',1.7)
      leaf(c,col,0,-9,5,7,11)
      break
    case 1: case 4:
      cup(c,col)
      if(i===4) type(c,'24',-1,0,11,7.5,bg)
      break
    case 2:
      cut(c,col,'M-14 -10 Q-4 -12 0 -7 Q7 -12 14 -10 V9 Q5 7 0 12 Q-5 7 -14 9 Z')
      stroke(c,bg,1,0,-7,0,11)
      for (let k=0;k<4;k++) for(const d of [-1,1]) stroke(c,bg,.65,d*11,k*3-6,d*3,k*3-4)
      break
    case 3:
      c.rotate(-.6)
      oval(c,col,0,0,16,7.5)
      for(let k=-1;k<2;k++) stroke(c,bg,2,k*6-2,-5,k*6+1,2)
      break
    case 5: bloom(c,col); break
    case 6: case 12:
      for(let d=-1;d<=1;d+=2) {
        oval(c,col,6*d,8,4.5)
        oval(c,bg,6*d,8,2.75)
        plane(c,col,6*d,5,-7*d,-14,1*d,4)
      }
      oval(c,bg,0,0,1.4)
      break
    case 7:
      for(const x of [-10,10]) {
        oval(c,col,x,5,7)
        oval(c,bg,x,5,5.8)
      }
      stroke(c,col,1.6,-10,5,1,5,-4,-7,-7,-7,-2,-7)
      stroke(c,col,1.6,-10,5,-4,-4,6,-4,1,5,6,-4,3,-10,6,-10)
      stroke(c,col,1.5,10,5,6,-4)
      break
    case 8:
      oval(c,ink,0,0,17)
      for(const n of [11,13,15]) {
        c.rotate(.03)
        c.beginPath()
        c.arc(0,0,n,3.46,4.98)
        c.lineWidth=.8
        c.strokeStyle=col
        c.stroke()
      }
      oval(c,gold,0,0,6.4)
      oval(c,ink,0,0,2)
      break
    case 9:
      c.rotate(-.44)
      for(const [y,t] of [[-1,gold],[2,moss],[4,paper]]) oval(c,t,0,y,16,5.5)
      oval(c,moss,0,1,16.4,2)
      oval(c,col,0,-3,16,5)
      for (let j=0;j<7;j++) oval(c,ochre,j*3-9,-2-j%3,1,.35)
      break
    case 10:
      for(const [x,y,rad] of [[3,-13,2.7],[9,-9,3.9],[-8,-6,6.5],[-2,5,10.5]]) {
        oval(c,col,x,y,rad)
        oval(c,bg,x,y,rad-1.4)
        oval(c,col,x-rad*.52,y-rad*.37,rad*.12,rad*.23,.8)
      }
      break
    case 11: slice(c); break
    case 13:
      plane(c,rose,0,-16,13,9,-13,9)
      plane(c,gold,-7,-11,14,2,-7,14)
      oval(c,col,1,2,6.2)
      break
    case 14:
      oval(c,col,-5,-1,8)
      oval(c,bg,-5,-1,4)
      stroke(c,col,4,0,-1,15,-1)
      rect(c,col,8,-1,3,6)
      rect(c,col,13,-1,3,6)
      break
    case 15:
      cut(c,col,'M-16 14 V-6 H-12 V-14 H-8 V-3 L-1 -9 V-3 L7 -9 V-3 L16 -9 V14 Z')
      rect(c,bg,-9,4,6,10)
      rect(c,bg,2,4,6,10)
      break
    case 18:
      cut(c,col,'M-14 0 L0 -14 14 0 M-10 -4 V12 H10 V-4 M-3 12 V3 H3 V12',2)
      break
    default:
      for(let j=0;j<5;j++) {
        rect(c,col,-12+5*j,Math.abs(j-2)*4-13,3,19-Math.abs(j-2)*4)
        rect(c,col,-12+5*j,8,3,3)
      }
  }
  c.restore()
  age(c,r,53,54,9)
}

const bills = [
  ['JAZZ','AT DUSK',ink,gold],['MARKET','SUN  9–2',paper,moss],
  ['DANCE','SOCIAL',rust,paper],['POETRY','OPEN MIC',shell,navy],
  ['FOR','LEASE',navy,eggshell],['MISSING','PICKLES',gold,ink],
  ['SHOW','FRI  8PM',ink,sky],['LATE','SETS',eggshell,rust],
  ['OPEN','STUDIOS',moss,paper]
]

export function poster(c,i,r) {
  if(i>=9) {
    const morning=i===9
    const tone=morning ? navy : aubergine
    rect(c,'#e5d9b9',0,0,54,54)
    label(c,tone,'The Borough',26.5,7.8,45,7.4,'italic bold 20px serif')
    rect(c,tone,4,13,45,1)
    label(c,tone,morning ? 'DAWN OVER THE BAY' : 'BRING IT HOME!',26.5,18,45,5)
    rect(c,tone,4,22,30,15)
    if(morning) {
      oval(c,gold,18,29,5.5)
      for(let j=0;j<7;j++) {
        const h=r()*8
        rect(c,'#8d7361',5+j*4,36-h,3.5,h)
      }
    } else {
      oval(c,'#eedeb7',19,29,8,5.7)
      stroke(c,rose,1,12,25,21,30,23,35)
    }
    for(let row=0;row<16;row++) {
      const u=24+row*1.7
      for(let j=u<39 ? 2 : 0;j<3;j++) rect(c,tone,4+j*16,u,(j===2 ? 12 : 14)-r()*2,.87)
    }
    return
  }
  const [title,sub,bg,col]=bills[i]
  rect(c,bg,0,0,54,54)
  turn(c,26.7,26,0,1.28,1)
  if(i===0 || i===6) {
    c.rotate(.28)
    cut(c,col,'M4 -9 V7 C4 12 -6 13 -6 8 Q-6 4 2 4 L2 -10 Z M4 -10 Q12 -5 11 1 Q10 -3 4 -3')
    stroke(c,rose,1.8,-9,-5,-14,-9)
    stroke(c,rose,1.8,9,8,15,10)
  } else if(i===5) {
    cut(c,col,'M-10 -10 L-4 -6 Q0 -7 4 -6 L11 -10 L10 -2 Q13 7 0 10 Q-12 9 -10 -2Z')
    for(const d of [-1,1]) {
      oval(c,bg,d*4,1,1.7,1)
      stroke(c,bg,.4,d*5,5,d*10,5)
    }
    oval(c,bg,0,4,1)
  } else if(i===4) {
    rect(c,rose,-21,-10,42,20)
    type(c,sub,0,0,34,11,col)
  } else if(i===1) {
    leaf(c,moss,1,-5,5,5,8)
    oval(c,red,-4,2,6,7.4,-.28)
    oval(c,rose,4,2,6,7.4,.28)
    stroke(c,col,1.7,0,-4,-1,-9)
  } else if(i===2) {
    oval(c,col,-3,-7,3)
    stroke(c,col,2.6,-12,-5,-3,-1,2,-3,6,-10)
    plane(c,col,-5,-4,-2,-5,8,6,-8,4)
    stroke(c,col,2,-3,3,-5,9)
    stroke(c,col,2,3,5,10,9)
  } else if(i===3) {
    cut(c,col,'M-12 -8 Q-5 -11 0 -6 Q5 -10 12 -8 V6 Q5 4 0 8 Q-5 4 -12 6Z')
    stroke(c,bg,.8,0,-6,0,8)
    for(let j=0;j<3;j++) for(const d of [-1,1]) stroke(c,bg,.8,d*3,j*3-4,d*9,j*3-5)
  } else if(i===7) {
    oval(c,col,0,0,10)
    oval(c,ink,0,0,8)
    oval(c,col,0,0,3.5)
    oval(c,pearl,0,0,1)
  } else {
    plane(c,rose,-10,4,1,-11,11,7)
    plane(c,paper,-10,-10,6,2,-10,11)
    oval(c,gold,5,-3,6)
  }
  c.restore()
  type(c,title,26.5,9.2,43,8.4,col,{weight:2.3,slant:i%2 ? .12 : 0})
  if(i!==4) label(c,col,sub,26.5,41,40,5.8)
  for(let j=0;j<3;j++) {
    rect(c,col,10+j*12,46.5,9,.8)
    rect(c,col,10+j*12,48.1,5+r()*4,.6)
  }
  age(c,r,53,54,12)
  plane(c,'#201b3873',42,54,49,49,53,47,53,54)
}
