import {grid,walkY,asphalt,bikeway} from '../map.js'
import {phase} from '../fleet.js'
import {riders} from './people.js'
import {radius,sides,axle} from './cut.js'

const {sin,cos,abs}=Math
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
function smooth(v){v=clamp(v,0,1);return v*v*(3-2*v)}
function mod(a,b){return a-b*Math.floor(a/b)}

const foundations=[-83,114,169]
const craneDistance=x=>Math.min(abs(x-foundations[0]),abs(x-foundations[1]),abs(x-foundations[2]))
const rampLength=9.23,divisions=32
const curve=t=>t*t*t*(10+t*(-15+6*t))

// Allow for the extra length of each S bend when turning the wheels.
// A single half-bend tabulation serves both approaches to all three piers.
function path(dir){
  const straight=dir>0?-130.65:-131.949,edge=-133.847+.383*dir
  const extra=[0]
  for(let i=1;i<=divisions;i++){
    const dz=(edge-straight)*(curve(i/divisions)-curve((i-1)/divisions))
    const dx=rampLength/divisions
    extra.push(extra[i-1]+Math.hypot(dx,dz)-dx)
  }
  function turn(x){
    if(x<=0)return 0
    if(x>=rampLength)return extra[divisions]
    const u=x/rampLength*divisions,i=Math.floor(u)
    return extra[i]+(u-i)*(extra[i+1]-extra[i])
  }
  function drift(x){
    let sum=0
    for(const base of foundations)sum+=turn(x-base+14)+turn(x-base-14+rampLength)
    return sum
  }
  return {straight,edge,drift}
}
const inland=path(1),riverside=path(-1)

function commuter(id,dir,seed,alternate){
  const design=riders[id]
  return {
    id,dir,seed,design,colors:alternate?design.second:design.first,
    scale:[.975,1.034,1.03,.981,.954,1.044,.996][id]*(alternate ? .988 : 1),
    street:0,ground:walkY,foot:0
  }
}

// Repeated cuts of clothing in each direction are several blocks apart.
// The same pose strip can also serve the two inland routes, neither of
// which is visible at the same time as another route.
export function departures(borough){
  const {avenues,crossings,left,right}=grid(borough)
  const runs=[
    [-14.2,0,1],[208,1,1],[-232,2,1],[419,3,1],
    [25.4,4,-1],[-323,5,-1],[283,6,-1]
  ]
  if(borough)runs.push(
    [-900,0,1],[-655,1,1],[-450,3,1],[712,2,1],
    [-800,4,-1],[-557,6,-1],[559,5,-1],[811,6,-1]
  )
  const list=runs.map(([x,id,dir],i)=>({
    ...commuter(id,dir,i*13.384+.491,i>=7),start:left+4,length:right-left-8,
    offset:x,speed:dir>0?4.38:4.09,path:dir>0?inland:riverside
  }))
  const groups=borough?[0,4,7,11,14,18,21]:[0,4,7]
  for(const street of crossings.filter(bikeway))for(const dir of sides){
    const stops=dir===1?[...avenues]:[...avenues].reverse()
    stops.unshift(stops[0]-dir*82)
    const green=stops.map(x=>phase(x,street,false))
    const ids=dir===1?[0,1,2,3,0,1,2]:[6,5,4,6,5,4,5]
    for(const [i,slot] of groups.entries()){
      const seed=1.459*slot+street*dir
      list.push({
        ...commuter(ids[i],dir,seed,(i%2===0)===(street===405)),street,ground:asphalt,
        stops,green,slot:slot+(street===405?1:3)+(dir===1?0:2),
        speed:4.494+.325*cos(seed),delay:1.36+.702*sin(seed)
      })
    }
  }
  return list
}

function lane(a,x){
  const wander=.053*sin(.164*x+a.seed)+.028*sin(.421*x+a.seed*3)
  if(a.street)return a.street+4.73*a.dir+wander
  const bend=curve(clamp((14-craneDistance(x))/rampLength,0,1))
  return (a.path.straight+wander)*(1-bend)+a.path.edge*bend
}

// Integral of a constant-speed run with equal acceleration and braking
// intervals. It closes exactly at the end of a block or a pedal stroke.
function elapsed(q,duration,ramp){
  return q<ramp ? .5*q*q/ramp : q<duration-ramp ? q-ramp*.5 :
    q<duration ? duration-ramp-.5*(duration-q)**2/ramp : duration-ramp
}

function waterfront(a,t){
  const {dir,offset,start,length,speed,seed,scale}=a
  const distance=t*speed+.71*sin(.293*t+seed)
  a.x=start+mod(offset+distance*dir-start,length)
  a.wheel=-(distance+dir*a.path.drift(a.x))/(radius*scale)
  // Move the crank in runs with a moment of freewheeling on each lap.
  const period=9.73+a.id*.669,run=period-1.173
  const clock=t+seed,beat=mod(clock,period)
  const cycle=clock-beat+period*elapsed(beat,run,.46)/(run-.46)
  a.pedal=-cycle*speed/(radius*scale*(2.337+.061*a.id))+seed
}

function avenue(a,t){
  const {stops,green,slot,delay,speed,scale,dir}=a
  const cycle=Math.floor(t/30),eps=t-30*cycle
  let i=mod(slot+cycle,stops.length)
  const next=(i+1)%stops.length
  let q=eps+green[i]-delay
  if(eps+green[next]>=30+delay){
    i=next
    q=eps+green[i]-30-delay
  }
  // The signal at the far end of the block can already be green before
  // the global cycle wraps. One integral always covers exactly 82 metres.
  const ramp=2.86,duration=82/speed+ramp
  const distance=speed*elapsed(q,duration,ramp)
  a.x=stops[i]+dir*(distance-15.73)
  a.wheel=-a.x*dir/(radius*scale)
  // Stop in the same gear, with the crank poised to push off and the
  // curb-side shoe on the pavement. The other shoe stays on its pedal.
  a.pedal=1.31-distance*(14+a.id%3)*2*Math.PI/82
  a.foot=1-smooth(Math.min(q,duration-q)/.823)
}

function avoid(a,p,z){
  const gap=p.z-z,dir=a.dir
  if(a.street){
    const side=gap*dir>-.126?-dir:dir
    return side*clamp(.812+side*gap,0,.831)*(1-a.foot)
  }
  // Keep the two streams separated even when they pass a pedestrian
  // simultaneously. Both riders make the same decision about the gap.
  const left=-132.403,right=-130.16,space=.716
  const ease=smooth((craneDistance(a.x)-13.64)*.29)
  if(p.z>right-space)return Math.min(0,p.z-space-(dir<0 ? .803 : 0)-z)*ease
  if(p.z<left+space)return Math.max(0,p.z+space+(dir>0 ? .803 : 0)-z)*ease
  return dir>0?Math.max(0,p.z+space-z)*ease:Math.min(0,p.z-space-z)*ease
}

export function travel(a,t,p,dt=0){
  if(a.street)avenue(a,t)
  else waterfront(a,t)
  const x=a.x,z=lane(a,x),dir=a.dir
  const gap=p.z-z,along=p.x-x
  let step=0
  if(p.y<a.ground+1.97&&p.y>a.ground-1.2&&abs(gap)<1.61&&abs(along)<5.7){
    step=avoid(a,p,z)*smooth((a.ground+1.97-p.y)*2.4)
  }
  // If someone changes direction in front of a rider, give the rider
  // time to steer through the change of side. Reset on cuts and seeks.
  const delta=t-a.last
  if(delta>=0&&delta<.142&&(dt>0||delta===0&&t>0)){
    const limit=delta*2.32
    step=clamp(step,a.aside-limit,a.aside+limit)
    if(!a.street&&craneDistance(x)<13.64)step=0
  }
  a.last=t
  a.aside=step
  const before=lane(a,x-.54)+step*smooth((5.7-abs(along+.54))*.23)
  const after=lane(a,x+.54)+step*smooth((5.7-abs(along-.54))*.23)
  a.z=z+step*smooth((5.7-abs(along))*.23)
  const slope=(after-before)/1.08
  const curvature=(before+after-2*a.z)/(.54**2*(1+slope*slope)**1.5)*dir
  a.yaw=(dir<0?Math.PI:0)-Math.atan(slope)
  // Stay more upright when banking toward an oncoming rider at a crane.
  const lean=!a.street&&craneDistance(x)<14 ? clamp(curvature*1.34,-.076,.15) : clamp(curvature*1.93,-.168,.168)
  a.bank=(.012*sin(a.pedal)+lean)*(1-a.foot)+a.foot*.027
  a.steer=clamp(-curvature*axle*2,-.207,.207)+a.foot*.036
  a.look=step*dir*.39*smooth((3.92-abs(along))*.33)
}
