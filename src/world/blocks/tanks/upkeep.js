import {rng} from '../../batch.js'

const tar={kind:'tar',color:0x302d40}
const rim={kind:'iron',color:0x4e5159}
const iron={kind:'iron',color:0x23273b}
const worn={kind:'paint',color:0xb68a56}
const flashing={kind:'zinc',color:0x686c75}
const leaves=[0x8a3639,0xb45d37,0xe9983b,0xaf7b46,0xe17b37,0x674343]

function mark(b,x,y,z,w,d,tone) {
  b.quad([x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],[x-w,y,z-d],tone)
}

// Folded leaves collect on the lee of the parapet and around the drains.
// Leave the open tar quiet apart from a few windblown scraps.
function litter(b,x,z,n,u) {
  for(let j=0;j<n;j++) {
    const angle=u()*Math.PI*2, reach=u()**2*.61
    const a=x+reach*Math.cos(angle), d=z+reach*Math.sin(angle)
    const color=leaves[Math.floor(u()*leaves.length)]
    const size=.06+.074*u(), y=.019+u()*.014
    b.push(a,y,d,u()*6.28)
    b.tri([-.44*size,.008,0],[0,.035,size],[.52*size,.012,.36*size],{kind:'leaf',color})
    b.tri([-.5*size,.008,.18*size],[.52*size,.012,.36*size],[.1*size,.022,-size],{kind:'leaf',color,ao:.74})
    b.tri([-.5*size,0,0],[.68*size,0,.43*size],[0,0,-.85*size],tar)
    b.pop()
  }
}

function drain(b,x,z) {
  mark(b,x,.012,z,.437,.379,tar)
  mark(b,x,.017,z,.312,.285,rim)
  mark(b,x,.022,z,.269,.226,iron)
  for(let i=-3;i<=3;i++)mark(b,x+i*.071,.026,z,.013,.24,flashing)
  for(const s of [-1,1])mark(b,x+s*.279,.027,z+.254,.017,.017,iron)
}

function margin(b,ctx,r) {
  const u=rng(r.seed+68)
  const a=.5*r.w-1.17,d=.5*r.d-1.07
  b.push(0,r.top,0)
  for(const s of [-1,1]){
    const x=s*a,z=-s*d
    drain(b,x,z)
    ctx?.contact?.(r.x+x,r.top,r.z+z,.721,.61,.37)
    litter(b,x-.266*s,z+.379*s,13,u)
    const run=2*d-.89
    mark(b,s*(a-.13),.013,0,.037,d-.47,tar)
    mark(b,s*(a-.11),.022,0,.014,d-.48,rim)
    for(let i=0;i<8;i++) {
      const t=(i/7-.5)*run
      mark(b,s*(a-.12),.028,t,.064,.04,flashing)
    }
  }
  for(let i=0;i<5;i++)litter(b,(u()*2-1)*a,(u()*2-1)*d,2,u)
  b.pop()
}

// A drain cock wetting the tar. The ring below each shoe and the clipped
// service line sit low enough for a sneaker to pass over them cleanly.
function runoff(b,r,u0,span,ctx) {
  const {x,z}=u0
  const roll=rng(5109)
  b.push(x,r.top,z)
  const left=-r.w*.5-x+.753
  for(const s of [-1,1])for(const k of [-1,1]){
    const a=s*span,d=k*span
    ctx?.contact?.(r.x+x+a,r.top,r.z+z+d,.88,.85,.67)
    mark(b,a,.015,d,.409,.417,tar)
    if(k!==s)litter(b,a-.33,d+.412,6,roll)
  }
  const ox=-.45,oz=.36
  mark(b,ox,.017,oz,.471,.459,tar)
  const spot={kind:'glass',color:0x211a2d,ao:.29}
  const n=14
  let prev=[ox+.584,.022,oz]
  for(let j=1;j<=n;j++) {
    const t=j*6.283185/n
    const a=ox+Math.cos(t)*(.47+roll()*.26),d=oz+Math.sin(t)*(.72+roll()*.345)
    const next=[a,.022,d]
    b.tri([ox,.022,oz],next,prev,spot)
    prev=next
  }
  ctx?.contact?.(r.x+x+ox,r.top,r.z+z+oz,1.323,1.506,.42)
  ctx?.contact?.(r.x+x,r.top,r.z+z,3.12,3.19,.27)
  // Two conduit runs from the wall to the pump, with clips and sleeves.
  for(const v of [-.043,.043]){
    b.rod([left,.031,oz+v],[ox,.031,oz+v],.027,v<0?iron:rim,6,.027,false)
    b.rod([left,.031,oz+v],[left,.031,-5.13],.027,v<0?iron:rim,6,.027,false)
  }
  for(let j=1;j<6;j++)b.box(left,.032,oz-j*.91,.222,.056,.062,flashing)
  for(let j=0;j<4;j++)b.box(left+j*.88,.034,oz,.062,.058,.209,flashing)
  for(let s=-1;s<=1;s+=2) {
    const lo=s*(span+.619)
    for(let j=-2;j<=2;j++) {
      const v=.81*j
      if(s>0 && j>=0)continue
      mark(b,v,.028,lo,.315,.026,worn)
      mark(b,v-.27,.029,lo-.045,.016,.017,worn)
      for(let k=0;k<6;k++)mark(b,v+roll()*.54-.29,.033,lo+.012,.006+roll()*.021,.022,tar)
    }
  }
  litter(b,left+.413,1.881,27,roll)
  litter(b,2.09,-1.141,8,roll)
  litter(b,-.62,-2.55,4,roll)
  b.pop()
}

export function care(b,r,ctx,items,pending) {
  if(!pending || !['Citrus','Copley','Night owl','The copper bay','The sparrows','Upstairs','Launch','Little pool','Flour'].includes(r.id))return
  const tank=items.find(slot=>slot.footprint)
  pending.push(()=>{
    margin(b,ctx,r)
    if((r.id==='Citrus'||r.id==='Flour') && tank)runoff(b,r,tank,tank.footprint,ctx)
  })
}
