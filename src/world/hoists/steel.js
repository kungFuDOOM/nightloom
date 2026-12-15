export const both = [-1,1]
export const metal = color => ({color,kind:'iron'})
export const shade = metal(0x252637), iron = metal(0x414054)
export const tin = {color:0xb2a594,kind:'zinc'}
export const wire = metal(0x323449), oxide = metal(0x944b41)
export const bone = {color:0xedbb90,kind:'paint'}

// Local +X follows the arm. Keep the picking boxes in the same frame as the steel.
export function rig(ctx,b,x,z,yaw,tag,base=0) {
  b.push(x,base,z,yaw)
  const c = Math.cos(yaw), s = Math.sin(yaw)
  return (u,y,v,w,h,d,options) =>
    ctx.solid(x+c*u+s*v,y+base,z+c*v-s*u,w,h,d,{yaw,tag,...options})
}

export function stay(b,a,c,r,sag,tone=wire) {
  let last=a
  const n=sag ? 8 : 1
  for (let j=1;j<=n;j++) {
    const t=j/n
    const p=[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t-sag*4*t*(1-t),a[2]+(c[2]-a[2])*t]
    b.rod(last,p,r,tone,5,r,false)
    last=p
  }
}

// Ribbed aviation lamps. Only the lenses pulse, so the caps and housing
// can be cast into the same static shadows as their masts.
export function beacon(b,lights,x,y,z,r) {
  b.rod([x,y-r*1.7,z],[x,y-r*.82,z],r*1.24,iron,10)
  b.rod([x,y-r*.91,z],[x,y-r*.75,z],r*1.35,tin,10)
  b.rod([x,y+r*.85,z],[x,y+r*1.24,z],r*1.12,oxide,10,r*.57)
  lights.rod([x,y-r*.77,z],[x,y+r*.91,z],r,
    {color:0xff2c1c,kind:'light',glow:2.16},10)
  lights.rod([x,y-.22*r,z],[x,y+.22*r,z],r*1.06,
    {color:0xff9661,kind:'light',glow:2.9},10)
}
