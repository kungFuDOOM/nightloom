import { Vector3 } from 'three'
import { rng } from '../../batch.js'
import { cast, palette } from '../../sidewalk/wardrobe.js'
import { clamp, pi, tau } from '../../sidewalk/pattern.js'

const sin=Math.sin, cos=Math.cos, abs=Math.abs
const ramp=v=>(v=clamp(v),v*v*(3-2*v))
const west=969.75,east=-437
const laneOffset=a=>a.mate ? .158+.387*a.mate : a.lane===0 ? .247 : a.lane===1 ? -.027 : -.11

// Freewheel for part of a revolution, letting the pedals settle almost
// level. An entire revolution is saved, so the next stroke joins cleanly.
function coast(rev) {
  const v=clamp(rev%13-9.048,0,1.414)
  const lost=v<.414?v*v/.828:v<1?v-.207:1-(1.414-v)**2/.828
  return rev-lost
}

// Follow the two forks of the path in one circuit. Integrate distance
// including ramps, and allow more time for the tight turns at either end.
function route(walkHeight,walkX,speed) {
  const n=1536, h=(west-east)/n
  const cost=new Float64Array(n+1), metres=new Float64Array(n+1)
  const r=walkX(east),slow=Math.max(1,speed/1.39)
  let x=walkX(east),y=walkHeight(east)
  for(let i=1;i<=n;i++) {
    const s=east+i*h,u=walkX(s),v=walkHeight(s)
    const step=Math.hypot(h,u-x,v-y),room=Math.min(s-east,west-s)
    metres[i]=metres[i-1]+step
    cost[i]=cost[i-1]+step*(1+(slow-1)*ramp(1-room/6.3))
    x=u
    y=v
  }
  const bend=r*pi,half=cost[n]+bend*slow,arc=metres[n]+bend
  function launch(s,sign) {
    const f=(s-east)/h,i=Math.floor(f)
    const u=cost[i]+(cost[i+1]-cost[i])*(f-i)
    return sign>0?u:half+cost[n]-u
  }
  function travel(a,t) {
    const pace=t*speed+a.start+.594*sin(t*.191+a.step)+.229*sin(t*.37+a.step)
    const lap=Math.floor(pace/half),u=pace-lap*half
    const dir=lap%2===0?1:-1
    let distance=lap*arc,sweep=lap*pi
    if(u<cost[n]){
      const target=dir>0?u:cost[n]-u
      let i=0,j=n
      while(j-i>1){
        const m=(i+j)>>1
        if(cost[m]>target)j=m
        else i=m
      }
      const f=(target-cost[i])/(cost[j]-cost[i])
      const l=metres[i]+f*(metres[j]-metres[i])
      distance+=dir>0?l:metres[n]-l
      const s=east+(i+f)*h
      a.s=s
      a.u=dir*walkX(s)
      const heading=Math.atan((walkX(s+.36)-walkX(s-.36))/.72)
      a.angle=(dir>0?pi:0)-dir*heading
      sweep-=dir*heading
      if(a.lane===2)a.corner=.41*(walkX(s+2)-2*walkX(s)+walkX(s-2))
      a.curve=ramp(1-Math.min(west-s,s-east)/2.81)
    }else{
      const w=(u-cost[n])/slow,angle=w/r
      distance+=metres[n]+w
      a.u=dir*r*cos(angle)
      a.s=(dir>0?west:east)+r*dir*sin(angle)
      a.angle=dir>0?pi+angle:angle
      a.curve=1
      a.corner=0
      sweep+=angle
    }
    a.dir=dir
    a.course=distance%(2*arc)
    // Outside lanes travel farther around the galleries and return arcs.
    a.trip=(distance+sweep*laneOffset(a))/a.scale
    const count=a.trip/a.stride+a.seed
    const p=a.lane===2?coast(count):count
    a.phase=p-Math.floor(p)
  }
  return {launch,travel,length:2*arc}
}

// The little groups are timed and cast around the two towers. Each pair
// has one pace but two strides, one friend usually half a step ahead.
const toIsland=[
  [-421,18],[-383,8],[-364,1,4],[-314,12],[-254,7],[-223,11],
  [-179,0],[-127,21],[-97,23],[-79,13,5],[-30,9],[-14,10],[38,4],
  [92,6],[131,24],[148,0],[215,1],[266,11,13],[304,21],[353,12],
  [416,17],[459,5],[491,7],[533,18],[603,25],[627,8,28],[695,33],
  [721,31],[797,23],[842,21],[883,6],[937,29]
]
const toBrooklyn=[
  [-398,25],[-355,2],[-295,10],[-278,5,7],[-215,13],[-150,24],
  [-76,12],[-38,18],[-5,1],[19,11,8],[57,21],[119,9],[143,17],
  [202,4],[239,2],[289,7],[317,13],[377,5],[411,11],[443,23],
  [505,6],[591,0],[634,10],[677,1],[717,9,29],[769,28],[833,7],
  [869,25],[916,33],[949,31]
]
const bikes=[
  [-228, 1, 3,2,0xf38e45], [117, 1,10,2,0xe6b762],
  [646, 1,11,0,0x6dbfbb], [868,-1, 3,1,0x347d9d],
  [407,-1,10,0,0xf0c49b], [ 46,-1,23,2,0xb54143],
  [-347,-1, 3,3,0x8bada0]
]

function company(span,walkHeight,walkX,afterPose) {
  const random=rng(3196)
  const markers=[],moving=[]
  const routes=[1.312,2.729,4.624].map(speed=>route(walkHeight,walkX,speed))
  function fitted(design,role,dye,side) {
    const a={design,role,side,scale:cast[design].height*(.981+.04*random()),
      dyes:palette(design,dye),phase:random(),seed:random()*15.97,
      glance:0,aside:0,noShadow:true,afterPose,avoid:0,last:-1}
    return a
  }
  function start(s,dir,design,lane=0,dye=Math.floor(4*random())) {
    const a=fitted(design,['walk','jog','ride'][lane],dye,dir)
    a.lane=lane
    a.route=routes[lane]
    a.start=a.route.launch(s,dir)
    a.stride=lane===2?4.237:lane===1?1.871+.114*random():1.261+.126*random()
    a.step=random()*tau
    moving.push(a)
    return a
  }
  for(const dir of [-1,1])for(const [s,first,second] of dir>0?toIsland:toBrooklyn){
    const a=start(s,dir,first)
    if(second!==undefined){
      const b=start(s-dir*1.056,dir,second)
      b.step=a.step
      a.mate=1
      b.mate=-1
      b.side=-dir
    }
  }
  for(const [s,dir,design,dye] of [
    [-307,1,16,1],[-137,-1,19,3],[-29,1,19,1],[231,-1,16,2],
    [389,1,16,0],[597,-1,19,0],[707,1,19,2],[889,-1,16,1]
  ])start(s,dir,design,1,dye)
  for(const [s,dir,design,dye,paint] of bikes)start(s,dir,design,2,dye).paint=paint

  function pause(design,dye,role,u,s,angle,gesture) {
    const a=fitted(design,role,dye,u<0?-1:1)
    Object.assign(a,{gesture,s,u,angle,anchor:s,rail:u})
    markers.push(a)
    return a
  }

  // The morning edition, and an afternoon coffee for two.
  const reader=pause(14,2,'sit',10.68,-5.564,-pi/2)
  reader.seatHeight=.46
  for(const [design,dye,z,side] of [[7,0,5.74,-1],[25,1,6.53,1]]){
    const a=pause(design,dye,'sit',10.68,span+z,-pi/2)
    Object.assign(a,{seatHeight:.46,posture:2,side,pair:true})
  }

  for(const [s,design,dye] of [[-.7,11,1],[span+5.85,24,0]]){
    const a=pause(design,dye,'wait',-10.008,s,-pi/2,'scope')
    a.scale=1.013
  }
  // Portrait beside the stone shoulder. Across the river the second
  // picture is of the sunset, panning slowly above the handrail.
  pause(2,1,'wait',9.587,-1.96,pi-.225,'portrait')
  pause(9,2,'wait',10.165,.634,-.224,'wave')
  pause(12,3,'wait',-10.542,span-.693,-1.965,'photo')
  pause(6,1,'wait',-1.754,140.05,-1.773,'photo')
  pause(23,1,'talk',1.777,294.03,1.914,'gaze')
  pause(8,3,'talk',1.749,295.11,.685,'point')
  pause(2,0,'wait',-1.763,577.629,-1.294,'photo')
  pause(7,2,'wait',1.837,-168.18,1.415,'gaze')
  pause(13,2,'wait',-1.827,812.04,-1.141,'gaze')
  return {markers,moving}
}

function look(a,player,delta,x) {
  const gaze=clamp(-x,-1,1)*ramp(1-Math.hypot(delta,x)*.218)*.588
  const h=player.y-a.y
  a.glance=abs(h)<2.6?gaze:0
  a.lookUp=ramp((h-1.65)*.368)*ramp((14-h)*.201)*
    ramp((9-Math.hypot(delta,x))*.157)*ramp((delta+4)*.273)
  if(a.lookUp)a.glance+=a.lookUp*clamp(-x*.26,-.621,.621)
  if(a.mate)a.glance+=a.mate*.607*ramp((sin(a.clock*.756+a.step)+.25)*1.54)
}

// Compare progress around the whole circuit, including the return arcs.
// This keeps two people side by side through a bend without mistaking a
// rider coming the other way for somebody trying to pass.
function makeRoom(a,player,others,step,walkX) {
  const c=cos(a.angle),s=sin(a.angle)
  const walker=!a.lane, bike=a.lane===2
  const u=player.x-a.u,d=player.z+a.s
  const across=a.curve?d*s-u*c:a.dir*player.x-walkX(-player.z)
  const ahead=a.curve?d*c+u*s:-d*a.dir
  const lookahead=bike?6.4:walker?4.29:5
  const drift=.087*sin(a.step+a.trip*.248)+.046*sin(a.seed-a.trip*.884)
  const free=laneOffset(a)+drift
  let shift=free,hi=.593,turn=0
  for(const b of others){
    if(a===b||abs(a.s-b.s)>9||abs(a.u-b.u)>4.2)continue
    let along,side
    if(b.anchor===undefined){
      if(b.lane===a.lane)continue
      along=b.course-a.course
      along-=a.route.length*Math.round(along/a.route.length)
      side=b.shift
    }else{
      if(Math.sign(b.rail)!==a.dir)continue
      along=(b.s-a.s)*a.dir
      side=(b.u-a.u)*a.dir
      if(abs(side)>1.916)continue
    }
    const spacing=bike?1.57:1.014
    const wave=ramp((lookahead-abs(along))/(lookahead-spacing))
    if(!wave)continue
    if(b.anchor!==undefined||b.lane<a.lane){
      const goal=side-(bike?.751:.721)
      const bound=.593+(goal-.593)*wave
      if(bound<hi){
        hi=bound
        turn=Math.sign(along)*Math.max(0,free-goal)*4*wave*(1-wave)
      }
    }else if(walker){
      shift=Math.max(shift,free+(.569-free)*wave)
    }
  }
  const alert=abs(ahead)<lookahead+.6&&abs(across)<1.93&&abs(player.y-a.y)<1.91
  const lo=alert?-1.066:-.807
  hi=Math.max(lo,hi)
  if(!alert||a.last!==step-1)a.avoid=0
  shift=clamp(shift,lo,hi)
  if(alert){
    if(!a.avoid)a.avoid=across<-.519?1:-1
    const reach=bike?1.16:.76
    const move=a.avoid>0?Math.max(shift,across+.819):Math.min(shift,across-.819)
    const weight=ramp((lookahead-abs(ahead))/(lookahead-reach))*ramp((1.91-abs(player.y-a.y))*1.21)
    const room=a.avoid>0?Math.min(.644,hi+.135):hi
    const change=clamp(move,lo,room)-shift
    shift+=change*weight
    turn-=change*Math.sign(ahead)*4*weight*(1-weight)
  }
  look(a,player,ahead,across)
  a.shift=shift
  a.u-=c*shift
  a.s-=s*shift
  a.aside=-shift*.73
  a.angle+=clamp(turn,-1,1)*(bike?.159:.258)
  a.last=step
}

function giveWay(a,p,step){
  const dir=Math.sign(a.rail),dz=p.z+a.s,dist=p.x*dir
  a.u=a.rail
  a.retreat=0
  a.stepBack=0
  if(a.role==='sit'||abs(dz)>4.18||abs(p.y-a.y)>2||abs(p.x-a.u)>1.87)return
  // A photographer can step back into the lane if somebody approaches
  // along the railing, or tuck slightly closer to it for an inside pass.
  const w=ramp((4.18-abs(dz))*.321)*ramp(2-abs(p.y-a.y))
  const edge=abs(a.rail), narrow=edge<3
  if(a.last!==step-1){
    a.avoid=dist<(narrow?1.32:edge-.579)?1:-1
  }
  let target=edge
  if(a.avoid>0){
    const limit=narrow?1.906:edge
    target=clamp(dist+.733,edge,limit)
  }else{
    const limit=narrow?.773:edge-1.291
    target=clamp(dist-.788,limit,edge)
  }
  a.retreat=(edge-target)*w
  a.stepBack=4*w*(1-w)
  a.u-=dir*a.retreat
  a.last=step
}

export function lanes(ctx,{frame,span,walkHeight,walkX},afterPose){
  const {markers,moving}=company(span,walkHeight,walkX,afterPose)
  const inverse=frame.clone().invert(), p=new Vector3(),eye=new Vector3(),point=new Vector3()
  const limit=ctx.low?91:128
  const near=[],yaw=Math.atan2(frame.elements[8],frame.elements[10])
  let step=0,lastTime=0
  return function visit(t,dt,camera,player,visible) {
    step+=t<lastTime||t-lastTime>.3?2:1
    lastTime=t
    eye.copy(camera.position).applyMatrix4(inverse)
    if(abs(eye.x)>limit+13||abs(eye.y-6)>limit+22||
      -eye.z>west+limit+2||-eye.z<east-limit-2)return
    p.copy(player).applyMatrix4(inverse)
    near.length=0
    for(const a of markers){
      if(abs(eye.z+a.anchor)>limit+9)continue
      a.s=a.anchor
      a.y=walkHeight(a.s)
      a.clock=t
      a.glance=a.pair?a.side*(.388+.351*sin(t*1.18+a.seed)):0
      giveWay(a,p,step)
      near.push(a)
    }
    for(const a of moving){
      a.route.travel(a,t)
      if(abs(eye.z+a.s)>limit+9)continue
      a.y=walkHeight(a.s)
      a.clock=t
      near.push(a)
    }
    for(const a of near){
      if(a.anchor===undefined)makeRoom(a,p,near,step,walkX)
      if(abs(eye.z+a.s)>limit)continue
      point.set(a.u,walkHeight(a.s),-a.s).applyMatrix4(frame)
      const d=Math.hypot(point.x-camera.position.x,point.z-camera.position.z,
        point.y+.91-camera.position.y)
      if(d>=limit)continue
      const playerGap=Math.hypot(p.x-a.u,p.z+a.s,Math.max(0,abs(p.y-a.y)-1.24))
      a.alpha=ramp((limit-d)*.057)*ramp((playerGap-.145)*2.866)
      a.x=point.x
      a.y=point.y
      a.z=point.z
      a.yaw=yaw+a.angle
      a.slope=walkHeight(a.s+.5)-walkHeight(a.s-.5)
      visible.push(a)
    }
  }
}
