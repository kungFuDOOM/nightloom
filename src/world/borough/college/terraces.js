import { bronze, copper, gilt, iron, pad, panel, shade, slate, strip } from './masonry.js'

const cedar={kind:'wood',color:0x9f5b38}
const oak={kind:'wood',color:0xcc8a53}
const enamel={kind:'paint',color:0xe4cf99}
const wine={kind:'cloth',color:0xbb493e}
const linen={kind:'cloth',color:0xf0d698}
const tea={color:0x61362b,kind:'glass'}
const page={kind:'paper',color:0xe4d6ad}
const cork={kind:'wood',color:0xcda05c}
const brass={kind:'zinc',color:0xbd8752}

function lunch(b,variant) {
  const denim=variant%2?copper:wine
  // A folded paper menu or a journal and pencil, a still-warm cup.
  if (variant%3===0) {
    b.box(0,.021,-.03,.53,.043,.382,denim,.07)
    b.push(.01,.049,-.022,.07)
    pad(b,0,0,0,.497,.35,page)
    pad(b,0,.004,0,.018,.35,cork)
    for (const sign of [-1,1]) for (let j=0;j<9;j++) {
      pad(b,sign*.122,.005,(j-4)*.032,j===8?.071:.174,.007,slate)
    }
    b.rod([-.151,.03,.111],[.052,.021,-.127],.014,bronze,5)
    b.pop()
  } else {
    pad(b,.038,.012,0,.68,.488,denim)
    b.rod([.03,.016,0],[.03,.049,0],.193,enamel,10,.21)
    b.rod([.03,.044,0],[.03,.057,0],.156,linen,9)
    // A roll split open on the plate.
    b.sphere(.027,.091,.021,.144,.073,.083,oak,8,3)
    for (const dx of [-.071,0,.074]) b.rod([dx-.02,.149,.032],[dx+.024,.151,-.023],.012,cork,5)
    b.box(-.245,.041,0,.112,.048,.358,linen,-.18)
    pad(b,.31,.026,0,.02,.314,brass)
    pad(b,.31,.029,-.12,.039,.088,brass)
  }
  const x=-.455,z=-.133
  b.rod([x,.008,z],[x,.049,z],.151,enamel,8)
  b.rod([x,.05,z],[x,.19,z],.068,denim,8,.104)
  b.rod([x,.188,z],[x,.195,z],.091,tea,8)
  b.rod([x-.141,.134,z],[x-.078,.151,z],.023,denim,5)
  b.rod([x-.137,.133,z],[x-.054,.067,z],.018,denim,5)
}

function placard(b,num) {
  b.box(0,.017,0,.329,.035,.19,iron)
  for (const sign of [-1,1]) {
    b.push(0,0,0,sign===1?0:Math.PI)
    panel(b,0,.153,.042,.271,.252,page)
    panel(b,0,.255,.052,.271,.042,wine)
    strip(b,-.079,.081,.038,.207,.054,.034,bronze)
    strip(b,-.018,.081,.096,.207,.054,.03,num%2?wine:copper)
    b.pop()
  }
}

// The long common tables and their two benches are fixed to a trestle.
// Keep an aisle between tables, and leave both ends open to the roof.
export function dining(p,x,y,z,w,d) {
  const double=d>9||w>15.5
  const along=d>w*.95
  const length=along?d*.48:double?w*.314:Math.min(w*.48,6.35)
  const yaw=along?Math.PI*.5:0
  for (const side of double?[-1,1]:[0]) {
    const u=x+side*w*.242,v=z+d*.061
    const variant=(p.seed+7*side)%17
    const surface=variant%4?oak:cedar
    const count=Math.min(4,Math.max(2,Math.floor(length/1.46)))
    p.solid(u,y+.36,v,length,.69,2.04,{yaw,tag:'prop',grip:false})
    p.contact(u,y+.08,v,length*.79,1.57,.43,yaw)
    p.draw(117,b=>{
      b.push(u,y+.08,v,yaw)
      for (const sign of [-1,1]) {
        const a=sign*length*.391
        b.box(a,.334,0,.147,.131,2.03,cedar)
        for (const j of [-1,1]) b.beam([a,.019,.77*j],[a,.723,.198*j],.117,.113,cedar)
        b.box(0,.436,sign*.857,length,.095,.349,surface)
      }
      b.box(0,.672,0,length,.135,.187,cedar)
      b.box(0,.746,0,length,.086,.944,surface)
      b.pop()
    })
    p.draw(59,b=>{
      b.push(u,y+.08,v,yaw)
      for (const h of [-1,0,1]) pad(b,0,.797,h*.229,length,.017,shade)
      for (const sign of [-1,1]) {
        const a=sign*length*.391
        pad(b,0,.493,sign*.86,length,.02,shade)
        b.box(a,.672,0,.123,.108,.875,iron)
        for (const j of [-1,1]) {
          b.box(a,.451,j*.657,.182,.076,.124,iron)
          b.beam([a,.25,.039*j],[a*.56,.687,.036*j],.071,.091,bronze)
          pad(b,a,.495,.93*j,.039,.032,iron)
          pad(b,a,.805,.34*j,.039,.034,iron)
        }
      }
      b.push(count%2?length/(2*count):0,.788,0,.33)
      placard(b,variant)
      b.pop().pop()
    })
    p.draw(36,b=>{
      b.push(u,y+.88,v,yaw)
      for (let j=0;j<count;j++) {
        const q=(j+.5)/count-.5
        const sign=(variant+j)%2?1:-1
        b.push(length*q,0,sign*.164,sign>0?.09:Math.PI-.06)
        lunch(b,variant+j)
        b.pop()
      }
      if (length>5.3) {
        const x=-length*.435
        b.rod([x,0,-.31],[x,.24,-.31],.084,slate,8,.093)
        b.rod([x,.24,-.31],[x,.324,-.31],.093,slate,8,.042)
        b.rod([x,.32,-.31],[x,.437,-.31],.042,slate,8)
        b.rod([x,.434,-.31],[x,.47,-.31],.048,gilt,8)
        b.rod([x,.063,-.31],[x,.184,-.31],.097,page,8)
      }
      b.pop()
    })
  }
}
