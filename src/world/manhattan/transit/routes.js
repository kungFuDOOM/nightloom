import { rng } from '../../batch.js'
import { stopKs } from '../fixtures/curbs.js'

const X = k => -932 + k*118
const Z = n => -691 - n*96
const lane = 1.65, line = 13.4, tangent = 15.7
const mod = (v,n) => v - n*Math.floor(v/n)
const clamp = t => Math.min(1,Math.max(0,t))
const ease = t => t*t*(3-2*t)
const pick = (r,a) => a[Math.floor(a.length*r())]
const lengths = {coach:10.24, brougham:5.12, taxi:4.6, sedan:4.6, wagon:4.6, truck:6.55, van:5.5}

const liveries = {
  coach:[0x257779,0x2a676d,0x347779,0x3e6b83],
  taxi:[0xffaa24,0xf7c352,0xefa729],
  brougham:[0xf7af29,0xffc13c,0xf19a21,0xf8b21e,0xffc455],
  van:[0xd7d8d2,0x4c6b83,0x953649,0xddbd89,0x85a69e],
  truck:[0x447183,0x7a2e47,0xe2b281,0x2d525e],
  auto:[0x526477,0x64354a,0x352f46,0x314353,0x325a63,0x7d715e,0x443348,0xb14540,
    0x8aa1a5,0xac966e,0x587894,0xc2bbb1,0xd1b59c,0xede6d9,0xc6cfcc,0x577e70]
}

function paint(r,type,idle) {
  const privateCar = type==='brougham' && (idle || r()<.28)
  return pick(r,!privateCar && liveries[type] || liveries.auto)
}

function parked(r) {
  const rows = [], models = ['sedan','wagon','brougham','sedan','van','sedan','wagon','sedan']
  function kerb(x,z,dx,dz,reach,k,n) {
    if (dx===1 && !n || dx===-1 && (n===6 || n===4 && stopKs.includes(k))) return
    const busy = k>4 && k<10 && n>1
    const filled=(busy?.2:.11)+r()*.32
    for(let u=-reach;u<=reach;u+=7.5) {
      if(r()>filled) continue
      const a=u+(r()-.5)*.74, b=5.12+.29*r()
      const px=x+a*dx-b*dz, pz=z+a*dz+b*dx
      // Keep the approaches to the viaduct clear.
      if(pz>-929 && Math.abs(px+pz+252)<31) continue
      const type=!n && r()<.09 ? 'truck':pick(r,models)
      const yaw=Math.atan2(dx,dz)+.054*(r()-.5)
      rows.push({x:px,z:pz,dx:Math.sin(yaw),dz:Math.cos(yaw),type,paint:paint(r,type,true)})
    }
  }
  for(let n=0;n<=6;n++) for(let k=1;k<=15;k++) for(const sign of [-1,1]) {
    if (k!==15 && (n!==2 || k!==13)) kerb(X(k)+59,Z(n),sign,0,37.5,k,n)
    if (n!==6) kerb(X(k),Z(n)-48,0,sign,26.25,k,n)
  }
  return rows
}

// Fixed signal offsets are shared with the light cabinets on the masts.
export function islandPhase(x,z,alongZ) {
  return 6.9+.78*Math.sin(.014*x+.021*z)-(alongZ ? 15:0)
}

const directions = [[1,0],[0,1],[-1,0],[0,-1]]

// Ease into a corner with two short transition spirals. Tabulate the
// integral of the unit tangent once, normalised to a metre of setback.
// The rider inherits the angular velocity as well as the forward speed.
const divisions=128, ramp=.146, halfAngle=Math.PI*.5
const sweep=halfAngle/(1-ramp)
function bearing(u) {
  const v=Math.min(u,1-u)
  const theta=sweep*(v<ramp ? v*v/(2*ramp) : v-.5*ramp)
  return u<.5 ? theta : halfAngle-theta
}
const arcX=new Float64Array(divisions+1)
for(let j=0;j<divisions;j++)
  arcX[j+1]=arcX[j]+Math.cos(bearing((j+.5)/divisions))
const quarter=divisions/arcX[divisions]
for(let j=1;j<=divisions;j++)arcX[j]/=arcX[divisions]
function arc(u) {
  const j=Math.min(divisions-1,Math.floor(u*divisions))
  return arcX[j]+(u*divisions-j)*(arcX[j+1]-arcX[j])
}

function open(k,n) {
  return n>=0 && n<=6 && (n>4 ? k>=2 && k<=14 : k>=1 && k<=15)
}

// Assign each incoming lane a unique exit. The grid closes into a number
// of circuits, including a single long M8 service along the quays. Cars
// never have to vanish or cross the line of an oncoming car to turn left.
function circuits() {
  const map = new Map(), loops = []
  for(let n=0;n<=6;n++) for(let k=1;k<=15;k++) if(open(k,n)) {
    const ways = []
    for(let j=0;j<4;j++) {
      const [dx,dz] = directions[j]
      ways[j]=open(k+dx,n-dz) && !(n===2 && (k===13 && dx>0 || k===14 && dx<0))
    }
    const corner = ways.filter(Boolean).length<4 ||
      (k===5 && n===2 || k===8 && n===1 || k===11 && n===3)
    for(let i=0;i<4;i++) if(ways[(i+2)%4]) {
      const turn=corner && ways[(i+1)%4] ? 1 : ways[i] ? 0 : -1
      const j=(i+turn+4)%4, [dx,dz]=directions[i], [gx,gz]=directions[j]
      const x=X(k), z=Z(n), dist=gx ? 118:96, radius=tangent-turn*lane
      const bend=turn ? radius*quarter:0, len=turn ? dist-2*tangent+bend:dist
      const phase=islandPhase(x,z,false), end=islandPhase(X(k+gx),Z(n-gz),false)
      const quay=n===0 && gx===1, inland=n===4 && gx===-1
      const station=(quay || inland) && stopKs.includes(gx>0?k:k-1)
      // Each block takes one signal cycle. At a turn the green changes
      // axes half a cycle sooner. Allow one extra cycle at the termini.
      const terminal=turn===-1 && station
      const span=(turn ? terminal ? 45:15:30)+phase-end
      const edge={x,z,dx,dz,gx,gz,radius,turn,bend,len,span,terminal,
        phase:islandPhase(x,z,!!dz),stop:station ? quay ? .48:3.82:0,
        bus:quay,mx:x+gx*dist*.41,mz:z+gz*dist*.41,
        to:((n-gz)*16+k+gx)*4+j}
      map.set((n*16+k)*4+i,edge)
    }
  }
  for(const [key,first] of map) {
    const tour=[]
    let e=first, stamp=-e.phase, length=0, i=key
    do {
      map.delete(i)
      e.start=stamp
      e.odometer=length
      stamp+=e.span
      length+=e.len
      tour.push(e)
      i=e.to
      e=map.get(i)
    } while(e)
    const slots=Math.round((stamp+first.phase)/30)
    for(let j=0;j<tour.length;j++) {
      tour[j].nextTurn=tour[(j+1)%tour.length].turn
      tour[j].loop=length
    }
    loops.push({tour,slots,service:tour.some(a=>a.bus)})
  }
  return loops
}

const economy=['sedan','brougham','taxi','van','sedan','wagon','brougham','wagon',
  'van','sedan','brougham','truck','taxi','sedan','wagon','sedan','brougham']
function convoy(r,cars,bus) {
  const count=bus ? pick(r,[1,1,2,2,3]):pick(r,[0,1,1,1,2,2,2,2,3,3,4])
  const queue={members:[],pace:7.7+1.95*r(),wait:4.75+r()*1.6}
  let spacing=.62+r()*.69, lag=.25+1.54*r()
  for(let i=0;i<count;i++){
    const type=bus && !i?'coach':pick(r,economy)
    const half=lengths[type]/2, offset=spacing+half
    const car={id:cars.length,type,offset,lag,paint:paint(r,type,false),curve:0}
    cars.push(car)
    queue.members.push(car)
    lag+=.32+.29*r()
    spacing+=2*half+1.69+r()*1.95
  }
  queue.bus=bus
  return queue
}

// Arc length is measured from the stop bar of the incoming street. A coach
// eases sideways towards the kerb at a stop, straightening before the doors
// open. The other cars in the queue stay in the through lane.
function place(out,car,e,s,pull) {
  const j=car.id*4
  let dx=e.dx,dz=e.dz, x=e.x-lane*dz, z=e.z+lane*dx
  const u=s-line+tangent
  car.curve=0
  if(!e.turn || u<=0) {
    x+=(s-line)*dx
    z+=(s-line)*dz
  } else if(u<e.bend) {
    const q=u/e.bend,a=bearing(q),c=Math.cos(a), b=Math.sin(a)
    const along=e.radius*arc(q)-tangent, across=e.turn*e.radius*(1-arc(1-q))
    x+=along*dx-across*dz
    z+=along*dz+across*dx
    dx=e.dx*c+e.gx*b
    dz=e.dz*c+e.gz*b
    car.curve=-e.turn*sweep*Math.min(1,q/ramp,(1-q)/ramp)/e.bend
  } else {
    dx=e.gx
    dz=e.gz
    x=e.x+dx*(tangent+u-e.bend)-lane*dz
    z=e.z+dz*(tangent+u-e.bend)+lane*dx
  }
  if(pull) {
    const diff=(x-e.x)*dx-55.5
    const a=clamp((36-Math.abs(diff))/32)
    if(a) {
      z+=dx*e.stop*ease(a)
      const slope=-Math.sign(diff)*6*a*(1-a)*e.stop/32
      dx/=Math.sqrt(1+slope*slope)
      dz=dx*slope
      if(a<1)car.curve=-6*(1-2*a)*e.stop*Math.abs(dx)**3/(32*32)
    }
  }
  out[j]=x; out[j+1]=z; out[j+2]=dx; out[j+3]=dz
}

function sample(e,group,age,lap,out,meters,speed,motion,around,r2,active) {
  if(!group.members.length)return
  const service=e.stop && group.bus
  // Take the bend in low gear. Once even the last car straightens out
  // there's room for a second acceleration up the block. Solve for the
  // cruising speed from the distance and the next signal's green.
  const corner=e.turn && !e.terminal
  let clear, change, slow, fast
  const start=2.61, shift=1.98, brake=3.31
  if(corner) {
    const tail=group.members[group.members.length-1].offset
    clear=e.bend+line-tangent+tail
    slow=Math.min(7.09+tail*.055,e.len/(e.span-3.71))
    change=clear/slow+start*.5
    fast=(e.len-clear-slow*shift*.5)/(e.span-.34-change-(shift+brake)*.5)
  }
  for(let j=0;j<group.members.length;j++) {
    const car=group.members[j], id=car.id, offset=car.offset
    let t=age-car.lag
    if(t<0 || t>=e.span) continue
    let base=0, distance=e.len, doors=0
    let acc=3.8, duration
    if(service) {
      // The front doors meet the shelter. A little extra layover on
      // the first stop lets a bus complete its long turn from the avenue.
      const arrive=e.terminal?16:12.8, hold=e.terminal?13:group.wait
      const mid=e.len-118+line+55.5+group.members[0].offset
      if(t<arrive+hold) {
        duration=arrive
        distance=mid
        if(!j) doors=ease(clamp(Math.min(t-arrive-.26,arrive+hold-t-.26)*1.46))
      } else {
        t-=arrive+hold
        base=mid
        distance-=mid
        duration=9.4
        acc=3
      }
    } else if(e.turn) {
      duration=e.terminal ? 28.8 : e.span-.34
      acc=brake
    } else duration=e.len/group.pace+acc
    const remaining=Math.max(0,duration-t)
    let travel, pace
    if(corner && t<change){
      travel=slow*(t<start?.5*t*t/start:t-start*.5)
      pace=slow*clamp(t/start)
    } else if(corner && t<change+shift) {
      const u=t-change
      pace=slow+(fast-slow)*u/shift
      travel=clear+(slow+pace)*u*.5
    } else {
      const cruise=corner ? fast:distance/(duration-acc)
      const left=remaining<acc ? .5*remaining*remaining/acc:remaining-acc*.5
      travel=!corner && t<acc ? .5*cruise*t*t/acc:distance-cruise*left
      pace=cruise*clamp(Math.min(t,remaining)/acc)
    }
    const s=base+travel-offset
    place(out,car,e,s,service && !j)
    if(active) {
      if(around && (out[id*4]-around.x)**2+(out[id*4+1]-around.z)**2>r2) continue
      active.push(id)
    }
    if(meters) meters[id]=lap*e.loop+e.odometer+s
    if(speed) {
      const bend=service && !j && s>line-tangent+e.bend ? Math.abs(out[id*4+2]):1
      speed[id]=pace/bend
    }
    if(motion) {
      const blink=mod(age+e.start+id*.37,30/35)<.45
      let signal=e.turn && s<line-tangent+e.bend+1 ? -e.turn : s>e.len-29 ? -e.nextTurn:0
      if(service && !j && s>30 && s<e.len-26) signal=base ? 1:-1
      motion[id*2]=Math.max(clamp(1-3*t),clamp(4*(acc+.21-remaining)))
      // Keep the turn lamp at ±1 and the door position in [0,1/8].
      // A small offset carries steering without another instance stream.
      let pulse=blink ? signal:0
      if(car.curve && (car.type==='coach' || car.type==='brougham'))
        pulse=(pulse || .285)+car.curve*.625
      motion[id*2+1]=doors ? doors*.125 : pulse
    }
  }
}

export function routes() {
  const r=rng(310758), cars=[], links=[]
  for(const {tour,slots,service} of circuits()) {
    const queues=[]
    for(let j=0;j<slots;j++) queues.push(convoy(r,cars,service && j%4===1))
    for(const e of tour) {
      e.queues=queues
      links.push(e)
    }
  }
  // A vehicle never leaves its closed circuit. Sample only the stretches
  // which could reach the query sphere and only their last two departures.
  function positions(out,time,meters,speed,motion,around,radius=120,active) {
    const reach=(radius+92)**2, r2=radius*radius
    for(const e of links) {
      if(around && (e.mx-around.x)**2+(e.mz-around.z)**2>reach) continue
      const elapsed=time-e.start
      const k=Math.floor(elapsed/30), age=elapsed-30*k, n=e.queues.length
      for(let d=0; d<=1 && age+30*d<e.span+4;d++) {
        const cycle=k-d, queue=e.queues[mod(cycle,n)]
        sample(e,queue,age+30*d,Math.floor(cycle/n),out,meters,speed,motion,around,r2,active)
      }
    }
  }
  return {cars,positions,parked:parked(r)}
}
