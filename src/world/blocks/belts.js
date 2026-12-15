import { rng } from '../batch.js'
import { projections } from './belts/bays.js'

// A glaze carries from one street face to the next.
const enamel = color => ({kind:'ceramic',color})
const gold = {kind:'zinc',color:0xdd9f5e}
const copper = {kind:'iron',color:0xa96447}
const slate = {kind:'iron',color:0x413848}
const glazes = [
  [0x284351,0x578987], [0x562f3d,0x9f5349], [0x305356,0x799182],
  [0x353548,0x806069], [0x224858,0x548789], [0x67464b,0xb5835c],
  [0x4b343e,0x875149]
].map(pair=>pair.map(enamel))

function field(b,x,y,z,w,h,style) {
  const l=x-w/2, r=x+w/2, top=y+h/2, foot=y-h/2
  b.quad([l,foot,z],[r,foot,z],[r,top,z],[l,top,z],style)
}

// A horizontal string course in section. Return the ends into the wall,
// and stop just shy of the jamb where a shop sign is bolted to the brick.
function course(b,f,y,h,base,edge,d=.27) {
  const w=f.width/2, l=-w+(f.letter==='blade' && y<-7.5 ? .99 : .061), r=w-.061
  const a=y-h*.5, m=y+h*.18, t=y+h*.5
  b.quad([l,a,0],[r,a,0],[r,a,d-.052],[l,a,d-.052],f.r.paint.shade)
  b.quad([l,a,d-.052],[r,a,d-.052],[r,m,d],[l,m,d],base)
  b.quad([l,m,d],[r,m,d],[r,t,d],[l,t,d],edge)
  b.quad([l,t,d],[r,t,d],[r,t,0],[l,t,0],f.r.paint.lip)
  b.quad([l,a,0],[l,a,d-.052],[l,t,d],[l,t,0],base)
  b.quad([r,a,d-.052],[r,a,0],[r,t,0],[r,t,d],base)
}

// Fluted pilaster rising to a lancet. The two planes of the ridge reflect
// the sky differently as the player rounds the corner.
function flute(b,x,y,t,w,z,outer,inner) {
  const a=[x-w,y,z], c=[x+w,y,z], v=[x,y-.18,z+.103]
  const l=[x-w,t-.43,z], r=[x+w,t-.43,z], cap=[x,t,z+.103]
  if (z>.13) {
    b.quad([x-w,y,0],a,l,[x-w,t-.43,0],inner)
    b.quad(c,[x+w,y,0],[x+w,t-.43,0],r,inner)
  }
  b.quad(a,v,cap,l,outer)
  b.quad(v,c,r,cap,inner)
  b.tri(v,a,c,slate)
  b.tri(l,cap,r,outer)
  b.tri([x-.075,t-.68,z+.111],[x+.075,t-.68,z+.111],[x,t-.06,z+.116],gold)
}

function fan(b,x,y,w,h,dark,light) {
  field(b,x,y,.064,w,h,dark)
  const base=[x,y-.43*h,.093]
  const ray=(i,z)=>{
    const t=i*Math.PI/8
    return [x+.475*w*Math.cos(t),y+h*(-.43+.858*Math.sin(t)),z]
  }
  for (let i=0; i<8; i++) b.tri(base,ray(i,.1),ray(i+1,.1),i%2 ? light : gold)
  b.tri([x-w*.118,y-.45*h,.12],[x+w*.118,y-.45*h,.12],[x,y,.12],dark)
}

// Tile in the masonry between sashes to make groups of windows read as
// long vertical slots. Alternate folded louvres and pressed steel panels
// according to the warehouse.
function spandrel(b,f,j,i,dark,light,stamped) {
  const {sills,pitch,cols,ww,wh}=f
  const deco=f.r.use==='deco'
  const x=(j-(cols-1)/2)*pitch
  const foot=sills[i-1]+wh+.016, cap=sills[i]-(deco ? .31 : .133)
  const h=cap-foot, y=(foot+cap)*.5, w=ww+(deco ? .088 : .028)
  if (deco && stamped) {
    fan(b,x,y,w,h,dark,light)
  } else {
    field(b,x,y,.06,w,h,dark)
    if (!stamped) return
    const l=x-.465*w, r=x+.465*w, a=y-.38*h, t=y+.38*h
    if (f.r.seed%2) {
      for (let k=0; k<3; k++) {
        const v=a+(t-a)*k/3
        b.quad([l,v,.213],[r,v,.213],[r,v+h*.213,.086],[l,v+h*.213,.086],light)
      }
    } else {
      const peak=[x,y,.23]
      const u=[l,a,.081], v=[r,a,.081], s=[r,t,.081], e=[l,t,.081]
      b.tri(u,v,peak,dark)
      b.tri(v,s,peak,light)
      b.tri(s,e,peak,light)
      b.tri(e,u,peak,dark)
      b.quad([l,a,.127],[l+.148,a,.127],[x+.074,y,.262],[x-.074,y,.262],light)
      b.quad([x-.074,y,.262],[x+.074,y,.262],[r,t,.127],[r-.148,t,.127],dark)
    }
  }
}

function deco(b,f,p,dark,light,variant) {
  const {sills,cols,pitch,street,r}=f
  const n=sills.length
  if (n<2) return
  const palace=r.id==='Town hall'
  const ribs=street && (palace || variant===1)
  // A tall base, a quietly ribbed shaft, and a pair of bright upper floors.
  const y=sills[1]-.535
  course(b,f,y,.315,dark,light,.318)
  if (n>4) {
    const row=n-(n>9 ? 2 : 1)
    course(b,f,sills[row]-.548,.243,p.sand,p.lip)
  }
  for (let j=1; j<cols; j++) {
    const x=(j-cols/2)*pitch
    if (!street && j!==1 && j!==cols-1) continue
    if (!ribs && j>1 && j<cols-1 && (j+variant)%2) continue
    const end=j===1 || j===cols-1
    const k=ribs && (end || j%2===1) ? 1 : Math.max(1,n-(end ? 4 : 2))
    flute(b,x,sills[k]+.08,r.top-.52,ribs ? .241 : .163,ribs ? .286 : .183,light,dark)
    if (ribs) {
      const low=sills[k]+.211, high=r.top-1.346
      field(b,x,(low+high)*.5,.404,.052,high-low,gold)
    }
  }
  if (!street) return
  for (let j=0; j<cols; j++) {
    const x=(j-(cols-1)/2)*pitch
    const center=Math.abs(x)<pitch*.6
    const outer=j===0 || j===cols-1
    const strip=palace || (variant===0 ? center : variant===1 ? !outer : outer)
    for (let i=2; i<n-1; i++) {
      if (f.letter==='blade' && !j && sills[i]<-7.5) continue
      const stamp=(center || outer || palace) && (i===2 || palace && i===n-2)
      if (stamp || strip) spandrel(b,f,j,i,dark,light,stamp)
    }
  }
}

function hood(b,x,y,w,p,peak) {
  const l=x-w/2,r=x+w/2
  const a=[l,y,.231],c=[r,y,.231],d=[r,y+.109,.259],e=[l,y+.109,.259]
  b.quad([l,y,0],[r,y,0],c,a,p.shade)
  b.quad(a,c,d,e,p.sand)
  if (peak) {
    const tip=[x,y+.298,.259]
    b.tri(e,d,tip,p.lip)
    b.quad(e,tip,[x,y+.298,0],[l,y+.109,0],p.sand)
    b.quad(tip,d,[r,y+.109,0],[x,y+.298,0],p.sand)
  } else b.quad(e,d,[r,y+.109,0],[l,y+.109,0],p.lip)
  b.quad([l,y,0],a,e,[l,y+.109,0],p.mould)
  b.quad(c,[r,y,0],[r,y+.109,0],d,p.mould)
}

function house(b,f,p,dark,light,variant) {
  const {cols,sills,pitch,street,r}=f, n=sills.length
  if (n<2) return
  const rich=street || r.near
  const band=n>6 ? 2 : 1
  course(b,f,sills[band]-.475,.264,variant===1 ? dark : p.sand,p.lip)
  if (n>5) course(b,f,sills[n-1]-.46,.214,p.mould,variant===2 ? light : p.sand,.236)
  if (n>7) course(b,f,sills[Math.floor(n*.52)]-.49,.282,p.shade,p.sand)
  if (!rich) return

  // Alternate the caps over paired windows on the principal storey.
  if (!street || !r.bonnet) {
    const row=n>5 ? n-2 : 1, y=sills[row]+f.wh+.064
    for (let i=0; i<cols; i++) {
      if (!i && f.letter==='blade' && y<-7.5) continue
      const peak=variant===1 || i===0 || i===cols-1
      hood(b,(i-(cols-1)/2)*pitch,y,f.ww+.37,p,peak)
    }
  }
  if (n>3 && variant!==2) for(const side of [-1,1]) {
    const x=side*(cols/2-1)*pitch
    flute(b,x,sills[n>6 ? n-3 : n-2]+.2,r.top-.525,.182,.023,p.mould,p.sand)
  }
}

function industrial(b,f,p,dark,light,variant) {
  const {cols,sills,wh,pitch,r,street}=f, n=sills.length
  const yard=r.use==='yard', fine=street || r.near
  // Old cranes ran on paired rails at the first floor of the sorting sheds.
  if (n>1) {
    const y=sills[n>6 ? 2 : 1]-(yard ? .84 : .67)
    course(b,f,y,.36,variant===0 ? dark : p.mould,variant===1 ? p.lip : light,.306)
    if (fine && variant===0) course(b,f,y-.321,.112,p.shade,copper,.242)
  }
  if (n>5) {
    const j=n-(variant===2 ? 2 : 1)
    course(b,f,sills[j]-.57,.249,p.shade,p.sand)
    if (n>11 && !yard) course(b,f,sills[Math.floor(n*.5)]-.55,.231,p.mould,p.lip,.249)
  }
  if (!fine && n>1) return
  if (street && n>4 && variant!==1) {
    for(let i=2;i<n-1;i++) {
      if (i%3===2 && r.id!=='Paper rolls') continue
      for(let j=0;j<cols;j++) {
        if (variant===2 && j>0 && j<cols-1) continue
        spandrel(b,f,j,i,dark,light,i%3===0 && r.dist<145)
      }
    }
  }
  const y=sills.at(-1)+wh
  if (yard || variant===0) {
    course(b,f,y+.25,.279,slate,light,.218)
    for (let j=1; j<cols; j++) {
      const x=(j-cols/2)*pitch
      b.quad([x-.13,y-.294,.133],[x+.13,y-.294,.133],[x+.238,y+.15,.257],[x-.238,y+.15,.257],p.mould)
    }
  } else for(let j=0; j<cols; j++) {
    const x=(j-(cols-1)/2)*pitch,w=f.ww*.5+.105
    // Deep heads of a soldier course turn into the ends of the pier.
    const a=[x-w,y+.047,.137],c=[x+w,y+.047,.137]
    b.quad([x-w,y+.047,0],[x+w,y+.047,0],c,a,p.shade)
    b.quad(a,c,[x+w+.127,y+.361,.154],[x-w-.127,y+.361,.154],variant===1 ? p.mould : dark)
    b.quad([x-.088,y+.02,.181],[x+.088,y+.02,.181],[x+.14,y+.393,.196],[x-.14,y+.393,.196],p.sand)
  }
}

export function belts(b,f,glass,atlas,ctx) {
  if (f.r.tower || !f.occupied || f.escape || f.letter==='wall' || !f.sills.length) return
  const {r}=f, random=rng(r.seed^0x4be593)
  const palette=r.id==='Town hall' ? 0 : Math.floor(random()*glazes.length)
  const [dark,light]=glazes[palette]
  const variant=Math.floor(random()*3)
  if (r.use==='deco') deco(b,f,r.paint,dark,light,variant)
  else if (r.use==='home') house(b,f,r.paint,dark,light,variant)
  else industrial(b,f,r.paint,dark,light,variant)
  projections(b,f,glass,atlas,ctx)
}
