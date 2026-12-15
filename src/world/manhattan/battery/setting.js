// The planting, furniture and collision for a given terrace all share one
// local datum. From the street the outer edge is at +d/2, the house at -d/2.
export function place(p, m, x, z, w, d, yaw=0, level=-19.05) {
  const y=m?.top??level, c=Math.cos(yaw), s=Math.sin(yaw)
  const u=(x1,z1)=>x+c*x1+s*z1, v=(x1,z1)=>z-s*x1+c*z1
  if (m) {
    const a=Math.abs(c), b=Math.abs(s)
    m.keepClear??=[]
    m.keepClear.push([x,z,w*a+d*b,d*a+w*b])
  }
  return {
    w,d,x,y,z,yaw,seed:(p.seed ^ ((x*10301+z*66889+y*8993)|0))>>>0,
    solid(x0,h,z0,w,dy,d,grip=false,angle=0,r=0) {
      p.solid(u(x0,z0),y+h,v(x0,z0),w,dy,d,{yaw:yaw+angle,grip,r,tag:grip?'building':'prop'})
    },
    light(x0,h,z0,r,color,power) {
      p.light(u(x0,z0),y+h,v(x0,z0),r,color,power)
    },
    seat(x0,z0,angle,h,cafe=false) {
      if(y>24) return
      const seats=cafe?p.cafe:p.benches
      seats?.push([p.x+u(x0,z0),y,p.z+v(x0,z0),yaw+angle,h])
    },
    draw(range, fn, layer='solid') {
      p.draw(range,b=>{ b.push(x,y,z,yaw); fn(b); b.pop() },layer)
    }
  }
}

export const material=(color,kind='stone',ao=1,glow=0)=>({kind,color,ao,glow})
export const bronze=material(0xb48457,'zinc'), brass=material(0xe9bb79,'zinc')
export const rib=material(0x493947,'iron'), iron=material(0x31585e,'iron')
export const oak=material(0xb5744a,'wood'), ipe=material(0x744437,'wood')
export const ivory=material(0xe8d3b3)
export const marble=material(0xbfa6a3), shade=material(0x4f4455,'stone',.69)
export const gilt=material(0xffb767,'zinc',1,-1.49), opal=material(0xffe5a5,'glass',1,-1.8)

// Horizontal inlays and ledges are built one face at a time to keep the
// stone veneers and the enamel trim independent without stacking boxes.
export function tile(b,x,y,z,w,d,ink) {
  const l=x-w/2, r=l+w, t=z-d/2, u=t+d
  b.quad([l,y,u],[r,y,u],[r,y,t],[l,y,t],ink)
}
export function panel(b,x,y,z,w,h,ink) {
  const l=x-w/2, r=l+w, t=y-h/2, u=t+h
  b.quad([l,t,z],[r,t,z],[r,u,z],[l,u,z],ink)
}
export function drum(b,x,y,z,w,h,d,ink,top,under) {
  const l=x-w/2, r=l+w, t=z-d/2, u=t+d, h1=y+h
  panel(b,x,y+h*.5,u,w,h,ink)
  b.quad([r,y,t],[l,y,t],[l,h1,t],[r,h1,t],ink)
  b.quad([l,y,t],[l,y,u],[l,h1,u],[l,h1,t],ink)
  b.quad([r,y,u],[r,y,t],[r,h1,t],[r,h1,u],ink)
  if (top) tile(b,x,h1,z,w,d,top)
  if (under) tile(b,x,y,z,w,-d,under)
}

// A seat-high stone lip catches the sunset. Slim metal stanchions are
// set into the inner curb and the bronze cap continues around the bends.
export function rail(site,x,z,length,yaw=0) {
  site.solid(x,.53,z,length,1.06,.105,false,yaw)
  site.draw(125,b=>{
    b.push(x,0,z,yaw)
    drum(b,0,0,0,length,.23,.17,rib,bronze)
    b.box(0,1.04,0,length,.068,.106,bronze)
    b.pop()
  })
  site.draw(70,b=>{
    b.push(x,0,z,yaw)
    const n=Math.ceil(length/1.58)
    for (let i=0;i<=n;i++) {
      const at=(i/n-.5)*(length-.07)
      panel(b,at,.625,0,.065,.79,iron)
      b.quad([at,.22,.044],[at,.22,-.044],[at,1,-.044],[at,1,.044],rib)
    }
    for (const h of [.36,.54,.72,.9]) panel(b,0,h,.029,length,.021,bronze)
    b.pop()
  })
}
