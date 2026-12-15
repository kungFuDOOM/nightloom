import { bays } from '../../borough/fronts.js'

const copper={color:0xc88660,kind:'zinc'}
const bronze={color:0x805141,kind:'iron'}
const oxidized={color:0x478984,kind:'zinc'}
const shade={color:0x3f3549,kind:'iron',ao:.64}
const amber={color:0xffc68e,glow:-1.18,kind:'glass'}
const ice={color:0x99ecdf,glow:-1.1,kind:'glass'}
const iron={color:0x41415b,kind:'iron'}
const signals={color:0xff5845,glow:-1.72}
const sides=[-1,1]

function strip(b,x,lo,hi,z,w,material) {
  const l=x-w*.5, r=x+w*.5
  b.quad([l,lo,z],[r,lo,z],[r,hi,z],[l,hi,z],material)
}

// Blade-like piers are set on the jambs of the actual windows. The outer
// pair falls away early, leaving a tall, illuminated centre register.
export function reeds(p,m,color,rich=false) {
  const stone={kind:'stone',color}
  m.mural=false
  for(const f of m.faces) {
    if(f.arcWidth || f.width<7 || f.art) continue
    const {y0,cols,w,h,rows}=bays(f)
    if(rows<3 || cols<3) continue
    f.art=true
    const up=m.top-.5, rise=up-y0
    const pitch=cols<7?1:cols<11?2:rich?2:3
    const pairs=[]
    for(let i=1;i<cols;i++) {
      if((Math.min(i,cols-i)-1)%pitch!==0) continue
      const offset=i-cols*.5, u=Math.abs(offset)*2/cols
      const foot=y0+Math.min(h*Math.floor(3.1*u),rise*.3)
      pairs.push({x:w*offset,foot,u})
    }
    p.face(f,262,b=>{
      for(const {x,foot,u} of pairs) {
        const width=Math.min(w*.245,rich?.78:.55)
        const y=up-(rich?0:u*1.8)
        b.box(x,(foot+y)*.5,.109,width,y-foot,.33,stone)
        b.box(x,y-.24,.16,width+.13,.43,.396,rich?copper:bronze)
      }
    })
    p.face(f,146,b=>{
      for(const {x,foot,u} of pairs) {
        const y=up-(rich?0:u*1.8), light=rich?amber:ice
        // Bronze inlays sit directly on the pier, with a single exposed
        // leaf of glass down its centre. No hidden sides or end caps.
        strip(b,x,foot+.12,y-.12,.306,.144,copper)
        strip(b,x,foot+.32,y-.32,.337,.068,light)
        const tall=Math.min(4.27+4.4*(1-u),(y-foot)*.43)
        for(const s of sides) {
          const at=x+s*.216
          strip(b,at,y-tall,y,.306,.098,bronze)
          strip(b,at,y-tall-.125,y-tall+.125,.337,.088,light)
        }
      }
    })
  }
}

// Folded flashings follow both straight runs and circular ends. Mitre the
// vertices analytically to avoid daylight gaps on the radial segments.
export function courses(p,m,color,every=5) {
  const {points,faces}=m
  const {h,y0,rows}=bays(faces[0])
  if(!rows)return
  m.mural=false
  const edge=points.map(([x,z],i)=>{
    const f=faces[i], g=faces[(i+faces.length-1)%faces.length]
    const k=.274/Math.max(.44,1+f.nx*g.nx+f.nz*g.nz)
    return [x+(f.nx+g.nx)*k,z+(f.nz+g.nz)*k]
  })
  const rim={kind:'zinc',color}
  const bands=[]
  for(let i=rows;i>0;i-=every) bands.push(y0+i*h-(i===rows&&m.ledge?.52:.047))
  p.draw(203,b=>{
    for(let i=0;i<edge.length;i++) {
      const j=(i+1)%edge.length
      const [x,z]=edge[i],[u,v]=edge[j]
      for(let step=0;step<bands.length;step++) {
        const y=bands[step], bottom=y-(step?.27:.51)
        b.quad([x,bottom,z],[u,bottom,v],[u,y,v],[x,y,z],rim)
      }
    }
  })
  p.draw(124,b=>{
    for(let i=0;i<edge.length;i++) {
      const j=(i+1)%edge.length
      const [x,z]=edge[i],[u,v]=edge[j], [a,c]=points[i],[e,g]=points[j]
      for(let step=0;step<bands.length;step++) {
        const y=bands[step], t=y-(step?.27:.51)
        b.quad([x,y,z],[u,y,v],[e,y,g],[a,y,c],copper)
        b.quad([a,t,c],[e,t,g],[u,t,v],[x,t,z],shade)
      }
    }
  })
}

// Two studios linked above a service court. The glazed corridor, steel
// soffit, and columns meet the same faces, leaving a generous route below.
export function crossing(p,x,z,w,d,base,alongZ=false) {
  const m=p.mass(x,z,x+w,z+d,base+4.19,'glass',0x648590,{
    base,roof:false,trim:false,ledge:false,mural:false,accent:0xb67255
  })
  const yaw=alongZ?Math.PI*.5:0
  const fluted=p.k===14||p.k===10&&p.n===3
  const trim=fluted?copper:base>25?iron:oxidized
  const span=alongZ?d:w, depth=alongZ?w:d
  p.draw(Infinity,b=>{
    b.quad([x,base,z],[x+w,base,z],[x+w,base,z+d],[x,base,z+d],shade)
  })
  p.draw(175,b=>{
    b.push(m.x,base,m.z,yaw)
    for(const s of sides) {
      const side=s*(depth*.5+.08)
      b.box(0,.173,side,span,.44,.233,bronze)
      b.box(0,4.037,side,span,.31,.27,trim)
      b.box(0,.432,side,span,.084,.262,amber)
      const bays=fluted?12:Math.max(3,Math.round(span/2.4))
      for(let i=0;i<bays;i++) {
        const a=i*span/bays-span*.5, c=a+span/bays
        if(fluted) {
          const high=j=>.693+2.763*Math.sin(j*Math.PI/bays)
          const u=high(i),v=high(i+1)
          b.quad([a,u-.16,side],[c,v-.16,side],[c,v+.16,side],[a,u+.16,side],bronze)
          b.quad([a,u+.07,side+s*.032],[c,v+.07,side+s*.032],
            [c,v+.137,side+s*.032],[a,u+.137,side+s*.032],amber)
          if(i%2 && i!==bays-1) strip(b,a,u,4,side,.093,iron)
        } else b.beam([a,i%2?.4:3.98,side],[c,i%2?3.98:.4,side],.126,.18,iron)
      }
    }
    b.pop()
  })
  p.draw(69,b=>{
    b.push(m.x,base,m.z,yaw)
    const count=Math.ceil(span/1.81)
    for(let i=1;i<count;i++) {
      const u=-span*.5+i*span/count
      b.box(u,-.055,0,.143,.153,depth,iron)
      if(i%3===1) b.box(u,-.162,0,.09,.062,depth*.65,amber)
    }
    for(const s of sides) {
      const v=s*(depth*.5+.202)
      for(const k of sides) {
        const x=k*(span*.5-.632)
        b.box(x,2.11,v,.181,3.78,.157,iron)
        b.box(x,2.11,v+s*.089,.064,3.38,.047,copper)
        for(const y of [.406,3.656]) {
          b.box(x,y,v,.58,.436,.195,trim)
          for(const l of sides) strip(b,x+l*.159,y-.053,y+.053,v+s*.133,.104,amber)
        }
      }
    }
    b.pop()
  })
}

// A stepped metal lantern with machined slots. Radial roofs can be
// approached from every angle, so the mast and its base are solid too.
export function lantern(p,m,high,warm=true) {
  m.roof=false
  const {x,z,top}=m, height=high-top
  const r=Math.min(m.w,m.d)*.27
  const upper=Math.max(4.7,height*.42), y=top+upper, a=warm?copper:oxidized, light=warm?amber:ice
  p.solid(x,top+upper*.5,z,r*2,upper,r*2,{r})
  const mast=high-y
  p.solid(x,y+mast*.5,z,.6,mast,.6,{r:.3})
  // A dodecagon flush to the shaft. The open bottom meets the roof.
  const spot=(i,y,r)=>[x+r*Math.sin(i*Math.PI/6),y,z+r*Math.cos(i*Math.PI/6)]
  p.draw(Infinity,b=>{
    for(let i=0;i<12;i++) {
      b.quad(spot(i,top,r),spot(i+1,top,r),spot(i+1,y,r),spot(i,y,r),i%3?bronze:a)
      b.tri(spot(i,y,r),spot(i+1,y,r),[x,y,z],a)
    }
    b.rod([x,y,z],[x,high,z],.46,iron,5,.13,false)
    b.box(x,high,z,.33,.48,.33,signals)
  })
  p.draw(279,b=>{
    for(let i=0;i<12;i++) {
      b.push(x,top,z,Math.PI*i/6)
      b.box(0,upper*.5,r,.337,upper+.22,.233,a)
      b.box(0,upper*.51,r+.139,.139,upper-.86,.095,light)
      b.pop()
    }
    for(const s of sides) {
      const t=y+mast*(.41+s*.24)
      b.rod([x,t,z],[x,t+.44,z],.85,a,7,.71)
    }
    b.rod([x,y-.4,z],[x,y+.16,z],r+.29,iron,12)
  })
  p.draw(125,b=>{
    for(let i=0;i<4;i++) {
      b.push(x,y,z,i*Math.PI*.5)
      b.beam([0,.04,r*.786],[0,mast*.55,.28],.069,.065,bronze)
      for(let j=1;j<=4;j++) b.box(0,j*.38,.74,.16,.17,.9,copper)
      b.pop()
    }
  })
}

// Stepped flanks around the lift motor room. Rectangular plant enclosures,
// night lights and grilles complete the exposed top of a masonry tower.
export function bellows(p,m,high,tint) {
  m.roof=false
  const {top,x,z,yaw}=m, w=Math.min(m.w*.57,14), d=Math.min(m.d*.49,12)
  const rise=high-top, skin={color:tint,kind:'iron'}
  const middle=w*.378
  for(let i=-1;i<=1;i++) {
    const dx=i*middle*.91, width=i?middle*.82:middle
    const a=rise*(i?.713:1)
    p.solid(x+dx*Math.cos(yaw),top+a*.5,z-dx*Math.sin(yaw),width,a,d,{yaw})
  }
  p.draw(Infinity,b=>{
    b.push(x,top,z,yaw)
    b.box(0,rise*.5,0,middle,rise,d,skin)
    for(const s of sides) b.box(s*middle*.91,rise*.3565,0,middle*.82,rise*.713,d,bronze)
    b.pop()
  })
  p.draw(230,b=>{
    b.push(x,top,z,yaw)
    for(let i=-1;i<=1;i++) {
      const dx=i*middle*.91, width=i?middle*.82:middle, h=rise*(i?.713:1)
      for(const s of sides) {
        b.box(dx,h*.57,s*(d*.5+.079),width*.79,h*.58,.18,shade)
        b.box(dx,h-.34,s*(d*.5+.127),width+.14,.27,.355,copper)
        b.box(dx,h-.58,s*(d*.5+.186),width*.93,.114,.09,amber)
      }
    }
    b.pop()
  })
  p.draw(100,b=>{
    b.push(x,top,z,yaw)
    for(let i=-1;i<=1;i++) {
      const dx=i*middle*.91, width=i?middle*.82:middle, h=rise*(i?.713:1)
      for(const s of sides) for(let j=-3;j<=3;j++) {
        const x=dx+j*width*.096, z=s*(d*.5+.181), u=z+s*.092
        const l=h*.28, t=h*.86
        b.quad([x-.086,l,z],[x,l,u],[x,t,u],[x-.086,t,z],skin)
        b.quad([x,l,u],[x+.086,l,z],[x+.086,t,z],[x,t,u],skin)
      }
    }
    b.pop()
  })
}
