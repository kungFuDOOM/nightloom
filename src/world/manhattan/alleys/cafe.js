import {brass, bronze, ember, far, flat, ink, ivory, middle, near, oak, paint, paper, pick,
        planter, polished, post, shade, sides, walnut, wire} from './materials.js'

function umbrella(b,pass,color,trim) {
  if (pass===far) {
    post(b,0,0,.72,2.64,.026,bronze)
    post(b,0,0,2.59,2.79,.067,brass,.007)
  }
  if (pass===near) {
    post(b,0,0,2.07,2.14,.06,brass)
    return
  }
  if (pass===middle) {
    post(b,0,0,2.191,2.332,.153,brass,.037,8)
    post(b,0,0,2.071,2.197,.062,ember,.117,8)
    b.rod([0,2.06,0],[0,2.089,0],.073,polished,6)
  }
  const point=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r]
  for (let i=0;i<10;i++) {
    const a=i*Math.PI/5, e=(i+1)*Math.PI/5, mid=(a+e)/2
    const u=point(a,.59,2.535), v=point(e,.59,2.535)
    const p=point(a,1.218,2.278), q=point(e,1.218,2.278)
    if (pass===far) {
      const cloth={kind:'cloth',color:i%2?color:trim}
      b.tri([0,2.65,0],v,u,cloth)
      b.quad(u,v,q,p,cloth)
      const l=point(a,1.212,2.20), r=point(e,1.212,2.20)
      b.quad(p,l,r,q,{...cloth,ao:.76})
      b.tri(l,point(mid,1.14,2.115),r,{...cloth,ao:.78})
    } else {
      wire(b,[0,2.11,0],u,.012,bronze)
      wire(b,u,p,.014,bronze)
      b.quad(point(a,1.219,2.221),point(a,1.219,2.2),
             point(e,1.219,2.2),point(e,1.219,2.221),ivory)
    }
  }
}

// Bent plywood on folding iron legs. Keep knees and chair backs away from
// the edge of the table so there is room for both diners.
function chair(b,pass,seat) {
  if (pass===far) {
    shade(b,0,0,.5,.46)
    b.box(0,.433,0,.437,.056,.425,seat)
    b.box(0,.791,-.226,.429,.139,.041,seat)
    for (const s of sides) {
      const x=s*.19
      wire(b,[x,0,.185],[x,.826,-.222],.022,ink)
      wire(b,[x,0,-.193],[x,.42,.173],.023,ink)
    }
    return
  }
  b.box(0,.676,-.217,.413,.055,.033,seat)
  b.box(0,.852,-.226,.43,.018,.049,brass)
  b.box(0,.093,.14,.373,.03,.03,bronze)
  for (const s of sides) {
    b.box(0,.462,s*.068,.435,.007,.013,bronze)
    b.box(s*.186,.796,-.203,.024,.027,.01,polished)
  }
}

function cup(b,x,z,c) {
  b.rod([x,.758,z],[x,.771,z],.087,ivory,8,.099)
  post(b,x,z,.77,.856,.043,c,.059,8)
  b.rod([x,.837,z],[x,.852,z],.056,walnut,8)
  b.rod([x+.049,.81,z-.013],[x+.049,.81,z+.013],.036,c,6)
}

// The board is out for the afternoon coffee rush. Lettering and chalk
// follow the tilt of the face, keeping the foot of the drawing in contact.
function today(b,pass,side) {
  b.push(side*1.439,0,.095,side*.57)
  const front=(x,y,v=0)=>[x,y,.241-.219*y+v]
  if (pass===far) {
    shade(b,0,0,.64,.566)
    b.quad(front(-.289,.136),front(.289,.136),front(.289,.991),front(-.289,.991),paint(0x28444a))
    b.quad([-.288,.14,-.204],[.288,.14,-.204],front(.288,.969),front(-.288,.969),oak)
    for (const s of sides) {
      b.beam(front(s*.271,0),front(s*.271,1.001),.046,.044,oak)
      b.beam([s*.271,0,-.245],front(s*.271,.976),.036,.042,walnut)
    }
    for (const y of [.146,.973]) b.box(...front(0,y),.612,.062,.07,oak)
  }
  if (pass===middle) {
    for (const s of sides) b.box(s*.293,.373,0,.023,.02,.348,brass)
    const mark=(x,y,w,h,c=ivory)=>b.quad(front(x,y,.009),front(x+w,y,.009),
      front(x+w,y+h,.009),front(x,y+h,.009),c)
    // Handwritten HOT above the cup.
    mark(-.192,.754,.023,.139)
    mark(-.113,.758,.023,.135)
    mark(-.169,.814,.056,.019)
    mark(-.037,.761,.022,.135)
    mark(.041,.764,.023,.135)
    mark(-.015,.882,.056,.019)
    mark(-.015,.759,.056,.016)
    mark(.104,.878,.109,.022)
    mark(.147,.767,.023,.111)
    const pink=paint(0xf4a188)
    b.quad(front(-.146,.528,.009),front(.089,.531,.009),front(.051,.425,.009),front(-.116,.417,.009),pink)
    mark(-.146,.399,.247,.012,ivory)
    mark(.094,.492,.048,.015,pink)
    mark(.127,.453,.015,.039,pink)
    mark(.069,.439,.066,.014,pink)
    for (let i=0;i<3;i++) {
      const x=-.111+.084*i
      b.tri(front(x,.557,.009),front(x+.01,.628,.009),front(x+.038,.641,.009),ivory)
      b.tri(front(x+.012,.619,.009),front(x,.694,.009),front(x+.036,.64,.009),ivory)
    }
    mark(-.185,.291,.229,.014,ivory)
    mark(-.185,.252,.161,.016,pink)
    mark(.129,.287,.056,.015,pink)
  }
  b.pop()
}

function tea(b,pass,{seed},random) {
  const [color,trim]=pick(random,[
    [0xb93542,0xe36b56],[0x207080,0x76b0a0],[0xef9c44,0xfbe1a5],[0x793655,0xf6a473]
  ])
  const chairPaint=paint(seed%3?color:0x3c6871)
  umbrella(b,pass,color,trim)
  const side=seed&1?1:-1
  if (seed%3) today(b,pass,side)
  else planter(b,pass,side*1.437,.05,random)
  if (pass===far) {
    shade(b,0,0,.59,.37)
    b.rod([0,.02,0],[0,.055,0],.28,ink,8,.232)
    post(b,0,0,.055,.696,.09,bronze,.055)
    b.rod([0,.683,0],[0,.755,0],.413,ivory,12)
  }
  if (pass===middle) {
    post(b,0,0,.677,.734,.417,brass,.417,12)
    post(b,0,0,.065,.136,.139,brass,.088)
  }
  if (pass!==near) {
    for (const s of sides) {
      b.push(s*.68,0,0,-s*Math.PI/2)
      chair(b,pass,chairPaint)
      b.pop()
    }
  } else {
    cup(b,-.224,.128,paint(color))
    cup(b,.217,-.119,ivory)
    b.push(.068,0,.225,-.19)
    flat(b,0,.76,0,.226,.165,paper)
    flat(b,0,.764,-.047,.187,.043,ink)
    for (const s of sides) flat(b,s*.052,.764,.019,.07,.063,s<0?paint(color):0xae936f)
    b.pop()
  }
}

export const cafe={
  width:3.91,depth:2.53,draw:tea,lit:[0,1.967,.059],
  reserve(a,s) {
    const side=s.seed&1?1:-1
    if (s.seed%3) a.box(side*1.439,.526,.095,.576,.945,.298,0,side*.57)
    else a.box(side*1.437,.349,.05,.626,.698,.626,.313)
    a.box(0,.379,0,.823,.752,.823,.412)
    a.box(0,1.51,0,.068,1.51,.068,.034)
    a.box(0,2.27,0,2.36,.19,2.36,1.18)
    a.box(0,2.478,0,1.48,.256,1.48,.74)
    for (const s of sides) {
      a.box(s*.68,.229,0,.412,.461,.425)
      a.box(s*.89,.659,0,.063,.4,.415)
      a.diner(s*.68,0,-s*Math.PI/2)
    }
  }
}

function seat(b,pass,site,random) {
  const boards=site.seed%2?[oak,walnut]:[paint(0x54847d),paint(0x496869)]
  const tall=site.district!=='seaport'
  planter(b,pass,-1.59,-.04,random,tall)
  if (pass===far) {
    shade(b,0,0,2.04,.51)
    b.box(0,.453,0,2.134,.066,.474,boards[1])
    for (let j=0;j<3;j++) b.box(0,.636+j*.132,-.217-j*.032,2.13,.112,.047,boards[j%2])
    for (const s of sides) {
      const x=s*.87
      wire(b,[x,.014,.193],[x,.451,.174],.049,ink)
      wire(b,[x,.014,-.141],[x,.925,-.29],.046,ink)
      wire(b,[x,.417,-.233],[x,.417,.199],.039,ink)
    }
    return
  }
  if (pass===middle) {
    for (let j=0;j<4;j++) b.box(0,.49,-.176+j*.119,2.131,.016,.108,boards[j%2])
    for (const s of sides) {
      const x=s*.946
      b.beam([x,.426,.153],[x,.664,.206],.058,.059,bronze)
      b.beam([x,.659,.205],[x,.676,-.211],.074,.045,brass)
      for (const z of [-.146,.191]) b.box(s*.87,.026,z,.137,.042,.104,bronze)
    }
    return
  }
  for (const s of sides) for (let i=0;i<3;i++)
    b.rod([s*.871,.636+.132*i,-.2-i*.032],[s*.871,.636+.132*i,-.183-i*.032],.017,brass,5)
  // Dog-eared paperback, its spine broken open on yesterday's page.
  b.push(.648,0,.036,.312)
  b.box(0,.506,0,.272,.012,.199,paint(0xd55d46))
  for (const s of sides) {
    b.quad([0,.531,.092],[s*.124,.548,.086],[s*.124,.542,-.096],[0,.528,-.096],paper)
    b.quad([0,.525,.09],[s*.127,.516,.094],[s*.127,.516,-.09],[0,.526,-.091],ivory)
    for (let i=0;i<4;i++) {
      const z=.012*i-.024
      b.quad([s*.025,.537,z],[s*.11,.546,z],[s*.11,.546,z+.004],[s*.025,.537,z+.004],slateInk)
    }
  }
  b.pop()
}
const slateInk=0x826061

export const reading={
  width:4.19,depth:.94,draw:seat,
  reserve(a,s) {
    a.box(0,.25,0,2.115,.498,.462)
    a.box(0,.711,-.248,2.12,.485,.097)
    const h=s.district==='seaport'?.728:1.935
    a.box(-1.59,h/2,-.04,.66,h,.66,.33)
    a.bench(0,0,0)
  }
}
