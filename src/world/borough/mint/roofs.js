import { bays } from '../fronts.js'
import {
  pair, brass, gilt, blue, steel, shadow, ivory, green, amber, ruby,
  panel, floor, line, jewel, frustum, faces, rectangle, reed, hipRoof
} from './workshop.js'

function rooftop(p,m,range,fn) {
  p.draw(range,b=>{
    b.push(m.x,m.top,m.z)
    fn(b)
    b.pop()
  })
}

// These small machine houses are actually accessible from the terraces.
// An inset door, vents, roof coping and a rubber mat give a sense of scale.
function services(b,x,z,w=3.2,h=2.8,d=2.6) {
  b.push(x,0,z)
  floor(b,0,.035,0,w+.68,d+.74,shadow)
  b.box(0,h-.08,0,w+.19,.16,d+.2,steel)
  const front=d*.5
  panel(b,-.42,1.11,front+.04,1.19,2.22,shadow)
  panel(b,-.42,1.08,front+.061,1.03,2.16,blue)
  panel(b,-.42,1.58,front+.086,.57,.53,amber)
  panel(b,-.09,1,front+.087,.23,.062,brass)
  panel(b,.85,1,front+.04,.8,.89,shadow)
  for (let i=0;i<6;i++) panel(b,.85,.67+i*.13,front+.07,.71,.066,steel)
  b.pop()
}

// Octagonal, twelve-sided and hexagonal crowns belong to the same generation
// of savings halls. Each has a glazed drum with a copper weathering cap.
export function lantern(p,m,color,h) {
  m.roof=false
  m.mural=false
  const sides=h>20 ? 12 : h>10 ? 10 : 8
  const r=h>20 ? 6.3 : h>10 ? 5.2 : 4.1
  const metal={kind:'iron',color}, bottom=h*.17, sill=h*.54
  const rim=r*.87, span=2*rim*Math.sin(Math.PI/sides), offset= rim*Math.cos(Math.PI/sides)
  const dz=-r-2
  function drum(lo,hi,radius) {
    p.solid(m.x,m.top+(lo+hi)*.5,m.z,2*radius,hi-lo,2*radius,{r:radius})
  }
  const inside=(1+Math.cos(Math.PI/sides))*.5
  drum(0,bottom+.26,r*inside)
  drum(bottom+.26,sill+.44,rim*inside)
  // Split the cap into two courses. A few extra sectors keep the corners
  // of the wide eaves from projecting through the narrow upper pitch.
  const first=sill+.44, step=(h*.84-first)*.5
  const sectors=sides+4, eaves=(rim+.25)*inside, neck=1.02*inside
  const waist=(eaves+neck)*.5
  hipRoof(p,m.x,m.top+first,m.z,sectors,eaves,waist,step)
  hipRoof(p,m.x,m.top+first+step,m.z,sectors,waist,neck,step,step)
  drum(first,h*.90,.8)
  drum(h*.90,h,.34)
  p.solid(m.x,m.top+1.4,m.z+dz,3.2,2.8,2.6)
  rooftop(p,m,Infinity,b=>{
    const ring=(lo,hi,a,c,style)=>b.rod([0,lo,0],[0,hi,0],a,style,sides,c,false)
    b.box(0,1.34,dz,3.2,2.68,2.6,green)
    ring(0,bottom,r,r,metal)
    ring(bottom,bottom+.55,r,rim,brass)
    ring(bottom+.55,sill,rim,rim,blue)
    ring(sill,sill+.44,rim,rim+.25,gilt)
    ring(sill+.44,h*.84,rim+.25,1.02,metal)
    b.rod([0,h*.84,0],[0,h,0],1.02,brass,6,.11)
  })
  rooftop(p,m,Infinity,b=>{
    for (let i=0;i<sides;i++) {
      b.push(0,0,0,Math.PI*(2*i+1)/sides)
      const high=sill-bottom-.9
      panel(b,0,sill-high*.5-.2,offset+.085,span*.69,high,amber)
      panel(b,0,sill-high*.5-.2,offset+.185,.17,high,brass)
      b.pop()
    }
    b.rod([0,h-.24,0],[0,h+.2,0],.19,ruby,6)
  })
  rooftop(p,m,130,b=>{
    for (let i=0;i<sides;i++) {
      const t=Math.PI*(2*i+1)/sides
      b.push(0,0,0,t)
      b.beam([span*.5,sill+.2,offset+.14],[.16,h*.84,.97],.13,.14,gilt)
      b.push(0,0,offset)
      reed(b,-span*.44,bottom+.32,sill+.11,.4,.23,metal,brass)
      b.pop()
      panel(b,0,bottom*.5,offset/.87+.09,span*.67,bottom*.67,shadow)
      for (let j=0;j<4;j++)
        panel(b,0,bottom*(.255+j*.16),offset/.87+.16,span*.67,.081,metal)
      b.pop()
    }
    b.rod([0,h*.84-.095,0],[0,h*.85+.13,0],1.16,gilt,sides)
    b.push(0,0,dz,Math.PI)
    services(b,0,0)
    b.pop()
  })
  rooftop(p,m,70,b=>{
    // Narrow conduit to the roof hatch. Its feet are weighted with brick.
    for (const a of pair) {
      const x=a*1.02
      b.box(x,.19,dz+2.2,.092,.13,2.3,steel)
      b.box(x,.09,dz+1.74,.25,.18,.35,0x8e5449)
    }
  })
}

// Screen the air plant with widely spaced combs. The screen runs up one
// side of the core and folds over it. The open end faces the river.
export function penthouse(p,m,color) {
  m.roof=false
  m.mural=false
  const w=m.w*.55, d=Math.min(m.d*.64,18)
  const tall=m.top>150, x=w*.31
  const h=tall ? 8.1+(m.top%7)*.88 : 5.3
  const mast=tall ? 14+(m.top%9)*1.53 : 8.5
  const edge={kind:'zinc',color}
  const shade={kind:'stone',color:tall ? 0x1f2345 : 0x432f45,ao:.68}
  const shell={kind:'stone',color:tall ? 0x41445b : 0x604959,ao:.87}
  m.tar=tall ? 0x304256 : 0x453950
  function box(x,z,y,w,h,d) {
    p.solid(m.x+x,m.top+y,m.z+z,w,h,d)
  }
  box(0,0,h*.5,w,h,d)
  box(x,-d*.16,h+mast*.5,.46,mast,.46)
  box(-w*.3,d*.5+1.32,1.41,3.2,2.82,2.6)
  rooftop(p,m,Infinity,b=>{
    b.box(-w*.3,1.34,d*.5+1.32,3.2,2.68,2.6,green)
    b.box(0,h*.5-.19,0,w,h-.38,d,shell)
    b.box(0,h-.28,0,w+.84,.56,d+.72,edge)
    b.rod([x,h-.13,-d*.16],[x,h+mast,-d*.16],.402,edge,6,.107)
    for (const a of pair)
      b.box(a*w*.49,h*.5,0,.54,h+.4,d+.83,edge)
    rectangle(b,w,d,(size,side)=>{
      const outer=side%2 ? .201 : .114
      for(const s of pair)
        panel(b,s*size*.216,h*.49,outer,size*.35,h*.61,shade)
      panel(b,0,h*.7,outer+.053,size*.84,.294,brass)
      panel(b,0,h*.127,outer+.042,size*.915,h*.102,shade)
      if(tall) for(const s of pair)
        line(b,s*size*.423,h*.889,s*size*.126,h*.699,outer+.074,.291,edge)
      for(let j=-2;j<=2;j++)
        panel(b,j*size*.158,h*.497,outer+.102,.278,h*.71,j===0 ? amber : edge)
    })
    for(const s of pair) floor(b,s*w*.37,h+.052,0,w*.084,d-.66,shade)
  })
  rooftop(p,m,240,b=>{
    b.box(x,h+mast,-d*.16,.21,.48,.22,ruby)
    b.box(x,h+.7,-d*.16,2.14,1.64,2.1,steel)
    for (const a of pair) b.box(0,h-.73,a*(d*.5+.08),w-.42,.22,.21,amber)
  })
  rooftop(p,m,135,b=>{
    rectangle(b,w,d,(size,side)=>{
      const count=Math.floor(size/1.41), step=(size-1.2)/count
      const outer=side%2 ? .23 : .154
      for(let i=0;i<=count;i++)
        b.box((i-count*.5)*step,h*.47,.159,.144,h*.927,.305,edge)
      const slots=tall ? 12 : 7
      for(let j=0;j<slots;j++){
        const y=(.22+.46*(j+.35)/slots)*h
        for(const s of pair)
          panel(b,s*size*.216,y,outer,size*.341,.11,steel)
      }
      for(let j=-2;j<=2;j++) {
        const x=j*size*.159
        jewel(b,x,h*.118,.346,.658,.55,brass,edge)
      }
    })
    for (const a of pair) {
      const start=[x,h+mast*.53,-d*.16]
      b.rod(start,[x*.54+a*w*.19,h,d*.38],.039,steel,4)
      b.rod(start,[x*.54+a*w*.19,h,-d*.38],.039,steel,4)
    }
    services(b,-w*.3,d*.5+1.32)
    for(let i=-1;i<=1;i++){
      b.box(-w*.13,h+.24,i*d*.245,w*.37,.6,d*.21,steel)
      b.rod([-w*.13,h+.5,i*d*.245],[-w*.13,h+.62,i*d*.245],d*.093,shadow,10)
    }
  })
  rooftop(p,m,65,b=>{
    for (let i=-1;i<=1;i++) {
      b.push(-w*.13,h+.68,i*d*.245)
      for (let j=0;j<7;j++) {
        b.push(0,0,0,j*Math.PI*2/7)
        floor(b,.033,0,d*.053,d*.029,d*.076,steel)
        b.pop()
      }
      b.pop()
    }
    for (let i=0;i<4;i++) {
      const y=h+mast*(.27+i*.15)
      b.box(x,y,-d*.16,1.46,.057,.08,edge)
      b.box(x+.58,y+.23,-d*.16,.09,.57,.11,brass)
    }
  })
}

// The dormers follow the pitch of a steep standing-seam mansard roof.
// Wide, flat summits leave a safe landing between the chimney pots.
export function dormers(p,m) {
  m.roof=false
  m.mural=false
  const w=m.w-1.68,d=m.d-1.68,h=4.7
  const face=m.color===0xc68374 ? green : blue
  const seam=m.color===0xc68374 ? 0x9cb7a0 : 0x74818a
  for (let i=0;i<6;i++) p.solid(m.x,m.top+h*(i+.5)/6,m.z,w-(i+.5)*.75,h/6,d-(i+.5)*.75)
  for (const a of pair) p.solid(m.x+a*(w*.5-4.6),m.top+h+1.34,m.z-2,1.32,2.68,3)
  p.solid(m.x,m.top+h+1.4,m.z+1.3,3.2,2.8,2.6)
  rooftop(p,m,Infinity,b=>{
    frustum(b,0,h,w,d,w-4.5,d-4.5,face,m.tar)
    b.box(0,h+1.34,1.3,3.2,2.68,2.6,m.color)
    for (const a of pair)
      b.box(a*(w*.5-4.6),h+1.28,-2,1.32,2.8,3,m.color)
  })
  rooftop(p,m,Infinity,b=>{
    rectangle(b,w,d,size=>{
      const n=Math.floor((size-4)/4), pitch=(size-4)/n
      for(let i=0;i<n;i++) {
        const x=(i-(n-1)*.5)*pitch
        panel(b,x,1.83,-.21,2.04,2.6,ivory)
        panel(b,x,1.79,-.11,1.52,2.09,blue)
        b.tri([x-1.2,3.13,-.19],[x+1.2,3.13,-.19],[x,3.87,-.19],ivory)
      }
    })
  })
  rooftop(p,m,125,b=>{
    rectangle(b,w,d,size=>{
      const n=Math.floor((size-4)/4), pitch=(size-4)/n
      for(let i=0;i<n;i++) {
        const x=(i-(n-1)*.5)*pitch
        for (const a of pair) {
          const e=x+a*1.02
          b.tri([e,.54,-.21],[e,3.13,-.21],[e,3.13,-1.6],m.color)
          b.quad([e,3.13,-.19],[e,3.13,-1.64],[x,3.87,-1.94],[x,3.87,-.19],face)
          panel(b,x+a*.34,1.79,-.06,.61,1.76,(i%5===2) ? amber : 0x626679)
          for (const j of [1,2]) {
            const u=x+a*pitch*j/4
            b.quad([u-.031,0,.07],[u+.031,0,.07],[u+.031,h,-2.18],[u-.031,h,-2.18],seam)
          }
        }
        b.box(x,.56,-.29,2.46,.21,.51,m.color)
        b.box(x,3.1,-.93,2.4,.16,1.63,ivory)
        panel(b,x,1.89,-.02,1.48,.08,m.color)
        jewel(b,x,3.39,-.13,.42,.38,brass)
      }
    })
    b.push(0,h)
    services(b,0,1.3)
    b.pop()
    for(const a of pair) {
      const x=a*(w*.5-4.6)
      b.box(x,h+2.51,-2,1.56,.24,3.18,ivory)
      for(let j=0;j<3;j++) {
        b.rod([x,h+2.67,-3+j],[x,h+3.29,-3+j],.27,0xa35846,6,.31)
        b.rod([x,h+3.27,-3+j],[x,h+3.32,-3+j],.235,shadow,6)
      }
    }
  })
}

// Tapered limestone fins on four of the older high-rises.
export function flutes(p,m,color) {
  m.trim=false
  m.mural=false
  const material={kind:'stone',color}
  const side=f=>Math.abs(f.nx*f.nz)<.1
  const pitch=f=>{
    const v=bays(f)
    return v.cols<3 ? f.width*.33 : (v.cols*.5-1)*v.w
  }
  for (const f of m.faces) if (side(f)) {
    const dx=pitch(f)
    for (const a of pair)
      p.solid(f.x+a*f.nz*dx+f.nx*.09,m.top+1.41,f.z-a*f.nx*dx+f.nz*.09,.78,2.82,.79,{yaw:f.yaw})
  }
  p.draw(Infinity,b=>{
    faces(b,m,f=>{
      if (!side(f)) return
      for (const a of pair)
        b.box(a*pitch(f),m.top+1.33,.09,.81,2.98,.79,material)
    })
  })
  p.draw(240,b=>{
    faces(b,m,f=>{
      if (!side(f)) return
      for (const a of pair) reed(b,a*pitch(f),m.base,m.top,.95,.41,material,m.color)
    })
  })
  p.draw(130,b=>{
    faces(b,m,f=>{
      const v=bays(f)
      if (side(f)) {
        for (let j=2;j<v.cols-1;j++) {
          const x=(j-v.cols*.5)*v.w
          reed(b,x,m.base,m.top,.51,.22,m.cornice,material)
          jewel(b,x,m.top-1.55,.32,.68,2.09,brass,material)
        }
        for(const a of pair) {
          const x=a*pitch(f)
          panel(b,x,(m.base+m.top)*.5,.49,.14,m.top-m.base,gilt)
          jewel(b,x,m.top+1.04,.545,.6,1.27,gilt,brass)
          b.box(x,m.top+2.63,.09,.93,.21,.91,brass)
        }
      } else {
        for(let i=0;i<v.cols;i++) {
          const x=v.x0+i*v.w
          line(b,x-v.w*.45,m.top-.84,x,m.top-1.74,.17,.23,material)
          line(b,x,m.top-1.74,x+v.w*.45,m.top-.84,.17,.23,material)
          jewel(b,x,m.top-1,.27,.58,.93,gilt,brass)
        }
      }
      panel(b,0,m.top-.52,.16,f.width,.32,material)
    })
  })
}

// One active printing plant and an old factory changed into studios. The
// same pitched rooflights have different widths, glazing and smoke stacks.
export function foundry(p,m) {
  m.roof=false
  m.mural=false
  const x=m.w*.5-4, z=m.d*.5-4, w=m.w-15, d=m.d-5
  const n=Math.floor(d/6), pitch=d/n
  const h=m.w>35 ? 21 : 13
  p.solid(m.x+x,m.top+h*.5,m.z+z,2.26,h,2.26,{r:1.13})
  p.solid(m.x+x,m.top+1.4,m.z-z,3.2,2.8,2.6)
  // Each pitch meets the tar at one end and leaves a vertical glass
  // face at the other. Keep the real drop at each sawtooth.
  for (let i=0;i<n;i++)
    p.solid(m.x-3,m.top,m.z-d*.5+pitch*(i+.5),w,2.18,pitch,{slope:-2.18/pitch})
  rooftop(p,m,Infinity,b=>{
    b.box(x,1.34,-z,3.2,2.68,2.6,m.color)
    b.rod([x,0,z],[x,h-.2,z],1.46,m.color,8,.93)
    b.push(-3,0,-d/2)
    for(let i=0;i<n;i++){
      const u=i*pitch, v=u+pitch
      b.quad([-w/2,0,v],[w/2,0,v],[w/2,2.18,u],[-w/2,2.18,u],steel)
      b.quad([w/2,0,u],[-w/2,0,u],[-w/2,2.18,u],[w/2,2.18,u],blue)
      for(const a of pair) b.tri([a*w/2,0,v],[a*w/2,0,u],[a*w/2,2.18,u],m.color)
    }
    b.pop()
  })
  rooftop(p,m,135,b=>{
    b.rod([x,h-.82,z],[x,h,z],1.11,0x8b715c,8)
    b.rod([x,h-.05,z],[x,h+.06,z],.76,shadow,8)
    for(let j=1;j<=6;j++)
      b.rod([x,h*j/7,z],[x,h*j/7+.144,z],1.54-j*.075,blue,8)
    services(b,x,-z)
    b.push(-3,0,-d/2)
    for(let i=0;i<n;i++) {
      const u=i*pitch, v=u+pitch, count=Math.round(w/2.2)
      b.box(0,2.16,u,w+.31,.18,.24,blue)
      for(let j=0;j<count;j++){
        const dx=(j/count-.5)*w
        const c=(j+i*3)%7
        panel(b,dx+w/count*.5,1.11,u-.11,w/count-.13,1.82,c===3 ? amber : c===1 ? 0xb09887 : 0x6c8591)
        b.quad([dx,.08,v],[dx+.088,.08,v],[dx+.088,2.26,u],[dx,2.26,u],blue)
      }
    }
    b.pop()
  })
}

// Three generations of the same stone-and-bronze office tower. The
// piers on the long shaft continue as corner ribs up to an observation
// level. These are occupied rooms with deep reveals and an outdoor walk.
export function observatory(p,m,color,style) {
  flutes(p,m,color)
  m.roof=false
  m.tar=style==='lantern' ? 0x293053 : 0x364456
  const x=m.x, z=m.z, y=m.top
  const pier={kind:'stone',color}
  const indigo=0x293253, bronze=0xb16a47, oxide=0x3a7773
  const floors=[]
  const stage=(base,top,w,d,cut,body,trim=brass,u=0)=>{
    const frame=p.mass(x+u-w*.5,z-d*.5,x+u+w*.5,z+d*.5,y+top,'deco',body,{
      base:y+base,cut,familySeed:m.familySeed,accent:color,roof:false,trim:false,mural:false
    })
    frame.rows=Math.max(1,Math.round((top-base)/4))
    frame.cornice=trim.color
    frame.tar=body===indigo ? oxide : indigo
    floors.push({frame,trim})
    return frame
  }
  let deck
  if(style==='lantern') {
    stage(0,9.2,16.7,17.7,2.6,m.color,pier)
    stage(9.2,20.5,12.6,13.6,3.4,indigo,gilt)
    stage(20.5,24.5,11.51,12.48,3.4,bronze,brass)
    deck=stage(24.5,34.9,7.48,8.36,2.08,oxide,gilt)
  } else if(style==='wings') {
    stage(0,8.8,17.68,12.77,1.49,m.color,pier)
    for(const a of pair)
      stage(8.8,18.5,2.76,8.7,.57,bronze,gilt,a*6.69)
    stage(8.8,14.2,10.55,9.11,1.8,indigo,brass)
    deck=stage(14.2,23.1,7.12,7.86,2.31,bronze,gilt)
  } else {
    stage(0,7.9,17.9,13.03,2.1,m.color,pier)
    stage(7.9,16.3,10.98,10.26,2.71,0x435674,gilt)
    deck=stage(16.3,25.6,6.58,6.37,1.52,indigo,gilt)
  }
  const pole=style==='wings' ? 6.2 : style==='lantern' ? 14.85 : 23.7
  const slate={kind:'stone',color:indigo}
  const summit=deck.top
  p.solid(x,summit+pole*.5,z,.69,pole,.69,{r:.345})
  p.draw(Infinity,b=>{
    for(const {frame:q,trim} of floors) {
      const h=q.top-q.base, focus=q===deck
      faces(b,q,f=>{
        const angled=Math.abs(f.nx*f.nz)>.1
        const w=f.width
        if(angled) {
          panel(b,0,q.base+h*.5,.22,w*.51,h,focus ? brass : pier)
          panel(b,0,q.base+h*.5,.297,w*.224,h-.61,slate)
          if(q.base>m.top) jewel(b,0,q.top-1.62,.365,w*.79,2.89,focus ? amber : gilt,trim)
        } else {
          for(const s of pair)
            panel(b,s*(w*.5-.36),q.base+h*.5,.211,.62,h,trim)
          panel(b,0,q.top-.77,.24,w,.69,trim)
          if(focus) {
            panel(b,0,q.base+h*.46,.222,w*.61,h*.78,slate)
            for(const s of pair)
              panel(b,s*w*.131,q.base+h*.48,.273,w*.196,h*.62,amber)
          }
        }
      })
    }
    b.rod([x,summit,z],[x,summit+pole,z],.68,gilt,7,.134)
    b.rod([x,summit+pole*.24,z],[x,summit+pole*.31,z],.736,green,7,.68)
    b.rod([x,summit+pole-.17,z],[x,summit+pole+.16,z],.209,ruby,5)
  })
  p.draw(126,b=>{
    for(const {frame:q,trim} of floors) faces(b,q,f=>{
      const {cols,w,h,rows}=bays(f)
      if(Math.abs(f.nx*f.nz)>.1) {
        for(const s of pair) {
          const x=f.width*.36*s
          reed(b,x,q.base,q.top-.28,.27,.26,trim,blue)
        }
      } else {
        if(q===deck) {
          panel(b,0,(q.top+q.base)*.5,.313,.167,q.top-q.base-.37,brass)
          for(const s of pair) panel(b,0,q.base+h+s*.23,.358,f.width,.13,steel)
        } else {
          for(let j=1;j<cols;j++){
            const u=w*(j-cols*.5)
            reed(b,u,q.base,q.top-.34,.43,.27,pier,brass)
          }
          for(let j=1;j<rows;j++)
            panel(b,0,q.base+h*j,.135,f.width,.166,steel)
        }
        for(const s of pair) {
          const x=s*(f.width*.5-.36)
          line(b,x,q.top-1.24,x*.48,q.top-2.61,.347,.131,trim)
          jewel(b,x,q.top-1.22,.409,.49,1.33,gilt,brass)
        }
      }
    })
    b.push(x,summit,z)
    for(const s of pair) for(const c of pair)
      b.beam([0,pole*.43,0],[1.88*s,0,1.75*c],.089,.104,brass)
    for(let i=0;i<5;i++) {
      const t=pole*(.49+i*.085)
      b.box(0,t,0,1.88-i*.233,.089,.115,blue)
      b.box(.8-i*.116,t+.18,0,.052,.39,.062,brass)
    }
    b.pop()
  })
}
