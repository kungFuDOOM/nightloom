import {rng} from '../../batch.js'
import {ink,mix,pick,sides,tau,casing,flat,panel,wire,stroke,iron,steel,pitch,brass,
  rust,glint} from '../../borough/attic/common.js'

const stripe=ink(0xc37443,'paint')
const oxide=ink(0x6d514e,'iron')

// The main run and the two turned ends share a section. Tuck the
// terminals into zinc flashings where they penetrate the membrane.
function elbow(b,x,h,z,r,side,metal) {
  const bend=r*1.31
  const point=(i,a)=>{
    const v=r*Math.sin(tau*i/8), t=bend+r*Math.cos(tau*i/8)
    return [x+side*t*Math.sin(a),h-bend+t*Math.cos(a),z+v]
  }
  for (let step=0;step<3;step++) {
    const a=step*Math.PI/6,c=a+Math.PI/6
    for (let i=0;i<8;i++) {
      b.quad(point(i,a),point(i+1,a),point(i+1,c),point(i,c),metal)
    }
  }
  b.rod([x+side*bend,.089,z],[x+side*bend,h-bend,z],r,metal,8,r,false)
}

function jacket(b,x,y,z,length,r,depth,mat) {
  b.rod([x-length*.5,y,z],[x+length*.5,y,z],r+depth,mat,8,r+depth,false)
}

function run(b,r,j,range,radius,z,w,h,metal,small) {
  const bend=radius*1.31, a=w*.5-radius*2.31
  const pad=radius*2.34
  if (range===135) {
    b.rod([-a,h,z],[a,h,z],radius,metal,8,radius,false)
    for (const s of sides) {
      elbow(b,s*a,h,z,radius,s,metal)
      casing(b,s*(a+bend),0,z,pad,.152,pad,iron)
    }
    flat(b,0,.057,z,2*a+pad,pad,r.shade)
    return
  }
  if (range===68) {
    for (const s of sides) {
      const x=s*(a+bend)
      b.rod([x,.142,z],[x,.254,z],radius*1.11,steel,8,radius*1.062,false)
      jacket(b,s*a,h,z,.099,radius,.017,steel)
      jacket(b,s*(a-.051),h,z,.037,radius,.033,iron)
      const u=s*a*.53
      casing(b,u,0,z,.156,h-.071,pad,oxide)
      jacket(b,u,h,z,.098,radius,.024,iron)
    }
    return
  }
  for (const s of sides) {
    const u=s*a*.53
    const x=s*(a+bend)
    const y=h+radius*.7
    const v=z+radius*.714
    flat(b,u,h+radius+.031,z,.082,.107,glint)
    panel(b,x,.107,z+pad*.5+.013,.172,.036,steel)
    const seam=[s*a*.967,y,v]
    stroke(b,[0,y,v],seam,0,.024,.015,steel)
    b.tri(seam,[s*(a-.146),y,v],[s*(a-.069),y-radius*.42,v+radius*.19],rust)
  }
  if (!small) {
    jacket(b,-.319,h,z,.181,radius,.012,stripe)
    jacket(b,-.139,h,z,.061,radius,.012,brass)
    b.rod([.16,h+radius*.91,z],[.16,h+radius+.132,z],.061,iron,6,.06,false)
    b.rod([.16,h+radius+.118,z],[.16,h+radius+.156,z],.084,brass,7)
    wire(b,[.152,h+radius+.123,z],[.29,h+radius+.143,z],.031,oxide)
  }
}

export function steam(b,r,j,range) {
  if (range>135) return
  const random=rng(j.seed ^ 0xca418)
  const metal=ink(mix(r.m.accent,pick(random,[0x88929d,0x747f85,0x8a8084,0x39707a,0x9a7763]),.81),'zinc')
  const main=j.radius
  run(b,r,j,range,main,j.twin?-.361:0,j.w,j.h-main,metal,false)
  if (j.twin) run(b,r,j,range,.218,.331,j.w-.42,.608,iron,true)
}

// The return pipe on the blind end of an air handler bends out of the
// louvred screen into the clipped service riser.
export function intake(b,j,range,trim) {
  const {w,d,h}=j
  b.push(-w*.5,0,0,-Math.PI*.5)
  if (range===135) {
    panel(b,0,h*.539,.031,d*.729,h*.616,trim)
    panel(b,0,h*.552,.073,d*.637,h*.49,pitch)
    for (let i=0;i<4;i++) panel(b,0,h*(.387+i*.106),.096,d*.583,.054,steel)
    for (const s of sides) {
      const x=s*d*.326, y=h*(s===1?.75:.54)
      wire(b,[x,y,.03],[x,y,.219],.163,oxide)
      wire(b,[x,y,.212],[x,0,.212],.158,oxide)
    }
  } else if (range===68) {
    for (const s of sides) {
      const x=s*d*.326,y=h*(s===1?.75:.54)
      const p=[x,y-.079,.217]
      b.rod([x,y,0],[x,y,.163],.081,trim,6,.081,false)
      b.rod([x,y,.147],p,.081,trim,6)
      b.rod(p,[x,.081,.217],.081,trim,6,.081,false)
      b.rod([x,.186,.217],[x,.257,.217],.116,brass,6)
      casing(b,x,0,.206,.331,.143,.275,pitch)
    }
  } else if (range===40) {
    for (const s of sides) {
      const x=s*d*.326,y=h*(s===1?.75:.54)
      b.box(x,y-.211,.143,.228,.054,.342,steel)
      panel(b,x,y-.213,.332,.04,.038,rust)
      panel(b,s*d*.21,h*.857,.052,.286,.053,brass)
    }
  }
  b.pop()
}
