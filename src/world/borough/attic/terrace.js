import {rng} from '../../batch.js'
import {ink,mix,pick,sides,tau,flat,panel,casing,wire,stroke,disc,
  steel,pitch,iron,brass,glint,ember,pearl,rust,cable} from './common.js'
import {stamp} from './herbarium.js'

const cedar=ink(0x9f654f,'wood'), pine=ink(0xb8845d,'wood'), oak=ink(0x624540,'wood')
const foliage=[
  [0x51644a,0x758346,0x797a45,0xb68337,0xc35537],
  [0x404d45,0x728053,0x8c7e44,0xbc5131,0xe2933c],
  [0x395055,0x485e54,0x567e5e,0x789466,0xb09648],
  [0x563944,0x7f4d48,0x9d4e42,0xcb6144,0xe59155]
]

function deck(b,r,j,range,d) {
  const {w}=j
  if (range===135) {
    flat(b,0,.039,0,w+.552,d+.345,r.shade)
    casing(b,0,0,0,w+.212,.055,d,oak)
  } else if (range===68) {
    const n=Math.round(d/.203)
    const random=rng(j.seed+2194)
    for (let k=0; k<n; k++) {
      const z=(k+.5-n*.5)*d/n
      flat(b,0,.073,z,w+.143,d/n-.014,ink(mix(0x895342,0xaa7655,random()*.77),'wood'))
    }
    flat(b,0,.089,0,w+.103,j.d+.236,pitch)
  } else if (range===40) {
    for (const s of sides) {
      flat(b,s*(w*.5+.034),.087,0,.113,d,cedar)
      for (let k=0;k<6;k++) flat(b,s*(w*.5+.034),.095,d*(k/6-.425),.027,.032,steel)
    }
  }
}

function umbrella(b,r,j,range) {
  const random=rng(j.seed ^ 0xc77b)
  const radius=Math.min(j.w*.444,1.57+random()*.441)
  const height=2.536+random()*.31
  const top=height+.52+random()*.23
  const color=pick(random,[0x984451,0xc45942,0x417875,0x527f8c,0xc58942,0xac5e54])
  const light=ink(0xe5bd8a,'cloth'), cloth=ink(color,'cloth')
  const n=(j.seed&1)?10:8
  const p=(i,y=height,r=radius)=>[Math.sin(i*tau/n)*r,y,Math.cos(i*tau/n)*r]
  const x=(random()-.5)*.543
  b.push(x,0,0,random()*1.13)
  if (range===Infinity) {
    wire(b,[0,j.h-.126,0],[0,top,0],.089,oak)
  } else if (range===135) {
    b.rod([0,j.h-.019,0],[0,top+.102,0],.055,brass,6)
  } else if (range===68) {
    b.rod([0,top-.103,0],[0,top+.111,0],.321,cloth,8,.071)
    b.rod([0,height+.032,0],[0,height+.209,0],.127,oak,6)
  } else if (range===40) {
    b.rod([0,top+.11,0],[0,top+.207,0],.105,brass,7,.049)
    b.rod([0,j.h,0],[0,j.h+.105,0],.114,iron,6,.089)
  }
  for (let k=0;k<n;k++) {
    const style=k%2?cloth:light
    const l=p(k),a=p(k+1)
    if (range===Infinity) {
      b.tri(l,a,[0,top,0],style)
    } else if (range===135) {
      b.quad(l,a,p(k+1,height-.182),p(k,height-.182),style)
      wire(b,[0,height+.135,0],l,.039,oak)
    } else if (range===68) {
      const mid=p(k+.5,height-.229,radius*Math.cos(Math.PI/n))
      b.tri(p(k,height-.18),p(k+1,height-.18),mid,style)
      const rim=p(k,height+.025)
      stroke(b,rim,[0,top+.025,0],.028*Math.cos(k*tau/n),0,-.028*Math.sin(k*tau/n),light)
      wire(b,p(k,height+.017,radius*.46),p(k,height+(top-height)*.516,radius*.481),.026,oak)
    } else if (range===40) {
      const s=p(k,height-.149,radius+.009), t=p(k+1,height-.149,radius+.009)
      stroke(b,s,t,0,.024,0,k%2?light:cloth)
      if (k%2===0) {
        const u=p(k,height-.028,radius*.841)
        wire(b,p(k,height+.024,radius*.84),[u[0],u[1]-.169,u[2]],.012,cable)
        b.box(u[0],u[1]-.182,u[2],.052,.079,.056,pearl)
      }
    }
  }
  b.pop()
}

function counter(b,r,j,range) {
  const {w,h,d}=j, z=d*.5, x=w*.5
  const tint=ink(mix(0x436767,r.m.accent,.543),'paint')
  if (range===Infinity) {
    casing(b,0,0,0,w-.184,h-.096,d-.102,tint,oak)
  } else if (range===240) {
    b.box(0,h-.031,0,w+.082,.117,d+.125,pine)
  } else if (range===135) {
    for (const s of sides) {
      panel(b,0,.493,s*(z-.02),w-.37,.487,oak)
      panel(b,0,.489,s*(z+.011),w-.432,.407,tint)
      b.box(0,.171,z*s,w-.155,.118,.099,cedar)
    }
  } else if (range===68) {
    for (const s of sides) {
      for (let k=-2; k<=2; k++) panel(b,k*(w-.571)*.245,.491,s*(z+.042),.071,.458,cedar)
      flat(b,0,h+.041,z*s*.66,w-.051,.018,oak)
      // Retractable stools bolted to the base.
      for (const v of sides) {
        const a=v*(x-.796), t=(z+.431)*s
        wire(b,[a,.098,t],[a,.562,t],.094,iron)
        wire(b,[a,.161,t],[a,.161,z*s],.085,iron)
        flat(b,a,.094,t,.39,.37,oak)
        casing(b,a,.481,t,.431,.087,.404,oak,pine)
      }
    }
  } else if (range===40) {
    for (const s of sides) for (const v of sides) {
      const a=v*(x-.796),t=(z+.431)*s
      b.rod([a,.078,t],[a,.485,t],.061,steel,6,.061,false)
      b.box(a,.436,t,.388,.084,.367,iron)
      flat(b,a,.574,t,.381,.32,tint)
    }
  }
}

function lunch(b,r,j,range) {
  const {h}=j, random=rng(j.seed ^ 0x7cc9)
  const color=ink(pick(random,[0xb6413b,0x3c7569,0x507990,0xc48043]),'ceramic')
  const paper=ink(0xe7d5b1,'paper')
  const y=h+.049
  const tea=ink(mix(r.m.accent,0x376768,.48),'paint')
  const cloth=ink(j.seed%2?0xb54f40:0x4c7971,'cloth')
  if (range<=135) {
    // The warming flask and a woven runner sit between two place settings.
    const w=.532, x=.642,z=j.d*.5+.083
    if (range===135) {
      flat(b,x,h+.042,0,w,2*z,cloth)
      for (const s of sides) panel(b,x,h-.13,s*z,w,.345,cloth)
      b.rod([-.579,y,.087],[-.579,y+.349,.087],.123,tea,7,.103)
    } else if (range===68) {
      for (const s of sides) {
        flat(b,x+w*.414*s,h+.047,0,.044,2*z,paper)
        panel(b,x,h-.238,s*(z+.009),w,.042,paper)
        for (const k of sides) panel(b,x+w*.414*k,h-.114,s*(z+.013),.044,.311,paper)
      }
      b.rod([-.579,y+.331,.087],[-.579,y+.414,.087],.113,steel,7)
      wire(b,[-.651,y+.274,.087],[-.768,y+.264,.087],.038,iron)
      wire(b,[-.768,y+.264,.087],[-.766,y+.089,.087],.038,iron)
      wire(b,[-.766,y+.089,.087],[-.671,y+.088,.087],.038,iron)
    } else {
      for (const s of sides) for (let k=-4;k<=4;k++) {
        const u=x+w*.106*k,d=.054+Math.sin(k*2.54)*.024
        panel(b,u,h-.299-d*.5,s*(z+.007),.039,d,k%2?cloth:paper)
      }
      b.rod([-.579,y+.229,.087],[-.579,y+.263,.087],.126,brass,7,.123,false)
      disc(b,-.579,y+.421,.087,.061,tea)
    }
  }
  if (range<=68) for (const s of sides) {
    b.push(s*(j.w*.5-.891),y,s*.264,random()*.75)
    if (range===68) {
      flat(b,0,.005,0,.544,.373,paper)
      disc(b,-.046,.021,0,.139,ink(0xd0a782,'ceramic'))
      b.rod([.248,.008,-.136],[.248,.182,-.136],.072,color,7,.091)
      disc(b,.248,.192,-.136,.073,pitch)
    } else {
      b.tri([-.114,.042,-.092],[.064,.043,.041],[-.126,.045,.076],ink(0xca8747,'sand'))
      b.tri([-.137,.067,-.067],[.046,.087,.013],[-.04,.084,.095],ink(0xe8b663,'sand'))
      b.rod([.248,.184,-.136],[.248,.197,-.136],.089,glint,7,.078,false)
      wire(b,[.327,.14,-.136],[.379,.137,-.136],.024,color)
      wire(b,[.379,.137,-.136],[.373,.056,-.136],.024,color)
      wire(b,[.373,.056,-.136],[.314,.06,-.136],.024,color)
      flat(b,-.212,.021,-.032,.015,.187,steel)
      flat(b,-.212,.028,-.114,.031,.066,steel)
      flat(b,.133,.02,-.021,.038,.116,rust)
      for (let i=0;i<4;i++) flat(b,.118,.019,.067+i*.025,.129,.009,iron)
    }
    b.pop()
  }
}

function wateringCan(b,j,range) {
  const body=ink(j.seed%2?0x498a81:0xa36744,'zinc')
  const root=[.118,.101,0], tip=[.438,.364,0]
  b.push(.473,.472,j.d*.5+.192,-.207)
  if (range===135) {
    b.rod([0,0,0],[0,.281,0],.149,body,8,.127)
    wire(b,root,tip,.053,steel)
  } else if (range===68) {
    disc(b,0,.289,0,.083,pitch,7)
    b.rod(root,tip,.045,body,6,.029,false)
    b.rod(tip,[.474,.395,0],.036,steel,7,.059)
    const hoop=[[-.133,.184,0],[-.174,.339,0],[-.103,.423,0],[.074,.437,0],[.142,.35,0],[.132,.22,0]]
    for(let k=1;k<hoop.length;k++) wire(b,hoop[k-1],hoop[k],.028,iron)
  } else if (range===40) {
    b.rod([0,.029,0],[0,.061,0],.154,steel,8,.151,false)
    b.rod([0,.252,0],[0,.284,0],.134,brass,8,.142,false)
    b.rod([-.087,.424,0],[.068,.437,0],.023,pine,6)
    panel(b,0,.153,.147,.109,.064,brass)
    panel(b,0,.163,.15,.074,.012,steel)
  }
  b.pop()
}

// Asymmetric crowns with cut paper tips. There is always a dark skirt
// under the high leaves so light through the gaps has a strong silhouette.
function crown(b,random,range,x,y,z,w,h,d,colors) {
  const p=random()*tau
  if (range===240) {
    const u=x+w*.18, t=z-d*.036
    const soft=ink(colors[1],'leaf')
    b.quad([x-w*.211,y,t],[x+w*.221,y,t],[x+w*.584,y+h*.419,t],[x-w*.535,y+h*.372,t],soft)
    b.quad([u,y,z+d*.238],[u,y,z-d*.217],[u,y+h*.389,z-d*.583],[u,y+h*.291,z+d*.607],soft)
  } else if (range===135) {
    const n=5
    const pt=(i,f)=>[x+w*f*Math.sin(p+tau*i/n),y+h*(.43+.167*Math.cos(3*p+tau*i/n)),z+d*f*Math.cos(p+tau*i/n)]
    const apex=[x+w*.33,y+h,z+d*.21]
    for (let k=0;k<n;k++) {
      const a=pt(k,1),t=pt(k+1,1)
      b.tri(a,t,apex,ink(colors[1+(k*7%4)],'leaf'))
      b.tri(t,a,[x,y-h*.113,z],ink(colors[k%2],'leaf'))
    }
  } else if (range===68) {
    for (let k=0;k<13;k++) {
      const t=p+tau*k/13, c=Math.cos(t),s=Math.sin(t)
      const q=random()*.576+.419
      const u=x+w*s*.81,v=z+d*c*.78
      const point=[u+w*s*.31,y+h*q,v+d*c*.27]
      const style=ink(pick(random,colors),'leaf')
      b.tri([u-w*.31*c,y+h*(q-.27),v+d*.36*s],[u+w*.28*c,y+h*(q-.24),v-d*.35*s],point,style)
      if (k%3===0) b.tri([u,y+h*.11,v],[u+w*.28*c,y+h*(q-.24),v-d*.35*s],point,style)
    }
  } else if (range===40) {
    for (let k=0;k<27;k++) {
      const t=random()*tau,s=Math.sin(t),c=Math.cos(t)
      const q=random()*.66+.24
      const a=x+w*s*(1.043-q*.227),v=z+d*c*(1.046-q*.242)
      const style=ink(pick(random,colors),'leaf')
      const start=[a-.063*s,y+h*(q-.093),v-.053*c]
      const point=[a+.119*s,y+h*(q+.144),v+.14*c]
      b.tri([a+.099*c,y+h*q,v-.083*s],start,point,style)
      if (k%3===2) b.tri([a-.069*c,y+h*(q+.058),v+.064*s],start,point,style)
    }
  }
}

function trellis(b,j,range) {
  const y=j.h, x=j.w*.5-.194, z=-j.d*.5+.139
  const h=2.336
  if (range===240) {
    for (const s of sides) wire(b,[x*s,y-.126,z],[x*s,h+.19,z],.074,oak)
    wire(b,[-x-.143,h,z],[x+.143,h,z],.082,pine)
  } else if (range===135) {
    for (let k=0;k<8;k++) {
      const at=u=>[x*(u/4-1),h-.314*Math.sin(u*Math.PI/8),z+.061]
      const a=at(k)
      stroke(b,a,at(k+1),0,.031,0,cable)
      if (k>0) panel(b,a[0],a[1]-.072,a[2],.083,.127,k%2?ember:pearl)
    }
  } else if (range===68) {
    for (const s of sides) {
      b.box(x*s,(h+y)*.5,z,.065,h-y+.19,.069,cedar)
      wire(b,[x*s,h-.538,z],[(x-.552)*s,h,z],.063,cedar)
      wire(b,[x*s,h+.126,z],[x*s,h-1.342,z+.318],.024,cable)
      wire(b,[x*s,y,z+.091],[(x-.071)*s,h-.692,z+.038],.032,oak)
      wire(b,[(x-.071)*s,h-.692,z+.038],[(x-.52)*s,h-.048,z+.031],.023,oak)
    }
    for (let k=1;k<8;k++) {
      const a=x*(k/4-1), v=h-.314*Math.sin(k*Math.PI/8)
      b.box(a,v-.039,z+.061,.077,.073,.067,iron)
      panel(b,a,v-.126,z+.064,.064,.076,k%2?pearl:ember)
    }
  } else if (range===40) {
    for (const s of sides) {
      b.box(x*s,h,z+.039,.033,.056,.096,brass)
      b.box(x*s,y+.292,z+.06,.091,.039,.077,brass)
    }
    for (let k=1;k<8;k++) {
      const a=x*(k/4-1),v=h-.314*Math.sin(k*Math.PI/8)
      b.rod([a,v-.122,z+.061],[a,v-.056,z+.061],.057,k%2?ember:pearl,5,.028)
    }
  } else if (!range) {
    const sprig=ink(0xe8dbb9,'leaf')
    for (const s of sides) {
      const n=3+((j.seed>>>(s===1?10:13))%3)
      for (let k=0; k<n; k++) {
        const a=(x-.079-.061*k)*s, t=y+.248+k*.204, u=z+.09
        const w=.174+.061*k
        b.quad([a-w*.58,t,u],[a+w*.58,t,u],[a+w-.197*s,t+.527,u-.21],
          [a-w-.202*s,t+.61,u-.21],sprig,stamp(k%2?'sage':'thyme',s<0))
        b.quad([a-.117,t,u-w*.5],[a-.117,t,u+w*.5],[a+.077,t+.413,u+w*.79],
          [a+.106,t+.461,u-w*.718],sprig,stamp('thyme',k%2===1))
      }
    }
  }
}

function orchard(b,r,j,range) {
  const {w,h,d}=j,x=w*.5,z=d*.5
  const painted=ink(mix(r.m.accent,0x546664,.68),'paint')
  const random=rng(j.seed ^ 0x65eb)
  const palette=pick(random,foliage)
  const lights=random()<.64
  const n=Math.round(w/1.03)
  const wood=random()<.54?cedar:painted
  if ((j.garden||(j.seed&3)===1) && range && range<=135) wateringCan(b,j,range)
  if (range===Infinity) {
    casing(b,0,0,0,w,h,d,wood,pitch)
  } else if (range===240) {
    flat(b,0,h+.037,0,w+.115,d+.116,cedar)
    flat(b,0,h+.061,0,w-.163,d-.137,pitch)
  } else if (range===135) {
    for (const s of sides) {
      panel(b,0,h-.025,s*(z+.06),w+.124,.126,pine)
      panel(b,0,.179,s*(z+.031),w,.069,oak)
      for (let k=0;k<=3;k++) panel(b,(w-.16)*(k/3-.5),h*.51,s*(z+.033),.077,h-.146,iron)
    }
    b.box(0,.415,z+.221,1.65,.104,.423,pine)
    for (const s of sides) b.box(.63*s,.236,z+.228,.095,.361,.27,cedar)
  } else if (range===68) {
    for (const s of sides) {
      b.box(s*x,h,0,.19,.128,d+.154,pine)
      panel(b,0,h*.48,z*s+.023*s,w,.03,oak)
      b.box(0,.269,z*s,.92,.097,.099,oak)
    }
  } else if (range===40) {
    for (const s of sides) {
      for (let k=0;k<=3;k++) {
        const a=(w-.16)*(k/3-.5)
        panel(b,a,h-.143,s*(z+.047),.042,.038,glint)
        panel(b,a,.214,s*(z+.048),.038,.043,brass)
      }
      flat(b,0,.477,z+.221+s*.114,1.58,.023,cedar)
    }
    // A paperback left face down, and the corner of the bus ticket
    // keeping its place between the pages.
    b.push(-.523,.472,z+.187,.314)
    b.box(0,.026,0,.318,.048,.218,ink(0xd2a477,'paper'))
    flat(b,0,.057,0,.338,.225,ink(0x79314a,'paper'))
    flat(b,.019,.061,0,.032,.227,brass)
    flat(b,.071,.035,-.134,.056,.099,ink(0xe7c6a1,'paper'))
    flat(b,-.083,.062,0,.091,.139,pine)
    b.pop()
  }
  if (range>240) return
  if (lights) trellis(b,j,range)
  const crop=(random,px,py,pz,w,h,d)=>{
    if (!r.iron || range===240) crown(b,random,range,px,py,pz,w,h,d,palette)
    else if (range===135) crown(b,random,range,px,py,pz,w*.64,h*.468,d*.59,palette)
    else if (!range) foliageClump(b,random,palette,px,py,pz,w,h,d)
  }
  for (let i=0;i<n;i++) {
    const u=w*((i+.5)/n-.5), width=.591+random()*.241
    const height=.514+random()**2*.837
    const v=(random()-.5)*.359
    const rand=rng(j.seed+3537*i+185)
    if (!lights && i===1) {
      const t=h+1.181
      if (range===240) {
        wire(b,[u,h,v],[u-.116,t+.247,v],.094,oak)
        wire(b,[u-.084,t-.514,v],[u+.478,t+.084,v],.063,oak)
      } else if (range===68) {
        b.rod([u,h,v],[u-.117,t+.247,v],.08,oak,5,.032)
        for (const s of sides) wire(b,[u-.082,t-.416,v],[u-.194,t+.192,v+s*.315],.036,oak)
      }
      crop(rand,u-.153,t-.295,v,.851,1.11,.719)
      crop(rand,u+.478,t-.083,v,.493,.643,.537)
    }
    crop(rand,u,h,v,width,height,z*1.153)
  }
}

function foliageClump(b,random,palette,x,y,z,w,h,d) {
  const family=foliage.indexOf(palette)
  const hue=pick(random,[0xf3dda9,0xd2daae,0xffe9dd,0xffffff])
  const species=['sage','sumac','thyme','aster']
  const plant=species[family]
  const top=ink(hue,'leaf'), low=ink(hue,'leaf',.78)
  const p=random()*tau
  // Each spray grows from the soil. The outside stems bend away and
  // droop below the crown. Taller growth fills the middle from above.
  for (let i=0; i<12; i++) {
    const angle=p+tau*i/12, s=Math.sin(angle), c=Math.cos(angle)
    const a=i%3?.331:.095, t=[.197,.769,1.087][i%3]
    const q=h*(1.116+random()*.351-t*.611)
    const dx=w*(.619+random()*.283), dz=d*(.619+random()*.283)
    const uv=stamp(random()<.8?plant:pick(random,species),i%2===0)
    b.quad([x+w*a*s-dx*c*.71,y+.012,z+d*a*c+dz*s*.71],
      [x+w*a*s+dx*c*.71,y+.046,z+d*a*c-dz*s*.71],
      [x+w*t*s+dx*c,y+q,z+d*t*c-dz*s],
      [x+w*t*s-dx*c,y+q*1.107,z+d*t*c+dz*s],i%3?top:low,uv)
  }
}

export function planting(b,r,j) {
  orchard(b,r,j,0)
}

export function terrace(b,r,j,range) {
  const cafe=j.type==='lunch'
  deck(b,r,j,range,cafe?3.195:2.385)
  if (cafe) {
    counter(b,r,j,range)
    umbrella(b,r,j,range)
    lunch(b,r,j,range)
  } else orchard(b,r,j,range)
}
