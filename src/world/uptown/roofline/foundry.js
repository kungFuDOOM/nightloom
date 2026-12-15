import {turn,choose,ring,post,panel,plinth,lid,scuff,patch,wash,ridge,dusk,iron,zinc,ink,brass,steel,flash} from './metal.js'

// Splayed legs leave a little space to walk under the tank.
export function cistern({sky,mid,near,fine,u,solid,w,d,p,r:lot,contact}) {
  const r=Math.min(w,d)*.382, a=r*.78, foot=r*.98
  const y=3.4+u()*2.3, h=1.88*r+u()*.58, top=y+h
  const e=r+.17, tip=top+r*(.34+u()*.24)
  const m=choose(u,[iron,iron,{kind:'iron',color:0x784b50}])
  const cedar=choose(u,[0x845751,0x8f6b57,0x5e565a,0x66716a,0x996045])
  const tin=choose(u,[p.copper,steel,zinc])
  const n=14
  const leg=foot*.59+a*.41
  for(const x of [-leg,leg]) for(const z of [-leg,leg]) {
    solid(x,z,.294,.294,y-.316,0,.147,'prop')
    contact(x/leg*foot,0,z/leg*foot,.99,.99,.52)
  }
  solid(0,r+.278,.61,.104,top+.5,0,0,'prop')
  solid(0,0,2*r+.35,2*r+.35,y,y-.32)
  solid(0,0,2*r,2*r,top+.09,y,r)
  // Inset the conical lid to allow for the player's leading foot.
  // Even the steepest tank has less than a normal stride between rings.
  const rise=tip-top-.15, steps=Math.ceil(rise/.205)
  for(let j=1;j<=steps;j++){
    const radius=.16+(r-.25)*(1-j/steps)
    solid(0,0,2*radius,2*radius,top+.09+rise*j/steps,top+.09+rise*(j-1)/steps,radius)
  }
  solid(0,0,.34,.34,y,0,.17)
  contact(0,0,0,r*1.61,r*1.61,.23)
  contact(0,0,0,.68,.68,.79)

  sky(b=>{
    b.box(0,y-.155,0,r*2+.32,.31,r*2+.32,m)
    for(let j=0;j<4;j++){
      b.push(0,0,0,j*turn*.25)
      b.rod([-foot,0,foot],[-a,y-.21,a],.165,m,4,.14,false)
      b.pop()
    }
    post(b,0,0,0,y-.3,.142,m)
    for(let i=0;i<n;i++) {
      const l=turn*i/n,t=turn*(i+1)/n
      b.quad(ring(l,y,r),ring(t,y,r),ring(t,top,r),ring(l,top,r),
        {kind:'wood',color:cedar,ao:.81+u()*.24})
      wash(b,.59)
      b.tri(ring(l,top,e),ring(t,top,e),[0,tip,0],{...tin,ao:.86+u()*.16})
      b.tri(ring(t,top,e),ring(l,top,e),[0,top,0],iron)
    }
  })
  mid(b=>{
    for(let i=0;i<4;i++){
      b.push(0,0,0,i*turn*.25)
      for(const s of [-1,1]){
        const h=2.15,at=foot+(a-foot)*h/(y-.21)
        b.rod([s*at,h,at],[-s*a,y-.35,a],.071,m,3,.071,false)
      }
      b.pop()
    }
    for(const k of [.12,.67,.96]) post(b,0,0,y+h*k-.07,y+h*k,r+.034,iron,n)
    if(lot.x===-329.5&&lot.z===-98){
      for(let i=0;i<n;i++){
        const a=i*turn/n,c=(i+1)*turn/n
        const belt=(lo,hi,m)=>b.quad(ring(a,y+h*lo,r+.016),ring(c,y+h*lo,r+.016),
          ring(c,y+h*hi,r+.016),ring(a,y+h*hi,r+.016),m)
        belt(.37,.5,p.copper)
        belt(.518,.548,p.trim)
      }
    }
    post(b,0,0,top-.11,top,e,steel,n)
    post(b,0,0,tip-.08,tip+.18,.22,m,6,.2,true)
  })
  near(b=>{
    for(const x of [-.268,.268]) post(b,x,r+.278,0,top+.5,.05,m,4)
    b.box(0,top+.46,r+.246,.634,.093,.127,m)
    for(const k of [.36,.51,.82]) post(b,0,0,y+h*k-.042,y+h*k,r+.027,m,n)
    for(let j=0;j<4;j++){
      b.push(0,0,0,j*turn*.25)
      plinth(b,-foot,0,foot,.66,.32,.66,steel)
      lid(b,-foot,.032,foot,.99,.99,ink)
      b.pop()
    }
    post(b,0,0,0,.38,.29,steel,6,.29,true)
  })
  fine(b=>{
    for(let k=.32;k<top+.5;k+=.335){
      b.rod([-.268,k,r+.278],[.268,k,r+.278],.033,steel,3,.033,false)
    }
    for(const k of [y-.13,top-.18]){
      for(const x of [-.268,.268]) b.box(x,k,r+.066,.048,.082,.48,m)
    }
    for(const x of [-.268,.268])plinth(b,x,0,r+.278,.237,.055,.239,iron)
    // A little red shutoff wheel below the older tanks.
    if(lot.seed%2===0){
      const paint={kind:'paint',color:0xb83b38}
      const wheel=i=>[.162*Math.sin(turn*i/8),1.08+.162*Math.cos(turn*i/8),.294]
      b.rod([0,1.08,.112],[0,1.08,.328],.062,brass,5,.047,true)
      for(let j=0;j<8;j++){
        b.rod(wheel(j),wheel(j+1),.024,paint,3,.024,false)
        if(j%2===0)b.rod([0,1.08,.294],wheel(j),.017,paint,3,.017,false)
      }
    }
    for(let i=0;i<n;i++) {
      b.push(0,0,0,(i+.5)*turn/n)
      const z=r*Math.cos(Math.PI/n), width=2*r*Math.sin(Math.PI/n)
      for(let j=0;j<2;j++){
        panel(b,width*(j-1)*.29,y,z+.009,.024+u()*.071,h*(.55+.43*u()),
          {kind:'wood',color:cedar,ao:j===0?1.26:.61},.57)
      }
      scuff(b,u,0,top-.15,z+.016,width*.8,h*.34,1)
      if(i%2===0) b.tri([-.053,top+.021,e],[.053,top+.021,e],[0,tip+.028,0],i===2?flash:zinc)
      b.pop()
    }
  })
}

// Old boiler houses have the black flared throat above a buff brick collar.
export function chimney({sky,mid,near,fine,solid,u,w,d,p,r:lot}) {
  const h=8+u()*11, r=Math.min(w,d)*.275, foot=r*1.43, n=10
  const body={kind:'brick',color:choose(u,[0xa35143,0x8a443e,0x91514c])}
  const pale={kind:'brick',color:0xd19266}
  const radius=y=>foot+(r-foot)*((y-1)/(h-1))
  solid(0,0,foot*2,foot*2,1.35)
  solid(0,0,r*2.25,r*2.25,h,1.35,r*1.125)
  sky(b=>{
    plinth(b,0,0,0,foot*2,1.35,foot*2,body,iron)
    post(b,0,0,1.31,h-.61,foot,body,n,r)
    post(b,0,0,h-.68,h,r+.085,iron,n,r+.18,true)
    post(b,0,0,h-1.48,h-.64,r+.084,pale,n)
    post(b,0,0,h,h+.04,r-.06,ink,n,r-.06,true)
  })
  mid(b=>{
    patch(b,foot*2,foot*2)
    if(lot.district==='docks'&&lot.n<=0){
      // Bands of fired cream and green brick laid into the taper.
      const y=.57*h, height=h*.122
      const tile={kind:'ceramic',color:0xd78c55}
      const river=lot.n===-1
      for(let j=0;j<n;j++){
        const a=j*turn/n,c=(j+1)*turn/n
        const pt=(t,v,d=.012)=>ring(t,v,foot+(r-foot)*(v-1.31)/(h-1.92)+d)
        b.quad(pt(a,y),pt(c,y),pt(c,y+height),pt(a,y+height),river?p.copper:tile)
        b.tri(pt(a,y+.02,.022),pt(c,y+.02,.022),ring((a+c)*.5,y+height-.03,
          (foot+(r-foot)*(y+height-1.34)/(h-1.92)+.032)*Math.cos(Math.PI/n)),river?tile:p.copper)
      }
    }
    for(const y of [1.9,h*.47,h*.74,h-1.65]) {
      post(b,0,0,y,y+.16,radius(y)+.045,iron,n)
    }
    for(const x of [-.24,.24]){
      b.rod([x,1.28,foot+.28],[x,h+.41,r+.28],.047,iron,4,.049,false)
    }
  })
  near(b=>{
    for(let i=0;i<n;i++){
      const a=turn*i/n,c=turn*(i+1)/n
      b.quad(ring(a,h,r+.184),ring(c,h,r+.184),ring(c,h+.06,r-.04),ring(a,h+.06,r-.04),steel)
      const y=h-1.49-u()**2*3
      b.tri(ring(a,h-1.43,r+.081),ring(a,y,radius(y)+.025),ring(c,h-1.43,r+.081),
        {kind:'brick',color:0x663741})
    }
    plinth(b,0,1.03,0,foot*2+.22,.26,foot*2+.22,pale,steel)
  })
  fine(b=>{
    for(let y=1.7;y<h+.4;y+=.37) {
      const z=foot+.28+(r-foot)*(y-1.28)/(h-.87)
      b.rod([-.24,y,z],[.24,y,z],.026,zinc,3,.026,false)
      if(y%2.6<.37) b.box(0,y-.03,z-.16,.53,.061,.38,iron)
    }
    scuff(b,u,0,1.05,foot+.015,foot*1.82,.96,14)
    panel(b,0,.17,foot+.034,.71,.43,brass)
    panel(b,0,.23,foot+.046,.61,.32,ink)
    for(let i=0;i<4;i++) panel(b,-.04,.28+.065*i,foot+.058,.36+u()*.15,.025,zinc)
  })
}

// A bank of northlights. The long painted slopes run back into the gutter,
// while the shorter face is a steep run of glass with the odd replaced lite.
export function northlights({sky,mid,near,fine,w,d,u,solid,p,r}) {
  const quay=r.district==='docks'&&r.n<1
  const market=r.x===-216&&r.z===-97
  const count=d>6 ? 2 : 1, span=d/count, curb=.62, h=curb+span*.39
  const x=w*.5, g=span*.5, peak=g*.42
  const metal=choose(u,[p.copper,steel,{kind:'zinc',color:0x887170}])
  const panes=Math.floor(w/.98), sx=w/panes
  solid(0,0,w,d,curb)
  for(let i=0;i<count;i++) {
    const z=(i-(count-1)/2)*span
    ridge(solid,w,z,span,curb,h+.036,peak)
  }
  sky(b=>{
    plinth(b,0,0,0,w,curb,d,p.brick,iron)
    for(let j=0;j<count;j++) {
      b.push(0,0,span*(j-(count-1)/2))
      b.quad([-x,curb,g],[x,curb,g],[x,h,peak],[-x,h,peak],p.pane)
      wash(b,.62)
      b.quad([x,curb,-g],[-x,curb,-g],[-x,h,peak],[x,h,peak],metal)
      wash(b,.59)
      b.tri([x,curb,g],[x,curb,-g],[x,h,peak],p.brick)
      b.tri([-x,curb,-g],[-x,curb,g],[-x,h,peak],p.brick)
      b.box(0,h,peak,w+.12,.124,.197,iron)
      b.pop()
    }
  })
  mid(b=>{
    patch(b,w,d)
    for(let j=0;j<count;j++){
      b.push(0,0,span*(j-(count-1)/2))
      for(let i=0;i<=panes;i++){
        const a=-x+i*sx
        b.quad([a-.045,curb,g+.041],[a+.045,curb,g+.041],[a+.045,h,peak+.041],[a-.045,h,peak+.041],iron)
        if(quay&&i<panes){
          const warm=market?(j?[1,2,7]:[0,3,4,5,8]).includes(i):i===1||i===2&&j===1
          const tone=(i+j*4+r.seed)%7
          const m=warm?{kind:'glass',glow:-1.17,color:tone===2?0xffc99b:0xe59962}:
            {kind:'glass',color:[0x768996,0x3e6378,0x4b535e,0x354860,0x797088,0x557989,0x63717f][tone]}
          b.quad([a+.044,curb,g+.03],[a+sx-.044,curb,g+.03],[a+sx-.044,h,peak+.03],[a+.044,h,peak+.03],m)
          dusk(b,warm ? .82:1.07)
        }else if(i<panes&&u()<.4){
          const m=u()<.36 ? p.lamp : { ...p.pane,ao:.55}
          b.quad([a+.044,curb,g+.03],[a+sx-.044,curb,g+.03],[a+sx-.044,h,peak+.03],[a+.044,h,peak+.03],m)
          wash(b,.49)
        }
      }
      b.pop()
    }
  })
  near(b=>{
    for(let j=0;j<count;j++){
      b.push(0,0,span*(j-(count-1)/2))
      b.box(0,curb,g,w+.09,.14,.16,steel)
      for(let i=0;i<=panes;i++){
        const a=-x+i*sx
        b.quad([a+.028,curb+.045,-g],[a-.028,curb+.045,-g],[a-.028,h+.045,peak],[a+.028,h+.045,peak],iron)
      }
      b.box(0,(curb+h)*.5,(g+peak)*.5+(quay ? .074:.04),w,.06,.076,iron)
      if(quay) for(const s of [-1,1]){
        b.push(s*x,0,0,s*turn*.25)
        const u=-s*peak*.48
        panel(b,0,curb-.075,.016,2*g,.107,p.copper)
        panel(b,u,.806,.02,1.14,.652,iron,.51)
        panel(b,u,.842,.032,.978,.536,ink)
        for(let k=0;k<4;k++)panel(b,u,.866+k*.131,.048,.971,.054,steel)
        panel(b,u,.772,.063,1.24,.092,zinc)
        b.pop()
      }
      b.pop()
    }
  })
  fine(b=>{
    for(let j=0;j<count;j++){
      b.push(0,0,span*(j-(count-1)/2))
      lid(b,-.15*x,h+.073,peak,w*.53,.052,zinc)
      for(let i=0;i<panes;i++){
        const a=-x+i*sx, q=u()*.7
        const y=h-q*(h-curb),z=peak+(g-peak)*q+.056
        if(quay){
          if((i+j)%4!==2){
            const end=a+sx*.86,base=a+.064
            const point=(v,q)=>[v,h-q*(h-curb),peak+q*(g-peak)+.051]
            const fray=(i+j)%3===0 ? .89:.12+q*.54
            b.quad(point(base,fray),point(base+.168,fray),point(end,.02),point(end-.082,.02),{kind:'glass',color:0x9f98ac})
            wash(b,.52,1.02)
          }
        }else b.tri([a+.16,y,z],[a+.69,y,z],[a+.88,h,peak+.056],{...p.pane,ao:1.27})
        const t=u()*.23
        b.tri([a+.21,curb+.056,-g],[a+.03,curb+.056,-g],[a+.19,curb+.056+t*(h-curb),-g+t*(g+peak)],iron)
      }
      b.pop()
    }
    scuff(b,u,0,curb,d*.5+.012,w-.17,.59,18)
  })
}
