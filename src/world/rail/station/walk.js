import { Quaternion, Vector3 } from 'three'
import { ankleY, hipY, thigh } from '../../sidewalk/pattern.js'
import { cast } from '../../sidewalk/wardrobe.js'
import { rise } from './stairs.js'

const {start,ground,dx,steps,h,landingWidth}=rise
const run=dx*steps
export const staircase=run*3+landingWidth*2
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=t=>(t=clamp(t),t*t*(3-2*t))
const hip=new Vector3(),knee=new Vector3(),ankle=new Vector3()
const axis=new Vector3(),pole=new Vector3(),pivot=new Vector3()
const down=new Vector3(0,-1,0), rotation=new Quaternion()

// Count treads along each of the three runs. The body follows a smooth
// curve between landings. Feet plant on the real top of each step.
function height(x,treads) {
  let y=ground
  for(let i=0;i<3;i++) {
    const u=(x-start-i*(run+landingWidth))/dx
    y+=h*(treads ? Math.ceil(steps*clamp(u/steps)) : steps*clamp((u+.5)/steps))
  }
  return y
}

export function climb(a,x,dir) {
  let phase=0,mix=0
  for(let j=0;j<3;j++) {
    const u=x-start-j*(run+landingWidth)
    phase+=steps*.5*clamp(u/run)
    if(j<2)phase+=2*clamp((u-run)/landingWidth)
    mix=Math.max(mix,smooth((Math.min(u,run-u)+.255)/.287))
  }
  a.ascent=dir
  a.at=x
  a.steep=mix
  a.floor=height(x,false)-.141*mix
  a.phase=dir*phase-Math.floor(dir*phase)
  a.stride=(.67-.18*mix)/a.scale
  a.noShadow=true
}

function limb(bone,x,y,len,from,to) {
  const distance=axis.subVectors(to,from).length()
  rotation.setFromUnitVectors(down,axis.normalize())
  bone.makeRotationFromQuaternion(rotation).scale(pivot.set(1,distance/len,1))
  bone.setPosition(pivot.set(-x,-y,0).applyMatrix4(bone).add(from))
}

// One stride is exactly two treads. Move the uphill foot first and let
// the trailing heel clear the lip, reversing that timing on descent.
export function stepPose(a,t,bones) {
  const {steep,ascent:dir,at,floor,scale}=a
  if(!steep)return
  for(const side of [-1,1]) {
    const i=thigh(side), x=cast[a.design].hip*side
    const phase=(a.phase+(side>0?0:.5))%1
    const start=at+dir*(.25-phase)*2*dx
    const f=clamp((phase-.561)/.439), lift=Math.sin(f*Math.PI)
    const move=dir>0?smooth((f-.19)/.81):smooth(f/.72)
    const adjust=dir>0?smooth(f/.775):smooth((f-.29)/.71)
    const y0=height(start,true),y1=height(start+dir*2*dx,true)
    const y=(y0+(y1-y0)*adjust+.158*lift-floor)/scale
    // A sole is longer than a tread. Let only the downhill end project.
    const offset=dir>0?.211*scale-.11:.11-.076*scale
    const z=((.25-phase+move)*2*dx-offset)/scale
    hip.set(x,hipY,0).applyMatrix4(bones[0])
    ankle.set(x,ankleY,0).applyMatrix4(bones[i+2])
    ankle.lerp(pivot.set(x*.872,ankleY+y,z),steep)
    const distance=axis.subVectors(ankle,hip).length()
    axis.normalize()
    pole.set(.095*side,0,1)
    pole.addScaledVector(axis,-pole.dot(axis)).normalize()
    knee.lerpVectors(hip,ankle,.5)
    knee.addScaledVector(pole,Math.sqrt(Math.max(.003,.445**2-.25*distance**2)))
    limb(bones[i],x,hipY,.445,hip,knee)
    limb(bones[i+1],x,.536,.445,knee,ankle)
    const shoe=bones[i+2]
    shoe.makeRotationX(-.141*lift*dir)
    shoe.setPosition(pivot.set(-x,-ankleY,0).applyMatrix4(shoe).add(ankle))
  }
}
