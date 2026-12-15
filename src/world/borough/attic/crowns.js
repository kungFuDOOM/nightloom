import {rng} from '../../batch.js'
import {ink,mix,wire,stroke,sides,flat,panel,casing,iron,steel,black,brass,
  copper,glint,pearl,rust,cable} from './common.js'

// Around the furnace yards the stacks survived a conversion to apartments.
// Elsewhere a roof might still carry radio gear, a loft or a stair turret.
// Keep each skyline feature rooted in a corresponding room or chase.
export function crest(p,r,j) {
  if (j.type!=='shed') return
  const random=rng(j.seed ^ 0x3dca372)
  const m=r.m, works=m.type==='mill'||r.district==='slip'
  const high=m.top>73
  const score=random()
  let kind=score<(works?.331:.172)?'kiln':score<(high?.491:.359)?'rig':
    score<.624?'loft':score<.809?'gallery':'stairs'
  // Former waterfront brewery and the old radio school.
  if (p.k===-8 && p.n===3) {
    if (m.type==='arc') kind='kiln'
  }
  if (p.k===5 && p.n===14 && m.type==='suite') kind='rig'
  if (p.k===9 && p.n===13 && m.type==='arc') kind='kiln'
  if (kind==='loft' && m.type==='home' && m.seed%4!==0) kind='gallery'
  const t=random(), side=random()<.5?1:-1
  const form={kind,side,step:kind==='stairs'||kind==='gallery'||random()<.35}
  if (kind==='rig') {
    form.x=j.w*side*.121
    form.z=-j.d*.091
    form.h=high?10.17+random()*7.63:6.18+random()*4.67
    form.w=Math.min(j.d*.688,1.34+.081*form.h)
    form.d=form.w
    form.contact=form.w*.391
    j.mast=false
  } else if (kind==='kiln') {
    form.w=Math.min(j.w*.39,1.088+random()*.853)
    form.d=Math.min(j.d*.49,1.213+random()*.453)
    form.x=side*(j.w*.5-form.w*.59)
    form.z=-j.d*.143
    form.h=(works?4.46:2.42)+random()**2*(works?6.19:4.38)
    form.round=works && t>.52
    form.contact=form.w*.8
    j.mast=false
  } else {
    form.x=0
    form.z=0
    form.w=j.w*(.63+t*.244)
    form.d=j.d*(.44+random()*.24)
    form.h=.88+random()*.763
    if (kind==='loft'||kind==='gallery') j.mast=false
  }
  j.crest=form
}

const beacon={kind:'light',color:0xff552e,glow:-3.24}
const enamel=ink(0xab5343,'paint')
const enamelWhite=ink(0xcbad9a,'paint')

function radio(b,j,q,range) {
  const h=q.h,u=q.w*.5,y=h*.751
  const caseWidth=q.contact, z=caseWidth*.5
  const at=(i,t)=>{
    const s=i%3,taper=u*(1-.862*t)
    return [s===2?0:s===1?taper:-taper,y*t,taper*(s===2?-1:.767)]
  }
  if (range===Infinity) {
    for (let k=0; k<3;k++) wire(b,at(k,0),at(k,1),.179,iron)
    wire(b,[0,y-.108,0],[0,h,0],.178,steel)
    casing(b,0,-.183,0,caseWidth,1.912,caseWidth,iron,steel)
    b.box(0,h,0,.391,.342,.394,beacon)
  } else if (range===430) {
    // A few large diagonals survive as an irregular rhythm in silhouette.
    for (let k=0; k<3;k++) {
      stroke(b,at(k,.026),at(k+1,.624),0,0,.139,iron)
      stroke(b,at(k,.624),at(k+1,.026),.142,0,0,iron)
    }
    for (const s of sides) panel(b,s*.363,y-.797,0,.263,1.51,enamelWhite)
    wire(b,[-.872,y-.82,0],[.872,y-.82,0],.145,enamel)
  } else if (range===240) {
    for (let k=0; k<3;k++) {
      for (let i=0; i<4; i++) {
        stroke(b,at(k,i/4),at(k+1,i/4),0,.134,0,steel)
        const s=i%2
        stroke(b,at(k+s,i/4),at(k+1-s,(i+1)/4),.096,0,.064,steel)
      }
    }
    for (const s of sides) {
      const x=s*j.w*.416-q.x,z=j.d*.39-q.z
      wire(b,[x,j.rise*.09,z],[0,h*.632,0],.048,cable)
      wire(b,[s*.41,y-.37,0],[s*.41,y-1.338,0],.251,enamelWhite)
    }
    wire(b,[-1.123,h-.61,0],[1.123,h-.61,0],.103,steel)
    wire(b,[0,y+.191,0],[0,h*.871,0],.211,enamel)
    wire(b,[0,1.694,0],[0,y,0],.157,cable)
  } else if (range===135) {
    const legs=j.rise?j.rise-.078:-.07
    for (let k=0;k<3;k++) {
      const p=at(k,0)
      b.box(p[0],(legs+.223)*.5,p[2],.434,.223-legs,.437,iron)
      const v=at(k,.633)
      b.beam(p,v,.139,.132,steel)
      b.beam(v,at(k,1),.116,.113,enamel)
    }
    b.rod([0,y-.42,0],[0,h-.014,0],.082,steel,6,.069,false)
    for (const s of sides) {
      b.box(s*.364,y-.777,0,.212,1.45,.227,enamelWhite)
      b.box(s*.364,y-.566,0,.236,.314,.239,enamel)
      wire(b,[s*1.028,h-1.1,0],[s*1.028,h-.172,0],.056,iron)
    }
    b.box(0,y-.04,0,.481,.175,.493,iron)
    wire(b,[0,-.12,-j.d*.331],[0,y-.412,0],.046,cable)
    for (const s of sides) panel(b,0,.974,s*(z+.018),caseWidth-.121,1.338,steel)
    b.box(0,1.692,0,caseWidth+.145,.119,caseWidth+.14,iron)
  } else if (range===68) {
    for (let k=0;k<3;k++) {
      for (let i=0;i<4;i++) {
        const s=i%2
        stroke(b,at(k+1-s,i/4),at(k+s,(i+1)/4),.051,0,.071,iron)
      }
      const p=at(k,0)
      b.box(p[0],.243,p[2],.232,.103,.229,brass)
    }
    for (const s of sides) b.box(0,y+.471*s,0,.248,.104,.269,copper)
    for (const s of sides) {
      wire(b,[s*.147,1.673,.061],[s*.097,y*.816,.047],.067,cable)
      panel(b,0,1.32,s*(z+.036),caseWidth*.571,.356,black)
      for(let i=0;i<5;i++) panel(b,0,1.194+i*.064,s*(z+.047),caseWidth*.548,.029,iron)
      panel(b,0,.697,s*(z+.03),.36,.168,enamel)
      panel(b,-.031,.697,s*(z+.044),.161,.038,enamelWhite)
    }
  } else if (range===40) {
    for (const s of sides) {
      b.box(.34*caseWidth,.882,s*(z+.042),.041,.189,.048,brass)
      for (const y of [.351,.969,1.559]) b.box(-.413*caseWidth,y,s*(z+.029),.059,.119,.044,iron)
    }
    for (let k=2;k<y-.712;k+=1.176) b.box(0,k,.029,.348,.057,.177,rust)
  }
}

function flue(b,r,j,q,range) {
  const {w,d,h}=q, top=h-.17, z=d*.5
  const tone=ink(mix(r.m.color,0x904f42,.64),'brick')
  const edge=ink(mix(r.m.cornice,0x9b725c,.53),'stone')
  const base=ink(mix(r.m.accent,0x534650,.49))
  if (range===Infinity) {
    if (q.round) {
      b.rod([0,-.153,0],[0,h,0],w*.548,tone,8,w*.363,false)
      casing(b,0,-.17,0,w+.136,1.218,d,base)
    } else {
      casing(b,0,-.109,0,w,h+.109,d,tone,black)
      casing(b,0,-.119,0,w+.276,h*.396,d+.25,tone,base)
    }
  } else if (range===430) {
    if (q.round) {
      b.rod([0,top-.071,0],[0,h+.073,0],w*.449,edge,8,w*.403,false)
    } else {
      casing(b,0,top-.143,0,w+.239,.346,d+.203,edge,black)
    }
  } else if (range===240) {
    if (q.round) {
      b.rod([0,h-.484,0],[0,h-.298,0],w*.401,iron,7,w*.401,false)
    } else {
      for (const s of sides) {
        const t=h*(s>0?.268:.148)
        b.rod([s*w*.217,h,0],[s*w*.217,h+t,0],w*.166,s>0?iron:enamel,6,w*.141,false)
        panel(b,0,top-.34,s*(z+.061),w+.066,.168,iron)
        panel(b,0,h*.39,s*(z+.127),w+.293,.143,base)
      }
    }
  } else if (range===135) {
    if (q.round) {
      for (let i=1;i<4;i++) {
        const y=h*(.18+i*.184), rad=w*(.574-y*.185/h)
        b.rod([0,y,0],[0,y+.103,0],rad,base,9,rad,false)
      }
      b.rod([0,h-.124,0],[0,h-.103,0],w*.376,black,8)
    } else {
      for (const s of sides) {
        const t=h*(s>0?.268:.148)
        b.rod([s*w*.217,h+t-.059,0],[s*w*.217,h+t,0],w*.144,black,6)
        b.rod([s*w*.217,h+t-.169,0],[s*w*.217,h+t-.054,0],w*.175,steel,6,w*.167,false)
        b.box(0,h*.61,-z*s,.356,.083,.147,steel)
      }
    }
    const heel=-j.h-j.rise*.643+.023
    const a=(j.w*.5-Math.abs(q.x)+.028)*q.side
    b.box(a,(heel+.334)*.5,0,.208,.334-heel,d+.084,tone)
    for (const s of sides) b.box(a,(heel+.256)*.5,s*(z+.081),.26,.256-heel,.118,edge)
  } else if (range===68) {
    const height=h*.629
    for (const s of sides) {
      wire(b,[s*.222,0,-z-.177],[s*.222,height,-z-.177],.061,steel)
      b.box(0,s<0?.166:height,-z-.115,.557,.078,.226,iron)
    }
    for (let y=.163; y<height; y+=.365) panel(b,0,y,-z-.174,.493,.047,iron)
    if (q.round) {
      for (const s of sides) wire(b,[s*.664,.046,0],[0,h*.794,0],.034,iron)
    }
  } else {
    for (const s of sides) {
      const a=(j.w*.5-Math.abs(q.x)+.073)*q.side
      b.box(a,-1.186,s*z,.194,.098,.267,copper)
      b.box(a,-1.104,s*z,.115,.093,.176,brass)
    }
  }
}

function clerestory(b,r,j,q,range) {
  const {w,h,d}=q, x=w*.5,z=d*.5
  const copper=ink(mix(r.m.accent,0x549081,.47),'zinc')
  const wall=ink(mix(r.m.cornice,0x6e5f62,.354),'stone')
  const pane={color:j.seed%2?0xf1a968:0xbc8982,kind:'glass',glow:-1.156}
  const k=h*.517
  if (range===Infinity) {
    for (const s of sides) {
      const y=s<0?j.rise-.109:-.13
      panel(b,0,(k+y)*.5,z*s,w,k-y,wall)
      b.quad([-x,k,z*s],[x,k,z*s],[x,h,0],[-x,h,0],copper)
      b.push(0,0,0,s*Math.PI*.5)
      panel(b,0,(k+j.rise-.097)*.5,x,d,k-j.rise+.097,wall)
      b.tri([-z,k,x],[z,k,x],[0,h,x],copper)
      b.pop()
    }
    for (const s of sides) panel(b,0,k*.464,s*(z+.071),w-.146,k*.674,pane)
    flat(b,0,h+.064,0,w+.187,.176,steel)
  } else if (range===240) {
    for (const s of sides) panel(b,0,k-.011,s*(z+.092),w+.206,.125,iron)
    panel(b,0,h+.029,0,w+.181,.128,steel)
  } else if (range===135) {
    const n=Math.ceil(w/.756)
    for (const s of sides) {
      for (let i=1;i<n;i++) {
        const a=w*(i/n-.5)
        panel(b,a,k*.491,s*(z+.104),.096,k-.089,iron)
        stroke(b,[a,h+.037,0],[a,k+.047,z*s],.044,0,0,steel)
      }
      b.box(0,.049,s*z,w+.113,.095,.157,copper)
    }
  }
}

function stair(b,j,q,range) {
  const side=q.side
  const x=j.w*.5, lo=-j.d*.39, hi=j.d*.28
  const deep=s=>j.h+j.rise*(.5-s/j.d)+.137
  const high=deep(hi)
  const n=Math.ceil(high/.219), tread=(hi-lo)/n
  const p=(a,t,rise=0)=>[side*(x+a),high*t+rise,lo+(hi-lo)*t]
  if (range===430) {
    stroke(b,p(.59,.124/high),p(.59,1),0,.248,0,iron)
    stroke(b,p(.59,0,.942),p(.59,1,.942),0,.115,0,iron)
  } else if (range===240) {
    b.quad(p(.037,0),p(.037,1),p(.597,1),p(.597,0),steel)
    for (const t of [0,.494,1]) wire(b,p(.581,t),p(.581,t,.956),.086,iron)
    if (q.kind!=='gallery') for (const s of sides) {
      const z=s*j.d*.424
      panel(b,0,deep(z)+.458,z,j.w,.104,iron)
      for (const v of [-.48,0,.48]) panel(b,v*j.w,deep(z)+.228,z,.067,.57,iron)
    }
  } else if (range===135) {
    for (let i=1;i<=n;i++) {
      const a=p(.314,i/n)
      flat(b,a[0],a[1]+.032,a[2]-tread*.5,.593,tread+.002,steel)
      panel(b,a[0],a[1]+.032-high/(2*n),a[2]-tread,.593,high/n,iron)
    }
    casing(b,side*(x+.317),0,lo,.717,.119,.44,iron,steel)
    wire(b,p(.073,.054/high),p(.073,1),.107,iron)
    wire(b,p(.588,0,.436),p(.588,1,.436),.047,rust)
    if (q.kind!=='gallery') for (const s of sides) {
      const z=s*j.d*.424,y=deep(z)
      for (const v of [-.48,0,.48]) stroke(b,[v*j.w,y-.081,z],[v*j.w,y+.493,z],0,0,.064,iron)
    }
  } else if (range===68) {
    b.beam(p(.596,0,.933),p(.596,1,.933),.074,.061,steel)
    for (const t of [.181,.35,.671,.824]) wire(b,p(.591,t),p(.591,t,.941),.042,iron)
    b.box(side*(x+.271),high-.014,hi+.173,.65,.079,.384,iron)
    const end=[side*(x+.581),high+.946,hi+.35]
    wire(b,p(.581,1,.948),end,.077,steel)
    wire(b,end,[end[0],high,hi+.35],.074,iron)
  } else if (range===40) {
    const hook=side*(x+.591)
    for (let k=0;k<n;k++) {
      const a=p(.314,(k+1)/n)
      flat(b,a[0],a[1]+.041,a[2]-tread*.736,.561,.029,k%4===0?brass:iron)
      const h=a[1]-.043, z=a[2]-tread*.718
      b.tri([hook,h,z],[hook,h,z+.076],[hook,h+.079,z],rust)
    }
    for (const z of [lo,hi+.156]) {
      const y=z===lo?.087:high+.014
      b.box(side*(x+.315),y,z,.62,.093,.107,steel)
      for (const a of [.087,.539]) flat(b,side*(x+a),y+.053,z,.037,.04,brass)
    }
  }
}

function gallery(b,j,q,range) {
  const x=j.w*.46,z=j.d*.417,h=2.24
  const y=s=>j.rise*(.5-s*.417)
  const cover=ink(j.seed%2?0x52776f:0xab5541,'cloth')
  if (range===Infinity) {
    for (const s of sides) {
      wire(b,[x*s,-.071,z],[x*s,h,z],.128,iron)
      wire(b,[x*s,j.rise,-z],[x*s,h+.368,-z],.128,iron)
    }
    b.quad([-x,h,z],[x,h,z],[x,h+.368,-z],[-x,h+.368,-z],cover)
    panel(b,0,h-.137,z,2*x,.296,cover)
    panel(b,0,h+.261,-z,2*x,.247,iron)
  } else if (range===240) {
    for (const s of sides) {
      const a=h+(s<0?.368:0)
      panel(b,0,a-.116,s*z+s*.041,x*2+.084,.156,iron)
      wire(b,[-x,y(s)+.859,z*s],[x,y(s)+.859,z*s],.067,iron)
      wire(b,[s*x,h,z],[s*x,h+.368,-z],.136,iron)
    }
  } else if (range===135) {
    for (const s of sides) {
      for (const v of sides) {
        wire(b,[s*x,y(v)+.857,z*v],[s*(x-.684),h+(v<0?.236:-.098),z*v],.088,iron)
      }
      b.box(0,y(s)+.129,s*z,x*2,.153,.201,copper)
    }
    const n=Math.ceil(x*1.91)
    for (let i=0;i<n;i++) {
      const u=x*(i*2/n-1)
      stroke(b,[u,h+.028,z],[u,h+.381,-z],.067,0,0,glint)
      panel(b,u,h-.143,z+.073,.059,.263,glint)
    }
    const lamps=j.seed%3?pearl:beacon
    for (const s of sides) {
      const u=x*.541*s
      wire(b,[u,h,z],[u,h-.571,z],.03,cable)
      panel(b,u,h-.532,z,.245,.269,lamps)
    }
  } else if (range===68) {
    for (const s of sides) {
      b.box(0,y(s)+.308,s*z,x*1.813,.295,.343,ink(0x86513f,'wood'))
      const u=x*.541*s
      b.rod([u,h-.668,z],[u,h-.411,z],.123,j.seed%3?pearl:enamel,7,.117,false)
      for (let k=-4;k<=4;k++) {
        const u=x*k*.213
        wire(b,[u,y(s)+.214,z*s+.066],[u,y(s)+.846,z*s+.036],.039,iron)
      }
    }
  } else if (range===40) {
    for (const s of sides) {
      const u=x*.541*s
      for (const t of [.394,.681]) b.rod([u,h-t-.019,z],[u,h-t+.018,z],.131,brass,7)
      const a=z*s
      b.box(0,y(s)+.457,a,1.848*x,.053,.378,copper)
      for (let i=-3;i<=3;i++) {
        const t=i*x*.267
        b.box(t,y(s)+.33,a,.037,.336,.364,iron)
        panel(b,t,y(s)+.396,a+s*.188,.024,.027,brass)
      }
    }
  }
}

export function roofline(b,r,j,range) {
  const q=j.crest
  if (!q) return
  const height=j.h+(q.contact?j.rise*(.5-q.z/j.d):0)
  b.push(q.x,height,q.z)
  if (q.kind==='rig') radio(b,j,q,range)
  else if (q.kind==='kiln') flue(b,r,j,q,range)
  else if (q.kind==='loft') clerestory(b,r,j,q,range)
  else if (q.kind==='gallery') gallery(b,j,q,range)
  b.pop()
  if (q.step) stair(b,j,q,range)
}
