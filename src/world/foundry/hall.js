import { uv } from './paint.js'
import { region } from './lettering.js'
import { loading, courses, joint } from './loading.js'

export const iron={color:0x323044,kind:'iron'}
export const pick=(rnd,a)=>a[Math.floor(rnd()*a.length)]

// X and Y are measured on the elevation, Z is the relief. Four open sides meet
// the roof and the load-bearing brick piers. Each opening is a real recess.
export function face(b,x,y,w,h,z,style,tex) {
  b.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],style,tex)
}

function sash(job,x,y,w,h,level,type,alley) {
  const {trim:b,painted:p,rnd}=job
  const glow=rnd()< (alley?.28:.21)
  const glass=glow ? {
    color:pick(rnd,[0xffcb96,0xffc8ac,0xffd898,0xff977b,0xffe1c3]),
    glow: .72+rnd()*.64
  } : {
    color:pick(rnd,[0x9087a0,0x545879,0x4a4b63,0x79789b,0xc5a5ac,0x637499]),
    glow: rnd()<.36 ? -.52 : 0
  }
  const z=-.139
  const pane=uv('room',Math.floor(rnd()*8)+(glow?8:0),rnd()<.5)
  face(p,x,y,w,h,z,{kind:'glass',...glass},pane)
  const frame= type===1 ? {color:0x534353,kind:'paint'} : iron
  const count=type===0?4:type===1?2:3
  for(let j=1;j<count;j++) {
    const u=x+w*(j/count-.5)
    const width= j*2===count?.054:.033
    face(b,u,y,width,h,z+.026,frame)
    if(level===0 && j*2===count){
      face(b,u+.021,y,.01,h,z+.03,glow?0xb57769:0x635565)
    }
  }
  for(const v of type===0?[.31,.67]:type===1?[.55]:[.42,.79]){
    face(b,x,y+h*v,w,.047,z+.038,frame)
  }
  if(glow) face(b,x,y+.009,w,.025,z+.015,{color:0xec9c74,glow:.48})
  if(!glow && rnd()<.08 && level!==0) {
    const u=x+w*.2
    b.box(u,y+.132,.056,.58,.34,.53,{color:0xaca39d,kind:'zinc'})
    job.profile(u,y+.132,.56,.31,.191)
    face(b,u-.045,y,.42,.25,.325,0x3d3245)
    for(let i=0;i<5;i++) face(b,u-.045,y+.04*i+.04,.42,.013,.332,0x8a8586)
  }
}

function arch(b,x,y,w,brick,light) {
  const rise=.164, h=.215
  function p(t,off,z) {
    return [x+t*(w/2+off*.46), y+(1-t*t)*rise+off,z]
  }
  for(let i=0;i<7;i++){
    const a=-1+i*2/7,c=a+2/7
    const key=i===3, d=key?.118:.064, s=key?h+.05:h
    const style=key?light:i%2?brick:{...brick,ao:.86}
    b.quad(p(a,0,d),p(c,0,d),p(c,s,d),p(a,s,d),style)
    b.quad(p(a,s,d),p(c,s,d),p(c,s,0),p(a,s,0),style)
    b.quad(p(a,0,0),p(c,0,0),p(c,0,d),p(a,0,d),{...brick,ao:.6})
    b.quad([x+a*w/2,y-.019,.009],[x+c*w/2,y-.019,.009],p(c,0,.009),p(a,0,.009),
      {color:0x544656,kind:'iron',ao:.78})
    if(key){
      for(const t of [a,c]) b.quad(p(t,0,d),p(t,s,d),p(t,s,0),p(t,0,0),light)
    }
  }
}

// A low lightwell between two halls. A receives broad industrial windows,
// B is built with narrower segmental heads and pale keystones.
function bay(job,c,bottom,top,width,level,spec,alley) {
  const {trim:b,aged,rnd}=job
  const {type,brick,stone}=spec
  const w=width*[.72,.52,.65][type]
  const left=c-w/2,right=c+w/2
  const h=(top-bottom)*(type===1?.57:.64)
  const y=bottom+(top-bottom)*.19
  const frame={color:0x654653,kind:'brick',ao:.65}
  const tile=Math.floor(rnd()*8)
  const lower=.19,upper=lower+h/(top-bottom),margin=(width-w)/(2*width)
  face(aged,c,bottom,width,y-bottom,0,brick,region(tile,0,0,1,lower))
  face(aged,c,y+h,width,top-h-y,0,brick,region(tile,0,upper,1,1))
  for(const sign of [-1,1]){
    const u=c+sign*w/2
    const start=sign<0?0:1-margin
    face(aged,c+sign*(width+w)/4,y,(width-w)/2,h,0,brick,region(tile,start,lower,start+margin,upper))
    b.quad([u,y,0],[u,y,-.14],[u,y+h,-.14],[u,y+h,0],frame)
  }
  b.quad([left,y+h,0],[right,y+h,0],[right,y+h,-.14],[left,y+h,-.14],frame)
  b.quad([left,y,-.14],[right,y,-.14],[right,y,0],[left,y,0],stone)
  const lintel=type===0?{color:0x754c4d,kind:'iron'}:stone
  b.box(c,y-.066,.036,w+.24,.132,.354,stone)
  if(type===1 && level<3) arch(b,c,y+h,w,brick,stone)
  else b.box(c,y+h+.077,.04,w+.21,.16,.176,lintel)
  sash(job,c,y,w,h,level,type,alley)
}

function entrance(job,c,bottom,top,width,spec,garage,side,i,alley) {
  const {trim:b,rnd,painted:p,aged}=job
  const {brick,stone}=spec
  const detail=i+side+2*spec.type
  face(b,c,bottom,width,top-bottom,0,{...brick,ao:.86})
  const y=bottom+.16,h=top-y-.56,w=width*.81
  const dock=alley ? loading(job,spec,side,i,{c,y,w,h,span:width,garage,windows:detail%4===0}) : null
  b.box(c,y+h+.125,.125,w+.3,.22,.27,stone)
  face(b,c,y,w,h,.024,iron)
  if(garage){
    const style={kind:'paint',color:pick(rnd,[0x644754,0x525465,0x687881,0x474753])}
    for(let j=0;j<courses;j++){
      const panel=dock?.panels[j]??style
      face(b,c,y+j*h/courses,w-.19,h/courses-joint,.046,{...panel,ao:j>13?.69:1})
    }
    for(const dx of [-1,1]){
      b.box(c+dx*(w/2-.069),y+h/2,.065,.102,h,.08,iron)
      face(b,c+dx*(w/2-.046),y+.25,.02,h-.26,.111,0x78636b)
    }
    b.box(c,y+.149,.078,w-.17,.087,.079,iron)
    if(detail%4===1 && !dock?.mural){
      face(aged,c-.071,y+.8,w*.83,.629,.064,{color:0xc4b5bf,kind:'paint'},
        region(detail%3===0?'ink':'seed'))
    }
    if(detail%4===0){
      for(const dx of [-.226,.226]) {
        face(b,c+w*dx,y+2,w*.29,.32,.058,iron)
        face(b,c+w*dx,y+2.032,w*.26,.254,.067,{kind:'glass',color:0xbb907b,glow:-.72})
        face(b,c+w*dx,y+2,.038,.316,.075,iron)
      }
    }
  } else{
    const lit = rnd()<.36
    face(p,c,y+.06,w-.15,h-.16,.04,{color:lit?0xffce9c:0x917e8b,kind:'glass',glow:lit?1.18:0},
      uv('room',(lit?8:0)+Math.floor(rnd()*8)))
    for(let i=1;i<3;i++) face(b,c+w*(i/3-.5),y,.069,h,.065,iron)
    for(const yy of [.4,.76*h]) face(b,c,y+yy,w,.08,.078,iron)
    face(b,c,y,w,.358,.083,{kind:'iron',color:0x474350})
    face(b,c,y+.12,w-.16,.012,.086,0x726474)
    const handle={kind:'zinc',color:0xc4a88d}
    const u=c+w/6
    face(b,u,y+.82,.125,.5,.081,iron)
    b.box(u,y+1.07,.147,.032,.35,.041,handle)
    for(const yy of [.921,1.217]) face(b,u,y+yy,.041,.05,.162,handle)
    if(detail%5===0){
      const awning={kind:'cloth',color:detail%2===0?0x744252:0x376063}
      const l=c-w/2-.13,r=c+w/2+.13,v=y+2.826
      job.profile(c,v+.041,w+.22,.39,.41)
      b.quad([l,v,.52],[r,v,.52],[r,v+.54,.043],[l,v+.54,.043],awning)
      for(const x of [l,r])b.tri([x,v,.52],[x,v+.54,.043],[x,v,.043],awning)
      face(b,c,v-.16,w+.26,.16,.52,awning)
      face(b,c,v-.142,w+.26,.027,.524,stone)
    }
  }
}

function cornice(job,w,spec) {
  const {trim:b}=job, {stone,brick,type}=spec
  const metal={color:[0x624953,0x685460,0x465363][type],kind:'iron'}
  const stoneCap=type===1?stone:metal
  for(const [y,h,d,style] of [
    [-.093,.117,.174,stoneCap],[-.18,.08,.212,stone],[-.254,.083,.168,metal],
    [-.38,.17,.061,{...brick,ao:.64}],[-.48,.06,.106,stoneCap]
  ]){
    b.box(w/2,y,d*.46,w+2*d-.006,h,d*1.08,style)
  }
  const n=Math.floor(w/(type===0?.39:.57))
  for(let i=0;i<n;i++){
    const x=(i+.5)*w/n
    const style=type===0?brick:stoneCap
    const l=x-.072,r=x+.072
    b.quad([l,-.465,.107],[r,-.465,.107],[r,-.294,.143],[l,-.294,.143],style)
    for(const u of [l,r])b.quad([u,-.465,.05],[u,-.465,.107],[u,-.294,.143],[u,-.294,.05],style)
  }
}

export function elevation(job,spec,side,w) {
  const {trim:b,rnd,aged}=job, {brick,stone,type,top,floors}=spec
  const grade=-19.2-top, floorHeight=(-.38-grade-4.1)/floors
  const n=Math.round(w/[3.59,2.9,3.23][type])
  const span=(w-.62)/n, alley=spec.alley.includes(side)
  const [first,last,sign]=spec.signs[side]??[]
  cornice(job,w,spec)
  if(sign){
    const x=.31+(first+last+1)*span/2
    const wide=(last-first+1)*span-.45
    const high=wide*(sign==='trim'?.71:1)
    face(aged,x,-1.08-high,wide,high,.018,{color:0xd3abab,kind:'brick'},region(sign))
  }
  for(let i=0;i<n;i++){
    const x=.31+(i+.5)*span
    const blocked=i>=first&&i<=last
    const length=floors*floorHeight
    if(blocked) face(b,x,-length-.38,span,length,0,brick)
    for(let level=0;!blocked && level<floors;level++){
      const upper=-.38-level*floorHeight
      bay(job,x,upper-floorHeight,upper,span,level,spec,alley)
    }
    entrance(job,x,grade,grade+4.1,span,spec,alley?rnd()>.21:i%5===1,side,i,alley)
  }
  face(b,.155,grade,.31,-grade,0,brick)
  face(b,w-.155,grade,.31,-grade,0,brick)
  for(let i=0;i<=n;i++){
    const x=.31+i*span
    if(!(i>first&&i<=last)&&(i===0||i===n||type===0||i%2===0)) {
      const width=i===0||i===n?.58:type===0?.37:.27
      const length=-grade-.315
      b.box(x,-.315-length/2,.04,width,length,.105,brick)
      b.box(x,-.56,.085,width+.123,.206,.123,stone)
      b.box(x,grade+.427,.085,width+.12,.854,.145,stone)
    }
  }
  b.box(w/2,grade+4.087,.076,w+.296,.235,.18,stone)
  b.box(w/2,grade+4.263,.11,w+.338,.102,.195,{...stone,ao:.84})
  // The camera has a finite radius. Keep its centre outside the
  // continuous belt of projecting lintels, sills and the roof cornice.
  job.profile(w/2,grade+3.93,w+.26,.76,.167)
  job.profile(w/2,-.182,w+.274,.24,.115)
  for(let i=0;i<floors;i++)
    job.profile(w/2,-.446-(i+.81)*floorHeight,w,.124,.113)
  return {n,span,grade,floorHeight,alley}
}
