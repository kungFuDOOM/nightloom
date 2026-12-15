import {turn,choose,ring,post,panel,plinth,lid,pitch,patch,scuff,dusk,wash,stripe,ridge,ink,steel,iron,zinc,brass,bulb,flash,wood,clay,leaf} from './metal.js'
import {aerialRoof,caughtKite,landingWindow} from './laundry.js'

function door(b,u,p,x,z,lit) {
  panel(b,x,.125,z+.063,1.3,2.24,ink)
  panel(b,x,.14,z+.083,1.12,2.14,p.enamel,.59)
  panel(b,x,.22,z+.112,1.13,.16,steel)
  panel(b,x,1.38,z+.115,.8,.68,ink)
  panel(b,x,1.428,z+.137,.67,.57,lit ? bulb:p.pane,.56)
  stripe(b,x-.53,2.245,z+.103,.89,.026,zinc)
  scuff(b,u,x,1.38,z+.121,.72,.34,4)
}

// Old metal exit door and a lamp. The downspout follows the corner with
// the broken paint, leaving little trails below both brackets.
function threshold({mid,near,fine,p,u,contact},x,z,corner,h,lit) {
  contact(x,0,z+.375,1.2,.653,.62)
  mid(b=>{
    panel(b,x,.11,z+.048,1.37,2.31,iron)
    b.box(x,2.533,z+.185,1.54,.125,.43,iron)
    panel(b,x,2.479,z+.42,.43,.09,lit?bulb:p.trim)
  })
  near(b=>{
    door(b,u,p,x,z,lit)
    plinth(b,x,0,z+.27,1.44,.18,.65,iron,steel)
    post(b,corner,z+.103,.095,h,.079,p.copper,6)
    b.box(corner,.16,z+.195,.165,.17,.25,steel)
    scuff(b,u,corner-.033,h-.087,z+.027,.38,h*.6,6)
  })
  fine(b=>{
    b.box(x+.407,1.028,z+.15,.098,.24,.065,iron)
    b.box(x+.343,1.076,z+.214,.225,.051,.075,brass)
    for(const y of [.55,1.87]){
      panel(b,x-.564,y,z+.153,.075,.157,zinc)
      b.box(corner,y,z+.108,.25,.062,.22,steel)
    }
    stripe(b,x-.27,1.92,z+.149,.55,.036,flash)
    panel(b,x+.14,1.43,z+.154,.035,.56,iron)
    panel(b,x,.386,z+.132,.84,.018,p.trim)
    lid(b,x-.07,.191,z+.55,1.09,.037,p.trim)
    scuff(b,u,x,.39,z+.126,.87,.15,5)
    scuff(b,u,x,h-.116,z+.014,1.57,.31,5)
  })
}

function aerial({mid,near,fine,u,solid},x,h,z,laundry) {
  const m=h+1.98+u()*1.22, a=(u()-.5)*2.6
  solid(x,z,.078,.078,m,h,.039,'prop')
  mid(b=>{
    post(b,x,z,h,m,.047,steel,5)
    if(laundry)caughtKite(b,x,m,z,false)
    b.push(x,m,z,a)
    b.rod([-1.05,-.094,0],[1.05,.092,0],.04,steel,4,.04,true)
    b.pop()
  })
  near(b=>{
    if(laundry)caughtKite(b,x,m,z,true)
    b.push(x,m,z,a)
    for(let j=0;j<5;j++) {
      const v=-.88+j*.444, t=.84-.128*j
      b.rod([v,v*.086,-t],[v,v*.086,t],.024,j===0?zinc:steel,3,.024,false)
    }
    b.pop()
  })
  fine(b=>{
    b.box(x,h+.074,z,.34,.15,.35,iron)
    for(const s of [-1,1]) b.rod([x+s*.61,h,z+.3],[x,h+1,z],.019,iron,3,.019,false)
  })
}

function spares({r,p,solid,mid,near,fine,u},x,z,h) {
  if(r.district==='docks'||r.district==='exchange'){
    // Twin conduit into the cutoff cabinet. Baked enamel is brighter in
    // the protected patch beneath the hinge.
    mid(b=>b.box(x,.968,z+.117,.739,.894,.241,p.copper))
    near(b=>{
      for(const s of [-1,1])post(b,x+.191*s,z+.145,0,.553,.049,steel,5)
      panel(b,x,.576,z+.261,.667,.721,iron)
      panel(b,x,.613,z+.287,.58,.643,steel,.52)
    })
    fine(b=>{
      panel(b,x-.112,1.118,z+.298,.227,.082,p.trim)
      panel(b,x+.227,.832,z+.298,.053,.134,ink)
      for(let j=0;j<3;j++)panel(b,x-.102,.709+j*.053,z+.31,.263,.026,iron)
      scuff(b,u,x,.627,z+.304,.399,.123,2)
    })
  } else if(r.district==='park'){
    // Herbs catching the morning light on a shelf below the window.
    const shelf=Math.min(.91,h-2.06)
    solid(x,z+.218,1.527,.47,shelf+.345,shelf-.064,0,'prop')
    mid(b=>b.box(x,shelf,z+.218,1.527,.129,.47,wood))
    near(b=>{
      for(let j=-1;j<=1;j++){
        const a=x+j*.457
        post(b,a,z+.25,shelf+.058,shelf+.348,.149,j===0?p.copper:clay,6,.196,true)
      }
    })
    fine(b=>{
      for(let j=-1;j<=1;j++){
        const a=x+j*.457
        for(let k=0;k<6;k++){
          b.push(a,shelf+.35,z+.25,turn*k/6)
          b.tri([-.085,0,0],[.07,.01,.018],[.101,.147+.156*(k%2),.227],leaf)
          b.tri([.07,.01,.018],[-.085,0,0],[.101,.147+.156*(k%2),.227],{...leaf,ao:1.28})
          b.pop()
        }
      }
      for(const s of [-1,1])b.rod([x+s*.51,shelf-.24,z],[x+s*.51,shelf,z+.369],.033,iron,4,.032,false)
    })
  } else if(r.seed%3===0){
    const parcel={kind:'paper',color:0xbe8a58}
    solid(x,z+.28,.715,.562,.89,0,0,'prop')
    mid(b=>plinth(b,x,0,z+.28,.715,.445,.562,parcel))
    near(b=>b.box(x-.061,.67,z+.298,.56,.45,.491,parcel,-.118))
    fine(b=>{
      panel(b,x-.078,.033,z+.574,.101,.408,wood)
      lid(b,x-.078,.453,z+.28,.101,.561,wood)
      b.push(x-.061,.67,z+.298,-.118)
      lid(b,.05,.237,0,.091,.489,wood)
      panel(b,.05,-.219,.261,.091,.446,wood)
      panel(b,-.14,-.023,.261,.173,.13,0xf9e1c4)
      for(let j=0;j<3;j++)panel(b,-.157,.004+j*.034,.269,.108,.013,iron)
      b.pop()
    })
  }
}

export function stair(m) {
  const {sky,mid,near,fine,w,d,u,solid,p,r}=m
  const h=2.87+u()*.97,x=w*.5,z=d*.5
  const wall=u()<.5 ? p.plaster:p.brick
  const deck=choose(u,[iron,p.copper,steel])
  const laundry=r.x===-298&&r.z===-16
  const slope=(r.district==='opera'||r.district==='park')&&u()<.58
  const lit=u()<.65, win=lit?p.lamp:p.pane
  const cap=slope ? h+.91 : h+.123
  solid(0,0,w+.14,d+.14,h+.123)
  solid(-x+1.09,z+.27,1.44,.65,.18)
  if(slope){
    solid(0,0,w*.84,d*.84,h+.52,h+.123,0,'skylight')
    solid(0,0,w*.739,d*.739,cap,h+.52,0,'skylight')
  }
  sky(b=>{
    plinth(b,0,0,0,w,h,d,wall,iron,.59)
    b.box(0,h,0,w+.38,.245,d+.38,deck)
    if(slope) pitch(b,0,h+.11,0,w+.36,.8,d+.36,w*.74,d*.74,p.copper,steel)
    panel(b,.69,h-1.35,z+.049,w-2.8,1.04,ink)
    panel(b,.69,h-1.26,z+.081,w-2.97,.82,win,.63)
    dusk(b)
    b.push(0,0,0,Math.PI)
    panel(b,.15,h-1.2,z+.053,w*.67,.71,ink)
    b.pop()
  })
  threshold(m,-x+1.09,z,x-.245,h,lit)
  spares(m,.69,z,h)
  mid(b=>{
    patch(b,w,d)
    plinth(b,0,0,0,w+.136,.25,d+.136,iron)
    const n=Math.ceil((w-2.8)/1.17)
    for(let i=1;i<n;i++) panel(b,.69+(i/n-.5)*(w-2.8),h-1.28,z+.117,.069,.89,iron)
    for(const s of [-1,1]){
      b.push(s*x,0,0,s*turn*.25)
      panel(b,.07,h-1.45,.041,d*.55,1.07,ink)
      panel(b,.07,h-1.385,.067,d*.51,.94,s<0?p.pane:win,.41)
      dusk(b)
      if(laundry&&s>0)landingWindow(b,d,h)
      b.pop()
    }
    b.push(0,0,0,Math.PI)
    for(let i=0;i<4;i++)panel(b,.15,h-1.11+i*.162,z+.092,w*.655,.063,steel)
    b.pop()
  })
  near(b=>{
    stripe(b,-x-.05,h+.014,z+.21,w*.66,.055,p.trim)
    b.box(.69,h-1.37,z+.095,w-2.7,.09,.22,steel)
    panel(b,.69,h-.685,z+.13,w-2.86,.068,iron)
    if(lit){
      panel(b,.68,h-1.27,z+.096,.32,.29,{kind:'glass',color:0x74585b,glow:-.67})
      panel(b,.68,h-.99,z+.099,.38,.058,{kind:'glass',color:0xb8917b,glow:-.61})
    }
    for(const s of [-1,1]){
      b.push(s*x,0,0,s*turn*.25)
      panel(b,.06,h-.76,.09,d*.54,.064,iron)
      for(const j of [-1,1])panel(b,.07+j*d*.088,h-1.4,.12,.066,.96,iron)
      panel(b,0,.253,.033,d,.164,{...wall,ao:.73})
      b.pop()
    }
  })
  fine(b=>{
    for(let i=0;i<4;i++) {
      const w0=i%2===0?w:d,d0=i%2===0?d:w
      b.push(0,0,0,i*turn*.25)
      scuff(b,u,0,h-.11,d0*.5+.016,w0-.15,.69,6)
      scuff(b,u,0,.51,d0*.5+.018,w0-.14,.38,3)
      if(slope) for(let j=-2;j<=2;j++){
        const a=j*w0*.183
        b.quad([a-.018,h+.12,d0*.5+.203],[a+.018,h+.12,d0*.5+.203],
          [a*.69+.018,cap,d0*.37+.019],[a*.69-.018,cap,d0*.37+.019],iron)
      }
      b.pop()
    }
    stripe(b,-.15,h-.564,z+.094,w*.17,.061,{...p.lamp,glow:-.86})
    if(laundry)aerialRoof(b,x,z,cap,true)
    else lid(b,w*.12,cap+.027,.08,w*.41,.49,iron)
  })
  if(laundry)near(b=>aerialRoof(b,x,z,cap,false))
  if(!slope && u()<.55) aerial(m,x*.56,cap-.052,-z*.41,laundry)
}

// An old glasshouse. The roof is a pair of slopes standing above two
// bronze-framed gables. Lighter panes break the evening reflection.
export function glasshouse({sky,mid,near,fine,w,d,u,solid,p}) {
  const x=w*.5,z=d*.5,h=2.48+u()*.77,t=h+d*.29
  const n=Math.ceil(w/1.07),k=w/n
  const f=choose(u,[p.copper,p.copper,zinc])
  const lit=u()<.5, pane=lit?{...p.lamp,glow:-.91}:p.pane
  solid(0,0,w,d,h+.102)
  ridge(solid,w,0,d,h+.102,t+.056)
  sky(b=>{
    plinth(b,0,0,0,w,.68,d,p.brick)
    plinth(b,0,.67,0,w,h-.67,d,pane,f,.42)
    b.box(0,h,0,w+.21,.21,d+.21,f)
    b.box(0,t,0,w+.24,.16,.15,f)
    for(const a of [0,Math.PI]){
      b.push(0,0,0,a)
      b.quad([-x,h,z],[x,h,z],[x,t,0],[-x,t,0],p.pane)
      wash(b,.57)
      b.tri([x,h,z],[x,h,-z],[x,t,0],pane)
      b.pop()
    }
  })
  mid(b=>{
    patch(b,w,d)
    for(const a of [0,Math.PI]){
      b.push(0,0,0,a)
      panel(b,0,.63,z+.06,w,.142,f)
      panel(b,0,h-.55,z+.066,w,.072,iron)
      for(let i=0;i<=n;i++){
        const q=k*i-x
        panel(b,q,.62,z+.063,.089,h-.62,iron)
        b.quad([q-.05,h,z+.055],[q+.05,h,z+.055],[q+.05,t,.055],[q-.05,t,.055],f)
        if(i<n&&u()<.65) {
          panel(b,q+k*.5,.78,z+.037,k-.09,h-.89,u()<.61?p.pane:{...p.lamp,glow:-.82},.54)
          dusk(b)
        }
      }
      b.pop()
    }
  })
  near(b=>{
    for(const a of [0,Math.PI]){
      b.push(0,0,0,a+turn*.25)
      for(let i=-2;i<=2;i++){
        const end=t-(t-h)*Math.abs(i)*.5
        panel(b,z*i*.5,.65,x+.062,.081,end-.66,iron)
      }
      for(const s of [-1,1]){
        b.rod([0,t,x],[z*s,h,x],.068,f,5,.068,false)
      }
      panel(b,0,h-.55,x+.11,d,.055,iron)
      b.pop()
    }
    plinth(b,0,0,0,w+.12,.19,d+.12,iron)
  })
  fine(b=>{
    for(const a of [0,Math.PI]){
      b.push(0,0,0,a)
      for(let i=0;i<n;i++){
        const q=k*i-x
        if(u()<.4) {
          const v=u()*.34
          b.tri([q+.06,h+v*(t-h)+.046,z*(1-v)],[q+k-.07,h+v*(t-h)+.046,z*(1-v)],[q+.06,t+.046,0],
            {...p.pane,ao:u()<.5?.73:1.23})
        }
        if(u()<.46){
          const y=1.19+u()*.5, s=.14+.28*u()
          b.quad([q+.05,y,z+.093],[q+s,y+.13,z+.093],[q+k*.86,h-.638,z+.093],
            [q+k*.63,h-.638,z+.093],{...p.pane,ao:1.26,glow:-.21})
        }
        if(u()<.37) {
          panel(b,q+.51*k,.75,z+.094,k*.46,.258,iron)
          for(let j=0;j<6;j++){
            const l=q+k*(.37+u()*.27),top=1.19+u()*.55
            b.tri([l,.99,z+.095],[l+.105,1,z+.095],[l-.37+u()*.61,top,z+.095],
              {kind:'leaf',color:0x46485a,ao:.73})
          }
        }
      }
      scuff(b,u,0,.63,z+.021,w-.06,.38,13)
      b.pop()
    }
    b.push(0,0,0,-turn*.25)
    panel(b,0,.1,x+.12,1.37,2.24,iron)
    panel(b,0,.18,x+.14,1.2,2.09,p.copper)
    panel(b,0,1.04,x+.157,.95,1.11,pane,.5)
    panel(b,0,1.37,x+.17,.93,.056,iron)
    b.box(.43,.94,x+.193,.16,.081,.13,brass)
    b.pop()
  })
}

// Eight-sided reading-room lanterns above the music district. Some of
// their blue-green copper is still new along the seams of the cap.
export function lantern({sky,mid,near,fine,w,d,u,p,solid}) {
  const r=Math.min(w,d)*.46, y=1.27+u()*2.29, h=y+1.88+u()*1.14
  const shoulder=h+r*(.32+.32*u()), tip=shoulder+r*(.42+.51*u())
  const n=8, m=y<2.3?p.plaster:p.brick
  const roof={...p.copper,ao:.86+u()*.28}
  solid(0,0,r*1.88,r*1.88,y+.1,0,r*.94)
  solid(0,0,r*1.54,r*1.54,h,y+.1,r*.77)
  solid(0,0,r*1.86,r*1.86,h,h-.25,r*.93)
  function taper(base,top,r0,r1) {
    const n=Math.ceil((top-base)/.405)
    for(let j=0;j<n;j++){
      const radius=Math.max(.123,r*(r0+(r1-r0)*(j+.5)/n)-.24)
      solid(0,0,radius*2,radius*2,base+(top-base)*(j+1)/n,base+(top-base)*j/n,radius,'skylight')
    }
  }
  taper(h,shoulder,.926,.68)
  taper(shoulder,tip,.68,.03)
  solid(0,0,.112,.112,tip+.81,tip,.056,'prop')
  sky(b=>{
    post(b,0,0,0,y,r,m,n,r*.88)
    post(b,0,0,y-.17,y+.1,r,p.copper,n,r,true)
    for(let i=0;i<n;i++){
      const a=i*turn/n,c=(i+1)*turn/n
      b.quad(ring(a,y+.09,r*.79),ring(c,y+.09,r*.79),ring(c,h,r*.79),ring(a,h,r*.79),u()<.72?p.lamp:p.pane)
      wash(b,.46)
      dusk(b)
      b.quad(ring(a,h,r*.97),ring(c,h,r*.97),ring(c,shoulder,r*.72),ring(a,shoulder,r*.72),roof)
      wash(b,.76)
      b.tri(ring(a,shoulder,r*.72),ring(c,shoulder,r*.72),[0,tip,0],{...roof,ao:.84+u()*.22})
    }
    post(b,0,0,h-.25,h,r*.96,iron,n,r*.97,true)
    post(b,0,0,tip-.17,tip+.82,.146,brass,6,.039,true)
  })
  mid(b=>{
    for(let i=0;i<n;i++) {
      b.push(0,0,0,i*turn/n)
      post(b,0,r*.78,y+.08,h-.24,.189,m,5)
      b.quad([-.051,h,r*.99],[.051,h,r*.99],[.033,shoulder,r*.738],[-.033,shoulder,r*.738],p.trim)
      b.tri([-.043,shoulder,r*.738],[.043,shoulder,r*.738],[0,tip+.044,0],p.trim)
      b.pop()
    }
    post(b,0,0,.01,.24,r+.082,iron,n,r+.064,true)
  })
  near(b=>{
    for(let i=0;i<n;i++){
      b.push(0,0,0,(i+.5)*turn/n)
      const z=r*.79*Math.cos(Math.PI/n)+.056
      panel(b,0,h-.78,z,r*.56,.08,iron)
      for(const s of [-1,1])panel(b,s*r*.084,y+.1,z,.067,h-y-.27,iron)
      b.pop()
    }
    post(b,0,0,h-.17,h-.094,r,brass,n)
    post(b,0,0,tip+.29,tip+.43,.17,flash,5,.16,true)
  })
  fine(b=>{
    for(let i=0;i<n;i++){
      b.push(0,0,0,i*turn/n)
      post(b,0,r*.78,y+.1,y+.36,.26,brass,5,.205,false)
      post(b,0,r*.78,h-.48,h-.24,.21,p.trim,5,.32,false)
      const s=.43+u()*.28
      b.tri([-.025,y-.152,r*.94],[-.006,y*s,r*(1.014-.12*s)],[.054,y-.152,r*.938],{...m,ao:.66})
      b.pop()
    }
  })
}
