// Flat returns and bevels are drawn with the same profile all along
// their length. The back is built into the masonry.
export function panel(b,x,y,z,w,h,p) {
  const l=x-w*.5,r=x+w*.5
  b.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],p)
}
export function course(b,x,w,y,h,d,p,lip) {
  const a=x-w*.5,c=x+w*.5,y1=y+h
  panel(b,x,y,d,w,h,p)
  b.quad([a,y1,d],[c,y1,d],[c,y1,0],[a,y1,0],lip)
}
export function pilaster(b,x,y,stop,w,d,front,side,bevel=0) {
  const a=x-w*.5, c=x+w*.5, u=a+bevel,v=c-bevel
  panel(b,x,y,d,w-bevel*2,stop-y,front)
  b.quad([a,y,0],[u,y,d],[u,stop,d],[a,stop,0],side)
  b.quad([v,y,d],[c,y,0],[c,stop,0],[v,stop,d],side)
}
