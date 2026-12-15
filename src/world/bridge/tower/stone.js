import { octagon, lancetPoint } from './structure.js'

const both=[-1,1]
const piers=[-18.65,0,18.65]
const stone = color => ({kind:'stone',color})
const mortar=stone(0x433343), ash=stone(0x574558), spall=stone(0x926556)
const arris=stone(0xcd946d), glint=stone(0xf3b478), soot=stone(0x43313d)

function mix(a,b,t) {
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
}

// The blockwork follows the narrow taper of the shaft. A broken arris
// catches the light beneath a joint. Leave the glazed returns mostly
// clear so the reflected colour down the inside of the arch survives.
function bonds(h,random,x,w,lo,hi,n,start,end) {
  function ring(j,offset) {
    const e=start+(end-start)*j/n
    const y=lo+(hi-lo)*j/n
    return octagon(x,y,w+2*(e+offset),5.9+2*(e+offset),.55+e*.24)
  }
  for (let i=0;i<n;i++) {
    const lower=ring(i,.023), top=ring(i+1,.023)
    for (let j=0;j<8;j++) {
      if (lo>33 && j%2===1) continue
      const next=(j+1)%8, broad=j%2===0
      const face=(u,v) => mix(mix(lower[j],lower[next],u),mix(top[j],top[next],u),v)
      const gap=.02+.035*random()
      h.quad(face(0,1-gap),face(1,.965),top[next],top[j],j===2 ? spall : mortar)
      if (!broad) continue
      const returning=j===2 || j===6
      const joint=(i%2 ? .316 : .615)+.19*(random()-.5)
      const tone=returning ? ash : mortar
      h.quad(face(joint,0),face(joint+.009,0),face(joint+.006,1-gap),
        face(joint-.002,1-gap),tone)
      if (random()>.38) {
        const a=.12*random(), d=Math.min(.985,joint+.14+random()*.33)
        h.tri(face(a,.039),face(d,.006),face(joint,.014+random()*.027),
          j===2 ? glint : arris)
      }
      if (!returning && random()>.65) {
        const u=joint+.05*random(), v=.032+random()*.052
        h.quad(face(u,.96),face(u+v,.964),face(u+v*.53,.62),face(u+.003,.31),
          j===0 ? soot : spall)
      }
      if (random()>.62) {
        const u=.08+.72*random()
        h.tri(face(u,.96),face(u+.074,.96),face(u+.045,.893),
          returning ? spall : tone)
      }
    }
  }
}

function blocks(h,random,side,sign) {
  const z = y => 7.429-(y+18.8)*.0673
  for (let i=0;i<19;i++) {
    const y=-18.8+i*1.251, end=y+1.213
    const first=4.36-.086*i, last=14.36+.086*i
    const pt = (x,y,offset=0) => [sign*x,y,side*(z(y)+offset)]
    let a=first
    for (let j=0;a<last-.14 && j<9;j++) {
      const b = Math.min(last,a+1.52+random()*2.24)
      const k=(.79+.19*random())*(i<3 ? .83 : 1)
      const hue=i>7 ? [k*.47,k*.356,k*.37] : [k*.407,k*.323,k*.368]
      h.quad(pt(a,y),pt(b,y),pt(b,end),pt(a,end),stone(hue))
      if (random()>.54) {
        const q=a+(b-a)*random()
        h.tri(pt(q,y,.017),pt(b,y,.017),pt(q,.027+y,.017),spall)
      }
      if (random()>.66) {
        const q=a+(b-a)*.44*random()
        h.quad(pt(q,end,.024),pt(q+.21,end,.024),
          pt(q+.086,end-.81,.024),pt(q+.032,end-.5,.024),ash)
      }
      a=b+.042
    }
  }
  // Mark the salt wash below the ledge on the whole battered face.
  for (let j=0;j<27;j++) {
    const u=.08+j*.72, v=-21.46-.44*random()
    const width=.12+random()*.49
    h.quad([sign*u,v,side*9.437],[sign*(u+width),v-.034,side*9.437],
      [sign*(u+width*.92),-22.22,side*9.437],[sign*(u+.02),-22.22,side*9.437],j%3 ? ash : mortar)
  }
}

function fender(h,random,x,sign) {
  for (let i=0;i<18;i++) {
    const y=-18.99+i*1.311
    const drop=t=> t < -8.5 ? 2-.96*(t+19)/10.5 : 1.04-.68*(t+8.5)/13.5
    const face=(u,j) => {
      const v=y+j*1.311, e=drop(v)
      return [x+u*(1.7+.76*e),v,sign*(5.936+e)]
    }
    h.quad(face(-1,.961),face(1,.963),face(1,1),face(-1,1),mortar)
    const u=(i%2 ? -.31 : .23)+.27*(random()-.5)
    h.quad(face(u-.012,0),face(u+.012,0),face(u+.008,.96),face(u-.008,.96),mortar)
    if (i%3===1) h.tri(face(-.86,.011),face(.57,.037),face(.32,.076),spall)
    if (random()>.57) h.quad(face(u,.955),face(u+.092,.96),face(u+.053,.66),face(u+.023,.39),ash)
  }
}

// Joints turn around the intrados as well as running radially through the
// archivolt. The two centre stones have deep sides, visible from below.
function arch(h,x) {
  for (const side of both) {
    const arc=(t,r,z) => lancetPoint(x,side,t,r,z)
    for (let j=1;j<11;j++) {
      const t=j/11, a=t-.0018, b=t+.0016
      h.quad(arc(a,-.033,-2.28),arc(b,-.033,-2.28),arc(b,-.033,2.28),
        arc(a,-.033,2.28),side<0 ? spall : mortar)
      for (const sign of both) {
        h.quad(arc(a,.91,sign*2.974),arc(b,.91,sign*2.974),arc(b,1.59,sign*2.974),
          arc(a,1.59,sign*2.974),mortar)
        if (j%3!==0) {
          const z=sign*2.978
          h.tri(arc(b,.92,z),arc(b+.004,.96,z),arc(b,1.53,z),arris)
        }
      }
    }
  }
  for (const sign of both) {
    const front=3.26*sign, back=2.56*sign
    for (const side of both) {
      h.quad([side*.43+x,44.53,front],[side*.43+x,44.53,back],
        [side*.88+x,46.67,back],[side*.88+x,46.67,front],spall)
    }
    h.quad([x-.43,44.53,front],[x-.43,44.53,back],[x+.43,44.53,back],[x+.43,44.53,front],ash)
    h.box(x,46.26,sign*3.284,1.41,.095,.187,arris)
    // The narrow panels above each opening are inset between the beds.
    for (const y of [49.64,50.62]) h.box(x,y,sign*3.193,10.1,.086,.141,mortar)
    for (let j=-3;j<=3;j++) {
      const a=x+j*1.48, z=sign*3.22
      h.quad([a-.023,49.67,z],[a+.021,49.67,z],[a+.027,50.6,z],[a-.02,50.6,z],ash)
    }
  }
}

export function masonryDetail(h,plan,random) {
  h.push(plan)
  for (const x of piers) {
    const w=x===0 ? 5.5 : 5
    bonds(h,random,x,w,15.53,32.83,22,.25,0)
    bonds(h,random,x,w,34.35,45.97,14,0,.04)
    for (const side of both) fender(h,random,x,side)
  }
  for (const side of both) {
    for (const sign of both) blocks(h,random,side,sign)
    arch(h,side*9.45)
  }
  h.pop()
}
