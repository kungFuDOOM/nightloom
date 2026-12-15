import { Batch } from '../batch.js'
import { press } from './ink.js'

const ivory = {color:0xffe6c3,kind:'paper'}
const indigo = {color:0x283144,kind:'cloth'}
const printed = {color:0xffffff,kind:'paper'}
const brass = {color:0xda9d59,kind:'zinc'}
const graphite = {color:0x332d3c,kind:'iron'}

function rect(x,y,w,h) {
  const a=x/1024, b=1-(y+h)/512, c=(x+w)/1024, d=1-y/512
  return [[a,b],[c,b],[c,d],[a,d]]
}

// A bent-back spiral of wire from a bulldog clip.
function clasp(b,x,z) {
  b.push(x,.023,z,-.015)
  b.box(0,0,0,.036,.032,.007,indigo)
  b.box(0,.014,.009,.036,.003,.018,indigo)
  b.line([[-.012,.016,.017],[-.014,.019,.025],[-.007,.019,.044],
    [.007,.019,.044],[.014,.019,.025],[.012,.016,.017]],.0012,brass,5)
  b.pop()
}

function notebook(b,p) {
  const d=.112
  b.box(0,.005,0,.351,.012,.238,indigo)
  for (const side of [-1,1]) {
    b.box(.085*side,.017,0,.164,.013,.223,{...ivory,ao:.77})
    b.box(.085*side,.019,0,.165,.002,.224,{...ivory,ao:.54})
    b.box(.085*side,.024,0,.167,.003,.225,ivory)
  }
  // Curved sheets spring up from the binding, with the cover peeking through.
  const xs = [-.169,-.079,-.041,-.008,0,.007,.038,.113,.169]
  const ys = [.028,.029,.034,.03,.021,.03,.035,.028,.027]
  for(let i=1;i<xs.length;i++) {
    const x=xs[i-1],X=xs[i],y=ys[i-1],Y=ys[i]
    const uv=rect(269+x*1524,6,(X-x)*1524,345)
    p.quad([x,y,d],[X,Y,d],[X,Y,-d],[x,y,-d],printed,uv)
    for (const t of [-d,d]) b.quad([x,y,t],[X,Y,t],[X,.022,t],[x,.022,t],ivory)
  }
  b.box(0,.014,0,.012,.019,.232,{color:0x985751,kind:'cloth'})
  clasp(b,-.111,-.117)
  // Red ribbon marker just escaping from under the text block.
  b.quad([.024,.013,.109],[.034,.013,.109],[.044,.009,.177],[.035,.009,.18],0xc54d47)
  b.quad([.044,.009,.177],[.035,.009,.18],[.037,-.038,.19],[.046,-.042,.187],0xad344b)
  // Short carpenter's pencil. Worn lacquer, exposed wood, lead and brass ferrule.
  b.push(.114,.037,-.025,-1.235)
  const nib = (a,d,r,s,color) => b.rod([a,0,0],[d,0,0],r,color,6,s)
  nib(-.079,-.072,.0008,.0026,graphite)
  nib(-.072,-.056,.0026,.0067,{color:0xe0ab7a,kind:'wood'})
  nib(-.056,.048,.0067,.0067,{color:0xcd4846,kind:'paint'})
  nib(.048,.061,.0068,.0068,brass)
  nib(.061,.072,.006,.006,{color:0xf58c71,kind:'cloth'})
  b.pop()
}

// A local deli's paper cup with a ridged push-on lid and dark sipping slot.
function coffee(b,p) {
  const band=(h,H,r,R,style)=>b.rod([0,h,0],[0,H,0],r,style,24,R)
  const plastic={color:0xf4e4d0,kind:'ceramic'}
  const inset={color:0xd1b2a5,kind:'ceramic'}
  band(-.003,.002,.039,.041,indigo)
  band(.002,.008,.04,.041,ivory)
  const rim = (i,y,r) => [r*Math.sin(i*Math.PI/12),y,r*Math.cos(i*Math.PI/12)]
  for(let i=-12;i<12;i++) {
    p.quad(rim(i,.007,.04),rim(i+1,.007,.04),rim(i+1,.137,.054),rim(i,.137,.054),
      printed,rect(785+i*19.25,4,19.25,210))
  }
  band(.135,.14,.056,.056,ivory)
  band(.14,.143,.056,.055,inset)
  band(.143,.148,.058,.057,plastic)
  band(.148,.15,.054,.054,inset)
  band(.15,.162,.054,.049,plastic)
  band(.162,.163,.036,.036,inset)
  band(.163,.165,.034,.033,plastic)
  b.sphere(.005,.165,.041,.01,.002,.0045,inset,10,3)
  b.sphere(.005,.166,.041,.0084,.0019,.003,graphite,10,3)
  b.sphere(0,.165,-.012,.002,.001,.002,graphite,6,3)
}

// Folded paper edges are geometry so they catch light at a grazing angle.
function stub(ctx,p,x,z,yaw,w,d,box) {
  const y = x>20 ? -2.55 : 0
  ctx.contact(x,y,z,w*.74,d*.85,.48,yaw)
  p.push(x,y,z,yaw)
  const [u,v,W,H]=box
  const folds = [0,.17,.36,.63,.92,1]
  const h = [.011,.005,.006,.013,.006,.021]
  const at = (i,t) => [w*(folds[i]-.5),h[i]+(t?.004:0),d*(t-.5)]
  for(let i=1;i<folds.length;i++) {
    p.quad(at(i-1,1),at(i,1),at(i,0),at(i-1,0),{...printed,ao:.86},
      rect(u+folds[i-1]*W,v,(folds[i]-folds[i-1])*W,H))
  }
  p.pop()
}

export function overlook(ctx,b) {
  const p = new Batch()
  for (const group of [b,p]) group.push(4.28,.357,-28.833,-.047)
  ctx.contact(4.28,.36,-28.833,.226,.148,.44,-.047)
  notebook(b,p)
  for (const group of [b,p]) {
    group.pop()
    group.push(4.015,.358,-28.862,-.31)
  }
  ctx.contact(4.015,.36,-28.862,.074,.072,.62)
  coffee(b,p)
  b.pop()
  p.pop()
  stub(ctx,p,.64,2.59,.46,.176,.062,[12,377,510,129])
  stub(ctx,p,22.66,-15.78,-.96,.122,.069,[556,235,457,270])
  p.build(ctx,{name:'Overlook • printed ephemera',map:press()})
}
