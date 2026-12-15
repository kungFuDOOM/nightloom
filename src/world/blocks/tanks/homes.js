import { rng } from '../../batch.js'
import { nursery } from './nursery.js'

const dark={kind:'tar',color:0x252635}
const ink={kind:'iron',color:0x384052}
const herb={kind:'paint',color:0x35615a}
const stone={kind:'stone',color:0xc19e83}
const brass={kind:'iron',color:0xbf8957}
const cream={kind:'paint',color:0xe2c998}
const willow={kind:'wood',color:0x966552}
const warm={color:0xffac71,glow:-1.36}
const sides=[-1,1]

function front(b,x,y,z,w,h,paint) {
  const l=x-w*.5,r=l+w
  b.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],paint)
}

function conservatory(b,r,{solid,fine},coat) {
  const x=2.71,z=2.718+rng(r.seed+884)()*1.46, lintel=2.869, pitch=1.347
  const metal={kind:'paint',color:coat}
  const pane={kind:'glass',color:coat===0x336255?0x52817b:0x686079}
  const pitchTop=lintel+pitch, bays=Math.round(z*1.78), span=2*z/bays
  b.box(0,lintel*.5,0,x*2,lintel,z*2,metal)
  b.box(0,.324,0,x*2+.26,.674,z*2+.26,{kind:'brick',color:r.color})
  solid(x*2,z*2,lintel)
  for (let i=0;i<6;i++) {
    const w=2*x*(1-(i+.5)/6)-.59
    solid(Math.max(.21,w),z*2,lintel+pitch*(i+1)/6,lintel+pitch*i/6,0,0,{tag:'skylight'})
  }
  b.box(0,pitchTop,0,.225,.156,z*2+.439,metal)
  for (const s of sides) {
    b.push(0,0,0,s===1?0:Math.PI)
    const g=z+.066
    b.tri([-x,lintel,z],[x,lintel,z],[0,pitchTop,z],metal)
    b.quad([0,pitchTop,g],[x,lintel,g],[x,lintel,-g],[0,pitchTop,-g],pane)
    b.box(x,lintel,0,.297,.205,z*2+.334,metal)
    b.box(0,lintel,z,2*x+.199,.21,.276,metal)
    b.box(0,.682,z,2*x+.282,.121,.323,stone)
    b.box(x,.682,0,.307,.121,2*z+.228,stone)
    for (let i=0;i<bays;i++) {
      const t=(i+.5)*span-z
      b.beam([0,pitchTop+.012,-t-span*.5],[x+.082,lintel,-t-span*.5],.09,.094,metal)
    }
    b.beam([0,pitchTop+.012,z+.044],[x+.082,lintel,z+.044],.119,.113,metal)
    for (let j=-2;j<=2;j++) {
      if (j) {
        const p=(x,h=1.196-Math.abs(x)*.477)=>[x,2.979+h,z+.05]
        b.quad(p(j-.418,0),p(j+.418,0),p(j+.418),p(j-.418),pane)
      } else front(b,0,2.979,z+.05,.842,.992,pane)
    }
    if (s>0) {
      b.box(0,1.492,z+.105,1.208,2.62,.163,herb)
      front(b,0,.74,z+.221,.968,1.896,pane)
      b.box(0,.126,z+.192,1.39,.253,.72,stone)
      b.box(.484,1.299,z+.294,.129,.067,.118,brass)
    }
    b.pop()
    nursery(b,r,fine,s>0?0:1,x,span,bays)
    nursery(b,r,fine,s>0?2:3,z,1)
    fine(() => {
      const wear=rng(r.seed+158*s)
      b.push(0,0,0,s>0?0:Math.PI)
      if (s>0) {
        // A glazed enamel kick panel and a long brass strike plate.
        front(b,0,.332,z+.201,.978,.307,{...metal,ao:.68})
        front(b,0,.601,z+.214,.983,.024,brass)
        front(b,.493,1.118,z+.241,.101,.281,brass)
        front(b,.493,1.177,z+.246,.034,.056,ink)
        const p=(x,h)=>[x,h,z+.233]
        b.tri(p(-.469,1.281),p(.411,1.848),p(.403,1.926),{...pane,ao:1.51})
        b.tri(p(-.149,1.606),p(.44,2.038),p(.429,2.181),{...pane,ao:1.29})
      }
      for (const h of [1.689,2.376]) {
        b.box(0,h,z+.107,5.038,.067,.049,metal)
        if (s>0) front(b,0,h,z+.256,.976,.067,herb)
        b.box(x+.111,h,0,.054,.077,2*z,metal)
        const side=[x+.14,h+.029,z-.08]
        b.tri(side,[x+.14,h+.013,z-.08],[x+.14,h+.032,z-1.752],{...metal,ao:1.66})
      }
      b.beam([0,pitchTop+.025,z+.134],[x+.069,lintel,z+.134],.16,.149,metal)
      b.box(x*.54,lintel+pitch*.463+.061,0,.102,.092,2*z+.241,metal)
      let lastGlint=-2
      for (let i=0;i<bays;i++) {
        const t=(i+.5)*span-z
        const p=(t,a)=>[x*t+.012,pitchTop-pitch*t+.014,a]
        if (i-lastGlint>1 && wear()<.51) {
          lastGlint=i
          const lo=.57+.12*wear(),hi=.84+.089*wear()
          b.quad(p(lo,t+.34),p(hi,t-.137),p(hi,t-.321),p(lo,t+.32),{...pane,ao:1.38})
          b.tri(p(lo,t+.225),p(hi,t-.39),p(hi,t-.439),{...pane,ao:1.66})
        }
        const d=.14+wear()*.19
        b.tri(p(d,t+.46),p(.49,t+.37),p(.49,t-.37),{...pane,ao:.76+.336*wear()})
      }
      b.rod([0,pitchTop-.058,z],[0,pitchTop+.481,z],.082,brass,6,.047)
      b.sphere(0,pitchTop+.356,z,.135,.15,.135,brass,6,3)
      b.pop()
    })
  }
}

function laundry(b,r,{solid,fine}) {
  const u=rng(r.seed+97)
  const span=3.216
  for (const x of [-span,span]) {
    b.box(x,.141,0,.472,.296,.58,stone)
    b.rod([x,.154,0],[x,3.812,0],.07,ink,6,.053)
    b.box(x,3.63,0,.123,.125,.719,ink)
    solid(.171,.171,3.814,0,x,0,{tag:'pole',grip:false})
  }
  const line=x=>3.194+.44*(x/span)**2
  let p=[-span,line(-span),0]
  const colors=[0x6b7791,0xe6c8b2,0xd4864e,0x9e504a,0x484963,0x8db3ae]
  const start=Math.floor(u()*colors.length)
  for (let i=0;i<12;i++) {
    const x=span*((i+1)/6-1), next=[x,line(x),0]
    b.rod(p,next,.022,ink,3,.022,false)
    p=next
  }
  for (let i=0;i<5;i++) {
    const cx=(i-2)*1.17, w=.736+u()*.387, h=.591+u()*.431
    const cloth={kind:'cloth',color:colors[(i+start)%colors.length]}
    const drape=(u()-.14)*.43, twist=u()*1.61
    const pt=(k,y,delta=0)=>{
      const x=cx+w*(k/6-.5)
      const wave=.062*Math.cos(k*2.872+twist)
      return [x+.111*y,line(x)-h*y-wave*y*.44,y*drape+wave*(.24+y)+delta]
    }
    for (let k=0;k<6;k++) {
      const a=pt(k,1), c=pt(k+1,1), d=pt(k+1,0), e=pt(k,0)
      const style={...cloth,ao:.862+.116*(k%2)}
      b.quad(a,c,d,e,style)
      b.quad(e,d,c,a,style)
    }
    fine(() => {
      for (const x of [cx-w*.372,cx+w*.372]) b.box(x,line(x)+.046,-.01,.058,.196,.092,willow)
      if (i%2===0) for (let j=0;j<6;j++) for (const s of sides) {
        const q=(k,y)=>pt(k,y,s*.039)
        const a=q(j,.884), c=q(j+1,.884), d=q(j+1,.769), e=q(j,.769)
        b.quad(a,c,d,e,cream)
        b.quad(e,d,c,a,cream)
      }
    })
  }
  const x=-span+.863
  b.rod([x,.018,0],[x,.563,0],.342,willow,10,.494)
  solid(.951,.951,.583,0,x,0,{tag:'basket',r:.476,grip:false})
  fine(() => {
    for (let i=0;i<4;i++) {
      const r=.378+i*.035
      b.rod([x,.117+.131*i,0],[x,.14+.131*i,0],r,brass,10,r+.025,false)
    }
    for (let i=0;i<3;i++) {
      b.sphere(x+(i-1)*.22,.556,0,.174,.137,.293,
        {kind:'cloth',color:colors[(i+start+3)%colors.length]},7,4)
    }
  })
}

function loft(b,{solid,fine},coat) {
  const x=2.557,z=1.56,h=2.532
  const siding={kind:'wood',color:coat}
  b.box(0,h*.5,0,2*x,h,z*2,siding)
  b.box(0,.138,0,2*x+.184,.312,z*2+.147,ink)
  solid(x*2,z*2,h)
  for (let i=0;i<4;i++) {
    const d=z*2*(1-(i+.5)/4)-.56
    solid(2*x,Math.max(.2,d),h+(i+1)*.202,h+i*.202,0,0,{tag:'skylight'})
  }
  for (const s of sides) {
    b.push(0,0,0,s>0?0:Math.PI)
    const w=x+.241
    b.tri([x,h,z],[x,h,-z],[x,h+.808,0],siding)
    b.quad([-w,h-.081,z+.236],[w,h-.081,z+.236],[w,h+.829,0],[-w,h+.829,0],ink)
    b.box(0,h-.105,z+.209,w*2,.167,.159,stone)
    for (let j=0;j<3;j++) {
      const y=.452+j*.594
      b.box(-.654,y,z+.166,3.447,.108,.51,willow)
      for (let k=0;k<5;k++) {
        const cx=-1.973+k*.667
        front(b,cx,y+.08,z+.04,.472,.39,dark)
        front(b,cx,y+.092,z+.078,.203,.222,k%2?siding:ink)
      }
    }
    front(b,1.778,.259,z+.046,1.023,1.928,dark)
    front(b,1.778,.314,z+.082,.868,1.795,herb)
    front(b,1.778,1.18,z+.115,.666,.711,s===1?warm:ink)
    b.pop()
    fine(() => {
      b.push(0,0,0,s>0?0:Math.PI)
      for (let j=0;j<7;j++) b.box(-2.302+j*.66,1.333,z+.12,.062,1.92,.112,cream)
      for (const y of [.41,2.187]) b.box(-.653,y,z+.154,3.567,.057,.143,cream)
      b.box(2.093,1.02,z+.114,.107,.067,.118,brass)
      for (let j=-2;j<=2;j++) front(b,1.778+j*.13,1.175,z+.148,.028,.725,ink)
      for (let j=-3;j<=3;j++) {
        const x=j*.766
        b.beam([x,h-.059,z+.23],[x,h+.863,0],.061,.076,herb)
      }
      b.push(x,0,0,Math.PI*.5)
      front(b,0,.663,.049,1.787,1.391,dark)
      for (let j=0;j<15;j++) front(b,-.84+j*.12,.672,.082,.033,1.379,stone)
      for (let j=0;j<9;j++) front(b,0,.712+j*.16,.103,1.832,.027,stone)
      b.box(0,.614,.133,2.21,.128,.447,willow)
      b.pop()
      b.pop()
    })
  }
  b.box(0,h+.824,0,2*x+.578,.117,.181,herb)
}

// Roof atelier. One steep north-light, a low zinc gutter and a glazed door.
function atelier(b,r,{solid,fine},color) {
  const u=rng(r.seed+372)
  const x=3.623,z=2.38,back=2.618,frontH=3.697
  const paint={kind:'sand',color}, cap={kind:'zinc',color:0x46656b}
  const glass={kind:'glass',color:0x65748a}
  const bays=7, step=2*(x-.184)/bays
  const panes=Array.from({length:bays},()=>u()<.31?warm:{...glass,ao:.59+.45*u()})
  b.box(0,back*.5,0,x*2,back,z*2,paint)
  b.box(0,.194,0,x*2+.116,.395,z*2+.116,{kind:'brick',color:r.color})
  front(b,0,back,z,x*2,frontH-back,ink)
  b.quad([-x,frontH,z],[x,frontH,z],[x,back,-z],[-x,back,-z],cap)
  for (const s of sides) {
    b.push(s*x,0,0,s*Math.PI*.5)
    b.tri([-z,back,0],[z,back,0],[-z,frontH,0],paint)
    b.beam([-z-.103,frontH,.063],[z+.131,back-.052,.063],.147,.187,cap)
    front(b,0,1.118,.042,3.601,1.166,ink)
    for (let i=-2;i<=2;i++) front(b,i*.716,1.187,.081,.658,1.021,panes[i+2])
    b.pop()
  }
  b.box(0,frontH,z,x*2+.286,.13,.262,cap)
  b.box(0,back,-z,x*2+.29,.147,.351,cap)
  b.box(0,back-.052,z,x*2+.16,.108,.212,ink)
  for (let i=0;i<bays;i++) {
    const c=(i+.5-bays*.5)*step
    front(b,c,back+.027,z+.07,step-.088,.926,panes[i])
  }
  for (const s of sides) {
    b.push(0,0,0,s>0?0:Math.PI)
    const p=s>0?-1.305:0
    front(b,p,.856,z+.046,3.578,1.347,ink)
    for (let k=0;k<4;k++) {
      front(b,p+(k-1.5)*.871,.936,z+.086,.792,1.186,panes[6-k])
    }
    b.box(p,.821,z+.13,3.769,.116,.361,stone)
    b.pop()
  }
  b.box(1.752,1.28,z+.091,1.481,2.331,.207,ink)
  front(b,1.752,.258,z+.236,1.246,2.048,herb)
  front(b,1.752,1.201,z+.271,.943,.924,warm)
  b.box(1.752,.105,z+.336,1.683,.214,.78,stone)
  solid(x*2,z*2,back)
  for (let i=0;i<5;i++) {
    const d=z*2*(1-(i+.5)/5)-.293
    solid(x*2,d,back+(frontH-back)*(i+1)/5,back+(frontH-back)*i/5,0,z-d*.5,{tag:'skylight'})
  }
  fine(() => {
    for (let i=0;i<=bays;i++) {
      const c=(i-bays*.5)*step
      b.beam([c,frontH+.056,z],[c,back+.056,-z],.067,.084,ink)
      if (i===bays) continue
      front(b,c+.5*step,back+.627,z+.109,step-.068,.047,ink)
    }
    for (const s of sides) {
      b.push(s*x,0,0,s*Math.PI*.5)
      front(b,0,1.839,.121,3.619,.065,ink)
      b.pop()
      b.push(0,0,0,s>0?0:Math.PI)
      front(b,s>0?-1.305:0,1.738,z+.133,3.605,.067,ink)
      b.pop()
    }
    b.box(1.27,1.075,z+.289,.116,.085,.144,brass)
    for (let i=-1;i<=1;i++) front(b,1.752+i*.277,1.201,z+.308,.044,.923,herb)
    // Remnants of the old render reveal narrow courses of brick.
    const age=rng(r.seed+677)
    b.push(0,0,0,Math.PI)
    for (let i=0;i<31;i++) {
      const k=Math.floor(age()*12)
      const cx=(age()-.5)*1.121+(k%2)*.169
      front(b,cx-2.798,.406+k*.107,z+.048,.176+age()*.236,.087,
        {kind:'brick',color:r.color,ao:.73+age()*.29})
    }
    b.pop()
    b.rod([x-.215,.01,-z-.19],[x-.215,back,-z-.19],.093,cap,7)
    for (const y of [.314,1.923]) b.box(x-.215,y,-z-.19,.26,.106,.265,ink)
  })
}

// Coax tips over a short mast. The bowl's rim is pitched up at the sky.
function dish(b,r,{solid,fine}) {
  const yaw=(rng(r.seed+619)()-.5)*1.513
  const color={kind:'zinc',color:r.seed%2?0xb8a595:0x778a93}
  b.push(0,0,0,yaw)
  b.box(0,.115,0,1.13,.232,1.21,ink)
  b.rod([0,.228,0],[0,1.48,0],.111,ink,7,.098)
  const face=(a,s)=>{
    const t=s*Math.sin(a)
    return [s*Math.cos(a),1.488+t*.859+s*s*.147,-t*.512+s*s*.251]
  }
  for (let j=0;j<14;j++) {
    const a=j*Math.PI/7,c=(j+1)*Math.PI/7
    const p=face(a,.97),q=face(c,.97),o=face(0,0)
    b.tri(o,p,q,color)
    b.tri(o,q,p,ink)
  }
  b.rod([0,1.2,0],[0,1.759,1.132],.051,ink,5)
  b.box(0,1.819,1.067,.167,.21,.268,stone)
  b.pop()
  solid(1.447,1.447,2.275,0,0,.075,{tag:'dish',r:.72,grip:false})
  fine(() => {
    b.push(0,0,0,yaw)
    for (let j=0;j<14;j++) {
      const p=face(j*Math.PI/7,.968), c=face((j+1)*Math.PI/7,.968)
      b.rod(p,c,.032,stone,4,.032,false)
      if (j%2) b.beam([0,1.393,-.089],p,.044,.058,ink)
    }
    for (const s of sides) {
      b.beam([s*.412,.192,-.398],[0,.96,0],.093,.093,ink)
      b.box(.431*s,.261,.453,.115,.083,.116,brass)
    }
    b.pop()
  })
}

function table(b,{solid,fine},paint) {
  const shade={kind:'cloth',color:paint}
  const ribs={kind:'zinc',color:0x8c806e}
  const post=(lo,hi,r,metal,n=10)=>b.rod([0,lo,0],[0,hi,0],r,metal,n)
  post(0,.114,.398,ink)
  post(.078,.82,.118,ink,7)
  post(.778,.847,.732,willow,14)
  post(.836,.897,.758,stone,14)
  post(.844,3.078,.042,brass,6)
  post(3.031,3.183,.101,willow,6)
  solid(1.46,1.46,.892,0,0,0,{tag:'table',r:.729,grip:false})
  solid(.11,.11,2.563,.89,0,0,{tag:'pole',r:.055,grip:false})
  const rim=(j,r,y)=>[r*Math.sin(j*Math.PI/6),y,r*Math.cos(j*Math.PI/6)]
  for (let j=0;j<12;j++) {
    const a=rim(j,2.049,2.498), c=rim(j+1,2.049,2.498), o=[0,3.064,0]
    const color=j%3===0?cream:shade
    b.tri(a,c,o,color)
    b.tri(o,c,a,color)
    b.quad(rim(j,2.051,2.334),rim(j+1,2.051,2.334),c,a,color)
    b.quad(a,c,rim(j+1,2.051,2.334),rim(j,2.051,2.334),color)
  }
  for (let i=0;i<3;i++) {
    const r=1.891-i*.678
    solid(2*r,2*r,2.435+(i+1)*.209,2.435+i*.209,0,0,{tag:'canvas',r})
  }
  for (const s of sides) {
    const x=1.149*s, angle=s*Math.PI*.505-.134
    b.push(x,0,0,angle)
    b.box(0,.468,0,.554,.098,.58,herb)
    b.box(0,.923,.303,.59,.319,.083,herb)
    b.pop()
    solid(.56,.58,.517,0,x,0,{tag:'chair',grip:false})
    solid(.117,.581,1.082,.517,x+s*.284,0,{tag:'chair',grip:false})
    fine(() => {
      b.push(x,0,0,angle)
      for (const t of sides) {
        b.beam([t*.202,.018,.201],[t*.202,.461,-.211],.052,.054,ribs)
        b.beam([t*.202,.018,-.182],[t*.202,.461,.232],.057,.053,ribs)
        b.beam([t*.238,.425,.209],[t*.238,1.072,.306],.043,.056,ribs)
      }
      b.box(0,.827,.307,.612,.029,.131,ribs)
      b.pop()
    })
  }
  fine(() => {
    for (let i=0;i<12;i++) {
      b.rod([0,3.017,0],rim(i,2.049,2.476),.026,ribs,4,.026,false)
      b.rod([0,2.339,0],rim(i,.965,2.751),.021,ribs,4,.021,false)
    }
    // A paperback left open on the table, a half-finished coffee.
    b.push(.136,.913,.406,.196)
    b.box(0,.015,0,.362,.037,.241,ink)
    for (const s of sides) {
      b.box(.083*s,.044,0,.167,.042,.214,cream)
      for (let i=-2;i<=3;i++) b.box(.086*s,.069,i*.021,.103,.004,.005,willow)
    }
    b.pop()
    b.push(-.292,.891,.214)
    post(.006,.035,.114,cream)
    b.rod([0,.016,0],[0,.164,0],.057,cream,8,.082)
    post(.16,.171,.065,dark,8)
    b.box(-.086,.09,0,.067,.082,.041,cream)
    b.pop()
  })
}

// A shallow roof pond lined in tile. The little strips of reflected light
// are shaped to keep a readable glint even when viewed from the next roof.
function pond(b,{solid,fine}) {
  const x=2.504,z=1.619,water={kind:'glass',color:0x357078}
  const edge={kind:'ceramic',color:0x4c8c84}
  b.box(0,.24,0,2*x,.503,2*z,edge)
  b.box(0,.497,0,2*x-.161,.085,2*z-.161,water)
  solid(2*x,2*z,.541)
  // A screen of canes keeps the saplings out of the wind.
  b.box(0,.367,-2.179,4.97,.77,.907,willow)
  b.box(0,.769,-2.179,5.148,.126,.994,cream)
  b.box(0,.832,-2.179,4.822,.057,.757,dark)
  solid(5.14,.982,.856,0,0,-2.179)
  solid(4.67,.134,2.49,.84,0,-2.513)
  for (let i=-1;i<=1;i++) b.box(2.278*i,1.65,-2.513,.126,1.764,.115,willow)
  for (const y of [1.124,1.719,2.314]) b.box(0,y,-2.517,4.895,.072,.116,willow)
  for (const s of sides) {
    const trunk=1.53*s, spread=s>0 ? .34 : .546, height=s>0?1.34:2.081
    b.beam([trunk,.79,-2.235],[trunk+.151*s,.956+.73*height,-2.304],.089,.109,willow)
    for (let i=0;i<8;i++) {
      const x=trunk+spread*Math.sin(i*2.634+s),y=1.158+i*height/8
      const colors=s>0?[0x586144,0x79814b,0x977137]:[0xc87843,0xbe5734,0xd49249]
      const paint={kind:'leaf',color:colors[i%3]}
      b.beam([trunk+.08*s,y*.63+.234,-2.26],[x,y,-2.186],.042,.059,willow)
      b.sphere(x,y,-2.186,.37+.08*Math.cos(i),.322,.376,paint,6,3)
      b.sphere(x+.19,y+.165,-2.028,.239,.181,.207,paint,5,3)
    }
  }
  fine(() => {
    for (let i=-10;i<=10;i++) b.box(i*.204,1.624,-2.436,.037,1.762,.047,willow)
    const random=rng(2937)
    for (let j=0;j<64;j++) {
      const x=(random()-.5)*4.64,z=-2.353+random()*.434
      const y=.919+random()*.652,t=random()*.411-.203
      b.beam([x,.79,z],[x+t,y,z+.043],.069,.087,j%3?herb:{kind:'leaf',color:0xa7a14c})
    }
  })
  for (const s of sides) {
    b.box(x*s,.576,0,.233,.19,2*z+.253,stone)
    b.box(0,.574,z*s,x*2-.234,.191,.237,stone)
    solid(.233,2*z+.253,.67,.541,x*s)
    solid(2*x-.234,.237,.67,.541,0,z*s)
    b.box(0,.13,(z+.034)*s,2*x+.01,.144,.14,herb)
    b.box((x+.04)*s,.13,0,.142,.144,z*2+.23,herb)
  }
  const u=rng(143)
  for (let i=0;i<16;i++) {
    const x=(u()-.5)*3.999,z=(u()-.5)*2.56,w=.109+u()*.397
    const style=i%4?{kind:'glass',color:0x617f82}:{kind:'glass',color:0xdab892}
    b.quad([x,.577,z],[x+w,.577,z],[x+w*.87,.577,z-.052],[x+.084,.577,z-.042],style)
  }
  // Lily pads cluster in two corners.
  for (let j=0;j<13;j++) {
    const s=j%2?1:-1
    const cx=1.561*s+u()-.5,cz=.678*s+u()-.5,r=.111+.127*u()
    b.rod([cx,.557,cz],[cx,.59+j*.004,cz],r,
      {kind:'leaf',color:j%3?0x4e7546:0x809150},9)
    if (j%3===1) fine(() => {
      for (let k=0;k<5;k++) {
        const a=k*Math.PI*.4
        b.beam([cx,.635,cz],[cx+.104*Math.sin(a),.71,cz+.104*Math.cos(a)],.09,.037,
          {kind:'ceramic',color:k%2?0xe5ad92:0xe7c792})
      }
    })
  }
  fine(() => {
    for (const s of sides) {
      b.push(0,0,0,s>0?0:Math.PI)
      for (let i=-9;i<=9;i++) {
        const c=i*.254
        front(b,c,.271,z+.047,.217,.071,i%3?cream:herb)
        front(b,c,.369,z+.047,.217,.084,i%3?herb:cream)
      }
      b.pop()
      b.push(0,0,0,s*Math.PI*.5)
      for (let i=-5;i<=5;i++) front(b,i*.278,.251,x+.044,.233,.19,i%3?herb:cream)
      b.pop()
    }
  })
}

// The late shift. A backyard refractor, brass mount and a folded star chart.
function observatory(b,{solid,fine}) {
  const red={kind:'paint',color:0x8e4537}
  const slate={kind:'zinc',color:0x496370}
  const axis=t=>[t*.628,1.967+t*.779,.197]
  const tube=(a,c,r,paint,sides=12)=>b.rod(axis(a),axis(c),r,paint,sides)
  const corner=(angle,r,h)=>[r*Math.cos(angle),h,r*Math.sin(angle)]
  b.rod([0,-.016,0],[0,.177,0],2.536,willow,18)
  solid(5.072,5.072,.177,0,0,0,{r:2.536,tag:'platform'})
  for (let i=0;i<3;i++) {
    const a=i*Math.PI*2/3+.268
    b.beam(corner(a,.931,.174),corner(a,.167,1.632),.117,.122,slate)
    b.beam(corner(a,.655,.699),corner(a+Math.PI*2/3,.655,.699),.069,.065,brass)
    const [x,,z]=corner(a,.934,.178)
    b.box(x,.231,z,.163,.136,.181,ink)
  }
  b.rod([0,1.536,0],[0,1.689,0],.232,brass,8)
  b.rod([0,1.612,0],[0,1.96,0],.14,slate)
  b.rod([0,1.968,-.239],[0,1.968,.277],.206,slate)
  tube(-.898,1.153,.184,cream)
  tube(1.101,1.53,.261,slate)
  tube(1.509,1.572,.264,brass)
  tube(1.554,1.586,.208,dark)
  tube(-.963,-.799,.213,slate)
  tube(-1.178,-.949,.079,brass)
  tube(-1.243,-1.111,.107,dark)
  for (const t of [-.57,.14,.896]) tube(t,t+.097,.212,brass)
  solid(1.143,1.091,1.709,.177,0,0,{tag:'tripod',grip:false})
  solid(1.455,.478,2.519,1.564,.052,.137,{tag:'tripod',grip:false})
  solid(.692,.488,3.258,2.454,.768,.195,{tag:'telescope'})
  const x=-1.625
  b.box(x,.476,-.274,.898,.597,1.174,slate)
  b.box(x,.805,-.274,.959,.123,1.242,red)
  b.box(x,.538,.327,.281,.187,.056,brass)
  b.box(x,.887,-.274,.751,.052,.934,cream,.136)
  solid(.941,1.224,.899,.177,x,-.274,{tag:'case',grip:false})
  fine(() => {
    b.rod([.065,2.142,-.229],[.212,2.128,-.511],.056,brass,6)
    b.rod([.212,2.128,-.511],[.271,2.129,-.572],.117,red,8)
    b.rod([-.28,1.347,.558],[.273,2.081,.558],.051,slate,7)
    for (const t of [-.52,-.031]) {
      const [x,y]=axis(t)
      b.rod([x,y,.168],[x+.12,y-.159,.576],.033,brass,5)
    }
    for (let j=0;j<18;j++) {
      const a=j*Math.PI/9
      b.beam(corner(a,2.516,.195),corner(a+Math.PI/9,2.516,.195),.065,.097,slate)
    }
    for (let j=-6;j<=6;j++) {
      const t=j*.351,l=Math.sqrt(6.115-t*t)
      b.box(t,.181,0,.026,.018,2*l,dark)
    }
    for (const z of [-.698,.165]) {
      b.box(x,.508,z,.93,.596,.108,ink)
      b.box(x,.881,z,.973,.039,.117,ink)
    }
    const u=rng(671)
    const point=()=>[x-.313+.595*u(),.926,-.606+.68*u()]
    for (let i=0;i<4;i++) {
      let last=point()
      for (let j=0;j<4;j++) {
        const p=point()
        b.box(p[0],p[1],p[2],.029,.011,.029,ink)
        b.beam(last,p,.007,.009,ink)
        last=p
      }
    }
    b.rod([x+.233,.891,-.639],[x+.233,1.19,-.639],.089,red,9)
    b.rod([x+.233,1.179,-.639],[x+.233,1.226,-.639],.093,brass,9)
  })
}

const glasshouses=new Map([
  ['Copley',0x336255],['Night owl',0x774649],['The Arbour',0x336255],
  ['Back lot -2 0 3 north',0x475672]
])
const studios = new Map([
  ['Walk-in',0xc5a176],['The copper bay',0x6d9187],
  ['Back lot -2 -1 2 south',0xb69171],['Mezzanine',0xbf7857]
])
const receivers = new Set(['Page','Alterations','Small hours','Back lot -2 0 1 north',
  'The copper bay','Clock cafe','Back lot 0 3 3 north','Wide awake','The Arbour'])

export function television(b,r,fit) {
  if (receivers.has(r.id)) fit(2.74,2.77,site=>dish(b,r,site))
}

export function residence(b,r,fit) {
  if (r.id==='Small hours') fit(5.34,5.34,site=>observatory(b,site))
  if (r.id==='Little pool') fit(5.829,6.174,site=>pond(b,site))
  if (r.id==='Clock cafe' || r.id==='Back lot 0 3 3 north') {
    fit(4.501,4.501,site=>table(b,site,r.id==='Clock cafe'?0xb15040:0x477576))
  }
  const studio=studios.get(r.id)
  if (studio) return fit(7.69,6.23,site=>atelier(b,r,site,studio))
  const color=glasshouses.get(r.id)
  if (color) return fit(5.853,8.952,site=>conservatory(b,r,site,color))
  if (r.id==='The sparrows' || r.id==='Upstairs') {
    return fit(5.78,4.179,site=>loft(b,site,r.id==='Upstairs'?0x42726e:0xaf7556))
  }
  if (['Page','Alterations','Back lot -2 0 1 north'].includes(r.id)) {
    fit(7.037,1.217,site=>laundry(b,r,site))
  }
}
