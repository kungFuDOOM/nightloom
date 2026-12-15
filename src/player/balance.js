import { MathUtils, Matrix4, Quaternion } from 'three'
import { V, X, Y, Z, PI, sin, cos, abs, max, sat, smooth } from './atelier.js'

const clamp=MathUtils.clamp
const turn=(axis,a)=>new Quaternion().setFromAxisAngle(axis,a)

// Keep the walking solver in the frame of the actual support. A capsule can
// overhang either edge, especially when she skids across the wire on landing.
// The offset becomes a local translation of the pelvis after solving the legs.
export function tightrope(root) {
  const shift=V(), normal=V()
  const frame={position:V(),rotation:root.rotation,matrixWorld:new Matrix4(),offset:V(),normal:V()}
  let contact=0, arms=0, time=0
  return (action,dt,begin,inAir,touch)=>{
    const axis=!inAir && action?.beamAxis
    if(begin || inAir)contact=arms=time=0
    if(axis) {
      // Both feet can take weight immediately. The shoulders follow the
      // catch a fraction later, leaving the original impact gesture intact.
      time+=dt
      contact=begin || touch ? 1 : sat(contact+dt/.141)
      arms=begin ? 1 : sat(arms+smooth(.053,.163,time)*dt/.194)
      shift.copy(action.beam)
      normal.set(axis.z,0,-axis.x)
      frame.radius=action.beamRadius
    } else {
      contact=sat(contact-dt/.204)
      arms=sat(arms-dt/.232)
      time=0
      if(!contact && !arms)return null
    }
    const yaw=root.rotation.y
    frame.contact=smooth(0,1,contact)
    frame.weight=smooth(0,1,arms)
    frame.position.copy(root.position).addScaledVector(shift,frame.contact)
    frame.matrixWorld.copy(root.matrixWorld).setPosition(frame.position)
    frame.offset.copy(shift).multiplyScalar(frame.contact).applyAxisAngle(Y,-yaw)
    frame.normal.copy(normal).applyAxisAngle(Y,-yaw)
    frame.joint=axis ? action.beamJoint : null
    frame.edge=clamp(-frame.offset.x/frame.radius,-1,1)
    return frame
  }
}

// Carry the takeoff line through a short jump along the cable. Release it
// when the trajectory peels away or another airborne move takes over.
export function leaveCable(beam,position,yaw) {
  const start=position.clone()
  const shift=beam.offset.clone().applyAxisAngle(Y,yaw)
  const normal=beam.normal.clone().applyAxisAngle(Y,yaw)
  let age=0, release=0
  return (root,pelvis,dt,mode)=>{
    age+=dt
    const across=abs(root.position.clone().sub(start).dot(normal))
    const follow=mode==='jump' || mode==='air'
    if(!follow || across>.125 || age>1.08 || release)release=sat(release+dt/.225)
    if(release===1)return false
    const offset=shift.clone().applyAxisAngle(Y,-root.rotation.y)
    pelvis.addScaledVector(offset,1-smooth(0,1,release))
    return true
  }
}

// Stagger the feet along the crown. Standing sideways there is room for a
// wider stance, with the uphill shoe a little way behind the other one.
export function perch({normal:n},side,lead) {
  const x=.072+.061*abs(n.z)
  const z=.144*lead*n.x*n.x-.193*n.x*n.z
  return {target:V(side*x,0,side*z-.062),yaw:side*.086}
}

export function footing(beam,leg,forward,clearance,pressure) {
  const {normal:n,radius,contact,joint}=beam
  const sole=leg.ankle
  const across=sole.dot(n)+(pressure-leg.dz)*forward.dot(n)
  const margin=radius*.285
  // Free the knee as the shoe passes the other leg. Draw it back onto the
  // wire in time for the heel strike even on the inside of a sharp turn.
  const fix=contact*(1-smooth(.015,.172,clearance))
  sole.addScaledVector(n,(clamp(across,-margin,margin)-across)*fix)
  // Leave room between the shoes when pivoting in place. Follow the cable
  // along its length so the correction stays on the crown.
  const gap=.057-leg.side*(sole.x-leg.dz*forward.x)
  if(gap>0) {
    const step=leg.side*gap*fix*smooth(.316,.141,abs(sole.z-leg.dz*forward.z+.05))
    sole.x+=step
    sole.z-=clamp(step*n.x*n.z/max(.01,n.z*n.z),-.14,.14)
  }
  if(joint==null)return clearance
  // A pair of raised metal bands straddles each joint. Project the sole's
  // footprint along the cable and lift only for the part that overlaps.
  const along=forward.z*n.x-forward.x*n.z
  const half=.111*abs(along)+.048*abs(forward.dot(n))
  const d=abs(sole.z*n.x-sole.x*n.z+(.062-leg.dz)*along-joint)
  const overlap=smooth(.061-half,.139-half,d)*smooth(.282+half,.176+half,d)
  const rise=.008+(.101+.16*(radius-.235))*overlap
  const lift=contact*max(0,rise-.71*clearance)
  sole.y+=lift
  return clearance+lift
}

// A slow correction travels up from the supporting hip. The hands respond
// at slightly different times, with a quicker beat against the stride.
export function counterpoise(beam,t,phase,move,run,steer) {
  const rock=.65*sin(2.38*t+.54*sin(.91*t))+.35*sin(3.74*t+.62)
  const step=move*sin(phase-.34)
  const catchSide=.44*beam.edge+.38*steer+.73*rock+.31*step
  beam.rock=rock
  beam.catchSide=catchSide
  beam.roll=beam.weight*(.084*catchSide+.026*step)
  beam.lift=1.04+.126*move-.27*run+.086*cos(t*2.13)+.12*abs(steer)
}

export function reach(beam,body,side,drive,clavicle,upper,fore,wrist) {
  const {t,chest,move,run,dash,phase,catchArm}=body
  const {lift,rock,catchSide}=beam
  const weight=beam.weight*(1-catchArm)
  const pulse=sin(3.74*t-.86*side)
  const check=side*(.31*catchSide+.083*pulse)
  const out=lift+check+.044*side+.048*move*drive
  const swing=.23*move*drive+.41*run*drive+.074*side*rock-.086
  const bend=.36+.085*pulse+.12*move+.23*run+.15*dash+.13*move*drive
  // Rotate the upper arm before folding the elbow. The forearm has a
  // natural .436-radian bend in bind space. Turn the open palm downward,
  // with a soft break in the wrist behind each change of direction.
  const axis=chest.clone().multiply(turn(X,-swing)).multiply(turn(Z,side*out))
    .multiply(turn(Y,-side*(.17+.12*move*drive)))
  const level=turn(Z,-side*PI*.25)
  const lower=axis.clone().multiply(turn(X,-bend))
  const hand=lower.clone().multiply(turn(Y,-side*(.52+.104*pulse)))
    .multiply(turn(X,.13-.105*sin(t*3.74-side)+.072*move*side*sin(phase-.6)))
    .multiply(turn(Z,-side*(.12+.089*rock)))
  const rest=turn(X,.436).multiply(level)
  clavicle.slerp(chest.clone().multiply(turn(Z,side*(.14*out-.041))),weight)
  upper.slerp(axis.multiply(level),weight)
  fore.slerp(lower.multiply(rest),weight)
  wrist.slerp(hand.multiply(rest),weight)
  return weight
}
