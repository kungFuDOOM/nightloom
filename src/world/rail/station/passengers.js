import { cast, palette } from '../../sidewalk/wardrobe.js'
import { period, stationTime } from '../route.js'
import { rise } from './stairs.js'
import { staircase, climb, stepPose } from './walk.js'

const {start,dz,ground}=rise
const end=start+staircase
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=t=>(t=clamp(t),t*t*(3-2*t))

// Cut each right angle with a little quadratic turn. Measure the curve so
// the walker keeps a steady stride between the gate and the carriage.
function arc(points) {
  const path=[]
  let length=0
  function add(x,z) {
    const last=path[path.length-1]
    if(last)length+=Math.hypot(x-last.x,z-last.z)
    path.push({x,z,length})
  }
  add(...points[0])
  for(let i=1;i<points.length-1;i++) {
    const [x,z]=points[i],[a,b]=points[i-1],[c,d]=points[i+1]
    const l=Math.hypot(a-x,b-z), r=Math.hypot(c-x,d-z)
    const radius=Math.min(.644,.48*l,.48*r)
    for(let j=0;j<=8;j++) {
      const u=j/8, v=1-u
      add(x+radius*((a-x)*v*v/l+(c-x)*u*u/r),z+radius*((b-z)*v*v/l+(d-z)*u*u/r))
    }
  }
  add(...points[points.length-1])
  for(let i=0;i<path.length;i++) {
    const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)]
    path[i].yaw=Math.atan2(b.x-a.x,b.z-a.z)
  }
  return {length,path}
}

function walk(a,curve,progress,y) {
  const {length,path}=curve,l=length*clamp(progress)
  let k=1
  while(k+1<path.length&&path[k].length<l)k++
  const p=path[k-1],q=path[k],f=(l-p.length)/(q.length-p.length)
  a.x=p.x+f*(q.x-p.x)
  a.z=p.z+f*(q.z-p.z)
  const turn=q.yaw-p.yaw
  a.yaw=p.yaw+f*Math.atan2(Math.sin(turn),Math.cos(turn))
  a.stride=length/(a.scale*Math.max(1,Math.round(length/(a.scale*1.14))))
  const cycles=l/(a.scale*a.stride)
  a.phase=cycles-Math.floor(cycles)
  a.steep=0
  a.floor=y
  a.noShadow=a.z>7.52&&y!==ground
  // Ease into the lower posture before crossing the first or last riser.
  if(a.z>9.4 && ((a.x<=start&&a.x>start-.27) || (a.x>=end&&a.x<end+.27))) {
    const phase=a.phase, stride=a.stride
    climb(a,a.x,Math.sign(Math.sin(a.yaw)))
    a.phase=phase
    a.stride+= (stride-a.stride)*(1-a.steep)
  }
}

// Alight through the left doorway and enter through the right. Separate
// lanes on the stairs let the next arriving wave pass without a collision.
const down=dz-.375, up=dz+.375
const pavement=arc([[start,down],[-14.66,down],[-14.66,up],[start,up]])
function journey(line,i) {
  const offset=line ? 0 : .1
  const out=i===1?2.3+offset:6.9+offset
  const into=i===2?11.7-offset:16.3-offset
  const leave=arc([[out,3.078],[out,5.027],[10.517,5.027],[10.517,down],[end,down]])
  const enter=arc([[end,up],[11.293,up],[11.293,5.059],[into,5.059],[into,3.078]])
  const startTime=2.11+.317*i+.26*line
  const duration=2*period+13.987-.234*i-startTime
  const length=leave.length+enter.length+pavement.length
  const speed=1.29+i*.054
  const flight=(duration-length/speed)*.5
  function place(a,t) {
    if(t<0 || t>duration)return false
    if(t<leave.length/speed)walk(a,leave,t*speed/leave.length,0)
    else if(t>duration-enter.length/speed)walk(a,enter,1-(duration-t)*speed/enter.length,0)
    else {
      const elapsed=t-leave.length/speed
      if(elapsed>=flight && elapsed<flight+pavement.length/speed)
        walk(a,pavement,(elapsed-flight)*speed/pavement.length,ground)
      else {
        const direction=elapsed<flight?-1:1
        a.x=direction<0?end-elapsed/flight*staircase:start+(elapsed-flight-pavement.length/speed)/flight*staircase
        a.z=direction<0?down:up
        a.yaw=Math.PI*.5*direction
        climb(a,a.x,direction)
      }
    }
    return true
  }
  return {place,startTime}
}

const styles=[[1,11,21],[8,0,13],[9,23,5],[3,25,7]]
export function passengers(ctx,S,id,d,deck,track,minZ,maxZ,shadow) {
  const line=d>0?0:1, clock=stationTime(S,line)
  const riders=styles[id*2+line].map((design,i)=>{
    const {place,startTime}=journey(line,i)
    const arrival=clock+i*period+startTime
    const actor={design,role:'walk',scale:cast[design].height,side:d,seed:(design*6.71)%16,
      dyes:palette(design,(line+i+id)%4),aside:0,glance:0,minZ,maxZ,
      afterPose(a,t,bones) {
        stepPose(a,t,bones)
        shadow(a,bones)
      }}
    return {place,arrival,actor}
  })
  const guests=ctx.sidewalkGuests??=[]
  guests.push((t,dt,camera,player,visible)=>{
    const eye=camera.position
    if(Math.abs(eye.x-S)>147 || Math.abs(eye.z-track)>143 || eye.y>129)return
    for(const {place,arrival,actor:a} of riders) {
      const age=t-arrival
      if(!place(a,age-3*period*Math.floor(age/(3*period))))continue
      const opening=smooth((a.z-3.182)*3.61)
      const onSidewalk=a.floor===ground
      a.minZ=onSidewalk?track+d*(d>0?9:13):minZ
      a.maxZ=onSidewalk?track+d*(d>0?13:9):maxZ
      a.x=S+d*a.x
      a.z=track+d*a.z
      a.y=deck+a.floor
      a.yaw+=line*Math.PI
      const dx=player.x-a.x,dz=player.z-a.z
      const gap=Math.hypot(dx,dz,Math.max(0,Math.abs(player.y-a.y)-1.376))
      a.glance=.47*smooth((3.7-gap)*.47)*Math.tanh(dx*Math.cos(a.yaw)-dz*Math.sin(a.yaw))
      a.alpha=opening*smooth((gap-.23)*2.86)
      if(a.alpha>.01)visible.push(a)
    }
  })
}
