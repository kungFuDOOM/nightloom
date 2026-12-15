import {rng} from '../../batch.js'
import {pavement,pair,iron,tin,board,pier,string,solid,section,coping,pane,windows,door} from './mason.js'
import {allotment} from './terraces.js'

const tile={kind:'brick',color:0x526473,roof:0x555361}
const blue={kind:'iron',color:0x376370}
const blueBlack={kind:'iron',color:0x263248}
const patina={kind:'zinc',color:0x517879}
const ash={kind:'stone',color:0xb79c85}
const frost={kind:'glass',color:0x557e8a,glow:.32}
const chrome={kind:'zinc',color:0xc1b8a6}
const ochre={kind:'paint',color:0xd9773c}
const red={kind:'paint',color:0x9c5037}
const ground=-14.85
const rise=4.2
const terrace=ground+14*rise
const roof=ground+18*rise
const copingProfile=[
  [-.52,0],[-.5,.189,blueBlack],[-.37,.189,tin],[-.37,.37,iron],[-.25,.37,ash],
  [-.21,.316,chrome],[.25,.316,blue],[.31,.368,tin],[.406,.368,chrome],[.428,-.266,ash],[0,-.266,blueBlack]
]

// Daylight stair. Each return flight and its fluorescent landing light
// are visible half a storey above the preceding run through wire glass.
function flight({b,detail,f},x,w,y,i) {
  const bright=(f.nx<0?[2,5,6,7,12,16]:[1,2,8,13,14,17]).includes(i)
  const bulb={kind:'glass',glow:bright?1.18:-.61,color:bright?0xffd5a8:0x91a8a3}
  const color={kind:'glass',color:bright?0xb47b62:0x3c5066,glow:bright?.637:.31}
  board(b,x,y,y+rise,w-.24,.058,color)
  for(const k of pair) {
    const t=y+(k+1)*rise/4
    const a=x-w*.5+.27,d=x+w*.5-.27
    const left=t+(1-k)*.88,right=t+(k+1)*.88
    b.quad([a,left,.101],[d,right,.101],[d,right+.244,.101],[a,left+.244,.101],blueBlack)
    b.quad([a,left+.26,.101],[d,right+.26,.101],[d,right+.33,.101],[a,left+.33,.101],tin)
    board(b,k>0?d-.228:a+.228,t+1.584,t+1.663,.759,.122,bulb)
    board(b,x,t+1.995,t+2.09,w,.127,iron)
    const xx=k>0?a:d
    board(b,xx,t,t+.11,.71,.129,iron)
    if(i===17&&k>0)continue
    detail(g=>{
      const v=(p,h)=>[a+(d-a)*p,left+(right-left)*p+h,.139]
      g.quad(v(0,1.008),v(1,1.008),v(1,1.076),v(0,1.076),blueBlack)
      for(let j=0;j<=4;j++) {
        const [x,y]=v(j/4,.269)
        board(g,x,y,y+.784,.049,.144,iron)
      }
    })
  }
  board(b,x,y+2.051,y+2.143,w,.151,blueBlack)
  board(b,x,y+rise-.158,y+rise,w,.131,iron)
  for(const offset of [-.238,.238])board(b,x+offset*w,y,y+rise,.073,.173,blueBlack)
}

// Several operators have kicked the hoppers open at different angles.
// The dark throat behind each sash is visible when looking up from below.
function hopper(b,x,y,w,z) {
  const l=x-w/2,r=x+w/2,high=y+.819
  board(b,x,y-.116,high,w,.117,blueBlack)
  b.quad([l,y,z],[r,y,z],[r,high,.139],[l,high,.139],frost)
  b.quad([l,high,.132],[r,high,.132],[r,y,z-.029],[l,y,z-.029],iron)
  board(b,x,y-.034,y+.066,w+.081,z+.027,tin)
  b.quad([x-.028,y,z+.019],[x+.028,y,z+.019],[x+.028,high,.159],[x-.028,high,.159],iron)
  b.tri([l,y,0],[l,y,z],[l,high,.124],blueBlack)
  b.tri([r,y,z],[r,y,0],[r,high,.124],blueBlack)
}

function shopFloors(side,first,count) {
  const {f,width,b,detail}=side
  const n=f.nx?(first?5:7):3
  const pitch=(width-.78)/n
  const stair=first?2-f.nx:3
  const roll=rng(f.seed+first)
  const panes=[]
  for(let i=first;i<first+count;i++) {
    const light=windows(roll,roll()<.117)
    const y=ground+rise*i
    for(let j=0;j<n;j++) {
      const x=pitch*(j-(n-1)/2)
      if(f.nx&&j===stair) {
        flight(side,x,pitch-.288,y,i)
        continue
      }
      const w=pitch-.576
      if(i===14&&first&&f.nz===1&&j===1) {
        door(b,x,y,1.408,ochre)
        continue
      }
      pane(side,x,y+.75,w,2.971,'steel',n*i+j,light())
      board(b,x,y+.684,y+.765,w+.07,.113,chrome)
      if(roll()<.088)panes.push([x,y+1.91,w*.482,.371+roll()*.26])
    }
    board(b,0,y+rise-.341,y+rise-.277,width,.079,tin)
    if(i%4===1||i===0) {
      const y0=y+.588
      string(b,width,y0,[[-.364,0],[-.345,.158,blueBlack],[-.098,.158,blue],[-.066,.323,iron],[.053,.323,ash],[.097,0,chrome]])
    }
  }
  const low=ground+rise*first,high=low+rise*count
  for(let j=0;j<=n;j++) {
    const x=pitch*(j-n/2)
    const stairBay=f.nx&&(j===stair||j===stair+1)
    const edge=j===0||j===n
    if(stairBay) {
      pier(b,x,low,high,.43,.412,red)
      board(b,x,low+.06,high-.12,.223,.437,ochre)
      for(let i=0;i<count;i++)board(b,x,low+i*rise,low+i*rise+.221,.436,.456,iron)
    } else if(edge) {
      pier(b,x,low,high,.521,.298,blue)
      board(b,x,low,high,.213,.316,patina)
    } else {
      pier(b,x,low,high,.203,.186,blue)
      board(b,x,low,high,.072,.202,patina)
    }
  }
  detail(g=>{
    for(const p of panes)hopper(g,...p)
    for(let i=0;i<count;i++) {
      const y=low+i*rise
      board(g,0,y+.531,y+.606,width-.497,.05,blueBlack)
      board(g,0,y+rise-.09,y+rise-.035,width-.443,.11,chrome)
    }
  })
}

function roofLights(s,w,d,cz) {
  const {b}=s
  const roll=rng(s.r.seed+759)
  const color=[0x41596e,0x4a5a71,0x455e78,0x40717a,0x625777,0x987369,0xdf9965,0xffce88]
  const half=w/2-.553
  const span=(d-1.318)/3
  const ridge=64.86
  const shades=[0x44677a,0x4a7382,0x506b7b,0x3e6371]
  for(let j=0;j<3;j++) {
    const rear=cz-d/2+.659+span*j
    const end=rear+span
    const toe=rear+.228,mid=rear+1.096
    // North lights rise sharply. The shallow backs are painted in strips
    // of soldered zinc, with standing seams over each timber truss.
    b.box(0,roof+.438,(rear+end)/2,half*2,.899,span,blue)
    b.box(0,roof+.936,(rear+end)/2,half*2+.101,.129,span,iron)
    solid(s,0,(rear+end)/2,half*2,span,roof,roof+1)
    const y=roof+.993
    const size=half*.4
    for(let i=0;i<5;i++) {
      const a=(i-2.5)*size,c=a+size
      const lit=j===0&&i>2||j===2&&i===2
      const pt=(x,t,offset=0)=>[x,y+t*(ridge-y),toe+t*(mid-toe)-offset]
      for(let k=0;k<3;k++) {
        const u=k/3,v=u+1/3
        const index=lit?5+Math.floor(roll()*3):Math.floor(roll()*5)
        const glass={kind:'glass',color:color[index],glow:lit?.891:.397}
        b.quad(pt(c,u),pt(a,u),pt(a,v),pt(c,v),glass)
        b.quad(pt(c,u,.022),pt(a,u,.022),pt(a,u+.029,.022),pt(c,u+.029,.022),blueBlack)
      }
      for(const offset of [-.32,.32]) {
        const u=a+size*.5+offset
        b.quad(pt(u+.024,0,.035),pt(u-.024,0,.035),pt(u-.024,1,.035),pt(u+.024,1,.035),patina)
      }
      b.quad([a,y,end],[c,y,end],[c,ridge,mid],[a,ridge,mid],{kind:'zinc',color:shades[(i+j)%4]})
    }
    for(let i=0;i<=5;i++) {
      const a=-half+i*size
      b.beam([a,y,toe],[a,ridge,mid],.134,.173,patina)
      b.beam([a,ridge,mid],[a,y,end],.131,.142,tin)
    }
    b.box(0,ridge+.049,mid,w-.718,.182,.303,patina)
    b.box(0,ridge+.133,mid,w-.606,.018,.32,chrome)
    for(const k of pair) {
      const x=k*half
      const a=[x,y,toe],c=[x,y,end],p=[x,ridge,mid]
      if(k>0)b.tri(c,a,p,blue)
      else b.tri(a,c,p,blue)
      b.beam([x,y,mid],[x,ridge,mid],.086,.108,iron)
      b.beam([x,y,mid+1.741],[x,ridge-.887,mid+1.741],.083,.095,iron)
    }
    // Both pitches meet at the ridge. Sink the lower face into the
    // building so each gable is closed all the way to its sill.
    for(const edge of [toe,end]) {
      const rise=ridge-y
      solid(s,0,(edge+mid)/2,half*2,Math.abs(mid-edge),y-rise/2,y+rise/2,
        {slope:rise/(mid-edge)})
    }
  }
}

export function machine(s) {
  const w=s.r.w,d=s.r.d,pitch=(d-.78)/7
  section(s,{w,d},pavement,terrace,tile,side=>{
    shopFloors(side,0,14)
    if(side.f.nz>0)coping(side,terrace,copingProfile)
    else if(side.f.nx) {
      const x=side.f.nx*(pitch-d/2)
      side.b.push(x,0,0)
      string(side.b,pitch*2,terrace,copingProfile)
      side.b.pop()
      side.stop(x,-.127,pitch*2,.254,terrace,terrace+.428,{grip:false,tag:'parapet'})
    }
  })
  section(s,{w,d:d-pitch*2,z:-pitch},terrace,roof,tile,side=>{
    shopFloors(side,14,4)
    coping(side,roof,copingProfile)
  })
  roofLights(s,w,d-pitch*2,-pitch)
  allotment(s)
}
