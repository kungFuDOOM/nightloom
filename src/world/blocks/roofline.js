const beacon={kind:'light',color:0xff5341,glow:1.87}
const honey={kind:'glass',color:0xffb572,glow:-1.22}
const bronze={kind:'iron',color:0xb9744b}
const green={kind:'iron',color:0x476d6d}
const blue={kind:'iron',color:0x393747}
const grey={kind:'stone',color:0x97777a}

function repairs(q,seed) {
  const {b,w,d,p}=q
  const cap={kind:'tar',color:0x564653}
  // A chased drain running beside the coping carries the rainwater round
  // the corner into the scupper. Set the service hatch off the walking line.
  const wide=w>10.6 && d>8.5
  const side=seed%2===0?1:-1
  const x=side*(w*.5-.85),z=-(d*.5-.923)
  for(const k of [-1,1]) {
    b.box(k*(w*.5-.131),.05,0,.219,.115,d-.462,p.shade)
    b.box(0,.05,k*(d*.5-.133),w-.05,.114,.228,p.shade)
    b.box(k*(w*.5-.414),.008,0,.18,.016,d-.45,cap)
    b.box(0,.008,k*(d*.5-.416),w-.336,.016,.18,cap)
  }
  if(!wide)return
  b.box(x,.053,z,1.42,.089,1.61,cap)
  b.box(x,.122,z,1.19,.117,1.414,grey)
  b.box(x,.183,z,1.047,.074,1.279,blue)
  for(let j=0;j<6;j++) {
    b.box(x,.233,z-.509+j*.199,.973,.032,.058,grey)
  }
  const end=p.cap==='machine'?.172:.312
  if(p.cap!=='loft' && p.cap!=='monitor') {
    const a=-side*(w*.5-1.151), l=d*end
    b.box(a,.081,l,1.071,.16,1.18,cap)
    b.rod([a,.083,l],[a,.512,l],.322,blue,8)
    b.rod([a,.461,l],[a,.65,l],.463,p.glaze,8,.151)
    b.rod([a,.354,l],[a,.423,l],.347,grey,8)
    q.solid(a,.325,l,.714,.65,.714,{tag:'prop',r:.357,grip:false})
    b.box(a,.077,(l+z)*.5,.127,.153,l-z,grey)
    for(let i=1;i<6;i++)b.box(a,.114,z+(l-z)*i/6,.293,.138,.18,p.shade)
  }
}

function house(q,x,z,w,d,h) {
  const {b,p,body}=q
  body(x,h/2,z,w,h,d,p.mass)
  b.push(x,0,z)
  b.box(0,h-.259,0,w+.18,.264,d+.18,p.shade)
  b.box(0,h-.126,0,w+.38,.157,d+.38,p.coping)
  b.box(0,h-.034,0,w+.445,.063,d+.446,p.glaze)
  // Reflective glass on the stair door and a pair of high service vents.
  b.box(.16,.977,d/2+.047,1.14,2.173,.17,p.shade)
  b.box(.16,1.377,d/2+.14,.71,.639,.022,honey)
  b.box(.582,.935,d/2+.139,.193,.048,.09,p.coping)
  b.box(.15,2.167,d/2+.337,1.477,.111,.805,p.glaze)
  b.box(.15,2.037,d/2+.147,.543,.117,.103,honey)
  b.box(.09,.014,d/2+.511,1.421,.028,.993,blue)
  for(const k of [-1,1]) b.box(k*.476+.09,.031,d/2+.54,.041,.008,.699,p.glaze)
  if(w>4.8) {
    const u=-.5*w+.53
    b.box(u,1.144,d/2+.099,.083,2.28,.133,blue)
    b.box(u,1.317,d/2+.23,.516,.718,.245,grey)
    b.box(u,1.317,d/2+.367,.448,.651,.03,green)
    b.box(u,1.406,d/2+.392,.27,.135,.022,p.coping)
    b.box(u,.548,d/2+.116,.22,.097,.228,grey)
  }
  for(let i=0;i<2;i++) {
    const dir=i?-1:1
    b.push(dir*w/2,0,0,dir*Math.PI/2)
    b.box(0,h*.684,.052,d*.673,.913,.106,p.shade)
    for(let j=0;j<5;j++) b.box(0,h*.684-.36+j*.18,.158,d*.675,.05,.133,p.coping)
    b.pop()
  }
  b.pop()
}

function pipe(b,x,z,y,h) {
  b.rod([x,y,z],[x,y+h,z],.131,grey,6,.067)
  b.rod([x,y+h-.16,z],[x,y+h+.14,z],.113,beacon,6)
}

function lamp(q) {
  const {p,w,d,b,solid}=q
  const r=Math.min(w,d)*.345
  const peak=p.cap==='spire', n=peak?8:12
  const h=peak?8.3:5.17
  const point=(j,y,s)=>[Math.sin(2*Math.PI*j/n)*s,y,Math.cos(2*Math.PI*j/n)*s]
  const rise=peak?r*1.69:r*.65
  for(let j=0;j<n;j++) {
    b.quad(point(j,0,r),point(j+1,0,r),point(j+1,h,r),point(j,h,r),
      j%3===0?honey:p.mass)
    b.beam(point(j,.15,r),point(j,h,r),.234,.307,p.coping)
    b.quad(point(j,h,r*1.03),point(j+1,h,r*1.03),point(j+1,h+rise,.27),point(j,h+rise,.27),
      j%3?green:p.glaze)
    b.beam(point(j,h,r*1.05),point(j,h+rise,.27),.136,.15,p.glaze)
  }
  for(const t of [.58,h*.537,h-.396,h+.04]) {
    b.rod([0,t-.193,0],[0,t,0],r+.184,t<h?p.shade:p.glaze,n)
  }
  const cap=h+rise
  b.rod([0,cap-.07,0],[0,cap+.19,0],.432,bronze,n,.327)
  pipe(b,0,0,cap+.16,3.06)
  const faceScale=.5+.5*Math.cos(Math.PI/n), cs=r*faceScale
  solid(0,h*.5,0,cs*2,h,cs*2,{r:cs,tag:'tower'})
  // Bound the vertical rise between concentric supports even on the
  // steeper spires. The foot can then follow the taper in either direction.
  const rings=Math.ceil(rise/.207)
  for(let i=0;i<rings;i++) {
    const rr=Math.min(cs,faceScale*(.27+(r*1.03-.27)*(1-(i+.5)/rings)))
    solid(0,h+rise*(i+.5)/rings,0,rr*2,rise/rings,rr*2,{r:rr,tag:'skylight'})
  }
}

function aerial(q) {
  const {b,w,d,p,solid}=q
  const a=w*.487,l=d*.442
  house(q,0,0,a,l,3.1)
  const r=Math.min(a,l)*.39, h=14.34
  const point=(k,j)=>{
    const t=j/5,s=r*(1-.863*t)
    return [s*Math.sin(Math.PI*k/2),3.1+t*h,s*Math.cos(Math.PI*k/2)]
  }
  for(let k=0;k<4;k++) {
    b.beam(point(k,0),point(k,5),.149,.165,k%2?p.mass:bronze)
    for(let j=0;j<5;j++)b.beam(point(k,j),point(k+1,j+1),.082,.094,p.glaze)
  }
  b.rod([0,3.1,0],[0,17.5,0],.215,blue,7,.111)
  solid(0,10.27,0,.31,h,.31,{tag:'mast',grip:false})
  pipe(b,0,0,17.42,4.07)
}

function skylights(q) {
  const {b,w,d,p,solid}=q
  const height=3.291, deep=d*.522
  const after=p.cap==='monitor'
  const span=w*(after?.793:.64), no=after?3:2
  house(q,0,0,span,deep,height)
  const a=span/no
  for(let i=0;i<no;i++) {
    const x=(i-(no-1)*.5)*a
    const pt=(u,y,z)=>[x+u*a,height+y,z*deep]
    const A=pt(-.5,0,.5),B=pt(.5,0,.5),C=pt(.12,1.682,.5)
    const D=pt(-.5,0,-.5),E=pt(.5,0,-.5),F=pt(.12,1.682,-.5)
    b.tri(A,B,C,p.shade)
    b.tri(F,E,D,p.shade)
    b.quad(A,C,F,D,{kind:'glass',color:after?0x70a598:0xc89368,glow:-.81})
    b.quad(B,E,F,C,p.mass)
    b.beam(C,F,.151,.184,p.glaze)
    for(let j=-3;j<=3;j++)b.beam(pt(-.5,.03,j/6),pt(.12,1.72,j/6),.096,.102,p.coping)
    // The ramp's local +Z runs along world X. Each slab is thick enough
    // for its underside to stay entirely inside the enclosed stair house.
    const rise=1.682, yaw=Math.PI/2
    solid(x-.19*a,height,0,deep,rise,.62*a,{tag:'skylight',yaw,slope:rise/(.62*a)})
    solid(x+.31*a,height,0,deep,rise,.38*a,{tag:'skylight',yaw,slope:-rise/(.38*a)})
  }
}

function instrument(q) {
  const {b,w,d,solid}=q
  const r=Math.min(w,d)*.213
  const h=4.126, y=h+r+.175
  house(q,0,0,w*.665,d*.425,h)
  b.rod([0,h,0],[0,y+.66,0],.171,bronze,6)
  b.sphere(0,y,0,r*.33,r*.33,r*.33,honey,12,6)
  solid(0,y,0,r*.64,r*.62,r*.64,{r:r*.32,tag:'prop'})
  solid(0,h+(r+.1)*.5,0,.32,r+.1,.32,{tag:'prop'})
  for(let j=0;j<2;j++) {
    const yaw=j*Math.PI/3
    const pt=k=>[r*Math.sin(k*Math.PI/8)*Math.cos(yaw),y+r*Math.cos(k*Math.PI/8),-r*Math.sin(k*Math.PI/8)*Math.sin(yaw)]
    // Match each chord with a sloping plate. Its local +Z follows the
    // horizontal run, leaving the space above the central globe clear.
    for(let i=0;i<16;i++) {
      const a=pt(i),c=pt(i+1)
      b.beam(a,c,.124,.157,j?green:bronze)
      const run=(c[0]-a[0])*Math.cos(yaw)-(c[2]-a[2])*Math.sin(yaw)
      const slope=(c[1]-a[1])/run
      solid((a[0]+c[0])*.5,(a[1]+c[1])*.5,(a[2]+c[2])*.5,
        .124,.157*Math.hypot(1,slope),Math.abs(run),{tag:'sign',grip:false,yaw:yaw+Math.PI*.5,slope})
    }
  }
}

function vents(q) {
  const {b,p,w,d,body}=q
  const x=q.p.cap==='garden'?w*.221:-w*.169
  const dx=Math.min(w*.529,5.77)
  house(q,x,-d*.192,dx,d*.386,3.145)
  if(p.cap==='garden') {
    // A pergola above the planted roof edge.
    const width=w*.628
    for(const s of [-1,1]) {
      for(const t of [.164,.374]) {
        body(s*width*.5,1.44,t*d,.15,2.88,.15,p.mass,{tag:'pole',grip:false})
      }
      body(0,.379,d*(s*.111+.268),width*.887,.746,.527,p.shade,{tag:'planter'})
      b.box(0,.95,d*(s*.111+.268),width*.856,.496,.53,{kind:'leaf',color:0x68815a})
    }
    for(let j=0;j<10;j++)b.box((j/9-.5)*width,2.911,d*.269,.364,.17,d*.261,j%3?p.coping:green)
    b.box(0,2.78,d*.164,width+.283,.187,.192,p.glaze)
    b.box(0,2.78,d*.374,width+.283,.187,.192,p.glaze)
    q.solid(0,2.872,d*.269,width,.28,d*.25,{tag:'canopy'})
  } else {
    const radius=Math.min(1.29,.164*w)
    for(let i=-1;i<=1;i+=2) {
      const pos=x+i*.231*dx, z=-d*.192
      b.rod([pos,3.145,z],[pos,3.51,z],radius,grey,10)
      b.rod([pos,3.51,z],[pos,3.57,z],radius*.893,blue,10)
      for(let k=0;k<4;k++)b.box(pos,3.606,z,.057,.07,1.705*radius,p.glaze,k*Math.PI*.25)
    }
    body(0,.618,d*.156,w*.58,1.236,.778,grey,{tag:'vent'})
    b.box(0,1.241,d*.156,w*.597,.085,.827,p.shade)
    pipe(b,x,0,3.147,2.538)
  }
}

export function finial(ctx,b,r,kit,p,tier) {
  const {x,z,w,d,high}=tier
  const solid=(u,h,v,a,H,c,options={})=>ctx.solid(r.x+x+u,high+h,r.z+z+v,a,H,c,options)
  const body=(u,h,v,a,H,c,paint,options)=>{
    b.box(u,h,v,a,H,c,paint)
    solid(u,h,v,a,H,c,options)
  }
  b.push(x,high,z)
  const roof={b,p,w,d,solid,body}
  repairs(roof,r.seed)
  if(p.cap==='belfry'||p.cap==='spire')lamp(roof)
  else if(p.cap==='loft'||p.cap==='monitor')skylights(roof)
  else if(p.cap==='aerial')aerial(roof)
  else if(p.cap==='orrery')instrument(roof)
  else vents(roof)
  b.pop()
  kit.cut()
}
