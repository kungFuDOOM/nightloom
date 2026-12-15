// Each long run of moulding has a dark return, a warm face and an
// occasional strip of polished metal. The exposed stone gets lighter aloft.
export const cream = {color:0xead5af,kind:'stone'}
export const chalk = {color:0xb89386,kind:'stone'}
export const buff = {color:0xd2b495,kind:'stone'}
export const clay = {color:0x956672,kind:'ceramic'}
export const enamel = {color:0x803e57,kind:'ceramic'}
export const wine = {color:0x522c49,kind:'ceramic'}
export const shade = {color:0x422e45,kind:'stone',ao:.72}
export const ink = {color:0x302538,kind:'iron'}
export const slate = {color:0x564758,kind:'iron'}
export const oxide = {color:0x355361,kind:'iron'}
export const jade = {color:0x498787,kind:'iron'}
export const mint = {color:0x86b0a1,kind:'iron'}
export const bronze = {color:0x996450,kind:'iron'}
export const gold = {color:0xe9aa59,kind:'zinc'}
export const gilt = {color:0xffdd86,kind:'zinc',glow:-.65}
export const honey = {color:0xffae67,kind:'glass',glow:-1.55}
export const flame = {color:0xffd68c,kind:'light',glow:1.32}

export function facing(b, w, d, draw) {
  for (let side=0; side<4; ++side) {
    const yaw = side*Math.PI/2
    const h = (side%2 ? w : d)/2
    b.push(Math.sin(yaw)*h,0,Math.cos(yaw)*h,yaw)
    draw(side%2 ? d : w,side)
    b.pop()
  }
}

// Walk from the base to the roof. Each course is [height, projection,
// finish of the surface from the previous ring]. Use equal heights for
// the top of a ledge or the shadow underneath.
export function mould(b,w,d,courses) {
  let [y,s] = courses[0]
  for (let i=1; i<courses.length; ++i) {
    const [t,r,c] = courses[i]
    const a=w/2+s, h=d/2+s, j=w/2+r, k=d/2+r
    b.quad([-a,y,h],[a,y,h],[j,t,k],[-j,t,k],c)
    b.quad([a,y,h],[a,y,-h],[j,t,-k],[j,t,k],c)
    b.quad([a,y,-h],[-a,y,-h],[-j,t,-k],[j,t,-k],c)
    b.quad([-a,y,-h],[-a,y,h],[-j,t,k],[-j,t,-k],c)
    y=t
    s=r
  }
}

export function rect(b,x,y,z,w,h,c) {
  const a=x-w/2, d=x+w/2
  b.quad([a,y,z],[d,y,z],[d,y+h,z],[a,y+h,z],c)
}

export function tile(b,x,y,z,w,d,c) {
  const a=x-w/2, h=x+w/2, i=z+d/2, j=z-d/2
  b.quad([a,y,i],[h,y,i],[h,y,j],[a,y,j],c)
}

// Pilaster with bevelled sides. The bottom and top terminate in a course.
export function pier(b,x,y,t,w,z,c,l=chalk,r=l,back=-.1,bevel=.12) {
  const a=x-w/2, h=x+w/2
  b.quad([a-bevel,y,back],[a,y,z],[a,t,z],[a-bevel,t,back],l)
  rect(b,x,y,z,w,t-y,c)
  b.quad([h,y,z],[h+bevel,y,back],[h+bevel,t,back],[h,t,z],r)
}

// The pierced fan motif repeats at the theatre, at the top of the shaft,
// and in the brass on the observation deck.
export function lozenge(b,x,y,z,w,h,c) {
  b.quad([x-w/2,y,z],[x,y-h/2,z],[x+w/2,y,z],[x,y+h/2,z],c)
}
