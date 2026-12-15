import {rng} from '../../batch.js'
import {ink,mix,pick,sides,tau,flat,panel,stroke,wire,casing,iron,steel,pitch,black,brass,
  cable,pearl,rust,glint} from './common.js'

const n=12
const ring=Array.from({length:n+1},(_,i)=>[Math.sin(i*tau/n),Math.cos(i*tau/n)])

function point(i,y,r) {
  return [ring[i][0]*r,y,ring[i][1]*r]
}

function hoop(b,y,h,r,style) {
  for (let i=0; i<n; i++) {
    b.quad(point(i,y,r),point(i+1,y,r),point(i+1,y+h,r),point(i,y+h,r),style)
  }
}

// The two old signs face opposite ends of the yard. Work on the actual
// stave plane so the emblem meets the paint without cutting the hoops.
function anchor(b,j,y,range) {
  const plane=(j.rad+.029)*Math.cos(Math.PI/n)
  const gold=ink(0xf1bf74,'paint')
  const fleck=ink(0x79514c,'paint')
  for (const side of [3,9]) {
    const a=(side+.5)*tau/n
    b.push(Math.sin(a)*plane,y,Math.cos(a)*plane,a)
    if (range===135) {
      panel(b,0,-.072,.044,.085,.913,gold)
      panel(b,0,.196,.048,.684,.069,gold)
      const eye=(i,r)=>[Math.cos(i*tau/8)*r,.417+Math.sin(i*tau/8)*r,.047]
      for (let k=0;k<8;k++) {
        b.quad(eye(k,.142),eye(k+1,.142),eye(k+1,.081),eye(k,.081),gold)
      }
      for (const s of sides) {
        b.quad([0,-.556,.051],[s*.478,-.194,.051],[s*.478,-.089,.051],[0,-.446,.051],gold)
        b.tri([s*.49,-.027,.054],[s*.476,-.246,.054],[s*.265,-.131,.054],gold)
      }
    } else if (range===40) {
      panel(b,-.014,.148,.057,.023,.341,glint)
      panel(b,.154,.218,.057,.111,.021,glint)
      for (let i=0;i<6;i++) panel(b,.023,.221-i*.112,.064,.017,.036,fleck)
      for (const s of sides) {
        panel(b,.424*s,-.146,.059,.018,.051,fleck)
        panel(b,.284*s,.202,.059,.028,.025,glint)
      }
    }
    b.pop()
    if (range===135) {
      for (const s of sides) {
        const t=a+s*tau/n
        b.push(Math.sin(t)*plane,y,Math.cos(t)*plane,t)
        panel(b,0,.001,.034,.759,.048,gold)
        panel(b,-.124*s,.086,.035,.51,.046,gold)
        b.pop()
      }
    }
  }
}

function trestle(b,r,j,range,color) {
  const h=j.lift, a=j.rad*.564, k=j.rad*.708, d=j.rad*1.51
  if (j.core) {
    if (range===Infinity) {
      casing(b,0,0,0,d,h,d,ink(mix(r.m.color,0x815451,.35),'brick'),pitch)
    } else if (range===240) {
      b.box(0,h-.09,0,d+.28,.19,d+.28,color)
    } else if (range===135) {
      panel(b,0,1.17,d*.5+.036,1.37,2.34,pitch)
      panel(b,0,1.14,d*.5+.068,1.18,2.23,ink(0x55706d))
      for (const q of sides) {
        b.box(q*(d*.5-.08),h*.5,0,.19,h,d+.12,ink(r.m.cornice,'stone'))
      }
      panel(b,0,1.68,d*.5+.09,.72,.68,black)
      panel(b,0,1.68,d*.5+.115,.63,.59,{color:0xe2a560,kind:'glass',glow:-.82})
      b.box(0,2.49,d*.5+.18,1.8,.13,.68,steel)
      flat(b,0,.031,0,d+.65,d+.65,r.shade)
      flat(b,0,.046,0,d+.22,d+.22,pitch)
    } else if (range===68) {
      const z=d*.5
      b.box(0,.065,z+.23,1.51,.13,.5,ink(0x937973,'stone'))
      b.box(.416,1.03,z+.156,.048,.39,.104,brass)
      b.box(.416,1.03,z+.197,.052,.42,.058,glint)
      b.box(0,2.39,z+.11,.32,.054,.19,pearl)
      panel(b,0,1.68,z+.135,.035,.63,iron)
      panel(b,0,1.68,z+.135,.68,.032,iron)
      for (const side of sides) {
        b.push(side*d*.5,0,0,side*Math.PI*.5)
        panel(b,0,h-.7,.031,d*.48,.6,black)
        for (let k=0;k<5;k++) panel(b,0,h-.9+k*.1,.045,d*.46,.035,steel)
        b.pop()
      }
    } else if (range===40) {
      const z=d*.5
      const x=d*.5-.39
      b.box(x,h*.5,z+.052,.058,h,.058,steel)
      b.box(x,1.72,z+.068,.32,.47,.18,ink(0x6f625e))
      panel(b,x,1.75,z+.169,.19,.12,black)
      for (const s of sides) b.box(x,1.72+s*.63,z+.056,.114,.074,.092,iron)
      b.push(0,0,-z,Math.PI)
      for (const s of sides) panel(b,s*.36,h*.56,.017,.67,.98,iron)
      for (let i=0; i<7; i++) panel(b,0,h*.56-.392+i*.13,.038,1.36,.053,steel)
      b.pop()
    }
    return
  }
  const cross=h>4.12?1.96:h*.64
  if (range===Infinity) {
    for (const sx of sides) for (const sz of sides) {
      const A=[sx*k,.021,sz*k], B=[sx*a,h,sz*a]
      wire(b,A,B,.207,color)
    }
    wire(b,[0,0,0],[0,h,0],.38,iron)
  } else if (range===135) {
    b.rod([0,.02,0],[0,h,0],.218,ink(0x6d6e76),8,.218,false)
    for (const sx of sides) for (const sz of sides) {
      casing(b,sx*k,0,sz*k,.53,.26,.53,ink(0x786360,'stone'))
      flat(b,sx*k,.037,sz*k,.86,.83,r.shade)
    }
    flat(b,0,.039,0,1.64,1.33,r.shade)
    casing(b,0,0,0,.82,.22,.73,pitch)
  } else if (range===68) {
    for (const sx of sides) for (const sz of sides) {
      b.beam([sx*k,.19,sz*k],[sx*a,h,sz*a],.174,.17,color)
      b.box(sx*k,.274,sz*k,.415,.065,.405,iron)
    }
    for (const y of [.37,h-.53,1.06]) b.rod([0,y,0],[0,y+.11,0],.269,iron,8)
    b.rod([0,1.32,0],[0,1.32,-.54],.104,brass,6)
    b.rod([0,1.32,-.4],[0,1.32,-.56],.147,iron,8)
  } else if (range===40) {
    const z=-.624, valve=ink(0xbd5441,'paint')
    for (let i=0; i<n; i++) {
      const at=(k)=>[ring[k][0]*.281,1.32+ring[k][1]*.281,z]
      b.rod(at(i),at(i+1),.024,valve,5,.024,false)
      if (i%3===0) wire(b,[0,1.32,z],at(i),.039,valve)
    }
    b.rod([0,1.32,-.54],[0,1.32,-.657],.065,brass,6)
    b.box(.31,h*.5,.13,.075,h,.075,steel)
    b.box(-.128,1.58,.26,.39,.51,.19,ink(0x658881))
    panel(b,-.128,1.67,.368,.24,.14,pitch)
    panel(b,-.117,1.67,.381,.14,.064,glint)
    for (const s of sides) b.box(.31,1.42+s*.61,.13,.137,.068,.115,iron)
  }
  for (let i=0; i<4; i++) {
    b.push(0,0,0,i*Math.PI*.5)
    if (range===430) {
      const g=k+(a-k)*cross/h
      stroke(b,[-g,cross,g],[a,h,a],0,.13,0,color)
      stroke(b,[g,cross,g],[-a,h,a],0,.13,0,color)
      panel(b,0,h-.15,a,2*j.rad*.925,.32,color)
    } else if (range===135) {
      const g=k+(a-k)*cross/h
      b.beam([-g,cross,g],[g,cross,g],.092,.126,color)
      b.box(0,h-.29,a,2*j.rad*.92,.073,.263,color)
      b.box(0,h-.052,a,2*j.rad*.93,.08,.22,iron)
    } else if (range===68) {
      for (const s of sides) {
        const g=k+(a-k)*cross/h
        stroke(b,[s*g,cross,g],[-s*a,h,a],.045,0,.072,iron)
        b.tri([s*a,h-.17,a+.084],[s*(a-.48),h-.17,a+.084],[s*a,h-.678,a+.132],iron)
      }
    } else if (range===40) {
      for (const s of sides) {
        b.box(s*(a-.142),h-.318,a+.127,.068,.068,.074,steel)
        b.box(s*(k-.121),.316,k+.154,.073,.067,.073,rust)
      }
      panel(b,0,h-.139,a+.019,2*j.rad*.86,.043,ink(0x88746b))
    }
    b.pop()
  }
}

function service(b,j,range) {
  const {rad,lift,barrel}=j
  const y=lift-.12, t=lift+barrel, z=rad+.33
  if (range===135) {
    // A little cage around the platform and twin bent ladder stiles.
    b.box(0,y,z-.28,1.65,.17,.98,iron)
    for (const s of sides) {
      wire(b,[s*.327,j.core?.2:.42,z],[s*.327,t+.36,z],.067,steel)
      wire(b,[s*.763,y,z+.18],[s*.763,y+.944,z+.18],.069,iron)
      wire(b,[s*.76,y+.935,z+.18],[s*.76,y+.935,z-.67],.065,iron)
    }
    for (let k=0; k<t-.72; k+=.381) panel(b,0,t-.314-k,z,.689,.049,iron)
  }
  if (range===68) {
    for (const s of sides) {
      for (const h of [y+.56,y+.935]) {
        wire(b,[s*.76,h,z+.18],[s*.33,h,z+.18],.057,steel)
      }
      for (const h of [lift+.54,t-.58]) {
        b.box(s*.327,h,z-.238,.074,.073,.525,iron)
      }
      wire(b,[s*.327,t+.35,z],[s*.327,t+.35,z-.68],.07,steel)
      wire(b,[s*.327,t+.35,z-.68],[s*.327,t-.05,z-.68],.07,steel)
    }
    for (let k=0; k<t-.72; k+=.381) flat(b,0,t-.305-k,z,.677,.078,steel)
    b.box(0,y+.081,z+.18,1.635,.082,.097,rust)
  }
  if (range===40) {
    for (let k=0; k<t-.72; k+=.381) {
      panel(b,.115,t-.31-k,z+.029,.341,.012,glint)
      if (k%1>.48) panel(b,-.21,t-.33-k,z+.027,.158,.019,rust)
    }
    for (const s of sides) {
      b.box(s*.327,(t+.74)*.5,z,.051,t-.041,.054,iron)
      b.beam([s*.61,y-.06,z-.18],[s*.61,y-.68,rad*.55],.086,.074,iron)
      panel(b,s*.58,y-.026,z+.221,.137,.042,glint)
    }
  }
}

function staves(b,j,style,bands) {
  const {rad,lift,barrel}=j, random=rng(j.seed+1407)
  // Fine marks follow the actual plane of the stave, including the flat
  // segments at the rear. Hoops sit proud of this work all the way around.
  const plane=rad*Math.cos(Math.PI/n), w=rad*2*Math.sin(Math.PI/n)
  const pale=ink(mix(style,0xffc086,.28),'wood')
  const dark=ink(mix(style,0x322b3a,.57),'wood',.84)
  for (let i=0; i<n; i++) {
    const angle=(i+.5)*tau/n
    b.push(Math.sin(angle)*plane,lift,Math.cos(angle)*plane,angle)
    for (let k=1;k<5;k++) {
      const x=w*(k/5-.5)
      panel(b,x,barrel*.5,.013,.024,barrel,dark)
      const h=barrel*(.13+.72*random())
      panel(b,x+.022,h*.5+random()*(barrel-h),.016,.021,h,pale)
      if (random()<.6) {
        const a=x+random()*.12
        b.tri([a,barrel-.02,.019],[a+.134,barrel-.024,.019],
          [a+.063,barrel*(.44+random()*.39),.019],dark)
      }
    }
    if (i%3===0) {
      for (const y of bands) {
        panel(b,.153,y,.102,.32,.107,iron)
        panel(b,.153,y+.027,.117,.28,.029,steel)
        for (const s of sides) panel(b,.153+s*.107,y,.125,.036,.049,rust)
      }
    }
    b.pop()
  }
}

export function tank(b,r,j,range) {
  const {rad,lift,barrel,roof}=j, t=lift+barrel
  const random=rng(j.seed ^ 0xe822)
  const wood=pick(random,[0x955948,0xa4654e,0x805049,0xb98260,0x8e6458,0x85655a])
  const cap=pick(random,[0x71859e,0x699c8b,0xa67055,0xb0674a,0x70869e,0x3f8071])
  const color=ink(pick(random,[0x534857,0x4e5a63,0x7b544b,0x536260]))
  const bands=[.129,barrel*.218,barrel*.474,barrel*.761,barrel-.18]
  const painted=j.painted??(random()<.31)
  if (j.anchor && (range===135||range===40)) anchor(b,j,lift+bands[2]+.859,range)
  trestle(b,r,j,range,color)
  // Put the ladder on the opposite side to the pump room entrance.
  if (j.core) b.push(0,0,0,Math.PI)
  service(b,j,range)
  if (j.core) b.pop()
  if (range===Infinity) {
    for (let i=0;i<n;i++) {
      const plank=ink(mix(wood,random()<.53?0x4c3e40:0xd6946b,random()*.39),'wood')
      const sheet=ink(mix(cap,random()<.48?0xb49a85:0x444555,random()*.23),'zinc')
      b.quad(point(i,lift,rad),point(i+1,lift,rad),point(i+1,t,rad),point(i,t,rad),plank)
      b.tri(point(i,t-.015,rad+.154),point(i+1,t-.015,rad+.154),[0,t+roof,0],sheet)
      if (i>0 && i<n-1) b.tri(point(0,lift,rad),point(i+1,lift,rad),point(i,lift,rad),pitch)
    }
    if (painted) {
      const band=r.district==='slip'?0x397d84:0xbd643f
      hoop(b,lift+bands[2]+.04,bands[3]-bands[2]-.08,rad+.029,ink(band,'paint'))
    }
  } else if (range===430) {
    hoop(b,lift-.07,.21,rad+.046,iron)
  } else if (range===240) {
    for (const v of [bands[2],bands[3]]) hoop(b,lift+v-.047,.098,rad+.052,iron)
  } else if (range===135) {
    for (const v of [bands[1],bands[4]]) hoop(b,lift+v-.041,.083,rad+.047,iron)
    hoop(b,t-.144,.138,rad+.157,color)
    b.rod([0,t+roof-.173,0],[0,t+roof+.139,0],.23,steel,7,.195)
  } else if (range===68) {
    for (let i=0; i<n; i++) {
      const a=point(i,t+.021,rad+.144)
      stroke(b,a,[0,t+roof+.018,0],.054*ring[i][1],0,-.054*ring[i][0],steel)
    }
    hoop(b,t-.029,.034,rad+.17,steel)
    hoop(b,lift+.126,.044,rad+.069,steel)
    hoop(b,lift+bands[3]+.032,.027,rad+.064,rust)
    b.rod([0,t+roof+.108,0],[0,t+roof+.18,0],.315,color,8,.194)
    const z=rad*.6
    b.box(0,t+roof*.51,-z,.62,.153,.59,iron)
    b.box(0,t+roof*.51+.106,-z,.661,.088,.628,steel)
    // A braided cable disappears into the roof at the pump sleeve.
    const x=rad*.46
    const l=[x,lift-.117,0], m=[x-.24,lift-.825,.17]
    wire(b,l,m,.046,cable)
    wire(b,m,[.18,lift-1.136,0],.047,cable)
    if (painted) {
      hoop(b,lift+bands[2]+.114,.088,rad+.046,ink(0xe2b37a,'paint'))
    }
  } else {
    staves(b,j,wood,bands)
    for (let i=0;i<n;i++) {
      const a=point(i,t-.127,rad+.158)
      const c=point(i+1,t-.127,rad+.158)
      b.tri(a,c,point(i,t-.127,rad-.13),pitch)
      b.tri(point(i,t-.127,rad-.13),c,point(i+1,t-.127,rad-.13),pitch)
      const v=random()*.61
      const at=u=>[a[0]*u+c[0]*(1-u),t-.064,a[2]*u+c[2]*(1-u)]
      stroke(b,at(v),at(v+.26),0,.021,0,brass)
    }
  }
}
