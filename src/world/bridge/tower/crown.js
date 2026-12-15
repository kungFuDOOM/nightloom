import { Matrix4 } from 'three'

const ink={kind:'iron',color:0x332c3f}
const iron={kind:'iron',color:0x614853}
const bronze={kind:'zinc',color:0xb27a5c}
const rust={kind:'paint',color:0xa45842}
const edge={kind:'stone',color:0xd29a72}
const upper=55.57, lower=54.305
const both=[-1,1]

// Short, oblique stone flights take the surveyor from the lower
// coping to the three high points where the beacons are maintained.
function flight(b,h,site,center,dir) {
  const radius = center ? 2.5 : 2.75
  const rake = new Matrix4().makeShear(0,-site.skew,0,0,0,0)
  b.push(rake)
  h.push(rake)
  for (let j=0;j<6;j++) {
    const far = radius+1.43+j*.324
    const near = j===0 ? radius+.57 : far-.324
    const x = center+dir*(far+near)*.5, z=-x*site.skew
    const v = (6-j)*(upper-lower)/6
    b.box(x,lower+v/2,0,far-near,v,2.36,j%2 ? 0xa67661 : 0xb28269)
    site.deck.solid(x,lower+v/2,z,far-near,v,2.36,'bridge',false)
    h.box(center+dir*(far-.032),lower+v-.023,0,.082,.064,2.38,edge)
    h.box(center+dir*(far+.009),lower+v-.083,0,.027,.044,2.33,iron)
    for (const side of both) {
      h.box(x,lower+v+.034,side*1.133,far-near,.083,.129,iron)
      h.box(x,lower+v+.081,side*1.133,far-near,.021,.109,bronze)
    }
  }
  b.pop()
  h.pop()
}

function lantern(h,site,x) {
  const z=-site.skew*x
  h.push(x,upper,z)
  h.box(0,.046,0,.78,.092,.78,ink)
  h.box(0,.104,0,.62,.063,.62,bronze)
  for (const sign of both) for (const d of both) {
    h.box(.236*sign,.15,.236*d,.077,.078,.077,iron)
  }
  const drum = (a,b,r,c,r1=r) => h.rod([0,a,0],[0,b,0],r,c,8,r1)
  drum(.12,.68,.22,iron,.142)
  drum(.59,.64,.21,rust)
  drum(.663,.785,.302,ink)
  drum(.78,.83,.25,bronze)
  drum(.81,1.185,.195,{kind:'light',color:0xff3423,glow:1.42})
  for (const y of [.914,1.048]) drum(y,y+.026,.205,rust)
  drum(1.18,1.238,.239,iron)
  drum(1.23,1.32,.239,ink,.071)
  for (const sign of both) for (const d of both) {
    h.box(.146*sign,.997,.146*d,.018,.391,.018,ink)
  }
  h.pop()
  site.deck.solid(x,upper+.66,z,.43,1.32,.43,'bridge',true,0,.215)
}

function mast(b,h,site) {
  b.box(0,55.75,0,1.4,.58,1.4,ink)
  b.rod([0,56,0],[0,65.8,0],.128,iron,8,.091)
  b.rod([0,65.57,0],[0,65.99,0],.27,edge,6,.19)
  site.deck.solid(0,55.75,0,1.4,.58,1.4)
  site.deck.solid(0,61,0,.228,10,.228,'bridge',true,0,.114)
  h.box(0,56.057,0,1.21,.07,1.21,iron)
  h.rod([0,56.05,0],[0,56.44,0],.369,iron,8,.18)
  h.rod([0,56.44,0],[0,56.55,0],.216,bronze,8)
  for (const side of both) {
    h.box(.699*side,55.83,0,.053,.31,.89,bronze)
    for (const d of both) {
      h.rod([side*.477,56.06,d*.477],[side*.477,56.158,d*.477],.064,bronze,6)
      h.beam([side*.445,56.092,d*.445],[side*.092,56.62,d*.092],.074,.091,iron)
    }
  }
  // Halyard, cleat and two loose turns against the iron shoe.
  for (const x of [-.245,-.198]) h.beam([x,56.75,.112],[x,65.68,0],.022,.022,0xe8bc8f)
  h.box(-.168,56.85,.063,.17,.35,.09,bronze)
  for (const y of [56.81,56.89]) h.box(-.195,y,.053,.155,.038,.162,0xd39a68)
}

// A few narrow grate balconies just below the spring stones. Their
// brackets land on the shaft, clear of both the fan stays and traffic.
function porch(b,h,site,x,side) {
  const face=site.mount(x,side*2.78)
  const y=34.31
  b.push(face.matrix)
  h.push(face.matrix)
  b.box(0,y-.14,side*.886,5.09,.28,1.95,iron)
  face.solid(0,y-.14,side*.886,5.09,.28,1.95)
  for (const j of [-1,0,1]) {
    const u=2.42*j
    b.beam([u*.83,y-1.95,-side*.23],[u,y-.221,side*1.77],.134,.173,ink)
    h.box(u,y+.493,1.803*side,.081,1.103,.081,rust)
    h.box(u,y+.07,1.803*side,.103,.154,.113,bronze)
  }
  b.box(0,y+1.02,1.803*side,4.96,.089,.088,iron)
  face.solid(0,y+1.02,1.803*side,4.96,.089,.088,'bridge',false)
  h.box(0,y+.518,1.803*side,4.96,.046,.05,ink)
  h.box(0,y-.092,1.85*side,5.14,.11,.08,rust)
  h.box(0,y-.031,1.883*side,5.14,.04,.034,bronze)
  for (let j=-18;j<=18;j++) {
    const x=j*.13
    h.quad([x-.022,y+.014,side*.18],[x+.022,y+.014,side*.18],
      [x+.022,y+.014,side*1.75],[x-.022,y+.014,side*1.75],ink)
  }
  h.pop()
  b.pop()
}

function roof(h,skew,x,random) {
  const dx=x ? 3.16 : 3.41, dz=3.61
  function top(u,v,y=upper+.019) {
    return [u+x,y,v-(x+u)*skew]
  }
  for (let i=0;i<6;i++) for (let j=0;j<5;j++) {
    const a=(dx-.71)*(i/3-1), b=a+(dx-.71)/3-.021
    const c=dz*(j*.4-1), d=c+dz*.4-.022
    const k=.844+.116*random()
    h.quad(top(a,c),top(b,c),top(b,d),top(a,d),
      {kind:'stone',color:[.81*k,.605*k,.46*k]})
    if (random()<.35) {
      h.tri(top(a,c,upper+.031),top(b,c+.083,upper+.031),
        top(b-.11,c+.038,upper+.031),0xe9b48e)
    }
  }
  // Mitred cap blocks and tar lead flashing along the exposed joints.
  for (const sign of both) {
    const a=(dx-.704)*sign,b=dx*sign
    h.quad(top(a,-dz),top(b,.71-dz),top(b,dz-.71),top(a,dz),0xa17971)
    h.quad(top(b-.195*sign,.68-dz,upper+.039),top(b-.158*sign,.68-dz,upper+.039),
      top(b-.158*sign,dz-.68,upper+.039),top(b-.195*sign,dz-.68,upper+.039),iron)
  }
}

function hatch(h,site,x,z) {
  h.push(x,upper,z)
  h.box(0,.061,0,1.43,.122,1.69,ink)
  h.box(0,.129,0,1.38,.065,1.63,0x617075)
  h.box(0,.171,0,1.23,.046,1.46,0x515866)
  for (const side of both) {
    h.box(.43*side,.216,-.717,.117,.109,.256,bronze)
    h.box(.155*side,.222,.498,.054,.088,.078,ink)
    h.box(.56*side,.206,.05,.039,.029,1.28,iron)
  }
  h.box(0,.269,.498,.35,.058,.059,bronze)
  h.pop()
  site.deck.solid(x,upper+.094,z,1.43,.188,1.69,'bridge',false)
}

export function crown(b,h,site,random) {
  b.push(site.deck.matrix)
  h.push(site.deck.matrix)
  mast(b,h,site)
  for (const x of [-18.65,0,18.65]) roof(h,site.skew,x,random)
  for (const side of both) {
    const x=side*18.65
    flight(b,h,site,0,side)
    flight(b,h,site,x,-side)
    lantern(h,site,x+1.72*side)
    const z=1.81*side-x*site.skew
    hatch(h,site,x,z)
    // Narrow armoured cable to the beacon. Keep the middle of the
    // coping clear through both steps and both landings.
    h.beam([x,upper+.043,z],[x+1.72*side,upper+.043,z],.088,.068,iron)
    h.beam([x+1.72*side,upper+.043,z],[x+1.72*side,upper+.043,-site.skew*(x+1.72*side)],
      .088,.068,iron)
  }
  h.pop()
  b.pop()
  for (const side of both) {
    porch(b,h,site,side*18.65,side)
    const x=side*9.45, face=site.mount(x,0)
    h.push(face.matrix)
    const v=3.41/site.scale
    for (let i=0;i<13;i++) {
      const a=(i-6.5)*site.scale, d=a+site.scale-.018
      for (const sign of both) {
        const u=sign*v
        h.quad([a,lower+.021,0],[d,lower+.021,0],[d,lower+.021,u],
          [a,lower+.021,u],{kind:'stone',color:i%3 ? 0x956e63 : 0xa4756b})
        h.box((a+d)/2,lower+.027,u-sign*.154,d-a,.052,.272,edge)
      }
    }
    // Pairs of eye plates for the temporary maintenance lines.
    const lip=side*(v-.362)
    for (let i=-2;i<=2;i++) {
      const a=i*2.56*site.scale
      h.box(a,lower+.054,lip,.41,.074,.42,ink)
      h.box(a,lower+.196,lip,.123,.311,.138,rust)
      h.box(a,lower+.36,lip,.21,.065,.177,bronze)
    }
    h.box(0,lower+.313,lip,10.27*site.scale,.03,.03,iron)
    h.pop()
  }
}
