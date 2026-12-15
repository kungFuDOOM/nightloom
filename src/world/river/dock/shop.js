// All heights here are in world metres. Local +z is inboard.
export const deck = -19.05
export const tide = -22.2
export const iron = color => ({kind:'iron',color})
export const paint = color => ({kind:'paint',color})
export const light = (color,glow) => ({kind:'light',color,glow})
export const tar = iron(0x322b3e)
export const steel = iron(0x596074)
export const edge = iron(0xafa198)
export const gold = paint(0xecaa48)
export const salt = paint(0xf2dcb7)
export const soda = light(0xffb26d,-1.75)
export const flare = light(0xff4628,1.85)
export const sides = [-1,1]

export function frame(ctx,x,z,yaw=0,tag='crane') {
  const s = Math.sin(yaw), c = Math.cos(yaw)
  const point = (u,y,v) => [x + c*u + s*v, y, z + c*v - s*u]
  const solid = (u,y,v,w,h,d,options) => {
    ctx.solid(...point(u,y,v),w,h,d,{yaw,tag,...options})
  }
  const contact = (u,y,v,rx,rz,k) => ctx.contact(...point(u,y,v),rx,rz,k,yaw)

  // Narrow upright slices follow steep shafts. Only the exposed fittings
  // at panel joints are suitable for a line, never the holes in the web.
  function shaft(a,b,w,d,step=.2) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]
    const n = Math.ceil(Math.hypot(dx,dz)/step) || 1
    for (let j=0; j<n; ++j) {
      const t = (j+.5)/n
      solid(a[0]+dx*t,a[1]+dy*t,a[2]+dz*t,w,Math.abs(dy)/n,d,{grip:false})
    }
  }
  return {point,solid,shaft,contact}
}

// Small stock for handrails, guys and rigging. Hide both ends in the joints.
export function line(b,a,z,r,color=steel) {
  b.rod(a,z,r,color,r<.05?3:4,r,false)
}

export function rail(b,x0,z0,x1,z1,y,color=steel,count=1,high=1.05) {
  for (const h of [high*.54,high]) line(b,[x0,y+h,z0],[x1,y+h,z1],.041,color)
  for (let i=0; i<=count; ++i) {
    const x=x0+(x1-x0)*i/count,z=z0+(z1-z0)*i/count
    line(b,[x,y,z],[x,y+high,z],.045,color)
  }
}

export function hatch(b,x,y,z,w,h,n,reverse=1,color=gold) {
  const step = w/(2*n+1)
  for (let i=0; i<n; ++i) {
    const u = x - w*.5 + step*(i*2+1)
    const d = reverse*step
    b.quad([u,y-h/2,z],[u+step,y-h/2,z],[u+step+d,y+h/2,z],[u+d,y+h/2,z],color)
  }
}

// Seven-segment stencil with clipped tips for machinery ID and berth numbers.
const figures = [0x77,0x24,0x5d,0x6d,0x2e,0x6b,0x7b,0x25,0x7f,0x6f]
export function stencil(b,text,x,y,z,h,color=salt) {
  const r=h*.25,t=h*.073
  for (let j=0; j<text.length; ++j) {
    const u=x+(j-(text.length-1)*.5)*r*2.85-(text[j]==='1'?r*.65:0)
    const bits=figures[+text[j]]
    for (let i=0; i<7; ++i) {
      if (!(bits & (1<<i))) continue
      const off=i%3
      const cy=y+(2-(i-off)/1.5-(off ? 1 : 0))*r
      if (off===0) {
        b.quad([u-r,cy-t,z],[u+r,cy-t,z],[u+r-t*.52,cy+t,z],[u-r+t*.52,cy+t,z],color)
      } else {
        const cx=u+(off===1 ? -r : r)
        b.quad([cx-t,cy-r+t*.6,z],[cx+t,cy-r+t,z],[cx+t,cy+r-t*.6,z],[cx-t,cy+r-t,z],color)
      }
    }
  }
}

// Narrow brush lettering on old fascia boards. Each pair is a point in a
// four by six grid. A space lifts the brush.
const letters={
  A:'002640 1232',B:'00063645443303 3342413000',C:'4536160501103041',
  D:'00062645413000',E:'46060040 0333',F:'460600 0333',
  H:'0600 4640 0343',I:'1636 2620 1030',K:'0006 460340',
  L:'060040',M:'0006234640',N:'00064046',O:'103041453616050110',
  P:'00063645443303',R:'00063645443303 2340',
  S:'453616050413334241301001',T:'0646 2620',U:'060110304146',
  V:'062046',W:'0610233046',X:'0640 0046',Y:'062346 2320'
}
export function lettersOn(b,str,x,y,z,h,color=salt) {
  const size=h/6,r=size*.48
  for(let i=0;i<str.length;++i) {
    const u=x+(i-(str.length-1)*.5)*size*5.87
    for(const path of (letters[str[i]] || '').split(' ')) {
      for(let j=2;j<path.length;j+=2) {
        const a=u+(+path[j-2]-2)*size,c=u+(+path[j]-2)*size
        const v=y+(+path[j-1]-3)*size,w=y+(+path[j+1]-3)*size
        const k=r/Math.hypot(c-a,w-v)
        const dx=(c-a)*k,dy=(w-v)*k
        b.quad([a-dx*.57-dy,v-dy*.57+dx,z],[a-dx*.57+dy,v-dy*.57-dx,z],
          [c+dx*.57+dy,w+dy*.57-dx,z],[c+dx*.57-dy,w+dy*.57+dx,z],color)
      }
    }
  }
}
