// The flat marks are drawn in the same coordinates as the joinery on which
// they sit. This keeps a scar on the sill when the building turns a corner.
export const sides = [-1,1]
export const tau = Math.PI*2

export function mix(a,b,t) {
  const r = ((a>>16)*(1-t) + (b>>16)*t + .5) | 0
  const g = ((a>>8&255)*(1-t) + (b>>8&255)*t + .5) | 0
  const l = ((a&255)*(1-t) + (b&255)*t + .5) | 0
  return (r<<16) + (g<<8) + l
}

export function pick(random,items) {
  return items[(random()*items.length)|0]
}

export function ink(color,kind='iron',ao=1) {
  return {color,kind,ao}
}

export const iron = ink(0x454252)
export const steel = ink(0x747887,'zinc')
export const copper = ink(0x836054)
export const rust = ink(0x8c5141,'iron',.9)
export const pitch = ink(0x393546,'tar',.75)
export const black = ink(0x28263b,'iron',.6)
export const brass = ink(0xc39057,'zinc')
export const glint = ink(0xe8d0ac,'zinc')
export const cable = ink(0x2f2a37,'paint')
export const ember = {color:0xffae54,kind:'light',glow:-1.65}
export const pearl = {color:0xffe6ae,kind:'light',glow:-1.49}

// Face +Z. A negative width reverses the panel.
export function panel(b,x,y,z,w,h,style) {
  const l=x-w*.5, r=x+w*.5, low=y-h*.5, high=y+h*.5
  b.quad([l,low,z],[r,low,z],[r,high,z],[l,high,z],style)
}

// Face +Y.
export function flat(b,x,y,z,w,d,style) {
  const l=x-w*.5, r=x+w*.5, a=z-d*.5, c=z+d*.5
  b.quad([l,y,c],[r,y,c],[r,y,a],[l,y,a],style)
}

// A five-sided shape rooted in a surface. Optionally slope from back
// to front, as in a shed dormer or the canted face of a skylight.
export function casing(b,x,y,z,w,h,d,wall,top=wall,rise=0) {
  const l=x-w*.5, r=x+w*.5, f=z+d*.5, a=z-d*.5, j=y+h, k=j+rise
  const lf=[l,y,f], rf=[r,y,f], la=[l,y,a], ra=[r,y,a]
  const L=[l,j,f], R=[r,j,f], A=[l,k,a], B=[r,k,a]
  b.quad(lf,rf,R,L,wall)
  b.quad(rf,ra,B,R,wall)
  b.quad(ra,la,A,B,wall)
  b.quad(la,lf,L,A,wall)
  b.quad(L,R,B,A,top)
}

// A thin profile without end caps. Turn a second strip 90° about the
// segment for aerials or cables that read from both street and sky.
export function stroke(b,a,c,dx,dy,dz,style) {
  const u=dx*.5, v=dy*.5, w=dz*.5
  b.quad([a[0]-u,a[1]-v,a[2]-w],[c[0]-u,c[1]-v,c[2]-w],
    [c[0]+u,c[1]+v,c[2]+w],[a[0]+u,a[1]+v,a[2]+w],style)
}

export function wire(b,a,c,t,style) {
  const dx=c[0]-a[0], dy=c[1]-a[1], dz=c[2]-a[2]
  const l=Math.hypot(dx,dz)
  if (l<.001) {
    stroke(b,a,c,t,0,0,style)
    stroke(b,a,c,0,0,t,style)
  } else {
    const s=t/l, v=t/Math.hypot(l,dy)
    stroke(b,a,c,-dz*s,0,dx*s,style)
    stroke(b,a,c,dx*dy*v/l,-l*v,dz*dy*v/l,style)
  }
}

export function disc(b,x,y,z,r,style,n=8) {
  let a=[x,y,z+r]
  for (let i=1; i<=n; i++) {
    const t=tau*i/n, c=[x+r*Math.sin(t),y,z+r*Math.cos(t)]
    b.tri([x,y,z],a,c,style)
    a=c
  }
}

export function vent(b,x,y,z,w,h,bars=5) {
  panel(b,x,y,z,w,h,black)
  const p=h/(bars+1)
  for (let i=1; i<=bars; i++) {
    panel(b,x,y-h*.5+p*i,z+.017,w-.04,p*.42,steel)
  }
}
