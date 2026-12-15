import {bays} from '../fronts.js'
import {
  pair, brass, gilt, green, verdigris, blue, steel, shadow, ivory, buff, amber,
  panel, floor, line, jewel, faces, obstacle, reed, rectangle, hipRoof
} from './workshop.js'

const chalk={kind:'stone',color:0xd3ae8e}
const pale={kind:'zinc',color:0xb8c5ae}
const ox={kind:'iron',color:0x3f735f}
const rust={kind:'iron',color:0xae6042}
const brick={kind:'brick',color:0x8c4140}
const indigo={kind:'iron',color:0x353548}
const bright={kind:'light',color:0xff9771,glow:-1.38}
const glass={kind:'glass',color:0x617e89}
const smoke={kind:'glass',color:0x413e58}
const spot=(p,range,x,y,z,fn)=>p.draw(range,b=>{
  b.push(x,y,z)
  fn(b)
  b.pop()
})

export function reserve(m,x,z,w,d) {
  m.keepClear ??= []
  m.keepClear.push([x,z,w,d])
}

// A weathered wood stave tank, high on a pair of cross-braced iron bents.
// The narrow ledge at the waterline is for the inspection ladder.
export function cistern(p,m,x,z,h=5.2,color=0x876052) {
  const y=m.top,r=2.65, roof=h+5.57
  const wood={kind:'wood',color}
  reserve(m,x,z,7.34,7.34)
  p.solid(x,y+h+2.71,z,5.17,5.47,5.17,{r:2.585})
  for(const a of pair) for(const c of pair)
    p.solid(x+1.71*a,y+h*.5,z+1.71*c,.31,h,.31)
  // Run the facets through the little center plug so there is a
  // continuous surface underfoot on a crossing from eave to eave.
  hipRoof(p,x,y+roof-.02,z,10,2.93,0,1.3)
  spot(p,Infinity,x,y,z,b=>{
    for (const a of pair) for(const c of pair)
      b.box(a*1.71,h*.5,c*1.71,.31,h,.31,indigo)
    b.box(0,h-.13,0,5.49,.29,5.49,blue)
    b.rod([0,h,0],[0,roof,0],r,wood,10,r,false)
    b.rod([0,roof-.02,0],[0,roof+1.28,0],2.93,ox,10,.27)
    b.rod([0,roof-.31,0],[0,roof-.09,0],r+.134,indigo,10,r+.134,false)
  })
  spot(p,240,x,y,z,b=>{
    rectangle(b,3.42,3.42,()=>{
      for(const a of pair)
        b.beam([a*1.65,.32,.14+a*.078],[-a*1.65,h-.32,.14+a*.078],.14,.16,blue)
    })
    for (let j=0;j<4;j++)
      b.rod([0,h+.53+j*1.23,0],[0,h+.66+j*1.23,0],r+.071,indigo,10,r+.071,false)
    for(const a of pair) b.box(r+.25,h*.5+3.1,a*.32,.091,h+6.2,.091,rust)
  })
  spot(p,132,x,y,z,b=>{
    for(let i=0;i<10;i++){
      b.push(0,0,0,(i+.5)*Math.PI*.2)
      for(const a of pair) panel(b,a*.39,h+2.67,2.563,.041,5.17,shadow)
      panel(b,0,h+2.67,2.567,.044,5.17,shadow)
      b.beam([.91,roof,2.81],[.09,roof+1.32,.21],.052,.083,verdigris)
      b.pop()
    }
    for(let i=0;i<Math.floor((h+6.07)/.36);i++) b.box(r+.26,.27+i*.36,0,.057,.054,.72,steel)
    b.rod([-.59,0,-1],[-.59,h,-1],.136,green,6)
    b.rod([1,0,.55],[1,h,.55],.17,steel,6)
    floor(b,0,.057,0,5.41,5.41,{color:m.tar,kind:'tar',ao:.5})
  })
}

// A common city retrofit. A library or plant house fitted to a deep
// setback, with a glazed clerestory, roof vents and a shade on one side.
export function greenhouse(p,m,x,z,w,d,bronze=false) {
  const y=m.top
  const metal=bronze ? rust : green
  reserve(m,x,z,w+1,d+1)
  p.solid(x,y+2.1,z,w,4.2,d)
  for(const a of pair)
    p.solid(x,y+4.2,z+a*d*.25,w,2.14,d*.5,{slope:-a*4.28/d})
  // The narrow raised vent is a real step above the two sloping panes.
  p.solid(x,y+6.61,z,w-.85,.68,1.17)
  spot(p,Infinity,x,y,z,b=>{
    b.box(0,2.1,0,w,4.2,d,glass)
    b.box(0,.35,0,w+.44,.72,d+.3,metal)
    b.box(0,4.11,0,w+.41,.46,d+.29,metal)
    for(const a of pair) {
      b.quad([-w/2,4.2,a*d/2],[w/2,4.2,a*d/2],[w/2,6.34,0],[-w/2,6.34,0],glass)
      b.tri([w/2*a,4.2,-d/2],[w/2*a,4.2,d/2],[w/2*a,6.34,0],bronze ? buff : verdigris)
    }
    b.box(0,6.61,0,w-.85,.68,1.17,metal)
  })
  spot(p,240,x,y,z,b=>{
    const count=Math.ceil(w/2.23)
    for(let i=0;i<=count;i++){
      const u=w*(i/count-.5)
      for(const a of pair) {
        b.box(u,2.13,a*d*.5,.17,4.43,.26,metal)
        b.beam([u,4.23,a*d*.5],[u,6.44,0],.133,.17,pale)
        if (i<count) {
          const shade=(i+count+a*3)%5
          panel(b,u+w/(count*2),2.35,a*(d*.5+.094),w/count-.25,2.88,shade===2 ? amber : shade===1 ? smoke : 0x958178)
        }
      }
    }
  })
  spot(p,128,x,y,z,b=>{
    for(const a of pair) {
      b.push(a*w*.5,0,0,a*Math.PI*.5)
      panel(b,0,2.22,.067,d-.36,3.12,blue)
      const n=Math.max(3,Math.round(d/1.44))
      for(let i=0;i<n;i++) {
        const u=d*((i+.5)/n-.5)
        panel(b,u,2.18,.132,d/n-.27,2.91,(i+a)%3===0 ? amber : smoke)
        panel(b,u,2.94,.19,d/n-.15,.134,metal)
      }
      for(let i=-2;i<=2;i++) panel(b,0,4.95+i*.17,.071,d*.35,.089,metal)
      b.pop()
      b.box(0,2.98,a*(d*.5+.15),w,.086,.088,metal)
      b.box(0,6.66,a*.62,w-1.41,.14,.089,shadow)
    }
  })
}

// Riveted colonnades and pale glazed brick pick out the two wings of
// the confectionery works. A slot of open sky extends down to the court.
function ribs(p,m,high) {
  m.trim=false
  m.mural=false
  const major=f=>Math.abs(f.nx)>.999 && f.width>14
  const profile=(b,f,range)=>{
    const {cols,w,y0,h}=bays(f)
    for(let i=1;i<cols;i++) {
      const x=w*(i-cols*.5)
      const strong=i===1 || i===cols-1 || !(i%3)
      if(range===Infinity && strong && major(f))
        b.box(x,(m.top+y0)*.5,.17,.88,m.top-y0,.44,high ? chalk : brick)
      if(range===240 && strong) {
        panel(b,x,(m.top+y0)*.5,.48,.19,m.top-y0,high ? rust : ivory)
        jewel(b,x,m.top-1.69,.532,.81,2.18,gilt,brass)
      }
      if (range===130 && !(strong && major(f))) {
        reed(b,x,y0,m.top-.31,strong ? .85 : .6,strong ? .41 : .206,high ? chalk : buff,brick)
        if(!strong) panel(b,x,(m.top+y0)*.5,.293,.076,m.top-y0,brass)
      }
    }
    if(range===Infinity && major(f))
      b.box(0,m.top-.61,.094,f.width-.13,.82,.48,brick)
    if(range===130) {
      for(let j=1;y0+j*h<m.top-h*.5;j+=4) {
        const y=y0+j*h
        panel(b,0,y,.094,f.width,.38,brick)
        panel(b,0,y+.19,.136,f.width,.094,chalk)
      }
      b.box(0,m.top-.24,.25,f.width,.26,.41,ivory)
    }
  }
  for(const range of [Infinity,240,130])
    p.draw(range,b=>faces(b,m,f=>{
      if(f.hidden || (m.base>21 && Math.abs(f.nz)>.999 && f.z>29 && f.z<42))return
      profile(b,f,range)
    }))
}

// A pair of open landings hangs in the lightwell. Stagger them so the
// route from the court to either roof stays open from several directions.
function links(p) {
  for(const [x,y] of [[49,30],[42.3,42.5]]) {
    p.solid(x,y-.29,35.25,3.83,.58,9.5)
    spot(p,Infinity,x,y,35.25,b=>{
      b.box(0,-.29,0,3.83,.58,9.64,green)
      for(const a of pair) {
        b.box(a*1.85,.77,0,.12,.11,9.57,brass)
        for(const c of pair)
          b.beam([a*1.67,-2.91,c*4.86],[a*1.67,-.47,c*2.29],.19,.22,rust)
      }
    })
    spot(p,131,x,y,35.25,b=>{
      for(const a of pair) {
        b.box(a*1.85,.29,0,.066,.069,9.64,steel)
        for(let j=-4;j<=4;j++) b.box(a*1.85,.38,j*1.04,.087,.919,.089,green)
      }
      floor(b,0,.035,0,3.39,9.48,0x887462)
      for(let j=-10;j<=10;j++) floor(b,0,.079,.44*j,3.39,.03,blue)
    })
  }
}

function belt(p,m,color) {
  p.draw(240,b=>faces(b,m,f=>{
    if (f.hidden) return
    panel(b,0,f.top-.9,.217,f.width,.79,color)
  }))
}

function mills(p) {
  // The enclosed conveyor over the southern cross street has a flat
  // running deck and a clerestory that catches the afternoon sun.
  const x=42,y=14.15,z=64
  p.solid(x,y+2.72,z,5.48,5.44,20)
  spot(p,Infinity,x,y,z,b=>{
    b.box(0,2.7,0,5.1,5.21,20.2,indigo)
    b.box(0,5.19,0,5.71,.53,20.23,ox)
    for(const a of pair) {
      b.box(a*2.66,.4,0,.48,.72,20.13,rust)
      for (let j=0;j<5;j++) {
        const u=a*2.69,v=-10+j*4
        b.beam([u,.67,v],[u,4.91,v+4],.23,.26,brass)
      }
    }
  })
  spot(p,240,x,y,z,b=>{
    for(const a of pair) {
      b.push(a*2.58,0,0,a*Math.PI/2)
      for(let j=-4;j<=4;j++) {
        panel(b,j*2.12,2.75,.073,1.92,3.67,j%4 ? glass : bright)
        panel(b,j*2.12,3.82,.15,1.92,.117,indigo)
      }
      b.pop()
    }
  })
  spot(p,130,x,y,z,b=>{
    for(let j=-9;j<=9;j++) {
      b.box(0,5.479,j,5.24,.094,.066,steel)
      b.box(0,-.052,j,5.68,.21,.17,green)
      if(j%2) for(const a of pair) b.box(a*2.715,2.68,j,.22,4.94,.19,rust)
    }
    for(const a of pair) b.box(a*2.67,5.57,0,.25,.31,20.1,green)
  })
}

export function confectionery(p,lot) {
  lot(['mill',0x754548],[0,0,22,28,25])
  const shops=lot(['arc',0xcc9f84],[0,32,22,54,40])
  cistern(p,shops,13,44,7.9,0xaf725b)
  const opts={mural:false,roof:false,accent:0x3a6c71,familySeed:84628}
  const base=p.mass(26,0,56,54,22,'stack',0xa1544a,opts)
  const under={...opts,base:22}
  const wing=p.mass(27,1.5,55,30.5,61,'stack',0xb97454,under)
  const south=p.mass(27,40,55,52.8,49,'stack',0xa76053,under)
  const spine=p.mass(27,30.5,38,40,55,'stack',0x9d5849,under)
  const cap=p.mass(29,3,53,28,73,'arc',0x99534b,{...opts,base:61})
  ribs(p,base,false)
  ribs(p,wing,true)
  ribs(p,south,false)
  belt(p,cap,ivory)
  links(p)
  mills(p)
  greenhouse(p,cap,40.3,11.6,18.2,9.2)
  const lift=p.mass(31,18,37.2,25,82,'deco',0xb67859,{...opts,base:73})
  belt(p,lift,green)
  for(const u of [40,43]) p.solid(u,77.5,22,1.23,9,1.21)
  p.draw(Infinity,b=>{
    for(const u of [40,43]) {
      b.box(u,77.5,22,1.23,9,1.21,brick)
      b.box(u,81.63,22,1.48,.33,1.45,chalk)
    }
    b.box(46,47.83,52.9,13.8,.92,.45,ox)
  })
  for(const m of [spine,south]) m.roof=true
}

// Tall light metal ladders on the rounded copper apartment building. A
// deep vertical seam divides the two banks of wraparound ribbon windows.
export function copperFlats(p,m) {
  const seam={kind:'zinc',color:0xe9b881}
  const r=m.round, floor=m.base, height=m.top-floor
  const span=(m.d-r*2)*.5
  m.trim=false
  for(const a of pair) for(const u of [-1,1]) {
    const x=m.x+a*(m.w*.5+.27), z=m.z+u*span
    p.solid(x,(m.base+m.top+3.65)*.5,z,1.17,m.top-m.base+3.65,1.88)
  }
  p.draw(Infinity,b=>{
    for(const a of pair) for(const c of pair) {
      const x=m.x+a*(m.w*.5+.27), z=m.z+c*span
      b.box(x,(m.base+m.top+3.65)*.5,z,1.17,m.top-m.base+3.65,1.88,ox)
      b.box(x,m.top+2.41,z,1.41,.7,2.12,brass)
      b.box(x+a*.58,(m.top+m.base)*.5,z,.22,m.top-m.base,1.23,seam)
    }
    for(const a of pair) {
      const z=m.z+a*(m.d*.5+.087)
      b.box(m.x,m.top-height*.5,z,.96,height,.36,green)
    }
  })
  p.draw(240,b=>{
    faces(b,m,f=>{
      for(const y of [m.base+3.45,m.base+31.2,m.top-5.92,m.top-1.23])
        panel(b,0,y,.231,f.width+.14,.94,seam)
    })
  })
  p.draw(140,b=>{
    faces(b,m,f=>{
      const grid=bays(f)
      for(let j=2;j<grid.rows;j+=4) {
        const y=grid.y0+j*grid.h
        b.box(0,y-.13,.17,f.width+.093,.39,.56,ox)
        panel(b,0,y+.04,.513,f.width,.089,brass)
      }
    })
    for(const a of pair) for(const c of pair) {
      b.push(m.x+a*(m.w*.5+.88),0,m.z+c*span,a*Math.PI*.5)
      for(let j=0;j<Math.floor(height/7.8);j++) {
        const y=m.base+5+j*7.9
        panel(b,0,y,.11,.57,4.62,green)
        jewel(b,0,y,.18,.41,2.49,gilt,bright)
      }
      b.pop()
    }
  })
}

// Tension frames on the broad faces of the clearing house. The pair of
// steel risers ends above the roof, at the davits for the cleaning cradle.
export function tension(p,m,edge=brass,axis='x') {
  if(typeof edge==='number') edge={kind:'zinc',color:edge}
  m.trim=false
  m.mural=false
  const wide=f=>Math.abs(axis==='x' ? f.nx : f.nz)>.99
  const sills=f=>Math.floor(f.width*.43)
  const start=m.ground ? -14.27 : m.base
  for(const f of m.faces) if(wide(f)) for(const s of pair) {
    obstacle(p,f,s*sills(f),start,m.top+2.35,.32,1.27,1.13)
  }
  p.draw(Infinity,b=>faces(b,m,f=>{
    if (!wide(f)) return
    const w=sills(f)
    for(const s of pair) {
      b.box(s*w,(start+m.top+2.35)*.5,.32,1.27,m.top-start+2.35,1.13,edge)
      b.box(s*w,m.top+.88,.32,1.74,.48,1.43,blue)
    }
    const n=Math.max(2,Math.round((m.top-start)/(w*1.34)))
    const h=(m.top-start)/n
    for(let j=0;j<n;j++) {
      const u=j%2 ? w : -w
      const y=start+h*j
      line(b,u,y,-u,y+h,.43,1.01,edge)
      if(j) panel(b,0,y,.55,2*w,.64,edge)
    }
  }))
  p.draw(240,b=>faces(b,m,f=>{
    if(!wide(f)) return
    const w=sills(f)
    const n=Math.max(2,Math.round((m.top-start)/(w*1.34)))
    const h=(m.top-start)/n
    for(let j=0;j<n;j++) {
      const u=j%2 ? w : -w
      const y=start+h*j
      line(b,-u,y,u,y+h,.31,.38,pale)
      for (const a of pair) {
        panel(b,a*w,y+h*.5,.97,.62,h-.2,ox)
        jewel(b,a*w,y+h,1.08,1.71,2.64,brass,pale)
      }
    }
  }))
  p.draw(124,b=>faces(b,m,f=>{
    if (!wide(f)) return
    const w=sills(f)
    const n=Math.max(2,Math.round((m.top-start)/(w*1.34)))
    const h=(m.top-start)/n
    for(let j=0;j<n;j++) {
      const u=j%2 ? w : -w
      const y=start+h*j
      b.beam([u,y,.26],[-u,y+h,.26],.39,.89,steel)
      line(b,u,y,-u,y+h,.61,.29,blue)
      for(const a of pair) {
        for (let k=0;k<3;k++) {
          const x=a*w+cable(k)
          panel(b,x,y+h*.5,1.02,.045,h-.58,pale)
        }
      }
    }
  }))
}

function cable(index) { return (index-1)*.21 }
