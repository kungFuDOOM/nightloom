// A bevel has two distinct pigments, so the color flips as we circle
// past the folded edge. Keep a little of the warm sky on its shaded side.
export const metal = (color, glow=0) => ({kind:'zinc',color,glow})
export const ink = {kind:'iron',color:0x263143}
export const iron = {kind:'iron',color:0x415268}
export const alloy = metal(0xb2c5c5)
export const pewter = metal(0x768b98)
export const brass = metal(0xb67863)
export const copper = metal(0xeaad89)
export const shell = metal(0xffd8ac)
export const lamp = metal(0xffc285,-1.65)

export function face(x0,z0,x1,z1) {
  return {x:(x0+x1)/2,z:(z0+z1)/2,width:Math.hypot(x1-x0,z1-z0),
    yaw:Math.atan2(z0-z1,x1-x0)}
}

export function sides([x0,x1,z0,z1]) {
  return [face(x1,z0,x0,z0),face(x0,z0,x0,z1),face(x0,z1,x1,z1),face(x1,z1,x1,z0)]
}

export function floor(b,x0,x1,z0,z1,y,s) {
  b.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],s)
}

export function flat(b,x0,x1,y0,y1,z,s) {
  b.quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],s)
}

export function sill(b,l,r,y,h,depth,s,top=alloy,back=0) {
  flat(b,l,r,y-h,y,depth,s)
  floor(b,l,r,back,depth,y,top)
  floor(b,l,r,depth,back,y-h,ink)
}

// A mitred coping has a longer outer lip and a shorter inside edge.
export function coping(b,w,y,h,z,s,cap=alloy,back=0) {
  const r=w+z, inner=w+back, bottom=y-h
  flat(b,-r,r,bottom,y,z,s)
  b.quad([-r,y,z],[r,y,z],[inner,y,back],[-inner,y,back],cap)
  b.quad([-inner,bottom,back],[inner,bottom,back],[r,bottom,z],[-r,bottom,z],ink)
  if(back<0) flat(b,inner,-inner,bottom,y,back,iron)
}

// Creased sheet metal with a triangular section, coordinates in the wall
// plane. The two returns spring from the cladding rather than floating.
export function fold(b,x,y,u,v,w,depth,a,c,base=0,cap=true) {
  const f=w*.5/Math.hypot(u-x,v-y), dx=(y-v)*f, dy=(u-x)*f
  const p=[x+dx,y+dy,base], q=[x-dx,y-dy,base], r=[x,y,depth]
  const s=[u+dx,v+dy,base], t=[u-dx,v-dy,base], m=[u,v,depth]
  b.quad(p,r,m,s,a)
  b.quad(r,q,t,m,c)
  if(!cap) return
  b.tri(p,q,r,iron)
  b.tri(s,m,t,a)
}
