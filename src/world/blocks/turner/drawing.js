// Sections are traced from the foot of the facade upwards. Local +Z is out
// toward the viewer, and Y stays in world coordinates.
export const material=(color,kind='iron',ao=1)=>({color,kind,ao})
export const ink=material(0x302b43,'iron',.74), ox=material(0x683d43)
export const blue=material(0x465160), verdigris=material(0x4c7976,'zinc')
export const patina=material(0x34575c), brass=material(0xc2895c,'zinc')
export const flash=material(0xa9968b,'zinc')
export const buff=material(0xd1a585,'stone'), clay=material(0xa46653,'ceramic')
export const lamp={color:0xffc176,glow:-1.54}
export const signs=[-1,1]
export const pitch=3.8, floor=n=>-14.8+n*pitch
export const mid=(a,b)=>(a+b)*.5

export function panel(b,x,y,z,w,h,style,uv) {
  const l=x-w/2,r=x+w/2
  b.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],style,uv)
}

export function profile(b,l,r,y,points,mitre=false) {
  for(let i=1;i<points.length;i++) {
    const [u,d]=points[i-1], [v,e,style]=points[i]
    const a=mitre?d:0, c=mitre?e:0
    b.quad([l-a,y+u,d],[r+a,y+u,d],[r+c,y+v,e],[l-c,y+v,e],style)
  }
}

export function pier(b,x,y,w,h,d,style,z=0) {
  const l=x-w/2,r=x+w/2,t=y+h
  panel(b,x,y,d,w,h,style)
  b.quad([l,y,z],[l,y,d],[l,t,d],[l,t,z],style)
  b.quad([r,y,d],[r,y,z],[r,t,z],[r,t,d],style)
}

export function pane(kit,x,y,z,w,h,shape,state,seed,tint=1,flip=false) {
  const {uv,style}=kit.atlas.pane(shape,state,seed,flip)
  if(tint!==1) style.color=style.color.map(v=>v*tint)
  if(state==='soft' && seed%5===1)style.glow=-1.18
  panel(kit.glass,x,y,z,w,h,style,uv)
}

// Resolve cardinal face frames before feeding the collision and detail passes.
// All seats, freight balconies and other standable projections use this frame.
export function frame(site,x,z,nx,nz,width,fn) {
  const {r,b,kit,ctx}=site
  const yaw=Math.atan2(nx,nz)
  const orient=m=>m.push(x,0,z,yaw)
  const world=(u,y,v,w,h,d)=>[r.x+x+u*nz+v*nx,y,r.z+z-u*nx+v*nz,nx?d:w,h,nx?w:d]
  let decorated=false
  const side={...site,width,nx,nz,
    solid:(...a)=>ctx.solid(...world(...a)),
    box:(...a)=>ctx.box(...world(...a)),
    contact:(x,y,z,w,d,ao=.43)=>{
      const [u,,v,a,,c]=world(x,y,z,w,0,d)
      ctx.contact(u,y,v,a,c,ao)
    },
    detail(draw){
      decorated=true
      kit.detail(g=>{orient(g);draw(g);g.pop()})
    }}
  orient(b);orient(kit.glass);orient(kit.matte);orient(kit.art)
  fn(side)
  if(decorated)kit.detail(kit.cut)
  b.pop();kit.glass.pop();kit.matte.pop();kit.art.pop()
}

// Left, right, near and far are edges in the construction plan.
export function deck(site,l,r,a,c,top,base,tile=6,tone=0x736067) {
  const {kit}=site
  kit.matte.quad([l,top,c],[r,top,c],[r,top,a],[l,top,a],material(tone,'tar'),kit.washed.tiles[tile])
  site.ctx.solid(site.r.x+mid(l,r),mid(top,base),site.r.z+mid(a,c),r-l,top-base,c-a)
}
