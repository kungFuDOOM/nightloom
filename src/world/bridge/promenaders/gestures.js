import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { cast } from '../../sidewalk/wardrobe.js'
import { hipY, shoulderY, elbowY, wristY, ankleY, thigh, shoulder, clamp, pi, tau } from '../../sidewalk/pattern.js'

const V=()=>new Vector3()
const turn=new Euler(0,0,0,'YXZ'),rotation=new Quaternion()
const down=V().set(0,-1,0),unit=V().set(1,1,1),pivot=V(),v=V()
const joint=V(),reach=V(),pole=V(),offset=V(),end=V(),start=V()
const slope=new Matrix4(),lean=new Matrix4()
const {sin,cos}=Math,neck=1.544
const ramp=x=>(x=clamp(x),x*x*(3-2*x))
const hold=(time,period,width,fall)=>ramp((width-Math.abs(time%period-period*.5))/fall)

// Keep each grasp fixed in space while the elbow finds the pole on its
// own side. Hands and shoes have their own turn, independent of the limb.
function pin(m,x,y,point,rx=0,ry=0,rz=0){
  rotation.setFromEuler(turn.set(rx,ry,rz))
  return fit(m,x,y,point,1)
}

function fit(m,x,y,point,k) {
  pivot.set(-x,-k*y,0).applyQuaternion(rotation).add(point)
  unit.y=k
  return m.compose(pivot,rotation,unit)
}

function segment(m,x,y,length,a,b) {
  const r=reach.subVectors(b,a).length()
  rotation.setFromUnitVectors(down,reach.multiplyScalar(1/Math.max(.0001,r)))
  fit(m,x,y,a,r/length)
}

function solve(b,i,x,y,mid,tip) {
  const upper=y-mid,lower=mid-tip
  const r=reach.subVectors(end,start).length()
  reach.divideScalar(Math.max(.0001,r))
  const along=.5*(r+(upper**2-lower**2)/Math.max(.0001,r))
  const depth=Math.sqrt(Math.max(.000001,upper**2-along**2))
  pole.addScaledVector(reach,-pole.dot(reach)).normalize()
  joint.copy(start).addScaledVector(reach,along).addScaledVector(pole,depth)
  segment(b[i],x,y,upper,start,joint)
  segment(b[i+1],x,mid,lower,joint,end)
}

function head(b,x,y=0,z=0) {
  start.set(0,neck,0).applyMatrix4(b[1])
  pin(b[2],0,neck,start,x,y,z)
}

function arm(b,d,s,x,y,z,tilt,yaw=0,roll=0) {
  const i=shoulder(s),u=d.shoulder*s
  start.set(u,shoulderY,0).applyMatrix4(b[1])
  end.set(x,y,z)
  pole.set(.58*s,-.84,-.53)
  solve(b,i,u,shoulderY,elbowY,wristY)
  pin(b[i+2],u,wristY,end,tilt,yaw,roll)
}

function cycling(a,t,b,d) {
  const pedal=a.phase*tau
  const sway=.019*cos(pedal+.3)
  const coast=.5+.5*sin(t*.916+a.seed)
  const angle=.465+coast*.081
  const slopeLook=a.slope*cos(a.angle)
  pin(b[0],0,hipY,v.set(sway,1.014+.005*sin(2*pedal),-.069),.182,.071*sin(pedal),sway)
  pin(b[1],0,1.043,v.set(0,1.043,0).applyMatrix4(b[0]),angle,.047*sin(pedal),-.35*sway)
  head(b,.069+.05*coast-.62*slopeLook,.078*sin(t*1.163+a.seed)+a.glance,.019*sin(pedal))
  for(let i=0;i<2;i++){
    const s=i===0?1:-1
    const leg=thigh(s),x=d.hip*s
    start.set(x,hipY,0).applyMatrix4(b[0])
    // The crank drives the ball of the foot. Roll the shoe around
    // that point during recovery so the heel can rise ahead of the toe.
    const angle=pedal+pi*i,pitch=.16+.159*cos(angle+.71)
    const y=.292+.168*cos(angle),z=.091+.168*sin(angle)
    offset.set(0,ankleY,-.103).applyEuler(turn.set(pitch,0,0))
    end.set(s*.129,y+.011,z).add(offset)
    pole.set(.134*s,0,1)
    solve(b,leg,x,hipY,.536,ankleY)
    pin(b[leg+2],x,ankleY,end,pitch,s*.033)
    arm(b,d,s,s*.253,1.056,.538,-1.081,-s*.062)
  }
  a.bank=.025*sin(pedal+.717)-.144*a.curve+a.corner
  lean.makeRotationZ(a.bank)
  for(let i=0;i<15;i++)b[i].premultiply(lean)
}

function observer(a,t,b,d) {
  const release=ramp(a.retreat*5)
  const rise=Math.max(release,hold(t+a.seed,15.83,2.273,1.21))
  const pitch=.641-.478*rise
  pin(b[0],0,hipY,v.set(.014*sin(t*1.021),.951+.016*rise,.074*(1-rise)),.166-.135*rise)
  pin(b[1],0,1.043,v.set(0,1.043,0).applyMatrix4(b[0]),pitch)
  head(b,-.081+.162*rise,rise*(.468+.151*sin(t*2.6)),.034*rise)
  for(const s of [-1,1]){
    arm(b,d,s,s*(.212+.066*release),1.412-.538*release,
      .554-.458*release,-1.339+.957*release,-.096*s)
  }
}

function picture(a,t,b,d) {
  const portrait=a.gesture==='portrait'
  const clock=portrait?t:t+a.seed
  const up=hold(clock,11.427,4.216,1.109)*(1-ramp(a.retreat*2))
  const sweep=portrait?0:sin(clock*.68)*.263
  const arc=.048*sin(2.6*t+a.seed)
  const chin=.371-.277*up+arc*.61
  head(b,chin,sweep,.02+.029*up)
  const y=1.129+.356*up+arc*.207
  const z=.267+.154*up+.04*sin(up*pi)
  const x=.091+.38*sin(sweep)
  arm(b,d,1,x,y,z,-.087-.205*up,sweep,.018+.064*arc)
  arm(b,d,-1,x-.136,y-.043,z-.008,-1.931,sweep+.249,-.398)
}

function rail(a,t,b,d) {
  // Set the palm over the bronze cap. The measured gap to the rail is
  // different for each lean, especially in the middle of a conversation.
  const s=a.gesture==='point'?1:-1
  const x=s*(d.shoulder+.031)
  const gap=(Math.sign(a.u)*2.25-a.u)/a.scale
  const contact=(gap-x*cos(a.angle))/sin(a.angle)
  const back=ramp(a.retreat*5.6)
  const z=(contact-.064)*(1-back)+.12*back
  const y=1.145/a.scale-.232*back
  const point=a.gesture==='point'
  const cue=hold(t+(point?.34:-.24),13.15,2.629,.963)
  if(point){
    const show=cue*(1-back)
    head(b,.117-.269*show,-.614+show*1.203+.079*sin(t*2.161),.072*(1-show))
    arm(b,d,1,x+.168*show,y+.369*show,z+.091*show,
      -1.124-.589*show+.836*back,.127+.265*show,.073)
  }else{
    if(a.role==='talk')head(b,.076-.206*cue,.99-1.324*cue+.086*sin(t*1.863),.041)
    else if(d.prop!=='coffee') {
      const glance=ramp((sin(t*.828+a.seed)-.136)*1.558)
      head(b,.066-.195*glance,-.346*a.side*glance+.144*sin(t*.51),.054*sin(t*.826))
    }
    arm(b,d,s,x,y,z,-1.148+.907*back,-.159,.116)
  }
}

function walking(a,b,d) {
  if(a.lookUp&&d.prop!=='coffee'&&d.prop!=='phone'){
    start.set(0,neck,0).applyMatrix4(b[2])
    lean.makeRotationX(-.694*a.lookUp)
    lean.setPosition(pivot.copy(start).applyMatrix4(lean).negate().add(start))
    b[2].premultiply(lean)
  }
}

function portrait(a,t,b,d) {
  // The photographer and subject count the same beat. A brush at the
  // brim, then the palm opens for the picture.
  const up=hold(t,11.427,3.528,.897)*(1-ramp(a.retreat*2))
  const wave=up*hold(t,11.427,2.111,.801)
  head(b,.029+.071*sin(1.412*t),.136*cos(t*.927),-.08*wave)
  arm(b,d,1,.261-.127*up+wave*(.195+.042*sin(t*9.312)),
    .879+.711*up+.019*wave,.112+.151*up-.143*wave+.264*sin(pi*up),
    -.236-2.134*up-.627*wave,.13-.546*up,.434*up-.546*wave)
}

// A visitor stepping back from the rail takes two short shuffling steps.
// Use the same displacement both when making way and when stepping back in.
function shuffle(a,b,d){
  const phase=Math.abs(a.retreat)/.48
  const step=-Math.sign(a.rail*a.retreat)
  const weight=a.stepBack*ramp(phase*4)
  for(let i=0;i<2;i++){
    const s=1-2*i,leg=thigh(s),x=d.hip*s
    const u=(phase+i*.5)%1,f=clamp((u-.2)/.6)
    const walk=step*.48*weight*(ramp(f)-u)
    start.set(x,hipY,0).applyMatrix4(b[0])
    end.set(x*1.35+cos(a.angle)*walk,ankleY+.057*sin(pi*f)*weight,
      .02+s*.084*a.side+sin(a.angle)*walk)
    pole.set(.117*s,0,1)
    solve(b,leg,x,hipY,.536,ankleY)
    pin(b[leg+2],x,ankleY,end,0,s*.19)
  }
}

export function gestures(a,t,bones){
  const design=cast[a.design]
  if(a.role==='ride')cycling(a,t,bones,design)
  else if(a.gesture==='scope')observer(a,t,bones,design)
  else if(a.gesture==='photo'||a.gesture==='portrait')picture(a,t,bones,design)
  else if(a.gesture==='wave')portrait(a,t,bones,design)
  else if(a.gesture)rail(a,t,bones,design)
  else if(a.anchor===undefined)walking(a,bones,design)
  if(a.retreat||a.gesture==='scope')shuffle(a,bones,design)
  // Fit the shoes and tyres to the tangent of the plank run at this point.
  // A vertical shear leaves everyone upright as they cross the crest.
  const h=a.slope
  slope.set(1,0,0,0,h*sin(a.angle),1,-h*cos(a.angle),0,0,0,1,0,0,0,0,1)
  for(let i=0;i<bones.length;i++)bones[i].premultiply(slope)
}
