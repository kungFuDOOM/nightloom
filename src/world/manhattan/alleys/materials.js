export const grade=-19.06
export const far=124, middle=70, near=36
export const sides=[-1,1]
export const pick=(r,a)=>a[Math.floor(r()*a.length)]
export const paint=color=>({kind:'paint',color})
export const metal=color=>({kind:'iron',color})
export const brass={kind:'zinc',color:0xd29b5d}
export const polished={kind:'zinc',color:0xf4c582}
export const bronze=metal(0x69504e)
export const ink=metal(0x352e45)
export const slate=metal(0x535066)
export const slateLight={kind:'zinc',color:0x90959c}
export const ivory={kind:'ceramic',color:0xffe5b4}
export const paper={kind:'paper',color:0xe4ccb2}
export const ember={color:0xffad62,glow:1.25}
export const cherry=paint(0xd44940)
export const oak={kind:'wood',color:0xb57852}
export const walnut={kind:'wood',color:0x814a41}

export function flat(b,x,y,z,w,d,c) {
  const l=x-w/2,r=x+w/2,a=z-d/2,h=z+d/2
  b.quad([l,y,h],[r,y,h],[r,y,a],[l,y,a],c)
}

export function patch(b,x,y,z,w,h,c) {
  const l=x-w/2,r=x+w/2,a=y-h/2,d=y+h/2
  b.quad([l,a,z],[r,a,z],[r,d,z],[l,d,z],c)
}

// Ragged areas of contact at the feet with a lighter second stroke where
// the paving shows through. The outline follows the size of the object.
export function shade(b,x,z,w,d) {
  const l=x-w*.45,r=x+w*.45,a=z-d*.42,h=z+d*.42,y=.013
  const dark={kind:'stone',color:0x503f50,ao:.84}
  const wash={kind:'stone',color:0x675569,ao:.91}
  const e=Math.min(.119,d*.265), u=Math.min(.142,w*.197)
  const P=[l,y,h-e*.72],Q=[l+u,y,a],R=[r,y,a+e*.33],S=[r-u*.49,y,h]
  b.quad(P,S,R,Q,dark)
  b.tri(P,Q,[l-u*.82,y,a+.028],wash)
  b.tri(Q,R,[x+u,y,a-e*.75],wash)
  b.tri(R,S,[r+u*.39,y,h-e*.71],wash)
  b.tri(P,[x+u,y,h+e*.67],S,wash)
  b.tri([l-u*.59,y,h],[x-u,y,h+.009],[l+u,y,h+e*.308],wash)
}

export function post(b,x,z,a,h,r,c,end=r,n=6) {
  b.rod([x,a,z],[x,h,z],r,c,n,end,false)
}

export function wire(b,a,d,r,c=ink) {
  b.rod(a,d,r,c,r<.019?3:4,r,false)
}

// Two-colour lettering too small to resolve on the far side of the street.
export function docket(b,x,y,z,w,h,color) {
  patch(b,x,y,z,w,h,paper)
  patch(b,x-w*.03,y+h*.25,z+.004,w*.86,h*.23,color)
  patch(b,x-w*.14,y-h*.09,z+.004,w*.62,h*.08,slate)
  patch(b,x-w*.28,y-h*.27,z+.004,w*.34,h*.06,slate)
}

// Glossy leaves at the edge of a clipped bay tree. Each pair shares its
// base and picks up a different side of the light along the midrib.
function bayLeaves(b,x,y,z,r) {
  for (let i=0;i<43;i++) {
    const t=i*2.4,u=Math.sin(t),v=Math.cos(t)
    const h=.49+.63*r(),ray=.27+.106*Math.sin((h-.373)*4.22)
    const w=.037+r()*.052
    const end=ray+.043+r()*.065
    const p=[x+.64*ray*u,y+h-.064,z+.64*ray*v]
    const q=[x+end*u,y+h+.023,z+end*v]
    const l=[x+ray*u-v*w,y+h+.053,z+ray*v+u*w]
    const d=[x+ray*u+v*w,y+h-.075,z+ray*v-u*w]
    const tone=h<.89?pick(r,[0x326055,0x50826a,0x477260]):pick(r,[0x728c48,0x678954,0x93994e])
    b.tri(p,l,q,{kind:'leaf',color:tone})
    b.tri(p,q,d,{kind:'leaf',color:tone,ao:.81})
  }
}

export function planter(b,pass,x,z,random,tall=false) {
  const lip=tall?.71:.46
  if (pass===far) {
    shade(b,x,z,.63,.46)
    post(b,x,z,.02,lip,.225,tall?bronze:paint(0xbc6950),.34,8)
    post(b,x,z,lip-.077,lip+.012,.355,tall?brass:paint(0xe99264),.355,8)
    b.rod([x,lip-.034,z],[x,lip+.003,z],.352,0x453341,8)
    post(b,x,z,lip-.002,lip+.024,.354,tall?polished:paint(0xe7946a),.313,8)
    if (tall) {
      post(b,x,z,lip,lip+.69,.062,walnut,.032)
      b.sphere(x,lip+.742,z,.401,.347,.401,{kind:'leaf',color:0x345d56},6,3)
      b.sphere(x+.058,lip+.937,z,.342,.346,.347,{kind:'leaf',color:0x53846a},6,3)
    } else {
      b.sphere(x,lip+.1,z,.329,.24,.335,{kind:'leaf',color:0x4b6758},6,3)
    }
    return
  }
  if (pass===middle) {
    if (tall) return bayLeaves(b,x,lip,z,random)
    for (let i=0;i<16;i++) {
      const a=i*2.4, c=Math.cos(a), s=Math.sin(a)
      const r=.279+.244*random()
      const from=lip+.04, to=from+.1+random()*.239
      const blade={kind:'leaf',color:pick(random,[0x507f67,0x629061,0x3f6869,0x939348,0x859753])}
      const p=[x+.09*c,from,z+.09*s], q=[x+r*c,to,z+r*s]
      const v=[x+.26*c-.1*s,(from+to)*.5+.09,z+.26*s+.1*c]
      b.tri(p,v,q,blade)
      b.tri(p,q,[v[0]+.14*s,v[1]-.036,v[2]-.14*c],{...blade,ao:.74})
    }
    return
  }
  if (tall) {
    post(b,x,z,.028,.102,.278,brass,.247,8)
    return
  }
  const petals=pick(random,[cherry,paint(0xffb333),paint(0xed7892)])
  for (let i=0;i<8;i++) {
    const a=i*2.4, u=x+.28*Math.cos(a),v=z+.28*Math.sin(a), y=lip+.23+random()*.21
    wire(b,[x,lip+.12,z],[u,y,v],.008,0x689253)
    const p=[u,y,v], filaments=[u+.009,y+.057,v-.014]
    for (let j=0;j<4;j++) {
      const t=a+j*Math.PI/2
      const q=[u+.073*Math.cos(t),y+.05,v+.073*Math.sin(t)]
      const w=[u+.036*Math.cos(t+1),y+.085,v+.036*Math.sin(t+1)]
      b.tri(p,q,w,petals)
      b.tri(filaments,w,q,ivory)
    }
  }
}
