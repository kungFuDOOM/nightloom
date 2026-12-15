import {lid,iron,ink,panel,steel,wash,dusk,brass} from './metal.js'
import {numeral,stroke} from './chalk.js'

const shell={kind:'paint',color:0xdabda3}
const pink={kind:'paint',color:0xc45f68}
const sky={kind:'paint',color:0x66a2b0}
const peach={kind:'paint',color:0xc28e61}

// The drawing on the felt is a full colour study of the paper kite
// tangled in the TV mast. Its torn tail has wound back around the pole.
const paper=[
  {kind:'paper',color:0xdd4056,glow:.15},{kind:'paper',color:0xf0aa43,glow:.13},
  {kind:'paper',color:0xab2146,glow:.14},{kind:'paper',color:0x29adbf,glow:.1}
]
const bamboo={kind:'wood',color:0xf0cb90}
export function caughtKite(b,x,y,z,detail) {
  b.push(x,y-.649,z,Math.PI*.5)
  const tip=[[.112,.521,.133],[.648,-.139,.113],[-.217,-.869,.094],[-.581,.146,.18]]
  const hub=[0,0,.057]
  for(let i=0;i<4;i++){
    const a=tip[i],c=tip[(i+3)%4],dye=paper[i]
    const fold=a.map((v,j)=>(v+c[j])*.5+(j===2?.061:0))
    if(!detail) {
      for(const [p,q,lift] of [[a,fold,.91],[fold,c,.69]]){
        b.tri(hub,p,q,{...dye,ao:lift})
        b.tri(hub,q,p,{...dye,ao:.56})
      }
    }else{
      b.rod(a,fold,.009,bamboo,4,.008,false)
      b.rod(fold,c,.009,bamboo,4,.009,false)
      b.rod(hub,a,.014,bamboo,5,.012,true)
      // Little paper patches over the ends of the split cane.
      const seam=(p,q,t)=>p.map((v,j)=>v*(1-t)+t*q[j]+(j===2?.006:0))
      for(const [p,q] of [[a,fold],[c,fold]]){
        const patch=seam(p,hub,.167)
        const corner=seam(p,q,.23)
        if(p===a)b.tri(p,corner,patch,shell)
        else b.tri(p,patch,corner,shell)
        b.rod(p,patch,.013,ink,4,.01,false)
      }
    }
  }
  if(detail){
    b.rod([0,0,-.021],[0,0,.091],.032,ink,6)
    const thread=[tip[2],[-.291,-1.034,.137],[-.222,-1.227,.205],
      [-.057,-1.386,.133],[.052,-1.467,.045],[.019,-1.548,-.061],
      [-.051,-1.574,.003],[.037,-1.622,.063],[.163,-1.802,.21],[.09,-1.959,.26]]
    for(let i=1;i<thread.length;i++){
      const [u,v,w]=thread[i]
      b.rod(thread[i-1],thread[i],.009,shell,4,.009,false)
      if(i===2||i===4||i===8){
        const tint=i===8?shell:paper[i%3]
        const tilt=.044*Math.sin(i*1.11)
        for(const s of [-1,1]){
          const turn=tilt*s
          const a=[u+.114*s,v+turn+.041,w+.032*s]
          const c=[u+.141*s,v+turn-.046,w-.012*s]
          const knot=[u+.118*s,v+turn,w+.038]
          for(const [p,q,ao] of [[a,knot,.98],[knot,c,.67]]){
            b.tri(p,thread[i],q,{...tint,ao})
            b.tri(q,thread[i],p,{...tint,ao})
          }
        }
        b.box(u,v,w,.028,.031,.03,ink)
      }
    }
  }
  b.pop()
}

// A string of cut-paper diamonds taped inside the stairwell.
export function landingWindow(b,d,h) {
  const left=.07-.252*d, y=h-1.385
  panel(b,.07,y,.075,d*.51,.941,{kind:'glass',color:0xe79968,glow:-.87})
  dusk(b)
  b.box(.07,y-.055,.067,d*.59,.098,.214,steel)
  b.box(.07,y+.97,.055,d*.576,.052,.149,iron)
  for(let i=0;i<4;i++)panel(b,left+.168*d*i,y,.093,.051,.98,iron)
  panel(b,.07,y+.633,.106,d*.524,.037,iron)
  panel(b,.07,y+.649,.113,d*.53,.011,brass)
  let last
  for(let i=-4;i<=4;i++){
    const x=.07+.239*i,v=y+.372+i*i*.013
    const peg=[x,v,.089]
    if(last)b.rod(last,peg,.007,ink,3,.007,false)
    if(i%2!==0){
      b.quad([x,v-.19,.092],[x+.062,v-.079,.092],[x,v,.092],[x-.071,v-.073,.092],paper[(i+3)/2])
    }
    last=peg
  }
}

function bow(b,y,x,z,tint) {
  b.tri([x-.39,y,z+.34],[x,y,z],[x-.51,y,z-.21],tint)
  b.tri([x,y,z],[x+.34,y,z+.22],[x+.33,y,z-.31],tint)
}

// Chalk Sunday on the flats behind the billboard. Leave tar between the
// diamonds, especially where the felt seams have rubbed through the colour.
function kite(b,detail) {
  b.push(-300.1,0,-22.05,Math.PI)
  if(!detail) {
    const at=(x,z)=>[x,.012,z]
    const o=at(.72,-.63), left=at(-1.72,-1.94),right=at(3.36,.49)
    const peak=at(2.01,-3.94), foot=at(-.69,2.66)
    b.tri(left,o,peak,pink)
    b.tri(o,right,peak,peach)
    b.tri(left,foot,o,sky)
    b.tri(o,foot,right,{kind:'paint',color:0x995665})
    stroke(b,.018,.106,shell,[[2.13,-4.09],[.69,-.62],[-.77,2.83]])
    stroke(b,.019,.089,shell,[[-1.83,-2.03],[.68,-.58],[3.54,.51]])
    stroke(b,.021,.073,shell,[[-1.84,-2.04],[2.02,-4],[3.43,.54],[-.74,2.74],[-1.84,-2.04]])
    stroke(b,.012,.081,sky,[[-.69,2.64],[-1.48,3.34],[-2.39,3.47],[-3.19,3.14],
      [-3.86,2.38],[-4.25,1.29],[-4.34,.23],[-4.57,-.78],[-5.04,-1.47],[-6.72,-2.5]])
    bow(b,.017,-2.67,3.37,peach)
    bow(b,.017,-4.14,1.58,pink)
    bow(b,.017,-4.57,-.78,shell)
  }else{
    const faded={kind:'tar',color:0x735d6b}
    for(let j=0;j<7;j++){
      const u=j*.157,v=.18+j*.063
      stroke(b,.026,.06,j%2?peach:shell,[[2.98-u,.42+v*.19],[1.76-u*.37,1.02+v]])
      stroke(b,.024,.043,sky,[[-1.95+u,-1.52+u*2.01],[-1.76+u,-1.45+u*2.18]])
    }
    for(const [x,z,w] of [[-1.39,-1.58,.71],[1.17,-1.84,.46],[1.31,-2.08,.71],[-.14,.11,.83],[2.31,.41,.18]]){
      b.tri([x,.03,z],[x+w,.03,z-.49*w],[x,.03,z-.061],faded)
    }
    stroke(b,.017,.06,peach,[[3.77,-.73],[2.96,-3.28],[2.5,-3.89]])
    stroke(b,.016,.075,pink,[[3.86,-1.65],[3.71,-2.39],[3.42,-2.85]])
    stroke(b,.016,.036,sky,[[-3.63,2.07],[-3.97,1.36],[-4.21,.22]])
    for(const [x,z] of [[-3.13,-2.62],[4.14,1.36]]){
      stroke(b,.022,.054,peach,[[x,z-.43],[x+.27,z+.33],[x-.36,z-.14],[x+.41,z-.13],[x-.29,z+.33],[x,z-.43]])
    }
  }
  b.pop()
}

function hopscotch(b,detail) {
  b.push(-296.4,0,-7.19,Math.PI+.13)
  if(!detail){
    for(const [x,z,d] of [[-.435,1.03,.94],[-.826,-1.09,2.14],[0,-1.14,2.16],[.823,-1.11,2.13],
      [.41,1.04,.99],[-.39,-1.99,.9],[.44,-1.99,.9]]){
      stroke(b,.011,.052,shell,[[x-.02,z+d],[x+.011,z+.48*d],[x,z]])
    }
    for(const [z,w] of [[2,.51],[1,.93],[.01,.92],[-1.1,.87],[-1.95,.49],[-2.84,.5]]){
      stroke(b,.014,.042,shell,[[-w,z-.03],[.12,z],[w,z+.03]])
    }
    for(const s of [-1,1])stroke(b,.011,.055,sky,[[.44*s,-1.84],[.4*s,-2.86],[.32*s,-3.19],[0,-3.42]])
  }else{
    let digit=0
    for(const [x,z] of [[0,1.47],[-.4,.49],[.43,.52],[-.41,-.52],[.36,-.5],[.02,-1.47],[0,-2.34]]){
      numeral(b,x,.019,z,++digit,.29,digit%2?pink:sky)
    }
    // Two worn stubs, one snapped. A washer still serves as the marker.
    for(const [x,z,a,len,m] of [[1.19,1.32,.62,.123,pink],[1.34,1.46,1.5,.067,pink],[1.21,1.58,-.59,.161,sky]]){
      b.push(x,0,z,a)
      lid(b,0,.008,0,len+.012,.057,ink)
      lid(b,0,.018,0,len,.04,m)
      b.pop()
    }
    lid(b,-.19,.018,-1.72,.144,.124,ink)
    lid(b,-.199,.023,-1.728,.114,.087,steel)
    lid(b,-.199,.027,-1.728,.048,.04,ink)
  }
  b.pop()
}

export function washing(b,detail) {
  kite(b,detail)
  hopscotch(b,detail)
  if(!detail){
    // Extra roofing cement around the eight footings of the old sign.
    for(let i=-1.5;i<2;i++){
      lid(b,-290.78,.009,-16+i*4.872,2.76,.96,ink)
      wash(b,.74,1.42)
    }
  }
}

// Folded copper, a lead sleeve around the aerial and the coax cable
// pinned in place along the roof seam, disappearing into a grommet.
export function aerialRoof(b,x,z,h,detail) {
  const dull={kind:'zinc',color:0x4e706e}
  const bright={kind:'zinc',color:0x9db4aa}
  if(!detail){
    for(let j=-3;j<=3;j++){
      lid(b,j*.89,h+.006,0,.043,z*2+.31,dull)
      lid(b,j*.89+.026,h+.009,0,.019,z*2+.31,bright)
    }
    lid(b,0,h+.004,z*.55,2*x+.36,.041,dull)
    lid(b,x*.56,h+.008,-z*.41,.738,.735,iron)
    lid(b,x*.56,h+.012,-z*.41,.61,.61,steel)
    return
  }
  const a=x*.56, c=-z*.41
  const lead=[[a,c+.08],[a-.25,c+.15],[a-.64,c+.03],[.87,c-.21],[.87,-1.66],
    [.6,-1.88],[-1.51,-1.88],[-1.91,-1.64],[-1.91,-1.44]]
  stroke(b,h+.021,.048,ink,lead)
  lid(b,-1.91,h+.015,-1.44,.21,.21,iron)
  for(const u of [-1.2,-.5,.2])lid(b,u,h+.026,-1.88,.061,.098,bright)
  for(const s of [-1,1]){
    lid(b,a+s*.26,h+.018,c+.26,.04,.04,bright)
    lid(b,a+s*.26,h+.018,c-.26,.04,.04,bright)
    panel(b,0,h-.19,s*(z+.195),s*(x*2+.29),.043,dull)
  }
}
