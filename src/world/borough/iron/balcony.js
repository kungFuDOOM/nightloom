import { tile } from './atlas.js'
import { face, slab, cheek, edge, mix } from './shapes.js'
import { stamp } from '../attic/herbarium.js'

const cloth={kind:'cloth',color:0xf8e7de}
const plant={kind:'leaf',color:0xfff6e9}
const enamel={color:0xabac95,kind:'ceramic'}

// Follow the cloth up and over the handrail, leaving a short tail indoors.
function quilt(b,s,r,d) {
  const a=s.deck.mode==='escape' ? -.53 : -r+.33
  const h=s.deck.mode==='escape' ? 1.049 : 1.094
  const n=7, w=.856
  const top=t=>[a+w*t,h,d+.068]
  const bottom=t=>[a+.024+w*1.044*t,.174+.024*Math.sin(t*8)-.039*t,d+.081+.019*Math.sin(15*t)]
  for (let j=0;j<n;j++) {
    const u=j/n,v=(j+1)/n
    b.quad(bottom(u),bottom(v),top(v),top(u),cloth,tile('quilt',u,v))
  }
  slab(b,a,a+w,h,d-.062,d+.068,cloth,tile('quilt',0,1,.83,1))
  face(b,a,a+w,h-.335,h,d-.062,cloth,tile('quilt',1,0,.58,1))
}

function planting(b,s,range,mapped,r,d) {
  const {rail}=s.c
  const deep=s.deck.mode==='balcony'
  const x=deep ? r-.39 : r-.43
  const z=deep ? d-.33 : d+.036
  const y=deep ? .516 : .914
  const earth={kind:'ceramic',color:mix(0xad563a,s.m.accent,.36)}
  if (mapped && range===68) {
    const u=s.pattern%2 ? 0 : .5
    face(b,x-.34,x+.31,y-.185,y+.262,z+.046,plant,tile(s.pattern%3?'herbs':'roses',u,u+.5))
    if (deep) {
      const name=['sage','sumac','thyme','aster'][s.pattern%4]
      face(b,x-.333,x+.328,y-.03,y+.865,z-.047,plant,stamp(name))
      cheek(b,x,y-.034,y+.819,z-.268,z+.255,plant,stamp(name,true))
    } else if (s.pattern%3===0) {
      face(b,x-.305,x+.299,y-.114,y+.413,z-.166,plant,stamp('sage'))
    }
  } else if (!mapped && range===68) {
    if (deep) {
      b.rod([x,0,z],[x,.504,z],.162,earth,7,.212)
      b.rod([x,.444,z],[x,.512,z],.232,earth,7,.232,false)
    } else {
      b.box(x,y-.101,d-.078,.596,.23,.247,earth)
      b.box(x,y+.001,d-.078,.644,.051,.277,0xc57952)
      for (const a of [x-.19,x+.19]) cheek(b,a,y-.229,1.034,d-.034,d+.074,rail)
    }
  } else if (!mapped && range===40 && !deep) {
    for (const a of [x-.19,x+.19]) {
      face(b,a-.021,a+.021,y-.224,1.047,d+.069,rail)
      slab(b,a-.021,a+.021,y-.224,d-.19,d+.074,rail)
    }
  }
}

// Salvaged folding chair, a breakfast cooling on the little enamel table.
function breakfast(b,s,range,r) {
  const {rail,lip,black}=s.c
  const a=-r+.461
  if (range===68) {
    b.box(a,.443,.549,.449,.051,.444,lip)
    b.beam([a,.443,.331],[a,.928,.236],.478,.05,0x815048,[0,0,1])
    for (const u of [a-.179,a+.179]) {
      edge(b,u,.012,.316,u,.442,.77,.047,rail)
      edge(b,u+.019,.012,.77,u+.019,.442,.316,.047,rail)
    }
    b.rod([a+.653,.657,.619],[a+.653,.697,.619],.287,0xb58e6d,9)
    b.box(a+.653,.33,.619,.057,.66,.057,rail)
  } else if (range===40) {
    const x=a+.653
    b.rod([x,0,.619],[x,.044,.619],.19,black,7,.147)
    b.rod([x,.697,.619],[x,.71,.619],.097,enamel,8,.103)
    b.rod([x,.71,.619],[x,.818,.619],.053,enamel,10,.063)
    b.rod([x,.818,.619],[x,.821,.619],.053,0x362632,10)
    b.line([[x-.044,.739,.619],[x-.096,.756,.619],[x-.094,.794,.619],
      [x-.055,.805,.619]],.009,enamel,4)
    b.box(x+.143,.714,.539,.127,.033,.179,0x5f8b82,-.19)
    b.box(x+.14,.736,.539,.124,.012,.176,0xe6ca96,-.19)
    face(b,x+.087,x+.107,.713,.741,.624,0xe65748)
    for (const h of [.525,.686,.858]) {
      const v=.367-(h-.443)*.195
      face(b,a-.239,a+.239,h,h+.017,v,0xb98664)
    }
    for (const u of [a-.179,a+.179]) {
      for (const v of [.337,.757]) b.box(u,.212,v,.033,.433,.034,rail)
    }
  }
}

function lights(b,s,range,r,d) {
  const {rail,black}=s.c
  const n=7
  const width=r-.29, z=d+.065
  const y=s.deck.mode==='escape' ? .968 : 1.026
  const bulbs=[0xffca85,0xe08852,0xffdfae,0xe6c07c]
  let lastX=-width,lastY=y
  for (let i=1;i<=n;i++) {
    const t=i/n, u=width*(2*t-1), v=y-.188*t*(1-t)*4
    if (range===68) {
      edge(b,lastX,lastY,z,u,v,z,.017,black)
      if (i<n) {
        const bulb={kind:'glass',color:bulbs[(s.pattern+i)%4],glow:-1.58}
        b.sphere(u,v-.068,z,.036,.045,.036,bulb,5,3)
      }
    } else if (range===40 && i<n) {
      b.rod([u,v-.036,z],[u,v+.01,z],.024,rail,5,.019,false)
    }
    lastX=u
    lastY=v
  }
  if (range===40) for (const x of [-width,width])
    cheek(b,x,y-.032,y+.069,d-.028,z+.01,black)
}

// Citrus cases from the wharf have made it upstairs. Some hold herbs.
// A painter on the evening shift has left a few brushes soaking outside.
function casework(b,s,range,mapped,r) {
  const {rail,lip,black}=s.c
  const garden=s.pattern%3!==2
  const timber={kind:'wood',color:garden ? 0xb4845b : 0x8e6250}
  b.push(-r+.512,0,.618,s.pattern%2 ? .117 : -.13)
  if (mapped) {
    if (garden) {
      const name=s.pattern%2 ? 'thyme' : 'aster'
      face(b,-.346,.348,.391,1.307,.024,plant,stamp(name))
      cheek(b,.047,.392,1.275,-.238,.228,plant,stamp(name,true))
      face(b,-.304,.33,.322,.697,.261,plant,tile('herbs',0,.5))
    }
  } else if (range===68) {
    b.box(0,.209,0,.663,.418,.49,timber)
    if (garden) slab(b,-.29,.29,.424,-.211,.211,0x3f2b38)
    else {
      b.rod([-.13,.418,.034],[-.13,.637,.034],.082,rail,8,.092)
      b.rod([.139,.418,.057],[.139,.582,.057],.116,enamel,10)
    }
  } else if (range===40) {
    for (const x of [-.272,.272]) {
      face(b,x-.029,x+.029,0,.419,.267,rail)
      slab(b,x-.029,x+.029,.431,.263,-.253,rail)
      for (const y of [.054,.357]) face(b,x-.012,x+.012,y,y+.017,.276,lip)
    }
    for (const y of [.12,.249,.375]) {
      face(b,-.332,.332,y,y+.014,.251,black)
      for (const x of [-.336,.336]) cheek(b,x,y,y+.014,-.243,.244,black)
    }
    face(b,-.2,-.072,.219,.333,.257,0xecd5a2)
    for (const y of [.239,.257,.289]) face(b,-.189,-.099,y,y+.007,.261,0x914839)
    for (const x of [.089,.171]) {
      face(b,x-.011,x+.011,.158,.286,.257,0x563b37)
      b.tri([x-.032,.284,.257],[x+.032,.284,.257],[x,.324,.257],0x563b37)
    }
    if (!garden) {
      b.rod([-.13,.637,.034],[-.13,.644,.034],.083,0x34313b,8)
      b.rod([.139,.582,.057],[.139,.59,.057],.106,0xe6b247,10)
      for (let i=0;i<4;i++) {
        const x=-.274+i*.092, y=1.07-(i*5%4)*.042, z=i%2 ? .118 : -.016
        const paint=[0xca4745,0xe3af55,0xf8dbb5,0x367d83][i]
        b.rod([-.186+i*.037,.639,.034],[x,y,z],.011,timber,5,.018,false)
        b.rod([x,y,z],[x,y+.038,z],.019,lip,5,.026,false)
        b.rod([x,y+.038,z],[x,y+.117,z],.026,paint,5,.015)
      }
      b.rod([.14,.424,.174],[.14,.58,.174],.015,0xdf9c49,5)
    }
  }
  b.pop()
}

export function balcony(b,s,range,mapped,r,d) {
  if (s.deck.mode==='hoist') return casework(b,s,range,mapped,r)
  const deep=s.deck.mode==='balcony'
  const airing=s.pattern%3===0 && r>1.45
  planting(b,s,range,mapped,r,d)
  if (airing && mapped && range===68) quilt(b,s,r,d)
  if (!mapped) {
    if (deep && r>=1.42) breakfast(b,s,range,r)
    if (s.pattern%3===1 && r>1.55) lights(b,s,range,r,d)
  }
}
