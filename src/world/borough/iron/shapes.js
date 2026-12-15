// Elevations use X across the window grid and Z out towards the street.
export function mix(a, b, t) {
  const f = s => Math.round(((a>>s)&255)*(1-t) + ((b>>s)&255)*t)
  return f(16)<<16 | f(8)<<8 | f(0)
}

export function face(b, x0,x1,y0,y1,z, style, uv) {
  b.quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],style,uv)
}

export function slab(b, x0,x1,y,z0,z1, style, uv) {
  b.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],style,uv)
}

export function cheek(b, x,y0,y1,z0,z1, style, uv) {
  b.quad([x,y0,z1],[x,y0,z0],[x,y1,z0],[x,y1,z1],style,uv)
}

// A closed projection seated against the facade, without a buried back face.
export function sill(b,x,y,w,h,z,c) {
  const l=x-w/2, r=x+w/2, a=y-h/2, t=y+h/2
  face(b,l,r,a,t,z,c)
  slab(b,l,r,t,0,z,c)
  slab(b,l,r,a,z,0,c)
  cheek(b,l,a,t,z,0,c)
  cheek(b,r,a,t,0,z,c)
}

export function bar(b,ax,ay,bx,by,z,w,c) {
  const s = .5*w/Math.hypot(bx-ax,by-ay)
  const x = (ay-by)*s, y = (bx-ax)*s
  b.quad([ax-x,ay-y,z],[bx-x,by-y,z],[bx+x,by+y,z],[ax+x,ay+y,z],c)
}

export function edge(b,ax,ay,az,bx,by,bz,w,c) {
  const h=w*.5
  b.quad([ax,ay-h,az],[bx,by-h,bz],[bx,by+h,bz],[ax,ay+h,az],c)
}

export function post(b,x,y0,y1,z,w,c) {
  const d=w*.38
  face(b,x-w*.5,x+w*.5,y0,y1,z,c)
  cheek(b,x,y0,y1,z-d,z+d,c)
}

export function deckLevel(s,row,mode=s.deck.mode) {
  const gap=s.h-s.wh
  const cornice=s.sill-.5*gap+Math.min(gap*.245,.216)
  const floor=mode==='escape' ? .125 : .195
  return s.y0 + row*s.h + Math.max(.48,s.sill-.195,cornice+floor+.062)
}
