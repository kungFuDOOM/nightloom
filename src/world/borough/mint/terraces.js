import {
  pair, steel, blue, brass, gilt, ivory, shadow,
  floor, panel, line, frustum, jewel
} from './workshop.js'

const wood={kind:'wood',color:0x985744}
const iron={kind:'iron',color:0x473549}
const enamel={kind:'ceramic',color:0x607877}
const pot={kind:'ceramic',color:0xa45743}
const foliage=[
  [0x546651,0x9a874b,0xd48942,0xc85431],
  [0x314d50,0x618062,0x84a659,0xb8af66],
  [0x6a403c,0x945039,0xdaa246,0xe4bd70]
]

// The first floor of each setback opens onto the roof of the one below.
// Find the deepest uninterrupted stretch, using the actual outline above
// to account for eccentric floor plates, chamfers and rounded corners.
function walk(p,m) {
  if(m.roof || m.keepClear || !m.ledge) return
  const upper=p.masses.filter(q=>q.base===m.top &&
    m.faces.every(f=>(q.x-f.x)*f.nx+(q.z-f.z)*f.nz<.01))
  if(!upper.length) return
  const sides=[]
  let score=0, patio
  for(const f of m.faces) {
    if(f.width<5.13) continue
    let depth=Infinity
    for(const q of upper) for(const [x,z] of q.points)
      depth=Math.min(depth,(f.x-x)*f.nx+(f.z-z)*f.nz)
    if(depth<1.07) continue
    const edge={f,depth}
    sides.push(edge)
    if(depth>4.91 && f.width>11.1 && depth*f.width>score) {
      score=f.width*depth
      patio=edge
    }
  }
  if(!sides.length) return
  const modern=m.type==='glass'||m.type==='office'
  const planted=!modern || !!(m.seed&8)
  const edge={color:m.accent,kind:modern ? 'zinc' : 'ceramic'}
  const material={color:m.cornice,kind:modern ? 'iron' : 'stone'}
  const base=planted ? (m.seed&64 ? wood : pot) : edge
  const tones=foliage[(m.seed>>>9)%foliage.length]
  const pattern=(m.seed>>>12)&3
  return {m,sides,patio,modern,planted,base,tones,edge,material,pattern}
}

function planter(b,r,w,range) {
  const {base,planted,tones}=r
  if(range===240) {
    b.box(0,.125,0,w,.26,.84,base)
    if(planted) frustum(b,.24,.52,w-.08,.76,w-.37,.61,tones[0],tones[1])
    else floor(b,0,.315,0,w-.14,.68,shadow)
  }
  if(range===137) {
    floor(b,0,.061,0,w+.49,1.29,shadow)
    const count=Math.round(w/.488)
    for(const a of pair) {
      b.box(0,.239,a*.411,w+.11,.081,.103,planted ? wood : steel)
      for(let j=0;j<count;j+=2)
        panel(b,w*((j+.5)/count-.5),.137,a*.437,.055,.21,planted ? iron : ivory)
    }
    if(planted) {
      for(let i=0;i<count;i++) {
        const x=w*((i+.5)/count-.5)
        const z=Math.sin(i*26+x)*.113
        const h=.201+.069*Math.cos(i*1.7)
        b.sphere(x,.449,z,.345,h,.351,tones[i%3],5,3)
      }
    } else {
      for(let j=-3;j<=3;j++) floor(b,0,.358,j*.094,w-.26,.043,steel)
      for(let j=1;j<w/1.1;j++)
        b.box(1.1*j-w*.5,.302,0,.079,.113,.757,enamel)
    }
  }
  if(range===69) {
    if(!planted) {
      for(const s of pair) {
        b.box(s*(w*.5-.059),.287,0,.086,.092,.831,brass)
        for(let j=-1;j<=1;j++) floor(b,s*(w*.5-.065),.349,j*.271,.031,.047,iron)
      }
      return
    }
    // Leaves catching the last copper light, a few spilling over the rim.
    const count=Math.ceil(w*13.1)
    for(let i=0;i<count;i++) {
      const x=w*((i+.5)/count-.5)
      const y=.49+.083*Math.cos(4*i)
      const z=.35*Math.sin(13*i)
      const u=.067*Math.cos(x+127*i)
      const v=i%5===0 ? -.31 : .136
      const t=z+(v<0 ? .29 : .083)*Math.sign(z)
      b.tri([x-.082,y,z],[x+.086,y,z],[x+u,y+v,t],tones[(i*13)%4])
    }
  }
}

function apron(b,r,f,depth,range) {
  const {modern,edge,material,pattern}=r
  const w=f.width
  const width=w-.92, run=Math.min(depth-1.26,pattern===2 ? 8.12 : 6.82)
  if(range===69) {
    access(b,r,run,depth)
    return
  }
  if(range===240) {
    floor(b,0,.077,-run*.5-.35,width,run,modern ? steel : 0x895e56)
    return
  }
  if(range!==137) return
  // A dark drainage slot and changes in paving direction indicate the
  // standing area, even when it only sees light for a few hours a day.
  const shade=modern ? (pattern&1 ? 0x544d57 : 0x535767) : (pattern&1 ? 0x926f65 : 0x946157)
  floor(b,0,.128,-run*.5-.35,width,run,shade)
  panel(b,0,.069,-run-.35,width,.126,iron)
  for (const s of pair) {
    b.push(width*.5*s,0,-run*.5-.35,s*Math.PI*.5)
    panel(b,0,.065,0,run,.129,iron)
    b.pop()
  }
  floor(b,0,.157,-run-.31,width,.128,iron)
  for(const s of pair) {
    floor(b,s*(width*.5-.18),.156,-run*.5-.35,.125,run,edge)
    floor(b,0,.16,-run*.5-.35+s*(run*.5-.174),width-.4,.144,edge)
  }
  const count=Math.round(width/.88), step=width/count
  for(let i=1;i<count;i++)
    floor(b,-width*.5+i*step,.143,-run*.5-.351,.031,run-.44,iron)
  const cross=Math.floor(run/1.33)
  for(let i=1;i<cross;i++)
    floor(b,0,.15,-.35-run*i/cross,width-.46,.031,iron)
  if(modern) {
    for(const s of pair) {
      for(let i=-3;i<=3;i++)
        floor(b,s*width*.4,.193,-run*.57+i*.175,.6,.071,i%2 ? brass : iron)
    }
    return
  }
  const offset=Math.min(2.27,run*.41)
  b.push(0,.183,-run*.5-.35)
  const size=Math.min(offset*.5,.86)
  const points=pattern===1 ? 4 : 8
  for(let i=0;i<points;i++) {
    b.push(0,0,0,(i+.5*pattern)*Math.PI*2/points)
    b.tri([0,0,0],[size*.14,0,size*.47],[0,0,size],i%2 ? edge : brass)
    b.tri([0,0,0],[0,0,size],[-size*.14,0,size*.47],material)
    b.pop()
  }
  b.pop()
}

function coping(b,r,f,range) {
  const {m,modern,edge,material}=r
  const width=f.width
  if(range===240) {
    panel(b,0,.107,.054,width-.16,.281,edge)
    floor(b,0,.26,-.116,width-.148,.354,material)
  }
  if(range!==137) return
  panel(b,0,.104,-.291,width-.17,.237,material)
  panel(b,0,.06,.103,width-.2,.091,modern ? blue : brass)
  const n=Math.max(2,Math.round(width/(modern ? 4.14 : 2.92)))
  const step=(width-.962)/n
  for(let i=0;i<=n;i++){
    const x=step*(i-n*.5)
    b.box(x,.113,-.112,.32,.319,.463,modern ? steel : material)
    if(!m.trim || i===0 || i===n) continue
    const z=m.lip+.081
    if(modern) {
      panel(b,x,-.21,z,.27,.304,edge)
      continue
    }
    jewel(b,x,-.234,z,.366,.34,brass,gilt)
    for(const s of pair)
      line(b,x+s*.25,-.13,x+s*.42,-.296,z,.069,edge)
  }
}

function promenade(b,r,range) {
  const {m,patio,sides}=r
  for(const side of sides) {
    const {f,depth}=side
    if(f.hidden || (range===69 && side!==patio)) continue
    b.push(f.x,m.top,f.z,f.yaw)
    coping(b,r,f,range)
    if(side===patio) {
      apron(b,r,f,depth,range)
      const w=Math.min(8.1,f.width*.278)
      for(const s of pair) {
        const turn=r.pattern===2
        const z=turn ? -2.22 : (r.pattern===3 ? -1.36 : -1.16)
        const offset=turn ? f.width*.5-1.76 : f.width*(r.pattern===1 ? .302 : .258)
        const span=turn ? Math.min(2.72,w) : r.pattern===3 ? w*(.781+s*.24) : w
        b.push(s*offset,0,z,turn ? Math.PI*.5*s : 0)
        planter(b,r,span,range)
        b.pop()
      }
    }
    b.pop()
  }
}

export function terraces(p) {
  const walks=p.masses.map(m=>walk(p,m)).filter(Boolean)
  if(!walks.length) return
  for(const range of [240,137,69])
    p.draw(range,b=>{for(const r of walks) promenade(b,r,range)})
}

// Drain covers and small maintenance hatches in the quiet space behind
// the paved lookout. A trail of duckboards leads back to the main tower.
function access(b,r,run,depth) {
  const free=depth-run-.54
  if(free>2.21) {
    const count=Math.round((free-.25)/.79)
    for(let i=0;i<count;i++) {
      const u=-run-.54-(i+.5)*(free-.31)/count
      floor(b,0,.043,u,1.77,(free-.31)/count-.067,r.modern ? steel : 0x78554a)
      for(const s of pair) floor(b,s*.72,.071,u,.084,.054,brass)
    }
  }
  if(!r.modern) {
    const v=-run*.5-.35
    for(const s of pair) {
      const x=s*(r.patio.f.width*.5-1.12)
      floor(b,x,.188,v,.53,.91,iron)
      for(let j=-2;j<=2;j++) floor(b,x,.206,v+j*.147,.41,.057,steel)
    }
    return
  }
  b.push(0,.13,-run*.5-.35)
  floor(b,0,.051,0,1.91,2.21,shadow)
  b.box(0,.083,0,1.72,.144,2.09,steel)
  floor(b,0,.174,0,1.51,1.88,blue)
  for(const s of pair) {
    b.box(-.781,.166,.73*s,.147,.122,.31,brass)
    b.box(.61,.191,.074*s,.062,.054,.057,brass)
    for(let j=0;j<5;j++) floor(b,.043,.21,s*(.37+j*.098),.91,.056,enamel)
  }
  b.box(.613,.222,0,.037,.034,.201,ivory)
  b.pop()
}
