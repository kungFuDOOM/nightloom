import {brass, cherry, docket, far, flat, ink, ivory, metal, middle, oak, paint, paper, patch,
        pick, shade, sides, slate, slateLight, walnut, wire} from './materials.js'

const cardboard=[0xba825c,0xe5b378,0x996346,0xdeb38e]
const tape=paint(0xe6c298)

function carton(b,pass,x,y,z,w,h,d,yaw,tint) {
  b.push(x,y,z,yaw)
  if (pass===far) b.box(0,h/2,0,w,h,d,{kind:'paper',color:tint})
  if (pass===middle) {
    flat(b,0,h+.008,0,.07,d,tape)
    patch(b,0,h-.069,d/2+.01,.07,.138,tape)
    docket(b,-.105,h*.46,d/2+.009,.105,.118,ink)
    if (w>.52) {
      for (const x of [.127,.184]) {
        patch(b,x,.139,d/2+.009,.018,.068,ink)
        b.tri([x-.026,.167,d/2+.009],[x+.027,.167,d/2+.009],[x,.208,d/2+.009],ink)
      }
      patch(b,.156,.095,d/2+.01,.103,.012,ink)
    }
  }
  b.pop()
}

function pavement(b,pass,random,w,d) {
  if (pass===middle) {
    for (const s of sides) {
      const e=s*(w/2+.086)
      flat(b,e,.014,.114,.087,d+.17,0xbd8867)
      flat(b,e-s*.21,.014,d/2+.155,.39,.074,0xd1a173)
    }
  }
  if (pass===far || pass===middle) return
  for (let i=0;i<10;i++) {
    const x=(random()-.5)*w,z=d*.44+random()*.29
    b.tri([x,.018,z-.035],[x+.1,.02,z-.018],[x,.017,z+.041],
          pick(random,[paper,0xa96a50,slate,0xc39e6b]))
  }
}

function hauler(b,pass,{seed},random) {
  const wall=metal(pick(random,[0x36786e,0x7f4648,0x466678,0xae6b37]))
  const lid=seed&1?metal(0x4e5966):metal(0x754753)
  const seam=metal(0x473546)
  b.push(-.36,0,0)
  pavement(b,pass,random,2.28,1.23)
  if (pass===far) {
    shade(b,0,0,2.42,1.19)
    // Floor narrower than the rim, painted channel where the forks go in.
    for (const s of sides) {
      const a=s*.481, h=s*.604
      b.quad([-1.026,.14,a],[1.026,.14,a],[1.1,1.238,h],[-1.1,1.238,h],wall)
      b.quad([s*1.026,.14,-.481],[s*1.026,.14,.481],[s*1.1,1.238,.604],[s*1.1,1.238,-.604],wall)
      b.box(s*.554,1.327,0,1.086,.083,1.22,lid)
      for (const z of [-.392,.392]) b.box(s*.94,.104,z,.132,.205,.218,ink)
    }
    b.box(0,1.228,0,2.28,.137,1.269,wall)
    b.box(0,.177,0,2.106,.106,1.026,seam)
  }
  if (pass===middle) {
    for (const s of sides) {
      b.box(s*1.108,.872,0,.117,.231,1.258,wall)
      patch(b,s*1.104,.867,.639,.081,.174,ink)
      b.beam([s*.79,.191,.497],[s*.834,1.176,.613],.073,.07,wall,[0,0,1])
      patch(b,s*.872,1.234,.643,.383,.073,ivory)
      for (const u of [-.12,.018]) {
        const x=s*.872+u
        b.quad([x-.02,1.198,.651],[x+.049,1.198,.651],[x+.11,1.27,.651],[x+.035,1.27,.651],cherry)
      }
      for (let i=0;i<4;i++) b.box(s*(.105+i*.264),1.372,0,.056,.04,1.07,slate)
    }
    b.quad([-.42,.497,.538],[.416,.497,.538],[.416,.925,.587],[-.42,.925,.587],paint(0xe1cdab))
    b.quad([-.40,.756,.572],[.396,.756,.572],[.396,.903,.589],[-.4,.903,.589],cherry)
    patch(b,0,.696,.568,.469,.044,wall)
    patch(b,-.043,.615,.56,.274,.042,slate)
  }
  if (pass!==far && pass!==middle) {
    for (let i=0;i<22;i++) {
      const x=2.09*(random()-.5), y=1.223+.07*random(), w=.03+random()*.25
      b.tri([x-w*.5,y-.023,.647],[x+w*.5,y,.647],[x-.011,y+.009,.647],
        pick(random,[0xb65841,0xc98857,0x756057,0x534959]))
    }
    for (const s of sides) {
      b.box(s*.565,1.373,.534,.263,.045,.066,ink)
      b.box(s*.565,1.396,.534,.188,.008,.039,slateLight)
    }
  }
  b.pop()
  if (pass===far) shade(b,1.203,0,.777,.838)
  carton(b,pass,1.204,.018,.035,.7,.427,.622,.04,cardboard[0])
  carton(b,pass,1.16,.45,-.027,.505,.348,.433,-.201,cardboard[1])
}

export const dumpster={
  width:3.68,depth:1.5,draw:hauler,
  reserve(a) {
    a.box(-.36,.682,0,2.22,1.366,1.181)
    a.box(1.196,.4,.01,.66,.791,.571)
  }
}

function caseDetails(b,w,h,d,color) {
  for (const side of sides) {
    patch(b,side*(w/2-.033),h/2,d/2+.008,.064,h,slateLight)
    patch(b,side*w*.316,h*.724,d/2+.018,.069,.115,ink)
    patch(b,side*w*.316,h*.75,d/2+.026,.044,.067,brass)
    const y=side>0?h-.02:.02
    b.box(0,y,0,w+.009,.043,d+.009,slateLight)
  }
  patch(b,0,.727*h,d/2+.011,w-.095,.031,slateLight)
  patch(b,0,.398*h,d/2+.013,.227,.137,ink)
  patch(b,0,.4*h,d/2+.024,.173,.029,slateLight)
  docket(b,-w*.312,h*.463,d/2+.018,.137,.108,color)
}

function trunks(b,pass,{seed},random) {
  const color=pick(random,[paint(0xbb5439),paint(0x38665f),paint(0x485d8c)])
  const high=seed%3
  const label=pick(random,[0xc46933,0x5dbbb7,0xeac85b])
  const group=[
    [-.58,.115,.031,1.198,.688,.634,-.029,slate],
    [-.56,.81,.047,1.004,.467,.563,.051,color],
    [.652,.114,-.006,.929,.724,.595,-.093,color]
  ]
  if (high) group.push([.629,.846,-.016,.826,.486,.55,-.107,ink])
  if (pass===far) shade(b,0,0,2.487,.801)
  for (let i=0;i<group.length;i++) {
    const [x,y,z,w,h,d,yaw,body]=group[i]
    b.push(x,y,z,yaw)
    if (pass===far) {
      b.box(0,h/2,0,w,h,d,body)
      if (i===0||i===2) for (const s of sides) {
        b.box(s*(w/2-.106),-.053,0,.079,.131,d-.108,ink)
      }
    } else if (pass===middle) caseDetails(b,w,h,d,label)
    else {
      const v=d/2+.023
      patch(b,.354*w,.456*h,v,.096,.163,label)
      patch(b,.354*w,.481*h,v+.004,.055,.032,ivory)
      for (const u of sides) {
        flat(b,u*w*.383,h+.009,0,.046,d-.07,ink)
        patch(b,u*w*.392,h*.393,v,.026,h*.493,bronzeStrap)
      }
    }
    b.pop()
  }
}

const bronzeStrap=0x7f5952
export const cases={
  width:2.49,depth:.94,draw:trunks,
  reserve(a,s) {
    a.box(-.58,.64,.031,1.16,1.28,.624)
    const h=s.seed%3?1.329:.837
    a.box(.653,h/2,-.006,.873,h,.57)
  }
}

function tier(seed,i) {
  return .401+((seed>>i*4)&15)*.011
}

function loading(b,pass,{seed},random) {
  if (pass===far) {
    shade(b,0,0,2.24,.959)
    for (const x of [-.979,-.3,.32,.979]) b.box(x,.067,0,.105,.105,.773,walnut)
    b.box(0,.139,0,2.097,.059,.828,oak)
  }
  if (pass===middle) for (let j=0;j<8;j++) flat(b,j*.267-.939,.176,0,.02,.812,walnut)
  for (let i=0;i<3;i++) {
    const x=i*.664-.656,h=tier(seed,i)
    const n=i===seed%3?1:2, z=-.023+(i%2)*.07
    for (let j=0;j<n;j++) {
      carton(b,pass,x,.17+h*j,z,.61,h-.001,.617,0,pick(random,cardboard))
    }
    if (pass===middle && n>1) {
      const u=x+(i%2?-.218:.244), top=.18+h*n
      flat(b,u,top,z,.035,.646,slate)
      for (const s of sides) {
        patch(b,u,(top+.17)/2,z+s*.32,.035,top-.17,slate)
      }
      patch(b,u,h+.221,z+.333,.047,.082,brass)
    }
  }
}

function dolly(b,pass,{seed},random) {
  const enamel=paint(pick(random,[0xc54c38,0x528786,0xe1a649]))
  const tall=seed%3!==1
  if (pass===far) {
    shade(b,0,.011,.68,.702)
    b.box(0,.078,.009,.594,.064,.507,slateLight)
    for (const s of sides) {
      const x=.208*s
      wire(b,[x,.109,-.193],[x,1.209,-.228],.026,enamel)
      wire(b,[x,1.204,-.228],[x,1.326,-.32],.026,enamel)
      b.rod([s*.207,.133,-.24],[s*.282,.133,-.24],.134,ink,8)
    }
    wire(b,[-.21,1.317,-.318],[.21,1.317,-.318],.031,enamel)
    wire(b,[-.21,.967,-.221],[.21,.967,-.221],.028,enamel)
  } else if (pass===middle) {
    for (const s of sides) {
      wire(b,[s*.181,1.319,-.318],[s*.054,1.319,-.318],.037,ink)
      wire(b,[s*.247,.133,-.228],[s*.196,.284,-.2],.02,slate)
      b.rod([s*.281,.133,-.24],[s*.294,.133,-.24],.082,brass,7)
    }
    const y=tall?.559:.316
    patch(b,0,y,.301,.577,.039,enamel)
    for (const x of [-.29,.29])
      b.quad([x,y-.019,-.234],[x,y-.019,.301],[x,y+.019,.301],[x,y+.019,-.234],enamel)
    patch(b,.079,y,.307,.078,.055,slateLight)
  }
  carton(b,pass,0,.112,.061,.568,.458,.466,.017,cardboard[1])
  if (tall) carton(b,pass,0,.571,.061,.541,.33,.464,0,cardboard[0])
}

export const cart={
  width:1.04,depth:.855,draw:dolly,
  reserve(a,s) {
    const h=s.seed%3===1?.564:.9
    a.box(0,h/2,.04,.564,h,.49)
    a.box(0,.726,-.229,.447,1.193,.079)
    if (s.seed%4===0) a.wait(.682,.091,-1.217)
  }
}

export const parcels={
  width:2.27,depth:.94,draw:loading,
  reserve(a,s) {
    const r=s.seed%3
    for (let i=0;i<3;i++) {
      const h=.17+tier(s.seed,i)*(i===r?1:2)
      a.box(i*.664-.656,h/2,0,.598,h,.627)
    }
  }
}
