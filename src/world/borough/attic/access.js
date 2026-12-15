import {rng} from '../../batch.js'
import {ink,mix,pick,sides,panel,flat,stroke,wire,casing,vent,pitch,iron,steel,black,brass,
  glint,rust,ember,pearl,copper,cable} from './common.js'
import {laundry} from './laundry.js'

// Roof aerials look almost impossibly thin against the sky. The shorter
// branch is the folded dipole. Behind it are the reflector and feed.
function aerial(b,j,range,x,y,z,high) {
  const random=rng(j.seed ^ 0x786a)
  const h=1.96+random()*(high?6.1:2.72)
  const boom=h-.54
  const angle=random()*Math.PI
  b.push(x,y,z,angle)
  if (range===240) {
    wire(b,[0,-.24,0],[0,h,0],high?.123:.069,iron)
  } else if (range===135) {
    if (high) {
      const light={color:0xfa4833,kind:'light',glow:-2.24}
      b.box(0,h,0,.146,.19,.146,light)
      for (const s of sides) {
        panel(b,s*.195,boom-.55,0,.168,1.145,ink(0xc1afa9,'paint'))
        panel(b,0,boom+.16*s,0,.612,.072,iron)
      }
    } else {
      wire(b,[-1.31,boom,0],[1.26,boom+.066,0],.062,steel)
      for (let i=0;i<6;i++) {
        const a=-1.25+i*.48, w=i===5?.83:.62-i*.043
        stroke(b,[a,boom+.033,-w],[a,boom+.033,w],0,.042,0,iron)
      }
    }
  } else if (range===68) {
    b.box(0,h*.23,0,.132,h*.59,.126,iron)
    b.box(0,.121,0,.461,.244,.319,steel)
    for (const s of sides) {
      wire(b,[s*.631,0,s*.367],[0,h*.54,0],.023,cable)
      if (high) {
        b.box(s*.19,boom-.53,-.08,.132,1.12,.13,steel)
        b.box(s*.19,boom-.52,.013,.13,.22,.05,copper)
      }
    }
    if (!high) {
      for (let i=0;i<6;i++) flat(b,-1.25+i*.48,boom+.039,0,.035,i===5?1.66:1.22-.086*i,steel)
      wire(b,[.78,boom-.41,0],[.78,boom+.44,0],.034,steel)
      wire(b,[1.2,boom-.42,0],[1.2,boom+.47,0],.034,steel)
    }
    wire(b,[0,.095,0],[-.3,.59,-.19],.035,cable)
    wire(b,[-.3,.59,-.19],[-.062,boom-.37,-.021],.027,cable)
  } else if (range===40) {
    for (const k of [.46,boom-.31,boom]) b.box(0,k,0,.146,.07,.134,brass)
    if (!high) {
      const a=boom-.116
      for (const s of sides) wire(b,[.41,a,s*.43],[.73,a,s*.43],.034,iron)
      wire(b,[.41,a,-.43],[.41,a,.43],.036,iron)
      wire(b,[.73,a,-.43],[.73,a,.43],.034,iron)
      wire(b,[0,a,0],[.41,a,0],.036,iron)
    }
  }
  b.pop()
}

function cap(b,j,style) {
  const a=j.w*.5+.154, t=j.d*.5+.154
  const edge=(x,z,y)=>[x,j.h+y+j.rise*(.5-z/j.d),z]
  b.quad(edge(-a,t,.076),edge(a,t,.076),edge(a,-t,.076),edge(-a,-t,.076),style)
  b.quad(edge(a,t,-.113),edge(-a,t,-.113),edge(-a,-t,-.113),edge(a,-t,-.113),iron)
  for (const s of sides) {
    b.quad(edge(-a,s*t,-.113),edge(a,s*t,-.113),edge(a,s*t,.076),edge(-a,s*t,.076),style)
    b.quad(edge(s*a,-t,-.113),edge(s*a,t,-.113),edge(s*a,t,.076),edge(s*a,-t,.076),style)
  }
}

function door(b,r,j,range,w,d) {
  const metal=j.mode==='shop'||j.mode==='plant'
  const publicEntry=j.crest?.kind==='gallery'||j.mode==='lobby'
  const random=rng(j.seed ^ 0xebb3)
  const skin=ink(mix(r.m.accent,pick(random,[0x3e737d,0x496859,0xaa4c41,0x46657b,0x805441]),.72),'paint')
  const lit=random()<.66
  const glass=lit?{color:0xf6ae6e,kind:'glass',glow:-.92}:ink(0x52465e,'glass')
  const frame=metal?iron:ink(r.m.cornice,'stone')
  const a=metal?.67:.562
  const louver=!publicEntry && (j.mode==='plant'||j.seed%4===0)
  const hood=publicEntry?ink(mix(r.m.accent,0xaa5439,.61),'cloth'):frame
  b.push(-w*.414,0,d)
  if (range===135) {
    panel(b,0,1.2,.038,2*a+.245,2.4,pitch)
    panel(b,0,1.181,.067,2*a,2.24,skin)
    panel(b,0,1.632,.091,1.32*a,.694,black)
    if (louver) {
      for (let k=0;k<6;k++) panel(b,0,1.361+k*.107,.116,a*1.216,.056,steel)
      panel(b,0,.729,.081,a*1.348,.099,iron)
    } else {
      panel(b,0,1.632,.116,1.19*a,.601,glass)
    }
    if (publicEntry) b.box(0,2.462,.077,2*a+.593,.093,.238,frame)
    else b.box(0,2.494,.18,2*a+.593,.125,.62,frame)
    if (publicEntry) {
      const x=a+.29
      b.quad([-x,2.553,.076],[x,2.553,.076],[x,2.365,.867],[-x,2.365,.867],hood)
      panel(b,0,2.307,.863,2*x,.143,hood)
      for (const s of sides) {
        b.tri([x*s,2.556,.073],[x*s,2.365,.867],[x*s,2.365,.073],hood)
        wire(b,[x*s,2.184,.048],[x*s,2.364,.835],.058,iron)
      }
    }
    panel(b,0,2.405,.17,.39,.112,lit?pearl:steel)
    casing(b,0,0,.23,2*a+.25,.134,.55,frame)
  } else if (range===68) {
    panel(b,0,.265,.084,a*1.95,.214,iron)
    if (louver) {
      panel(b,0,1.258,.11,1.484*a,.067,frame)
      for(let i=-2;i<=2;i++) {
        const x=i*.241*a
        b.quad([x,.69,.092],[x+.06,.69,.092],[x+.103,.767,.092],[x+.043,.767,.092],brass)
      }
    } else {
      if (!metal) panel(b,0,1.632,.131,.036,.629,iron)
      panel(b,0,metal?1.831:1.628,.133,1.24*a,.036,iron)
    }
    if (publicEntry) {
      for (let k=-3;k<=3;k++) {
        const x=(a+.238)*k*.313
        stroke(b,[x,2.593,.075],[x,2.379,.872],.081,0,0,glint)
        panel(b,x,2.309,.874,.082,.136,glint)
      }
    }
    for (const s of sides) {
      b.box((a+.076)*s,1.208,.071,.093,2.359,.132,frame)
      panel(b,s*.135,2.411,.188,.019,.123,iron)
      b.box(-a-.008,1.16+s*.75,.113,.061,.211,.078,brass)
    }
    b.box(a-.098,1.083,.112,.11,.258,.076,iron)
    b.box(a-.153,1.119,.155,.188,.04,.066,brass)
    b.box(0,2.398,.26,.383,.086,.172,lit?ember:steel)
    if (publicEntry) panel(b,0,2.251,.88,2*a+.578,.024,glint)
    else panel(b,0,2.484,.508,2*a+.46,.047,steel)
  } else if (range===40) {
    const x=a-.098
    panel(b,x,1.003,.159,.032,.042,black)
    b.box(x,1.116,.169,.052,.061,.05,steel)
    for (let k=0;k<8;k++) {
      const x=random()*1.71*a-.89*a
      const y=.278+.11*random()
      panel(b,x,y,.099,.016+random()*.127,.018+random()*.065,rust)
    }
    for (const s of sides) {
      panel(b,s*(a-.04),.291,.105,.03,.032,steel)
      b.beam([s*a,2.27,.09],[s*a,2.43,.376],.052,.054,iron)
    }
    if (lit) {
      panel(b,0,.146,.083,1.75*a,.019,pearl)
      flat(b,0,.139,.29,1.81*a,.32,ink(0xd39664,'stone',.94))
    }
    // A weathered instruction card, hand stamped and taped inside.
    if (!louver && random()<.56) {
      b.push(-.156,1.521,.159,.094)
      panel(b,0,0,0,.224,.26,ink(0xe3cdac,'paper'))
      panel(b,0,.078,.005,.187,.044,rust)
      panel(b,-.013,-.022,.005,.13,.022,iron)
      panel(b,-.033,-.071,.005,.09,.016,iron)
      b.pop()
    }
  }
  b.pop()
}

// Clerestory, vent banks, frosted lobby glazing. The rhythm and tint of
// the main facade continue up to the rooftop equipment.
function ribbon(b,r,j,range,w,d) {
  const {m}=r, random=rng(j.seed^0x3f29)
  const blades=j.mode==='plant'
  const wide=j.mode==='lobby'
  const sash=j.mode==='shop'
  const glass=ink(mix(m.accent,0x445974,.53),'glass')
  const lamp={color:pick(random,[0xe7a973,0xffb75d,0xe99979]),kind:'glass',glow:-.91}
  for (let i=0; i<4; i++) {
    const f=i%2?w:d
    const cx=i===0?w*.51:0
    const breadth=i===0?w*.645:(i%2?d:w)*(wide||sash?1.76:1.43)
    const a=blades?.81:wide?1.52:sash?.83:.57
    const y=blades?j.h-1.07:wide?1.66:sash?1.96:(j.h+j.rise)*.61
    const n=Math.round(breadth/(blades?1.37:wide?.98:.76))
    const frame=wide?steel:iron
    b.push(0,0,0,Math.PI*.5*i)
    b.push(cx,y,f)
    if (range===240) {
      panel(b,0,0,.04,breadth,a,black)
    } else if (range===135) {
      if (blades) {
        for (let k=-2; k<=2; k++) panel(b,0,.137*k,.078,breadth-.08,.071,steel)
      } else {
        for (let k=0;k<n;k++) {
          const x=(k+.5-n*.5)*breadth/n
          const lit=random()<(sash?.68:.39)
          panel(b,x,0,.072,breadth/n-.076,a-.097,lit?lamp:glass)
        }
      }
      panel(b,0,-a*.5,.084,breadth+.123,.093,frame)
    } else if (range===68) {
      panel(b,0,a*.5,.082,breadth+.112,.077,frame)
      if (!blades) panel(b,0,a*.195,.094,breadth,.049,frame)
      for (let k=1;k<n;k++) {
        panel(b,(k-n*.5)*breadth/n,0,.11,.045,a,frame)
      }
      flat(b,0,-a*.5+.02,.088,breadth+.12,.195,frame)
    } else if (range===40) {
      for (let k=0;k<(r.iron?0:6);k++) {
        const x=(random()-.5)*breadth*.878
        const l=.09+random()**2*.41
        b.tri([x,-a*.5,.011],[x+l*.19,-a*.5,.013],[x+.018,-a*.5-l,.012],
          ink(m.color,m.kind,.66))
      }
      if (!blades) {
        const x=breadth*(random()-.5)*.61
        const g=ink(0xc59f96,'glass')
        b.tri([x,a*.414,.098],[x+.144,a*.414,.098],[x-.18,-a*.3,.098],g)
        b.tri([x+.216,a*.414,.098],[x+.273,a*.414,.098],[x+.052,-a*.1,.098],g)
      }
    }
    b.pop()
    b.pop()
  }
}

function conduit(b,r,j,range,w,d) {
  const {h,rise}=j, k=h+rise, random=rng(j.seed^0x60a8)
  const housing=ink(pick(random,[0x6a7375,0x797580,0x86715f,0x95644e]))
  b.push(w-.146,0,-d-.115,Math.PI)
  if (range===135) {
    wire(b,[0,0,0],[0,k-.07,0],.128,steel)
  } else if (range===68) {
    b.box(0,k*.5,0,.135,k,.132,steel)
    for (const y of [.29,k-.435]) b.box(0,y,-.043,.19,.079,.212,iron)
    b.box(.062,.163,0,.223,.315,.224,iron)
    b.box(2*w-.34,k*.482,-.078,.059,k*.93,.056,iron)
    b.box(2*w-.34,1.127,-.023,.384,.536,.214,housing)
    panel(b,2*w-.34,1.215,.097,.233,.135,pitch)
  } else if (range===40) {
    const y=k*.4
    const x=2*w-.34
    b.box(0,y,0,.151,.077,.153,brass)
    panel(b,x,1.217,.107,.169,.077,ink(0xa0806a,'glass'))
    panel(b,x,1.217,.121,.032,.053,brass)
    panel(b,x,.963,.101,.178,.049,ink(0xd7ae81,'paper'))
    for (const s of sides) panel(b,x+s*.144,.952,.101,.026,.027,glint)
    wire(b,[x,.997,0],[x-.315,.648,-.067],.042,cable)
    wire(b,[x-.315,.648,-.067],[x-.547,.694,-.074],.046,cable)
    wire(b,[x-.547,.694,-.074],[x-.628,.963,-.084],.046,cable)
    b.box(x-.628,.988,-.066,.114,.131,.089,iron)
    const a=k-.491
    for (let k=0; k<(r.iron?0:7); k++) {
      const x=.02+random()*.251, run=.082+random()*.47
      b.tri([x,a,-.104],[x+.016+random()*.071,a,-.104],[x+.028,a-run,-.103],rust)
    }
  }
  b.pop()
}

function shed(b,r,j,range) {
  const {m}=r, w=j.w*.5, d=j.d*.5, {h,rise}=j
  const modern=j.mode==='plant'||j.mode==='lobby'
  const wall=ink(mix(m.color,m.cornice,modern?.35:.19),modern?'iron':m.kind)
  const rim=ink(mix(m.cornice,m.accent,.49),'zinc')
  if (range===Infinity) {
    flat(b,0,.037,0,j.w+1.071,j.d+1.078,r.shade)
    casing(b,0,0,0,j.w,h,j.d,wall,j.mode==='zinc'?steel:rim,rise)
    return
  }
  if (range===430) {
    cap(b,j,rim)
    return
  }
  if (range===135) {
    flat(b,0,.059,0,j.w+.248,j.d+.302,pitch)
    b.box(0,.126,0,j.w+.134,.243,j.d+.155,ink(mix(m.color,0x494656,.58),'stone'))
    panel(b,0,h-.217,d+.042,j.w,.139,iron)
    for (const s of sides) {
      panel(b,s*(w-.109),h*.5,d+.046,.213,h-.29,rim)
      panel(b,s*(w-.109),(h+rise)*.5,-d-.044,.213,h+rise-.29,rim)
    }
  } else if (range===68) {
    const count=Math.ceil(j.w/(modern?.61:.49))
    for (let i=1;i<count;i++) {
      const x=-w+i*j.w/count
      stroke(b,[x,h+.092,d+.029],[x,h+rise+.092,-d-.029],.041,.036,0,steel)
    }
    for (const s of sides) {
      b.push(0,0,0,s*Math.PI*.5)
      panel(b,0,.353,w+.019,j.d,.088,ink(m.cornice,'stone'))
      for (const end of sides) {
        const a=h+rise*(end===s?1:0)
        panel(b,end*(d-.119),a*.5,w+.036,.222,a-.224,rim)
      }
      b.pop()
    }
  } else if (range===40) {
    b.push(w*.53,0,d)
    vent(b,0,.729,.014,.733,.407,4)
    panel(b,0,.935,.043,.802,.047,glint)
    b.pop()
    for (const s of sides) {
      b.push(0,0,0,s*Math.PI*.5)
      const random=rng(j.seed+s*91)
      for (let k=0;k<17;k++) {
        const x=(random()-.5)*(j.d-.54), y=k%2?.21:h+rise*(.5+s*x/j.d)-.14
        const dy=(k%2?1:-1)*(.183+random()**2*.51)
        const tint=ink(mix(m.color,k%3?0x493944:0xe6b691,.36),m.kind)
        b.tri([x,y,w+.013],[x+.047+random()*.102,y,w+.013],[x+.044,y+dy,w+.013],tint)
      }
      b.pop()
    }
    for (let k=0;k<4;k++) panel(b,-w+.44+.28*k,h-.024,d+.167,.194,.029,brass)
  }
  door(b,r,j,range,w,d)
  ribbon(b,r,j,range,w,d)
  conduit(b,r,j,range,w,d)
  if (j.mast) aerial(b,j,range,w*.44,h+rise*.664+.099,-d*.327,m.top>72)
}

function stack(b,r,j,range) {
  const {m}=r, {w,d,h}=j, t=d*.5
  const color=ink(mix(m.color,0x944c3f,.37),'brick')
  const trim=ink(m.cornice,'stone')
  const random=rng(j.seed+5817)
  const p=pick(random,[0x91503b,0x915e55,0xa96242,0x88625d])
  const pots=w>1.66?3:2
  const r0=Math.min(.242,w/pots*.368)
  if (range===Infinity) {
    casing(b,0,0,0,w,h,d,color,iron)
    casing(b,0,h-.152,0,w+.215,.198,d+.211,trim,iron)
  } else if (range===135) {
    flat(b,0,.043,0,w+.686,d+.661,r.shade)
    casing(b,0,0,0,w+.226,.269,d+.219,pitch,iron)
    panel(b,0,h-.269,t+.043,w,.137,ink(mix(m.color,0x542d2f,.46),'brick'))
    for (let k=0; k<pots; k++) {
      const x=(k+.5-pots*.5)*w/pots
      const a=h+.41+.112*random()
      b.rod([x,h+.035,0],[x,a,0],r0,ink(p,'ceramic'),6,r0*.81,false)
      b.rod([x,a-.143,0],[x,a-.099,0],r0*.792,black,6)
    }
  } else if (range===68) {
    for (let k=0; k<pots; k++) {
      const x=(k+.5-pots*.5)*w/pots
      const a=h+.41+.112*random()
      b.rod([x,a-.095,0],[x,a+.011,0],r0*.984,ink(mix(p,0xe3a05e,.21),'ceramic'),8,r0*.922,false)
      b.rod([x,h+.039,0],[x,h+.127,0],r0*1.089,iron,8,r0*1.03,false)
    }
    for (const s of sides) {
      panel(b,0,.347,s*(t+.027),w,.087,steel)
      panel(b,0,h-.128,s*(t+.124),w+.196,.044,iron)
    }
  } else if (range===40) {
    for (let k=0; k<pots; k++) {
      const x=(k+.5-pots*.5)*w/pots
      const a=h+.41+.112*random()
      b.rod([x,a+.019,0],[x,a-.039,0],r0*.925,ink(p,'ceramic'),8,r0*.736,false)
    }
    for (const s of sides) {
      for (let i=0;i<(r.iron&&s===1?0:11);i++) {
        const x=(random()-.5)*w*.813
        b.tri([x,h-.163,s*(t+.01)],[x+.13,h-.163,s*(t+.01)],
          [x+.027,h-.321-random()**2*.51,s*(t+.01)],ink(0x6f4d4a,'brick'))
      }
    }
    b.box(0,h-.41,0,w+.093,.056,d+.104,iron)
  }
  if (j.mast) aerial(b,j,range,-w*.358,h-.1,t*.95,false)
}

export function access(b,r,j,range) {
  if (j.type==='shed') shed(b,r,j,range)
  else {
    b.push(j.shift??0,0,0)
    stack(b,r,j,range)
    b.pop()
    if (j.type==='wash') laundry(b,r,j,range)
  }
}
