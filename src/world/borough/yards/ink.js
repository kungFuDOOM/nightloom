export const grade=-19.06
export const far=110, middle=68, near=40
export const ink={kind:'iron',color:0x363144}
export const rubber={kind:'tar',color:0x312934,ao:.8}
export const steel={kind:'zinc',color:0x8794a5}
export const brass={kind:'zinc',color:0xe8a354}
export const pine={kind:'wood',color:0xc5875c}
export const paper={kind:'paper',color:0xecd3ad}
export const both=[-1,1]
export const pick=(r,a)=>a[Math.floor(r()*a.length)]

export function face(b,x,y,z,w,h,c) {
  const a=x-w/2, d=x+w/2, u=y-h/2, v=y+h/2
  b.quad([a,u,z],[d,u,z],[d,v,z],[a,v,z],c)
}
export function pad(b,x,y,z,w,d,c) {
  const a=x-w/2, h=x+w/2, u=z-d/2, v=z+d/2
  b.quad([a,y,v],[h,y,v],[h,y,u],[a,y,u],c)
}

// Small objects arrive after the shadow bake. Borrow pigment from the
// actual paving, in two irregular washes with a darker centre.
export function contact(b,x,z,w,d,color) {
  function shape(size) {
    return [[-.54,.03],[-.397,.47],[.24,.52],[.51,.35],[.545,-.207],
      [.318,-.47],[-.375,-.445],[-.52,-.345]].map(([u,v])=>
      [x+u*(w+size),.014,z+v*(d+size)])
  }
  const edge=shape(.18), shade=shape(.021), core=shape(-.148)
  for (let i=0;i<8;i++) {
    const j=(i+1)%8
    b.quad(edge[i],shade[i],shade[j],edge[j],{kind:'stone',color,ao:.55})
    b.quad(shade[i],core[i],core[j],shade[j],{kind:'stone',color,ao:.44})
    b.tri(core[i],core[j],[x,.014,z],{kind:'stone',color,ao:.33})
  }
}
