import { Matrix4, Euler, Quaternion, Vector3 } from 'three'
import { rng } from '../batch.js'

const iron = color => ({color,kind:'iron'})
const dark=iron(0x343443), bronze=iron(0x975b45), rust=iron(0x783e39)
const paint=iron(0x456367), pipe=iron(0x565363), steel=iron(0x807280)
const zinc={color:0xaa998b,kind:'zinc'}, cut={color:0xc9ab87,kind:'zinc'}
const coax={color:0x292537,kind:'tar'}, seal={color:0x3c323e,kind:'tar'}
const tape={color:0xd39754,kind:'paint'}
const porcelain={color:0xbaa198,kind:'ceramic'}

function post(b,x,z,y0,y1,r,style,n=9,top=r) {
  b.rod([x,y0,z],[x,y1,z],r,style,n,top)
}

function mountingPlate(b,x,y,z,r) {
  b.box(x,y+.019,z,r*2.2,.045,r*2.1,seal)
  b.box(x,y+.055,z,r*2,.041,r*1.94,dark)
  b.box(x,y+.083,z,r*1.95,.017,r*1.92,paint)
  post(b,x,z,y+.08,y+.137,r*.72,rust,10,r*.57)
  post(b,x,z,y+.122,y+.24,r*.56,paint,10,r*.47)
  post(b,x,z,y+.219,y+.245,r*.52,steel)
  for (let i of [-1,1]) for (let j of [-1,1]) {
    const px=x+i*r*.73, pz=z+j*r*.71
    post(b,px,pz,y+.091,y+.103,r*.17,bronze,8)
    post(b,px,pz,y+.102,y+.129,r*.126,i===j ? zinc : pipe,6)
  }
}

function clamp(b,x,y,z,r,flip=1) {
  post(b,x,z,y-.042,y+.044,r,dark)
  post(b,x,z,y-.028,y+.035,r+.006,steel)
  b.box(x+r*flip,y,z,.099,.055,.048,bronze)
  for (const j of [-1,1])
    b.rod([x+(r+.025)*flip,y,z+j*.022],[x+(r+.025)*flip,y,z+j*.044],.021,zinc,6)
}

// Stroke the galvanised facets with chipped paint inside the local pipe
// frame. All the ferrules and wraps inherit that same slight lean.
function pipeFrame(b,start,end) {
  const up=new Vector3(0,1,0)
  const axis=new Vector3(...end).sub(new Vector3(...start))
  const length=axis.length()
  const aim = new Quaternion().setFromUnitVectors(up,axis.normalize())
  b.push(new Matrix4().makeRotationFromQuaternion(aim).setPosition(...start))
  return length
}

function chipped(b,h,r,style,random,count) {
  const n=10
  post(b,0,0,0,h,r,style,n)
  for (let i=0;i<count;i++) {
    const theta=(Math.floor(n*random())+.5)*Math.PI*2/n
    const y=(.15+(i+random())*.84/count)*h
    const l=Math.min(y*.62,.04+random()**3*.36)
    const w=(.18+.4*random())*r
    b.push(0,y,0,theta)
    const z=r*Math.cos(Math.PI/n)+.0018+i*.000075
    const dye=random()<.46 ? rust : random()<.65 ? bronze : zinc
    b.quad([-.44*w,-l,z],[.26*w,-l*.88,z],[.5*w,0,z],[-w*.52,-.01,z],dye)
    if (random()<.5) b.tri([-w*.7,-l-.02,z],[.1*w,-l*.95,z],[-w*.21,-l*1.34,z],dye)
    b.pop()
  }
}

function shaft(b,start,end,r,style,random,count) {
  const h=pipeFrame(b,start,end)
  chipped(b,h,r,style,random,count)
  b.pop()
}

// Split hose and rubber tape on the lower section, including the frayed
// end of the wrap. Two ragged diagonal bands around the old splice.
function wrap(b,random) {
  const n = 14
  for(let i=0;i<2*n;i++){
    const ring = (u,v,r) => {
      const phi=u*Math.PI*2/n+.65
      return [r*Math.sin(phi),.6+u*.0037+v*.052,r*Math.cos(phi)]
    }
    const h=.95+random()*.08, r=i<n ? .073 : .076
    b.quad(ring(i,0,r),ring(i+1,0,r),ring(i+1,h,r),ring(i,1,r),
      i===6||i===22 ? bronze : i<n ? {color:0xb96a39,kind:'cloth'} : tape)
  }
  b.quad([.041,.701,.061],[.092,.688,.05],[.092,.734,.05],[.041,.754,.061],tape)
  b.tri([.092,.688,.05],[.092,.734,.05],[.125,.693,.015],bronze)
  b.tri([.09,.726,.048],[.124,.693,.014],[.141,.714,.014],tape)
}

function gussets(b) {
  for(let i=0;i<4;i++) {
    b.push(0,0,0,i*Math.PI/2)
    b.tri([-.009,.10,.153],[-.009,.1,.065],[-.009,.273,.066],pipe)
    b.tri([.009,.10,.153],[.009,.1,.065],[.009,.273,.066],pipe)
    b.quad([-.009,.10,.153],[.009,.10,.153],[.009,.273,.066],[-.009,.273,.066],bronze)
    b.pop()
  }
}

function foot(b,ctx,x,z,midX,midY,midZ,style,random) {
  const height=x<0 ? 4.45 : 6.35
  ctx.disc(x,height*.5,z,.176,height)
  ctx.contact(x,.002,z,.42,.36,.76)
  mountingPlate(b,x,0,z,.179)
  b.push(x,0,z)
  gussets(b)
  b.pop()
  const h=pipeFrame(b,[x,.17,z],[midX,midY,midZ])
  chipped(b,h,.067,style,random,24)
  post(b,0,0,.089,.268,.079,pipe,10)
  post(b,0,0,.254,.279,.084,rust,10)
  post(b,0,0,.289,.301,.074,bronze,10)
  clamp(b,0,.52,0,.083)
  if(x>0) wrap(b,random)
  b.pop()
  // Strain relief, a small lead flashing and some old coax disappearing
  // down into the apartment ceiling.
  const fx=x+.32, fz=z+.135
  ctx.contact(fx,.002,fz,.177,.217,.62)
  post(b,fx,fz,.003,.037,.127,seal,10,.104)
  post(b,fx,fz,.036,.09,.075,rust,8,.056)
  post(b,fx,fz,.09,.141,.049,dark,8)
  post(b,fx,fz,.126,.138,.053,bronze,8)
  b.line([[fx,.137,fz],[fx,.3,fz],[fx-.006,.365,fz],[fx-.037,.418,fz-.01],
    [fx-.088,.469,fz-.037],[x+.146,.519,z+.034],[x+.104,.576,z+.002],
    [x+.082,.656,z-.012]],.018,coax,7)
}

// The garden strand runs back to the studio. The rear one has its own
// weatherproof timer with a small clear hinged lid and a service loop.
function timer(b) {
  const verdigris=iron(0x597677), edge=iron(0x8e9791)
  b.push(-3.806,1.27,23.56,1.945)
  for (const j of [-1,1]) {
    post(b,0,0,j*.103-.024,j*.103+.024,.076,pipe,11)
    b.box(0,j*.103,.07,.125,.029,.046,dark)
  }
  b.box(0,0,.121,.186,.287,.097,dark)
  b.box(0,0,.13,.173,.271,.103,verdigris)
  b.box(0,0,.188,.172,.254,.026,paint)
  b.box(0,.13,.173,.201,.019,.091,steel)
  b.box(0,.103,.204,.176,.025,.009,pipe)
  b.box(0,.024,.207,.126,.114,.014,dark)
  b.box(0,.024,.215,.114,.102,.006,{color:0x596070,kind:'glass'})
  b.rod([0,.024,.218],[0,.024,.223],.043,porcelain,12)
  b.rod([0,.024,.223],[0,.024,.226],.031,dark,12)
  for (let i=0;i<12;i++) {
    const theta=i*Math.PI/6
    const mark=r=>[r*Math.sin(theta),.024+r*Math.cos(theta),.225]
    b.beam(mark(i%3 ? .024 : .021),mark(.031),.0025,.002,porcelain)
  }
  b.beam([0,.024,.228],[.021,.042,.228],.004,.004,tape)
  b.rod([0,.024,.225],[0,.024,.231],.005,bronze,6)
  b.box(-.035,.025,.225,.009,.012,.005,bronze)
  b.box(.035,.025,.225,.009,.012,.005,paint)
  for (const j of [-1,1]) {
    b.rod([j*.025,.091,.212],[j*.073,.091,.212],.011,bronze,6)
    b.rod([j*.066,-.093,.197],[j*.066,-.093,.208],.008,steel,6)
  }
  b.box(.017,-.083,.205,.066,.025,.008,dark)
  b.box(.036,-.083,.211,.022,.021,.012,bronze)
  b.box(-.006,-.083,.21,.014,.009,.008,{kind:'light',color:0xff905a,glow:1.22})
  b.box(-.083,.07,.197,.01,.023,.013,rust)
  b.box(.08,-.021,.197,.012,.047,.017,steel)
  b.tri([.052,.083,.22],[.063,.07,.22],[.065,.02,.22],zinc)
  post(b,-.037,.117,-.203,-.141,.028,pipe,7)
  post(b,.036,.117,-.193,-.141,.03,bronze,6)
  post(b,.036,.117,-.168,-.161,.033,steel,7)
  b.line([[.036,-.18,.117],[.034,-.256,.12],[.023,-.304,.112],
    [.001,-.378,.081],[-.042,-.482,.041],[-.028,-.596,.072]],.014,coax,6)
  b.line([[-.036,-.18,.117],[-.043,-.246,.137],[-.076,-.307,.123],
    [-.143,-.326,.092],[-.21,-.308,.061],[-.239,-.234,.043],
    [-.239,-.157,.033],[-.212,-.105,.023],[-.133,-.058,.015],
    [-.086,.008,.01],[-.036,.108,.068]],.015,coax,6)
  b.pop()
}

function boot(b,p,sign,slope,skew) {
  const [x,y,z]=p
  clamp(b,x,y,z,.071,sign)
  // Taped cable end and a hanging service loop.
  const at = t=>[x+sign*t,y-slope*t,z+skew*sign*t]
  b.rod(at(.039),at(.19),.033,coax,7,.021)
  b.rod(at(.118),at(.156),.032,bronze,7)
  b.rod(at(.104),at(.111),.03,steel,7)
  b.line([[x,y+.012,z],[x-sign*.11,y+.032,z],[x-sign*.179,y-.018,z],
    [x-sign*.204,y-.162,z],[x-sign*.184,y-.308,z],[x-sign*.116,y-.389,z],
    [x-sign*.051,y-.396,z]],.014,coax,5)
}

function aerial(b,p,yaw,tilt) {
  // Local X along the boom. The old VHF elements are progressively shorter
  // toward the front. A pair of folded metal straps cradle the balun.
  b.push(new Matrix4().makeRotationFromEuler(new Euler(-.087,yaw,tilt,'YZX')).setPosition(...p))
  const rear=-.93, tip=1.57
  b.box((rear+tip)/2,0,0,tip-rear,.054,.067,steel)
  b.box(rear+.02,.003,0,.07,.067,.071,bronze)
  b.box(tip,.002,0,.07,.058,.075,rust)
  b.box(.023,-.04,0,.17,.218,.117,dark)
  b.box(.016,-.022,-.065,.18,.088,.02,bronze)
  for(const j of [-1,1]) {
    b.rod([.069*j,-.02,-.084],[.069*j,-.02,.078],.018,zinc,6)
    b.beam([rear+.155,j*.30,0],[rear+.404,.0,0],.027,.04,pipe)
    b.rod([rear+.154,j*.3,-.91],[rear+.154,j*.3,.91],.016,steel,5)
    b.box(rear+.16,j*.30,0,.072,.043,.06,rust)
  }
  const elements=[[-.29,1.07],[.26,.83],[.584,.70],[.873,.61],[1.111,.51],[1.352,.463],[1.514,.427]]
  for(const [x,len] of elements) {
    b.box(x,.037,0,.07,.054,.104,x<0 ? rust : dark)
    for (const sign of [-1,1]) {
      const z=sign*len, d=x+len*.11
      const bent=x<0 && sign===-1
      const tip=[d,.052+(bent ? -.175 : .018*Math.sin(x*8+z)),z]
      b.rod([x,.053,0],tip,.017,steel,6,.013)
      b.rod(tip,[tip[0],tip[1],z+sign*.04],.019,sign===-1 ? bronze : seal,5)
    }
  }
  const ax=elements[0][0]
  b.box(ax,-.069,.01,.092,.095,.2,seal)
  b.box(ax,-.073,-.081,.099,.074,.042,rust)
  for(const i of [-1,1]) {
    b.rod([ax,-.096,.073*i],[ax,-.064,.117*i],.023,porcelain,6)
    b.line([[ax,-.063,.113*i],[ax,-.105,.312*i],[ax,-.097,.63*i],
      [ax,-.068,.85*i],[ax+.096,i===1 ? .066 : -.088,.86*i]],.012,zinc,5)
  }
  b.line([[ax,-.096,0],[ax-.01,-.182,0],[ax+.026,-.315,.012],
    [ax+.11,-.423,.03],[-.076,-.435,.041],[-.033,-.413,.032]],.013,coax,6)
  b.pop()
}

function farAerial(b,ctx) {
  const x=-15.81, z=-18.9
  mountingPlate(b,x,.35,z,.134)
  ctx.disc(x+.07,2.47,z-.02,.098,4.24)
  const top=[x+.16,4.14,z-.05]
  b.rod([x,.51,z],top,.049,pipe,9,.042)
  clamp(b,x+.04,1.36,z-.011,.059)
  b.rod([x+.032,1.4,z-.018],[x+.043,1.53,z-.02],.055,bronze,8)
  b.rod([x+.15,4.095,z-.048],[x+.18,4.59,z-.054],.029,steel,7)
  // Surviving two-bay bow tie on the older mast. A narrow wire joins
  // the two pairs of whiskers, crossing the boom below the coupler.
  b.push(new Matrix4().makeRotationFromEuler(new Euler(.05,.943,-.09,'YZX')).setPosition(...top))
  b.box(0,.018,.059,.138,.21,.114,dark)
  b.rod([0,0,-.038],[0,0,.47],.029,steel,6)
  b.box(0,-.018,.431,.037,1.013,.039,rust)
  for (const dy of [-.43,-.225,0,.225,.43]) {
    b.rod([-.493,dy,.444],[.51,dy,.444],.011,steel,5)
    b.box(0,dy,.449,.054,.045,.055,pipe)
  }
  for(const j of [-1,1]) {
    const y=j*.246
    b.box(0,y,0,.27,.105,.098,paint)
    b.box(0,y,-.05,.17,.064,.03,seal)
    for(const sign of [-1,1]) {
      const ax=sign*.086, tip=sign*(j<0 ? .594 : .537)
      b.rod([ax,y,-.047],[ax,y,-.108],.031,porcelain,7)
      b.rod([ax,y,-.105],[ax,y,-.133],.026,bronze,6)
      const p=[ax,y,-.123]
      b.line([p,[tip,y+.184,-.134],[tip-.02,y-.186,-.14],p],.012,steel,5)
    }
    b.rod([.086,y,-.12],[-.086,-y,-.139-j*.027],.011,bronze,5)
  }
  b.box(.021,-.1,-.079,.085,.19,.147,dark)
  b.rod([.018,-.19,-.095],[.018,-.24,-.095],.038,bronze,6)
  b.line([[.018,-.24,-.095],[.019,-.33,-.093],[.021,-.40,-.067],[.02,-.426,0]],.016,coax,5)
  b.pop()
  const [u,y,v]=top
  clamp(b,u-.021,y-.42,v,.056,-1)
  b.line([[u-.051,y-.39,v],[x-.143,3.04,z-.112],[x-.183,2.43,z-.118],
    [x-.136,1.96,z-.08],[x+.001,1.3,z-.04],[x-.109,.76,z+.057],[x-.25,.55,z+.061],
    [x-.322,.34,z+.071],[x-.323,-1.21,z+.14],[x-.24,-1.9,z+.12]],.015,coax,5)
}

export function hardware(ctx,b) {
  const random=rng(21655)
  const p=[-3.934,4.2,23.67], q=[14.15,4.85,21.5]
  foot(b,ctx,-3.83,23.56,-3.794,1.87,23.56,paint,random)
  shaft(b,[-3.794,1.865,23.56],[-3.947,4.42,23.68],.056,pipe,random,21)
  clamp(b,-3.794,1.89,23.56,.074,-1)
  post(b,-3.944,23.68,4.383,4.439,.064,bronze)
  boot(b,p,1,.187,-.12)
  timer(b)
  b.line([[-3.732,1.367,23.568],[-3.719,1.89,23.56],[-3.797,2.77,23.57],
    [-3.948,3.358,23.59],[-3.985,3.81,23.665]],.016,coax)
  foot(b,ctx,13.971,21.69,14.066,2.86,21.605,pipe,random)
  shaft(b,[14.066,2.85,21.605],[14.21,6.31,21.423],.052,paint,random,27)
  clamp(b,14.066,2.87,21.605,.073)
  boot(b,q,-1,.26,-.12)
  aerial(b,[14.2,6.14,21.431],.54,.065)
  b.line([[14.183,5.74,21.46],[14.31,5.29,21.52],[14.341,4.67,21.49],
    [14.176,4.208,21.5],[14.104,2.877,21.585],[14.183,1.83,21.59],[14.053,.706,21.686]],.016,coax,6)
  clamp(b,14.181,5.74,21.453,.066)
  clamp(b,14.12,4.166,21.537,.067)
  post(b,14.211,21.422,6.264,6.34,.057,cut,8)
  farAerial(b,ctx)
  const s=[11.18,4.20,7.10], t=[31.80,2.05,16.73]
  mountingPlate(b,s[0],3.65,s[2],.149)
  ctx.disc(s[0],3.995,s[2],.11,.69)
  post(b,s[0],s[2],3.82,4.314,.061,paint)
  post(b,s[0],s[2],4.292,4.335,.066,bronze)
  boot(b,s,1,.316,.467)
  clamp(b,s[0],3.86,s[2],.069,-1)
  b.rod([31.80,2.05,16.73],[31.58,2.026,16.626],.036,seal,7,.024)
  b.rod([31.64,2.031,16.655],[31.602,2.028,16.637],.033,tape,7)
  // Use the same material batch for the short run between the glasshouse
  // and the planter mast. These two pins are built with the garden.
  return [
    {p,q,sag:1.04,count:22,spent:16},
    {p:s,q:t,sag:1.10,count:27,spent:8},
    {p:[34.2,1.127,-.8],q:[36.34,.73,6.41],sag:.69,count:8}
  ]
}
