import {turn,choose,post,panel,plinth,lid,pitch,patch,scuff,stripe,ink,steel,iron,zinc,brass,flash,clay} from './metal.js'

const beacon={kind:'glass',color:0xff3f3b,glow:-2.73}

// White or gunmetal air handlers. Make the shrouds visible in the skyline
// and save the fan blades and bent, ink-dark louvre lips for closer passes.
export function plant({sky,mid,near,fine,w,d,u,p,solid}) {
  const h=.92+u()*.83, count=Math.max(1,Math.round(w/d*.86))
  const x=w*.5,z=d*.5,s=w/count,r=Math.min(s*.39,d*.41)
  const m=choose(u,[steel,zinc,p.copper,p.plaster])
  solid(0,0,w,d,h+.14)
  sky(b=>{
    plinth(b,0,0,0,w,.34,d,iron)
    plinth(b,0,.33,0,w,h-.33,d,m,steel,.56)
    for(let i=0;i<count;i++){
      const a=-x+(i+.5)*s
      post(b,a,0,h-.04,h+.12,r,ink,8,r,true)
    }
    for(const a of [0,Math.PI]){
      b.push(0,0,0,a)
      panel(b,0,.48,z+.024,w-.43,(h-.48)*.83,iron,.48)
      b.pop()
    }
  })
  mid(b=>{
    patch(b,w,d)
    for(const a of [0,Math.PI]){
      b.push(0,0,0,a)
      for(let i=0;i<4;i++) panel(b,0,.52+i*(h-.48)*.18,z+.054,w-.53,.062,ink)
      for(let i=1;i<count;i++)panel(b,i*s-x,.41,z+.077,.16,h-.42,m)
      b.pop()
    }
  })
  near(b=>{
    for(let i=0;i<count;i++){
      const a=-x+(i+.5)*s
      post(b,a,0,h+.14,h+.21,r*.23,steel,6,r*.23,true)
      for(let j=0;j<5;j++){
        b.push(a,h+.154,0,turn*j/5)
        b.quad([-.12*r,0,.81*r],[.27*r,0,.72*r],[.13*r,0,.12*r],[.01*r,0,.14*r],steel)
        b.pop()
      }
    }
    for(const a of [-turn*.25,turn*.25]){
      b.push(0,0,0,a)
      panel(b,0,.45,x+.029,d*.79,h-.57,iron)
      panel(b,-.05,.49,x+.049,d*.62,h-.666,m)
      b.pop()
    }
  })
  fine(b=>{
    for(let j=0;j<count;j++){
      const x0=-x+(j+.5)*s
      for(let i=-3;i<=3;i++){
        const a=.235*i*r
        lid(b,x0+a,h+.197,0,.024,Math.sqrt(.77*r*r-a*a)*2,iron)
      }
      stripe(b,x0-s*.36,h-.068,z+.042,s*.44,.037,flash)
      scuff(b,u,x0,.413,z+.022,s-.53,.39,6)
    }
    panel(b,x-.16,.57,z+.083,.095,.25,p.enamel)
    panel(b,x-.16,.736,z+.102,.058,.042,p.lamp)
    for(const s of [-1,1]) {
      b.push(0,0,0,s*turn*.25)
      panel(b,0,.52,x+.061,d*.28,.14,ink)
      for(let i=0;i<3;i++) panel(b,-.053,.532+i*.043,x+.072,d*.13,.019,zinc)
      b.pop()
    }
  })
}

// Elevator overrun. Alternating bands of grille and spandrel panes, with
// twin side chimneys or a champagne-coloured raised mechanical box.
export function lift({sky,mid,near,fine,w,d,u,p,r,solid}) {
  const h=3.25+u()*3.28, x=w*.5,z=d*.5, v=(h-.58)*.73
  const m=choose(u,[p.copper,steel,p.plaster]), strip=u()<.5 ? p.trim:p.lamp
  const modern=r.type==='glass'
  solid(0,0,w,d,h+.13)
  if(modern) solid(w*.08,0,w*.58,d*.56,h+2.42,h+.13)
  else for(const s of [-1,1])solid(s*w*.33,-z*.55,.8,.8,h+1.82,h+.13,.4)
  sky(b=>{
    plinth(b,0,0,0,w,h,d,m,ink,.57)
    b.box(0,h,0,w+.27,.24,d+.27,zinc)
    if(modern){
      pitch(b,w*.08,h+.11,0,w*.58,2.31,d*.56,w*.54,d*.56,p.copper,steel)
    }else{
      for(const s of [-1,1]){
        post(b,s*w*.33,-z*.55,h,h+1.77,.37,steel,8,.39,true)
        post(b,s*w*.33,-z*.55,h+1.54,h+1.82,.43,iron,8,.43,true)
      }
    }
    for(let j=0;j<4;j++){
      const a=j%2 ? d:w, depth=(j%2 ? x:z)
      b.push(0,0,0,j*turn*.25)
      panel(b,0,h-v-.39,depth+.058,a-.77,v,iron,.56)
      panel(b,0,h-.33,depth+.065,a-.33,.128,strip)
      b.pop()
    }
  })
  mid(b=>{
    patch(b,w,d)
    plinth(b,0,0,0,w+.3,.38,d+.3,iron,steel)
    for(let j=0;j<4;j++){
      const a=j%2 ? d:w, depth=j%2 ? x:z
      b.push(0,0,0,j*turn*.25)
      for(let i=0;i<Math.floor(a/1.35);i++){
        const v0=(i+.5)/Math.floor(a/1.35)-.5
        panel(b,v0*(a-.57),h-v-.39,depth+.084,.14,v,steel)
      }
      panel(b,0,h-v-.43,depth+.086,a-.45,.128,zinc)
      b.pop()
    }
    if(modern) b.box(w*.08,h+2.38,0,w*.57,.13,d*.59,p.trim)
  })
  near(b=>{
    for(let j=0;j<4;j++){
      const a=j%2 ? d:w, depth=j%2 ? x:z
      b.push(0,0,0,j*turn*.25)
      for(let i=0;i<v/.25-1;i++){
        panel(b,0,h-.61-i*.25,depth+.071,a-.86,.097,i%5?ink:m)
      }
      for(const s of [-1,1])panel(b,s*(a*.5-.34),.31,depth+.122,.14,h-.31,m,.51)
      b.pop()
    }
    if(modern){
      for(const s of [-1,1]){
        b.push(w*.08,h,0,s<0?0:Math.PI)
        panel(b,0,.51,d*.28+.039,w*.44,1.57,ink)
        for(let i=0;i<4;i++)panel(b,0,.63+.37*i,d*.28+.052,w*.43,.11,steel)
        b.pop()
      }
    }
  })
  fine(b=>{
    for(let j=0;j<4;j++){
      const a=j%2 ? d:w, depth=j%2 ? x:z
      b.push(0,0,0,j*turn*.25)
      stripe(b,-a*.45,h-.012,depth+.151,a*(.3+.57*u()),.045,flash)
      scuff(b,u,0,h-v-.43,depth+.019,a-.33,.45,14)
      b.pop()
    }
    if(!modern)for(const s of [-1,1]) {
      post(b,s*w*.33,-z*.55,h+.13,h+.38,.44,iron,8,.44,true)
      post(b,s*w*.33,-z*.55,h+1.82,h+1.84,.32,ink,8,.32,true)
    }
  })
}

// Three-way lattice radio mast with panel antennas and an obstruction light.
export function mast({sky,mid,near,fine,w,d,u,p,solid}) {
  const a=Math.min(w,d)*.318,h=9.1+u()*9.13, cap=1.62+u()*3
  const point=(i,y)=>[Math.sin(turn*i/3)*(a+(.205-a)*y/h),y,Math.cos(turn*i/3)*(a+(.205-a)*y/h)]
  const m=u()<.5 ? steel : p.copper
  solid(0,0,w*.72,d*.72,.72)
  // Leave open air between the legs. Each sloping post is close to its
  // individual collision shape even where it meets the service deck.
  for(let j=0;j<3;j++)for(let k=0;k<2;k++){
    const [x,,z]=point(j,h*(k+.5)*.25)
    solid(x,z,.218,.218,h*(k+1)*.25,k?h*.25:.72,.109,'prop')
  }
  solid(0,0,a*1.58,a*1.58,h*.5,h*.5-.22,a*.79)
  solid(0,0,.78,.78,h,h*.5,.39)
  solid(0,0,.264,.264,h+cap+.095,h,.132)
  sky(b=>{
    plinth(b,0,0,0,w*.721,.72,d*.72,m,zinc)
    post(b,0,0,h*.5-.22,h*.5,a*.79,iron,8,a*.82,true)
    post(b,0,0,h*.5,h,.215,m,5,.155)
    for(let i=0;i<3;i++){
      b.rod(point(i,.59),point(i,h),.147,m,4,.068,false)
      b.push(0,0,0,i*turn/3)
      b.box(0,h-.91,.48,.39,2.13,.17,zinc)
      b.pop()
    }
    post(b,0,0,h-.42,h+cap,.137,iron,6,.063,true)
    post(b,0,0,h+cap-.21,h+cap+.095,.169,beacon,5,.126,true)
  })
  mid(b=>{
    patch(b,w*.72,d*.72)
    for(let j=0;j<5;j++){
      for(let i=0;i<3;i++){
        b.rod(point(i,2.73+(h-2.94)*j/5),point(i+1,2.73+(h-2.94)*(j+1)/5),.059,iron,3,.048,false)
      }
    }
    for(const y of [h-1.82,h-.15])post(b,0,0,y,y+.122,.49,steel,6,.49,true)
    post(b,0,0,h*.5-.067,h*.5,a*.83,p.trim,8)
  })
  near(b=>{
    for(let i=0;i<3;i++) {
      for(const k of [1,2,3,4]){
        const y=2.73+(h-2.94)*k/5
        b.rod(point(i,y),point(i+1,y),.053,m,3,.053,false)
      }
      b.push(0,0,0,i*turn/3)
      panel(b,0,h-1.78,.591,.193,1.74,steel)
      panel(b,0,h-.2,.613,.21,.073,p.trim)
      b.pop()
    }
    post(b,0,0,h+cap-.41,h+cap-.21,.21,steel,6,.199,true)
  })
  fine(b=>{
    for(let i=0;i<3;i++) {
      b.push(0,0,0,i*turn/3)
      plinth(b,0,.72,a*.95,.41,.23,.41,iron)
      for(let j=0;j<4;j++) {
        const y=2.73+(h-2.94)*j/5
        b.rod(point(1,y),point(0,2.73+(h-2.94)*(j+1)/5),.026,steel,3,.026,false)
      }
      b.pop()
    }
  })
}

export function pots({sky,mid,near,fine,u,w,d,p,solid}) {
  const h=1.23+u()*1.44,n=w>2.3?4:3,k=w/n
  solid(0,0,w,d,h+.483)
  sky(b=>{
    plinth(b,0,0,0,w,h,d,p.brick)
    plinth(b,0,h-.144,0,w+.18,.21,d+.18,iron,steel)
    for(let i=0;i<n;i++) {
      const x=k*(i+.5)-w*.5
      post(b,x,0,h,h+.48,.197,clay,6,.173)
      post(b,x,0,h+.48,h+.48+.023,.174,ink,6,0,false)
    }
  })
  mid(b=>{
    patch(b,w,d)
  })
  near(b=>{plinth(b,0,0,0,w+.18,.24,d+.15,iron)})
  fine(b=>{
    for(const a of [0,Math.PI]){
      b.push(0,0,0,a)
      scuff(b,u,0,h-.138,d*.5+.014,w-.13,h*.61,8)
      stripe(b,-w*.51,h-.034,d*.5+.11,w*.72,.047,zinc)
      b.pop()
    }
  })
}

// Twin low ducts. The folded elbows share vertices on a mitred seam.
export function pipes({sky,mid,near,fine,w,d,u,p,solid}) {
  const r=.169+u()*.102,h=.834-r,x=w*.5
  const m=u()<.4 ? p.copper:steel
  for(const s of [-1,1]){
    const z=s*d*.21
    solid(0,z,w,2*r,h+r)
    sky(b=>{
      const arc=(i,side,j)=>{
        const a=i*turn/6,y=r*Math.cos(a),v=z+r*Math.sin(a)
        return j===0 ? [side*(x-.22+y),0,v] : [side*(x-.22+y),h+y,v]
      }
      for(let i=0;i<6;i++) {
        b.quad(arc(i,-1,0),arc(i+1,-1,0),arc(i+1,-1,1),arc(i,-1,1),m)
        b.quad(arc(i,-1,1),arc(i+1,-1,1),arc(i+1,1,1),arc(i,1,1),m)
        b.quad(arc(i,1,1),arc(i+1,1,1),arc(i+1,1,0),arc(i,1,0),m)
      }
    })
    mid(b=>{
      for(const side of [-1,1]) {
        lid(b,side*(x-.21),.039,z,.78,.78,ink)
        post(b,side*(x-.22),z,0,.19,r+.063,iron,5,r+.05,true)
      }
    })
    near(b=>{
      for(const side of [-1,1]) b.rod([side*x*.44-.06,h,z],[side*x*.44+.06,h,z],r+.036,iron,6,r+.036,false)
    })
    fine(b=>{b.rod([-.1,h,z],[.1,h,z],r+.025,brass,6,r+.025,false)})
  }
}
