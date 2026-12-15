import {rng} from '../../batch.js'
import {both,brass,contact,face,far,ink,middle,pad,paper,pick,pine,rubber,steel} from './ink.js'
import {nap} from './cat.js'

function casters(b,x,z,r) {
  for (const u of both) for (const v of both) {
    const a=u*x, d=v*z
    b.rod([a,r,d-.034],[a,r,d+.034],r,rubber,7)
    b.box(a,r+.033,d,.053,r+.08,.088,ink)
    b.rod([a,r,d+v*.043],[a,r,d+v*.052],r*.35,steel,6)
  }
}

function carton(b,pass,r,x,y,w,h,d,tone,files) {
  b.push(x,y,0,(r()-.5)*.064)
  // Consume one carton seed on every pass. The address marks and tape
  // must follow the small changes of angle in the stack.
  const label=rng(Math.floor(r()*0x40000000))
  if (pass===far) {
    b.box(0,h*.5,0,w,h,d,{kind:'paper',color:tone})
  } else if (files) {
    if (pass===middle) {
      b.box(0,h-.026,0,w+.015,.063,d+.015,{kind:'paper',color:tone,ao:.79})
      face(b,0,h*.58,d/2+.007,w*.341,.072,rubber)
      face(b,0,h*.266,d/2+.007,w*.58,h*.178,paper)
    } else {
      face(b,0,h*.55,d/2+.015,w*.337,.016,steel)
      for (let i=0;i<2;i++) face(b,-.027,h*.284-.017*i,d/2+.016,w*.346,.007,ink)
      for (const side of both) {
        b.push(side*w/2,h*.51,0,side*Math.PI/2)
        face(b,0,0,.016,.116,.138,paper)
        face(b,0,.034,.025,.087,.023,0xbf5547)
        b.pop()
      }
    }
  } else if (pass===middle) {
    const tape={kind:'paint',color:pick(label,[0xa36040,0xdbac68,0xc79965,0x805450])}
    pad(b,0,h+.009,0,w,.071,tape)
    for (const s of both) {
      const a=s*(w/2+.008)
      b.quad([a,h-.12,-.035],[a,h-.12,.035],[a,h,.035],[a,h,-.035],tape)
    }
    face(b,-w*.13,h*.59,d/2+.012,.189,.119,paper)
  } else {
    for (let i=0;i<3;i++) face(b,-w*.13-.01,h*.59+.031-i*.027,d/2+.021,.061+label()*.091,.013,ink)
    pad(b,0,h+.018,-.003,w-.01,.008,0x886450)
    face(b,w*.287,h-.072,d/2+.007,.046,.053,0xb04937)
    face(b,0,.034,d/2+.006,w-.01,.039,{kind:'paper',color:tone,ao:.76})
  }
  b.pop()
}

function delivery(b,pass,s,district) {
  const r=rng(s.seed)
  const files=district==='mint' && r()<.73
  const enamel=files?steel:{kind:'paint',color:pick(r,[0xb64936,0x3a817d,0xb4853a,s.color])}
  const tall=r()<.58
  if (pass===far) {
    b.box(0,.209,0,1.451,.071,.553,enamel)
    b.box(.65,.942,0,.063,.061,.479,enamel)
    for (const d of both) b.beam([.541,.229,d*.209],[.65,.958,d*.209],.041,.042,enamel)
  } else if (pass===middle) {
    contact(b,0,0,1.53,.664,s.paving)
    b.box(0,.174,0,1.41,.039,.573,ink)
    b.rod([.65,.942,-.136],[.65,.942,.136],.058,rubber,6,.058,false)
  } else {
    casters(b,.514,.223,.083)
    face(b,0,.222,.285,1.37,.011,steel)
    for (const d of both) b.box(d*.678,.24,0,.051,.049,.526,ink)
  }
  const upper=district==='mint'?0xb3aead:0xe1ac77
  carton(b,pass,r,-.323,.245,.594,.385,.482,files?0xe6d0aa:0xbb8053,files)
  carton(b,pass,r,.283,.245,.51,tall?.502:.367,.436,upper,files)
  carton(b,pass,r,-.325,.632,.564,tall?.321:.249,.387,upper,files)
  if (!tall) carton(b,pass,r,.257,.614,.45,.296,.406,files?0x90a9a4:0xac644a,files)
}

// Coils on a dockside skid. One drum has been partly unwound.
function drums(b,pass,s) {
  const r=rng(s.seed)
  const cord=pick(r,[0xc15f34,0xd48c45,0x48868c])
  const old={kind:'wood',color:0x8c5344}
  if (pass===far) {
    b.box(0,.118,0,1.41,.065,.558,old)
    for (const d of both) {
      const x=d*.332, top=d<0?.758:.595
      b.rod([x,.15,0],[x,.196,0],.273,pine,10)
      b.rod([x,.196,0],[x,top-.046,0],d<0?.23:.162,d<0?ink:cord,10,d<0?.23:.162,false)
      b.rod([x,top-.046,0],[x,top,0],.273,pine,10)
    }
  } else if (pass===middle) {
    contact(b,0,0,1.506,.586,s.paving)
    for (const x of [-.59,0,.59]) b.box(x,.05,0,.132,.1,.531,pine)
    for (const d of both) {
      const x=d*.332, top=d<0?.758:.595
      b.rod([x,top-.026,0],[x,top+.013,0],.079,ink,7)
      b.rod([x,.28,0],[x,.392,0],d<0?.243:.176,d<0?cord:ink,10,d<0?.243:.176,false)
    }
  } else {
    for (const d of both) {
      const x=d*.332, top=d<0?.758:.595, radius=d<0?.238:.171
      for (let y=.215;y<top-.074;y+=.043) {
        if (y>.268 && y<.395) continue
        b.rod([x,y,0],[x,y+.012,0],radius,rubber,10,radius,false)
      }
      for (let i=0;i<8;i++) {
        const a=i*Math.PI/4
        pad(b,x+.188*Math.cos(a),top+.008,.188*Math.sin(a),.023,.026,steel)
      }
      pad(b,x,top+.008,.133,.152,.061,paper)
      pad(b,x-.028,top+.015,.134,.063,.026,old)
    }
    const line=[[.227,.343,.13],[.115,.277,.212],[.083,.136,.295],
      [.109,.059,.31],[.164,.025,.316],[.213,.027,.337]]
    for (let i=0;i<line.length-1;i++) b.rod(line[i],line[i+1],.021,cord,6,.021,false)
    b.rod(line.at(-1),[.286,.029,.358],.036,brass,7)
    for (const d of both) face(b,d*.579,.121,.291,.16,.042,0xedb753)
  }
}

function bin(b,pass,s) {
  const r=rng(s.seed)
  const paint={kind:'iron',color:pick(r,[0x43786f,0x4a6374,0x926043,0x5e665a])}
  const trim={kind:'iron',color:paint.color,ao:.8}
  const lid=pick(r,[0x39434b,0x665853,0x51394a])
  const worn=r()<.64
  if (pass===far) {
    for (const d of both) {
      b.quad([-.73,.131,d*.222],[.73,.131,d*.222],[.852,.915,d*.275],[-.852,.915,d*.275],paint)
      b.quad([d*.73,.131,-.222],[d*.73,.131,.222],[d*.852,.915,.275],[d*.852,.915,-.275],trim)
    }
    pad(b,0,.131,0,1.46,.444,ink)
    b.box(0,.914,0,1.739,.082,.589,trim)
    for (const d of both) b.box(d*.428,.986,0,.845,.069,.564,{kind:'tar',color:lid})
  } else if (pass===middle) {
    contact(b,0,0,1.85,.638,s.paving)
    for (const d of both) {
      b.box(d*.847,.749,0,.126,.117,.276,paint)
      for (const x of [.249,.655]) b.beam([d*x*.89,.16,.222],[d*x,.879,.282],.047,.044,trim)
      for (const x of [.181,.402,.623]) b.box(d*x,1.031,0,.048,.038,.512,ink)
    }
    b.box(0,.21,.228,1.437,.04,.047,trim)
    face(b,0,.645,.286,.39,.216,paper)
    face(b,0,.645,.297,.352,.187,0x38556a)
  } else {
    casters(b,.588,.182,.071)
    face(b,0,.947,.31,1.688,.018,steel)
    for (const d of both) {
      b.box(d*.403,1.021,.242,.318,.063,.046,trim)
      face(b,d*.719,.92,.309,.18,.044,0xf6ac62)
      face(b,d*.433,.684,.277,.167,.067,0xdb763e)
      face(b,d*.433,.6,.276,.167,.055,paper)
      b.tri([d*.014,.698,.307],[d*.014,.6,.307],[d*.134,.701,.307],paper)
      if (worn) for (let i=0;i<6;i++) {
        const x=d*(r()*.58+.114)
        b.tri([x,.87,.278],[x+.028,.87,.278],[x-.006,.57+r()*.29,.267],0x824d40)
      }
    }
    // Two stickers partially scraped off the enamel.
    b.quad([-.54,.412,.263],[-.423,.383,.263],[-.44,.47,.263],[-.557,.491,.263],0xd3b593)
    face(b,-.427,.401,.273,.094,.067,0x9a5143)
    if (s.seed%9===0) nap(b,-.419,1.049,s.seed)
  }
}

export const truck={draw:delivery,w:1.452,h:.961,d:.56}
export const skip={draw:bin,w:1.74,h:1.045,d:.59}
export const cableDrums={draw:drums,w:1.41,h:.714,d:.56}
