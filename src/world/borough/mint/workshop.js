export const pair = [-1, 1]
export const street = -19.05
export const brass = {kind:'zinc', color:0xd69a55}
export const gilt = {kind:'zinc', color:0xf3c57a}
export const green = {kind:'iron', color:0x4e827d}
export const verdigris = {kind:'zinc', color:0x83b4a1}
export const blue = {kind:'iron', color:0x314253}
export const steel = {kind:'iron', color:0x545366}
export const shadow = {color:0x372d40, ao:.71}
export const ivory = {kind:'stone', color:0xe3c8aa}
export const buff = {kind:'stone', color:0xbe967e}
export const amber = {kind:'light', color:0xffbf65, glow:-1.65}
export const opal = {kind:'light', color:0xffeac3, glow:-1.8}
export const ruby = {kind:'light', color:0xff503c, glow:1.86}

// A radial course of a polygonal roof. The run is between the ring
// apothems. Extend the thick end of each pitch down to the support.
export function hipRoof(p,x,y,z,sides,outer,inner,rise,depth=0) {
  const theta=Math.PI/sides
  const along=Math.cos(theta)
  const mid=(outer+inner)*.5*along, run=(outer-inner)*along
  const width=2*outer*Math.sin(theta)
  for(let j=0;j<sides;j++) {
    const yaw=(2*j+1)*theta
    p.solid(x+mid*Math.sin(yaw),y-depth*.5,z+mid*Math.cos(yaw),width,rise+depth,run,{yaw,slope:-rise/run})
  }
}

// Shapes in the local frame of a facade or a piece of joinery.
export function panel(b,x,y,z,w,h,style) {
  const u=x-w*.5, v=x+w*.5, l=y-h*.5, r=y+h*.5
  b.quad([u,l,z],[v,l,z],[v,r,z],[u,r,z],style)
}

export function floor(b,x,y,z,w,d,style) {
  const u=x-w*.5, v=x+w*.5, l=z-d*.5, r=z+d*.5
  b.quad([u,y,r],[v,y,r],[v,y,l],[u,y,l],style)
}

export function line(b,x,y,u,v,z,width,style) {
  const k=width*.5/Math.hypot(u-x,v-y)
  const a=(v-y)*k, c=(x-u)*k
  b.quad([x+a,y+c,z],[u+a,v+c,z],[u-a,v-c,z],[x-a,y-c,z],style)
}

export function jewel(b,x,y,z,w,h,style,edge=style) {
  const a=[x-w*.5,y,z], c=[x+w*.5,y,z]
  b.tri(a,[x,y-h*.5,z],c,edge)
  b.tri(a,c,[x,y+h*.5,z],style)
}

// Join an elliptic ring to a splayed reveal. Angles go CCW from 3 o'clock.
export function arc(b,x,y,z,w,h,lip,style,start=0,end=Math.PI,count=12,recess=0) {
  let a,c
  for (let i=0;i<=count;i++) {
    const t=start+(end-start)*i/count, u=Math.cos(t), v=Math.sin(t)
    const d=[x+u*w,y+v*h,z], e=[x+u*(w-lip),y+v*(h-lip),z-recess]
    if (i) b.quad(a,d,e,c,style)
    a=d
    c=e
  }
}

export function frustum(b,low,high,w,d,u,v,style,cap) {
  w*=.5; d*=.5; u*=.5; v*=.5
  const q=[[-w,low,d],[w,low,d],[w,low,-d],[-w,low,-d]]
  const r=[[-u,high,v],[u,high,v],[u,high,-v],[-u,high,-v]]
  for (let i=0;i<4;i++) {
    const j=(i+1)%4
    b.quad(q[i],q[j],r[j],r[i],style)
  }
  if (cap) b.quad(...r,cap)
}

// Narrow pilasters, fluted on three sides. Each lands on the projecting
// cornice below. The long facing planes pick up the last sliver of sunlight.
export function reed(b,x,lo,hi,w,d,front,returnColor,zip) {
  const h=hi-lo, a=x-w*.5, c=x+w*.5, s=w*.18
  panel(b,x,lo+h*.5,d,w-2*s,h,front)
  b.quad([a,lo,-.01],[a+s,lo,d],[a+s,hi,d],[a,hi,-.01],returnColor)
  b.quad([c-s,lo,d],[c,lo,-.01],[c,hi,-.01],[c-s,hi,d],returnColor)
  if (zip) panel(b,x,(lo+hi)*.5,d+.07,w*.14,h,zip)
}

export function faces(b,m,fn) {
  for (const f of m.faces) {
    b.push(f.x,0,f.z,f.yaw)
    fn(f)
    b.pop()
  }
}

// Place a double-sided stone or metal rail around a rectangular lantern.
export function rectangle(b,w,d,fn) {
  for (let j=0;j<4;j++) {
    const yaw=j*Math.PI/2, a=(j%2 ? w : d)*.5
    b.push(a*Math.sin(yaw),0,a*Math.cos(yaw),yaw)
    fn(j%2 ? d : w,j)
    b.pop()
  }
}

export function obstacle(p,f,x,lo,hi,z,w,d,opts) {
  p.solid(f.x+f.nz*x+f.nx*z,(lo+hi)*.5,f.z-f.nx*x+f.nz*z,w,hi-lo,d,{yaw:f.yaw,...opts})
}

// A lobby door with the lower edge inlaid in the stone and a warm hall
// beyond the transom. h is measured from the sidewalk to the lintel.
export function door(b,x,z,w,h,material,lit=amber) {
  b.push(x,street,z)
  const pane=w*.5-.18
  const art=material===brass, jade=material===green
  const shade=art ? 0x693848 : jade ? 0x416567 : 0x403847
  const sunset=art ? 0xaa6258 : jade ? 0x9b7856 : 0x93654e
  const warm={kind:'glass',color:sunset,glow:-.91}
  const upper={kind:'glass',color:art ? 0xd98b60 : 0xb98460,glow:-1.05}
  const shimmer={kind:'glass',color:0xefbb8d,glow:-1.11}
  panel(b,0,h*.5,0,w,h,shadow)
  panel(b,0,h*.5,.022,w-.16,h-.18,material)
  for (const a of pair) {
    const side=a*w*.24
    panel(b,side,1.44,.046,pane,2.1,0x353446)
    panel(b,side,1.63,.063,pane-.09,1.70,shade)
    panel(b,side,1.86,.081,pane-.2,1.13,warm)
    const u=side-.29*pane,v=side+.29*pane
    // Pendant and the banister beyond the heavy glass, then a diagonal
    // glint tying the two leaves of the door to the same reflection.
    panel(b,side+a*.094,2.29,.10,.023,.27,shade)
    panel(b,side+a*.094,2.14,.124,.193,.081,lit)
    panel(b,side,1.59,.102,pane-.2,.081,shade)
    line(b,u,1.61,v,2.18,.125,.077,shimmer)
    line(b,u,1.74,v,2.31,.125,.023,shimmer)
    panel(b,side,1.35,.129,pane-.08,.17,material)
    panel(b,side,1.412,.15,pane-.17,.03,gilt)
    jewel(b,side,.72,.098,pane*.49,.43,material,brass)
    if (jade) arc(b,side,.71,.122,pane*.31,.23,.033,gilt,0,Math.PI,9)
    panel(b,side,.31,.054,pane,.14,brass)
    b.box(a*.18,1.27,.188,.048,.63,.093,gilt)
  }
  panel(b,0,1.31,.066,.045,2.52,shadow)
  const rise=h-2.84
  panel(b,0,2.67+rise*.5,.048,w-.26,rise,upper)
  for (const a of pair) {
    line(b,a*(w*.43-.14),2.67+rise*.82,0,2.67+rise*.16,.072,.06,shade)
    line(b,a*(w*.39-.14),2.67+rise*.65,0,2.67+rise*.088,.084,.041,lit)
  }
  jewel(b,0,2.67+rise*.53,.127,.32,rise*.83,gilt,lit)
  for (let i=-1;i<=1;i++)
    panel(b,i*w*.21,2.67+rise*.5,.099,.046,rise,material)
  floor(b,0,.016,.28,w,.57,shadow)
  b.pop()
}

export function lamp(b,x,y,z,metal=brass) {
  b.box(x,y,z,.31,1.38,.27,metal)
  b.box(x,y,z+.10,.24,1.1,.22,opal)
  b.box(x,y,z+.20,.042,1.21,.04,metal)
  for (const a of pair) jewel(b,x,y+a*.68,z+.15,.3,.38,gilt,metal)
}
