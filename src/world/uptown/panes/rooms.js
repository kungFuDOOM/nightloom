import { furnish } from './furnishings.js'

// The far edge of the room, where a ceiling or an adjoining wall
// interrupts the light. Keep the centre of a lit room largely open.
function walls({w,h,row,col,rand,box,line,shape,shade,bulb,pool,light}) {
  const tower = row === 3 || row === 4
  const depth = (tower ? .28 : .17)*h
  const x = w*(rand()*.55+.28)
  const step = rand()*30-15
  shape('#1f153734', 0,0, w,0, w,depth+step, x,depth, 0,depth+14)
  if (col%3 !== 0) {
    shape(shade(x,0,w,h,'#19143444','#23153907'), x,depth, w,depth+step, w,h, x,h)
    line('#35153325',2,x,depth,x,h)
  }
  if (tower && col%3 !== 1) {
    for (let i=-1;i<2;i++) {
      const a=x+i*76
      const b=a+(a-x)*.35
      line('#1818324d',2, b,0, a,depth)
      if (i === 1 || (i === -1 && col%2)) continue
      const y=depth*.6, l=depth*.18
      if (light) pool('#e1ffee36',a+26,y,l*4)
      shape(bulb, b+12,y-l, b+58,y-l, a+53,y+3, a+19,y+3)
      line('#2e294557',2, a+19,y+4, a+53,y+4)
    }
  } else if (row === 1) {
    const y=depth+9
    box('#28173464',0,y,w,7)
    for(let i=0;i<3;i++) {
      line('#23173560',4, 105*i,y, 52+105*i,4, 105+105*i,y)
    }
  }
  if (col%4 === 2 && row !== 1) {
    const y=depth+36, a=col===14 ? x*.28 : x-68
    box('#2b1a374d',a,y,49,64)
    box('#ffcbab22',a+5,y+6,39,53)
    shape('#53204b47', a+5,y+55, a+15,y+31, a+25,y+42, a+34,y+26, a+44,y+55)
    box('#efe4e647',a+7,y+43,24,1.5)
  }
}

function blinds({c,rand,box,line,shade,dark,rim},x,width,drop,slatted) {
  c.save()
  c.translate(x,drop)
  c.rotate(rand()*.045-.023)
  box(shade(0,-drop,0,0,'#1818318a','#924e6261'),0,-drop,width,drop)
  if (slatted) {
    for (let y=-7;y>-drop;y-=7) {
      box('#24193561',0,y,width,2)
      box('#fdd2ba3a',0,y-1.6,width,1.3)
    }
    for (const a of [width*.16,width*.84]) box('#25142e67',a,-drop,2,drop)
  } else {
    const a=width*.5
    line(dark,1.8,a,0,a,16,a+2,20,a-3,20,a,16)
    box('#ffdeab36',0,-10,width,4)
  }
  box(dark,0,-3,width,4)
  box(rim,0,-3,width,1.5)
  c.restore()
}

function drape({c,h,w,edge:e,rand,shade,curve,line,light}, side, amount) {
  c.save()
  c.translate(side>0 ? e : w-e, 0)
  c.scale(side*amount,h/220)
  const velvet = ['#483056','#953959','#db675a'][light]
  const back = ['#211d39','#4b2947','#863347'][light]
  curve(shade(0,0,50,98,back,velvet),
    'M-3 0 L64 0 Q56 77 15 137 Q33 176 37 220 L-4 220')
  curve('#2c0c3059','M11 0 L20 0 Q24 63 4 134 Q22 167 20 219 L10 220 Q14 166 2 134 Q18 60 11 0')
  curve('#ffbc852e','M36 0 L45 0 Q45 52 8 134 Q28 76 36 0')
  curve('#69143a44','M33 0 L40 0 Q35 56 12 120 Q31 47 33 0')
  curve('#f1b0923b','M14 139 Q29 184 25 214 L21 208 Q22 182 14 139')
  curve('#ffdb995d','M63 0 Q56 77 15 137 Q33 176 37 220 L29 220 Q25 165 13 137 Q52 69 56 0')
  line('#f8b66d7d',3, 0,138, 17,134, 20,150)
  if (rand()<.5) line('#34172f76',2, 1,142, 16,137)
  c.restore()
}

function workroom(d,prop) {
  const {w,h,edge:e,col,box,line,dark,rim} = d
  const b=h-e
  if ([2,6,7,9,14].includes(col)) {
    const y=b-(col===14 ? 35 : 23)
    box(dark,0,y,207,8)
    box(rim,0,y,205,2)
    box(dark,24,y+5,9,44)
    box(dark,180,y+5,9,44)
    prop('rolls',43,y,1.12)
    if (col===14 || col===9) {
      prop('stacks',94,y,1.14)
      prop('deskLight',155,y,1.11,true)
    }
    if (col===7 || col===2) prop('spray',148,y,.86)
  }
  if ([4,9,12,14].includes(col)) {
    const x=col===4 ? 52 : 229
    box(dark,x,b-151,5,151)
    box(dark,x+93,b-151,5,151)
    for (let i=0;i<3;i++) {
      const y=b-36-i*45
      box(dark,x,y,97,4)
      box(rim,x,y,97,1)
      if (i===0) prop('stacks',x+21,y,.94)
      else {
        box(dark,x+23,y-26,39,26)
        box(rim,x+31,y-15,13,5)
      }
    }
    line(dark,3,x+4,b-143, x+67,b-42)
  }
  if ([0,6,10,12,15].includes(col)) {
    prop('pendant',94,93,.82)
    if (col!==12) prop('pendant',w-95,93,.82)
  }
}

function office(d,prop) {
  const {w,h,edge:e,col,row,dark,box,rim,line,shape,pool} = d
  const strip = row===4
  const base=h-e-(strip ? -9 : 22)
  const y=base-(strip ? 26 : 62)
  if (!strip) {
    shape('#22153422', 0,base-27, w,base-37, w,h, 0,h)
    line('#25153530',4,0,base-27,w,base-37)
  }
  if ([1,3,5,10,13,14].includes(col) || (strip && col===11)) {
    const start=col%2 ? -7 : col===14 ? -22 : 51
    const span=strip ? (col===13 ? 376 : 293) : col===14 ? 184 : 224
    for (let i=0;i<(strip ? 2 : 1);i++) {
      const x=start+i*145
      const flip=strip && i===1 && col%3!==1
      prop('chair',x+(flip ? 113 : 50),y+20,.97,flip)
      if (col!==11 && col!==5) {
        const a=x+(flip ? 52 : 106)
        if (col===10 || col===14) pool('#89fbff62',a-13,y-34,54)
        prop('monitor',a,y,1,flip)
      }
      if ((!i && col===10) || (i && col===3)) prop('stacks',x+16,y,.85)
    }
    box(dark,start,y,span,9)
    box(rim,start,y,span,2)
    box(dark,start+10,y+6,10,65)
    box(dark,start+span-19,y+6,10,65)
    if (col===13) prop('deskLight',strip ? 337 : 176,y,.98,true)
    if (strip && col===14) prop('stacks',252,y,.95)
  }
  if (col===11 && !strip) {
    prop('lounge',157,base-32,1.1,true)
    prop('pearl',134,127,1.24)
  }
  if ([2,6,11,14].includes(col)) {
    const a=strip ? 351 : col===14 ? 196 : 41
    prop('spray',a,base,col===14 ? 1.11 : 1.29)
  }
  if (strip) {
    if ([2,4,5,9,11,15].includes(col)) blinds(d,e,125,col===9 ? 144 : 91,true)
    if ([4,7,9,12].includes(col)) blinds(d,137,126,col===7 ? 182 : 132,true)
    if ([1,4,9,12,15].includes(col)) blinds(d,263,125,col===12 ? 142 : 87,true)
  } else if (col===4 || col===7 || col===9) {
    blinds(d,e,w-2*e,col===9 ? 128 : 210,false)
  }
}

function residence(d,prop) {
  const {w,h,edge:e,row,col,dark,box,rim} = d
  const b=h-e
  if (row===0) {
    const drop=({1:141,5:68,6:106,9:97,12:56})[col]
    if (drop) blinds(d,e,w-e*2,drop,col!==6)
    if (col===3 || col===11) drape(d,-1,.78)
    if (col===4 || col===14) drape(d,1,.68)
    if (col===2 || col===11) prop('flowers',53,b-6,.93)
    if (col===4 || col===10) prop('spray',89,b-6,.81)
    if (col===0 || col===9 || col===14) prop('stacks',98,b-6,.92)
    if (col===8 || col===14) prop('basket',92,89,.95)
    if (col===13 || col===6) prop('kettle',52,b-6,1.04)
    if (col===5 || col===15) {
      prop('deskLight',48,b-6,1.13)
      prop('stacks',99,b-6)
    }
  } else if (row===2) {
    if ([2,5,7,10,12,13].includes(col)) {
      drape(d,1,1.18)
      if (col!==7) drape(d,-1,1.1)
    }
    if (col===1 || col===11) prop('cello',73,b,.95)
    if (col===5 || col===9 || col===13) prop('flowers',92,b,.97)
    if (col===0 || col===10 || col===15) prop('pearl',83,104,1.24)
    if (col===4 || col===14) {
      box(dark,e,b-16,w*.65,5)
      box(rim,e,b-16,w*.65,1.5)
      prop('stacks',49,b-16,.88)
      prop('pearl',99,b-31,1.06)
    }
  } else {
    if ([1,3,7,9,12,14].includes(col)) {
      drape(d,1,1.38)
      drape(d,-1,1.02)
    }
    if (col===2 || col===8 || col===11) blinds(d,130,115,col===11 ? 129 : 176,true)
    if (col===5 || col===11 || col===13) {
      prop('lounge',65,b-24,1.06)
      box(dark,160,b-28,69,6)
      box(rim,160,b-28,69,1.8)
      box(dark,188,b-26,8,38)
      if (col===13) {
        prop('stacks',185,b-28,.91)
        prop('pearl',201,146,1.2)
      } else prop('flowers',192,b-28,.93)
    }
    if (col===0 || col===6 || col===9 || col===14) prop('spray',181,b,1.23,true)
    if (col===2 || col===10 || col===15) {
      prop('pearl',56,95,.87)
      prop('pearl',94,123,1.19)
    }
  }
}

export function interior(d) {
  const {row,light,col} = d
  const cool = (row===3 || row===4) && (col===10 || col===12 || col===14)
  d.dark = cool ? '#303454' : ['#1d1836','#47243d','#80384a'][light]
  d.rim = cool ? '#9cdee1a3' : ['#af88a34f','#f29c8793','#ffba7ead'][light]
  d.bulb = cool ? '#e1ffeb' : ['#c6d0ff48','#ffd5a5dc','#fffbc9'][light]
  const prop = (...args) => furnish(d,...args)
  walls(d)
  if (row===3 || row===4) office(d,prop)
  else if (row===1) workroom(d,prop)
  else residence(d,prop)
}
