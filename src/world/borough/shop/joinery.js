// Local X runs left to right from the street. Elevations start at the
// sidewalk. Z is measured out of the building, to the finished surface.
export const GRADE = -19.05
export const STATION_DEPTH = .445
export const DISTANT = 0, MASS = 1, PRINT = 2, TRIM = 3, HAND = 4, PAPER = 5

export const clamp = (n,min,max)=>Math.min(max,Math.max(min,n))
export function mix(a,b,t) {
  const channel = s=>Math.round(((a>>s)&255)*(1-t)+((b>>s)&255)*t)
  return channel(16)<<16 | channel(8)<<8 | channel(0)
}
export const paint=(color,kind='paint',ao=1,glow=0)=>({color,kind,ao,glow})
export const shadow = paint(0x282433,'iron',.66)
export const iron = paint(0x383544,'iron')
export const brass = paint(0xdca36b,'zinc')
export const amber = paint(0xffbf77,'light',1,1.45)
export const cool = paint(0x9ce6dd,'light',1,1.16)
export const zinc = paint(0xa49a90,'zinc')
export const card=(glow=.12,tint=0xffffff,kind='paper')=>paint(tint,kind,1,glow)

// Flat shapes cover the base pass. The first return occupies the same
// footprint in the next pass, so even deeply moulded trim stays aligned.
export function face(b,x,y,z,w,h,s,uv) {
  const l=x-w/2, r=x+w/2
  b.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],s,uv)
}
export function shelf(b,x,y,z,w,back,s,uv) {
  const l=x-w/2, r=x+w/2
  b.quad([l,y,z],[r,y,z],[r,y,back],[l,y,back],s,uv)
}
export function ends(b,x,y,z,w,h,back,s) {
  const l=x-w/2, r=x+w/2
  b.quad([l,y,back],[l,y,z],[l,y+h,z],[l,y+h,back],s)
  b.quad([r,y,z],[r,y,back],[r,y+h,back],[r,y+h,z],s)
}
export function jamb(b,x,y,z,w,h,s,back=.01) {
  face(b,x,y,z,w,h,s)
  ends(b,x,y,z,w,h,back,s)
}
export function course(b,x,y,z,w,h,s,back=.01) {
  face(b,x,y,z,w,h,s)
  shelf(b,x,y+h,z,w,back,s)
  shelf(b,x,y,z,w,back,s)
}
export function apron(b,x,z,w,back=0,y=.012) {
  // Slightly uneven line of contact, like a stroke under the step.
  const l=x-w*.5, r=x+w*.5
  b.quad([l,y,z-.035],[r,y,z],[r-.07,y,back],[l+.045,y,back],
    paint(0x554654,'asphalt',.67))
}
export function cutUV(uv,l,r) {
  if (l===0 && r===1) return uv
  const p=(a,c,u)=>[a[0]*(1-u)+c[0]*u,a[1]*(1-u)+c[1]*u]
  return [p(uv[0],uv[1],l),p(uv[0],uv[1],r),p(uv[3],uv[2],r),p(uv[3],uv[2],l)]
}

// A lit slot, angled reveal or ironwork ribbon in a vertical plane.
export function stroke(b,x1,y1,x2,y2,z,w,s) {
  const a=w*.5/Math.hypot(y2-y1,x2-x1)
  const u=(y2-y1)*a, v=(x1-x2)*a
  b.quad([x1+u,y1+v,z],[x2+u,y2+v,z],[x2-u,y2-v,z],[x1-u,y1-v,z],s)
}
export function hook(b,x,y,z,up,s=iron,width=.035) {
  // Thin strut, tall enough in section to read edge on.
  const a=[x-width/2,y+up,.04], c=[x+width/2,y+up,.04]
  b.quad([x-width/2,y,z],[x+width/2,y,z],c,a,s)
  b.quad([x,y-width,z],[x,y+up-width,.04],a,[x-width/2,y,z],s)
}
