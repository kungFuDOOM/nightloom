import {neon} from './lamps.js'
import {bays,trim} from '../../borough/fronts.js'
import {cutOut} from '../../borough/plan.js'
import {rng} from '../../batch.js'
import {plates,letter} from './plates.js'

// Reserve a run of whole bays. Bias the big illustrations towards a
// long view. A ghost over a low roof should reward turning a corner.
function choose(p,key,nx,nz) {
  const t=plates[key], ghost=t.w===148, neon=t.w<60, banner=t.h===148
  const aspect=t.w/t.h
  const target=neon?12:ghost?13:banner?10:17
  let best=-Infinity, site
  for(const m of p.masses){
    if(!m.mural||m.radio||!m.face||m.base>18||m.top<1||m.type==='blank'||m.type==='glass'||m.type==='office')continue
    for(const f of m.faces){
      if(f.hidden||f.art||f.arcWidth||f.mural||f.width<(neon?4.4:ghost?8.2:12))continue
      const {cols,rows,y0,w,h,ww,sill}=bays(f)
      if(!rows||cols<2)continue
      const minRow=Math.max(0,Math.ceil((-11-y0)/h))
      const size=Math.min(rows-minRow,Math.round((target+1.1)/h))
      const count=Math.min(cols,Math.round((size*h-.61)*aspect/w+.4))
      if(count<1||size<2)continue
      const H=Math.min(size*h-1.21,(count*w-(neon?.42:1.04))/aspect)
      if(H<(neon?6.1:ghost||banner?6.7:9.36))continue
      const W=H*aspect,preferred=(f.seed>>>6)%4
      const high=Math.min(rows-size,Math.max(minRow,Math.floor((31-y0)/h)-size))
      for(const j of [minRow,high]){
        if(size+j>rows)continue
        const y=y0+(j+size*.5)*h, free=[[-f.width/2,f.width/2]]
        for(const other of p.masses){
          if(other===m||other.top<y-size*h*.5-.18||other.base>y+size*h*.5+.18)continue
          cutOut(f,other.points,neon?5.2:ghost?7.9:13.45,free)
          if(!free.length)break
        }
        for(const [a,b] of free){
          const first=Math.ceil((a+f.width*.5)/w-1e-4)
          const end=Math.floor((b+f.width*.5)/w+1e-4)-count
          if(first>end)continue
          const i=preferred===3?Math.round((first+end)/2):preferred===2?first:end
          const x=-f.width*.5+(i+count*.5)*w
          const align=nx*f.nx+nz*f.nz
          const area=count*size/(cols*rows)
          const score=2.6*align+(f.street?(neon?3.52:1.45):.36)+(f.seed%973)*.00145+
            (m.kind==='brick'?(ghost?2.3:.95):0) + Math.min(1,H/target)*4.2 -
            Math.abs(y-(ghost?11:neon?-.21:3.4))*.057-Math.max(0,area-.43)*2.3 -
            (f.shopfront?ghost?1.27:.31:0) + (j===minRow&&preferred<2?.92:0)
          if(score>best){
            best=score
            site={key,f,x,y,W,H,wide:w*count,high:h*size,neon,ghost,
              timber:trim(m),row:j,col:i,count,size,h,w,y0,rows,cols,ww,sill}
          }
        }
        if(high===minRow)break
      }
    }
  }
  return site
}

const tar={kind:'iron',color:0x312e42},brass={kind:'zinc',color:0xb37f5a}
const brassLight={kind:'light',color:0xffdb85,glow:-1.81}

function framing(b,q) {
  const x=q.wide*.5,y=q.high*.5, brick={kind:q.f.m.kind,color:q.f.m.color}
  const ledge={kind:'stone',color:q.timber.stone}, iron={kind:'iron',color:q.timber.metal}
  // Tooth in the masonry framing the infill, with a little coping
  // over its two pilasters. A roll of lead laps the painted surface.
  b.box(0,y-.14,.08,2*x,.219,.201,ledge)
  b.box(0,y-.035,.115,2*x+.16,.082,.283,iron)
  b.box(0,.1-y,.074,2*x,.17,.183,brick)
  for(const s of [-1,1]){
    b.box(s*(x-.14),0,.042,.33,2*y-.21,.096,brick)
    b.box(s*(x-.14),y-.33,.084,.48,.25,.22,ledge)
    b.box(s*(x-.14),.318-y,.078,.46,.373,.2,ledge)
    if(q.ghost){
      const u=s*(x-.14)
      b.box(u,0,.187,.101,2*y,.131,iron)
      for(let j=1;j<q.size;j++){
        b.box(u,j*q.h-y,.151,.195,.068,.254,tar)
      }
    } else {
      const u=s*.311*q.W,v=y-.19
      b.beam([u,v,.137],[u,v+.28,1.19],.069,.084,tar)
      b.beam([u,v-.231,.082],[u,v+.23,.878],.049,.063,iron)
      b.box(u,v+.19,1.01,1.03,.21,.436,tar)
      b.box(u,v+.294,1.01,1.113,.077,.513,iron)
      b.quad([u-.447,v+.081,.81],[u+.447,v+.081,.81],
        [u+.447,v+.081,1.202],[u-.447,v+.081,1.202],brassLight)
    }
  }
}

function wear(b,q) {
  const r=rng(q.f.seed),stone={kind:'stone',color:q.timber.stone}
  for(const s of [-1,1]){
    const x=s*(q.wide*.5-.14),y=q.high*.5
    if(!q.ghost) {
      const u=s*.311*q.W
      b.box(u,y-.35,.066,.24,.56,.157,tar)
      b.box(u,y-.315,.163,.132,.148,.059,brass)
      b.box(u,y,.782,.961,.103,.055,brass)
      for(const t of [-1,1])b.box(u+t*.413,y-.118,1.023,.061,.034,.453,brass)
    }
    for(let j=0;j<q.size;j++){
      const v=(j+.5)*q.h-y
      const u=x-s*(q.ghost?.29:.08)
      const a=.105+r()*.051
      b.quad([u-a,v,.099],[u,v-a,.099],[u+a,v,.099],[u,v+a,.099],j%2?tar:brass)
      b.rod([u,v,.097],[u,v,.173],.048,tar,6)
      for(let i=0;i<4;i++){
        const yy=v+(.18+r()*.58)*q.h*.5
        b.box(x+s*(r()-.5)*.23,yy,.105,.152+r()*.16,.076,.023,i%2?{kind:'brick',color:q.f.m.color}:stone)
      }
    }
  }
  // Give the adjacent windows real catches and ledges where the
  // painting interrupted the normal placement of the fire escape.
  const x0=-q.f.width*.5-q.x
  const start=Math.max(0,q.row-1), end=Math.min(q.rows,q.row+q.size+1)
  for(let j=start;j<end;j++){
    const h=j*q.h+q.y0+q.sill-q.y
    for(let i=Math.max(q.col-1,0);i<Math.min(q.cols,q.col+q.count+1);i++){
      if(j>=q.row&&j<q.row+q.size&&i>=q.col&&i<q.col+q.count)continue
      const u=x0+(i+.5)*q.w
      b.box(u,h-.08,.083,q.ww+.201,.155,.205,stone)
      if(r()<.21){
        b.box(u,h+.28,.177,.806,.511,.393,tar)
        for(let v=0;v<4;v++)b.box(u,h+.18+v*.086,.382,.61,.034,.041,stone)
      }
    }
  }
}

export function hang(p,key,nx=0,nz=0) {
  const q=choose(p,key,nx,nz)
  if(!q)return
  const {f,x,y,W,H,wide,high,ghost}=q
  f.art=f.mural=true
  f.muralRect=[x-wide*.5+.012,y-high*.5+.012,x+wide*.5-.012,y+high*.5-.012]
  if(q.neon)return neon(p,q)
  const style={kind:f.m.kind,glow:ghost?0:-.265,ao:ghost?.794+.206*(f.seed%47)/46:1}
  p.face(f,Infinity,b=>letter(b,key,x,y,.014,W,H,style),'fresco')
  for(const [range,draw] of [[154,framing],[54,wear]])p.face(f,range,b=>{
    b.push(x,y,0)
    draw(b,q)
    b.pop()
  })
}
