import { bays } from '../../borough/fronts.js'
import { brass,gold,copper,patina,charcoal,bronze,oyster,jade,slate,pearl,
  umber,lit,glint,pane,signal,clockface,panel,mark } from './materials.js'
import { access,seam } from './service.js'
import { picture } from './print.js'

const pi=Math.PI
const sides=[0,pi/2,pi,pi*1.5]

function around(b,width,depth,fn) {
  for (let i=0;i<4;i++) {
    b.push(0,0,0,sides[i])
    fn((i%2?width:depth)/2,i%2?depth:width,i)
    b.pop()
  }
}

// Short internal bridges between buildings in the same business. The
// ceilings and their ribbed beams are exposed when running through below.
export function gallery(p,l,n,r,f,base,h,accent) {
  const m=p.mass(l,n,r,f,base+h,'glass',0x7a797c,
    {base,trim:false,roof:false,mural:false,accent})
  const w=Math.max(m.w,m.d),d=Math.min(m.w,m.d)
  const pose=(b)=>b.push(m.x,base,m.z,m.w===w?0:pi/2)
  p.draw(Infinity,b=>{
    pose(b)
    b.quad([-w/2,0,-d/2],[w/2,0,-d/2],[w/2,0,d/2],[-w/2,0,d/2],slate)
    b.pop()
  })
  p.draw(190,b=>{
    pose(b)
    for(const side of [-1,1]) {
      const z=side*d/2
      b.box(0,.13,z,w,.62,.28,bronze)
      b.box(0,h-.46,z,w,.42,.23,{color:accent,kind:'iron'})
      b.box(0,-.12,z*.72,w,.24,.21,charcoal)
    }
    b.pop()
  })
  p.draw(70,b=>{
    pose(b)
    const panels=Math.ceil(w/3.2)
    for(let i=0;i<panels;i++) {
      const x=w*((i+.5)/panels-.5)
      b.box(x,-.075,0,.15,.17,d+.1,bronze)
      if(i%2) b.box(x,-.18,0,.21,.08,1.1,lit)
      for(const side of [-1,1]) {
        b.box(x,h/2,d*.5*side,.135,h-.56,.18,brass)
        b.box(x,h-.71,d*.5*side,w/panels,.085,.29,brass)
      }
    }
    b.pop()
  })
}

// Small vertical changes in plane break the long band of light on a
// shoulder. All piers fall between the actual panes on the elevation.
export function flutes(p,m,order) {
  const finish={arch:oyster,copper:patina,foil:pearl,gold:brass}[order]
  const glass=order==='foil'
  const stone={kind:m.kind,color:m.color}
  if(m.top>100&&m.top-m.base>27)seam(p,m)
  for(const f of m.faces) {
    if(f.arcWidth||f.width<10)continue
    const g=bays(f)
    if(!g.rows)continue
    const first=g.y0+.06, last=m.top-.15
    const n=g.cols
    const pitch=glass?5:order==='arch'?2:3
    const q=[]
    for(let i=1;i<n;i++) {
      const j=Math.min(i,n-i)
      if(j!==1&&j%pitch)continue
      const x=g.x0+(i-.5)*g.w
      q.push([x,j===1,Math.min(.57,Math.max(.23,g.w-g.ww-.1))*(j===1?1:.68)])
    }
    p.face(f,210,b=>{
      for(const [x,outer,w] of q) {
        const z=outer?.3:.19
        const a=x-w/2,r=x+w/2
        panel(b,x,(first+last)/2,z,w,last-first,outer?finish:stone)
        b.quad([a,first,.01],[a,first,z],[a,last,z],[a,last,.01],stone)
        b.quad([r,first,z],[r,first,.01],[r,last,.01],[r,last,z],stone)
      }
      if(!m.ledge)b.box(0,last-.05,.02,f.width,.32,.26,finish)
    })
    p.face(f,116,b=>{
      const h=Math.min(8,g.h*(g.rows>=5?1.92:.9))
      for(const [x,outer,w] of q) {
        const z=(outer?.3:.19)+.035
        b.box(x,last-.46,z-.045,w+.14,.67,.2,outer?gold:finish)
        panel(b,x,last-.5*h-.9,z,Math.min(.14,w*.45),h,outer?glint:finish)
        panel(b,x,first+.65,z,w*.74,1.25,finish)
        if(glass)continue
        const a=h*.22
        for(const side of [-1,1]) {
          mark(b,x,last-1.02,x+side*w*.43,last-a-.82,z+.015,.12,bronze,.045)
        }
      }
      if(order!=='arch'&&g.rows>5) {
        const y=g.y0+g.h*(g.rows-2)
        panel(b,0,y,.08,f.width,.28,finish)
        panel(b,0,y+.29,.08,f.width,.07,brass)
      }
    })
  }
}

// The pavilion is deliberately assembled as real steps. The player can
// stand on a copper cap, climb a lantern, or stop on either side of a fin.
export function crest(p,m,kind) {
  const c=Math.cos(m.yaw),s=Math.sin(m.yaw)
  const reserve=m.keepClear=[]
  m.roof=m.w*m.d>680
  function keep(x,z,w,d) {
    if(!m.roof)return
    const a=Math.abs(c),b=Math.abs(s)
    reserve.push([m.x+x*c+z*s,m.z-x*s+z*c,a*w+b*d+1.4,a*d+b*w+1.4])
  }
  const draw=(distance,fn,layer)=>p.draw(distance,b=>{
    b.push(m.x,m.top,m.z,m.yaw)
    fn(b)
    b.pop()
  },layer)
  function body(x,z,w,d,y,h,r=0) {
    if(y<=1.5)keep(x,z,w,d)
    p.solid(m.x+c*x+s*z,m.top+y+h/2,m.z-s*x+c*z,w,h,d,{yaw:m.yaw,r})
  }
  function prism(x,z,w,d,y,h,style) {
    body(x,z,w,d,y,h)
    draw(Infinity,b=>b.box(x,y+h/2,z,w,h,d,style))
  }
  function shaft(x,z,r,y,h,style,steps=12) {
    const radius=r*Math.cos(pi/steps)
    body(x,z,radius*2,radius*2,y,h,radius)
    draw(Infinity,b=>{
      b.rod([x,y,z],[x,y+h,z],r,style,steps,r,false)
      const at=i=>[x+r*Math.sin(i*2*pi/steps),y+h,z+r*Math.cos(i*2*pi/steps)]
      for(let j=1;j<steps-1;j++)b.tri(at(0),at(j),at(j+1),style)
    })
  }
  // Solve a sloped course as one walkable span. Its underside is buried
  // inside the shaft. The ends of two adjoining spans meet at one level.
  function course(a,b,depth,low,high,style,skin) {
    const h=Math.max(low,high),run=b-a
    keep((a+b)/2,0,run,depth)
    p.solid(m.x+(a+b)/2,m.top+(low+high-h)/2,m.z,depth,h,run,
      {yaw:pi/2,slope:(high-low)/run})
    draw(Infinity,batch=>{
      const z=depth/2
      batch.quad([a,low,z],[b,high,z],[b,high,-z],[a,low,-z],skin)
      batch.quad([a,0,z],[b,0,z],[b,high,z],[a,low,z],style)
      batch.quad([b,0,-z],[a,0,-z],[a,low,-z],[b,high,-z],style)
    })
  }
  const tower={prism,shaft,course,draw,w:m.w,d:m.d,seed:m.seed}
  forms[kind](tower)
}

function drum({prism,shaft,draw,w,d,seed}) {
  const r=Math.min(w,d)*.238
  const stone=seed%3===0?umber:oyster
  prism(0,0,2.52*r,2.52*r,0,2.35,stone)
  shaft(0,0,r,2.35,10.5,slate,16)
  shaft(0,0,r+.12,12.85,1.5,patina,16)
  shaft(0,0,r*.72,14.35,3.25,jade)
  shaft(0,0,r*.4,17.6,3.5,patina)
  shaft(0,0,1.36,21.1,2.2,brass,8)
  shaft(0,0,.28,23.3,2.15,bronze,5)
  draw(210,b=>{
    for(let i=0;i<16;i++) {
      b.push(0,0,0,i*pi/8)
      b.box(0,7.59,r,.59,10.52,.35,stone)
      b.push(0,0,0,pi/16)
      panel(b,0,7.4,r*.981+.045,r*.26,7.9,i%5===0?lit:pane)
      b.pop()
      b.pop()
    }
  })
  draw(98,b=>{
    for(let i=0;i<16;i++){
      b.push(0,0,0,i*pi/8)
      b.box(0,12.29,r,.91,.77,.59,brass)
      b.box(0,3.01,r,.99,1.05,.57,stone)
      b.box(0,15.94,r*.72,.18,3.19,.16,copper)
      if(!(i%2))b.box(0,19.34,r*.4,.14,3.36,.16,gold)
      b.push(0,0,0,pi/16)
      for(const y of [5.8,9.4,10.1])panel(b,0,y,r*.981+.075,r*.27,.126,bronze)
      b.pop()
      b.pop()
    }
    b.rod([0,12.96,0],[0,13.17,0],r+.21,brass,16,r+.21,false)
    b.rod([0,25.3,0],[0,25.62,0],.31,glint,6)
  })
}

function dial({prism,shaft,draw,w,seed}) {
  const size=Math.min(w*.6,16)
  const green=seed%3===0
  const color=green?jade:bronze
  prism(0,0,size+2,size+2,0,1.3,slate)
  prism(0,0,size,size,1.3,10.5,color)
  prism(0,0,size+.42,size+.42,11.8,1.2,green?patina:oyster)
  prism(0,0,size*.74,size*.74,13,2.4,green?jade:copper)
  prism(0,0,size*.49,size*.49,15.4,1.9,color)
  shaft(0,0,1.64,17.3,2.6,brass,8)
  shaft(0,0,.21,19.9,1.87,patina,6)
  draw(320,b=>around(b,size,size,z=>{
    panel(b,0,6.56,z+.18,9.62,9.62,clockface,picture(0))
  }),'bourse')
  draw(175,b=>around(b,size,size,z=>{
    for(const side of [-1,1]){
      b.box(side*(z-.31),6.55,z,.52,10.45,.53,green?patina:umber)
      b.box(side*4.96,6.55,z,.24,10,.51,brass)
      b.box(0,6.55+side*4.95,z,10.13,.23,.51,brass)
    }
    b.box(0,12.72,z+.19,size+.49,.2,.23,gold)
    panel(b,0,14.2,z*.74+.063,size*.52,1.63,charcoal)
    panel(b,0,16.17,z*.49+.073,size*.42,.48,patina)
  }))
  draw(76,b=>{
    around(b,size,size,z=>{
      for(const side of [-1,1]){
        const x=(z+5.06)*.5*side
        panel(b,x,6.5,z+.076,.42,9.07,pane)
        panel(b,x,6.5,z+.096,.13,8.51,lit)
        for(const y of [2.12,3.18,9.91,10.97])panel(b,x,y,z+.12,.62,.12,brass)
      }
      for(let i=-4;i<=4;i++)panel(b,i*.88,14.2,z*.74+.095,.67,1.03,i%3?pane:lit)
      for(const side of [-1,1])b.box(4.55*side,14.06,z*.741,.25,2.12,.29,brass,pi*.25)
      panel(b,0,15.28,z*.74+.105,size*.69,.14,brass)
      panel(b,0,16.27,z*.49+.095,size*.42,.086,gold)
      b.push(0,6.56,z+.18)
      escapement(b)
      b.pop()
    })
    b.sphere(0,21.78,0,.3,.36,.3,gold,6,4)
  })
}

// The printed hands show through as shadows behind the actual metal.
// The scale follows the inset of picture(0) inside its 128-pixel square.
function escapement(b) {
  const unit=9.62/124.8
  for(let i=0;i<12;i++){
    const x=Math.sin(i*pi/6)*unit,y=Math.cos(i*pi/6)*unit
    mark(b,x*37,y*37,x*47,y*47,.045,.125,i%3?brass:gold,.157)
  }
  for(const [x,y,w,z] of [[-25,19,.38,.067],[28,29,.29,.088]]){
    mark(b,-x*unit*.28,-y*unit*.28,x*unit,y*unit,z,w,charcoal,.094)
    mark(b,x*unit*.26,y*unit*.26,x*unit*.91,y*unit*.91,z+.019,.074,brass,.026)
  }
  mark(b,.31,.98,-1.18,-3.07,.126,.056,copper)
  b.rod([0,0,.022],[0,0,.182],.334,charcoal,8,.301)
  b.rod([0,0,.178],[0,0,.236],.163,gold,8,.119)
}

function organ({prism,draw,w,d,seed}) {
  const casing=seed%3===1?oyster:seed%3===2?jade:slate
  const gilding=seed%3===1?brass:pearl
  const pitch=w*.146
  prism(0,0,pitch*5+.9,d*.72,0,1.45,casing)
  for(let i=-2;i<=2;i++) {
    const x=i*pitch, depth=d*(.48+.105*Math.abs(i))
    const top=17.4-Math.abs(i)*3.47
    prism(x,0,pitch,depth,1.45,top-1.45,casing)
    draw(220,b=>{
      for(const s of [-1,1]) {
        const z=depth/2
        b.push(x,0,0,s===1?0:pi)
        panel(b,0,(top+1.45)/2,z+.09,pitch*.66,top-1.53,charcoal)
        if(s===1)b.box(0,top-.14,0,pitch+.11,.34,depth+.12,gilding)
        b.box(0,top*.5+.86,z,.28,top-1.79,.44,gilding)
        b.pop()
      }
    })
    draw(104,b=>{
      const cut=pitch*.5-.23
      const n=depth*.5-.33
      b.quad([x-cut,top+.055,n],[x+cut,top+.055,n],
        [x+cut,top+.055,-n],[x-cut,top+.055,-n],casing)
      for(const j of [-2,-1,0,1,2])b.box(x,top+.078,n*.38*j,pitch-.41,.06,.09,bronze)
      for(const sign of [-1,1]) {
        b.push(x,0,0,sign===1?0:pi)
        for(const j of [-1,1]) {
          const a=j*pitch*.17
          panel(b,a,(top+3)/2,depth/2+.14,pitch*.16,top-4.52,lit)
          for(let y=4.3;y<top-1.48;y+=1.4) {
            panel(b,a,y,depth/2+.188,pitch*.19,.18,copper)
          }
        }
        b.pop()
      }
    })
  }
  // Each end of the lantern has its own receding bank of vertical lights.
  // Carry the five steps around the corner with a grille over the glass.
  draw(183,b=>{
    for(const s of [-1,1]){
      b.push(s*pitch*2.5,0,0,s*pi*.5)
      for(let j=-3;j<=3;j++) {
        const x=j*d*.089, h=7.88-.72*Math.abs(j)
        panel(b,x,1.95+h*.5,.064,1.81,h,charcoal)
        panel(b,x,2.35+h*.5,.11,.57,h-1.53,j%2?pane:lit)
        for(const sign of [-1,1]){
          panel(b,x+sign*.59,2.13+h*.5,.092,.17,h-.85,gilding)
          mark(b,x+sign*.62,h+1.73,x,h+2.08,.124,.14,brass)
        }
      }
      b.box(0,1.88,.055,d*.62,.16,.29,gilding)
      b.pop()
    }
  })
  draw(82,b=>{
    for(const s of [-1,1]){
      b.push(s*pitch*2.5,0,0,s*pi*.5)
      for(let j=-3;j<=3;j++){
        const x=j*d*.089, h=7.88-.72*Math.abs(j)
        for(let y=3.16;y<h+1.17;y+=1.03)panel(b,x,y,.148,1.11,.106,bronze)
        b.box(x,2.22,.046,.98,.28,.17,brass)
      }
      b.pop()
    }
  })
}

function torch({prism,shaft,draw,w,d,seed}) {
  const side=seed&1?1:-1
  const x=side*w*.09, h=seed%2?7:5.5
  const skin=seed%3===1?patina:bronze
  prism(x,0,w*.52,d*.53,0,h,slate)
  access(draw,3,x-w*.26,0,d*.53,h,seed)
  prism(x,0,w*.52+.3,d*.53+.3,h,.6,skin)
  prism(x,0,3.9,4.5,h+.6,3.4,brass)
  shaft(x,0,.57,h+4,4.3,skin,7)
  shaft(x,0,.235,h+8.3,19-h-8.3,pearl,5)
  draw(Infinity,b=>b.rod([x,19,0],[x,19.56,0],.29,signal,5))
  draw(165,b=>{
    b.push(x)
    around(b,w*.52,d*.53,(z,width,i)=>{
      if(i===3)return
      panel(b,0,h/2,z+.09,width-1.2,h-1.16,charcoal)
      for(const s of [-1,1])b.box((width*.5-.36)*s,h/2,z,.43,h,.29,skin)
    })
    for(const u of [-1,1]) {
      const y=h+4
      b.rod([1.56*u,y,1.3],[.51*u,y+3,0],.1,copper,4)
      b.rod([1.56*u,y,-1.3],[.51*u,y+3,0],.1,copper,4)
    }
    b.pop()
  })
  draw(81,b=>{
    b.push(x)
    around(b,w*.52,d*.53,(z,width,i)=>{
      if(i===3)return
      for(let y=.74;y<h-.64;y+=.49)panel(b,0,y,z+.128,width-1.3,.14,bronze)
    })
    around(b,3.9,4.5,z=>{
      panel(b,0,h+2.28,z+.046,2.8,2.69,lit)
      for(let i=-1;i<=1;i++)panel(b,i*.77,h+2.29,z+.072,.19,2.71,bronze)
    })
    b.pop()
  })
}

function vent({prism,shaft,draw,w,d,seed}) {
  const a=w*.53, t=d*.49, x=w*.094*(seed%2?1:-1)
  const h=4.8+seed%3
  access(draw,2,x,-t/2,a,h,seed)
  prism(x,0,a,t,0,h,bronze)
  prism(x,0,a+.25,t+.25,h,.54,slate)
  prism(x-a*.18,0,a*.49,t*.68,h+.54,2.1,jade)
  shaft(x+a*.31,0,.22,h+.54,4.61,pearl,4)
  draw(196,b=>{
    b.push(x)
    around(b,a,t,(z,width,i)=>{
      if(i===2)return
      panel(b,0,h*.5,z+.08,width-1.18,h-1.03,charcoal)
      panel(b,0,h-.43,z+.135,width-.34,.15,brass)
    })
    b.pop()
  })
  draw(89,b=>{
    b.push(x)
    around(b,a,t,(z,width,i)=>{
      if(i===2)return
      for(let i=1;i<9;i++)panel(b,0,.5+i*(h-1.1)/9,z+.118,width-1.13,.1,slate)
      for(const s of [-1,1]) {
        const k=(width*.5-.25)*s
        b.box(k,h*.5,z,.39,h,.22,patina)
      }
    })
    b.box(a*.31,h+5.12,0,.23,.26,.2,signal)
    b.pop()
  })
}

// A diagonal seam rises to a narrow service fin. Small dishes sit in
// the lee of it. The thin white-metal edge is visible from the river.
function blade({prism,shaft,draw,course,w,d}) {
  const a=w*.39,z=d*.28,x=-a-.63
  const left=9.3,right=3.72
  access(draw,3,x-1.26,0,2*z+.62,10.52,1)
  access(draw,1,a,0,2*z,right,0)
  const y=u=>left+(right-left)*(u+a)/(2*a)
  course(-a,a,2*z,left,right,slate,patina)
  prism(x,0,2.52,2*z+.62,0,10.52,bronze)
  shaft(x,z*.28,.28,10.52,6.38,pearl,6)
  draw(Infinity,b=>{
    b.quad([a,0,z],[a,0,-z],[a,right,-z],[a,right,z],bronze)
    b.quad([-a,left-.61,z+.13],[a,right-.61,z+.13],[a,right,z+.13],[-a,left,z+.13],cold)
    b.box(x,16.9,z*.28,.58,.47,.58,signal)
  })
  draw(218,b=>{
    for(const s of [-1,1]){
      b.push(0,0,0,s===1?0:pi)
      b.box(x*s,5.28,z+.31,.77,10.65,.12,pearl)
      for(let i=0;i<11;i++) {
        const u=(i-5)*a*.17,h=y(u*s)-1.81
        panel(b,u,h*.5+.52,z+.084,a*.116,h,i===2?lit:charcoal)
      }
      b.pop()
    }
    b.beam([-a,left-.26,0],[a,right-.26,0],2*z+.22,.61,pearl)
  })
  draw(85,b=>{
    for(let i=0;i<9;i++){
      const u=(i-4)*a*.214
      b.box(u,y(u)+.021,0,.142,.09,2*z+.32,brass)
    }
    for(const s of [-1,1]){
      b.box(x,7.51,s*z,2.7,.42,.66,brass)
      b.box(x,10.43,z*.58*s,2.64,.24,.67,pearl)
      b.rod([x,10.55,s*z*.63],[x,13.61,z*.28],.044,pearl,4)
    }
    b.box(x,12.7,z*.28,1.73,.11,.16,patina)
  })
}

const cold={color:0x88dadd,glow:-1.36,kind:'glass'}

// A long reading room under a folded skylight, finished in standing-seam
// copper. The slivers of exposed glass turn the last sun into long lines.
function vault({course,draw,w,d}) {
  const a=w*.384,z=d*.365
  const heights=[6.9,9.8,12.1,13.47,12.1,9.8,6.9]
  const at=i=>a*(i-3)/3
  access(draw,1,a,0,z*2,heights[0],2)
  access(draw,3,-a,0,z*2,heights[0],3)
  for(let i=0;i<6;i++) {
    const u=at(i),v=at(i+1),h=heights[i],k=heights[i+1]
    course(u,v,z*2,h,k,patina,pane)
    draw(220,b=>{
      for(const s of [-1,1]) {
        b.push(0,0,0,s===1?0:pi)
        const height=Math.min(h,k)-1.25
        for(let j=0;j<2;j++) {
          const x=s*(u+(j+.5)*(v-u)*.5)
          panel(b,x,height/2+.7,z+.09,1.77,height,(i+j)%4===1?lit:jade)
        }
        b.box(u*s,h/2,z,.31,h,.31,pearl)
        b.beam([u*s,h+.02,z],[v*s,k+.02,z],.26,.41,brass)
        b.pop()
      }
      for(const t of [-.63,-.19,.19,.63]){
        b.beam([u,h+.033,t*z],[v,k+.033,t*z],.121,.18,patina)
      }
    })
    draw(96,b=>{
      b.box(u,h+.02,0,.12,.156,z*2,pearl)
      for(const s of [-1,1]){
        const x=u+(v-u)*.5
        b.box(x,(h+k)*.5+.023,s*z*.47,.11,.14,z,brass)
      }
    })
  }
  draw(Infinity,b=>{
    for(const s of [-1,1]) {
      b.quad([s*a,0,s*z],[s*a,0,-s*z],[s*a,heights[0],-s*z],[s*a,heights[0],s*z],jade)
    }
  })
}

const forms={drum,dial,organ,torch,vent,blade,vault}
