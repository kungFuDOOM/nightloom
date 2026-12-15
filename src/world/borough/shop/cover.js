import {GRADE,clamp} from './joinery.js'

// Walking and drawing share the same profile, from the wall out to the
// leading edge. Local X follows the street and +Z points to the sidewalk.
// Beyond 1.02 m there may not be a full body width of open air
// between the awning and a shelter or café parasol at the curb.
function roof(x,w,back,depth,high,low=high,thickness=.083) {
  return {x,w,back,depth,high,low,thickness}
}

function stall(q,floor) {
  const w=q.w-.282
  const top=Math.min(q.g.ground-.39,4.465)
  if(q.header==='slope') {
    // A sign stretched over a pitched awning. Limit the high edge to a
    // running leap, leaving room to stand on the display underneath it.
    const height=Math.min(top,4.155)
    const rise=Math.min(.714,height-Math.max(2.64,floor+2.076))
    if(!q.byStation&&rise>.326) {
      const x=q.blade ? -q.hand*.127 : 0
      const width=w-(q.blade ? .423 : .165)
      const depth=.251+clamp(rise*1.181+q.motif*.094,.653,.769)
      q.roof=roof(x,width,.251,depth,height,height-rise)
      q.sign={top:height,h:rise}
      return
    }
    q.header='sign'
  }
  let h=Math.min(q.header==='hanging' ? .77 : clamp(w*.103,.49,.854),top-2.56)
  if(q.canopy&&!q.byStation&&top-h>2.601) {
    const lean=q.motif<.39 ? .635 : q.motif<.74 ? .371 : .128
    const drop=q.motif<.39 ? .161 : .106
    const fringe=q.motif<.39&&(q.seed&4) ? .079 : 0
    const low=Math.max(2.451,floor+1.92+drop+fringe)
    const available=top-low-.098
    if(available>.453) {
      h=Math.min(h,available)
      const x=q.blade ? -.148*q.hand : 0
      const width=w-(q.blade ? .461 : .163)
      const high=top-h+.001
      q.roof=roof(x,width,.296,1.018,high,Math.max(high-lean,low))
      q.roof.drop=drop
    }
  }
  q.sign={top,h}
}

function lobby(q) {
  const {g,step}=q
  const old=q.kind==='deco'
  const hotel=q.f.m.type==='suite'
  if(q.kind!=='office'&&!(old&&(q.seed&2)&&q.f.m.type!=='arc'&&!q.publicHall)) return
  const top=step.h+Math.min(g.ground-step.h-.67,q.w>2.36 ? 2.57 : 2.274)
  if(g.ground-top<=1.06||q.byStation) return
  const width=Math.min(q.w-.18,5.32)-.18
  const height=hotel ? .392 : .326
  const deck=top+(hotel ? .233 : .272)
  q.roof=roof(0,width,.02,1.02,deck+height,deck+height,height)
}

function loading(q) {
  if(q.byStation||!q.f.street||(q.seed&3)===0||q.w<3.8&&q.f.m.cut>0) return
  const w=q.w-.48, door=w>4.13
  const width=Math.min(4.96,w-(door ? 2.06 : 0))+(door ? 1.99 : 0)
  const x=door ? q.hand*(.956-.994) : 0
  const high=Math.min(3.59,q.g.ground-1.11)+.422
  q.roof=roof(x,width+.28,.034,1.016,high,high,.154)
}

// Project the two footprints onto both pairs of local axes. A body
// can touch the top of one object and the underside of another up to
// two radii away. Use 0.71 m of separation, doubled for full widths.
function nearby(f,w,d,u,v,c,s,width,depth) {
  const a=Math.abs(f.nz*c+f.nx*s)
  const b=Math.abs(f.nz*s-f.nx*c)
  return Math.abs(f.nz*u-f.nx*v)*2<=w+width*a+depth*b+1.42 &&
         Math.abs(f.nx*u+f.nz*v)*2<=d+width*b+depth*a+1.42 &&
         Math.abs(u*c-v*s)*2<=width+w*a+d*b+1.42 &&
         Math.abs(u*s+v*c)*2<=depth+w*b+d*a+1.42
}

function clearance(p,q) {
  const {f}=q
  // Include the whole bay and its projecting display under the sign.
  const x=f.x+q.x*f.nz+.615*f.nx,z=f.z-q.x*f.nx+.615*f.nz
  let floor=0
  for(const o of p.obstacles) {
    const top=o.y+o.h*.5-GRADE
    if(top<.1||top>1.7) continue
    if(!nearby(f,q.w,1.23,o.x-x,o.z-z,Math.cos(o.yaw),Math.sin(o.yaw),o.w,o.d)) continue
    floor=Math.max(floor,top)
  }
  return floor
}

// A balcony on the next house, or around a chamfered corner, can
// still catch the head of someone standing at the edge of this roof.
function headroom(p,f,x,z,w,d,height) {
  for(const m of p.masses) {
    if(!m.trim||!m.ground) continue
    for(const g of m.faces) {
      if(g.hidden||g.arcWidth||g.width<2.45) continue
      const u=g.x+.6*g.nx-x,v=g.z+.6*g.nz-z
      if(!nearby(f,w,d,u,v,g.nz,g.nx,g.width,1.2)) continue
      g.awningTop=Math.max(g.awningTop??GRADE,GRADE+height)
    }
  }
}

export function covers(p,walls) {
  for(const t of walls) for(const q of t.parts) {
    if(q.role==='shop') stall(q,q.canopy||q.header==='slope' ? clearance(p,q) : 0)
    else if(q.role==='works') loading(q)
    else if(q.role==='hall') lobby(q)
    const {f}=q
    // Model the end piers separately so a grazing camera can still
    // look through the gap between them.
    if(f.street&&!q.byStation&&(q.sign||q.role==='hall')){
      const w=q.sign ? q.w-.282 : Math.min(q.w-.18,5.32)
      const pier=q.sign ? (w<4.46 ? .165 : .191) : Math.min(w*.118,q.kind==='deco' ? .295 : .198)
      const h=q.sign ? q.sign.top-q.sign.h : q.g.ground-.438
      const d=q.sign ? .314 : .279
      for(const side of [-1,1]){
        const u=q.x+side*(w-pier)*.5
        const x=f.x+f.nz*u+f.nx*d*.5,z=f.z-f.nx*u+f.nz*d*.5
        p.solid(x,GRADE+h*.5,z,pier,h,d,
          {tag:'trim',grip:false,roof:false,player:false,yaw:f.yaw})
      }
    }
    if(q.sign&&!q.byStation&&q.header!=='slope') {
      const {top,h}=q.sign
      const hanging=q.header==='hanging'
      const width=q.w-.282
      const span=hanging ? Math.min(width*.762,5.709) : width+.064
      const d=hanging ? .6 : q.motif>.54 ? .422 : .352
      const x=f.x+f.nz*q.x+f.nx*d*.5, z=f.z-f.nx*q.x+f.nz*d*.5
      p.solid(x,GRADE+top-h*.5,z,span,h,d,
        {tag:'trim',grip:false,roof:false,player:false,yaw:f.yaw})
    }
    if(!q.roof) continue
    const {x,w,back,depth,high,low,thickness}=q.roof
    const cx=f.x+f.nz*(x+q.x)+f.nx*(back+depth)*.5
    const cz=f.z-f.nx*(x+q.x)+f.nz*(back+depth)*.5
    const d=depth-back
    p.solid(cx,GRADE+(high+low-thickness)*.5,cz,w,thickness,d,{
      tag:'awning',yaw:f.yaw,grip:false,roof:true,slope:(low-high)/d
    })
    f.awningTop=Math.max(f.awningTop??GRADE,GRADE+high)
    headroom(p,f,cx,cz,w,d,high)
  }
}
