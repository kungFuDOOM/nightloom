import { rng } from '../../batch.js'
import { coat,lamp,ink,iron,edge,steel,brass,planks,canvas,paper,ruby,pine,copper,granite,shade,
  navy,tar,cabin,sunlight,wine,flat,pane,stripe,stroke,arc } from './kit.js'
import { stamp,mark } from './press.js'
import { seat,basket,routeMap } from './furniture.js'
import { ringBuoy,bollard,guard } from './quay.js'
import { crates,drums } from './cargo.js'

const board=coat(0x996343,'wood')
const teak=coat(0x875348,'wood')
const rope=coat(0xc09673,'cloth')
const cord=coat(0x624a46,'cloth')
const salt=coat(0xe3d6b7,'paint')
const fishScale=coat(0x8cb5b4,'zinc')
const ice=coat(0xacc0c3,'ceramic')
const shingle=coat(0x683f3e,'wood')
const cobalt=coat(0x314d71,'paint')
const signal=lamp(0xff7964,1.41)

// Slack lines with small brass lamp cages. There is a knot before each
// pendant, and the lamps are upright even on the return side of the sag.
export function festoon(p,w,dip,n,color){
  p.draw(129,b=>{
    let a=[-w*.5,0,0]
    for(let i=1;i<=n;i++){
      const u=i/n,x=(u-.5)*w,y=-4*u*(1-u)*dip
      const t=[x,y,0]
      stroke(b,a,t,.051,ink)
      if(i!==n){
        stroke(b,t,[x,y-.16,0],.047,brass)
        const light=i%3||!color?sunlight:color
        pane(b,x,y-.201,0,.157,.19,light)
        b.push(x,y-.201,0,Math.PI*.5)
        pane(b,0,0,0,.157,.19,light)
        b.pop()
      }
      a=t
    }
  })
}

function catchOfDay(b,x,z,seed){
  const r=rng(seed)
  b.push(x,1.022,z)
  b.box(0,.064,0,1.36,.122,.739,board)
  flat(b,0,.133,0,1.277,.66,ice)
  if(seed%3===2){
    for(let k=0;k<12;k++){
      const u=k%4*.284-.424,v=Math.floor(k/4)*.183-.18
      const y=.18+r()*.052
      b.tri([u-.101,.145,v],[u+.117,.139,v+.07],[u,y,v+.037],steel)
      b.tri([u-.101,.145,v],[u+.117,.139,v-.086],[u,y,v+.037],salt)
      b.tri([u+.117,.139,v+.07],[u+.093,.139,v-.084],[u,y,v+.037],teak)
    }
  }else for(let k=0;k<7;k++){
    const dx=(k-3)*.178,dz=.089*(r()-.5)
    const m=seed%3===1?coat(0xd07965,'zinc'):fishScale
    b.push(dx,.158,dz,r()*.47-.288+(k%2?Math.PI:0))
    b.quad([0,.01,-.206],[-.083,.025,.014],[0,.044,.208],[.084,.019,.01],m)
    b.tri([0,.012,-.106],[-.092,.035,-.257],[.065,.031,-.235],navy)
    b.tri([-.076,.029,.036],[0,.053,.203],[.003,.048,-.159],steel)
    flat(b,.038,.047,.099,.034,.024,ink)
    b.pop()
  }
  b.pop()
}

// Two generations of striped awnings. The pitched flap folds down beyond
// the fascia. The roof behind it is flat and the apron is a low ledge.
function stall(p,w,shadeColor,n,side){
  const d=4.12
  p.solid(0,3.53,0,w,.27,d)
  for(const x of [-w/2+.15,w/2-.15])for(const z of [-1.77,1.59])
    p.prop(x,1.7,z,.117,3.4,.117)
  p.solid(0,.518,1.317,w-.65,1.035,1.029,{grip:false})
  p.solid(0,1.316,-1.836,w-.06,2.627,.19,{grip:false})
  p.draw(Infinity,b=>{
    b.box(0,3.53,0,w,.27,d,shadeColor)
    for(const x of [-w/2+.15,w/2-.15])for(const z of [-1.77,1.59])
      stroke(b,[x,0,z],[x,3.51,z],.166,iron)
    b.box(0,.518,1.317,w-.65,1.035,1.029,teak)
    b.box(0,1.316,-1.836,w-.06,2.627,.19,iron)
    pane(b,0,2.873,2.58,w,.45,shadeColor)
    b.quad([-w/2,3.64,1.82],[w/2,3.64,1.82],[w/2,3.078,2.59],[-w/2,3.078,2.59],shadeColor)
  })
  p.draw(136,b=>{
    flat(b,0,.018,.06,w-.17,3.81,shade)
    flat(b,0,3.679,0,w-.38,d-.364,tar)
    const stripes=13,st=w/stripes
    for(let i=0;i<stripes;i++){
      const x=i*st-w*.5,t=i%2?canvas:shadeColor
      if(i%2){
        b.quad([x,3.66,1.841],[x+st,3.66,1.841],[x+st,3.086,2.61],[x,3.086,2.61],t)
        pane(b,x+st*.5,2.873,2.611,st,.45,t)
      }
      b.tri([x,2.667,2.61],[x+st*.51,2.528,2.617],[x+st,2.667,2.61],t)
    }
    b.box(0,1.001,1.29,w-.57,.105,1.116,salt)
    pane(b,0,.485,1.854,w-.749,.683,copper)
    pane(b,0,.746,1.865,w-.69,.049,brass)
    b.box(0,3.234,1.16,w*.64,.114,.143,cabin)
    for(const x of [-w/2+.15,w/2-.15]){
      for(const z of [-1.77,1.59])b.box(x,1.695,z,.112,3.39,.132,iron)
      b.beam([x,2.29,1.59],[x,3.274,.514],.081,.081,copper)
    }
    pane(b,0,1.93,-1.706,w*.88,.772,ink)
    for(let k=0;k<3;k++)pane(b,-1.79+k*1.075,1.916,-1.663,.869,.511,k%2?salt:copper)
    b.box(0,.904,-1.504,w-.442,.123,.642,board)
  })
  p.draw(53,b=>{
    const r=rng(n*923)
    for(let j=-1;j<2;j++)catchOfDay(b,j*1.52,1.312,j+1+n)
    // Handwritten cards pushed into the ice, a scale and tins at the back.
    for(let j=-1;j<=1;j++){
      const x=j*1.46+.47
      pane(b,x,1.177,1.043,.037,.17,rope)
      pane(b,x,1.285,1.047,.263,.182,paper)
      pane(b,x,1.37,1.051,.22,.033,ruby)
      pane(b,x,1.261,1.054,.124,.041,ink)
    }
    for(let j=0;j<13;j++){
      const h=.202+r()*.47
      b.box((j-6)*.358,.94+h*.5,-1.38,.227,h,.187,j%3===0?copper:j%3===1?cobalt:canvas)
    }
    const x=side*2.14
    b.box(x*.74,2.639,-1.19,.039,1.235,.065,steel)
    b.box(x*.74,2.12,-1.181,.361,.579,.152,shadeColor)
    b.rod([x*.74,2.242,-1.19],[x*.74,2.242,-1.038],.178,salt,8)
    stroke(b,[x*.74,2.242,-1.009],[x*.74-.08,2.331,-1.012],.032,ink)
    for(let i=0;i<6;i++)flat(b,0,3.697,(i-2.5)*.606,w-.547,.046,steel)
  })
  p.draw(106,b=>{
    stamp(b,n%2?7:8,0,.492,1.873,1.365,.489)
    stamp(b,18,1.235,1.982,-1.641,1.511,.589)
    b.push(0,0,0,Math.PI)
    stamp(b,n%2?7:8,0,1.593,1.971,3.94,1.46)
    b.pop()
  },'wharf')
}

function gantry(p,w){
  for(const x of [-w/2,w/2])p.solid(x,5.04,0,.44,10.08,.486)
  p.solid(0,8.36,0,w+.38,.83,.573)
  p.solid(0,9.516,0,8.15,2.927,.696)
  p.draw(Infinity,b=>{
    for(const x of [-w/2,w/2]){
      b.box(x,5.04,0,.44,10.08,.486,ink)
      stroke(b,[x,5.719,0],[x*.63,8.116,0],.282,pine)
      stroke(b,[x,9.834,0],[0,8.647,0],.087,iron)
    }
    b.box(0,8.36,0,w+.38,.83,.573,pine)
    b.box(0,9.516,0,8.15,2.927,.696,ink)
    pane(b,0,7.972,.431,w,.122,sunlight)
  })
  p.draw(163,b=>{
    for(const x of [-w/2,w/2]){
      b.box(x,.562,0,.799,1.123,.818,granite)
      b.box(x,7.737,0,.717,.346,.656,copper)
      b.rod([x,10.023,0],[x,10.491,0],.242,cabin,6)
    }
    for(const y of [8.126,10.897])b.box(0,y,0,8.343,.133,.842,brass)
  })
  p.draw(237,b=>{
    stamp(b,8,0,9.515,.418,7.956,2.519,lamp(0xffeed1,-1.27))
    b.push(0,0,0,Math.PI)
    stamp(b,8,0,9.515,.418,7.956,2.519,lamp(0xffeed1,-1.27))
    b.pop()
  },'wharf')
}

// Shed roof with a raised, flashed ridge. Its exposed end wall carries
// the old trade sign above the sliding gate. Each roof section is usable.
function loft(p,w,h,d,paint,id){
  p.solid(0,h*.5,0,w,h,d)
  p.solid(0,h+.55,0,w*.623,1.1,d)
  p.solid(0,h+1.57,0,w*.292,1.09,d-.379)
  p.draw(Infinity,b=>{
    b.box(0,h*.5,0,w,h,d,paint)
    b.box(0,h-.167,0,w+.58,.355,d+.45,ink)
    b.box(0,h+.55,0,w*.623,1.1,d,iron)
    b.box(0,h+1.57,0,w*.292,1.09,d-.379,navy)
    for(const s of [-1,1]){
      b.push(w*.146*s,h,0,s*Math.PI/2)
      pane(b,0,1.579,.026,d-1.11,.58,cabin)
      b.pop()
      b.push(0,0,s*d/2,s>0?0:Math.PI)
      pane(b,0,h*.326,.047,w*.66,h*.652,iron)
      pane(b,0,h*.813,.097,w*.49,h*.208,ink)
      b.pop()
    }
  })
  for(let k=0;k<4;k++){
    const a=k*Math.PI/2,z=k%2?w*.5:d*.5,l=k%2?d:w
    const wall=p.at(Math.sin(a)*z,0,Math.cos(a)*z,a)
    wall.draw(167,b=>{
      pane(b,0,h-.67,.061,l,.148,salt)
      pane(b,0,.446,.069,l,.892,granite)
      if(k%2){
        const n=Math.round(l/3.6)
        for(let i=0;i<=n;i++){
          const u=l*(i/n-.5)
          b.box(u,h*.5,.097,.248,h,.25,teak)
          b.box(u,h+1.91,-w*.354,.141,.54,.084,ink)
          if(i===n)continue
          const x=u+.5*l/n
          pane(b,x,h*.641,.081,l/n-.62,1.47,ink)
          pane(b,x,h*.641,.109,l/n-.81,1.263,i%3===0?cabin:navy)
          pane(b,x,h*.641,.138,.112,1.33,ink)
          pane(b,x,h*.641,.142,l/n-.75,.101,ink)
        }
      }else{
        pane(b,0,h*.325,.097,l*.66,h*.65,teak)
        for(const s of [-1,1]){
          b.box(s*w*.333,h*.334,.18,.22,h*.712,.21,ink)
          pane(b,s*w*.167,h*.381,.127,w*.315,h*.443,paint)
          b.beam([0,h*.177,.19],[s*w*.315,h*.611,.19],.105,.15,board)
          pane(b,s*w*.044,h*.296,.216,.102,.62,steel)
        }
        b.box(0,h*.653,.141,w*.816,.201,.29,iron)
      }
    })
    if(k%2===0)wall.draw(143,b=>stamp(b,id,0,h*.816,.25,w*.464,h*.191,lamp(0xffe5c7,-1.09)),'wharf')
    wall.draw(59,b=>{
      const n=Math.ceil(l/.62)
      for(let i=0;i<n;i++){
        const x=(i/n-.5)*l
        pane(b,x,h*.415,.037,.042,h*.818,ink)
      }
    })
  }
  p.draw(127,b=>{
    for(let i=1;i<11;i++){
      const z=(i/11-.5)*d
      flat(b,0,h+2.136,z,w*.291,.149,iron)
      flat(b,0,h+1.117,z,w*.622,.131,edge)
    }
  })
}

export function market(p,w,d){
  const colors=[wine,pine,coat(0xbd6150,'cloth'),cobalt]
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const z=11.6+i*7.47
      stall(p.at(s*8,0,z,-s*Math.PI/2),6.332,colors[(i+(s+1))%4],i+(s+1)*2,s)
      if(i===1||i===3)p.light(s*6.04,2.82,z,4.64,i===1?0xffb976:0xff8a6a,.89)
    }
  }
  gantry(p.at(0,0,5.774),12.4)
  for(const z of [15.22,30.15]){
    for(const x of [-5.618,5.618]){
      p.solid(x,3.917,z,.215,7.831,.209)
      p.draw(Infinity,b=>stroke(b,[x,0,z],[x,7.831,z],.215,ink))
    }
    festoon(p.at(0,7.672,z),11.236,1.588,16,signal)
  }
  loft(p.at(-13.063,0,47),14.83,8.31,16.92,shingle,8)
  for(const x of [-1.5,4.88,11.26])stall(p.at(x,0,47,Math.PI),6.132,ruby,8,1)
  for(let k=0;k<3;k++){
    crates(p.at(-16.1,0,16.916+k*1.362),1+k%2)
    crates(p.at(12.3,0,50.86+k*1.3),2+k%2)
    crates(p.at(12.3,0,13.8+k*1.36),2-k%2)
  }
  for(const s of [-1,1]){
    basket(p.at(s*12.429,0,5.127))
    ringBuoy(p.at(s*(w/2-1.33),0,15,-s*Math.PI/2))
    for(const z of [6,25,44,56])bollard(p.at(s*(w/2-1.59),0,z),true)
  }
  drums(p.at(-11.94,0,31.48))
  routeMap(p.at(7.46,0,37.261,Math.PI*.61),11)
  seat(p.at(3.19,0,53))
  seat(p.at(6.25,0,53))
  p.draw(143,b=>{
    for(const u of [-4.715,4.715]){
      flat(b,u,.018,22,.43,31.66,lead)
      flat(b,u,.026,22,.31,31.53,steel)
      for(const t of [-1,1])flat(b,u+t*.223,.033,22,.056,31.55,brass)
    }
    for(let j=0;j<10;j++)flat(b,0,.012,4.5+j*3.608,9,.063,tar)
  })
  p.draw(67,b=>{
    const r=rng(92085)
    for(let i=0;i<36;i++){
      const z=6+r()*35,x=(r()-.5)*8.76
      stripe(b,x,z,x+r()*.741,z+.127,.019,r()*.233+.032,i%2?lead:granite)
    }
  })
  p.draw(72,b=>{
    for(const x of [-4.715,4.715])for(let i=0;i<19;i++){
      b.push(x,0,7.064+i*1.66,Math.PI/2)
      mark(b,31,0,.036,0,1.61,.291,steel)
      b.pop()
    }
  },'wharf')
}
const lead=coat(0x58545d,'zinc')

// A net on a timber drying rack bows lower under the weight of floats.
function rack(p,w){
  const height=4.73
  for(const s of [-1,1])p.solid(s*w/2,height*.5,0,.228,height,.23)
  p.solid(0,2.131,0,w,2.742,.088,{grip:false})
  p.draw(Infinity,b=>{
    for(const s of [-1,1])b.box(s*w/2,height*.5,0,.228,height,.23,board)
    stroke(b,[-w/2,height-.37,0],[w/2,height-.37,0],.152,teak)
  })
  p.draw(156,b=>{
    const n=Math.ceil(w/.527)
    for(let i=0;i<n;i++){
      const x=(i/n-.5)*w,y=4.06-4*(i/n)*(1-i/n)*.62
      const t=(i+1)/n,y1=4.06-4*t*(1-t)*.62
      stroke(b,[x,y,0],[x+w/n,y1,0],.078,rope)
      stroke(b,[x,y-2.903,0],[x+w/n,y1-2.903,0],.068,cord)
      if(i%3===1){
        b.box(x,y-.047,0,.251,.331,.203,i%2?salt:ruby)
        stroke(b,[x,y,0],[x,4.421,0],.029,rope)
      }
    }
  })
  p.draw(113,b=>{
    const n=Math.round(w/1.43)
    for(let i=0;i<n;i++){
      const t=i/n,u=(i+1)/n
      const x=(t-.5)*w,y=4.06-4*t*(1-t)*.62, y1=4.06-4*u*(1-u)*.62
      b.quad([x,y-2.91,0],[x+w/n,y1-2.91,0],[x+w/n,y1,0],[x,y,0],rope,
        [[.502,.004],[.748,.004],[.748,.121],[.502,.121]])
    }
  },'wharf')
}

export function nets(p,w,d){
  loft(p.at(-5.978,0,19.34),12.84,7.2,21.82,copper,6)
  for(const z of [10.56,16.706,24.667])rack(p.at(7.456,0,z,.08),9.81)
  rack(p.at(-7.823,0,38.772,-.087),10.647)
  for(const side of [-1,1]){
    drums(p.at(7.46,0,34.04+side*.417),3)
    bollard(p.at(side*14.407,0,4.246))
    bollard(p.at(side*14.407,0,31.68),true)
  }
  for(const x of [-4.6,-6.057,-7.51])crates(p.at(x,0,33),x===-4.6?3:2,6)
  ringBuoy(p.at(12.947,0,39.54,-Math.PI*.5))
  p.draw(130,b=>{
    for(let k=0;k<5;k++)flat(b,0,.018,5+k*9,w-2,.107,iron)
    for(const x of [-3.4,4.5,7.89])for(let i=0;i<4;i++)arc(b,x,.039+i*.029,43,.31+i*.09,.077,.06,Math.PI*1.89,rope,14)
  })
}

// A shallow wooden skiff pulled up onto two tressles. The sides taper
// into a high flared bow and the contrasting wash line wraps the hull.
export function skiff(p,color){
  p.solid(0,.733,-.583,1.88,1.467,4.52,{grip:false})
  p.solid(0,1.137,2.189,1.019,.956,1.126,{grip:false})
  const stations=[[-2.9,.59,.16],[-2.1,.877,.041],[.02,.991,0],[1.61,.746,.092],[2.74,.31,.21],[3.067,.061,.364]]
  p.draw(Infinity,b=>{
    for(const z of [-1.877,1.458])b.box(0,.317,z,2.188,.639,.242,teak)
    for(let i=1;i<stations.length;i++){
      const [z,w,t]=stations[i-1],[v,l,h]=stations[i]
      for(const s of [-1,1]){
        b.quad([s*w*.67,.61+t,z],[s*l*.67,.61+h,v],[s*l,1.397+h,v],[s*w,1.397+t,z],color)
        b.quad([s*w,1.397+t,z],[s*l,1.397+h,v],[s*l*.917,1.467+h,v],[s*w*.917,1.467+t,z],salt)
      }
      b.quad([-w*.67,.61+t,z],[w*.67,.61+t,z],[l*.67,.61+h,v],[-l*.67,.61+h,v],teak)
    }
    pane(b,0,1.156,-2.916,1.18,.783,color)
  })
  p.draw(130,b=>{
    for(const z of [-1.435,.21,1.452]){
      b.box(0,1.299,z,z>1.3?1.464:1.751,.084,.336,planks)
      b.box(0,.873,z,.77,.046,.208,board)
    }
    for(const s of [-1,1]){
      stroke(b,[s*.637,1.359,-2.269],[s*.274,1.603,2.344],.078,rope)
      b.box(s*.665,1.362,-2.429,.171,.062,.622,board,-s*.103)
    }
  })
}

export function boatyard(p,w,d){
  loft(p.at(3.549,0,14.277),11.353,7.02,18.723,cobalt,28)
  for(const [x,z,c,yaw] of [
    [-6.459,10.283,planks,.057],[-6.633,20.695,copper,.283],[-7.317,31.223,ruby,-.16],
    [5.301,33.891,copper,.026],[1.32,33.827,teak,.165],[5.975,42.036,cobalt,1.51]
  ])skiff(p.at(x,0,z,yaw),c)
  crates(p.at(7.296,0,26.232),2,28)
  drums(p.at(3.923,0,26.583),3)
  for(const z of [11.56,32.679,42.77])bollard(p.at(-11.343,0,z),true)
  guard(p.at(12.327,0,18.916,Math.PI/2),36.538,2)
  ringBuoy(p.at(-10.915,0,22.28,Math.PI/2))
  p.draw(155,b=>{
    for(const x of [-10,-3,.57,9.36])flat(b,x,.021,25.531,.114,39.513,salt)
    for(let j=0;j<7;j++)flat(b,-6.491,.026,5.4+j*5.109,7,.074,iron)
  })
}
