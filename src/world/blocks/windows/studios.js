// The back wall of a single bay, drawn on a 220 × 192 grid. The lights
// and furniture share the same coordinates even in the curved openings.
// Keep the lightest values near the work. Leave room above it for sky.
const occupancy=[
  ['office','venetian','view','bench','atrium','records','meeting','monitor','call'],
  ['case','view','keys','drape','strings','keys','sofa','lamp','cello'],
  ['canvases','bench','view','venetian','frames','press','canvases','bench','paint'],
  ['records','view','screen','strings','files','booth','screen','records','music'],
  ['bolts','screen','view','venetian','canvases','plans','garden','keys','water'],
  ['bolts','drape','view','dress','case','dress','lamp','bolts','fit'],
  ['drape','case','view','venetian','garden','kitchen','lamp','sofa','read']
]

function brushes(c,roll,amber) {
  function box(x,y,w,h,p) {
    c.fillStyle=p
    c.fillRect(x,y,w,h)
  }
  function grad(x,y,u,v,...colors) {
    const g=c.createLinearGradient(x,y,u,v)
    colors.forEach((p,i)=>g.addColorStop(i/(colors.length-1),p))
    return g
  }
  function halo(x,y,r,p) {
    const g=c.createRadialGradient(x,y,1,x,y,r)
    g.addColorStop(0,p)
    g.addColorStop(1,p.slice(0,7)+'00')
    box(x-r,y-r,r*2,r*2,g)
  }
  function path(p,d) {
    c.fillStyle=p
    c.fill(new Path2D(d))
  }
  function oval(p,x,y,w,h,r=0) {
    c.fillStyle=p
    c.beginPath()
    c.ellipse(x,y,w,h,r,0,Math.PI*2)
    c.fill()
  }
  function poly(p,...points) {
    c.fillStyle=p
    c.beginPath()
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    c.fill()
  }
  const ink=amber?'#592642':'#211938'
  const edge=amber?'#ffc58a96':'#afc9eb6f'
  function at(fn,x,y,s=1,dir=1) {
    c.save()
    c.translate(x,y)
    c.scale(s*dir,s)
    fn(d)
    c.restore()
  }
  const d={c,box,grad,halo,path,oval,poly,roll,ink,edge,at,amber}
  return d
}

function venetian({box,grad,edge,amber},x,w,y,slats=true) {
  const base=amber?'#96475b':'#393959'
  box(x,0,w,y,grad(x,0,x+4,y,base,amber?'#d37a60':'#64607c'))
  if(slats) {
    for(let j=y-9;j>0;j-=7) {
      box(x,j,w,3,'#25153b69')
      box(x,j+3,w,1.5,edge)
    }
    for(const u of [x+10,x+w-13])box(u,0,2,y,'#34183871')
  } else {
    box(x+10,y,1.5,26,base)
    box(x+9,y+20,4,7,base)
  }
  box(x,y-4,w,5,base)
  box(x,y,w,1.5,edge)
}

function drape({path,grad,edge,amber}) {
  path(grad(0,0,40,65,'#261738',amber?'#ac4251':'#443553'),
    'M0 0H55Q55 72 23 126Q45 160 42 194H0Z')
  path('#26183b73','M9 0H26L12 123L29 194H13L8 130ZM32 0H44Q38 53 20 111Z')
  path('#ffa77a59','M54 0Q53 85 23 126Q45 160 42 194L36 186Q32 145 19 126Q44 73 49 0Z')
  path(edge,'M0 123L24 122L27 125L0 130ZM27 112Q52 57 54 0Q56 70 27 112Z')
}

function fern({path,oval,box,roll,ink,edge}) {
  path(ink,'M-13 0L-18 -25H17L11 0Z')
  box(-18,-25,36,2,edge)
  box(9,-22,3,14,'#ce785957')
  for(let i=-3;i<=3;i++) {
    const x=i*8+roll()*6-2,y=-83+13*roll()+Math.abs(x)*1.14
    const a=Math.atan2(x,-y-25)
    oval(ink,x*.55,y*.55-10,1.2,(22-y)*.33,a)
    oval(ink,x,y,4+roll()*2,11+4*roll(),a*1.47)
    oval(edge,x+2,y-3,1,6,a*1.47)
  }
}

function pile({box,ink,roll,edge}) {
  for(let i=0;i<5;i++) {
    const x=-19+roll()*5,w=23+13*roll()
    box(x,-i*6-6,w,6,ink)
    box(x+2,-i*6-5,w-6,3,i%2?'#b15b559c':edge)
  }
}

function spines({box,ink,roll,edge}) {
  for(let x=-23;x<19;) {
    const w=4+5*roll(),h=16+roll()*20
    box(x,-h,w,h,ink)
    box(x+1,-h,w*.62,h-3,roll()>.5?'#de855159':'#73acbe44')
    if(w>5)box(x,-h+4,w-1,1.7,edge)
    x+=w+1
  }
}

function library({box,at,ink,edge}) {
  box(-35,-119,72,119,'#30163268')
  box(-36,-120,5,120,ink)
  box(35,-120,5,120,ink)
  for(const y of [-117,-75,-35]) {
    box(-35,y,73,6,ink)
    box(-35,y,73,1.3,edge)
  }
  at(spines,-8,-75)
  at(pile,6,-35)
  at(spines,-7,0,.89)
}

function desk({box,ink,edge}) {
  box(-95,-5,190,10,ink)
  box(-95,-6,190,1.6,edge)
  box(-86,0,7,48,ink)
  box(58,0,33,48,ink)
  box(59,9,29,3,'#ffc17643')
}

function mug({path,oval,ink,edge}) {
  path(ink,'M-8 0V-14H6V-12Q18 -12 14 -5L6 -2V0ZM7 -10V-5Q17 -10 7 -10Z')
  oval(edge,-1,-14,7,1.4)
}

function pendant({box,halo,path,oval,ink}) {
  halo(0,6,64,'#ffe699bc')
  box(-1.1,-105,2.2,102,ink)
  path(ink,'M-19 2Q-17 -8 -4 -10L-4 -16H4L5 -10Q17 -8 20 2Z')
  oval('#ffefb7',0,2,19,2.5)
  oval('#fffee0',0,4,6,4)
}

function lamp({path,halo,ink,oval,edge}) {
  halo(0,-38,72,'#ffc769e3')
  path(ink,'M-17 0Q-16 -4 -8 -5L-1 -15V-45H2V-15L8 -5Q17 -4 17 0Z')
  path('#fff3b9','M-21 -32L-13 -60H11L21 -32Z')
  path('#ffab5c','M-21 -32L-13 -60H-5L-10 -33Z')
  oval('#fff8ca',0,-32,21,2)
  oval(edge,-5,-8,1.4,6,.4)
}

function laptop({box,path,ink,edge,halo,amber}) {
  if(amber)halo(-13,-19,50,'#80ceddae')
  path(ink,'M-40 0V-4H-15L-9 -33H34L28 0Z')
  box(-7,-32,39,1.5,edge)
  box(6,-22,4,3,'#b1d8ebbb')
}

// A spring-arm light over the drafter's board. The elevation on the
// wall matches the stepped roof and water tower outside.
function plans({at,box,halo,path,ink,oval,edge}) {
  box(124,45,77,53,'#345878ba')
  box(147,43,25,5,'#ffe299a8')
  path('#ffedb7ce','M131 91V89H136V71H147V60H166V69H185V89H195V91ZM138 89H183V71H164V62H149V73H138Z')
  for(let x=143;x<=177;x+=8)box(x,76,3,9,'#ffedb7ac')
  path('#ffedb7ce','M171 57L177 53L183 57V64H181V69H179V64H175V69H173V64H171Z')
  halo(81,118,76,'#ffed91e5')
  at(desk,89,164,.93)
  path(ink,'M20 159Q23 154 32 154L12 101L61 65L65 69L18 103L36 150L41 154H48L51 159Z')
  path(ink,'M41 152L22 104L64 73L63 70L18 103L38 152ZM55 69L60 60L70 66Q88 58 94 72L66 94Q57 86 64 76Z')
  oval(ink,17,103,7,7)
  oval(edge,17,103,3,3)
  oval('#fffbc5',81,83,18,3,-.64)
  oval('#fffbc5',83,85,6,6)
  path('#fff4bd','M56 158L61 150H128L143 157Z')
  at(mug,151,159,.93)
  path(ink,'M177 192L166 120L176 118L186 159L190 103L203 105L198 164L209 128L219 131L205 192Z')
  box(174,154,37,39,ink)
  box(175,154,34,2,edge)
}

function pinboard({box,poly,roll,edge}) {
  box(-32,-27,65,54,'#4e243f67')
  box(-30,-25,61,1.5,edge)
  for(let i=0;i<7;i++) {
    const x=-28+i%4*14+roll()*3,y=-20+Math.floor(i/4)*20+roll()*3
    const a=roll()*7-3
    poly(i%3?'#ffd29c94':'#59abc397',x,y,x+13,y-a,x+13+a,y-a+16,x+a,y+16)
    box(x+4,y,3,3,'#812a4757')
  }
}

function stand({box,path,ink,edge}) {
  path(ink,'M-28 0L-4 -99H3L30 0H23L0 -88L-23 0Z')
  box(-3,-119,6,91,ink)
  path(ink,'M-23 -99L26 -94L32 -33L-21 -38Z')
  path('#e08e6259','M-21 -95L23 -91L28 -38L-18 -41Z')
  path(edge,'M-17 -43L-8 -72L-4 -66L5 -87L9 -59L22 -65L24 -41Z')
  box(-26,-39,61,6,ink)
}

function dress({box,path,ink,edge}) {
  box(-2,-112,4,112,ink)
  path(ink,'M-8 -107V-99L-22 -93Q-14 -82 -19 -76L-12 -61L-21 -39Q0 -32 21 -39L12 -62L19 -76Q14 -82 22 -93L8 -99V-107Z')
  path('#d54a48c5','M-23 -93L-27 -72L-18 -70L-12 -62L-29 -20L28 -16L12 -62L19 -74L27 -69L22 -92L4 -85Z')
  path(edge,'M-22 -93L-8 -99L-10 -96L-17 -92L-14 -78ZM-17 -65H13V-62H-15Z')
}

function piano({box,ink,edge}) {
  box(-60,-66,120,66,ink)
  box(-60,-66,120,2,edge)
  box(-45,-63,72,24,'#c8735840')
  box(-61,-30,122,7,'#ffce94ae')
  for(let i=-59;i<55;i+=7)box(i,-30,3,4,ink)
  box(-61,-22,122,5,'#2418397b')
}

function viol({path,box,ink,edge}) {
  path(ink,'M-2 -97L3 -100L5 -91L2 -85L5 -59Q24 -54 13 -44Q10 -35 18 -31Q31 -6 0 -5Q-31 -6 -18 -31Q-10 -35 -13 -44Q-24 -54 -5 -59L-2 -85Z')
  path('#ff8a5c69','M4 -51Q17 -54 11 -43L6 -32Q19 -30 15 -15Q10 -5 2 -11Z')
  box(-1,-86,1.5,71,edge)
  box(-1,-8,2,9,ink)
}

// Rarely seen through the street windows. Keep the profile and gesture
// on a light wall, clear of the sash and its reflected highlight.
function figure(d,pose) {
  const {path,oval,poly,ink,edge,box}=d
  path(ink,'M-22 0L-17 -32Q-24 -58 -11 -63L-5 -67V-73C-19 -81 -13 -97 1 -97Q12 -97 12 -86L16 -78L13 -77L11 -72L5 -71L6 -67Q21 -59 14 -41L15 -28L20 0Z')
  if(pose==='water'||pose==='read'||pose==='fit')oval(ink,-10,-95,8,8)
  if(pose==='paint')path(ink,'M-12 -85C-26 -101 -12 -109 5 -102Q20 -98 17 -93L7 -90Z')
  if(pose==='music'||pose==='call') {
    for(let i=0;i<4;i++)oval(ink,-11+i*5,-92-5*Math.sin(i),7,6)
    if(pose==='music') {
      path('#271637','M-11 -88Q-6 -110 9 -92Q-2 -100 -6 -86Z')
      oval('#321a34',-6,-85,7,8)
      oval(edge,-7,-85,3,4)
    }
  }
  if(pose==='call'||pose==='read') {
    path(ink,'M5 -60L20 -44L18 -72L11 -81L16 -85L24 -78L31 -38Q30 -20 17 -29L4 -42Z')
    if(pose==='call')poly(ink,10,-89,17,-88,21,-71,14,-71)
    else path(ink,'M30 -20L24 -48L38 -42L54 -52L50 -24L39 -17Z')
  } else if(pose==='music') {
    path(ink,'M4 -56L26 -41L42 -55L48 -53L44 -46L28 -30L21 -30L5 -41Z')
    box(41,-70,3,70,ink)
    oval(ink,42,-78,8,13)
    box(35,-75,14,2,edge)
  } else {
    path(ink,'M4 -57Q12 -62 19 -48L26 -39L38 -48L42 -55L47 -53L43 -44L27 -27L22 -27L8 -39Z')
    if(pose==='paint')poly(ink,32,-46,56,-64,60,-64,38,-46)
    if(pose==='fit')path(edge,'M48 -50Q49 -29 61 -8Q45 -24 46 -51Z')
    if(pose==='water') {
      path(ink,'M34 -51H59V-46L77 -55L78 -52L59 -39V-34H34Z')
      path(edge,'M76 -55Q95 -50 95 -40Q93 -49 76 -54Z')
    }
  }
  path('#f584604d','M5 -66Q22 -60 17 -46L10 -54L4 -36L7 -55Z')
  path(edge,'M1 -97Q13 -97 12 -86L16 -78L12 -81L10 -89Z')
}

function furnish(d,scene) {
  const {at,box,path,oval,poly,ink,edge,roll,amber}=d
  function person(x,y,s,dir=1) {
    at(d=>figure(d,scene),x,y,s,dir)
  }
  switch(scene) {
    case 'call':
      person(42,194,1.21)
      at(desk,190,164,.89)
      at(laptop,157,159,.96)
      at(mug,121,159)
      break
    case 'cello':
      person(132,202,1.07,-1)
      at(viol,84,191,1.13)
      poly(ink,38,132,133,154,133,157,30,132)
      at(lamp,25,179,.63)
      break
    case 'paint':
      person(79,195,.93)
      at(stand,147,206,1.01)
      at(pile,25,187,1.1)
      break
    case 'music':
      person(99,197,1.12)
      at(pinboard,196,90,.85)
      at(piano,33,208,.91)
      break
    case 'water':
      person(154,192,1.33,-1)
      at(fern,45,191,.83)
      at(fern,13,191,1.13)
      break
    case 'fit':
      person(45,192,1.31)
      at(dress,110,201,1.27)
      at(spines,184,188,.81)
      break
    case 'read':
      person(44,190,1.05)
      at(desk,112,179)
      at(lamp,180,173,.95)
      at(pile,131,174,.76)
      break
    case 'plans':
      plans(d)
      break
    case 'office':
    case 'monitor':
      at(pinboard,51,99,1.03)
      at(desk,96,163)
      at(laptop,117,157)
      at(mug,67,157,.84)
      if(amber)at(lamp,30,157,.86)
      break
    case 'meeting':
      for(const x of [21,74,176]) {
        path(ink,'M'+(x-21)+' 174v-35q21 -9 42 0v35Z')
        box(x-2,170,5,25,ink)
      }
      at(desk,135,154,.86)
      at(mug,126,149)
      break
    case 'case':
    case 'files':
    case 'records':
      at(library,29,190,1.09)
      at(fern,30,59,.54)
      if(amber) {
        at(desk,198,166,.88)
        at(pile,141,160)
        at(lamp,184,161,.73)
      }
      break
    case 'strings':
      at(viol,164,190,1.22)
      at(pinboard,42,108,.91)
      break
    case 'keys':
      at(piano,126,198,1.19)
      at(spines,151,119,.86)
      at(fern,81,119,.6)
      break
    case 'lamp':
      at(desk,159,157,.89)
      at(spines,173,152)
      at(lamp,90,152,.82)
      at(fern,26,191,1.06)
      break
    case 'drape':
    case 'sofa':
      path(ink,'M30 200Q12 151 33 150L43 154Q47 134 73 137L167 140Q177 140 179 157Q199 143 196 165V197Z')
      path('#e77b663f','M45 160L55 133L85 149L79 164ZM88 160L87 141L102 147L113 164Z')
      if(amber)at(lamp,183,144,1.19)
      break
    case 'canvases':
    case 'frames':
      box(5,100,63,92,ink)
      poly('#a472674d',13,108,60,111,65,189,13,186)
      poly(ink,41,140,85,132,102,194,46,194)
      if(scene==='canvases')at(stand,137,196,1.13)
      break
    case 'press':
      // Ink roller, flywheel, platen and a ream waiting at the end.
      oval(ink,177,105,28,28)
      oval('#a9565555',177,105,21,21)
      box(141,104,70,4,ink)
      box(131,90,19,65,ink)
      box(94,133,77,9,ink)
      box(80,146,105,6,ink)
      box(112,151,55,43,ink)
      at(pile,45,188)
      break
    case 'bench':
      at(desk,80,158,.96)
      at(pile,124,153)
      at(spines,61,153,.77)
      if(amber)at(lamp,21,153,.81)
      break
    case 'booth':
      box(14,62,59,115,ink)
      for(const [y,r] of [[86,12],[134,23]]) {
        oval('#cb725869',43,y,r,r)
        oval(ink,43,y,r*.52,r*.52)
      }
      at(desk,145,163)
      at(laptop,165,157)
      break
    case 'screen':
      box(11,114,95,54,ink)
      box(15,118,87,44,amber?'#58628a':'#344869')
      if(amber) {
        for(let i=0;i<12;i++)box(23+roll()*65,123+roll()*32,3+12*roll(),1.8,'#96e4da93')
        box(56,139,18,2,'#f48379')
      }
      at(desk,90,172)
      at(laptop,156,166,.82)
      break
    case 'atrium':
      box(0,140,159,3,ink)
      box(11,141,2,50,ink)
      box(150,141,2,50,ink)
      at(fern,182,191,1.14)
      break
    case 'garden':
      // A hanging basket, trailing stems and a nursery tray.
      path(ink,'M43 0L22 66H66L46 0H48L69 67Q61 109 18 67L41 0Z')
      box(16,66,56,5,ink)
      box(19,70,46,2,edge)
      for(const [x,h] of [[17,131],[36,94],[54,116],[72,148]]) {
        path(ink,'M42 67Q'+x+' 34 '+x+' '+h+'Q'+(x+6)+' 40 42 67Z')
        for(let y=59;y<h;y+=12) {
          const a=y%24>12?1:-1
          oval(ink,x+4*a,y,5,10,-a*.85)
        }
      }
      at(desk,186,167)
      at(fern,129,162,.68)
      at(fern,184,162,1.19)
      break
    case 'bolts':
    case 'dress':
      box(128,80,95,3,ink)
      box(130,81,2,103,ink)
      for(let i=0;i<6;i++) {
        const x=141+15*i
        poly(i%2?ink:'#843752de',x,82,x+3,82,x+4,94,x+10,101,x+12,163-20*roll(),x-8,166-20*roll(),x-7,99,x,94)
        box(x+3,100,2,32,edge)
      }
      if(scene==='dress')at(dress,45,199,1.23)
      else if(amber)at(pinboard,48,119,.81)
      break
    case 'kitchen':
      box(0,169,220,31,ink)
      box(0,91,92,5,ink)
      for(const y of [91,169])for(let x=17;x<98;x+=23) {
        const h=11+25*roll()
        box(x-3,y-h,7,h,ink)
        box(x-8,y-h*.63,17,h*.63,ink)
        box(x+5,y-h*.55,2,6,edge)
      }
      at(fern,173,169,.98)
      break
  }
}

// Quiet silhouettes of the opposite block. Break the upper edge into
// long planes so it still reads behind blinds when the camera moves.
function rooftops({box,poly,roll},glint) {
  const tone='#1e1844aa'
  for(const [x,y,w] of [[94,79+roll()*31,77],[145,104+roll()*35,98],[-8,83+roll()*43,78]]) {
    poly(tone,x,y,x+w,y-9,x+w,192,x,192)
    poly('#e07f694a',x+w,y-9,x+w+21,y-2,x+w+21,192,x+w,192)
    poly(glint+'98',x+w,y-9,x+w+23,y-1,x+w,y-7)
    box(x+w,y-9,2,49,glint+'6c')
    box(x+22,y-13,23,9,tone)
    for(let j=0;j<4;j++)for(let i=0;i<3;i++) {
      box(x+13+17*j,y+12+24*i-2*j,6,10,roll()>.89?'#ffb58783':'#18123767')
    }
  }
}

function reflection(d,lit,scene,glint) {
  const {c,box,grad,poly,roll,amber}=d
  const y=26+roll()*85
  c.save()
  c.globalAlpha=amber?.24:.79
  if(scene==='view') {
    poly(grad(0,5,0,126,'#7a9ac643','#f9b8a5a1'),0,0,220,0,220,115,0,150)
    rooftops(d,glint)
  }
  // Old panes can have a blush of reflected clouds, a steeper glint or a
  // broad cold wash. Avoid stamping the same mark in every adjacent bay.
  if(lit===1||lit===2||lit===5||lit===7) {
    const cool=lit%2?'#70bafd47':'#ffb2995a'
    poly(cool,0,y+19,55,y+8,142,y+1,220,y-12,220,y-32,0,y-3)
    poly(glint+'aa',0,y+18,209,y-10,80,y+11,54,y+8,26,y+16)
  } else if(!amber) {
    box(0,0,220,117,grad(0,0,23,106,lit===4?'#5ebdd66a':'#a491cb4b','#9555af00'))
  }
  if(lit===3) {
    const x=16+roll()*126
    poly('#ace6fb67',x+45,0,x+56,0,x+4,y+32,x-9,y+40)
    poly('#fff5cda1',x+41,0,x+47,0,x-12,y+42)
    poly('#ff987da2',x-10,y+51,x+6,y+21,x+21,y+9)
  }
  for(let i=0;i<16;i++) {
    const x=roll()*213,v=roll()*157
    box(x,v,1+roll()*2,roll()*56+8,roll()>.49?'#fffefb27':'#150a352d')
  }
  c.restore()
}

export function studio(c,index,lit,roll,colors) {
  const [a,t,b,glint]=colors
  const scene=occupancy[index][lit]
  const amber=lit>4,rare=lit===8
  const d=brushes(c,roll,amber)
  const {box,grad,poly,halo,at}=d
  const side=roll()>.5
  const x=side?170:50,y=53+roll()*57
  box(0,0,220,192,grad(78,0,112+roll()*22,193,a,t,b))
  // Two walls and a line of ceiling. On the industrial floor a beam
  // crosses the top panes. The office has a longer wash from the strip lights.
  const rise=26+roll()*19
  const depth=29+roll()*38
  const edge=side?depth:220-depth
  const end=side?0:220
  poly('#331b4369',0,0,220,0,220,rise-8,edge,rise,0,rise+13)
  poly('#ffb98868',edge,rise,end,rise+(side?13:-8),edge,rise+2)
  box(end,0,edge-end,192,'#34153a37')
  if(index===2||index===4) {
    poly('#43214480',64,0,83,0,123,rise,115,rise)
    box(0,rise-4,220,6,'#361739a3')
    box(0,rise-4,220,1.6,glint+'ae')
  }
  if(amber) {
    const center=rare?113:x
    box(0,0,220,192,grad(0,10,220,40,'#3220525e','#ff9e420d','#e74e3b41'))
    halo(center,rare?113:y,rare?146:126,lit===5?'#ffbc68e9':'#ffef9ff1')
    if(rare||lit===6)halo(center,98,87,'#fff3aace')
    if(scene==='screen'||scene==='booth')halo(55,139,105,'#6fbde8c9')
    if((index===0||index===4&&!rare)&&scene!=='records'&&scene!=='keys') {
      for(const p of [29,151]) {
        halo(p+21,23,39,'#fff0b386')
        poly('#fff5c6df',p,16,p+31,15,p+43,20,p+8,23)
      }
    } else if(scene==='canvases'||scene==='kitchen'||scene==='keys') {
      for(const p of [33,188])at(pendant,p,scene==='kitchen'?43:65,.87)
    } else if(scene==='press'||scene==='dress'||scene==='records')at(pendant,scene==='dress'?178:85,56)
  } else if(lit===4) {
    halo(x,118,103,index%3===0?'#67e0db80':'#dea0c18a')
  }
  c.save()
  if(!amber)c.globalAlpha=lit===2?.44:.61
  furnish(d,scene)
  c.restore()
  if(scene==='drape'||scene==='sofa'||scene==='keys'||scene==='cello'||scene==='read'||scene==='fit') {
    const left=scene==='keys'||scene==='sofa'||scene==='drape'
    at(drape,left?0:220,0,1,left?1:-1)
    if(scene==='drape')at(drape,220,0,1,-1)
  } else if(scene==='venetian'||lit===3||lit===7||scene==='files') {
    const pitch=index===3||index===5?220/3:110
    venetian(d,side?0:220-pitch,pitch,45+roll()*(amber?36:90),scene!=='files')
  }
  reflection(d,lit,scene,glint)
  box(0,0,220,35,grad(0,0,0,35,'#21112f97','#21112f00'))
  box(0,160,220,32,grad(0,160,0,192,'#1c113300','#1c113377'))
  box(0,0,12,192,'#14112c5a')
  box(212,0,8,192,'#ffcb9c39')
}
