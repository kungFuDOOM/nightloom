import { rng } from '../../batch.js'

// The two long benches, then the entrance and back windows. Leave gaps
// between specimens so light can reach the lower shelves.
const houses={
  Copley:{
    petals:[0xef4168,0xffb6ab], light:0xffae68, enamel:0x389399, lamp:'can',
    benches:[
      'fern cuttings orchid lamp palm - ivy',
      'ivy orchid lamp fern ivy jars palm',
      'orchid ivy door - jars', 'palm - fern jars orchid'
    ]
  },
  'Night owl':{
    petals:[0xb368ce,0xffdfb7], light:0xff9a70, enamel:0x896498, lamp:'lantern',
    benches:[
      'jars - lamp orchid ivy', 'palm ivy lamp jars orchid',
      'ivy jars door lamp palm', 'orchid - cuttings ivy jars'
    ]
  },
  'The Arbour':{
    petals:[0xff8f3d,0xffdf73], light:0xffbf75, enamel:0xb76936, lamp:'bulb',
    benches:[
      'ivy - fern lamp palm jars ivy', 'palm lamp fern ivy - orchid ivy',
      'fern - door ivy palm', 'ivy palm - jars fern'
    ]
  },
  'Back lot -2 0 3 north':{
    petals:[0xc4a1fa,0xffecdf], light:0xf99571, enamel:0xcf5145, lamp:'bar',
    benches:[
      'cuttings jars - palm lamp cuttings','jars - cuttings lamp orchid fern',
      'palm lamp door - cuttings','cuttings jars - ivy fern'
    ]
  }
}

const ink={color:0x30283e,glow:.33}
const gilt={color:0xfab257,glow:.66}
const leaf=(color,glow=.44)=>({kind:'leaf',color,glow})
const greens=[leaf(0x184550),leaf(0x24675e),leaf(0x308869),leaf(0x84ac50),leaf(0xe2cc60,.76)]
const clay={color:0x953f40,glow:.44}
const rose={color:0xf87a51,glow:.53}

// Small cut-paper shapes on separate depths between the backing and
// sash. Keep the front winding when a stem curls back on itself.
function bench(b,u,house,plant,hot,face) {
  function tri(a,c,d,paint) {
    if((c[0]-a[0])*(d[1]-a[1])>(c[1]-a[1])*(d[0]-a[0])) b.tri(a,c,d,paint)
    else b.tri(a,d,c,paint)
  }
  function stroke(x,y,r,t,w,z,paint) {
    const s=w*.5/Math.hypot(t-y,r-x),dx=(t-y)*s,dy=(x-r)*s
    b.quad([x+dx,y+dy,z],[r+dx,t+dy,z],[r-dx,t-dy,z],[x-dx,y-dy,z],paint)
  }
  // The fold is creased towards the light. The tips trail downslope.
  function blade(x,y,dx,dy,w,z,tone) {
    const k=w/Math.hypot(dx,dy),a=[x,y,z],tip=[x+dx,y+dy,z+.001]
    const m=x+dx*.49,n=y+dy*.57+Math.abs(dx)*.29
    const l=[m-dy*k-dx*.16,n+dx*k-dy*.16,z],r=[m+dy*k+dx*.106,n-dx*k+dy*.106,z],ridge=[m,n,z+.005]
    tri(a,l,ridge,greens[tone])
    tri(l,tip,ridge,greens[tone+1])
    tri(a,r,ridge,greens[tone-1])
    tri(r,tip,ridge,greens[tone])
  }
  function pot(x,y,w,h,tint) {
    b.quad([x-w*.36,y,.061],[x+w*.36,y,.061],[x+w*.48,y+h,.061],[x-w*.48,y+h,.061],tint)
    b.quad([x-w*.36,y,.063],[x-w*.1,y,.063],[x-w*.27,y+h,.063],[x-w*.48,y+h,.063],clay)
    stroke(x-w*.54,y+h,x+w*.54,y+h,.048,.066,rose)
    stroke(x-w*.5,y+h+.02,x+w*.22,y+h+.02,.015,.068,gilt)
    tri([x+w*.26,y+.024,.066],[x+w*.35,y+.029,.066],[x+w*.361,y+h-.034,.066],gilt)
    if(plant==='orchid'||plant==='fern') {
      // A tilted catalogue label on a little stake.
      const sign=plant==='fern'?-1:1
      stroke(x+.09*sign,y+h,x+.16*sign,y+h+.22,.013,.055,ink)
      stroke(x+.095*sign,y+h+.167,x+.217*sign,y+h+.191,.075,.058,{color:0xffdc9f,glow:.64})
      stroke(x+.119*sign,y+h+.168,x+.181*sign,y+h+.18,.012,.06,ink)
    }
  }
  function rosette(x,y,w,h,n) {
    for(let i=0;i<n;i++) {
      const a=i*2.39+u()*.36
      blade(x,y,Math.cos(a)*w*(.55+u()*.47),(.32+.7*u())*h,w*(.12+.12*u()),
        .033+i*.004,1+Math.floor(u()*(hot?3:2)))
    }
  }
  const x=(u()-.5)*.14,dir=u()<.5?1:-1
  const enamel={color:house.enamel,glow:.63}
  if(plant==='orchid') {
    const stalk=greens[1]
    let a=x,h=1.06
    // A spray bends under its own weight. Buds at the tip are still closed.
    for(let j=1;j<=8;j++) {
      const t=j/8,m=x+dir*(.94*t*t-.657*t),n=1.06+2.49*t-1.38*t*t
      stroke(a,h,m,n,.022,.032,stalk)
      a=m; h=n
      if(j<4)continue
      const w=.163-(j-4)*.022,y=h+(j%2?.028:-.045)
      const pink={color:house.petals[0],glow:.85}, blush={color:house.petals[1],glow:1.14}
      const at=(dx,dy,z=0)=>[m+w*dx,y+w*dy,.038+j*.002+z]
      const mid=at(0,0)
      for(const s of [-1,1]) {
        tri(mid,at(.44*s,.93),at(.93*s,.71),blush)
        tri(mid,at(.93*s,.71),at(.76*s,-.14),pink)
        tri(mid,at(.76*s,-.14),at(.13*s,-.63),pink)
      }
      tri(at(-.35,.23,.001),at(.3,.25,.001),at(.02,-.41,.001),gilt)
    }
    rosette(x,1.014,.4,.43,6)
    pot(x,.831,.43,.21,enamel)
  } else if(plant==='palm') {
    const h=1.83+.36*u()
    stroke(x,1,x+.12*dir,h,.029,.031,greens[1])
    for(let j=0;j<8;j++) {
      const a=j%2?1:-1,t=j/8,y=1.17+t*(h-1.17)
      blade(x+.12*dir*(y-1)/(h-1),y,a*(.24+.123*u()),.12+.24*u(),.074+.05*u(),.035+.003*j,1+j%3)
    }
    pot(x,.831,.377,.227,rose)
  } else if(plant==='fern') {
    const y=1.02
    for(const s of [-1,1,dir]) {
      const w=s*(.258+u()*.162),h=.42+.33*u()
      let a=x,c=y
      for(let j=1;j<=6;j++) {
        const t=j/6,r=x+w*t**1.61,q=y+h*(2.51*t-1.83*t*t)
        stroke(a,c,r,q,.012,.03,greens[1])
        for(const side of [-1,1]) {
          const size=side*(.128-.083*t)
          tri([a,c,.035],[r,q,.035],[r+size,q+.072-size*s*t,.035],greens[1+Math.floor(u()*3)])
        }
        a=r; c=q
      }
    }
    rosette(x,y,.359,.24,4)
    pot(x,.831,.59,.176,enamel)
  } else if(plant==='ivy') {
    const y=1.85+.287*u()
    for(const s of [-1,1]) {
      stroke(x+s*.162,y+.08,x+s*.031,2.69,.011,.029,ink)
      let a=x+s*.158,h=y+.129
      const n=3+Math.floor(u()*3)
      for(let j=0;j<n;j++) {
        const r=x+s*(.234+.049*Math.sin(j*2)),q=h-.13-.057*u()
        if(j<n-1) stroke(a,h,r,q,.018,.031,greens[1])
        blade(a,h,(j%2?-s:s)*(.091+.09*u()),-.15,.061,.033+.004*j,1+Math.floor(u()*3))
        a=r; h=q
      }
    }
    rosette(x,y+.13,.34,.24,5)
    pot(x,y,.349,.132,enamel)
  } else if(plant==='cuttings') {
    for(let j=-1;j<=1;j++) {
      const p=j*.277,y=.955+u()*.078
      rosette(p,y,.125,.14+.38*u(),4)
      pot(p,.831,.235,y-.831,j?rose:enamel)
    }
  } else if(plant==='jars') {
    for(const s of [-1,1]) {
      const y=1.084+u()*.215,a=x+s*.151
      stroke(a,.839,a,y,.18,.035,s>0?enamel:clay)
      stroke(a,y+.047,a,y+.107,.093,.035,s>0?enamel:clay)
      b.quad([a-.09,y,.035],[a+.09,y,.035],[a+.0465,y+.047,.035],[a-.0465,y+.047,.035],s>0?enamel:clay)
      stroke(a,.864,a,y-.08,.163,.036,s>0?greens[1]:ink)
      if(s!==dir) stroke(a,.986,a,1.042,.18,.038,rose)
      stroke(a-.049,y+.11,a+.049,y+.11,.03,.038,gilt)
      stroke(a-.062,.922,a-.062,y-.03,.025,.04,rose)
      if(s===dir) {
        stroke(a,y+.109,a+s*.117,y+.502,.016,.029,greens[1])
        blade(a+s*.087,y+.382,-s*.172,.126,.05,.034,2)
        blade(a+s*.108,y+.455,s*.107,.163,.056,.034,3)
      }
    }
  } else if(plant==='lamp') {
    const y=2.107+.095*u()
    stroke(x,y,x,2.71,.021,.035,ink)
    const light={color:0xffde8d,glow:2.19}
    if(house.lamp==='bar') {
      // A long propagation light over the latest batch.
      stroke(x-.353,y+.045,x+.353,y+.045,.093,.042,enamel)
      stroke(x-.314,y-.019,x+.314,y-.019,.049,.044,light)
      stroke(x-.357,y+.1,x+.341,y+.1,.023,.041,ink)
    } else if(house.lamp==='lantern') {
      stroke(x,y+.132,x,y-.126,.177,.042,light)
      stroke(x-.118,y+.132,x+.118,y+.132,.042,.046,enamel)
      stroke(x-.117,y-.126,x+.117,y-.126,.035,.046,enamel)
      stroke(x-.109,y+.121,x-.109,y-.12,.022,.046,ink)
      stroke(x+.109,y+.121,x+.109,y-.12,.022,.046,ink)
    } else if(house.lamp==='bulb') {
      stroke(x,y+.104,x,y+.014,.094,.042,ink)
      b.quad([x-.042,y-.142,.044],[x+.042,y-.142,.044],[x+.089,y-.054,.044],[x-.089,y-.054,.044],light)
      b.quad([x-.089,y-.054,.044],[x+.089,y-.054,.044],[x+.035,y+.013,.044],[x-.035,y+.013,.044],light)
    } else {
      b.quad([x-.217,y,.048],[x+.217,y,.048],[x+.082,y+.16,.048],[x-.082,y+.16,.048],enamel)
      tri([x-.225,y,.05],[x-.085,y+.16,.05],[x+.041,y+.16,.05],ink)
      stroke(x-.227,y,x+.227,y,.032,.052,gilt)
      tri([x-.068,y,.042],[x+.068,y,.042],[x,y-.142,.042],light)
      stroke(x,y-.018,x,y-.088,.103,.044,{color:0xffedb4,glow:2.57})
    }
    if(house.lamp==='bar') {
      for(const x of [-.208,.064,.255]) {
        tri([x,.94,.044],[x+.038,1.27,.044],[x+.096,1.292,.044],greens[3])
        tri([x,.931,.044],[x-.08,1.188,.044],[x-.035,1.081,.044],greens[2])
      }
      pot(0,.831,.733,.159,enamel)
      return
    }
    if(house.lamp!=='can'||face!==1) {
      rosette(x,1.062,.36,.372,5)
      pot(x,.831,.51,.232,enamel)
      return
    }
    // A little brass watering can with a loop handle.
    const body={color:0xdf8e38,glow:.61}
    stroke(x,.833,x,1.156,.354,.044,body)
    stroke(x-.092,.843,x-.106,1.156,.12,.046,clay)
    stroke(x+.108,.846,x+.103,1.146,.026,.048,gilt)
    stroke(x-.19,1.152,x+.19,1.152,.031,.05,gilt)
    stroke(x-.18,.853,x+.18,.853,.022,.05,ink)
    b.quad([x+.12,.872,.04],[x+.175,.848,.04],[x+.39,1.221,.04],[x+.371,1.237,.04],gilt)
    stroke(x+.334,1.25,x+.415,1.196,.045,.046,gilt)
    stroke(x-.139,1.102,x-.318,1.127,.034,.04,body)
    stroke(x-.318,1.127,x-.356,.994,.037,.04,body)
    stroke(x-.356,.994,x-.159,.898,.032,.04,body)
  }
}

// One room-length wash behind the sash, split at each pane so a lamp
// can throw different colours into neighbouring lights.
export function nursery(b,r,fine,face,depth,span,count=5) {
  const house=houses[r.id],row=house.benches[face].split(' ')
  // A change to a lot seed can add or remove a bay in the long walls.
  while(row.length<count)row.push('-')
  row.length=count
  const lamp=row.indexOf('lamp'),u=rng(r.seed+face*587)
  const yaw=[Math.PI*.5,-Math.PI*.5,0,Math.PI][face]
  const w=(span-.09)*.5
  const bays=row.map((plant,i)=>{
    const offset=i-lamp,hot=lamp<0?plant==='orchid':Math.abs(offset)<=1
    const x=(i-(row.length-1)*.5)*span
    const color=hot?(offset?0xf7a76d:house.light):i%3===1?0x486688:0x48727e
    const glass={kind:'glass',color,glow:hot?(offset?-.934:-1.26):.105,ao:.8+.3*u()}
    const under={kind:'glass',color:hot?0xaa5e58:0x36465e,glow:hot?.35:.12}
    return {x,hot,glass,under,plant,offset}
  })
  b.push(0,0,0,yaw)
  for(const {x,glass,under,plant} of bays) {
    if(plant==='door')continue
    const p=(a,h)=>[x+a,h,depth+.014]
    b.quad(p(-w,.79),p(w,.79),p(w,1.368),p(-w,1.277),under)
    b.quad(p(-w,1.277),p(w,1.368),p(w,2.705),p(-w,2.705),glass)
  }
  b.pop()
  fine(()=>{
    b.push(0,0,0,yaw)
    for(const {x,hot,glass,under,plant,offset} of bays) {
      if(plant==='door')continue
      b.push(x,0,depth)
      const p=(a,h,z=.021)=>[a,h,z]
      const top=hot?{kind:'glass',color:0xac5655,glow:-.7}:{...glass,color:0x94839f}
      const haze=hot?{kind:'glass',color:0xf8b577,glow:-1.06}:{kind:'glass',color:0x8392a9}
      b.quad(p(-w,2.389),p(w,2.476),p(w,2.699),p(-w,2.699),top)
      const h=1.26+.28*u()
      b.quad(p(-w,1.163),p(w,1.163),p(w,h+.131),p(-w,h),under)
      b.quad(p(-w,.808),p(w,.808),p(w,.851),p(-w,.851),ink)
      // The far bench shows through the gaps between leaves.
      const shade={color:hot?0x874751:0x273a51,glow:.23}
      const m=(u()-.5)*w,reach=1.21+.41*u()
      b.quad(p(-w,.852,.023),p(w,.852,.023),p(w,1.047,.023),p(-w,1.122,.023),shade)
      if(plant!=='lamp'&&plant!=='jars') for(let i=0;i<3;i++) {
        const a=(u()*2-1)*w,y=1.24+u()*(reach-1.1)
        const c=(m+a)*.5,d=(.971+y)*.5
        b.quad(p(m-.063,.971,.024),p(c+.073,d,.024),p(a,y,.024),p(c-.083,d,.024),shade)
      }
      if(plant==='lamp') {
        b.quad(p(-w,1.422,.025),p(w,1.45,.025),p(.148,2.047,.025),p(-.161,2.047,.025),haze)
      } else if(hot) {
        b.tri(p(-w,1.49,.025),p(w,1.49,.025),p(-Math.sign(offset)*w,1.91,.025),haze)
      } else {
        b.quad(p(-w,2.211,.026),p(w,2.301,.026),p(w,2.348,.026),p(-w,2.246,.026),{...glass,ao:.57})
      }
      bench(b,u,house,plant,hot,face)
      const gleam=hot?{color:0xffda9d,glow:.936}:{kind:'glass',color:0xabacc1,glow:.23}
      // Broken-edged, oblique reflections. A few trails on the cold glass.
      if(Math.abs(offset)>1&&u()<.41) {
        const y=1.462+u()*.425,d=.272+.185*u()
        b.tri(p(-w+.022,y,.076),p(w-.13,y+d,.076),p(w-.129,y+d+.035,.076),gleam)
        b.tri(p(.02,y+d*.57+.087,.076),p(w-.129,y+d+.062,.076),p(w-.223,y+d+.092,.076),haze)
      }
      if(u()<.47) {
        const y=1.995+.341*u()
        for(let j=0;j<3;j++) {
          const a=w-.036-.131*u(),h=y-.235*u(),r=.009+.009*u()
          b.quad(p(a,h-r,.077),p(a+r,h,.077),p(a,h+r*(1+u()*3),.077),p(a-r,h,.077),haze)
          b.tri(p(a-r,h,.078),p(a,h,.078),p(a-.004,h+r,.078),gleam)
        }
      }
      b.tri(p(w-.029,1.12,.082),p(w-.008,1.105,.082),p(w-.01,1.427+.91*u(),.082),haze)
      b.quad(p(-w,.791,.083),p(-w+.023,.791,.083),p(-w+.023,2.7,.083),p(-w,2.7,.083),ink)
      b.pop()
    }
    if(face===1&&lamp>0&&house.lamp!=='bar') {
      // A runner trained across a high wire droops into the lit room.
      b.push(0,0,depth)
      const left=bays[lamp-1].x-w
      const sag=.145+u()*.125
      const point=t=>[left+t*span*Math.min(2.92,count-lamp+.9),2.636-sag*Math.sin(t*Math.PI*2)**2,.071]
      for(let i=0;i<20;i++) {
        const [x,y,z]=point(i/20),[r,h]=point((i+1)/20)
        b.quad([x,y,z],[r,h,z],[r,h+.014,z],[x,y+.014,z],greens[0])
        if(i%6===3)continue
        const a=u()*.22+.097,d=u()>.5?-.098:.112
        const m=[x+d*.54+.041,y-a*.52,.073],n=[x+d*.56-.071,y-a*.37,.073]
        const tip=[x+d,y-a,.074]
        b.tri([x,y,z],tip,m,greens[1])
        b.tri([x,y,z],n,tip,greens[i%3+1])
      }
      b.pop()
    }
    b.pop()
  })
}
