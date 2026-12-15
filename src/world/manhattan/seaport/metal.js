// Castings, enamel, lead caps and oyster-white limestone along the old slips.
export const grade=-19.05
export const iron={color:0x343649,kind:'iron'}
export const soot={color:0x29263c,kind:'iron',ao:.76}
export const sage={color:0x457978,kind:'paint'}
export const bay={color:0x276166,kind:'paint'}
export const tin={color:0x788280,kind:'zinc'}
export const gold={color:0xd99152,kind:'zinc'}
export const brick={color:0x934439,kind:'brick'}
export const red={color:0xb34c40,kind:'paint'}
export const shell={color:0xe6be8f,kind:'stone'}
export const wine={color:0x662841,kind:'paint'}
export const wood={color:0x93573c,kind:'wood'}
export const lamp={color:0xffcb83,kind:'light',glow:1.76}
export const cherry={color:0xff3658,kind:'light',glow:1.47}

// A raised face in the XY plane.
export function plate(b,x,y,z,w,h,ink) {
  const l=x-w/2,r=x+w/2,t=y+h/2,s=y-h/2
  b.quad([l,s,z],[r,s,z],[r,t,z],[l,t,z],ink)
}

export function strip(b,x0,y0,x1,y1,z,w,ink) {
  const scale=w*.5/Math.hypot(x1-x0,y1-y0)
  const u=(y1-y0)*scale,v=(x0-x1)*scale
  b.quad([x0+u,y0+v,z],[x1+u,y1+v,z],[x1-u,y1-v,z],[x0-u,y0-v,z],ink)
}

export function roundel(b,x,y,z,outer,inner,ink,n=20) {
  const pt=(i,r)=>[x+r*Math.cos(Math.PI*2*i/n),y+r*Math.sin(Math.PI*2*i/n),z]
  for(let i=0;i<n;i++) {
    if(!inner)b.tri([x,y,z],pt(i,outer),pt(i+1,outer),ink)
    else b.quad(pt(i,outer),pt(i+1,outer),pt(i+1,inner),pt(i,inner),ink)
  }
}

export function margin(m,x,z,w,d) {
  m.keepClear??=[]
  m.keepClear.push([x,z,w,d])
}

export function local(p,x,y,z,yaw,range,fn) {
  p.draw(range,b=>{
    b.push(x,y,z,yaw)
    fn(b)
    b.pop()
  })
}
