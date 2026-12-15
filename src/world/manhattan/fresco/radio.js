import {gloss} from './plates.js'

// Channel letters on an enamel raceway. The two great parentheses over
// the studio are hollow steel, enamelled on both sides of the river.
const metal=(color,glow=0)=>({color,kind:'iron',glow})
const ink=metal(0x28233b), rust=metal(0x9d5349), wrap=metal(0x3d475b)
const copper=metal(0xc78c67), silver=metal(0x98acac), blue=metal(0x1f4758)
const turquoise=metal(0x258c96,.53)
const ice={color:0x45e6dd,kind:'light',glow:1.32}
const ruby={color:0xff3672,kind:'light',glow:1.32}
const pearl={color:0xaaffee,kind:'light',glow:1.81}
const amber={color:0xffcc85,kind:'light',glow:1.8}
const posts=[-16,-8,0,8,16]
const up=[0,0,1]

function sweep(x,y,rx,ry,a,d,n) {
  return Array.from({length:n+1},(_,i)=>{
    const t=a+i*d/n
    return [x+rx*Math.cos(t),y+ry*Math.sin(t)]
  })
}

// Each joint bisects the turn so the hand-bent returns don't show any
// end grain. A second, slimmer tracing seats the tubes inside the letter.
function run(b,pts,gauge,back,front,face,edge,closed=false) {
  const n=pts.length
  const norm=pts.map(([x,y],i)=>{
    const [a,h]=pts[(i+1)%n],w=Math.hypot(x-a,y-h)
    return [(y-h)/w,(a-x)/w]
  })
  const corners=pts.map(([x,y],i)=>{
    const [a,c]=norm[i===0 && !closed?0:(i+n-1)%n]
    const [d,e]=norm[i===n-1 && !closed?i-1:i]
    const t=gauge*.5/(1+a*d+c*e), dx=(a+d)*t, dy=(c+e)*t
    return [[x+dx,y+dy,back],[x-dx,y-dy,back],[x-dx,y-dy,front],[x+dx,y+dy,front]]
  })
  for(let i=0;i<(closed?n:n-1);i++){
    const a=corners[i],c=corners[(i+1)%n]
    if(face){
      if(front<0)b.quad(a[3],c[3],c[2],a[2],face,gloss)
      else b.quad(a[2],c[2],c[3],a[3],face,gloss)
    }else{
      b.quad(a[3],c[3],c[0],a[0],edge)
      b.quad(a[1],c[1],c[2],a[2],edge)
    }
  }
  if(!closed&&edge){
    const a=corners[0],c=corners[n-1]
    b.quad(a[0],a[1],a[2],a[3],edge)
    b.quad(c[3],c[2],c[1],c[0],edge)
  }
}

const pi=Math.PI
const label=[
  [[-13.9,3.85],[-13.9,9.58],...sweep(-10.98,8.11,1.65,1.47,pi/2,-pi,6),[-13.9,6.64]],
  [[-11.74,6.72],[-9.29,3.71]],
  [[-7.53,3.73],[-5.36,9.57],[-4.55,9.57],[-2.53,3.73]],
  [[-6.76,5.82],[-3.25,5.82]],
  [[-.66,3.86],[-.66,9.57],...sweep(1.06,6.715,2.77,2.855,pi/2,-pi,8)],
  [[6.25,3.34],[6.25,10.1]],
  sweep(11.38,6.72,2.61,2.94,pi/2,pi*2,16).slice(0,-1)
]
const waves=[]
for(const side of [-1,1])for(const inner of [false,true]){
  const r=inner?4.88:8.36,theta=inner?.88:.713
  waves.push({inner,pts:sweep(0,15.6,side*r,r,-theta,2*theta,10)})
}

function core(b) {
  // The five stub columns are set far enough back to walk in front.
  for(const x of posts){
    b.box(x,1.45,0,.54,2.9,.65,wrap)
    b.box(x,3.856,-1.114,.814,1.412,.614,wrap)
  }
  b.box(0,2.948,-.94,37.94,.304,3.58,ink)
  b.box(0,6.735,0,37.34,7.32,1.3,blue)
  b.box(0,10.564,0,37.94,.341,1.59,ink)
  for(const y of [3.11,10.47])b.box(0,y,.805,37.61,.133,.12,copper)
  // Stepped wings and stop bars.
  for(const s of [-1,1]){
    b.box(s*18.49,6.745,0,.57,7.79,1.6,rust)
    for(let i=-1;i<=1;i++){
      const w=2.63-Math.abs(i)*.65
      b.box((15.3+w*.5)*s,6.68+i*.79,.769,w,.377,.29,i?turquoise:ruby)
    }
  }
  label.forEach((pts,i)=>run(b,pts,i===3?.96:1.18,.62,.824+i*.006,null,turquoise,i===4||i===6))
  // A lit dial crown, visible from the far bank.
  b.box(0,13.174,0,.93,5.04,1.04,wrap)
  for(const s of [-1,1]){
    b.beam([s*2.4,10.7,0],[s*.16,15.35,0],.29,.46,rust,up)
    b.box(s*3.25,11.17,0,.32,1.22,.63,wrap)
    b.box(s*6.71,11.05,0,.41,1.12,.63,wrap)
  }
  b.rod([0,15.6,-.763],[0,15.6,.763],2.01,rust,16)
  b.rod([0,15.6,-.81],[0,15.6,.81],1.76,ruby,16)
  b.rod([0,15.6,-.829],[0,15.6,.829],1.32,blue,16)
  b.rod([0,15.6,-.9],[0,15.6,.9],1.021,amber,12)
  for(const {inner,pts} of waves)run(b,pts,inner?.86:.99,-.413,.413,null,inner?rust:turquoise)
}

function radiance(b) {
  label.forEach((pts,i)=>run(b,pts,i===3?.96:1.18,.62,.824+i*.006,ice,null,i===4||i===6))
  for(const {inner,pts} of waves){
    run(b,pts,inner?.86:.99,.413,.413,inner?ruby:ice)
    run(b,pts,inner?.86:.99,-.413,-.413,inner?ruby:ice)
  }
}

function tubes(b) {
  for(const {pts,inner} of waves){
    for(let i=1;i<pts.length;i+=4){
      const [x,y]=pts[i]
      b.box(x,y,0,inner?.84:.984,.104,.94,copper)
    }
  }
  for(const x of posts){
    b.box(x,.196,0,.947,.392,1.06,{kind:'stone',color:0xaf8a78})
    b.box(x,.397,0,.864,.098,.913,rust)
    b.beam([x,1.93,-.22],[x,2.89,-2.64],.162,.18,rust)
    for(const s of [-1,1]){
      b.box(x,1.57,.327*s,.692,2.319,.115,ink)
      b.beam([x,2.245,s*.15],[x+s*.68,2.82,s*.19],.165,.11,wrap)
    }
  }
  for(let i=0;i<9;i++){
    const x=i*4-16
    b.box(x,6.85,-.744,.2,7.44,.272,ink)
    b.box(x,3.67,-2.599,.079,1.14,.092,silver)
    if(i===8)continue
    b.beam([x,3.23,-.75],[x+4,10.37,-.75],.129,.115,rust,up)
    b.beam([x+4,3.23,-.89],[x,10.37,-.89],.129,.124,wrap,up)
  }
  for(const y of [3.6,4.18])b.box(0,y,-2.599,32.14,.087,.074,y<4?rust:silver)
  for(const y of [4.11,6.74,9.281])b.box(0,y,-.912,37,.114,.109,silver)
  b.box(0,2.991,-2.749,37.4,.053,.055,copper)
  for(const s of [-1,1]){
    b.box(18.55*s,6.68,.825,.123,7.2,.16,amber)
    for(const x of [2.8,7.78,14.692]){
      b.box(x*s,6.73,.696,.057,7.12,.062,ink)
    }
  }
}

function fittings(b) {
  for(const x of posts){
    for(const s of [-1,1]){
      for(const y of [.55,2.417])for(const u of [-.24,.24]){
        b.rod([x+u,y,.368*s],[x+u,y,.441*s],.045,copper,6)
      }
    }
    b.box(x,3.115,-1.74,.78,.047,1.67,wrap)
    b.box(x,3.858,-1.461,.744,1.307,.093,silver)
    for(let i=0;i<5;i++)b.box(x,4.295-i*.065,-1.51,.42,.027,.062,ink)
    b.box(x-.28,3.87,-1.511,.065,.181,.091,rust)
    b.box(x,3.788,-1.512,.234,.118,.021,copper)
    b.box(x,3.749,-1.527,.132,.028,.014,ink)
    b.box(x+.214,5.556,-.807,.074,2.222,.092,silver)
    b.box(x+.272,5.556,-.8,.043,2.222,.053,rust)
    if(x<16){
      let old=[x,4.19,-1.26]
      for(let j=1;j<=8;j++){
        const u=j/8, pt=[x+u*8,4.19+10.1*u*(1-u),-1.26-.13*Math.sin(pi*u)]
        b.beam(old,pt,.036,.039,ink,up)
        old=pt
      }
    }
  }
  // The back of the crown is a service ladder with a pair of grab hoops.
  for(const s of [-1,1]){
    b.box(s*.374,13.28,-.969,.066,5.14,.077,silver)
    for(const y of [11.3,13,15.32])b.box(s*.374,y,-.741,.083,.096,.51,rust)
  }
  for(let i=0;i<15;i++)b.box(0,10.93+i*.345,-.965,.749,.06,.095,i%5?wrap:copper)
  for(const z of [-.959,.959])b.rod([0,15.6,z*.92],[0,15.6,z],.423,pearl,10)
  label.forEach((pts,j)=>{
    const z=.89+j*.006
    for(let i=1;i<pts.length;i+=3){
      const [x,y]=pts[i-1], [u,v]=pts[i]
      const t=Math.atan2(v-y,u-x)
      const dx=-.327*Math.sin(t), dy=.327*Math.cos(t)
      const a=.5*(x+u), h=.5*(y+v)
      for(const s of [-1,1]){
        b.rod([a+s*dx,h+s*dy,.789],[a+s*dx,h+s*dy,z],.04,copper,6)
      }
      b.beam([a+dx,h+dy,z-.008],[a-dx,h-dy,z-.008],.047,.046,ink,up)
    }
  })
}

export function station(p,m) {
  const x=m.x,z=m.z+m.d*.5-4.72
  const clear=m.keepClear??=[]
  clear.push([x,z-.87,39.2,6.4])
  function solid(u,v,t,w,h,d,grip=true) {
    p.solid(x+u,m.top+v,z+t,w,h,d,{grip,tag:grip?'building':'prop'})
  }
  for(const u of posts){
    solid(u,1.4,0,.565,2.8,.71,false)
    solid(u,3.856,-1.114,.814,1.412,.732,false)
  }
  solid(0,2.948,-.94,37.94,.304,3.58)
  solid(0,6.917,.059,37.54,7.635,1.482)
  solid(0,3.658,-2.599,32.14,1.116,.09,false)
  solid(0,12.38,-.194,.93,3.3,1.35)
  solid(0,15.6,0,3.32,3.7,1.61)
  for(const {pts,inner} of waves)for(let i=1;i<pts.length;i++){
    const [a,h]=pts[i-1],[c,k]=pts[i]
    const w=inner?.86:.98
    solid((a+c)/2,(h+k)/2,0,w,k-h+.202,.833)
  }
  p.light(x,m.top+8,z+2.2,8,0x35cacc,.83)
  p.light(x,m.top+14.3,z-1.46,6,0xf44570,.77)
  for(const [range,draw] of [[Infinity,core],[Infinity,radiance],[136,tubes],[43,fittings]]){
    p.draw(range,b=>{
      b.push(x,m.top,z)
      draw(b)
      b.pop()
    },draw===radiance?'fresco':'solid')
  }
}
