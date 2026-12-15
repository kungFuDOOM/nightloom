export const paint = color => ({kind:'paint',color})
export const iron = color => ({kind:'iron',color})
export const glow = (color,strength=1.5) => ({kind:'light',color,glow:strength})
export const ink=iron(0x292934), belt=iron(0x3b3945), wire=iron(0x544d55),
  slate=iron(0x435767), zinc={kind:'zinc',color:0xb19989}, grease={kind:'tar',color:0x343139},
  verdigris=paint(0x438785), aqua=paint(0x75a9a0), clay=paint(0x944336),
  orange=paint(0xe96232), yellow=paint(0xe9a848), sand=paint(0xe2ca98), chalk=paint(0xf3dfb9),
  rubber={kind:'tar',color:0x343139}, glass={kind:'glass',color:0x476478},
  lamp=glow(0xffba75,-2.35), white=glow(0xbfe9ff,-1.8)
export const sides = [-1,1]
export const tau = Math.PI*2
export const mix = (a,b,t) => a.map((u,i)=>u+t*(b[i]-u))
export function cable(b,from,to,r=.05,col=wire) {
  b.rod(from,to,r,col,4,r,false)
}
export function sag(b,a,c,dip,r=.063,col=wire,count=5) {
  let last=a
  for (let j=1;j<=count;j++) {
    const t=j/count, p=mix(a,c,t)
    p[1]-=dip*4*t*(1-t)
    b.rod(last,p,r,col,3,r,false)
    last=p
  }
}

// Axle along Z. Flanges, hanging fenders, cable sheaves and lifebuoys.
export function annulus(b,x,y,z,r,inner,depth,col,count=12,trim=col,side=col) {
  function point(i,r,v) {
    const a=i*tau/count
    return [x+r*Math.cos(a),y+r*Math.sin(a),z+v*depth*.5]
  }
  for (let i=0;i<count;i++) {
    const j=i+1, face=i%3===0 ? trim : col
    const a=point(i,r,1), d=point(j,r,1), e=point(i,r,-1), f=point(j,r,-1)
    const u=point(i,inner,1), v=point(j,inner,1), m=point(i,inner,-1), n=point(j,inner,-1)
    b.quad(a,d,v,u,face).quad(e,m,n,f,face)
    b.quad(a,e,f,d,side).quad(u,v,n,m,side)
  }
}

// Hand-painted stencils. Each stroke is a narrow trapezoid so it can end with
// a clipped corner or miss the next stroke, like an old broken paint mask.
const letters = {
  A:[[0,0,.42,1],[.58,1,1,0],[.2,.42,.8,.42]],
  C:[[.95,1,.23,1],[.1,.85,.1,.15],[.2,0,1,0],[.23,1,.1,.85],[.1,.15,.23,0]],
  E:[[.1,0,.1,1],[.1,1,1,1],[.1,.52,.78,.52],[.1,0,1,0]],
  I:[[.5,1,.5,0]],
  L:[[.1,1,.1,0],[.1,0,1,0]],
  N:[[.1,0,.1,1],[.1,.96,.9,.06],[.9,0,.9,1]],
  R:[[.1,0,.1,1],[.1,1,.8,1],[.84,.96,.84,.58],[.8,.53,.12,.53],[.47,.5,.95,0]],
  S:[[1,1,.12,1],[.1,.97,.1,.55],[.1,.55,.92,.45],[.92,.43,.92,.04],[.9,0,0,0]],
  T:[[0,1,1,1],[.5,.99,.5,0]],
  U:[[.1,1,.1,.05],[.12,0,.88,0],[.9,.05,.9,1]],
  1:[[.23,.85,.56,1],[.57,1,.57,0]],
  2:[[0,1,.9,1],[.9,1,.9,.55],[.9,.55,.1,.45],[.1,.43,.1,0],[.1,0,1,0]],
  4:[[.62,1,0,.35],[.88,1,.88,0],[0,.35,1,.35]],
  7:[[0,1,1,1],[.93,.98,.24,0]]
}
export function stencil(b,text,x,y,z,h,side,col=sand) {
  const width=.64*h
  for (let i=0;i<text.length;i++) {
    const cx=x+side*(i-(text.length-1)/2)*h*.85
    for (const [a,c,d,e] of letters[text[i]]??[]) {
      const angle=Math.atan2((e-c)*h,(d-a)*width)
      function p(u,v,f) {
        return [cx+side*((u-.5)*width-f*.061*h*Math.sin(angle)),
          y+(v-.5+f*.061*Math.cos(angle))*h,z]
      }
      b.quad(p(a,c,-1),p(d,e,-1),p(d,e,1),p(a,c,1),col)
    }
  }
}

export function panel(b,x,y,z,w,h,col) {
  b.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],col)
}
export function mark(b,x,y,z,w,d,col) {
  b.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],col)
}
export function bars(b,x,y,z,w,h,count,col=yellow) {
  for(let j=0;j<count;j++) {
    const k=x-w/2+(j+.45)*w/count, t=w/count*.32
    b.quad([k-t,y-h/2,z],[k+t,y-h/2,z],[k+t+.43*h,y+h/2,z],[k-t+.43*h,y+h/2,z],col)
  }
}

// Railings are open in the middle for the deck crane and line handlers.
export function rail(b,a,c,height=1.04,col=slate,pitch=2.6) {
  const n=Math.ceil(Math.hypot(c[0]-a[0],c[2]-a[2])/pitch)
  for (let j=0;j<=n;j++) {
    const [x,y,z]=mix(a,c,j/n)
    cable(b,[x,y,z],[x,y+height,z],.046,col)
  }
  const up=([x,y,z],f)=>[x,y+height*f,z]
  cable(b,up(a,1),up(c,1),.052,col)
  cable(b,up(a,.48),up(c,.48),.032,col)
}
export function ladder(b,x,y,z,h,width=.48,col=yellow) {
  for(const s of sides) cable(b,[x+s*width/2,y,z],[x+s*width/2,y+h,z],.05,col)
  for(let j=.28;j<h;j+=.34) cable(b,[x-width/2,y+j,z],[x+width/2,y+j,z],.025,col)
}

// Collision stays inside each box girder. Keeping the open spaces between
// them clear makes a pass through the portal possible in either direction.
export function girder(solid,start,end,w,d,steps) {
  const dy=(end[1]-start[1])/steps
  for(let i=0;i<steps;i++) {
    const [x,y,z]=mix(start,end,(i+.5)/steps)
    solid(x,y,z,w,dy,d)
  }
}
// Chips and drip marks concentrated on the exposed plate edges.
export function flakes(b,x,y,z,w,col,rand,count=12) {
  for(let i=0;i<count;i++) {
    const u=x+(rand()-.5)*w*.9,d=.014+rand()**2*w*.054
    const h=.016+rand()**3*.169
    b.tri([u,y,z],[u+d,y,z],[u+d*.34,y-h,z],col)
    if(i%3===0) panel(b,u-.039,y-h*.6,z,.027,h*.54,col)
  }
}
export function flood(b,x,y,z,body=ink,bulb=white) {
  b.box(x,y,z,.709,.378,.219,body)
  b.box(x,y+.186,z+.049,.816,.096,.411,body)
  b.box(x,y-.023,z+.121,.594,.259,.077,bulb)
}
export function lineCoil(n,x,y,z,r,col=wire) {
  function point(i) {
    const angle=i*tau/13, q=.53+.0118*i
    return [x+r*q*Math.cos(angle),y+.047+.0021*i,z+r*q*Math.sin(angle)*.87]
  }
  for(let j=0;j<39;j++) n.rod(point(j),point(j+1),.055,col,4,.055,false)
}
