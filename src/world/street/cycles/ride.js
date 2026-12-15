import {Matrix4,Vector3} from 'three'
import {frame,rear,front,drive,bars,coat,head,scarf,thigh,ponytail,lids,
  sides,radius,axle,pedal,texels,dyes,crankX,crankY,throwR} from './cut.js'

const {sin,cos,sqrt,hypot,atan2}=Math
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
function smooth(v){v=clamp(v,0,1);return v*v*(3-2*v)}
const root=new Matrix4(),turn=new Matrix4(),sway=new Matrix4(),temp=new Matrix4()
const point=new Vector3(),hand=new Vector3()
const joint=new Matrix4(),aim=new Matrix4(),neck=new Matrix4()

function limb(bone,a,x,y,z,dx,dy,dz,length){
  const flat=hypot(dx,dy),k=hypot(flat,dz)/length
  joint.makeRotationZ(atan2(dx,-dy)).multiply(aim.makeRotationX(-atan2(dz,flat)))
  joint.scale(point.set(1,k,1)).setPosition(x,y,z)
  bone(a,joint)
}

function arm(bone,d,s,n){
  point.set(d.shoulderX,d.shoulderY-.016,d.shoulder*s).applyMatrix4(sway)
  hand.set(d.reach+.006,d.bar+.012,.217*s).applyMatrix4(turn)
  const {x,y,z}=point,dx=hand.x-x,dy=hand.y-y,dz=hand.z-z,l=hypot(dx,dy)
  const bend=sqrt(Math.max(.001,.295**2-.25*l*l))/l
  const ex=.472*dx+dy*bend,ey=.472*dy-dx*bend,ez=dz*.58+.016*s
  limb(bone,n+3,x,y,z,ex,ey,ez,.29)
  limb(bone,n+4,x+ex,y+ey,z+ez,dx-ex,dy-ey,dz-ez,.312)
}

function leg(bone,phase,s,n,foot){
  const c=cos(phase),q=sin(phase),pitch=-.131+.157*q*s-.071*c*s
  const u=crankX+s*c*throwR,v=crankY+s*q*throwR
  joint.makeRotationZ(pitch).setPosition(u,v,.137*s)
  const down=s>0?foot:0
  const z=.137*s+smooth(down*2.46)*.159
  if(s>0)bone(pedal,joint)
  if(down>0){
    const drop=smooth((down-.28)/.72)
    joint.makeRotationZ(pitch*(1-down)).setPosition(
      u+(.068-u)*down,v+(.007-v)*drop+.012*sin(Math.PI*down),z)
  }
  bone(n+2,joint)
  point.set(-.099,.084,0).applyMatrix4(joint)
  // Locate the knee at the forward intersection of the two leg arcs.
  const x=-.222+.139*foot,y=1.046-.084*foot,hip=.089*s+.028*foot
  const dx=point.x-x,dy=point.y-y,l=hypot(dx,dy)
  const h=sqrt(Math.max(.001,.443**2-.25*l*l))/l
  const kx=.5*dx-dy*h,ky=.5*dy+dx*h,kz=(.137-.024*s*q)*s+.101*down
  limb(bone,n,x,y,hip,kx,ky,kz-hip,.443)
  limb(bone,n+1,x+kx,y+ky,kz,dx-kx,dy-ky,z-kz,.443)
}

// The pose strip stores three rows of each affine transform followed
// by the nine local dyes. Only this strip changes while riding.
export function pose(a,t,data){
  const d=a.design,base=a.id*texels*4,rest=a.foot
  function bone(id,transform,parent){
    const m=temp.copy(transform)
    if(parent)m.premultiply(parent)
    m.premultiply(root)
    const e=m.elements
    for(let i=0,k=base+id*12;i<3;i++){
      data[k++]=e[i];data[k++]=e[4+i];data[k++]=e[8+i];data[k++]=e[12+i]
    }
  }
  root.makeRotationY(a.yaw).multiply(joint.makeRotationX(a.bank))
    .scale(point.setScalar(a.scale)).setPosition(a.x,a.ground,a.z)
  bone(frame,joint.identity())
  bone(rear,joint.makeRotationZ(a.wheel).setPosition(-axle,radius,0))
  bone(drive,joint.makeRotationZ(a.pedal).setPosition(crankX,crankY,0))
  turn.makeRotationY(a.steer).setPosition(.412*(1-cos(a.steer)),0,.412*sin(a.steer))
  bone(bars,turn)
  bone(front,joint.makeRotationZ(a.wheel+1.57).setPosition(axle,radius,0),turn)
  const breath=sin(t*1.74+a.seed),push=sin(a.pedal)
  sway.makeRotationX(.039*push).multiply(joint.makeRotationZ(.014*breath+.011*cos(a.pedal*2)+.158*rest))
  sway.setPosition(point.set(.222,-1.046,0).applyMatrix4(sway)
    .add(hand.set(-.222+.139*rest,1.046-.084*rest,.028*rest)))
  bone(coat,sway)
  const gaze=(.31*smooth((sin(t*.679+a.seed)-.74)*3.84)+.038*sin(a.seed+t*1.482))*a.dir+a.look
  neck.makeRotationY(gaze+.29*rest*sin(t*1.04)).multiply(aim.makeRotationZ(-.061+.034*breath+.008*push-.151*rest))
  neck.setPosition(d.shoulderX+.047,d.shoulderY+.004,0).premultiply(sway)
  bone(head,neck)
  const blink=(t+1.71+.149*a.seed)%(3.84+a.id*.183)
  const height=.11+.89*smooth(Math.abs(blink-.099)/.094)
  bone(lids,joint.makeScale(1,height,1).setPosition(0,.15*(1-height),0),neck)
  if(d.tail){
    joint.makeRotationX(.139*sin(4.14*t+a.seed))
      .multiply(aim.makeRotationZ(.09*push+.052*breath-.258*(1-rest)))
    joint.setPosition(point.set(.094,-.154,0).applyMatrix4(joint).add(hand.set(-.094,.154,0)))
    bone(ponytail,joint,neck)
  }
  joint.makeRotationY(.174*sin(a.seed+t*3.7)).multiply(aim.makeRotationZ(.089*sin(7.6*t+a.seed)+.703*rest))
  bone(scarf,joint.setPosition(d.shoulderX-.07,d.shoulderY+.029,-.014),sway)
  for(const s of sides){
    leg(bone,a.pedal,s,thigh(s),rest)
    arm(bone,d,s,thigh(s))
  }
  for(let i=0;i<a.colors.length;i++){
    const c=a.colors[i],k=base+(dyes+i)*4
    data[k]=(c>>16)/255;data[k+1]=((c>>8)&255)/255;data[k+2]=(c&255)/255
  }
}
