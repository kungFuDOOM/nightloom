import { bill, foyer, window as rosette, curtain, running, bulbs, name, lounge, tide, slice, cashier } from './playbills.js'

export const grade=-19.06
const steel={color:0x39314a,kind:'iron'}, brass={color:0xc58a5b,kind:'zinc'}
const bone={color:0xe9cba5,kind:'stone'}, dark={color:0x292037,kind:'iron',ao:.7}
const lamp={color:0xffcc82,glow:-1.85}, page={color:0xffedd6,kind:'paper',glow:-.48}
const display={color:0xffecd9,kind:'glass',glow:-.62}
const lamps={color:0xffe9c5,glow:-1.7}
const gild={color:0xffc37f,kind:'zinc',glow:-.62}
const sides=[-1,1]

// Face axes are +x to the right of a person on the pavement, +z outward.
// The same placement drives all occupied volumes and the waiting parties.
export function onFace(p,f,x,y,z,w,h,d,grip=true) {
  p.solid(f.x+f.nz*x+f.nx*z,y,f.z-f.nx*x+f.nz*z,w,h,d,{yaw:f.yaw,grip,tag:grip?'building':'prop'})
}
function card(b,x,y,z,w,h,paint,uv) {
  const l=x-w*.5,r=x+w*.5,u=y+h*.5,d=y-h*.5
  b.quad([l,d,z],[r,d,z],[r,u,z],[l,u,z],paint,uv)
}

// Bevelled voussoirs. The outer band catches the sky and the intrados
// returns to the shadowed head of the window. The relief stays legible
// from both the roof and the street.
function arch(b,x,y,z,rx,ry,thick,paint,depth=0) {
  const n=rx>6?20:12
  const point=(i,d,h)=>[x-(rx+d)*Math.cos(i*Math.PI/n),y+(ry+d)*Math.sin(i*Math.PI/n),h]
  for(let i=0;i<n;i++) {
    const a=point(i,0,z), q=point(i+1,0,z)
    const c=point(i+1,thick,z), d=point(i,thick,z)
    b.quad(a,q,c,d,paint)
    if(depth) {
      b.quad(a,point(i,0,z-depth),point(i+1,0,z-depth),q,brass)
      b.quad(d,c,point(i+1,thick,z-depth),point(i,thick,z-depth),paint)
    }
  }
}

function crest(b,x,y,z,r,paint) {
  for(let i=-5;i<=5;i++) {
    const a=i*Math.PI/12
    const point=(d,t)=>[x+Math.sin(a+t)*d*r,y+Math.cos(a+t)*d*r,z]
    b.tri([x,y,z],point(1-.08*Math.abs(i),.09),point(1-.08*Math.abs(i),-.09),paint)
  }
}

// Vertical illuminated name perpendicular to the street, visible on both
// approaches. A separate frame keeps a clear view of the glazing behind.
function blade(p,f,q) {
  const {word,lit,enamel,x,h,d}=q
  const y=grade+5.4+h*.5, z=d*.5+.36
  onFace(p,f,x,y,z,.51,h,d)
  p.face(f,Infinity,b=>{
    b.box(x,y,z,.51,h,d,enamel)
    for(const j of [-.35,.35]) b.box(x,y+j*h,.2,.32,.33,.61,steel)
  })
  p.face(f,196,b=>{
    b.box(x,y,z+d*.5,.21,h+.26,.13,brass)
    b.box(x,y+.1,z+d*.5+.085,.074,h-.75,.05,lit)
    for(const s of sides) {
      b.box(x,y+s*h*.48,z,.71,.18,d+.21,brass)
      b.box(x+s*.292,y,z-d*.445,.07,h-.5,.094,lit)
      b.box(x+s*.292,y,z+d*.448,.07,h-.5,.094,lit)
    }
  })
  p.face(f,184,b=>{
    for(const s of sides) {
      b.push(x,y,z,Math.PI*s*.5)
      name(b,word,0,0,.31,Math.min(1.1*d,(h-1)/word.length),lit,true)
      b.pop()
    }
  },'orchestra')
  p.face(f,80,b=>{
    for(const s of sides) for(let j=-1;j<=1;j++) {
      b.box(x,y+s*(h*.5+.4)+j*.15,z,.15,.074,d*.85-j*.21,brass)
    }
  })
}

function ticketWindow(b,q,mode) {
  const {metal,lit,booth}=q
  b.push(booth)
  if(mode==='mid') {
    b.box(0,.53,.668,2.39,1.06,1.337,metal)
    b.box(0,.993,.82,2.53,.083,1.49,brass)
    for(const s of sides) {
      b.box(1.087*s,1.891,1.297,.124,1.858,.175,brass)
      b.box(s*1.122,1.869,.71,.082,1.546,1.176,steel)
    }
    b.box(0,1.892,1.159,2.268,1.785,.13,dark)
    b.box(0,2.791,.7,2.653,.238,1.538,metal)
    b.box(0,2.672,.785,2.514,.056,1.341,lit)
  } else if(mode==='art') {
    card(b,0,1.877,1.256,2.146,1.635,display,cashier)
  } else if(mode==='near') {
    b.box(0,2.167,1.292,2.249,.086,.078,metal)
    for(const s of sides) {
      b.box(s*.652,1.591,1.281,.052,1.134,.05,brass)
      b.box(s*.712,.56,1.347,.079,.642,.053,brass)
      b.box(s*.612,.56,1.353,.035,.587,.053,brass)
    }
    b.box(0,1.104,1.267,.541,.157,.049,steel)
    b.box(0,1.019,1.421,.59,.03,.325,dark)
    b.rod([0,1.63,1.274],[0,1.63,1.309],.146,brass,12)
    for(let i=-2;i<=2;i++) b.box(i*.041,1.628,1.322,.022,.229-Math.abs(i)*.035,.012,dark)
    crest(b,0,.277,1.355,.476,gild)
    for(let i=0;i<4;i++) b.box(-.81+i*.081,1.053+i*.023,1.378,.187,.034,.126,page,i*.27)
  }
  b.pop()
}

function salon(b,q,mode,s,x,w) {
  const n=w>14?4:3, pitch=(w-2.68)/n
  for(let j=0;j<n;j++) {
    const u=x+pitch*(j-(n-1)*.5)
    if(mode==='mid') {
      b.box(u,1.675,.154,pitch-.214,2.13,.131,dark)
      b.box(u,.578,.213,pitch,.114,.315,brass)
      b.box(u,2.852,.215,pitch,.216,.397,brass)
      b.box(u-pitch*.5,1.686,.2,.213,2.205,.297,q.stone)
    } else if(mode==='art') {
      const light={color:s>0?0xffefca:0xccdfff,kind:'glass',glow:-.72}
      card(b,u,1.683,.251,pitch-.243,2.084,light,slice(lounge,j/n,(j+1)/n))
    } else {
      b.box(u,1.683,.266,.078,2.106,.117,q.metal)
      b.box(u,2.318,.269,pitch-.204,.109,.098,q.metal)
      for(const k of sides) b.box(u+k*pitch*.382,1.702,.298,.062,2.068,.093,brass)
    }
  }
}

// Double entry leaves set into a continuous run of glass. The material
// inside the brass frame is painted separately at the same metre scale.
function doors(b,q,mode) {
  const {pitch,entrances,metal,enamel,feature}=q
  for(let i=0;i<entrances;i++) {
    const x=(i-(entrances-1)*.5)*pitch, w=pitch-.14
    if(mode==='art') {
      const ratio=entrances===5?.37:.52
      const uv=Math.abs(x)<.01?foyer:x<0?slice(lounge,0,ratio):slice(lounge,1-ratio,1)
      const outer=Math.abs(x)>pitch*1.1
      card(b,x,1.55,.189,w,2.74,outer?{color:0xbbabc7,glow:-.42}:display,outer?curtain:uv)
    } else if(mode==='mid') {
      b.box(x,1.5,.087,pitch,3.02,.15,dark)
      b.box(x,1.48,.214,.11,2.69,.1,metal)
      b.box(x-pitch*.5,1.61,.22,.162,3.16,.11,metal)
      b.box(x,.185,.22,pitch,.25,.092,metal)
      b.box(x,2.6,.22,pitch,.15,.074,metal)
      if(i===entrances-1) b.box(x+pitch*.5,1.61,.22,.16,3.16,.11,metal)
    } else {
      b.box(x,1.04,.25,pitch-.17,.08,.09,brass)
      for(const s of sides) {
        b.box(x+s*.18,1.03,.29,.044,.57,.095,gild)
        b.box(x+s*w*.44,1.48,.235,.025,2.3,.067,brass)
      }
    }
  }
  const span=entrances*pitch
  if(q.booth) ticketWindow(b,q,mode)
  for(const s of sides) {
    const edge=q.w*.5, start=span*.5, x=s*(edge+start)*.5
    const w=edge-start
    const n=w>11?3:w>7.4?2:1
    if(mode==='mid') {
      b.box(x,1.64,.052,w-.1,3.2,.12,enamel)
      b.box(x,.26,.134,w-.04,.52,.22,metal)
      b.box(x,3.16,.147,w,.32,.25,brass)
      b.box(s*(start+.33),1.76,.14,.59,3.49,.38,bone)
      b.box(s*(edge-.32),1.76,.14,.62,3.49,.38,bone)
    }
    if(q.hotel) salon(b,q,mode,s,x,w)
    const dx=Math.min((w-1.88)/n,2.71)
    for(let j=0;j<n;j++) {
      if(q.hotel) continue
      const u=x+(j-(n-1)*.5)*dx+(s*q.booth>0?s*1.21:0)
      if(q.booth&&Math.abs(q.booth-u)<2.1) continue
      if(mode==='art') card(b,u,1.81,.241,1.01,1.59,page,bill((feature+j+(s>0?1:0))%4))
      else if(mode==='mid') b.box(u,1.81,.167,1.21,1.8,.1,metal)
      else {
        b.box(u,2.67,.246,1.37,.131,.203,brass)
        b.box(u,2.574,.31,1.15,.051,.11,lamp)
        for(const k of sides) b.box(u+k*.531,1.8,.232,.044,1.65,.043,brass)
      }
    }
    if(mode==='near') for(const k of sides) {
      const u=x+(w*.5-.955)*k
      b.box(u,1.91,.185,.19,1.74,.16,metal)
      b.box(u,1.98,.283,.106,1.08,.064,lamp)
      b.box(u,1.253,.258,.31,.121,.26,brass)
    }
  }
  if(mode==='near') {
    // A brass threshold and a working mat, edges scuffed by foot traffic.
    const rug=q.feature===3?0xb3394b:q.hotel?0x703641:0x403449
    b.box(0,.026,1.134,span,.048,2.23,{kind:'cloth',color:rug})
    b.box(0,.076,.322,span,.105,.215,brass)
    for(const s of sides) {
      b.box(s*(span*.5-.156),.057,1.225,.062,.017,1.983,brass)
      b.box(s*.176,.092,.317,.174,.029,.214,gild)
    }
    b.box(0,.057,2.184,span-.242,.018,.052,gild)
  }
}

// Hammered brass on dark glass. Varying lengths form a chord across the
// bays of the Peal, while on Lyra the strings hang from two curved arms.
function strings(b,n,x,bottom,rx,rise,lit,harp) {
  const mid=bottom+rise*.45, w=rx*.74
  for(let i=-3;i<=3;i++) {
    const u=x+w*i*.27
    const height=.32+.5*(.5+.5*Math.sin((n*7+i)*.4))
    const a=harp?bottom+rise*.18:mid-rise*height*.36
    const h=harp?.635*rise:rise*height
    const color=i===0?lit:harp?gild:i%2?brass:bone
    const dx=harp?.061:.174
    card(b,u,a+h*.5,.272,dx,h,color)
    if(!harp) card(b,u,a,.291,dx*1.25,.23,lit)
  }
  if(harp) {
    const y=bottom+.18*rise
    for(const s of sides) {
      for(let i=0;i<11;i++) {
        const p=t=>[x+s*w*(.762+.32*Math.sin(t*5.5)+.544*t),y+.734*t*rise,.337]
        const a=p(i/11), q=p((i+1)/11)
        const k=s*.142
        b.quad(a,q,[q[0]+k,q[1],q[2]],[a[0]+k,a[1],a[2]],gild)
      }
    }
    b.box(x,y+.635*rise,.29,w*2.06,.208,.167,brass)
    b.box(x,y-.19,.286,w*1.86,.339,.166,brass)
    b.box(x,y-.541,.308,w*1.62,.244,.145,lit)
  }
}

function stainedGlass(b,q,x,y,rx,rise,j,mode) {
  const {feature,order,grand,lit}=q, w=rx*2-.12
  const middle=Math.abs(x)<.2
  if(mode==='art') {
    if(feature===1) {
      const pane={color:0xf0fafe,glow:-.78,kind:'glass'}
      card(b,x,y+rise*.5,.192,w,rise,pane,slice(tide,j/order,(j+1)/order))
    } else if(feature===4 || feature===0&&!middle) {
      card(b,x,y+rise*.5,.19,w,rise,{color:0xe1c4ce,glow:-.47},curtain)
    } else if(feature===0) {
      card(b,x,y+rise*.5,.19,w,rise,{color:0xffefd5,glow:-.67},rosette)
    } else if(grand&&!middle) {
      const height=w*1.045
      card(b,x,y+rise-height*.5,.19,w,height,{color:0xf5d7cf,glow:-.76},rosette)
      if(j===0 || j===order-1) {
        card(b,x,y+(rise-height)*.5,.216,w*.83,w*1.36,page,bill(3))
      }
    }
  } else if(mode==='mid') {
    if(feature===2) {
      card(b,x,y+rise*.5,.176,w,rise,{kind:'glass',color:j%2?0x354a5d:0x345966})
      strings(b,j,x,y,rx,rise,lit,false)
    } else if(grand) {
      card(b,x,y+rise*.5,.166,w,rise,{kind:'glass',color:middle?0x21434c:0x305657})
      if(middle) strings(b,j,x,y,rx,rise,lit,true)
      else {
        const height=rise-w*1.045
        b.box(x,y+height,.244,w,.212,.226,brass)
        if(j>0&&j<order-1) for(let i=-2;i<=2;i++) {
          const u=x+rx*.311*i,h=(height-1.23)*(1-.174*Math.abs(i))
          b.box(u,y+.55+h*.5,.226,.198,h,.146,brass)
          b.box(u,y+.57+h*.5,.317,.052,h-.32,.047,i?gild:lit)
        }
      }
    }
  } else if(mode==='near') {
    if(feature===2||feature===1) {
      for(const s of sides) {
        const h=rise*(feature===2?.266:.533)
        b.box(x+s*rx*.703,y+h*.5+.493,.296,.064,h,.103,lit)
      }
      if(feature===2) for(let i=0;i<3;i++) b.box(x,y+rise*.87+i*.188,.3,w*.72,.053,.082,brass)
    }
  }
}

// Limestone concert hall, picture palace and hotel porte-cochère each
// have a different section, lettering, bay rhythm, and treatment of glass.
function front(b,q,mode) {
  const {w,h,metal,stone,lit,enamel,order,modern,grand,word}=q
  const pitch=(w-.84)/order, top=h-(grand?4.52:3.46)
  const y0=5.08, rx=(pitch-.96)*.5, ry=modern?.33:rx
  const shoulder=top-ry
  const spring=shoulder-y0
  const title=grand || q.feature===4
  if(mode==='mid') {
    b.box(0,y0-.19,.21,w,.35,.52,stone)
    b.box(0,h-.86,.25,w,.56,.6,metal)
    b.box(0,h-1.24,.19,w-.39,.14,.53,brass)
    b.box(0,h-.43,.36,w,.27,.89,stone)
    b.box(0,h-2.23,.088,w*(title?.75:.947),title?1.64:.92,.246,title?enamel:metal)
    if(!title) {
      for(const s of sides) b.box(0,h-2.23+s*.337,.238,w*.941,.063,.099,brass)
      for(let j=0;j<order;j++) {
        const u=pitch*(j-(order-1)*.5)
        b.box(u,h-2.23,.237,pitch*.67,.155,.103,lit)
      }
    }
  } else if(mode==='art'&&title) {
    name(b,word,0,h-2.2,.268,1.64,lit)
  } else if(title) {
    for(const s of sides) {
      const x=(w*.15+word.length*.41)*s
      b.box(x,h-2.26,.255,Math.max(1.21,.22*w),.065,.09,brass)
      b.box(x,h-2.1,.248,Math.max(1.08,.21*w),.046,.09,brass)
    }
  }
  for(let j=0;j<order;j++) {
    const x=pitch*(j-(order-1)*.5)
    const center=grand&&Math.abs(x)<.2
    if(mode==='mid') {
      b.box(x,y0+spring*.5,.07,rx*2,spring,.17,steel)
      if(!modern) {
        arch(b,x,shoulder,.38,rx,ry,.34,stone,.34)
        for(let i=0;i<12;i++) {
          const point=a=>[x-rx*Math.cos(a*Math.PI/12),shoulder+ry*Math.sin(a*Math.PI/12),.127]
          b.tri([x,shoulder,.127],point(i+1),point(i),dark)
        }
        crest(b,x,shoulder,.22,rx-.17,center?lit:gild)
      } else {
        b.box(x,shoulder,.23,rx*2+.54,.52,.56,brass)
        b.box(x,shoulder-.32,.214,rx*2,.112,.47,lit)
      }
      b.box(x,shoulder,.231,rx*2,.115,.165,metal)
    } else if(mode==='near') {
      for(const s of sides) {
        b.box(x+s*rx*.936,y0+spring*.5,.259,.119,spring,.187,brass)
        b.box(x+s*rx*.613,y0+spring*.5,.241,.095,spring,.131,metal)
      }
      if(!modern) arch(b,x,shoulder,.419,rx+.08,ry+.08,.066,brass)
    }
    stainedGlass(b,q,x,y0,rx,spring,j,mode)
  }
  for(let i=0;i<=order;i++) {
    const x=(i-order*.5)*pitch
    const head=modern?top+1.04:shoulder+.46
    if(mode==='mid') {
      b.box(x,(4.92+head)*.5,.212,.76,head-4.92,.565,stone)
      b.box(x,head,.32,.981,.48,.73,brass)
    } else if(mode==='near') {
      for(const d of [-.193,0,.193]) b.box(x+d,(5.3+head)*.5,.507,.088,head-5.81,.066,bone)
      b.box(x,head-.39,.336,.83,.13,.601,metal)
      if(modern) b.box(x,(6+head)*.5,.559,.084,head-6.8,.066,lit)
    }
  }
}

const schedules=['WED TO SUN','LATE SHOW','TWO SHOWS','MATINEES','SOLD OUT']
function marquee(b,q,mode) {
  const {mw,d,metal,enamel,lit,word,feature,hotel,modern}=q
  const y=4.01
  const caption=hotel?6.73:Math.min(5.28,(mw-4.5)*.45)
  const pad=(mw-caption-.87)*.5, offset=caption*.5+.341+pad*.5
  if(mode==='mid') {
    b.box(0,y-.72,.13,q.w,1.019,.29,enamel)
    b.box(0,y-.028,d+.054,mw-.23,.804,.122,metal)
    for(const s of sides) {
      b.box(0,y+s*.53,d*.5,mw+.24,.222,d+.27,hotel?metal:brass)
      b.box(0,y+s*.408,d+.141,mw,.088,.09,lit)
      b.box(s*mw*.5,y,d*.51,.122,1.092,d,metal)
    }
    b.box(0,y+.108,d+.158,caption+.5,1.175,.18,modern||hotel?enamel:steel)
    b.box(0,y-.543,d+.066,caption+.65,.153,.47,brass)
    if(hotel) crest(b,-(caption+mw)*.25,y-.251,d+.174,.521,gild)
    else card(b,offset,y-.03,d+.145,pad,.688,page)
  } else if(mode==='art') {
    name(b,word,0,y+.04,d+.289,hotel?1.216:1.09,lit)
    for(const s of sides) {
      const x=s*offset
      if(!hotel&&s===1) name(b,schedules[feature],x,y-.03,d+.202,.733,dark)
      else if(!hotel) card(b,x,y-.03,d+.145,pad,.688,page,running(feature))
      else if(s===1) card(b,x,y-.03,d+.145,pad,.617,page,running(feature))
      b.push(s*(mw*.5+.094),y,d*.5,s*Math.PI*.5)
      card(b,0,0,0,d-.13,.76,lamps,bulbs)
      b.pop()
    }
  } else if(mode==='ceiling') {
    const n=Math.max(2,Math.floor(mw/2.6))
    for(let i=0;i<n;i++) for(let j=0;j<2;j++) {
      const x=i*mw/n-mw*.5,z=d*(j*.34+.16)
      b.quad([x,y-.678,z],[x+mw/n,y-.678,z],[x+mw/n,y-.678,z+.94],[x,y-.678,z+.94],lamps,bulbs)
    }
  } else if(mode==='near') {
    for(const s of sides) {
      const x=s*(mw*.5-.561)
      b.beam([x,hotel?5.02:6.12,.156],[x,y+.57,d-.39],.087,.097,metal)
      b.box(x,y+.601,d-.39,.323,.208,.34,brass)
      for(let j=1;j<=3;j++) b.box(s*(caption*.5+.12),y-.22+j*.122,d+.282,.26,.064,.069,brass)
    }
  }
}

const palettes=[
  [0x882c44,0x59394b,0xefc694,0xffb15e],[0x135455,0x26414e,0xdbc7af,0xff8c69],
  [0x383052,0x313c57,0xc7b3a4,0x91ede3],[0x74283b,0x634453,0xe5cbaf,0xffce89],
  [0x40495c,0x4f4248,0xdac3a6,0xff9291],[0x874234,0x3c343e,0xd6b793,0xffad70],
  [0x37405b,0x49374b,0xdbd6c1,0x72e2da],[0x305851,0x553d46,0xe9bc94,0xffbd76]
]

export function venue(p,m,normal,word,feature,order,signSide=0) {
  const f=m.faces.find(f=>(normal===0?f.nz:normal===1?f.nx:normal===2?-f.nz:-f.nx)>.9999)
  const w=f.width, h=f.top-grade
  const [a,j,c,g]=palettes[feature]
  const lit={color:g,glow:-1.58}, metal={kind:'iron',color:j}, stone={kind:'stone',color:c}, enamel={kind:'paint',color:a}
  const hotel=!order, grand=feature===3, modern=feature===1||feature===2
  const d=grand?4.2:hotel?2.9:3.45
  const entrances=grand?5:3, pitch=2.36, mw=Math.min(w-1.08,grand?22:hotel?13.65:16.05)
  const q={word,feature,w,h,lit,metal,stone,enamel,hotel,grand,modern,order,entrances,pitch,mw,d}
  f.shop=f.alley=false
  f.art=true
  if(!hotel) f.face=false
  m.mural=false
  onFace(p,f,0,grade+4.01,d*.5,mw,1.28,d)
  onFace(p,f,0,grade+1.68,.095,w,3.36,.19,false)
  p.face(f,Infinity,b=>b.box(0,grade+4.01,d*.5,mw,1.14,d,enamel))
  if(signSide) blade(p,f,{word,lit,enamel,x:signSide*(w*.5-.74),h:Math.min(h-6.21,word.length*2.44+1.6),d:d-.67})
  const lampZ=d-.7
  p.light(f.x+f.nx*lampZ,grade+2.95,f.z+f.nz*lampZ,6.35,0xffad6b,.82)
  if(!hotel) {
    const x=(feature%2?1:-1)*(pitch*entrances*.5+2.41), z=2.43
    if(feature===0||feature===1||grand) {
      q.booth=x
      onFace(p,f,x,grade+1.45,.697,2.37,2.9,1.4,false)
    }
    p.parkLife?.push({role:'line',x:p.x+f.x+x*f.nz+z*f.nx,y:grade,z:p.z+f.z-x*f.nx+z*f.nz,yaw:f.yaw+Math.PI,count:3})
  }
  function render(b,mode) {
    b.push(0,grade)
    doors(b,q,mode)
    if(!hotel) front(b,q,mode)
    marquee(b,q,mode)
    b.pop()
  }
  p.face(f,206,b=>render(b,'mid'))
  p.face(f,157,b=>render(b,'art'),'orchestra')
  p.face(f,68,b=>render(b,'near'))
  p.face(f,49,b=>{
    b.push(0,grade)
    marquee(b,q,'ceiling')
    b.pop()
  },'orchestra')
}
