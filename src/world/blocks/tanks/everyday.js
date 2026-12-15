import { ballgame } from './ballgame.js'
import { rng } from '../../batch.js'
import { Matrix4 } from 'three'

const dark={kind:'iron',color:0x322e3e}
const slate={kind:'zinc',color:0x676574}
const tin={kind:'zinc',color:0xb5a698}
const copper={kind:'iron',color:0xb06546}
const fern={kind:'paint',color:0x357166}
const ivory={kind:'paint',color:0xebcba1}
const amber={kind:'paint',color:0xe5a443}
const wood={kind:'wood',color:0x946348}
const clay={kind:'ceramic',color:0xa85339}
const sides=[-1,1]

function panel(b,x,y,z,w,h,coat) {
  const l=x-w*.5, r=l+w
  b.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],coat)
}

function rack(b,r,ctx,pending,x,z,yaw=0) {
  const c=Math.cos(yaw),s=Math.sin(yaw)
  return {
    draw(fn) {
      const paint=()=>{
        b.push(x,r.top,z,yaw)
        fn()
        b.pop()
      }
      if (pending) pending.push(paint)
      else paint()
    },
    solid(dx,y,dz,w,h,d,radius=0) {
      ctx?.solid(r.x+x+dx*c+dz*s,r.top+y,r.z+z+dz*c-dx*s,w,h,d,
        {tag:'prop',grip:false,r:radius,yaw})
    }
  }
}

// A low row of opening panes, catches at the transom and wiped glass.
function clerestory(b,slot) {
  const x=slot.w-.11, z=slot.d-.10, bays=Math.floor(2*x/1.16), span=2*x/bays
  for (const s of sides) {
    b.push(0,0,0,s>0?0:Math.PI)
    const p=(u,t)=>[u,1.275+1.02*t,z+(.14-z)*t+.026]
    for (let j=0;j<bays;j++) {
      const l=j*span-x+.067, r=l+span-.134, c=(l+r)*.5
      b.quad(p(l,.591),p(r,.591),p(r,.626),p(l,.626),dark)
      b.quad(p(l,.634),p(r,.634),p(r,.648),p(l,.648),slate)
      if ((j+s+4)%3===0) {
        const gleam={kind:'glass',color:0xb3a7b2}
        b.quad(p(l+.073,.127),p(l+.142,.127),p(c+.235,.541),p(c+.123,.541),gleam)
        b.quad(p(l+.184,.129),p(l+.218,.129),p(c+.294,.479),p(c+.233,.479),gleam)
      }
      panel(b,c,.36,z+.109,.053,.531,dark)
      panel(b,l,.06,z+.036,.061,.16,slate)
      panel(b,l,.122,z+.067,.033,.051,tin)
      panel(b,c,.284,z+.033,r-l,.048,dark)
      panel(b,c,.935,z+.035,r-l,.066,tin)
      panel(b,c,1.188,z+.102,.211,.054,dark)
      panel(b,l+.107,.993,z+.047,.038,.107,copper)
      if (j%3!==1) continue
      b.tri([l,.037,z+.064],[l+.083,.273,z+.064],[l-.016,.273,z+.064],dark)
      panel(b,c,.609,z+.106,(r-l)*.856,.029,ivory)
    }
    b.pop()
    b.push(s*x,0,0,s*Math.PI*.5)
    panel(b,0,1.257,.035,1.061,.452,dark)
    for (let j=0;j<4;j++) panel(b,0,1.286+j*.099,.067,.987,.054,slate)
    for (const h of [.216,1.063]) panel(b,0,h,.04,2*z,.044,dark)
    for (const t of [-1,0,1]) {
      panel(b,t*z*.674,.194,.036,.051,.916,tin)
      panel(b,t*z*.674,.855,.068,.054,.052,copper)
    }
    b.pop()
  }
}

function cooling(b,slot,paired) {
  const x=slot.w-.105,z=slot.d-.1,h=slot.height-.355
  for (const s of sides) {
    b.push(0,0,0,s>0?0:Math.PI)
    const face=z+.036
    for (const t of sides) {
      panel(b,t*(x-.074),.307,face,.07,h-.125,slate)
      panel(b,t*(x-.074),h+.046,face+.033,.092,.054,tin)
    }
    if (paired) {
      panel(b,.581*x,.589,face,.473*x,.417,dark)
      for (let j=0;j<4;j++) panel(b,.581*x,.616+j*.099,face+.042,.419*x,.052,slate)
      panel(b,-x*.521,.73,face-.009,.427,.206,ivory)
      panel(b,-x*.574,.765,face+.022,.217,.057,amber)
      panel(b,-x*.503,.847,face+.022,.277,.033,slate)
      // Clamped structural joints on both halves of the lid.
      for (const t of sides) {
        const c=.548*x,h1=h+.412
        b.quad([c-.446,h1,t*.562+.045],[c+.446,h1,t*.562+.045],
          [c+.446,h1,t*.562-.045],[c-.446,h1,t*.562-.045],slate)
      }
    } else {
      for (const t of sides) panel(b,x*t*.417,.488,z+.153,.034,h*.624,dark)
      panel(b,x*.714,1.15,face,.392,.224,dark)
      panel(b,x*.714,1.185,face+.041,.335,.148,ivory)
      panel(b,x*.731,1.23,face+.075,.182,.047,amber)
      panel(b,x*.7,.37,face,.427,.053,slate)
      const cx=.484*x, y=h+.423, r=Math.min(.44*x,.76*z)
      for (let j=0;j<16;j++) {
        const p=(k,w)=>[cx+w*Math.sin(k*Math.PI/8),y,w*Math.cos(k*Math.PI/8)]
        for (const q of [.475,.782]) {
          const w=r*q
          b.quad(p(j,w-.023),p(j,w+.023),p(j+1,w+.023),p(j+1,w-.023),slate)
        }
      }
    }
    b.pop()
    b.push(x*s,0,0,s*Math.PI*.5)
    const lo=paired ? .494 : .327
    for (let j=-2;j<=2;j++) {
      const x=j*z*.331
      panel(b,x,lo-.056,.041,.057,.047,dark)
      panel(b,x,h+.153,.039,.056,.043,tin)
    }
    for (const t of sides) {
      panel(b,z*.901*t,.381,.045,.056,h-.233,slate)
      panel(b,z*.872*t,lo,.071,.095,.102,tin)
    }
    if (paired) {
      for (let i=0;i<4;i++) panel(b,0,.666+i*h*.142,.124,1.548,.053,dark)
      panel(b,-.4,.457,.032,.414,.199,amber)
      panel(b,-.4,.511,.069,.302,.033,dark)
    } else {
      for (let i=-3;i<=3;i++) panel(b,0,.903+i*.127,.124,1.673,.039,dark)
      panel(b,-.551,1.458,.033,.443,.148,copper)
      panel(b,-.551,1.507,.069,.353,.043,tin)
    }
    for (const x of [-.846,.781]) {
      for (const y of [.391,h+.174]) b.rod([x,y,.051],[x,y,.098],.032,dark,5)
    }
    b.pop()
  }
}

function pots(b,slot) {
  const h=slot.height-.54
  for (let j=0;j<4;j++) {
    b.push(0,0,0,j*Math.PI*.5)
    const x=j%2 ? .37 : .785, z=j%2 ? .785 : .37
    panel(b,0,h-.156,z+.034,2*x,.097,dark)
    panel(b,0,.105,z+.032,2*x,.089,slate)
    for (const s of sides) {
      panel(b,s*(x-.072),.214,z+.035,.056,h-.371,copper)
      panel(b,s*(x-.072),h-.349,z+.062,.093,.168,slate)
    }
    b.pop()
  }
  for (const x of [-.54,0,.54]) {
    b.rod([x,h+.109,0],[x,h+.166,0],.247,dark,7,.232,false)
    b.rod([x,h+.351,0],[x,h+.394,0],.218,copper,7,.211,false)
  }
}

// Fold each leaf along its vein. Both faces catch the low light.
function sprig(b,x,y,z,size,seed) {
  const random=rng(seed)
  const greens=[0x3c6560,0x496c46,0x557b50,0x7c863f]
  for (let j=0;j<13;j++) {
    const a=j*2.398, c=Math.cos(a), s=Math.sin(a)
    const point=(h,r,t)=>[x+size*(r*c-t*s),y+size*h,z+size*(r*s+t*c)]
    const len=.27+random()*.28, tip=.16+random()*.75, w=.084+random()*.069
    const start=point(.015,.012,0), end=point(tip,len,0)
    const p=point(.63*tip+.053,.51*len,w), q=point(.63*tip+.03,.51*len,-w)
    const leaf={kind:'leaf',color:greens[j%4]}
    b.tri(start,p,end,leaf)
    b.tri(end,p,start,leaf)
    b.tri(start,end,q,leaf)
    b.tri(q,end,start,leaf)
  }
}

function blossom(b,x,y,z,h,color) {
  const p=(t,r,a=0)=>[x+.12*t+r*Math.sin(a),y+h*t+r*Math.cos(a),z+.059*t]
  b.rod(p(0,0),p(1,0),.012,fern,3,.012,false)
  for (let i=0;i<7;i++) {
    const a=i*.898,c=p(1,.077,a-.48),d=p(1,.134,a),e=p(1,.082,a+.53)
    b.quad(p(1,0),e,d,c,color)
    b.quad(p(1,0),c,d,e,color)
  }
  b.rod([x+.12,y+h,z+.027],[x+.12,y+h,z+.084],.046,wood,6)
}

function potting(b,site) {
  const {solid,draw}=site
  solid(0,.445,0,2.653,.89,.794)
  solid(0,.937,0,2.857,.13,.874)
  solid(0,1.822,-.291,2.537,1.713,.083)
  solid(-.397,1.151,.036,1.621,.333,.419)
  solid(.856,1.183,.068,.379,.387,.379,.19)
  solid(1.112,1.198,.068,.196,.244,.057)
  solid(.598,1.311,.068,.197,.38,.101)
  solid(.482,1.522,.068,.165,.103,.163)
  for (const x of [.71,.962]) solid(x,2.03,-.184,.125,.727,.082)
  draw(()=>{
    b.box(0,.444,0,2.653,.89,.794,fern)
    b.box(0,.937,0,2.857,.13,.874,wood)
    for (let j=-1;j<=1;j++) {
      panel(b,j*.855,.112,.429,.804,.683,dark)
      for (let k=-2;k<=2;k++) panel(b,j*.855+k*.148,.162,.458,.135,.591,
        {...fern,ao:k%2 ? .96 : 1.116})
      panel(b,j*.855,.571,.494,.292,.065,amber)
      b.box(j*1.211,1.789,-.291,.094,1.723,.088,wood)
    }
    for (let j=0;j<5;j++) b.box(0,1.157+j*.368,-.334,2.512,.051,.052,wood)
    for (let j=-5;j<=5;j++) if (j) b.box(j*.201,1.822,-.266,.051,1.502,.04,wood)
    b.box(-.397,1.151,.036,1.621,.329,.419,clay)
    b.box(-.397,1.286,.036,1.683,.091,.459,{kind:'ceramic',color:0xda8857})
    b.box(-.397,1.337,.036,1.553,.04,.36,dark)
    for (let i=0;i<4;i++) {
      const x=-1.021+.39*i
      sprig(b,x,1.335,.044,.742,i+67)
      blossom(b,x,1.321,.091,[.815,1.144,.97,.713][i],i===0?clay:amber)
      b.box(x-.118,1.416,.188,.028,.21,.032,wood)
      panel(b,x-.118,1.466,.208,.148,.086,ivory)
      panel(b,x-.118,1.494,.224,.099,.029,fern)
    }
    // A short galvanized watering can and an enamel handle.
    b.rod([.856,1.01,.068],[.856,1.346,.068],.184,tin,9,.174)
    b.rod([.856,1.34,.068],[.856,1.377,.068],.179,slate,9,.142)
    b.rod([.684,1.098,.068],[.501,1.515,.068],.069,tin,6,.027)
    b.rod([.511,1.501,.068],[.462,1.561,.068],.046,slate,6,.091)
    for (const s of sides) b.box(1.105,1.202+s*.093,.068,.196,.042,.053,copper)
    b.box(1.191,1.198,.068,.05,.218,.057,copper)
    for (const x of [.71,.962]) {
      b.box(x,2.073,-.182,.043,.495,.058,wood)
      b.box(x,2.288,-.178,.086,.163,.092,copper)
      b.box(x,1.786,-.182,.137,.196,.049,tin)
    }
  })
}

function reading(b,{solid,draw}) {
  for (const x of [-.439,.439]) solid(x,.218,0,.071,.414,.795)
  solid(0,.439,0,.938,.106,.892)
  for (let j=0;j<4;j++) solid(0,.59+j*.205,-.42-j*.125,.958,.205,.177)
  solid(1.181,.326,-.15,.722,.606,.661)
  solid(1.176,.823,-.198,.53,.4,.297)
  solid(1.428,1.139,-.336,.123,.281,.056)
  solid(1.546,1.414,-.392,.121,.28,.071)
  draw(()=>ballgame(b))
}

function canvas(b) {
  // A little study of the view over the East River.
  const sky={kind:'paint',color:0xe58460}, haze={kind:'paint',color:0xb35659}
  const blue={kind:'paint',color:0x4b5069}
  panel(b,0,1.131,.108,1.213,.849,sky)
  panel(b,0,1.568,.128,1.211,.389,haze)
  b.rod([.256,1.615,.151],[.256,1.615,.166],.182,ivory,14)
  const u=rng(844)
  for (let i=0;i<16;i++) {
    const x=(i-7.5)*.074, h=.059+.218*u()+(i===3 ? .218 : 0)
    panel(b,x,1.347,.188,.071,h,i%3?blue:slate)
    if (i<5) panel(b,x,1.355+h,.195,.027,.066,blue)
    if (i%2) panel(b,x,1.369+h*.53,.211,.049,.019,amber)
  }
  panel(b,0,1.138,.218,1.207,.231,fern)
  for (let i=0;i<9;i++) {
    const w=.023+.087*u()
    panel(b,.246+u()*.218-.115,1.157+i*.021,.242,w,.011,i%2?amber:ivory)
  }
  panel(b,0,1.417,.246,1.217,.047,dark)
  for (const x of [-.302,.416]) {
    panel(b,x,1.283,.252,.073,.454,dark)
    panel(b,x,1.494,.271,.024,.157,haze)
  }
  let prev
  for (let i=0;i<19;i++) {
    const x=(i-9)*.066
    const h=x<-.302?1.727-(-.302-x)*.68:x>.416?1.727-(x-.416)*.79:1.472+1.961*(x-.057)**2
    const p=[x,h,.263]
    if (i%2===0) panel(b,x,1.447,.261,.009,h-1.441,dark)
    if (i) b.quad([prev[0],prev[1]-.022,.263],[x,h-.022,.263],p,prev,dark)
    prev=p
  }
}

function easel(b,{solid,draw}) {
  solid(0,1.546,.089,1.364,1.076,.217)
  solid(0,1.008,.044,1.49,.099,.323)
  solid(0,.432,-.089,1.004,.091,.096)
  for (const s of sides) solid(.473*s,.519,-.046,.167,1.038,.122)
  solid(0,.541,-.476,.121,1.082,.283)
  solid(0,2.202,-.058,.141,.342,.123)
  solid(-1.313,.238,-.028,.803,.476,.742)
  solid(-1.417,.604,-.065,.269,.254,.269,.134)
  solid(-1.058,.553,.162,.216,.192,.216,.108)
  draw(()=>{
    b.box(0,1.546,.042,1.363,1.034,.119,ivory)
    b.box(0,1.008,.044,1.49,.098,.323,wood)
    b.box(0,1.447,-.064,.116,1.849,.103,wood)
    b.box(0,2.128,.031,.212,.144,.243,wood)
    b.beam([0,0,-.596],[0,1.483,-.079],.096,.093,wood)
    for (const s of sides) {
      b.beam([.554*s,.009,-.061],[.295*s,1.934,-.055],.104,.11,wood)
      b.box(.589*s,1.539,-.047,.077,.979,.077,wood)
    }
    b.box(0,.432,-.089,1.004,.091,.096,wood)
    // The painted layers sit close to the board, including at grazing angles.
    b.push(new Matrix4().makeScale(1,1,.441).setPosition(0,0,.077))
    canvas(b)
    b.pop()
    b.box(-1.313,.238,-.028,.801,.477,.733,fern)
    b.box(-1.313,.418,-.028,.824,.072,.754,wood)
    panel(b,-1.313,.177,.364,.221,.158,amber)
    b.rod([-1.417,.479,-.065],[-1.417,.732,-.065],.135,tin,8,.128)
    b.rod([-1.058,.478,.162],[-1.058,.666,.162],.109,clay,8,.109)
    for (let i=-2;i<=2;i++) {
      const x=-1.417+i*.09,h=1.114-Math.abs(i)*.102,z=-.065+.035*i
      b.rod([-1.417,.649,-.065],[x,h,z],.016,wood,4,.016,false)
      b.box(x,h,z,.051,.103,.037,i%2?amber:fern)
    }
    // A streaked drop cloth with a folded corner.
    const linen={kind:'cloth',color:0xa78977}
    b.quad([-.907,.032,.972],[.81,.032,.859],[.735,.032,-.69],[-1.063,.032,-.578],linen)
    b.tri([-.907,.064,.972],[-.627,.064,.941],[-.918,.064,.822],ivory)
    const u=rng(428)
    for (let i=0;i<31;i++) {
      const x=u()*1.495-.855,z=.327+u()*.436,w=u()*.07+.012
      b.tri([x,.064,z],[x+w,.064,z+.017],[x+w*u(),.064,z-u()*.131],
        [clay,ivory,fern,amber,dark][i%5])
    }
  })
}

function greenhouse(b,r,{draw,solid}) {
  const z=2.718+rng(r.seed+884)()*1.46, bays=Math.round(z*1.78), span=2*z/bays
  const t=r.id==='Copley'?1:-1
  for (const s of sides) solid(s*2.852,1.454,-s*(z-.21),.136,2.91,.136,.068)
  draw(()=>{
    for (const s of sides) {
      b.push(s*2.71,0,0,s*Math.PI*.5)
      const x=z-.21, lead={kind:'zinc',color:0x797875}
      b.rod([x,.04,.142],[x,2.903,.142],.068,lead,7)
      for (const h of [.239,1.604,2.616]) {
        b.rod([x,h,.142],[x,h+.085,.142],.097,copper,7)
        panel(b,x,h+.014,.247,.045,.034,tin)
      }
      b.pop()
      b.push(0,0,0,s>0?0:Math.PI)
      const pitch=1.347
      for (let i=0;i<bays;i++) {
        const q=(i+.5)*span-z
        const p=(d,r)=>[d*2.71+.038,2.869+pitch*(1-d)+.069,q+span*r]
        b.quad(p(.917,-.423),p(.961,-.423),p(.961,-.476),p(.917,-.476),tin)
        if ((i+t+2)%2) {
          const color={kind:'glass',color:0x8795a1}
          b.quad(p(.138,.03),p(.437,-.207),p(.437,-.251),p(.138,-.063),color)
        }
      }
      b.pop()
    }
  })
}

function windowBox(b,{draw,solid}) {
  solid(0,.819,0,2.076,.327,.426)
  draw(()=>{
    b.box(0,.819,0,2.076,.318,.426,clay)
    b.box(0,.948,0,2.12,.104,.476,wood)
    b.box(0,.998,0,1.951,.051,.351,dark)
    for (let i=-2;i<=2;i++) {
      const x=i*.381
      sprig(b,x,.997,0,.53,535+i)
      if (i%2===0) blossom(b,x,1.006,.022,.424+.068*i,i===0?ivory:amber)
      panel(b,x,.681,.241,.056,.253,copper)
    }
  })
}

export function everyday(b,r,ctx,items,pending) {
  const citrus=r.id==='Citrus', copley=r.id==='Copley'
  if (!citrus && !copley && r.id!=='The copper bay' && r.id!=='Night owl') return
  const at=(x,z,yaw)=>rack(b,r,ctx,pending,x,z,yaw)
  if (copley) potting(b,at(4.046,3.96,Math.PI*.5))
  if (r.id==='Night owl') reading(b,at(-2.69,-3.532,-2.816))
  if (r.id==='The copper bay') easel(b,at(-2.36,-.87,.213))
  for (const slot of items) {
    const place=at(slot.x,slot.z)
    if (slot.height===2.869) {
      greenhouse(b,r,place)
      if (!copley) windowBox(b,at(slot.x-2.979,slot.z-.311,-Math.PI*.5))
    }
    if (citrus && Math.abs(slot.height-1.35)<.001) place.draw(()=>clerestory(b,slot))
    if ((citrus || copley) && slot.w>1 && slot.w<2.24 && slot.d>.8 && slot.d<1.266)
      place.draw(()=>cooling(b,slot,copley))
    if (slot.w===.96 && slot.d===.5) place.draw(()=>pots(b,slot))
  }
}
