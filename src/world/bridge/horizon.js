import { Vector3 } from 'three'
import { Batch, rng } from '../batch.js'
import { landmarkAir } from './wires.js'
import { watch } from './visibility.js'

const sides=[-1,1]
const stone={kind:'stone',color:0x68526a}
const concrete={kind:'stone',color:0xa78a7b}
const asphalt={kind:'asphalt',color:0x454155}
const lamp={kind:'light',color:0xffb865,glow:-1.48}
const rust={kind:'iron',color:0xa33f36}
const ember={kind:'iron',color:0xe06a3c}
const oxblood={kind:'iron',color:0x4d2438}
const pewter={kind:'iron',color:0x3b5362}
const sky={kind:'zinc',color:0x839ba1}

// The two crossings frame the last stretch of working water. Distance
// along the diagonal roadway is measured by its -Z projection.
// Their strands share the main bridge's existing filtered line drawing.
function approach(b,wire,toLocal,east) {
  const offset=east?1430:-1370, slope=east ? .2 : -.25
  const yaw=-Math.atan(slope), c=Math.cos(yaw), u=Math.sin(yaw)
  const p=(x,y,s)=>[offset+slope*(s-398)+x*c,y,-s-x*u]
  const box=(x,y,s,w,h,d,color)=>b.box(...p(x,y,s),w,h,d,color,yaw)
  const line=(a,z,...style)=>wire.line(toLocal(p(...a)),toLocal(p(...z)),...style)
  const bulb=(a,...style)=>wire.bulb(toLocal(p(...a)),...style)
  const middle=east?27.6:24.7
  const deck=s=>{
    if (s<135 || s>662) {
      const t=s<135?(135-s)/150:(s-662)/166
      return middle-11-(middle-3)*t*(.55+.45*t)
    }
    return middle-11*((s-398.5)/263.5)**2
  }
  const beam=east?oxblood:pewter, bright=east?0xcf6042:0x8c9fa3
  // Adjoining runs share their end faces. These four sheets follow the
  // camber exactly with no doubled caps at the changes of grade.
  const band=(a,z,h,k,r,depth,color)=>{
    const left=p(-r,h,a), right=p(r,h,a), next=p(r,k,z), end=p(-r,k,z)
    const l=p(-r,h-depth,a), u=p(r,h-depth,a), v=p(r,k-depth,z), e=p(-r,k-depth,z)
    b.quad(left,right,next,end,color)
    b.quad(l,e,v,u,color)
    b.quad(l,left,end,e,color)
    b.quad(u,v,next,right,color)
  }
  const stops=[-15,37,91,135]
  for (let i=1;i<=16;i++) stops.push(135+527*i/16)
  stops.push(709,771,828)
  for (let i=0;i<stops.length-1;i++) {
    const a=stops[i], z=stops[i+1], h=deck(a), k=deck(z)
    band(a,z,h,k,15.5,4,asphalt)
    if (a<135 || a>=662) {
      if (a!==-15) {
        box(0,(h-22)*.5,a,23,h+15,6.5,stone)
        box(0,h-5.8,a,31,4,8.2,concrete)
      }
    } else {
      band(a,z,h-4.9,k-4.9,13.1,2.2,beam)
    }
    for (const sign of sides) {
      const x=15.42*sign
      line([x,h+.7,a],[x,k+.7,z],1.38,0xd59070,.96,.28)
      if (a>=135 && a<662) {
        line([x,h-6.2,a],[x,k-6.2,z],1.64,beam.color)
        line([x,h-6.2,a],[x,(h+k)*.5-2,(a+z)*.5],1.18,bright)
        line([x,(h+k)*.5-2,(a+z)*.5],[x,k-6.2,z],1.18,bright)
        line([x,h+.4,a],[x,h+7.4,a],.49,beam.color)
        line([x,h+7.4,a],[x*.81,h+8.1,a],.52,bright)
        bulb([x*.81,h+7.9,a],.76,0xffbe73,.92)
      }
    }
  }
  box(0,(deck(135)-27.7)*.5,135,34,deck(135)+16.7,10,stone)
  box(0,deck(135)-6.5,135,36,6.2,12,concrete)
  const random=rng(east?170:802)
  for (const sign of sides) for (let i=0;i<12;i++) {
    const x=sign*(i%3?11:6), y=middle-9.8
    wire.glide(toLocal(p(x,y,sign>0?135:662)),toLocal(p(x,y,sign>0?662:135)),
      i%5 ? .69 : .93,i%5?0xffd999:0xea5039,(i+random()*.68)/12)
  }
  return {p,box,line,bulb,deck}
}

// On the blue side of the river a pair of stepped, split steel towers
// supports paired strands. The cable bands alternate dark and sunlit.
function suspension(b,{box,line,bulb,deck}) {
  for (const s of [201,600]) {
    const h=deck(s)
    box(0,-15.2,s,58.3,18.2,21,stone)
    box(0,-6.9,s,56,3.6,18.8,concrete)
    box(0,1.04,s,52,13.1,16.5,stone)
    box(0,7.94,s,54.4,3.6,18.2,concrete)
    for (const y of [h+9,62,94]) {
      box(0,y,s,42.5,y>90?7:3.1,6.45,rust)
      box(0,y+1.78,s,43.2,1.2,7.11,ember)
    }
    for (const sign of sides) {
      const x=22.2*sign
      box(x,55.75,s,8.9,97.3,9.4,rust)
      box(x,105.94,s,7.6,8.2,8.1,ember)
      box(x,112.3,s,4.66,5.1,5.43,rust)
      box(x,111.55,s,7.11,1.22,7.2,oxblood)
      box(x,115.31,s,2.57,1.42,3.1,lamp)
      line([x,115,s],[x,123,s],.93,0x481a38)
      bulb([x,123,s],1.57,0xff4434,1.29,s*.01)
      for (const j of sides) {
        const v=x+3.58*j
        line([v,8,s-4.91],[v,105,s-4.91],1.24,0x4e1f3a)
        line([v,8,s+4.91],[v,105,s+4.91],1.21,0xee904d)
        for (const h of [36,64,88]) {
          const a=[x+j*4.67,h,s-4.2], z=[x+j*4.67,h+16,s+4.2]
          line(a,z,.98,0x581d31)
          line([a[0],a[1],z[2]],[z[0],z[1],a[2]],.86,0xff9660)
        }
      }
      for (const [a,z] of [[h+10,42],[42,61],[64,78],[78,92]]) {
        line([x,a,s],[0,z,s],2.1,0x7b2633,.99,.17)
        line([0,z,s],[-x,z,s],1.34,0x932e34)
      }
      for (const y of [42,62,94,111]) {
        box(x,y,s,10.11,2.21,10.46,oxblood)
        bulb([x+5*sign,y,s],1.21,0xffbf68)
      }
    }
  }
  for (const s of [76,725]) {
    const h=deck(s)
    box(0,(h-19)*.5,s,43,h+18,23,stone)
    for (const sign of sides) {
      box(19.73*sign,h+5,s,8.3,19.2,22,concrete)
      box(19.73*sign,h+14,s,9.8,2.67,24,stone)
    }
  }
  for (const sign of sides) for (const [a,z,n] of [[76,201,11],[201,600,36],[600,725,11]]) {
    function strand(i) {
      const t=i/n, v=a===201?Math.abs(2*t-1):a===76?t:1-t
      const y=a===201?36.45+73.61*v*v:18.67+29.1*v+62.29*v*v
      return [sign*(16.3+5.9*v*v),y,a+(z-a)*t]
    }
    for (let i=0;i<n;i++) {
      const from=strand(i), to=strand(i+1), [x,y,s]=from
      line(from,to,2.37,0x832b31,1,.49,0xba4934,.39)
      if (i===0) continue
      line(from,[sign*15.52,deck(s)+.33,s],.55,0x472538,.91)
      if (!(i%3)) bulb([x,y+1.4,s],.83,0xffb257,.93)
    }
  }
}

// The opposite reach is a pinned through arch. A narrow daylight gap
// separates the deep truss from each cutwater at the springing.
function arch(b,{p,box,line,bulb,deck}) {
  const ends=[181,615], n=32
  for (const s of ends) {
    box(0,-16.1,s,47,16.3,20,stone)
    box(0,-8.02,s,45.6,3.6,17.41,concrete)
    for (const sign of sides) {
      box(18.32*sign,-5.01,s,8.36,5.12,12.3,pewter)
      box(18.32*sign,-2.71,s,8.83,1.68,12.51,sky)
    }
  }
  for (const sign of sides) {
    const near=sign*19.2
    const node=(i,high)=>{
      const t=i/n
      const arch=4*t*(1-t)
      return [near*(1-arch*.123),-3.3+(high?103:84)*arch+(high?3.4:0),181+434*t]
    }
    for (let i=0;i<n;i++) {
      const a=node(i,true), z=node(i+1,true), u=node(i,false), v=node(i+1,false)
      const x=a[0], s=a[2], h=deck(s)
      // Flat painted webs and narrow upper flanges, separately coloured.
      for (const [l,r] of [[a,z],[u,v]]) {
        const edge=(q,b,h)=>p(q[0]+b,q[1]+h,q[2])
        b.quad(edge(l,0,-1.39),edge(l,0,1.39),edge(r,0,1.39),edge(r,0,-1.39),pewter)
        b.quad(edge(l,-1.58,1.39),edge(l,1.58,1.39),edge(r,1.58,1.39),edge(r,-1.58,1.39),sky)
      }
      line(a,z,1.36,0xa9b1b2,.91,.29)
      line(a,u,1.27,0x365268)
      line(i%2?u:a,i%2?z:v,1.31,i%2?0x283a51:0x6e818b)
      if (i%2===0 && i>=4 && i<=28) {
        line(a,[-x,a[1],s],1.31,0x3c5b6e)
        if (i<28) line(a,node(i+2,true).map((q,j)=>j===0?-q:q),.87,0x466174,.86)
      }
      if (i>=1 && u[1]>h+1) {
        line(u,[15.41*sign,h,s],.63,0x25364d)
        if (!(i%4)) line([x-.45*sign,u[1],s],[15*sign-.45*sign,h,s-.67],.37,0xeeb769)
      } else if (i!==0) {
        line(u,[15.41*sign,h-4.87,s],2.08,0x355064)
      }
      if (i%2===0) {
        bulb([x,a[1]+1.57,s],1.23,0xffbf60,1.15)
        if (i%4===0) {
          box(x,a[1]+2,s,1.63,1.47,1.46,lamp)
          line([x,a[1]+1,s],[x,a[1]+4.56,s],.59,0xc1925f)
        }
      }
      if (i===16) {
        box(x,a[1]+3.4,s,3.29,5.56,4.34,pewter)
        bulb([x,a[1]+6.86,s],1.57,0xff5b3b,1.12,1.46)
      }
    }
    for (const s of ends) {
      line([23.71*sign,-11.2,s-9.9],[23.71*sign,-11.2,s+9.9],1.32,0x443746)
      bulb([23.74*sign,-7.38,s],1.26,s<398?0xff6048:0x7ce5de)
    }
  }
}

export function horizons(ctx,wire,frame) {
  const b=new Batch(), inverse=frame.clone().invert(), scratch=new Vector3()
  const local=world=>scratch.fromArray(world).applyMatrix4(inverse).toArray()
  suspension(b,approach(b,wire,local,true))
  arch(b,approach(b,wire,local,false))
  const span=b.build(ctx,{name:'River reaches · steel arch and cable crossing',shadow:false,aerial:landmarkAir})
  span.userData.bridgeReflection=true
  watch(ctx,span)
}
