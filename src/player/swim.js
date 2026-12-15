import * as T from 'three'
import {V, PI, TAU, sin, cos, mix, smooth} from './atelier.js'

// One circuit of the wrist, in the frame of the swimmer, with Y relative
// to the resting surface. Reach, catch, pull under the chest, push past the
// hip, then let the elbow lead the hand out and over the water.
//   phase, outward, height, ahead, clavicle lift / reach, palm, wrist bend
const arc = [
  [0,    .218, .052, .806, 12,20, 34, -4],
  [.092, .207,-.118, .865, 19,24, 31,  7],
  [.196, .174,-.284, .641, 12,23, 28, 14],
  [.304, .088,-.391, .349, -3,18, 20,  6],
  [.408, .129,-.308, .029, -9, 7,  7,-17],
  [.507, .183,-.121,-.153, -8,-8,  3,-23],
  [.589, .236, .018,-.181, -7,-5,  6, -5],
  [.661, .342, .109,-.018,  4, 3, 12,  9],
  [.751, .425, .149, .231, 15, 7, 23, 21],
  [.840, .402, .232, .503, 19,15, 28, 13],
  [.924, .294, .174, .703, 14,18, 37,  5]
]

// Periodic cubic interpolation with real time intervals. Constant speed
// through a control point keeps the wrist travelling on entry and exit.
function follow(u,row) {
  let i=0
  const n=arc.length
  while(i+1<n && arc[i+1][0]<=u) i++
  const a=arc[(i+n-1)%n], b=arc[i], c=arc[(i+1)%n], d=arc[(i+2)%n]
  const gap=(c[0]-b[0])+(i===n-1?1:0)
  const s=(u-b[0])/gap
  const left=gap/(c[0]-a[0]+(c[0]<a[0]?1:0))
  const right=gap/(d[0]-b[0]+(d[0]<b[0]?1:0))
  for(let k=1;k<b.length;k++) {
    const m=left*(c[k]-a[k]), l=right*(d[k]-b[k])
    row[k]=mix(b[k],c[k],s*s*(3-2*s))+s*(1-s)*((1-s)*m-s*l)
  }
}

export function swimming({spine,pelvis,leg,pitch,yaw,roll,arms,clavicle,elbow}) {
  const row=[], face={}
  const toDegrees=180/PI
  let cycle=0, move=0, drive=0
  function stroke(side,u,scull,travel,glide,pulse,turn) {
    follow(u,row)
    const [,out,high,ahead,lift,reach,twist,flex]=row
    const draw=cos(scull), sweep=sin(scull)
    const x=mix(.446+.123*draw,mix(out,.17,glide),travel)
    const y=mix(-.054+.067*sweep+.017*pulse,mix(high,-.049,glide),travel)
    const z=mix(.275-.162*draw+.043*sweep,mix(ahead,.842,glide),travel)
    const raise=mix(2+5*sweep,mix(lift,17,glide),travel)
    const forward=mix(7-8*draw,mix(reach,21,glide),travel)
    const socket=clavicle(side,raise,forward)
    const wrist=V(side*x+.042*turn,y+.72,z)
    const ray=wrist.sub(socket)
    // A soft extension limit keeps a little bend at the reach. The elbow
    // rides outside the wrist on the pull and rises above it on recovery.
    const {upper,fore}=arms[side]
    const full=upper+fore, end=full-.061
    const dist=ray.length()
    const length=Math.max(.163,dist>end ? end+.059*Math.tanh((dist-end)/.059) : dist)
    ray.normalize()
    const crest=sin((u-.496)*TAU)
    const pole=V(side*(.89-.39*crest*travel),mix(-.61,.83+.32*crest,travel),-.96+.87*travel)
    const across=ray.clone().cross(pole).normalize()
    const up=ray.negate()
    const frame=new T.Matrix4().makeBasis(across,up,across.clone().cross(up))
    const axis=new T.Quaternion().setFromRotationMatrix(frame)
    const bend=Math.acos((length*length-upper*upper-fore*fore)/(2*upper*fore))
    axis.multiply(pitch(toDegrees*Math.atan2(fore*sin(bend),upper+fore*cos(bend))))
    elbow(side,axis,bend*toDegrees,.054,mix(31-26*sweep,twist,travel),mix(4+9*sweep,flex,travel))
  }

  return (t,dt,first,v,bank,action)=>{
    const age=action.age
    const speed=Math.hypot(v.x,v.z)
    const go=smooth(.12,1.93,speed)
    const run=smooth(1.4,8.4,speed)
    const shock=smooth(1,25,action.impact||0)
    const glide=shock*(1-smooth(.14,.48,age))
    move=first?go:mix(move,go,1-Math.exp(-dt*6.5))
    drive=first?run:mix(drive,run,1-Math.exp(-dt*6))
    const swim=Math.max(move,glide*.93)
    const cadence=.66+move*(.1+.48*drive)
    const rate=cadence*(1-.85*glide)
    cycle=first ? age*rate+.018 : cycle+dt*rate
    const phase=cycle*TAU
    const sway=sin(phase-.24)
    const twist=sin(phase+.56)
    const pulse=sin(phase*2-.54)
    const recovery=1-glide
    const breathe=swim*recovery*(.5+.5*cos(phase*.5-2.33))**3
    const side=smooth(.26,.94,-sway)
    const peek=breathe*side
    const rollIn=swim*recovery
    const body=-(21+8*drive)*twist*rollIn
    const wave=sin(2.78*t+.34*sin(t*.87))
    const cant=-bank*12+5*sway*(1-swim)
    const pitchHip=mix(13+2*wave,72+6*drive+9*glide,swim)
    const pitchChest=mix(7+5*wave,67+9*drive+3*pulse+11*glide,swim)
    const hip=yaw(4*sway).multiply(roll(cant*.42)).multiply(pitch(pitchHip))
      .multiply(yaw(.48*body))
    const chest=yaw(-4*twist).multiply(roll(cant)).multiply(pitch(pitchChest))
      .multiply(yaw(body))
    const look=mix(-4+3*wave,20+11*drive+3*pulse-13*peek+32*glide,swim)
    const head=yaw(bank*15+47*peek+8*sin(t*1.14)*(1-swim))
      .multiply(pitch(look)).multiply(roll(-22*peek+.18*body))
    const bob=mix(.024*wave+.017*cos(phase),.017*pulse+.025*peek,swim)
    pelvis.set(.019*sway-.05*bank,mix(.332,.607+.037*drive,swim)+bob,
      mix(-.019,-.228,swim))
    spine(hip,chest,head)
    for(const h of [1,-1]) {
      const scull=phase+(h<0?.59:0)
      const u=(cycle+(h<0?.5:0))%1
      const kick=phase*3+(h<0?PI:0)
      const step=phase+(h<0?PI:0)
      const lift=mix(34+20*sin(step),3+(13+5*drive)*sin(kick),swim)
      const flex=mix(56+31*sin(step-.83),17+12*sin(kick-.71),swim)
      leg(h,hip,lift*recovery,mix(22+9*cos(step),4+2*sin(kick),swim),
        mix(26-9*cos(step),4,swim),mix(flex,5,glide),mix(17,39,swim),5*h)
      stroke(h,u,scull,swim,glide,pulse,bank)
    }
    face.aimX=.47*bank+.65*peek+.23*sin(t*1.5)*(1-swim)
    face.aimY=.1+.45*swim-.15*wave
    face.furrow=-.27*swim-.12*drive-.5*glide
    face.drag=body*.019
    face.jolt=.14*wave+.23*pulse*swim
    return face
  }
}
