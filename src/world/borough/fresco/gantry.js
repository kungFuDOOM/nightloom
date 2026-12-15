import { paste } from './atlas.js'
import { service } from './service.js'

const ink={kind:'iron',color:0x272632}
const bronze={kind:'iron',color:0x966a4b}
const rust={kind:'iron',color:0x733c39}
const zinc={kind:'zinc',color:0xa49887}
const weld={kind:'iron',color:0x605662}
const cord={kind:'tar',color:0x302a37}
const front=-1.17,back=front-.29,mast=back-.17,heel=-3.71

// The same bent is repeated right across the roof. Wind braces run back
// to independent feet, leaving the walk under the printed face clear.
function bends(b,s) {
  const {width:w,mid,top,base,posts,steel}=s
  b.box(0,mid,front-.145,w,top-base,.29,steel)
  b.box(0,base-.15,-.697,w+.68,.19,1.28,ink)
  for(const x of posts) {
    b.box(x,top*.5,mast,.18,top,.26,steel)
    b.beam([x,.09,heel],[x,top-.73,mast],.17,.165,steel)
  }
}

function seams(b,s) {
  const {width:w,mid,top,base,posts,steel,trim,rail}=s
  const h=top-base
  b.box(0,top+.04,front-.14,w+.34,.13,.55,trim)
  b.box(0,base+.04,front-.02,w+.19,.15,.25,steel)
  for(const end of [-1,1])b.box(end*(w*.5+.04),mid,front-.10,.15,h,.38,steel)
  // Light and shadow on the running rails and a diagonal system on
  // the rear of the frame. The crosspieces double as a service ladder.
  for(const y of [base+.42,top-.42]) {
    b.box(0,y,mast-.17,w+.23,.19,.125,steel)
    b.box(0,y+.10,mast-.2,w+.4,.034,.23,rail)
  }
  for(let j=1;j<posts.length;j++) {
    const l=posts[j-1],r=posts[j]
    b.beam([l,j%2?top-.44:base+.42,mast-.185],
           [r,j%2?base+.42:top-.44,mast-.185],.113,.11,trim)
  }
  b.box(0,base-.24,-.11,w+.69,.12,.15,rail)
  b.box(0,base-.24,-1.28,w+.6,.16,.14,steel)
  for(const x of posts) {
    b.beam([x,base-1.05,mast],[x,base-.22,-.24],.10,.12,steel)
  }
  for(let i=-1;i<=1;i++) {
    const x=i*w/3
    b.box(x,base-.11,.08,.085,.086,.94,steel)
    b.box(x,base+.056,.51,.51,.218,.27,ink)
    b.box(x,base+.154,.46,.46,.075,.23,{color:0xffdaa1,glow:-1.8})
  }
}

function safety(b,s) {
  const {width:w,mid,top,base,posts,steel,trim,rail,side}=s
  const end=w*.5, left=-end-.255, right=end+.255
  const at=side*(end-.12)
  // Double flanges on the posts and bearing plates in the tar.
  for(const x of posts) {
    b.box(x,top*.5,mast-.12,.30,top,.035,ink)
    b.box(x,top*.5,mast+.12,.31,top,.031,rail)
    for(const z of [mast,heel]) {
      b.box(x,.085,z,.59,.17,.49,ink)
      b.box(x,.179,z,.42,.037,.36,trim)
    }
    b.box(x,base-.24,-.875,.13,.12,1.61,steel)
    b.beam([x,mid,mast],[x,base-.43,heel+.59],.099,.11,steel)
  }
  for(let j=0;j<=8;j++) {
    const x=w*(j/8-.5)
    b.box(x,mid,back-.022,.09,top-base,.08,j%3?ink:weld)
  }
  b.box(0,base-.31,heel+.57,w-.74,.11,.13,steel)
  const count=Math.ceil(w/2.12)
  for (let j=0;j<=count;j++) {
    const x=left+(right-left)*j/count
    b.box(x,base+.36,-.085,.049,.97,.05,steel)
  }
  for(const y of [base+.35,base+.82]) {
    b.box(0,y,-.085,w+.55,.045,.059,rail)
    b.box(-side*right,y,-.635,.046,.046,1.14,rail)
  }
  b.box(-side*right,base+.36,-1.198,.05,.97,.05,steel)
  // Steps lead to the open end of the walk, clear of the back panel.
  const ladder=side*(end+.387)
  for(const z of [-.97,-.25]) {
    b.box(ladder,(base+.87)/2,z,.057,base+.87,.066,rail)
    b.box(ladder-side*.106,base-.19,z,.235,.15,.128,steel)
    b.box(ladder,.056,z,.196,.112,.197,steel)
    b.beam([ladder,base+.83,z],[ladder-side*.22,base+.83,z],.059,.061,rail)
  }
  const steps=Math.ceil(base/.31)
  for(let i=1;i<=steps;i++)b.box(ladder,i*(base-.11)/steps,-.61,.06,.046,.714,trim)
  // A breaker box behind the lamps, a coil of insulated cable.
  b.box(-at,base+.96,-1.737,.71,.96,.38,steel)
  b.box(-at,base+.96,-1.96,.62,.85,.10,rail)
  b.box(-at-side*.13,base+.96,-2.041,.093,.24,.094,ink)
  const leftEnd=-at, len=posts[1]-posts[0]
  let a=[leftEnd,base+.64,-1.91]
  for(let j=1;j<=10;j++) {
    const t=j/10
    const z=-1.91-.32*Math.sin(Math.PI*t)
    const v=[leftEnd+side*t*(len+.61),base+.64-.97*4*t*(1-t),z]
    b.rod(a,v,.03,cord,4,.03,false)
    a=v
  }
  b.box(a[0],a[1],-1.86,.228,.208,.289,rail)
  b.box(a[0],a[1],-2.01,.143,.133,.046,ink)
  // Lamp hoods tilt toward the sign. The luminous slit faces the wall.
  for(let i=-1;i<=1;i++) {
    const x=i*w/3, y=base+.172
    b.box(x,y+.067,.55,.565,.065,.257,trim)
    b.box(x,base-.10,.337,.21,.126,.28,steel)
    b.quad([x-.216,y-.08,.341],[x-.216,y+.075,.477],
      [x+.216,y+.075,.477],[x+.216,y-.08,.341],{color:0xffe9b2,glow:-1.94})
  }
}

function bolts(b,s) {
  const {width:w,base,top,mid,posts,rail,steel,side}=s
  const end=w*.5
  // One counterflashed patch under each bearing, plugs at the corners.
  for(const x of posts) {
    for(const z of [mast,heel]) {
      const dx=.42,dz=.32
      b.quad([x-dx,.019,z+dz],[x+dx,.019,z+dz],[x+dx,.019,z-dz],[x-dx,.019,z-dz],cord)
      for(const u of [-.22,.22])for(const v of [-.17,.17]) {
        b.rod([x+u,.17,z+v],[x+u,.216,z+v],.034,zinc,5)
      }
    }
    for(const y of [base+.42,top-.42]) {
      b.box(x,y,mast-.263,.31,.32,.027,rail)
      b.box(x,y,mast-.287,.097,.095,.045,ink)
    }
  }
  // The old contact strip is still visible on either side of the paper.
  for(const sign of [-1,1]) {
    const x=sign*(end+.03)
    b.box(x,mid,front+.103,.076,top-base,.036,zinc)
    for(let j=0;j<9;j++) {
      const y=base+(j+.5)*(top-base)/9
      b.box(x,y,front+.134,.047,.047,.042,ink)
    }
  }
  b.push(side*(end-1.43),0,-2.82,side*.133)
  service(b,s.key)
  b.pop()
  // Thin chequers across the steel deck. Narrow passes leave a join at
  // every other upright; the worn edge along the guard catches the sun.
  for(let i=0;i<5;i++) {
    const z=-.21-.179*i
    b.quad([-end-.23,base-.045,z],[end+.23,base-.045,z],
      [end+.23,base-.045,z-.072],[-end-.23,base-.045,z-.072],steel)
  }
  b.box(0,base-.058,-.073,w+.66,.035,.119,zinc)
}

export function gantry(p,f,key,span,base) {
  const width=Math.min(span,f.width-1.6), top=base+width*96/248, mid=(base+top)*.5
  if(width<9) return
  f.m.billboard=[f]
  const count=width>17?4:3
  const posts=Array.from({length:count},(_,j)=>(j/(count-1)-.5)*(width-1.46))
  const modern=key==='hours'||key==='drift'||key==='earth'
  const cool=key==='radio'||key==='jam'||key==='spin'
  const s={key,width,mid,base,top,posts,side:(f.seed&1)?1:-1,
    steel:{color:modern?0x384351:cool?0x413e47:0x4f3d41,kind:'iron'},
    trim:modern?zinc:cool?weld:rust,rail:modern?zinc:cool?{color:0x637678,kind:'iron'}:bronze}
  function box(x,y,z,w,h,d,grip=true) {
    p.solid(f.x+f.nz*x+f.nx*z,f.top+y,f.z-f.nx*x+f.nz*z,w,h,d,{yaw:f.yaw,tag:'sign',grip,roof:grip})
  }
  box(0,mid,front-.15,width+.09,top-base+.12,.33)
  box(0,base-.15,-.697,width+.68,.19,1.28)
  box(0,base+.36,-.085,width+.55,.97,.063,false)
  box(s.side*(width*.5+.387),base*.5,-.61,.062,base,.768,false)
  for(const x of posts) {
    box(x,top/2,mast,.22,top,.27,false)
    // Split the sloping braces so they don't close off the space between.
    const rise=top-.73
    for(let j=0;j<4;j++)box(x,(j+.5)*rise/4,heel+(mast-heel)*(j+.5)/4,
      .17,rise/4,(mast-heel)/4+.079,false)
  }
  for(const [range,draw] of [[Infinity,bends],[240,seams],[130,safety],[63,bolts]]) {
    p.face(f,range,b=>{
      b.push(0,f.top,0)
      draw(b,s)
      b.pop()
    })
  }
  p.face(f,Infinity,b=>paste(b,key,0,f.top+mid,front+.028,width,top-base,
    {kind:'paper',glow:modern?-.71:-.51}),'fresco')
}
