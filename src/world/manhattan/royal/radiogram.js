import { metalwork, slab, piers, place, panel, flute, mast, both, brass, tin, ink,
  seal, honey, coral, flame } from './metal.js'
import { entrance } from './lobby.js'
import { service } from './terrace.js'

const silver={kind:'zinc',color:0xddd0c5}
const lead={kind:'iron',color:0x675b70}
const mauve={kind:'zinc',color:0x96798c}
const opal={kind:'zinc',color:0xe3a995,glow:-.48}
const edge={kind:'zinc',color:0xffbf92,glow:.84}
const smoke={kind:'glass',color:0x393558}
const amber={color:0xffbc91,glow:-1.29}

// Hollow scallops cast in two leaves. Deep lavender glazing is set into
// the copper backing and raised seams carry light up the overlapping fans.
// There is a walkable, open gallery behind each leaf of the parapet.
function dial(p,f,y,h,n,level) {
  const r=f.width*.498
  // Projecting edges of the sill over the lower gallery.
  const trim={tag:'trim',player:false,grip:false,roof:false}
  place(p,f,0,y-.06,-.072,2*r,.37,1.19,trim)
  place(p,f,0,y-.38,.26,f.width,.12,.73,trim)
  const ray=(a,k=1,z=.36)=>[-r*Math.cos(a)*k,y+.02+h*Math.sin(a)*k,z]
  const step=Math.PI/n
  // The slopes are the same chords as the glass above the roof edge.
  // Crop each chord at the walkable deck before registering its solid.
  for(let i=0;i<n;i++) {
    let [x0,y0]=ray(i*step), [x1,y1]=ray((i+1)*step)
    const depth=Math.max(y0,y1)-f.top
    if(depth<.01) continue
    if(y0<f.top) {
      x0+=(f.top-y0)*(x1-x0)/(y1-y0)
      y0=f.top
    }
    if(y1<f.top) {
      x1+=(f.top-y1)*(x0-x1)/(y0-y1)
      y1=f.top
    }
    const slope=(y1-y0)/(x1-x0)
    place(p,f,(x0+x1)*.5,(y0+y1-depth)*.5,-.09,.91,depth,x1-x0,
      {yaw:f.yaw+Math.PI/2,slope:Math.abs(slope)<.001?0:slope})
  }
  metalwork(p,f,b=>{
    for(let i=0;i<n;i++){
      const a=step*i,c=a+step
      const x=ray(a,.887,.43),u=ray(c,.887,.43),A=ray(a,1,-.54),C=ray(c,1,-.54)
      const L=ray(a,1,.43),R=ray(c,1,.43),o=ray(0,0,.43)
      const l=ray(a+.047,.797,.224),r=ray(c-.047,.797,.224),mid=ray((a+c)*.5,.205,.224)
      b.tri(ray(0,0,-.54),A,C,lead)
      b.quad(L,R,C,A,silver)
      b.quad(x,u,R,L,(i+level)%3===1?edge:flame)
      // Each window sits on its own three folded reveals. The upper
      // reveal catches the low sun even on the shade side of the drum.
      b.quad(o,u,r,mid,(i+level)%2?mauve:tin)
      b.quad(u,x,l,r,opal)
      b.quad(x,o,mid,l,(i+level)%3===1?tin:silver)
      b.tri(mid,r,l,smoke)
    }
    b.box(0,y-.06,-.072,2*r,.37,1.19,lead)
  })
  p.face(f,208,b=>{
    for(let i=0;i<n;i++){
      const a=step*i,c=a+step
      const top=ray((a+c)*.5,.205,.252),l=ray(a+.047,.797,.252),u=ray(c-.047,.797,.252)
      b.tri(top,ray((a+c)*.5,.745,.252),l,i%3===0?{color:0x955472,kind:'glass'}:seal)
      b.quad(l,u,ray(c-.047,.819,.289),ray(a+.047,.819,.289),ink)
      if(i) b.beam(ray(a,.11,.426),ray(a,.89,.426),.16,.162,i%2?opal:tin)
    }
    b.rod([0,y,.28],[0,y,.69],Math.min(.92,r*.081),brass,7)
    b.rod([0,y,.69],[0,y,.78],Math.min(.58,r*.052),coral,7)
  })
  p.face(f,81,b=>{
    for(let i=0;i<n;i++){
      const a=step*i,c=a+step
      b.beam(ray(a,.98,.449),ray(c,.98,.449),.056,.052,flame)
      b.quad(ray(a,.845,-.557),ray(a,.872,-.557),ray(c,.872,-.557),ray(c,.845,-.557),seal)
      if(i) b.quad(ray(a-.009,.31,-.571),ray(a-.009,.977,-.571),ray(a+.009,.977,-.571),ray(a+.009,.31,-.571),tin)
      for(const s of both) {
        const angle=a+step*(.5+s*.17)
        b.quad(ray(angle-.007,.53,.269),ray(angle+.007,.53,.269),
          ray(angle+.007,.741,.269),ray(angle-.007,.741,.269),mauve)
      }
    }
  })
}

function crown(p,yaw) {
  let bottom=210
  for(let i=0;i<6;i++){
    const w=43-5.9*i, y=214+7.6*i, h=11.3-.81*i
    const m=slab(p,w,w,bottom,y+h*.56,0,'blank',0x584660,yaw)
    for(const f of m.faces){
      dial(p,f,y,h,i<4?7:5,i)
      p.face(f,143,b=>{
        const centre=(y+m.base)*.5
        panel(b,0,centre,.098,w,.68,ink)
        b.box(0,y-.38,.26,w,.12,.73,tin)
        const n=Math.floor(w/.7)
        for(let j=0;j<n;j++){
          panel(b,w*((j+.5)/n-.5),centre,.22,.26,.63,lead)
        }
      })
    }
    bottom=m.top
  }
  const cupola=slab(p,9.2,9.2,bottom,262.5,2.5,'blank',0x866779,yaw)
  for (const f of cupola.faces){
    metalwork(p,f,b=>{
      flute(b,0,bottom,262.1,-.1,f.width*.79,.51,silver,lead)
      panel(b,0,259.52,.48,.53,4.26,honey)
    })
  }
  mast(p,47,36,[[262.5,3.23,silver],[267.9,1.99,opal],[271,1.04,ink],[283,.64,lead],[292.32,.29]])
}

// The projecting wings meet the long ribs in a low chevron. Each fin
// rests on a shoulder of the stone tower even where the plan twists.
function horns(p,f,wing) {
  const w=wing?8.62:5.25, d=wing?3.72:2.33
  const top=wing?195:207
  for(const s of both){
    const u=(wing?9.34:15.26)*s
    place(p,f,u,(top+155)*.5,d*.49,w,top-155,d*1.02)
    place(p,f,u,top+1.25,d*.6,w*.68,2.5,d*.84)
  }
  metalwork(p,f,b=>{
    for(const s of both){
      const u=(wing?9.34:15.26)*s
      flute(b,u,155,top,-.08,w,d+.08,lead,mauve)
      flute(b,u,top,top+2.5,d*.17,w*.68,d*.852,tin,silver)
      flute(b,u,155,top-1,d-.1,w*.36,.235,silver,lead)
      panel(b,u,(183+top)*.5-.6,d+.18,.66,top-183,opal)
      if(!wing) b.beam([u,201,d+.26],[0,209.4,d+.26],.97,.47,opal)
    }
  })
  p.face(f,190,b=>{
    for(const s of both){
      const u=(wing?9.34:15.26)*s
      for(const j of both) {
        b.box(u+j*.257*w,(top+155)*.5,d,.18,top-155,.26,tin)
        b.box(u+j*.132*w,top-9,d+.144,.098,15.3,.14,brass)
        panel(b,u+j*.205*w,top+1.26,d*1.02+.042,.32,2.14,lead)
      }
      b.box(u,top-.39,d*.56,w+.15,.597,d*.95,silver)
      b.box(u,top+2.49,d*.6,w*.7,.1,d*.88,lead)
      if(!wing){
        b.beam([u,200,d+.26],[0,208.4,d+.26],.23,.39,coral)
        for(let i=0;i<5;i++){
          const t=(i+1)/6
          b.box(u*t,209.4-t*8.4,d*.48,.41,.35,d*1.08,lead)
        }
      }
    }
  })
}

export function radiogram(p) {
  p.paving=0x867178
  const lobby=slab(p,87,69,-19.25,-7.75,8,'blank',0xb3a4a5)
  entrance(p,lobby,1)
  const base=slab(p,87,69,-7.75,112,8,'deco',0x908392)
  const block=slab(p,73,63,112,134,5,'office',0x817589,-.05)
  const studio=slab(p,61,54,134,155,5,'deco',0x8e8093,-.16)
  const yaw=-.425
  const spire=slab(p,48,44,155,210,3,'deco',0x574a68,yaw)
  for(const m of [base,block,studio,spire]) piers(p,m,lead,m===spire?tin:mauve,m===spire)
  service(p,base,block,2)
  service(p,block,studio,3)
  for(const f of spire.faces) if(f.width>10) horns(p,f,f.width<40)
  crown(p,yaw)
}
