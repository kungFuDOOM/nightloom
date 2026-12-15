// A seek can land mid-downstroke without rewinding the flock. Only birds
// startled by the player remember when their short flights began.
const { PI, sin, cos, exp, atan2, hypot, min, max } = Math
const tau = PI*2
const clamp = x=>min(1,max(0,x))
function ease(a,b,x) {
  const u=clamp((x-a)/(b-a))
  return u*u*(3-2*u)
}
const mix=(a,b,t)=>a+(b-a)*t
const angle=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*t
const windowed=(t,a,b,c,d)=>ease(a,b,t)*ease(d,c,t)

// Neck motion comes in short saccades, holds and sudden checks. Distinct
// pauses at the ends of a peck keep it from reading as a metronome.
function settle(b,t,seed,quiet,feed) {
  const clock=t*(.87+.16*sin(seed*17))+seed*8
  const k=clock%14.7
  const breath=sin(t*3.37+seed*3.11)
  b.turn=.047*breath
    +.81*windowed(k,.02,.19,1.03,1.14)
    -.61*windowed(k,1.06,1.23,3.76,4)
    +.38*windowed(k,4.71,4.9,5.35,5.47)
    +.93*windowed(k,6.32,6.5,7.94,8.07)
    -.42*windowed(k,8.48,8.66,9.48,9.6)
  b.turn*=quiet
  const check=windowed(k,1.19,1.42,1.87,2.16)+windowed(k,7.83,7.94,8.6,8.78)
  const bob=windowed(k,3.51,3.61,3.86,4.31)+windowed(k,4.48,4.6,4.95,5.2)
  const preen=sin(Math.floor(clock/14.7)*3.8+seed*2.9)<-.36 ? 0
    : windowed(k,10.44,11.16,13.86,14.52)*quiet
  const nib=.5+.5*sin(k*13.93+seed)
  const peck=feed*quiet*(windowed(k,1.66,2.01,2.15,2.45)
     +windowed(k,2.55,2.74,2.83,3.24)+windowed(k,5.37,5.81,6.08,6.51))
  const side=sin(seed*6.3)>0?1:-1
  b.turn=mix(b.turn,side*(2.64+.16*nib),preen)*(1.-.9*peck)
  b.nod=(.12*check-.18*bob+.03*breath)*quiet+.84*peck+(.47+.22*nib)*preen
  b.reach=quiet*(1.58*bob-.71*check)+4.15*peck-(5.22+.37*nib)*preen
  b.rise=.18*breath-.82*bob*quiet-2.2*peck-(1.25+.8*nib)*preen
  b.side=side*preen*3.1
  b.lean=.70*peck+.05*bob*quiet-.05*preen
  b.crouch=1.88*peck+.13*breath+.38*preen
  b.breathe=breath
  b.blink=windowed((t+seed*1.47)%4.28,.03,.068,.092,.144)
  b.fan=.045+.025*breath
  b.wrist=b.deploy=b.flap=b.tuck=b.roll=0
  b.step=side*bob*.66*quiet
  b.grounded=1
}

// Climb through a burst of rapid beats, recover on the upstroke, then
// coast. Wrist flex follows the arm instead of mirroring it.
function airborne(b,phase,effort,launch,bank,pitch,landing) {
  const beat=phase+.13*sin(phase)
  const drive=cos(beat)
  b.flap=.086+effort*(1.19*drive+.068)
  b.wrist=effort*(.59*sin(beat)-.21+.17*drive)
  b.y-=effort*drive*.019*launch
  b.turn=-bank*.37*launch
  b.nod=-.23+.07*landing
  b.rise=-2.4+1.8*landing
  b.reach=2.5+.63*effort-.66*landing
  b.side=b.blink=b.step=b.crouch=0
  b.breathe=0
  b.fan=.29+.35*Math.abs(bank)+.49*landing
  b.roll=bank*launch
  b.lean=(.436-pitch-.56*landing)*launch
  b.tuck=launch*(1.-landing)
  b.deploy=1
  b.grounded=0
}

// Hermite curves parameterized in seconds, with shared velocity at each
// knot. A gentle leg spring leads into the much faster crossing.
function route(knots) {
  const segments=[]
  for(let j=1;j<knots.length;j++){
    const a=knots[j-1], b=knots[j]
    const before=knots[j-2]||a, after=knots[j+1]||b
    const span=b[0]-a[0], coefficients=[]
    for(let i=1;i<4;i++){
      const v0=(b[i]-before[i])*span/(b[0]-before[0])
      const v1=(after[i]-a[i])*span/(after[0]-a[0])
      const dist=b[i]-a[i]
      coefficients.push([a[i],v0,3*dist-2*v0-v1,v0+v1-2*dist])
    }
    segments.push({a:a[0],b:b[0],span,coefficients})
  }
  return segments
}
function path(segments,t,b) {
  let j=0
  while(t>segments[j].b && j<segments.length-1)j++
  const seg=segments[j], [x,y,z]=seg.coefficients
  const u=clamp((t-seg.a)/seg.span), dt=seg.span
  b.x=x[0]+u*(x[1]+u*(x[2]+u*x[3]))
  b.y=y[0]+u*(y[1]+u*(y[2]+u*y[3]))
  b.z=z[0]+u*(z[1]+u*(z[2]+u*z[3]))
  const dx=(x[1]+u*(2*x[2]+u*3*x[3]))/dt
  const dy=(y[1]+u*(2*y[2]+u*3*y[3]))/dt
  const dz=(z[1]+u*(2*z[2]+u*3*z[3]))/dt
  b.speed=hypot(dx,dz)
  b.yaw=atan2(dx,dz)
  b.pitch=atan2(dy,b.speed)*.68
}

// A short interval of angular velocity gives continuous banking across
// the joins where a spline's instantaneous acceleration changes.
function follow(leg,d,b){
  path(leg,d-.105,b)
  const prior=b.yaw
  path(leg,d+.105,b)
  const theta=b.yaw-prior
  path(leg,d,b)
  b.bank=-atan2(b.speed*atan2(sin(theta),cos(theta)),9.81*.21)*.82
}

const runs=[0,1].map(i=>{
  const home=[-6.36-i*1.26,2.68,20.07+i*.15]
  const stop=[-10.2-i*.78,.36,-28.83]
  const out=route([
    [0,...home], [.25,-5.84-i*1.14,3.27,19.36], [.78,-3.86-i*.98,4.17,16.36],
    [1.42,-1.5-i*.77,4.92+i*.47,10.8], [2.5,-.3-i,6.23+i*.54,-1],
    [3.93,-3.81-i*.65,5.93,-17], [5.15,-6.17-i,3.88,-30.15],
    [5.78,-8.14-i,2.48,-34.29], [6.18,-10.33-i,1.81,-34.07],
    [6.53,-10.7-i*.9,1.19,-31.38], [6.79,-10.37-i*.8,.7,-29.28], [6.9,...stop]
  ])
  const back=route([
    [0,...stop], [.27,-10.55-i*.73,1.12,-29.94], [.84,-9.72-i,2.77,-33.61],
    [1.29,-6.84-i,3.42,-34.11], [1.92,-2.87-i,4.04,-27.67],
    [3.85,-1-i,5.25+i*.36,-3], [5.23,-2.34-i*.94,5.37,11.16],
    [6.42,-5.36-i*1.14,3.56,18.57], [6.77,-6.08-i*1.26,3.01,19.74+i*.17],
    [6.9,...home]
  ])
  return {home,stop,out,back,a:4.8+i*.48,b:27.2+i*.9}
})

function fly(b,leg,d) {
  const left=6.9-d
  follow(leg,d,b)
  const phase=tau*(5.24*d+.54*(1-exp(-3*d))+.24*ease(6,6.85,d))
  const effort=1-.96*windowed(d,1.47,1.69,2.19,2.37)
    -.94*windowed(d,3.22,3.45,4.65,4.88)-.74*windowed(d,5.06,5.22,5.76,6.04)
  const launch=ease(0,.28,d)*ease(0,.32,left)
  const land=ease(.55,.18,left)
  airborne(b,phase,effort,launch,b.bank,b.pitch,land)
  b.flap=mix(.93,b.flap,ease(.044,.21,d)*ease(.14,.28,left))
  b.wrist*=ease(.02,.19,d)*ease(.12,.23,left)
  b.deploy=ease(-.125,.034,d)*ease(-.26,.016,left)
  b.nod*=launch
  b.reach*=launch
  b.rise*=launch
  b.fan*=b.deploy
  b.crouch=1.9*windowed(d,-.25,-.106,-.077,.08)+1.45*windowed(-left,-.045,.054,.123,.34)
  b.grounded=max(ease(.17,0,d),ease(.17,0,left))
}

function commuter(b,t,i) {
  const r=runs[i]
  const p=t%52
  const going=p<r.b-.25 && p>=r.a-.25
  const start=going?r.a:r.b
  const dt=p<r.a-.25?p+52-start:p-start
  const leg=going?r.out:r.back
  b.floor=(going===(dt<2)?r.home:r.stop)[1]
  if(dt<7.24){
    fly(b,leg,dt)
    return
  }
  const wait=dt-6.9
  const remaining=going?r.b-p:p<r.a-.25?r.a-p:r.a+52-p
  path(going?r.back:r.out,0,b)
  const end=b.yaw
  path(leg,6.9,b)
  const quiet=ease(.33,1.16,wait)*ease(.29,1.3,remaining)
  settle(b,t,i+.53,quiet,0)
  const turn=windowed(wait,1.01,1.43,1.43,1.82)
  const look=going?.48+i*.27:2.27-i*.6
  b.yaw=angle(angle(b.yaw,look,ease(.78,1.79,wait)),end,ease(2.2,.32,remaining))
  b.step=1.42*(sin(18*wait)*turn+sin(17*remaining)*windowed(remaining,.35,.68,1.84,2.2))
}

// Coordinates are the finished top surface of each perch. Feeding and
// turning happen only on broad shelves, clear of the edge.
export const rests=[
  [-8.84,2.14,20.19,2.25,.98,0,0],
  [-10.3,2.14,20.31,-2.2,1.07,3,0],
  [-6.05,.78,19.49,-1.94,1.02,0,1],
  [-7.02,.78,19.47,2.15,.93,1,1],
  [1.25,.36,2.17,-.91,1.01,3,0],
  [-6.5,.36,-28.83,1.16,1.08,0,0],
  [-5.93,.36,-28.83,-1.22,.97,2,0],
  [15.83,.36,-24,-.55,1.02,0,0],
  [-9.93,1.27,13.76,-.12,1.04,2,0],
  // On open tar they lift earlier and fan out to separate parapets.
  // The last value is the amount of space they allow the approaching artist.
  [-3.02,0,10.14,.94,1.08,2,1,2.07],
  [.041,0,10.754,1.29,1.015,0,1,2.04],
  [.645,0,10.431,-.966,1.068,1,1,2.24]
]
export const nearby=rests.length+2
export function perches(b,t,i) {
  if(i<2) {
    b.palette=i?1:0
    b.scale=i?.97:1.1
    commuter(b,t,i)
    return
  }
  const [x,y,z,yaw,size,coat,feed]=rests[i-2]
  b.x=x; b.y=b.floor=y; b.z=z
  b.yaw=yaw; b.palette=coat; b.scale=size
  settle(b,t,i*.837,1,feed)
}

// A loose skein rounding the two blocks beyond the train. Each bird keeps
// its own radius, altitude, delay and tempo. They bank as the front turns.
const formation=[
  [0,0,.4],[2.4,-1.2,.7],[3.6,.86,-.5],[1.8,2.44,.49],[4.65,3.8,-.7],
  [7,-.44,.31],[6.27,-2.66,.39],[5.62,-4.8,.87],[5.6,1.97,1.32],
  [8.81,3.67,-.31],[9.19,1.16,-1.14],[9.42,-3.18,.54],[11.39,-4.24,-.85],
  [10.23,-.6,.89],[12.16,1.9,-1.32],[12.8,-1.61,.47],[15.62,-3.72,-.62],
  [16.93,-1.61,-.21],[18.41,.58,.64],[21.85,.8,-.81],[23.48,2,-.19]
]
export const across=formation.length
export function flotilla(b,t,i,wind) {
  const [trail,depth,h]=formation[i],seed=i*3.8
  const a=.137+t*.242+.17*sin(.21*t)-trail*.0234
  const da=.242+.17*.21*cos(.21*t)
  const c=cos(a),s=sin(a)
  const drift=t*.19+seed, sway=depth+.54*sin(drift)
  const width=44+sway, span=29.8+sway
  b.x=width*s+3.66*sin(.13*t)
  b.z=-64.6+span*c+3.2*sin(.218*t)
  b.y=13.3+h-4.26*c+1.2*sin(.27*t)+.57*sin(.41*t+seed)+wind*sin(.83*t+seed)*.24
  b.yaw=atan2(width*c*da+.4758*cos(.13*t),-span*s*da+.7*cos(.218*t))
  b.scale=1.03+.16*sin(seed*5.2)
  b.palette=i===5||i===14?1:i%4===0?3:0
  const cycle=(t+.103*i+.33*sin(seed))%5.94
  const coast=windowed(cycle,.42,.69,2.01,2.41)+windowed(cycle,3.01,3.34,4.01,4.36)
  const phase=seed+tau*t*(5.33+.26*sin(2*seed))+.4*sin(t*2.8+seed)
  airborne(b,phase,1-coast*(.95-.036*wind),1,
    -.17-.099*s*s+.093*sin(drift*4),.075*s+.027*sin(drift),0)
}

// If a perch is approached, hop up to a second safe spot. The first four
// lead to the four little repair boards on the ridge. Each path climbs in
// front of the eave before crossing the roof. The others leave over air.
const retreats=[
  [[.26,-9.18,2.93,19.44],[.54,-10.03,3.96,19.27],[.83,-10.91,4.21,19.93],[1.13,-11.17,3.534,20.9]],
  [[.3,-11.29,3.04,19.59],[.65,-12.28,4.23,19.67],[1.05,-11.86,4.46,21.54],[1.39,-11.17,3.534,22.12]],
  [[.25,-5.05,1.78,19.71],[.65,-4.57,3.96,20.13],[1.14,-6.64,5.32,20.88],
   [1.56,-9.12,5.23,20.6],[1.94,-10.25,3.534,20.9]],
  [[.25,-7.6,1.81,18.94],[.62,-8.24,3.82,19.27],[1.26,-8.94,4.3,21.71],[1.82,-10.25,3.534,22.12]],
  [[.26,1.45,1.04,1.46],[.59,2.83,1.24,1.21],[.92,3.4,.36,2.17]],
  [[.38,-7.16,1.18,-29.88],[.68,-8.06,1.19,-29.82],[.99,-8.24,.36,-28.83]],
  [[.25,-5.62,1.03,-29.51],[.62,-4.09,1.46,-30.07],[1.03,-3.8,.36,-28.83]],
  [[.44,17.16,1.67,-23.36],[.78,16.83,1.31,-22.3],[1.16,15.83,.36,-21.8]],
  [[.25,-9.66,2.01,13.07],[.52,-9.79,2.29,12.58],[.89,-9.93,1.27,11.96]],
  [[.23,-3.42,.913,9.59],[.59,-4.61,1.88,7.365],[1.13,-4.73,2.607,3.664],
    [1.45,-4.3,1.673,1.83],[1.837,-4.352,.36,2.17]],
  [[.26,.481,1.08,10.04],[.671,1.347,1.856,7.482],[1.194,1.66,2.16,4.316],
    [1.58,2.265,1.276,2.624],[1.943,2.657,.36,2.17]],
  [[.297,1.38,1.197,9.87],[.684,3.013,2.35,8.05],[1.085,3.446,2.995,5.82],
    [1.58,3.63,2.32,2.221],[1.936,4.316,1.33,1.74],[2.231,4.521,.36,2.17]]
].map((keys,i)=>{
  const home=rests[i].slice(0,3), end=keys.at(-1), duration=end[0]
  return {
    home,away:end.slice(1),duration,
    leg:route([[0,...home],...keys])
  }
})

const proximity=(p,q)=>p.y>q[1]-1.88&&p.y<q[1]+.49?hypot(p.x-q[0],p.z-q[2]):Infinity
const posture=['turn','nod','rise','reach','side','lean','step','breathe','blink','crouch','fan']

// The two travelling birds have a departure time to keep. If someone
// lands on their board they shuffle out of the way, carrying the offset
// into the first few beats of their regular flight.
function makeRoom(b,t,i,player,state) {
  const home=b.floor===2.68, q=home?runs[i].home:runs[i].stop
  const d=hypot(b.x-q[0],b.y-q[1],b.z-q[2])
  const reset=state.last<0 || t<state.last || t-state.last>1
  if(d>1.5 || reset)state.offset=state.target=0
  const dt=reset?0:clamp(t-state.last)
  state.last=t
  if(d>1.5)return
  const dx=home?(i?.17:.29):(i?-.87:.84)
  const dz=home?20.74-q[2]:0
  const close=proximity(player,q)
  const far=hypot(player.x-q[0]-dx,player.z-q[2]-dz)
  if(close<.87&&close+.09<far)state.target=1
  if(close>1.9||close>far+.09)state.target=0
  state.offset=clamp(state.offset+(state.target?1:-1)*dt*3.68)
  if(!state.offset)return
  const offset=ease(0,1,state.offset)*ease(1.5,.08,d)
  b.x+=dx*offset
  b.z+=dz*offset
  const hop=sin(state.offset*PI)*(1-b.deploy)
  b.y+=.11*hop
  b.grounded*=1-hop
  b.deploy+=.27*hop
  b.flap=mix(b.flap,1.26,hop)
  b.lean+=.14*hop
}

export function reactions() {
  const states=retreats.map(()=>({active:false,returning:false,last:-1,pose:{}}))
  const travellers=runs.map(()=>({offset:0,target:0,last:-1}))
  return (b,t,i,player)=>{
    if(!player)return
    if(i<2)return makeRoom(b,t,i,player,travellers[i])
    const id=i-2, state=states[id], {leg,home,away,duration}=retreats[id]
    if(t<state.last || t-state.last>1)state.active=false
    state.last=t
    const distance=proximity(player,home)
    if(!state.active){
      if(distance>=(rests[id][7]??.95))return
      state.start=t
      Object.assign(state.pose,b)
      state.active=true
      state.returning=false
    }
    const elapsed=t-state.start
    if(!state.returning && elapsed>duration+.38){
      path(leg,duration,b)
      b.floor=b.y
      const wait=elapsed-duration
      b.yaw=angle(b.yaw,rests[id][3],ease(.37,1.41,wait))
      settle(b,t,i+.23,ease(.47,1.58,wait),0)
      if(distance<(rests[id][7]??.95)+1.2 || (elapsed<4.5 && proximity(player,away)>.95))return
      state.returning=true
      state.start=t
      Object.assign(state.pose,b)
    }
    const d=t-state.start-.103, left=duration-d
    if(left<-.29){
      // Settle back into the existing idle cycle without snapping straight
      // from an alert landing to the bottom of a peck.
      const settled=ease(.29,1.04,-left)
      settle(b,t,i*.837,settled,rests[id][6])
      if(settled===1)state.active=false
      return
    }
    const facing=b.yaw, reverse=state.returning
    const launch=ease(0,.24,d)*ease(0,.25,left)
    const target=reverse?home:away, from=reverse?away:home
    b.floor=(d<duration*.5?from:target)[1]
    follow(leg,reverse?left:d,b)
    const yaw=reverse?b.yaw+PI:b.yaw
    b.yaw=angle(state.pose.yaw,yaw,ease(-.1,.17,d))
    if(reverse)b.yaw=angle(b.yaw,facing,ease(.05,-.266,left))
    const sign=reverse?-1:1
    const phase=tau*(6.25*d+.041*i)
    airborne(b,phase,.92,launch,sign*b.bank*.71,sign*b.pitch,ease(.42,.13,left))
    const beat=ease(.032,.143,d)*ease(.121,.25,left)
    b.flap=mix(.97,b.flap,beat)
    b.wrist*=beat
    b.tuck*=ease(.05,.23,d)
    b.deploy=ease(-.08,.028,d)*ease(-.237,.014,left)
    b.nod*=launch
    b.reach*=launch
    b.rise*=launch
    b.fan*=b.deploy
    b.crouch=1.1*windowed(d,-.1,-.061,-.034,.061)+1.4*windowed(-left,-.047,.033,.1,.28)
    b.grounded=max(ease(.17,0,d),ease(.17,0,left))
    if(d<.045){
      const spring=ease(-.103,.045,d)
      for(const field of posture)b[field]=mix(state.pose[field],b[field],spring)
    }
  }
}
