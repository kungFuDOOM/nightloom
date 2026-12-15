const ink={color:0x302839,kind:'iron',ao:.74}
const shadow={color:0x221c2d,kind:'iron',ao:.53}
const brass={color:0xca8a50,kind:'zinc'}
const gilded={color:0xfcc780,kind:'zinc'}
const steel={color:0x898e97,kind:'zinc'}
const burnished={color:0x72494b,kind:'iron'}
const lead={color:0x524454,kind:'iron'}
const milk={color:0xffcf8a,kind:'glass',glow:-1.68}
const ceramic={color:0xffc97c,kind:'ceramic',glow:-.87}
const amber={color:0xd7905c,kind:'paint',glow:-.5}
const faces=[-1,1]

// Compact open-backed extrusions. The wall closes the back and their
// exposed edges meet the stone, even looking along the street at a rake.
function face(b,x,y,z,w,h,paint) {
  const a=x-w*.5, c=x+w*.5
  b.quad([a,y,z],[c,y,z],[c,y+h,z],[a,y+h,z],paint)
}
function top(b,x,y,w,z,d,paint) {
  const a=x-w*.5,c=x+w*.5
  b.quad([a,y,d],[c,y,d],[c,y,z],[a,y,z],paint)
}
function jamb(b,x,y,w,h,z,d,paint,edge=ink) {
  const a=x-w*.5,c=x+w*.5,t=y+h
  b.quad([a,y,d],[c,y,d],[c,t,d],[a,t,d],paint)
  b.quad([a,y,z],[a,y,d],[a,t,d],[a,t,z],edge)
  b.quad([c,y,d],[c,y,z],[c,t,z],[c,t,d],edge)
}
function shelf(b,x,y,w,h,z,d,paint) {
  face(b,x,y,d,w,h,paint)
  top(b,x,y+h,w,z,d,paint)
  top(b,x,y,w,d,z,shadow)
}
function surround(q) {
  if(q.ink) return {color:q.ink[2],kind:'paint'}
  return {color:q.wall.style.metal,kind:'iron'}
}
function marble(q) {
  return {color:q.wall.style.stone,kind:'stone'}
}

export function silhouette(b,q) {
  const {w,h,cover:c}=q
  // The shadow of the framing continues through the seam between glass
  // and mullion, and up into the sign box.
  if (q.type==='store') {
    face(b,0,.023,.032,w-.22,h-.023,ink)
    if(c?.mode!==1) {
      const a=w*.5-.143,t=h-.058,y=q.lintel+.065
      for(const x of [-a,a]) b.quad([x,y,0],[x,y,.196],[x,t,.196],[x,t,0],ink)
      top(b,0,t,a*2,0,.196,surround(q))
      top(b,0,y,a*2,.196,0,shadow)
    }
  }
  if (q.blade) {
    const {x,y,radius:r}=q.blade
    const l=x-.062, v=x+.062,t=.872
    // The enamel octagon sits inside a square iron rim. The top and
    // bottom are continuous even where the plaque's corners are cut.
    for(const s of faces) {
      const z=t+s*r, h=y+s*r
      top(b,x,h,.124,t-r,t+r,s>0?brass:ink)
      face(b,x,y-r,z,.124,2*r,ink)
      for(const j of faces) {
        const k=t+j*r
        b.quad([l,h,t+j*r*.414],[v,h,t+j*r*.414],[v,y+s*r*.414,k],[l,y+s*r*.414,k],brass)
      }
    }
    for(const s of faces) b.box(x,y+s*.29*r,.258,.067,.052,.53,ink)
  }
  if(!c) return
  const {front:y,rise,depth:z,drop,mode,w:span,section}=c
  const a=span*.5
  const metal=surround(q)
  if(mode===1||mode===4) {
    for(let i=1;i<section.length;i++) {
      const [near,t]=section[i-1],[far,v]=section[i]
      b.quad([-a,v-.075,far],[-a,t-.075,near],[a,t-.075,near],[a,v-.075,far],
        {kind:'cloth',color:q.ink[0],ao:.46})
    }
    top(b,0,y+rise,span,0,.07,metal)
  } else {
    top(b,0,y,span,0,z,mode===3?steel:metal)
    top(b,0,y-drop,span,z,0,mode===3?lead:amber)
    for (const x of [-a,a]) b.quad([x,y-drop,z],[x,y-drop,0],[x,y,0],[x,y,z],metal)
    if(mode===3) face(b,0,y-drop,z,span,drop,metal)
  }
}

// Framing below and beside the display case is in the same finish as
// the timber doors. An iron pilaster divides two adjacent tenants.
function shop(b,q) {
  const {w,h,door,dx,sash,lintel,sill,cover}=q
  const a=w*.5-.16
  const metal=surround(q)
  const left=dx-door*.5,right=dx+door*.5
  const t=cover?.mode===1?h:lintel+.06
  for(const s of faces) {
    jamb(b,a*s,0,.18,h,.0,.166,metal)
    jamb(b,dx+door*.5*s,0,sash,t-.033,.047,.141,metal)
  }
  for (const [l,r] of [[-a,left],[right,a]]) {
    if (r-l<.1) continue
    const x=(l+r)*.5
    shelf(b,x,sill-.06,r-l,.073,.033,.16,metal)
    face(b,x,.019,.112,r-l,.087,ink)
  }
  shelf(b,0,lintel-.02,w-.25,.095,.0,.211,metal)
  shelf(b,0,h-.06,w-.138,.127,.0,.23,metal)
  face(b,dx,2.395,.149,door+.04,.078,metal)
}

function portal(b,q) {
  const {door,type,span:a,lintel,cap}=q
  const home=type==='house'
  const stone=marble(q), metal=surround(q)
  const span=a*2+.28
  for(const s of faces) {
    jamb(b,s*a,.0,.263,cap,0,.182,stone,metal)
    jamb(b,s*(door*.5+.034),.02,.092,lintel-.02,.015,.162,metal)
    if(!home) jamb(b,s*(a-.139),.15,.078,cap-.28,.023,.152,brass,metal)
  }
  shelf(b,0,lintel-.076,door+.21,.136,.018,.171,metal)
  shelf(b,0,cap-.13,span,.162,0,.211,stone)
  if(!home) face(b,0,.014,.141,span-.161,.124,metal)
}

function shutter(b,q) {
  const {door,h,type}=q
  const truck=type==='bay'
  const t=Math.min(h-.36,truck?3.58:2.36)
  const steel=surround(q)
  for (const s of faces) jamb(b,(door*.5+.043)*s,0,.124,t,0,.145,steel)
  shelf(b,0,t-.04,door+.31,.12,0,.167,steel)
  face(b,0,.0,.119,door,.139,ink)
}

function arcades(b,q) {
  const {wall,w,h,n,f}=q
  const {modern}=wall
  const metal=surround(q)
  if (modern||f.arcWidth) {
    shelf(b,0,.0,w,.187,0,.087,metal)
    face(b,0,h-.125,.073,w,.12,metal)
    if(!f.arcWidth) for(let j=1;j<n;j++) jamb(b,(j/n-.5)*w,.16,.105,h-.26,0,.133,metal)
    return
  }
  const {pitch,width,y,t}=q.window
  const stone=marble(q)
  for(let j=0;j<n;j++) {
    const x=(j+.5)*pitch-w*.5
    shelf(b,x,y-.135,width+.127,.16,0,.144,stone)
    face(b,x,t-.03,.095,width+.127,.12,metal)
  }
}

export function casing(b,q) {
  if(q.type==='pane') arcades(b,q)
  else if(q.type==='store') shop(b,q)
  else if(q.type==='back'||q.type==='bay') shutter(b,q)
  else portal(b,q)
}

function awning(b,q) {
  const c=q.cover
  const {w,front:y,depth:z,drop,mode,rise}=c
  const a=w*.5
  const edge=mode===3?steel:brass
  if(mode===1||mode===4) {
    for(const s of faces) {
      const x=s*(a-.045)
      b.beam([x,y-.182,.075],[x,y-.052,z-.036],.037,.038,ink)
      b.beam([x,y+rise-.086,.09],[x,y-.086,z-.026],.044,.046,lead)
    }
    face(b,0,y-drop+.057,z+.012,w,.013,brass)
  } else {
    face(b,0,y-.045,z+.012,w,.046,edge)
    face(b,0,y-drop,z+.013,w,.034,edge)
    for(const s of faces) {
      const x=s*(a-.24)
      const t=Math.min(q.h+.12,y+.68)
      b.beam([x,t,.039],[x,y,z-.15],.036,.044,edge)
      b.box(x,t,.086,.119,.128,.133,ink)
    }
    top(b,0,y-drop-.014,w-.14,z-.102,z-.189,ceramic)
    top(b,0,y-drop-.017,w-.24,.28,.22,milk)
  }
}

function ornamentalDoor(b,q) {
  const {type,door,wall,span:a,cap}=q
  const home=type==='house'
  const stone=marble(q), metal=surround(q)
  const edge=wall.modern?steel:brass
  for(const s of faces) {
    const x=s*a
    face(b,x,.0,.2,.27,.39,metal)
    face(b,x,.39,.21,.275,.062,edge)
    face(b,x,cap-.39,.203,.279,.102,edge)
    face(b,x,.505,.197,.09,cap-.98,metal)
    const lamp=home?2.17:2.54
    b.box(x,lamp,.194,.176,.735,.075,metal)
    face(b,x,lamp-.265,.238,.101,.523,milk)
    face(b,x,lamp+.208,.244,.129,.021,ink)
  }
  shelf(b,0,cap-.275,2*a+.362,.066,.03,.233,edge)
  face(b,0,cap-.043,.227,2*a+.3,.037,edge)
  b.box(0,.038,.128,door+.23,.076,.205,stone)
  if(home) face(b,0,.11,.097,door-.061,.147,brass)
}

function fanlight(b,q) {
  const {above,lintel,span}=q
  if (!q.fan || above-lintel<.29) return
  const w=span*.88, h=(above-lintel)*.88
  const steps=span>2?14:9
  let last
  for(let j=0;j<=steps;j++) {
    const a=Math.PI*j/steps
    const u=Math.cos(a),v=Math.sin(a)
    const x=w*u,y=lintel+h*v
    const strip=[[x,y,.142],[x,y,.168],[x+.052*u,y+.052*v,.168]]
    if(last) {
      b.quad(last[0],strip[0],strip[1],last[1],ink)
      b.quad(last[1],strip[1],strip[2],last[2],j%3===1?gilded:brass)
    }
    last=strip
  }
  const y=lintel+h-.052
  b.quad([-.041,y,.183],[.041,y,.183],[.087,y+.185,.183],[-.087,y+.185,.183],brass)
}

function freightDetails(b,q) {
  // The shutter, its lifting eyes and the patched contact box for the
  // freight bell. A worn guard strip has lost its lower coat of paint.
  if(q.type==='bay') {
    for(const s of faces) {
      const x=s*q.door*.34
      b.box(x,.35,.139,.306,.055,.075,ink)
      face(b,x,.36,.181,.221,.021,steel)
      const base=s*(q.door*.5+.042)
      face(b,base,.021,.169,.118,.72,ink)
      for(let j=0;j<5;j++) {
        const y=.052+j*.135
        b.quad([base-.058,y,.176],[base+.058,y+.046,.176],
          [base+.058,y+.106,.176],[base-.058,y+.06,.176],j===0?burnished:brass)
      }
    }
  }
  if (q.w<q.door+1.07) return
  const x=-(q.door*.5+.354)
  jamb(b,x,.03,.046,1.25,.015,.089,lead)
  jamb(b,x,1.24,.27,.37,.0,.148,ink)
  face(b,x,1.255,.157,.235,.32,steel)
  face(b,x,1.31,.166,.139,.092,ink)
  face(b,x,1.321,.178,.072,.07,burnished)
  face(b,x,1.488,.167,.157,.052,brass)
  for(const y of [.205,1.18]) face(b,x,y,.098,.092,.046,steel)
}

function railings(b,q) {
  const {door,w,dx,lintel,sill,h,cover}=q
  const edge=q.seed%6===0?steel:brass
  const metal=surround(q)
  const a=w*.5-.16
  const l=dx-door*.5,r=dx+door*.5
  for (const s of faces) {
    const x=s*a
    face(b,x,.016,.18,.174,.231,ink)
    face(b,x,.25,.187,.182,.04,edge)
    face(b,x,.332,.184,.033,h-.533,edge)
    face(b,x,lintel-.164,.19,.169,.075,edge)
    face(b,dx+door*.5*s,.066,.155,.025,2.31,edge)
  }
  face(b,0,lintel+.023,.228,w-.24,.029,edge)
  face(b,0,h-.018,.247,w-.085,.022,edge)
  for(const [u,v] of [[-a,l],[r,a]]) {
    const len=v-u
    if (len<.25) continue
    const x=(u+v)*.5
    const n=Math.min(6,Math.max(1,Math.round(len/2.7)))
    face(b,x,sill-.024,.172,len,.019,edge)
    if (q.bead) face(b,x,.119,.132,len,.013,brass)
    for(let j=1;j<n;j++) jamb(b,u+len*j/n,sill,.059,lintel-sill,.061,.113,metal)
  }
  if(!cover) top(b,0,lintel-.026,w-.5,.21,.144,ceramic)
  b.box(dx,.03,.121,door+.06,.06,.184,edge)
}

export function detail(b,q) {
  if(q.cover) awning(b,q)
  if(q.type==='store') railings(b,q)
  else if(q.type==='house'||q.type==='lobby') ornamentalDoor(b,q)
  else if (q.type==='back'||q.type==='bay') {
    const freight=q.type==='bay'
    const t=Math.min(q.h-.36,freight?3.58:2.36)
    const metal=surround(q)
    face(b,0,.101,.137,q.door,.031,steel)
    face(b,0,1.007,.104,q.door-.12,.076,freight?lead:metal)
    if (freight) {
      b.box(0,t+.358,.105,1.35,.11,.183,ink)
      top(b,0,t+.296,1.24,.17,.063,ceramic)
    }
    for(const s of faces) face(b,s*(q.door*.5+.074),.168,.159,.028,t-.22,steel)
  }
}

// Brass pulls attach through both ends. Pair doors mirror the escutcheon.
export function fittings(b,q) {
  const {dx,door,type,pair}=q
  if (type==='bay'||type==='back') {
    freightDetails(b,q)
    if(type==='bay') return
  }
  const home=type==='house', lobby=type==='lobby', rear=type==='back'
  const metal=rear?steel:brass
  for(const s of pair?faces:[q.seed%2?1:-1]) {
    const x=dx+s*(pair?.162:door*.361)
    const z=home?.074:lobby?.108:.065
    const bottom=home?.794:.83, h=lobby?.65:home?.205:.39
    face(b,x,bottom-.092,z+.028,.102,h+.184,ink)
    for (const y of [bottom,bottom+h]) {
      b.box(x,y,z+.051,.061,.058,.093,metal)
    }
    jamb(b,x,bottom-.024,.044,h+.05,z+.082,z+.131,metal,burnished)
    face(b,x-.008,bottom,z+.136,.012,h,gilded)
  }
  if (home||lobby) {
    fanlight(b,q)
    const x=door*.5+.212
    b.box(x,1.296,.154,.164,.418,.099,ink)
    face(b,x,1.215,.218,.114,.26,brass)
    for (let i=0;i<5;i++) face(b,x,1.24+i*.045,.224,.083,.011,shadow)
    face(b,x,1.137,.212,.078,.045,milk)
  }
  if ((lobby||type==='store'&&q.seed%4===1)&&q.f.street) {
    const w=door+.11
    const mat=lobby?{color:q.wall.district===1?0x224048:0x742f3d,kind:'cloth'}:ink
    // A mat is flush with the pavement, just under the metal threshold.
    top(b,dx,.012,w,.14,.703,mat)
    top(b,dx,.018,w-.063,.622,.649,lobby?brass:lead)
    top(b,dx,.018,w-.063,.29,.31,lobby?brass:lead)
  }
}
