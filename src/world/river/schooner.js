import { Vector4 } from 'three'
import { aerial } from '../../render/aerial.js'
import { Batch, rng } from '../batch.js'

// Wren, a three-masted topsail schooner at her mooring. The origin is the
// foot of the mainmast, +X is forward, +Z is starboard. Water is four below.
const X = -14, Y = -18.2, Z = -505
const sides = [-1, 1]
const {sin, cos, PI, hypot, max, min, abs} = Math
const mix = (a,b,u) => a + (b-a)*u
const between = (a,b,u) => [mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)]
const paint = color => ({kind:'paint',color})
const wood = color => ({kind:'wood',color})
const light = (color,glow) => ({kind:'light',color,glow})
const cloth = (color,glow=.11) => ({kind:'cloth',color,glow})
const tar = {kind:'tar',color:0x322a42}
const hemp = wood(0xc19265), spar = wood(0xb96839), oak = wood(0x7b4232)
const bronze = {kind:'iron',color:0x967055}, brass = {kind:'zinc',color:0xeab361}
const navy = paint(0x233447), pine = paint(0x275357), green = paint(0x458b83)
const bone = paint(0xf6dfba), cream = paint(0xe7c79a), cinnabar = paint(0xc84024)

// Stations denote the half breadth at deck and the sheer line at the rail.
// The two raised decks share their frames with the lower run of planking.
const stations = [
  [-42,2.72,2.38],[-40,4.25,2.28],[-37,5.43,2.16],[-32,6.38,2.05],
  [-27,6.99,1.96],[-23,7.33,1.44],[-16,7.58,1.04],[-9,7.7,.91],
  [-2,7.7,.89],[4,7.7,.92],[7,7.69,.95],[13,7.59,1.04],
  [19,7.26,1.18],[24,6.57,1.5],[28,5.69,2.13],[32,4.39,2.33],
  [36,2.91,2.51],[39,1.59,2.75],[42,.16,3.18]
]
const level = x => x < -27 ? 1.08 : x > 28 ? 1.26 : 0

function breadth(x) {
  for(let i=1;i<stations.length;i++){
    const [a,l]=stations[i-1], [b,r]=stations[i]
    if(x<=b)return mix(l,r,(x-a)/(b-a))
  }
  return .16
}

// A fine line in the engraving. The crossed pair gives fine cordage a
// silhouette even when seen from a yardarm at a very oblique angle.
function thread(b,a,c,r,tint=tar,cross=true,uv) {
  const dx=c[0]-a[0], dy=c[1]-a[1], dz=c[2]-a[2]
  if(abs(dx)+abs(dy)+abs(dz)<.0001)return
  const m=r/hypot(dx,dy,dz)
  function strip(u,v,w){
    b.quad([a[0]-u,a[1]-v,a[2]-w],[c[0]-u,c[1]-v,c[2]-w],
           [c[0]+u,c[1]+v,c[2]+w],[a[0]+u,a[1]+v,a[2]+w],tint,uv)
  }
  if(abs(dy)>max(abs(dx),abs(dz))){
    strip(r,0,0)
    if(cross)strip(0,0,r)
  }else{
    strip(-Math.sign(dx)*dy*m,abs(dx*m)+abs(dz*m),0)
    if(cross)strip(-dz*m,0,dx*m)
  }
}

function line(b,a,c,sag,r,tint=tar,n=5,cross=true){
  let p=a
  for(let i=1;i<=n;i++){
    const u=i/n, q=between(a,c,u)
    q[1]-=4*sag*u*(1-u)
    thread(b,p,q,r,tint,cross)
    p=q
  }
}

function planks({detail,random}) {
  const colors=[0xc58756,0xc48a5f,0xba7b56,0xd29968,0xaf7953,0xc38f65].map(wood)
  // Terminate each row exactly at the inside of the covering boards.
  function end(z,s){
    const start=s>0 ? 8 : 7
    for(let i=start;stations[i+s];i+=s){
      const [x,w]=stations[i], [x1,w1]=stations[i+s]
      if(w1<z)return mix(x,x1,(z-w)/(w1-w))
    }
    return 42*s
  }
  for(let j=-30;j<30;j++){
    const z=j*.25, edge=abs(z+.125)+.22
    const stern=end(edge,-1), bow=end(edge,1)
    for(const [l,r,h] of [[stern,-27,1.08],[max(stern,-27),min(bow,28),0],[28,bow,1.26]]){
      let x=l
      while(x<r-.015){
        const a=x, c=min(r,x+((x===l ? .4 : 4)+random()*6))
        const color=colors[Math.floor(random()*colors.length)]
        detail.quad([a,h,z],[c-.013,h,z],[c-.013,h,z+.238],[a,h,z+.238],color)
        if(c-a>1.2 && random()<.25){
          const y=h+.007
          detail.tri([a+.08,y,z+.026],[mix(a,c,.81),y,z+.03],[a+.23,y,z+.058],0xe4af76)
        }
        x=c
      }
    }
  }
}

function rake(x,y){
  const stern=max(0,(-x-32)/10), bow=max(0,(x-32)/10)
  return x+(4.6*stern-2.7*bow)*min(1.04,max(0,(-y-1)/3.5))
}

// The stem and counter recede by several metres at swimming height. Follow
// the rake in short vertical courses there. A tangent strip on each side
// of the central slab keeps the hull smooth as its breadth changes.
function hullContact(hit,a,b,w,v,deck){
  // At a sharp taper a long strip can cross the centreline and stick
  // out through the other side. Split the run until its inner edge
  // fits within twice the narrower half breadth.
  if(abs(w-v)>max(.045,2*min(w,v))){
    const x=(a+b)*.5, breadth=(w+v)*.5
    hullContact(hit,a,x,w,breadth,deck)
    hullContact(hit,x,b,breadth,v,deck)
    return
  }
  function course(bottom,top,factor){
    const y=(bottom+top)/2, h=top-bottom
    const p=rake(a,y), q=rake(b,y), l=w*factor, r=v*factor
    const args={tag:'ship',grip:top===deck}
    hit((p+q)*.5,y,0,q-p,h,2*min(l,r),args)
    if(abs(l-r)<.045)return
    const angle=-Math.atan2(r-l,q-p)
    const length=hypot(r-l,q-p), depth=abs(r-l)*cos(angle)+.025
    for(const s of sides){
      hit((p+q-depth*sin(angle))*.5,y,s*(r+l-depth*cos(angle))*.5,
        length,h,depth,{...args,yaw:angle*s})
    }
  }
  course(-6,-4.29,.919)
  if(b<=-32 || a>=32){
    course(-4.29,-3.75,.951)
    course(-3.75,-3.2,.965)
    // Keep the shoulder flush with the midship band. A step between
    // stations can catch a swimmer on an otherwise continuous side.
    course(-3.2,-2.64,.966)
    course(-2.64,-2.08,.991)
    course(-2.08,-1.52,.998)
    course(-1.52,-.97,1)
    course(-.97,deck,1)
  }else{
    course(-4.29,-2.66,.966)
    course(-2.66,deck,1)
  }
}

function shell({ship,detail,hit,random}) {
  const bands=[
    [-6,0,.86,0,paint(0x502738)],[-4.3,0,.937,0,paint(0xaa392b)],
    [-3.43,0,.963,0,paint(0x7d2c2d)],[-3.22,0,.972,0,paint(0x213444)],
    [-2.55,.07,.99,0,paint(0x21414b)],[-1.44,.31,1,0,pine],
    [-1.13,.38,1,.055,navy],[-.91,.41,1,.102,paint(0xc78143)],
    [-.82,.41,1,.102,navy],[-.64,.41,1,.055,paint(0x173443)],
    [-.58,1,1,0,bone],[-.14,1,1,0,oak],[0,1,1,.065,brass]
  ]
  // Counter stern and clipper stem draw in towards the waterline.
  function section([x,w,h],index,s,gap){
    const [y,f,k,d]=bands[index]
    const sheer=h
    const top=gap && index>9 ? [-.16,-.09,0][index-10] : y+f*sheer
    return [rake(x,top),top,s*(w*k+d)]
  }
  function rail(p,q,r,t,s,y){
    const dx=q-p, dz=s*(t-r), length=hypot(dx,dz)
    hit((p+q)/2,y/2,(t+r)*.5*s,length,y,.17,{yaw:-Math.atan2(dz,dx),grip:false,tag:'rail'})
  }
  for(let i=1;i<stations.length;i++){
    const l=stations[i-1], r=stations[i], [a,w,A]=l, [b,v,B]=r
    const deck=level((a+b)*.5), base=deck-.044
    ship.quad([a,base,-w],[b,base,-v],[b,base,v],[a,base,w],wood(0x865638))
    hullContact(hit,a,b,w,v,deck)
    for(const s of sides){
      const gap=a===4 && s===1
      const angle=-Math.atan2(s*(v-w),b-a)
      const length=hypot(v-w,b-a)
      for(let j=1;j<bands.length;j++){
        ship.quad(section(l,j-1,s,gap),section(r,j-1,s,gap),section(r,j,s,gap),
          section(l,j,s,gap),bands[j-1][4])
      }
      const cover=(x,h,width)=>[x,h,s*(width-.225)]
      if(!gap){
        const top=cover(a,A,w), end=cover(b,B,v)
        ship.quad(section(l,12,s,false),section(r,12,s,false),end,top,spar)
        ship.quad(cover(a,base,w),cover(b,base,v),end,top,paint(0xcaa77f))
        rail(a,b,w-.07,v-.07,s,(A+B)*.5)
        detail.beam([a,A+.018,s*w],[b,B+.018,s*v],.315,.118,oak)
        detail.beam([a,A+.084,s*w],[b,B+.084,s*v],.21,.023,spar)
        const posts=Math.ceil(length/1.85)
        for(let j=0;j<posts;j++){
          const u=j/posts, x=mix(a,b,u), z=s*(mix(w,v,u)-.23), h=mix(A,B,u)
          detail.box(x,(h+base)*.5,z,.137,h-base,.16,bone,angle)
        }
        detail.beam(cover(a,deck+.048,w),cover(b,deck+.048,v),.27,.116,pine)
      }
      // Water-stained copper, scraped rubbing strakes and patches of primer.
      for(let j=0;j<10;j++){
        const course=1+Math.floor(random()*8)
        const t=random()*.82
        const point=(u,h)=>{
          const p=between(section(l,course,s,gap),section(r,course,s,gap),u)
          const q=between(section(l,course+1,s,gap),section(r,course+1,s,gap),u)
          const dot=between(p,q,h)
          dot[2]+=s*.024
          return dot
        }
        const start=random()*.6
        detail.tri(point(t,start),point(min(.98,t+.035+random()*.39),start+.02),
          point(t+random()*.05,start+.12+random()*.27),course===1 ? 0xca5732 :
            course>5 ? 0x8c503d : j%2 ? 0x377275 : 0x142e42)
      }
    }
  }
  for(const [index,tint] of [[0,pine],[stations.length-1,navy]]){
    const st=stations[index], [x,w,h]=st
    for(let i=1;i<bands.length;i++){
      const face=i>9?tint:bands[i-1][4]
      ship.quad(section(st,i-1,-1),section(st,i-1,1),section(st,i,1),section(st,i,-1),face)
    }
    ship.box(x,h,0,.29,.13,2*w+.25,spar)
    hit(x,(level(x)+h)*.5,0,.21,h-level(x),2*w,{tag:'rail',grip:false})
  }
  // Bulkheads between the weather deck, the quarterdeck and forecastle.
  for(const [x,y] of [[-27,1.08],[28,1.26]]){
    const w=breadth(x)
    ship.box(x,-.04+y/2,0,.13,y,2*w-.36,pine)
    detail.box(x,y-.054,0,.17,.124,2*w-.23,spar)
    for(let j=1-w;j<w-.4;j+=.62)detail.box(x,y*.43,j,.19,y*.93,.056,green)
  }
}

function lettering(b,o,text,height,u,v,ink){
  // Small brushed transom lettering and the stamp on the ship's bell.
  const alphabet={
    W:['0019355970'],R:['09005071735505','3579'],E:['70000979','0464'],
    N:['09007970'],Y:['003570','3539'],O:['205071785929080120'],
    K:['0009','7005','2479'],1:['113039','1959'],9:['7455250301205072775919'],
    0:['205071785929080120'],8:['250301205071735525','2506082959787655'],
    ' ':[], '·':['3435']
  }
  const point=(x,y,shift)=>o.map((k,i)=>k+height*0.1*(u[i]*(x+shift)-v[i]*y))
  for(let j=0;j<text.length;j++){
    const shift=(j-(text.length-1)*.5)*10-3.5
    for(const stroke of alphabet[text[j]]){
      for(let i=0;i<stroke.length-2;i+=2){
        const x=+stroke[i], y=+stroke[i+1], a=+stroke[i+2], c=+stroke[i+3]
        const t=.69/hypot(a-x,c-y), dx=(a-x)*t, dy=(c-y)*t
        b.quad(point(x-dx-dy,y-dy+dx,shift),point(a+dx-dy,c+dy+dx,shift),
          point(a+dx+dy,c+dy-dx,shift),point(x-dx+dy,y-dy-dx,shift),ink)
      }
    }
  }
}

function ports({ship,detail,random}){
  for(const s of sides){
    for(let i=0;i<26;i++){
      const x=-35+i*2.72
      if((x>3 && s===1 && x<19) || i===5 || i===15)continue
      const j=stations.findIndex(st=>st[0]>=x)
      const [a,l,h]=stations[j-1], [b,r,k]=stations[j]
      const sheer=mix(h,k,(x-a)/(b-a)), w=breadth(x)
      const z=(w*.996+.052)*s, y=-2.015+.19*sheer
      const bright=random()>.53, glass=bright ? light(i%2 ? 0xffb566 : 0xfea949,-1.28) : 0x17263a
      detail.push(x,y,z,-Math.atan2((r-l)*s,b-a))
      const p=(n,m,d)=>[cos(n*PI/5)*m,sin(n*PI/5)*m,s*d]
      for(let n=0;n<10;n++){
        detail.quad(p(n,.356,-.015),p(n+1,.356,-.015),p(n+1,.244,.063),p(n,.244,.063),
          n===2 || n===3 ? brass : bronze)
        detail.tri(p(n,.245,.062),p(n+1,.245,.062),[0,0,0],glass)
      }
      detail.quad([-.19,.15,.068*s],[.176,.15,.068*s],[.134,.084,.068*s],
        [-.137,.039,.068*s],bright ? 0xffe39e : 0x6b8197)
      detail.pop()
      if(i%4===1){
        const u0=breadth(x-.19), u1=breadth(x+.23)
        detail.tri([x-.19,y-.29,u0*s],[x+.23,y-.28,u1*s],
          [x+.09,y-1.36,w*.982*s],0x723f38)
      }
    }
  }
  // Fenders are hauled high while the launch is away. Short lengths of
  // dark cord fall over the rubbing strake and hold the cork clear of it.
  for(const [x,s,y] of [[-28,1,2],[-13.7,1,1.01],[-12.42,1,.99],[21.5,1,1.34],
    [-27,-1,1.96],[-14.91,-1,1.027],[5.1,-1,.92],[19.862,-1,1.212]]){
    const z=s*(breadth(x)+.262)
    thread(detail,[x,y,s*(breadth(x)-.108)],[x,-.91,z],.042,hemp)
    detail.rod([x,-.862,z],[x,-1.093,z],.068,navy,6,.192,false)
    detail.rod([x,-1.093,z],[x,-2.092,z],.192,bone,6,.198,false)
    detail.rod([x,-2.092,z],[x,-2.264,z],.198,navy,6,.081)
    detail.rod([x,-1.253,z],[x,-1.336,z],.206,cinnabar,6,.206,false)
  }
  ship.box(-42.074,1.576,0,.17,1.14,4.36,navy)
  for(const y of [1.045,2.111])detail.box(-42.16,y,0,.087,.067,4.53,brass)
  lettering(detail,[-42.175,1.994,0],'WREN',.615,[0,0,1],[0,1,0],bone)
  lettering(detail,[-42.174,1.337,0],'NEW YORK',.2,[0,0,1],[0,1,0],cream)
  for(const s of sides){
    // Scrollwork terminating in the swept wing of a wren on the stem.
    detail.push(38.84,1.19,s*1.77,.42*s)
    for(let j=0;j<3;j++){
      const y=.17*j
      detail.tri([1.31,-.02,.06*s],[.88,.2+y,.074*s],
        [-.34-j*.74,.06+y*1.1,.075*s],j===1 ? bone : brass)
    }
    detail.tri([1.46,0,.08*s],[1.92,.6,.08*s],[.8,-.081,.078*s],brass)
    detail.tri([1.5,.45,.08*s],[2.38,.57,.074*s],[1.87,.7,.082*s],bone)
    detail.pop()
    // Draft marks, punched into the primer on the straight run.
    for(let j=0;j<10;j++){
      const z=s*(7.303+j*.034)
      detail.quad([-10,-3.85+.154*j,z],[-10+(j%5===0?.47:.227),-3.85+.154*j,z],
        [-10+(j%5===0?.47:.227),-3.8+.154*j,z],[-10,-3.8+.154*j,z],cream)
    }
  }
}

function stairs({detail,hit},a,x0,z,w,count,h,span,y0=0,handrails=0) {
  const stride=span/count, rise=h/count
  const start=x0-a*span
  for(let i=1;i<=count;i++){
    const x=start+a*(i-.5)*stride, y=y0+i*rise
    detail.box(x,y-.104,z,stride,.208,w,oak)
    detail.box(x,y-.028,z,stride+.026,.056,w+.044,wood(i%3?0xc98a51:0xb77241))
    hit(x,y-.105,z,stride,.21,w,{grip:false,tag:'tread'})
    if(i===1 || i===count)detail.box(x-a*stride*.42,y+.008,z,.052,.012,w,cream)
  }
  for(const side of sides){
    const edge=z+side*w*.5
    detail.beam([start,y0-.043,edge],[x0,h+y0-.043,edge],.125,.255,pine)
    if(handrails && (handrails===2 || handrails===side)){
      const l=[start,y0+1.02,edge], r=[x0,h+y0+1.02,edge]
      detail.beam(l,r,.086,.085,spar)
      for(let i=0;i<=4;i++){
        const [x,y]=between(l,r,i*.25)
        detail.box(x,y-.551,edge,.065,1.09,.065,cream)
      }
      hit((start+x0)/2,y0+.5*h+.51,edge,.08,1.02,span,
        {grip:false,tag:'rail',yaw:PI/2,slope:a*h/span})
    }
  }
}

function landing(vessel){
  const {detail,ship,hit,lamp}=vessel
  for(const s of sides){
    stairs(vessel,-1,-27,3.62*s,2.79,6,1.08,2.24,0,-s)
    stairs(vessel,1,28,3.62*s,2.77,7,1.26,2.6,0,-s)
  }
  // Recess in the starboard rail, then a broad accommodation stair to the
  // floating stage. The river side of the stage stays clear for swimmers.
  ship.box(5.5,-.127,8.65,3.02,.25,2.28,oak)
  hit(5.5,-.125,8.65,3,.25,2.28,{tag:'ship'})
  stairs(vessel,-1,7,8.84,1.88,19,3.55,7.48,-3.55,2)
  ship.beam([7,.022,8.84],[14.48,-3.528,8.84],1.83,.19,pine)
  ship.box(17.24,-3.91,9.06,5.52,.65,3.43,pine)
  hit(17.24,-3.892,9.06,5.52,.686,3.43,{tag:'pier'})
  for(let i=0;i<23;i++){
    const x=14.6+.24*i
    detail.box(x,-3.597,9.06,.221,.095,3.46,i%3?spar:wood(0xad7453))
  }
  for(const x of [14.75,19.72]){
    detail.rod([x,-4.2,10.5],[x,-3.33,10.5],.12,navy)
    detail.box(x,-3.34,10.5,.436,.12,.18,bronze)
  }
  for(const z of [7.7,9.76]){
    for(const x of [4,7])detail.box(x,.494,z,.136,1.06,.154,pine)
  }
  for(const [x,z,w,d] of [[5.5,9.76,3,.09],[4,8.73,.09,2.1]]){
    detail.box(x,1,z,w,.094,d,oak)
    hit(x,.519,z,w,1.038,d,{tag:'rail',grip:false})
  }
  for(const x of [4.1,6.9])detail.beam([x,-2.3,7.5],[x,-.18,9.65],.15,.19,navy)
  for(const x of [4.38,5.12,5.82,6.57])detail.box(x,.007,7.72,.58,.013,.13,brass)
  for(const [x,y] of [[4,1.41],[14.48,-2.167]]){
    const z=9.76
    lantern(ship,x,y,z,1.283)
    lamp(x,y,z-.315,5.95,0xffa056,1.683)
    for(const s of sides)detail.box(x+s*.146,y,z+.095,.023,.42,.026,bronze)
  }
  for(let i=0;i<5;i++){
    const x=7.23+i*1.483, y=-.07-i*.702
    detail.box(x,y,9.679,.143,.062,.061,light(0xffbf75,-1.453))
  }
}

// Mark loose canvas and its hems in the unused second row of the UVs.
// The folded sails, spars and pennants keep their ordinary silhouettes.
const sailUV=[[0,2],[1,2],[1,3],[0,3]]
const passage=`
  if(vCard.y>1.5 && sailSight.w>0. && dist<13.){
    // A tapered opening between the lens and the torso. Stop at the
    // body, rolling the edge over the shoulders as a sail passes through.
    vec3 q=p-cameraPosition;
    q.y*=.64;
    float u=clamp(dot(q,sailSight.xyz)*sailSight.w,0.,1.);
    float gap=length(q-u*sailSight.xyz)-mix(.27,.74,u);
    float brush=clamp(.32*wash+.07*chisel,-.04,.04);
    float cover=smoothstep(.02,.19,min(dist-.4,gap)+brush);
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
    if(cover<=grain)discard;
  }
`

export function schooner(ctx){
  const ship=new Batch().push(X,Y,Z), detail=new Batch().push(X,Y,Z)
  const hems=new Batch().push(X,Y,Z)
  const vessel={
    ship,detail,hems,random:rng(1908),
    hit:(x,y,z,w,h,d,opt)=>ctx.solid(X+x,Y+y,Z+z,w,h,d,opt),
    shade:(x,y,z,w,d,strength)=>ctx.contact(X+x,Y+y,Z+z,w,d,strength),
    lamp:(x,y,z,r,color,i)=>ctx.light(X+x,Y+y,Z+z,r,color,i)
  }
  shell(vessel)
  planks(vessel)
  ports(vessel)
  landing(vessel)
  standingRig(vessel)
  spars(vessel)
  canvas(vessel)
  deckhouse(vessel)
  helm(vessel)
  fittings(vessel)
  tender(vessel)
  forecastle(vessel)
  hatch(vessel)
  placard(vessel)
  const sight=new Vector4(0,0,0,0)
  const hull=ship.pop().build(ctx,{
    name:'Wren • Clipper bow and canvas',
    uniforms:{sailSight:{value:sight}},
    aerial:'uniform vec4 sailSight;\n'+aerial,finish:passage,
    // Only the pennants have negative UVs. The ties stay pinned at each
    // hoist and ripple out along the +X, +Z harbour breeze.
    bend:`
      if(vUv.x<0.){
        float gust=.33+.67*wind;
        float a=wp.x*2.3+wp.y*.48-time*(4.2+wind*2.6);
        float wave=sin(a)+.3*cos(a*1.8+wp.y);
        float freeEdge=-vUv.x*gust;
        wp.z+=wave*freeEdge;
        wp.y+=freeEdge*(.47*cos(a*.8)+.18*sin(a*2.1));
        norm.x+=freeEdge*(cos(a)-.54*sin(a*1.8+wp.y));
      }`
  })
  const close=detail.pop().build(ctx,{name:'Wren • Joinery and running rigging'})
  const seams=hems.pop().build(ctx,{name:'Wren • Hems and reef points',material:hull.material,parent:close})
  close.userData.noReflect=seams.userData.noReflect=true
  ctx.tick((t,dt,camera)=>{
    const {x,y,z}=camera.position
    close.visible=(x-X)**2+(y-2)**2+(z-Z)**2<268*268
    sight.w=0
    const root=ctx.actor?.root
    if(!close.visible || !root?.visible || root.position.distanceToSquared(camera.position)>13*13)return
    const p=root.position
    sight.set(p.x-x,.64*(p.y+.92-y),p.z-z,0)
    sight.w=1/max(.001,sight.lengthSq())
  })
}

// The collision frame follows +Z along each spar. Footfalls, palms and the
// end of a swinging line all sample the same slope as the timber.
function timber({ship,detail,hit},a,b,r,tint,end=r){
  const dx=b[0]-a[0], dy=b[1]-a[1], dz=b[2]-a[2]
  const span=hypot(dx,dz), thickness=(r+end)*hypot(span,dy)/span
  ship.rod(a,b,r,tint,8,end)
  hit(...between(a,b,.5),r+end,thickness,span,
    {yaw:Math.atan2(dx,dz),slope:dy/span,tag:'spar'})
  for(const u of [.03,.13,.68,.95]){
    const radius=mix(r,end,u)+.039
    detail.rod(between(a,b,u),between(a,b,u+.012),radius,u===.95 ? brass : navy,7,radius,false)
  }
}

function pennant(b,x,y,z,length,height,color,cut){
  const edge=(u,s)=>[x+length*u,y-.68*height*u+.5*s*height*(1-u*.67),z+u*length*.36]
  const uv=(u,v)=>[-min(1,length*.19)*u*.62,v]
  for(let i=0;i<12;i++){
    const u=i/12,v=u+1/12
    b.quad(edge(u,-1),edge(v,-1),edge(v,1),edge(u,1),
      cloth(i<2?cut:i===3?0xffd177:color,.32),[uv(u,0),uv(v,0),uv(v,1),uv(u,1)])
  }
  for(const s of sides)b.tri(edge(1,s),edge(1.31,s*2.4),edge(1,0),cloth(color,.32),
    [uv(1,0),uv(1.31,0),uv(1,1)])
}

function top({ship,detail,hit},x,y,depth,w){
  // The mast pierces the lower top. Shrouds rise outside the ends of
  // the crosstrees, leaving a generous walkable lip on both sides.
  ship.box(x,y-.17,0,w,.34,depth,navy)
  ship.box(x,y-.036,0,w+.044,.086,depth+.04,oak)
  hit(x,y-.17,0,w,.34,depth,{tag:'spar'})
  for(const s of sides){
    const z=s*depth*.5
    detail.beam([x,y-2.54,0],[x,y-.29,z*.9],.174,.18,oak)
    detail.box(x,y-.22,z,w+.08,.21,.08,cream)
    if(w>1.6){
      for(const q of sides)detail.box(x+q*(w*.5-.09),y+.37,z,.08,.76,.08,brass)
      detail.box(x,y+.76,z,w,.063,.07,pine)
      hit(x,y+.38,z,w,.76,.067,{tag:'rail',grip:false})
    }
  }
}

function shrouds({ship,detail},x,cross,head,s){
  const z1=x<0?6.77:x>0?6.22:7.42
  // Looped deadeyes on the rail. Several strands fall together at each
  // trestle, then open out at the chains to carry taut horizontal ratlines.
  const l=[x-3.84,x<0 ? 2 : 1.07,s*z1]
  const r=[x+.41,x>0 ? 1.62 : x<0 ? 1.6 : 1.03,s*z1]
  const u=[x-.77,cross-.15,s*2.47], v=[x+.56,cross-.15,s*2.47]
  for(let n=0;n<5;n++){
    const lower=between(l,r,n/4), upper=between(u,v,n/4)
    lower[2]=(breadth(lower[0])-.33)*s
    const foot=[lower[0],lower[1]-.49,lower[2]]
    const first=between(lower,upper,.016)
    ship.rod(foot,upper,.059,tar,3,.046,false)
    detail.beam([foot[0],level(foot[0]),foot[2]+s*.082],foot,.155,.164,navy)
    detail.rod(foot,first,.105,hemp,5,.135,false)
    detail.rod(first,between(lower,upper,.027),.175,oak,6,.145)
    if(n===0)l[2]=lower[2]
    if(n===4)r[2]=lower[2]
  }
  const steps=Math.floor((cross-l[1])/.49)
  for(let j=2;j<steps;j++){
    const t=j/steps
    thread(detail,between(l,u,t),between(r,v,t),.034,j%5===0 ? hemp : tar,false)
  }
  thread(ship,[x,cross,2.47*s],[x,head-1.5,0],.075)
  thread(ship,[x-1,cross,2.37*s],[x,head-8,.18*s],.042)
  line(ship,[x,head-5,.2*s],[x-9,x<0?2:1,s*(breadth(x-9)-.045)],.45,.075,tar,4)
  line(detail,[x+.12,head-3,s*.2],[x+1.28,.051,s*1.02],.54,.035,hemp,5)
}

function mast(vessel,x,head,cross){
  const {ship,detail,hit,shade}=vessel
  const main=x===0, fore=x>0
  const radius=main?.535:.46
  const upper=main?.298:.27
  const tip=head-.58
  const sections=[
    [0,cross+1.45,radius,.365,spar],
    [cross+1.45,head-8,.355,upper,wood(0xd49856)],
    [head-8,tip,upper,.145,bone]
  ]
  for(const [a,b,r,q,tint] of sections){
    ship.rod([x,a,0],[x,b,0],r,tint,10,q,false)
    const rad=(r+q)*.5
    hit(x,(a+b)*.5,0,rad*2,b-a,rad*2,{r:rad,tag:'spar'})
  }
  for(const [y,r,h,tint] of [
    [0,radius+.23,.29,navy],[.29,radius+.12,.79,pine],[1.08,radius+.126,.09,brass],
    [2.8,radius+.05,.23,navy],[cross-2,.415,.27,brass],[cross+.18,.434,1.44,navy],
    [head-8.81,upper+.101,.93,navy],[tip-.29,.226,.38,navy]
  ])ship.rod([x,y,0],[x,y+h,0],r,tint,8,r,y<1.2)
  shade(x,0,0,1.76,1.75,.73)
  ship.rod([x,tip+.09,0],[x,head,0],.195,light(main?0xff543c:0xffbc68,-2.35),7,.13)
  hit(x,tip+.28,0,.39,.6,.39,{r:.195,tag:'spar'})
  top(vessel,x,cross,5.54,2.2)
  top(vessel,x,head-8.5,4.04,1.36)
  for(const s of sides)shrouds(vessel,x,cross,head,s)
  if(!fore)pennant(ship,x+.125,head-1.44,0,main?8.42:4.3,main?1.93:1.23,
    main ? 0xea292b : 0x41b7ae,main ? 0xffe1a2 : 0xf88e39)
  // Tapered hoops shadow the lighter pine at irregular intervals.
  for(let i=1;i<9;i++){
    const y=2+i*(cross-4)/9, r=mix(radius,.365,y/(cross+1.45))+.036
    detail.rod([x,y,0],[x,y+.136,0],r,i===3?brass:oak,7,r,false)
  }
}

function standingRig(vessel){
  const {ship,detail}=vessel
  mast(vessel,-24,44.2,25.4)
  mast(vessel,0,54.2,31)
  mast(vessel,24,48.2,27.7)
  for(const [a,b,c,d] of [
    [[-24,43.2,0],[0,32.21,0],.75,tar],[[-24,39.2,0],[0,15,.35],.4,tar],
    [[0,53,0],[24,29.18,0],.43,tar],[[0,48,0],[24,12.5,.3],.76,hemp],
    [[24,46.6,0],[61.76,6.35,0],.53,tar],[[24,38.17,0],[54,5.26,0],.42,tar],
    [[24,29.12,.17],[48.2,4.4,0],.32,hemp]
  ])line(ship,a,b,c,.073,d,5)
  line(ship,[24,47.8,0],[0,46,0],.91,.047,tar,5)
  for(const s of sides){
    line(ship,[-24,42.14,0],[-38,2.21,s*5],.38,.083,tar,5)
    line(detail,[-24,25.42,s*2.08],[-41,2.24,s*3.42],.25,.05,hemp,4)
  }
  // Signal halyard. Heavy blue, saffron and red pennants descend between
  // the pins, with room for their free corners to flick in the breeze.
  const a=[-.06,37.4,.25], b=[24,27.73,2.29]
  const edge=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)-10*t*(1-t),mix(a[2],b[2],t)]
  const colors=[0xd94224,0xffcd54,0xf3dfbc,0x2d959d,0xc63626,0xedd7ac,0x244267]
  const n=16
  for(let i=0;i<n;i++){
    const p=edge(i/n), q=edge((i+.6)/n), m=between(p,q,.55)
    thread(ship,p,edge((i+1)/n),.031,hemp)
    if(i===0 || i===n-1 || i===4)continue
    ship.tri(p,q,[m[0]+.82,m[1]-1.16,m[2]+.49],cloth(colors[i%colors.length],.27),
      [[0,0],[0,0],[-.22,0]])
  }
}

const booms=[
  [[-24.24,4.62,0],[-48.64,5.41,0],[-24.32,15.94,0],[-41.52,24.3,0]],
  [[-.28,5.62,0],[-21.47,6.4,0],[-.28,25.61,0],[-17.47,37.3,0]],
  [[23.74,4.34,0],[3.78,5.23,0],[23.72,8.47,0],[7.78,13.64,0]]
]
const yards=[
  [[19.4,22.6,-11.21],[30.06,22.6,11.21]],
  [[20.63,34.8,-8.72],[28.83,34.8,8.72]]
]

function spars(vessel){
  const {ship,detail}=vessel
  for(const [tack,clew,throat,peak] of booms){
    const x=tack[0]+.28
    const high=x>10?21:x< -10?25:31
    timber(vessel,tack,clew,.298,spar,.22)
    timber(vessel,throat,peak,.248,wood(0x965136),.18)
    line(ship,[x,high,0],peak,.32,.071,tar,4)
    line(ship,[x,high+7,0],between(throat,peak,.63),.26,.051,hemp,4)
    line(ship,[x,high+6,-.32],clew,.18,.047,tar,5)
    line(detail,[x,high+6,.32],clew,.31,.044,hemp,6)
    const stern=[max(-41,clew[0]),clew[0]<-25?1.08:0,-.6]
    line(detail,clew,stern,.36,.053,tar,4)
    line(detail,clew,[stern[0],stern[1],.55],.28,.048,hemp,4)
  }
  for(const ends of yards){
    timber(vessel,...ends,.26,oak,.26)
    for(const [i,at] of ends.entries()){
      const side=i?1:-1
      line(ship,[24,at[1]+9,.43*side],at,.61,.071,tar,4)
      line(ship,at,[9.1,.93,7.52*side],.47,.056,tar,5)
      const foot=[24.71,at[1]-.9,.42*side]
      line(detail,foot,[at[0],at[1]-.58,at[2]],.63,.044,hemp,7)
      for(let j=1;j<4;j++){
        const a=between(at,foot,j*.24)
        thread(detail,[a[0],at[1],a[2]],[a[0],a[1]-1,a[2]],.031)
      }
    }
  }
  const butt=[35.22,2.48,0], tip=[61.86,6.39,0]
  timber(vessel,butt,tip,.48,spar,.235)
  for(const s of sides){
    const wing=[40.2,2.64,3.48*s]
    ship.rod([40.2,2.64,0],wing,.152,navy,6,.105)
    line(ship,[36,2.27,2.7*s],wing,.22,.061)
    line(ship,wing,tip,.44,.071)
    for(let j=0;j<16;j++){
      const u=j/16
      const rim=between(wing,tip,u)
      rim[1]-=1.76*u*(1-u)
      thread(detail,rim,between(butt,tip,.18+u*.82),.034,hemp)
    }
  }
  line(ship,[39.4,-2.92,0],[54,5.26,0],.27,.081,tar,5)
  line(ship,[40.1,-1.24,0],tip,.23,.068,tar,5)
  // Taut mooring pendant disappearing below the surface.
  line(ship,[40.1,.37,1.34],[48.83,-5.1,3.01],.83,.102,navy,6)
}

// Cut sails in strips of canvas. Alternating bolt widths, concave feet,
// overlapping hems and a few mismatched repairs catch the low raking light.
function panel({ship,hems},a,b,c,d,billow,gather,columns,red=0,angle=0){
  const rows=7
  const cream=[0xf4dbaf,0xecc79b,0xedcfa6,0xf0d3a4,0xe6c19c,0xf7dcb6]
  const russet=[0xd36745,0xd65939,0xe57749,0xdb6347,0xc95333,0xe78558]
  const cloths=(red===2?russet:cream).map(c=>cloth(c,red===2?.21:.18))
  const edge=cloth(red===2?0xedb375:0x9a644e,.18)
  const reef=cloth(red===2?0x9a392b:0xcc8956,.2)
  const normal=[sin(angle),0,cos(angle)]
  const vertex=(i,j)=>{
    const u=i/columns, v=j/rows, width=sin(PI*u)
    const p=between(between(a,b,u),between(c,d,u),v)
    const bow=width*(.21+.79*sin(PI*v))*billow
    const crease=.31*sin(11*u+v*3.22)+.14*sin(i*1.73+v*3.1)
    const offset=bow+crease*width*(1.2-v*.86)
    p[0]+=normal[0]*offset
    p[2]+=normal[2]*offset
    p[1]+=gather*width*(1-v)**2*(1+.21*sin(u*19))-.12*width*v
    p[0]-=sin(PI*v)*.32*(1-u*2)
    return p
  }
  const grid=Array.from({length:columns+1},(_,i)=>
    Array.from({length:rows+1},(_,j)=>vertex(i,j)))
  // Loose cloth yields to both the player and the lens. A rigid
  // camera barrier here would retract the boom during a crossing.
  const seam=(from,to,r,tint)=>thread(hems,from,to,r,tint,true,sailUV)
  for(let i=0;i<columns;i++){
    const l=grid[i],r=grid[i+1], shade=cloths[(i*7+columns)%cloths.length]
    for(let j=0;j<rows;j++){
      const bottom=j===0, top=j===rows-1
      const color=bottom && red===1 ? cloth(0xd16840,.25) :
        (i===0 || i===columns-1) && bottom ? reef :
        j===3 && i===columns-3 ? cloth(red===2?0xb84931:0xe0b280,.144) : shade
      ship.quad(l[j],r[j],r[j+1],l[j+1],color,sailUV)
      if(bottom || top){
        seam(l[j+(top?1:0)],r[j+(top?1:0)],.065,edge)
      }
      if(i===0 || i===columns-1){
        const outside=i===0 ? l : r
        seam(outside[j],outside[j+1],.052,edge)
      }
      if(i%3===1 && j===1){
        const tail=between(l[1],l[2],.26)
        seam(tail,[tail[0]+.18,tail[1]-.83,tail[2]+.13],.041,reef)
      }
    }
  }
}

function furled({ship,detail,hit},a,b,n,drop=false){
  const dx=b[0]-a[0], dz=b[2]-a[2], span=hypot(dx,dz)
  const z=dx/span, x=-dz/span, sign=drop?-1:1, ribs=n*3
  const taper=u=>min(1,6*u,6*(1-u))
  const heightAt=u=>.26+.716*taper(u)+.272*min(u,1-u)
  const centre=u=>between(a,b,.04+.91*u)
  if(!drop){
    // Lash the bundle thin at each end. A shallow, walkable crown on the
    // two booms follows the outline of the folded canvas, above the wood.
    const cuts=[0,1/6,.5,5/6,1]
    for(let i=1;i<cuts.length;i++){
      const p=cuts[i-1],q=cuts[i],l=centre(p),r=centre(q)
      const run=(q-p)*span*.91, h=i===1||i===4?.515:.95
      const left=l[1]+heightAt(p),right=r[1]+heightAt(q)
      hit((l[0]+r[0])/2,(left+right-h)/2,(l[2]+r[2])/2,.575,h,run,
        {yaw:Math.atan2(dx,dz),slope:(right-left)/run,tag:'spar',grip:false})
    }
  }
  function pt(i,row){
    const u=i/ribs
    const p=centre(u)
    const fold=sin(PI*(i%3)/3), hem=sin(PI*u)
    const height=drop?.54+.42*fold+.39*hem+.12*sin(i*.73):
      heightAt(u)+(.237*fold-.138+.041*sin(i*.73))*taper(u)
    const girth=.19+.18*fold+.084*hem
    const offset=[-.18,-girth,-girth*.38,girth*.35,girth,.18][row]
    return [p[0]+x*offset,p[1]+sign*([.12,height*.71,height*.985,height,height*.62,.12][row]),p[2]+z*offset]
  }
  const tones=[0x986050,0xe2b794,0xffe1b0,0xf2cf9e,0xc3977d].map(c=>cloth(c,.15))
  for(let i=0;i<ribs;i++){
    for(let j=0;j<5;j++){
      ship.quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),tones[j])
      if(i%3===0)thread(detail,pt(i,j),pt(i,j+1),.072,tar)
    }
  }
}

function canvas(vessel){
  // The mizzen still draws. The mainsail has been brailed up under the
  // gaff, below its triangular topsail. The foresail is already bundled.
  panel(vessel,[-24.65,5.08,0],[-47.81,5.74,0],[-24.61,15.71,0],[-41.48,24.06,0],
    2.48,1.53,15,1)
  panel(vessel,[-.77,13.2,.04],[-18.84,23.48,0],[-.59,25.39,0],[-17.29,37.06,0],
    2.73,4.09,15)
  panel(vessel,[-.4,26.01,0],[-16.82,37.23,0],[-.38,49.77,0],[-.77,49.51,0],
    1.93,0,10,2)
  panel(vessel,[38.11,12.19,.01],[60.74,7.17,.01],[24.59,44.65,0],[25.11,44.46,0],
    2.19,1.76,14)
  panel(vessel,[27.12,7.63,-.18],[46.53,5.12,-.16],[24.54,28.07,-.19],[25.18,27.72,-.19],
    1.28,1.25,12,2)
  panel(vessel,[19.61,23.66,-10.81],[29.72,23.7,10.48],
    [20.85,34.54,-8.39],[28.64,34.54,8.31],2.53,3.29,14,1,2.02)
  furled(vessel,...yards[0],9,true)
  furled(vessel,booms[1][0],booms[1][1],9)
  furled(vessel,booms[2][0],booms[2][1],8)
  const {ship,detail}=vessel
  // The two headsails draw on separate sheets. Tie the gathered canvas to
  // the spars and keep the gaff peak taut against the hanging folds.
  for(const [a,b] of [
    [[38.11,12.19,.01],[27.36,1.969,4.87]],[[27.12,7.63,-.18],[22.17,1.39,-6.17]],
    [[60.74,7.17,.01],[61.6,6.37,0]],[[46.53,5.12,-.16],[47.45,4.26,0]],
    [[-18.84,23.48,0],[-20.78,6.37,0]],[[-18.84,23.48,0],[-17.47,37.3,0]],
    [[-.77,13.2,.04],[-.826,5.926,0]],[[19.61,23.66,-10.81],yards[0][0]],
    [[29.72,23.7,10.48],yards[0][1]],[[-47.81,5.74,0],[-48.64,5.41,0]]
  ]){
    line(ship,a,b,.113,.048,tar,3)
    detail.rod(a,between(a,b,.033),.113,bronze,6,.107,false)
  }
  for(let i=1;i<=6;i++){
    const v=i/7
    const h=mix(5.08,5.74,v)+1.53*sin(v*PI)*(1+.21*sin(19*v))
    thread(detail,[mix(-24.65,-47.81,v),h,.56*sin(v*PI)],
      between(booms[0][0],booms[0][1],v),.043,hemp)
  }
}

function lantern(b,x,y,z,scale=1){
  const pole=(p,q,r,tint,end=r)=>b.rod([x,y+p*scale,z],[x,y+q*scale,z],r*scale,tint,6,end*scale)
  pole(-.264,-.154,.183,navy)
  pole(-.154,.145,.143,light(0xffc15e,-2.23))
  pole(.145,.291,.245,brass,.083)
  pole(.284,.392,.071,navy)
}

function doorway(b,x,s){
  b.push(x,0,0,s*PI*.5)
  b.box(0,1.24,.055,1.58,2.46,.118,navy)
  b.box(0,1.2,.124,1.32,2.31,.067,wood(0x874832))
  for(const q of sides){
    b.box(.68*q,1.23,.158,.069,2.45,.096,wood(0xd88b44))
    b.box(.31*q,.62,.161,.5,.91,.031,wood(0x68372d))
    b.box(.31*q,.62,.183,.421,.819,.025,spar)
  }
  b.box(0,2.427,.162,1.63,.119,.127,brass)
  b.box(0,1.76,.187,1.052,.89,.066,oak)
  b.box(0,1.76,.223,.947,.79,.039,light(0xf29752,-1.47))
  for(const q of sides)b.box(q*.175,1.76,.249,.048,.817,.037,oak)
  b.box(0,1.743,.25,.959,.054,.046,oak)
  b.box(-.47,1.17,.238,.089,.23,.054,brass)
  b.box(-.42,1.198,.29,.229,.045,.063,brass)
  for(const y of [.415,2.148])b.box(.566,y,.225,.334,.069,.028,navy)
  // Steps are shallow enough for a normal walking stride.
  b.box(0,.095,.196,1.72,.19,.4,spar)
  b.pop()
}

function deckhouse({ship,detail,shade,lamp,hit,random}){
  const center=-15.1, width=11.2, depth=5.56, roof=2.94
  ship.box(center,1.36,0,width,2.72,depth,pine)
  ship.box(center,.215,0,width+.14,.43,depth+.14,navy)
  ship.box(center,2.725,0,width+.47,.202,depth+.4,bone)
  ship.box(center,2.869,0,width+.54,.145,depth+.52,spar)
  hit(center,1.352,0,width,2.704,depth,{tag:'ship'})
  hit(center,2.785,0,width+.54,.31,depth+.52,{tag:'ship'})
  shade(center,.002,0,10.6,5.56,.61)
  for(const s of sides){
    const z=2.78*s, end=center+s*width*.5
    doorway(detail,end,s)
    hit(end+s*.158,1.27,0,.317,2.54,1.56,{grip:false,tag:'prop'})
    for(const q of sides){
      detail.box(end,1.541,q*2.661,.209,2.52,.165,cream)
      detail.box(end,2.445,q*1.72,.125,.087,1.53,green)
    }
    detail.box(center,1.009,z,width,.125,.17,oak)
    detail.box(center,.424,z,width,.077,.19,brass)
    detail.box(center,2.546,z,width,.195,.182,cream)
    for(let j=0;j<8;j++){
      const x=center+(j-3.5)*1.352
      const bright=j===1 || j===2 || j===6 || (s===1 && j===7)
      const glass=bright ? light(j===1?0xfead5e:0xffcf85,-1.28) : {kind:'glass',color:0x4e697c}
      detail.push(x,0,z,s<0?PI:0)
      detail.box(0,1.78,.063,1.235,1.28,.148,wood(j%4?0x824631:0x6e3427))
      detail.box(0,1.81,.142,1.047,1.087,.052,navy)
      detail.quad([-.48,1.31,.172],[.48,1.31,.172],[.48,2.31,.172],[-.48,2.31,.172],glass)
      const clothHeight=1.81+random()*.4
      detail.quad([-.48,2.31,.187],[.48,2.31,.187],[.48,clothHeight,.187],[-.48,clothHeight+.08,.187],
        bright?cloth(0xe8b078,.34):0x243945)
      if(j===1 || j===5){
        // The books in the reading room interrupt the gold window glow.
        for(let k=0;k<8;k++){
          const l=-.44+.11*k, top=1.44+random()*.23
          detail.quad([l,1.31,.199],[l+.095,1.31,.199],[l+.073,top,.199],
            [l-.02,top,.199],k%2?0x563638:0x315651)
        }
      }else{
        detail.tri([-.448,clothHeight,.193],[.26,clothHeight,.193],[-.448,1.45,.193],
          bright?light(0xffdc9d,-1.18):0x89a4af)
      }
      detail.box(0,1.777,.202,1.014,.058,.056,oak)
      detail.box(0,1.82,.21,.049,1.03,.051,spar)
      detail.box(0,1.148,.153,1.25,.061,.24,spar)
      detail.box(0,.729,.024,1.19,.425,.092,green)
      detail.box(0,.729,.072,1.05,.307,.026,pine)
      detail.pop()
    }
    for(const [x,k] of [[-16.1,.53],[-17,.71],[-13,.39]]){
      detail.tri([x,.572,z+.097*s],[x+k,.582,z+.097*s],[x+k,.606,z+.097*s],0xa57143)
    }
    const signpost=end+s*.095
    detail.box(signpost,1.739,1.773,.124,.975,1.55,oak)
    detail.box(end+s*.17,1.739,1.773,.044,.849,1.414,navy)
    lettering(detail,[end+s*.209,2.023,1.773],'WREN',.311,[0,0,-s],[0,1,0],cream)
    lettering(detail,[end+s*.21,1.605,1.773],'1908',.195,[0,0,-s],[0,1,0],brass)
    detail.box(end+s*.216,2.295,-1.679,.496,.061,.069,navy)
    lantern(detail,end+s*.415,1.994,-1.679,.83)
    lamp(end+s*.616,1.804,-1.679,4.9,0xff9752,1.57)
  }
  // Two broad bronze skylights on the cabin top leave room under the boom.
  for(const s of sides){
    const x=center+2.77*s, z=s*1.518
    ship.box(x,3.104,z,3.3,.327,1.51,oak)
    hit(x,3.115,z,3.3,.349,1.51,{grip:false,tag:'skylight'})
    detail.box(x,3.251,z,3.18,.057,1.33,{kind:'glass',color:0x628989})
    for(let i=-4;i<=4;i++)detail.box(x+i*.365,3.282,z,.05,.065,1.46,brass)
    detail.box(x,3.3,z,3.21,.084,.073,bronze)
    detail.box(x,2.958,-z,4,.05,.071,oak)
  }
  for(let j=-8;j<=8;j++)detail.box(center+j*.631,2.952,0,.023,.03,5.92,oak)
}

// Rim cross-section shared by the carved oak wheel and striped cork buoys.
// The visible faces on these are bands of flat colour, like an inked edge.
function rim(b,x,y,z,r,t,segments,paintForSide){
  const point=(i,a,w)=>[x+w,y+sin(i*2*PI/segments)*a,z+cos(i*2*PI/segments)*a]
  const section=[[r-t,0],[r,-t],[r+t,0],[r,t],[r-t,0]]
  for(let i=0;i<segments;i++){
    const tint=paintForSide(i)
    for(let j=0;j<4;j++){
      const a=section[j], c=section[j+1]
      b.quad(point(i,...a),point(i+1,...a),point(i+1,...c),point(i,...c),tint)
    }
  }
}

function chart(b,x,z,y){
  b.push(x,y,z,.08)
  b.box(0,0,0,.795,.028,1.13,cream)
  // A worn chart, interpolated soundings and the brass legs of a divider.
  b.quad([-.348,.016,-.48],[.343,.016,-.48],[.343,.016,.475],[-.348,.016,.475],paint(0x7baeaa))
  for(const s of sides){
    const edge=z=>[s*(.16+.098*sin(z*10+s*.86)+.073*cos(z*4.1)),.019,z]
    for(let i=0;i<10;i++){
      const a=-.47+i*.094, c=a+.094
      b.quad([.343*s,.019,a],edge(a),edge(c),[.343*s,.019,c],bone)
    }
  }
  for(let i=0;i<9;i++)b.box(-.052+.025*i,.023,-.405+i*.092,.015,.005,.049,0xad443a,-.24)
  b.rod([.166,.044,.33],[-.174,.055,.255],.016,brass,4,.004,false)
  b.rod([.166,.044,.33],[-.08,.054,.078],.016,brass,4,.004,false)
  b.rod([.166,.032,.33],[.166,.083,.33],.034,brass,5)
  b.rod([.327,.047,-.43],[.327,.047,.441],.053,bone,7)
  b.pop()
}

function helm({ship,detail,hit,shade,lamp}){
  const x=-35.72, y=2.15
  ship.box(x+.33,1.71,0,.705,1.263,.765,pine)
  hit(x+.11,1.955,0,1.135,1.75,.8,{grip:false,tag:'prop'})
  hit(x-.094,y,0,.166,1.31,1.52,{grip:false,tag:'prop'})
  shade(x,1.081,0,1.6,1.63,.59)
  detail.box(x+.328,1.271,0,.966,.291,.948,navy)
  detail.box(x+.308,2.319,0,.839,.132,.902,spar)
  detail.rod([x-.365,y,0],[x+.762,y,0],.163,brass,10)
  detail.rod([x-.382,y,0],[x-.37,y,0],.125,oak)
  for(let i=0;i<10;i++){
    const a=PI*i*.2+.11
    const at=u=>[x-.115,y+sin(a)*u,cos(a)*u]
    detail.rod(at(.13),at(.774),.042,spar,5,.033,false)
    detail.rod(at(.703),at(.928),.054,i===2?cream:oak,5,.078)
    detail.rod(at(.698),at(.746),.069,brass,5,.068,false)
  }
  rim(detail,x-.115,y,0,.613,.088,20,i=>i%5===1?brass:oak)
  detail.rod([x+.33,2.33,0],[x+.33,2.549,0],.268,bronze,9,.36)
  detail.rod([x+.33,2.558,0],[x+.33,2.598,0],.314,{kind:'glass',color:0x75968e},10)
  for(const q of sides){
    detail.rod([x+.323,2.424,q*.24],[x+.323,2.424,q*.59],.054,brass,6)
    detail.sphere(x+.323,2.466,q*.524,.129,.146,.127,q>0?green:cinnabar,7,4)
  }
  // A shaded navigator's locker far enough forward to see over the wheel.
  ship.box(-31.94,1.55,0,1.31,.944,2.76,green)
  ship.box(-31.94,2.082,0,1.46,.14,2.84,oak)
  hit(-31.94,1.625,0,1.46,1.09,2.84,{tag:'prop',grip:false})
  shade(-31.94,1.08,0,1.72,2.5,.56)
  detail.box(-31.94,2.147,0,1.37,.029,2.744,spar)
  for(const s of sides){
    detail.box(-32.618,1.612,.626*s,.04,.611,1.166,pine)
    detail.box(-32.656,1.632,.198*s,.058,.188,.045,brass)
  }
  chart(detail,-32.09,.214,2.168)
  lantern(detail,-31.75,2.431,-1.072)
  lamp(-31.98,2.625,-1.03,5.4,0xffac61,1.51)
  // Tin mug, a stacked pair of logs, and a pencil laid across the binding.
  detail.box(-32.183,2.191,-.81,.52,.061,.349,navy,-.102)
  detail.box(-32.179,2.236,-.81,.479,.046,.326,bone,-.102)
  detail.box(-32.185,2.268,-.81,.512,.018,.349,green,-.102)
  detail.box(-32.161,2.292,-.881,.342,.023,.031,brass,-.393)
  detail.rod([-32.122,2.16,1.112],[-32.122,2.391,1.112],.096,bone,8,.114)
  detail.rod([-32.122,2.39,1.112],[-32.122,2.402,1.112],.097,oak,8)
  rim(detail,-32.122,2.278,1.239,.057,.015,7,()=>cream)
  for(const s of sides){
    lantern(detail,-40.16,2.622,3.71*s,1.34)
    // Slatted seats at the weather rail.
    const z=s*5.01
    for(let i=0;i<4;i++)detail.box(-34.25,1.592,z+(i-1.5)*.14,4.38,.097,.123,wood(i===2?0xd99052:0xb8704b))
    for(const n of [-1,0,1])detail.box(-34.25+n*1.848,1.319,z,.135,.482,.54,pine)
    hit(-34.25,1.361,z,4.38,.561,.552,{grip:false,tag:'prop'})
    shade(-34.25,1.08,z,3,.9,.56)
  }
}

function cowl({ship,detail,hit,shade},x,y,z,yaw){
  ship.push(x,y,z,yaw)
  detail.push(x,y,z,yaw)
  ship.rod([0,0,0],[0,.71,0],.236,bone,9,.238)
  detail.rod([0,.054,0],[0,.167,0],.289,bronze,9)
  const section=(i,t,r)=>{
    const a=i*PI/5, l=.36-r*sin(a)
    return [cos(a)*r,.68+sin(t)*l,.36-cos(t)*l]
  }
  for(let i=0;i<10;i++){
    let t=0
    for(let j=1;j<=4;j++){
      const f=j*PI/8, r=.238+(j-1)**2*.013
      const prev=.238+max(0,j-2)**2*.013
      ship.quad(section(i,t,prev),section(i+1,t,prev),section(i+1,f,r),section(i,f,r),bone)
      t=f
    }
    const p=section(i,t,.293), q=section(i+1,t,.293)
    detail.quad(section(i,t,.366),section(i+1,t,.366),q,p,brass)
    detail.tri(p,q,[0,.96,.175],paint(i>5?0xd34a26:0x8b2726))
  }
  hit(x,y+.675,z,.69,1.35,.69,{r:.34,grip:false,tag:'prop'})
  shade(x,y,z,.762,.763,.65)
  ship.pop()
  detail.pop()
}

function bell({detail,shade,hit}){
  const x=1.67, z=-1.88
  for(const side of sides){
    const edge=z+side*.573
    detail.box(x,1.032,edge,.195,2.07,.194,pine)
    detail.box(x,.116,edge,.281,.246,.272,navy)
    detail.box(x,1.87,edge,.212,.063,.236,brass)
    detail.beam([x,.652,edge],[x+.45,0,edge],.125,.142,oak)
    shade(x,0,edge,.68,.44,.59)
  }
  detail.box(x,2.05,z,.254,.153,1.55,spar)
  detail.box(x,2.12,z,.29,.049,1.638,brass)
  const outline=[[2,.07],[1.84,.063],[1.76,.22],[1.55,.254],[1.384,.331],[1.332,.419],[1.301,.401]]
  for(let i=1;i<outline.length;i++){
    const [a,r]=outline[i-1], [b,r2]=outline[i]
    detail.rod([x,a,z],[x,b,z],r,i===4?bronze:brass,11,r2,i===6)
  }
  detail.rod([x,1.304,z],[x,1.241,z],.067,bronze,6)
  detail.rod([x,1.242,z],[x-.092,.794,z],.03,hemp,5,.048)
  detail.sphere(x-.099,.76,z,.067,.08,.065,hemp,6,3)
  hit(x,1.071,z,.28,2.142,1.381,{grip:false,tag:'prop'})
}

// A broad ribbon folds round the top and bottom of each turn. The grain
// alternates light and dark along its edges to keep the rope legible.
function coil(b,x,y,z,size,tint,vertical=false){
  function p(t,u,v){
    const a=PI*2*t, r=size*(.5+.157*t+u)
    const l=x+cos(a)*r, k=sin(a)*r
    return vertical?[l,y+k*1.44,z+v*size]:[l,y+v*size,z+k]
  }
  for(let i=0;i<36;i++){
    const a=i/12, c=(i+1)/12
    b.quad(p(a,.072,0),p(c,.072,0),p(c,0,.142),p(a,0,.142),tint)
    b.quad(p(a,-.083,0),p(c,-.083,0),p(c,0,.142),p(a,0,.142),i%3===1 ? hemp : oak)
  }
}

function fittings(vessel){
  const {detail,hit,shade}=vessel
  bell(vessel)
  cowl(vessel,-19.84,2.94,1.81,-1.23)
  cowl(vessel,-10.43,2.94,-1.82,1.93)
  // Cork rings are lashed to the inside of the side rails. A spare hangs
  // next to the aft door where the school parties board for the day.
  for(const [x,y,z,yaw] of [[-9.062,1.141,-1.778,0],[-20.99,1.217,-1.766,0],
    [1.69,.702,7.18,PI*.5],[15.382,.81,6.941,PI*.5],[-14,.849,-7.038,PI*.5]]){
    detail.push(x,y,z,yaw)
    rim(detail,0,0,0,.418,.123,20,i=>i%5<2?bone:paint(0xef4829))
    for(const s of sides){
      detail.box(-.023,-.121,s*.245,.127,.781,.084,oak)
      detail.box(0,-.29,s*.245,.48,.075,.096,bronze)
      line(detail,[.085,.16,.38*s],[.094,-.358,.308*s],.139,.022,hemp,4)
    }
    detail.pop()
  }
  for(const [x,z] of [[-4.47,6.58],[-22.17,-6.31],[19.07,6.09],[2.45,-6.58]]){
    const s=Math.sign(z)
    for(const k of sides){
      detail.box(x+k*.47,.53,z,.188,1.06,.21,pine)
      detail.box(x+k*.47,1.065,z,.199,.076,.242,brass)
    }
    detail.box(x,.928,z,1.76,.136,.199,spar)
    for(let i=-1;i<=1;i++){
      detail.rod([x+.32*i,.85,z],[x+.32*i,1.213,z],.037,bronze,5,.061,false)
    }
    coil(detail,x,.619,z-.148*s,.294,hemp,true)
    thread(detail,[x,.919,z-.201*s],[x,1.163,z],.051,hemp)
    thread(detail,[x,1.163,z],[x,.962,z+.119*s],.051,hemp)
    line(detail,[x,.543,z-.148*s],[x+.12,.058,z-.58*s],.239,.039,hemp,5)
    hit(x,.545,z,1.46,1.09,.258,{grip:false,tag:'prop'})
    shade(x,0,z,.987,.6,.55)
  }
}

function tender({ship,detail,hit,shade}){
  // Lapstrake tender in its two chocks. Raised side planks contain three
  // seats, the oars have been slipped under a pair of red lashings.
  const x=12.33, z=-5.55
  const frames=[[-3.34,.547,1.225],[-2.74,.851,1.142],[-1.42,1.03,1.136],
    [.33,1.067,1.159],[1.62,.915,1.247],[2.65,.564,1.411],[3.48,.048,1.658]]
  ship.push(x,0,z)
  detail.push(x,0,z)
  for(let i=1;i<frames.length;i++){
    const [a,w,h]=frames[i-1], [b,r,k]=frames[i]
    ship.quad([a,.268,-w*.47],[a,.268,w*.47],[b,.268,r*.47],[b,.268,-r*.47],oak)
    for(const s of sides){
      const skin=(q,d,y,t)=>[q,.26+(y-.26)*t,s*d*(.47+.53*Math.sqrt(t))]
      for(let j=0;j<4;j++){
        const u=j/4,v=u+.25
        ship.quad(skin(a,w,h,u),skin(b,r,k,u),skin(b,r,k,v),skin(a,w,h,v),
          [pine,green,bone,cinnabar][j])
      }
      const l=skin(a,w,h,1), u=skin(b,r,k,1)
      detail.beam(l,u,.095,.079,spar)
      detail.beam([a,.27,s*w*.43],l,.066,.069,oak)
    }
  }
  for(const [q,w,y] of [frames[0],frames.at(-1)]){
    ship.quad([q,.26,-w*.47],[q,.26,w*.47],[q,y,w],[q,y,-w],cinnabar)
  }
  for(const u of [-1.716,.015,1.652])detail.box(u,.782,0,.366,.081,abs(u)<1?1.91:1.69,spar)
  for(const s of sides){
    const q=s*1.886
    detail.box(q,.144,0,.21,.288,2.33,navy)
    for(const side of sides)detail.beam([q,.144,side*1.05],[q,.576,.779*side],.171,.188,pine)
    detail.rod([-2.52,.888,.102+s*.111],[2.18,.87,s*.111-.28],.044,hemp,7)
    detail.box(1.94,.861,s*.111-.28,.956,.072,.19,bone,.084)
    detail.box(2.14,.902,s*.111-.28,.123,.018,.191,cinnabar,.084)
    detail.beam([q,.27,-1.16],[q,1.27,-.991],.076,.055,cinnabar)
    detail.beam([q,1.27,-.991],[q,1.27,1.018],.076,.055,cinnabar)
    detail.beam([q,.27,1.16],[q,1.27,1.018],.076,.055,cinnabar)
  }
  for(const q of [-1.6,1.6]){
    const base=[q,0,-1.334], hook=[q,3.618,-.77]
    ship.rod(base,[q,3.16,-1.334],.102,cream,7)
    ship.rod([q,3.134,-1.334],hook,.102,cream,6)
    ship.rod(hook,[q,3.638,.166],.102,cream,6)
    detail.rod([q,3.61,.131],[q,3.373,.131],.128,oak,6)
    for(const s of sides)thread(detail,[q,3.401,.131],[q,1.176,s*.917],.035)
    hit(x+q,1.598,z-1.334,.204,3.196,.204,{r:.102,grip:false,tag:'prop'})
  }
  hit(x-.182,.712,z,5.861,1.08,1.95,{grip:false,tag:'prop'})
  hit(x+2.94,.848,z,.895,1.262,.773,{grip:false,tag:'prop'})
  shade(x,0,z,5.53,1.88,.78)
  ship.pop()
  detail.pop()
}

function forecastle({ship,detail,hit,shade,lamp}){
  // The windlass works in two halves around the foot of the bowsprit.
  const x=34.31, y=2.049
  ship.box(x,1.374,0,1.683,.23,4.241,navy)
  ship.rod([x,y,-2],[x,y,2],.194,bronze,9)
  shade(x,1.26,0,1.81,3.34,.77)
  hit(x,1.898,0,1.51,1.276,4.181,{grip:false,tag:'prop'})
  for(const s of sides){
    detail.box(x,1.802,s*.443,.81,.83,.19,pine)
    detail.box(x,1.808,s*1.56,.91,.866,.198,pine)
    detail.rod([x,y,.464*s],[x,y,1.41*s],.366,green,12)
    for(const z of [.566,1.414,1.712,2.062]){
      const rad=z>1.6?.334:.514
      detail.rod([x,y,(z-.05)*s],[x,y,(z+.06)*s],rad,navy,11)
    }
    detail.rod([x,y,s*1.758],[x,y,2.04*s],.243,brass,8)
    for(let j=0;j<6;j++){
      const z=s*(.695+j*.116)
      detail.rod([x,y,z-.047],[x,y,z+.047],.386+j*.009,hemp,11,.412+j*.004,false)
    }
    const hawse=[38.22,1.468,1.227*s]
    ship.rod([34.58,2.398,1.23*s],hawse,.079,hemp,5)
    detail.rod([38.22,1.26,1.227*s],hawse,.264,bronze,8)
    detail.rod([x+.12,1.897,1.571*s],[x+.756,2.758,1.571*s],.048,navy,6)
    detail.rod([x+.755,2.757,1.571*s],[x+.755,2.757,1.825*s],.066,spar,6)
    detail.rod([36.12,1.26,s*.58],[36.12,3.31,s*.58],.145,oak,6)
    detail.rod([36.12,3.31,s*.58],[36.12,3.385,s*.58],.196,brass,6)
    hit(36.12,2.27,s*.58,.29,2.021,.29,{r:.145,tag:'prop',grip:false})
    for(let j=0;j<3;j++){
      const q=36.18+j*.164
      detail.rod([q,1.913,s*.447],[q,3.161,s*.447],.075,hemp,5)
      detail.rod([q,3.161,s*.447],[q,3.161,0],.077,hemp,5)
    }
    const z=4.101*s
    ship.box(31.64,2.389,z,.455,.831,.467,navy)
    ship.box(31.64,2.62,z,.277,.376,.517,light(s>0?0x28cba9:0xff4426,-2.178))
    ship.box(31.64,2.867,z,.482,.131,.556,brass)
    detail.box(31.64,1.873,z,.19,1.19,.155,pine)
    hit(31.64,2.11,z,.388,1.7,.453,{tag:'prop',grip:false})
  }
  detail.box(36.12,3.212,0,.281,.155,1.39,oak)
  detail.rod([30.62,1.265,0],[30.62,1.556,0],.66,navy,12,.568)
  detail.rod([30.62,1.543,0],[30.62,2.138,0],.457,pine,11,.342)
  detail.rod([30.62,2.097,0],[30.62,2.246,0],.565,spar,12)
  detail.rod([30.62,2.245,0],[30.62,2.318,0],.41,brass,12)
  for(let i=0;i<8;i++){
    const a=i*.25*PI
    detail.box(30.62+.47*cos(a),1.798,.47*sin(a),.16,.633,.123,green,-a)
    detail.box(30.62+.57*cos(a),2.147,.57*sin(a),.061,.087,.116,navy,-a)
  }
  shade(30.62,1.26,0,1.36,1.19,.676)
  hit(30.62,1.79,0,1.23,1.06,1.23,{r:.615,grip:false,tag:'prop'})
  coil(detail,32.39,1.274,1.45,.69,hemp)
  line(detail,[32.99,1.32,1.528],[34.025,1.552,1.23],.116,.059,hemp)
  lamp(31.73,2.49,-3.712,3.716,0xff7853,.95)
}

function hatch({ship,detail,hit,shade}){
  const x=12.542
  ship.box(x,.323,0,8.575,.647,4.256,pine)
  ship.box(x,.708,0,8.734,.134,4.403,spar)
  hit(x,.391,0,8.73,.782,4.394,{tag:'ship',grip:false})
  shade(x,0,0,6.748,3.633,.68)
  detail.box(x,.779,0,8.422,.035,4.101,navy)
  for(let j=0;j<3;j++){
    const k=x+(j-1)*2.768
    detail.box(k,.811,0,2.684,.053,3.955,{kind:'glass',color:0x588588})
    for(let n=0;n<7;n++)detail.box(k-1.147+n*.381,.855,0,.077,.081,4.102,oak)
    for(let n=-1;n<=1;n++)detail.box(k,.886,n*1.046,2.738,.058,.065,bronze)
    detail.tri([k-.652,.842,1.945],[k+.65,.842,1.945],[k+.63,.842,-1.93],paint(0x80a6a4))
  }
  for(const s of sides){
    const z=2.156*s
    for(let i=0;i<7;i++){
      const q=x+i*1.252-3.756
      detail.box(q,.401,z,.159,.531,.068,green)
      detail.box(q,.64,z,.198,.15,.103,brass)
      detail.rod([q,.527,z],[q,.527,z+.055*s],.054,bronze,6)
    }
  }
  // A canvas-covered tool box and spare sailcloth laid out for mending.
  const box=19.57
  ship.box(box,.434,0,2.67,.866,2.721,oak)
  ship.box(box,.907,0,2.791,.113,2.82,green)
  hit(box,.482,0,2.775,.964,2.822,{tag:'prop',grip:false})
  shade(box,0,0,2.42,2.32,.627)
  for(const s of sides){
    const q=box+1.011*s
    detail.box(q,.532,0,.11,.937,2.85,navy)
    for(let j=0;j<4;j++)detail.box(box, .159+j*.157,1.376*s,2.653,.023,.065,spar)
  }
  detail.rod([box-.933,1.088,-.619],[box+.836,1.122,-.941],.173,cloth(0xdec392),8)
  detail.rod([box-.826,1.124,-.29],[box+.967,1.11,-.622],.181,cloth(0xf2dbb2),8)
  for(const s of sides)detail.box(box+.463*s,1.265,-.658,.067,.072,.711,oak,.18)
  coil(detail,box-.287,.979,.596,.571,hemp)
  hit(box,1.108,-.623,1.824,.283,.648,{tag:'prop',grip:false})
}

// Cutaway enamel plate just inside the boarding gate. The diagram is built
// from the same profile as the ship, reduced to three colours and leaf gold.
function placard({detail,hit,shade}){
  const x=8.674, z=6.11
  detail.push(x,0,z,-PI/2)
  for(const s of sides){
    detail.box(.603*s,.722,0,.092,1.426,.083,pine)
    detail.box(.603*s,.056,0,.213,.101,.344,navy)
  }
  detail.box(0,1.147,0,1.679,.951,.116,oak)
  detail.box(0,1.147,.067,1.612,.882,.038,brass)
  detail.box(0,1.147,.093,1.579,.845,.022,navy)
  lettering(detail,[-.45,1.487,.114],'WREN',.137,[1,0,0],[0,1,0],bone)
  lettering(detail,[.461,1.477,.114],'1908',.106,[1,0,0],[0,1,0],brass)
  const p=(a,b)=>[a*.012-.107,.928+b*.00786,.11]
  const sail=(a,b,c,tint)=>detail.tri(p(...a),p(...b),p(...c),tint)
  for(let j=1;j<stations.length;j++){
    const [a,,h]=stations[j-1], [b,,k]=stations[j]
    detail.quad(p(a,h),p(b,k),p(rake(b,-4),-5),p(rake(a,-4),-5),cinnabar)
  }
  for(const [u,y] of [[-24,44],[0,54],[24,48]]){
    const c=p(u,y*.919)
    detail.box(c[0],.92+y*.00356,.119,.013,y*.00774,.009,brass)
  }
  sail([-24,6],[-24,31],[-46,6],cream)
  sail([-1,6],[-1,44],[-21,6],bone)
  sail([22,7],[22,36],[4,7],cream)
  sail([27,9],[27,43],[58,6],bone)
  detail.box(-.013,.859,.115,1.313,.015,.011,green)
  for(let j=0;j<3;j++){
    const q=-.68+j*.461
    detail.box(q+.156,.806,.115,.311,.011,.012,cream)
    detail.box(q+.096,.776,.115,.194,.011,.012,green)
  }
  detail.pop()
  hit(x,.812,z,.14,1.624,1.683,{grip:false,tag:'prop'})
  shade(x,0,z,.491,1.287,.515)
}
