import {rng} from '../../batch.js'
import {both,brass,contact,face,far,ink,middle,near,pad,paper,pick,pine,rubber,steel} from './ink.js'
import {planting as orchard,pot} from './plants.js'
import {nap} from './cat.js'

const cedar={kind:'wood',color:0x925437}
const milk={kind:'paint',color:0xe7d8bb}

function bench(b,pass,s,cloth=false) {
  const trestle={kind:'wood',color:s.color}
  if (pass===far) {
    b.box(0,.745,0,1.55,.073,.549,pine)
    for (const d of both) for (const side of both)
      b.beam([.587*d,.018,.233*side],[.531*d,.705,-.157*side],.078,.066,trestle)
  } else if (pass===middle) {
    contact(b,0,0,1.458,.61,s.paving)
    b.box(0,.292,0,1.206,.067,.079,trestle)
    for (const d of both) b.box(.534*d,.68,0,.145,.075,.518,cedar)
    face(b,0,.722,.289,1.507,.013,cedar)
  } else {
    for (const d of both) {
      pad(b,0,.788,d*.09,1.525,.006,cedar)
      b.rod([d*.537,.39,0],[d*.614,.39,0],.023,steel,5)
      if (!cloth || d<0) face(b,d*.564,.75,.287,.061,.026,ink)
    }
    for (const x of [-.48,-.15,.205,.54]) {
      b.tri([x,.779,.282],[x+.041,.779,.282],[x+.066,.741,.282],0xf2b870)
    }
  }
}

// A new harbour print, still drying. The same workshop prints several
// editions with a different subject under the rising moon.
function picture(b,pass,r,x,y,z,w,h) {
  const blue=pick(r,[0x41728a,0x5a526e,0x47746e])
  const rose=pick(r,[0xd46248,0xc89067,0xb64b66])
  const subject=Math.floor(3*r())
  b.push(x,y,z)
  if (pass===far) b.box(0,h*.5,0,w,h,.043,paper)
  else if (pass===middle) {
    face(b,0,h*.55,.035,w*.865,h*.79,rose)
    face(b,0,h*.283,.047,w*.865,h*.254,blue)
    const a=w*(subject===1?-.168:.139), c=h*.701, radius=w*(subject===2?.209:.167)
    b.rod([a,c,.042],[a,c,.058],radius,0xffdd86,10)
  } else {
    if (subject===2) {
      // Old church, water tower and tenements.
      const skyline=[.29,.158,.214,.1,.073,.193,.094]
      for (let i=0;i<7;i++) {
        const height=skyline[i]*h
        const left=(i-3)*w*.119
        face(b,left,h*.407+height/2,.07,w*.119,height,ink)
        face(b,left+.018*w,h*.441,.079,w*.017,h*.023,0xf3af57)
      }
      b.tri([-.413*w,.69*h,.07],[-.339*w,.843*h,.07],[-.3*w,.69*h,.07],ink)
      face(b,.24*w,.65*h,.071,.076*w,.09*h,ink)
    } else if (subject===1) {
      b.tri([.038*w,.452*h,.071],[.038*w,.8*h,.071],[.323*w,.452*h,.071],paper)
      b.tri([-.219*w,.451*h,.071],[.001*w,.732*h,.071],[.001*w,.451*h,.071],ink)
      b.quad([-.166*w,.375*h,.071],[.284*w,.375*h,.071],[.354*w,.437*h,.071],[-.239*w,.437*h,.071],ink)
    } else {
      b.quad([-.33*w,.41*h,.059],[.225*w,.41*h,.059],[.312*w,.48*h,.059],[-.383*w,.48*h,.059],ink)
      face(b,-w*.164,h*.509,.061,w*.227,h*.081,ink)
      face(b,-w*.188,h*.585,.062,w*.073,h*.079,ink)
    }
    for (let i=0;i<4;i++) {
      face(b,w*(.12+.043*Math.sin(i*2)),h*(.2+i*.051),.062,w*(.13+.023*i),.009,0xffcf78)
      face(b,w*(-.26+.055*(i%2)),h*(.24+i*.05),.062,w*.138,.012,ink)
    }
    face(b,-.086*w,.095*h,.036,.342*w,.012,ink)
    face(b,.288*w,.107*h,.036,.134*w,.012,blue)
  }
  b.pop()
}

function openBook(b) {
  b.push(-.241,.851,.01,.14)
  b.box(0,.038,0,.444,.073,.286,{kind:'paper',color:0x965a4c})
  face(b,0,.039,.151,.423,.052,paper)
  b.box(0,.094,0,.403,.032,.254,ink,-.114)
  for (const d of both) {
    const side=[d*.168,.167,.109]
    b.quad([0,.111,.109],side,[side[0],.167,-.111],[0,.111,-.111],paper)
    b.tri([0,.111,.109],side,[side[0],.114,.109],0xc99d76)
    for (let j=0;j<5;j++) {
      const z=-.071+j*.03, v=d*(j===4?.098:.147)
      const rise=.119+Math.abs(v)/3
      b.quad([d*.03,.129,z],[v,rise,z],[v,rise,z+.009],[d*.03,.129,z+.009],ink)
    }
  }
  b.pop()
}

function studio(b,pass,s) {
  const r=rng(s.seed)
  const paint=pick(r,[0x3c8487,0xcb5c52,0xf19b37])
  bench(b,pass,s)
  picture(b,pass,r,-.298,.781,-.085,.613,.726)
  if (pass===far) {
    b.rod([.531,.781,.023],[.531,.998,.023],.101,steel,8)
    b.rod([.217,.781,-.118],[.217,.955,-.118],.072,0xc7894e,7)
  } else if (pass===middle) {
    b.rod([.531,.837,.023],[.531,.94,.023],.105,{kind:'paint',color:paint},8,.105,false)
    pad(b,.102,.8,.131,.479,.204,paper)
    for (const d of both) {
      b.beam([-.298+d*.199,.774,-.228],[-.298+d*.199,1.311,-.103],.038,.027,cedar)
    }
    for (let i=0;i<4;i++) {
      const x=.124+i*.064
      b.rod([.217,.939,-.12],[x,1.23-(i%2)*.088,-.089],.012,pine,4,.012,false)
      b.rod([x,1.224-(i%2)*.088,-.089],[x,1.288-(i%2)*.088,-.089],.023,i?paint:ink,4,.016,false)
    }
  } else {
    b.rod([.531,.98,.023],[.531,1.006,.023],.103,ink,8)
    b.rod([.531,1.005,.023],[.531,1.013,.023],.082,paint,8)
    b.rod([.217,.954,-.118],[.217,.968,-.118],.063,ink,6)
    for (let i=0;i<6;i++) {
      const x=.05+.586*r()
      const dye=i%2?paint:0xf1db9a
      b.tri([x,.782,.288],[x+.027,.782,.288],[x+.023,.713+r()*.048,.288],dye)
      pad(b,.016+i*.052,.813,.126,.041,.127,i%2===0?paint:0xd99754)
    }
    b.box(-.574,.797,.072,.274,.031,.048,brass,.169)
    b.box(-.694,.797,.092,.081,.033,.061,paint,.169)
  }
}

function music(b,pass,s) {
  const r=rng(s.seed)
  const casework={kind:'paint',color:pick(r,[0xc9673d,0x48878b,0xb58c4f])}
  bench(b,pass,s,true)
  b.push(-.314,.781,-.021,.113)
  if (pass===far) {
    b.box(0,.18,0,.554,.36,.21,casework)
  } else if (pass===middle) {
    face(b,0,.18,.12,.516,.319,ink)
    b.rod([-.094,.18,.117],[-.094,.18,.144],.139,brass,12)
    b.rod([-.094,.18,.143],[-.094,.18,.153],.119,rubber,10)
    face(b,.153,.238,.139,.169,.053,{color:0xffba69,glow:1.03})
    b.box(0,.431,0,.386,.027,.034,rubber)
    for (const d of both) b.box(d*.18,.392,0,.027,.068,.034,steel)
    b.beam([-.217,.322,-.062],[-.38,.738,-.062],.014,.014,steel)
  } else {
    for (let i=-4;i<=4;i++) face(b,-.094,.18+i*.022,.161,.228-i*i*.005,.006,steel)
    for (const d of both) b.rod([.153+d*.046,.123,.122],[.153+d*.046,.123,.164],.037,steel,7)
    face(b,.091+r()*.111,.238,.149,.009,.059,ink)
    face(b,.154,.28,.128,.161,.013,milk)
    b.box(-.383,.742,-.062,.027,.027,.027,ink)
  }
  b.pop()

  if (pass===far) {
    b.rod([.503,.781,-.079],[.503,1.103,-.079],.087,milk,8)
  } else if (pass===middle) {
    b.rod([.503,1.103,-.079],[.503,1.179,-.079],.076,casework,8)
    b.rod([.189,.781,.132],[.189,.909,.132],.059,milk,8,.069)
    pad(b,.134,.794,-.104,.334,.219,paper)
  } else {
    b.rod([.189,.909,.132],[.189,.917,.132],.055,0x4e3338,7)
    b.rod([.503,.998,-.079],[.503,1.021,-.079],.092,casework,8,.092,false)
    b.box(.284,.857,.132,.026,.082,.027,milk)
    for (const d of both) b.box(.267,.857+.039*d,.132,.064,.023,.026,milk)
    for (let i=0;i<4;i++) pad(b,.153,.805,-.151+i*.027,.202,.009,ink)
    const rag={kind:'cloth',color:casework.color}
    pad(b,.574,.793,.157,.239,.244,rag)
    b.quad([.458,.793,.279],[.693,.793,.279],[.734,.521,.325],[.476,.572,.31],rag)
    b.quad([.466,.716,.304],[.704,.702,.312],[.693,.737,.308],[.464,.743,.3],milk)
  }
}

function shelves(b,pass,s) {
  const r=rng(s.seed)
  const trim={kind:'wood',color:pick(r,[s.color,0x497774,0xb46348])}
  if (pass===far) {
    b.box(0,.42,-.197,1.448,.832,.063,trim)
    for (const d of both) b.box(.696*d,.42,0,.063,.836,.477,trim)
    for (const y of [.064,.423,.819]) b.box(0,y,0,1.344,.054,.454,pine)
  }
  if (pass===middle) contact(b,0,0,1.537,.553,s.paving)
  const covers=[0x9f4445,0xe2ad68,0xf5ddb8,0x577878,0xba6751,0x876770,0x5c6194,0x505572]
  for (const y of [.093,.452]) {
    const right=y<.4?.64:.185
    let x=-.658
    while (x<right-.076) {
      const w=.047+r()*.042, h=.18+r()*.116
      const z=.13+r()*.056
      const cover=pick(r,covers)
      if (pass===middle) b.box(x+w*.49,y+h/2,z-.116,w-.006,h,.232,{kind:'paper',color:cover})
      if (pass===near) {
        const hue=cover===0xf5ddb8?ink:paper
        if (w>.068) {
          face(b,x+w*.5,y+h-.048,z+.011,w*.63,.022,hue)
          face(b,x+w*.5,y+.033,z+.012,w*.79,.011,brass)
        } else face(b,x+w*.5,y+h*.48,z+.011,.009,h*.491,hue)
        pad(b,x+w*.5,y+h+.007,z-.108,w*.627,.18,paper)
      }
      x+=w
    }
  }
  if (s.seed%4===0) {
    if (pass===near) nap(b,-.202,.847,s.seed>>2)
  } else if (s.seed%4===2) {
    if (pass===near) openBook(b)
  } else {
    picture(b,pass,r,-.234,.847,-.09,.412,.404)
    if (pass===near) b.beam([-.23,.847,-.218],[-.23,1.096,-.107],.062,.027,pine)
  }
  pot(b,pass,.451,.846,.031,.134,.206,s.seed&2?0x508478:0xba6953,s.seed)
  if (pass===middle) {
    for (let i=0;i<3;i++) b.box(.414,.485+i*.074,.039,.347,.069,.26,covers[i],i*.048)
  } else if (pass===near) {
    for (let i=0;i<3;i++) {
      b.push(.414,.485+i*.074,.039,i*.048)
      face(b,0,0,.14,.315,.056,paper)
      face(b,.006,.004,.149,.263,.004,cedar)
      b.pop()
    }
    for (const d of both) {
      b.push(d*.727,0,0,d*Math.PI/2)
      face(b,0,.712,.012,.232,.109,cedar)
      face(b,0,.716,.022,.183,.056,ink)
      for (const y of [.087,.422,.802]) for (const x of [-.174,.174])
        face(b,x,y,.012,.022,.022,brass)
      b.pop()
    }
  }
}

export const radio={draw:music,w:1.54,h:1.11,d:.54}
export const screen={draw:studio,w:1.54,h:1.14,d:.54}
export const books={draw:shelves,w:1.46,h:1.06,d:.48}
export const planting={draw:orchard,w:1.32,h:.78,d:.5}
