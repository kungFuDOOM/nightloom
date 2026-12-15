import {rng} from '../../batch.js'
import {ink,mix,pick,sides,flat,panel,casing,stroke,wire,
  iron,glint,brass,pitch,pearl} from '../../borough/attic/common.js'
import {tile} from '../../borough/iron/atlas.js'
import {foliage,lowBorder,bed,bench,japaneseMaple} from './planting.js'

const wood=ink(0x995c42,'wood')
const stone=ink(0xb39786,'stone')
const warm={color:0xffb462,kind:'glass',glow:-1.79}
const foil=ink(0xfbd58d,'zinc')
const heights=[0,.73,1,.73,0]
const seat=.46
const sill=.69

// The four sections of the vault are also the four running surfaces.
// Even where the canopy is just cloth the iron ribs carry the player's weight.
export function gardenSolids(j,solid) {
  const {w,h,d,rise}=j
  if (j.type==='walk') {
    solid(0,.042,0,w,.084,d)
    for (const side of sides) {
      const x=side*(w*.5-.602)
      solid(x,.228,-.314,.769,.456,d-1.393)
      solid(x,.612,d*.5-.601,.232,1.224,.232)
    }
    return
  }
  if (j.type==='terrace') {
    solid(0,.042,0,w+.33,.084,3.08)
    solid(0,h*.5,0,w,h,d)
    solid(0,.248,d*.5+.237,w*.58,.496,seat)
    if (j.tree) solid(-w*.263,(h+2.66)*.5,0,.214,2.66-h,.214,false,.107)
    return
  }
  solid(0,.042,0,w+.27,.084,d+.33)
  for (let i=0;i<4;i++) {
    const a=h+rise*heights[i],t=h+rise*heights[i+1]
    solid(0,(a+t)*.5-.016,(i-1.5)*d/4,w,.136,d/4,true,0,(t-a)*4/d)
  }
  for (const s of sides) {
    const x=s*(w*.5-.736)
    solid(x,sill*.5,0,1.04,sill,d-.43)
    solid(x-s*.757,.267,0,seat,.534,d-1.94)
    for (const t of sides) solid(x,h*.5,t*(d*.5-.39),.155,h,.155)
  }
}

function surface(b,r,j,range,w,d) {
  const marble=!r.old || r.m.type==='deco'
  const random=rng(j.seed ^ 0x3245)
  if (range===135) {
    flat(b,0,.033,0,w+.48,d+.47,r.shade)
    casing(b,0,.002,0,w,.061,d,pitch,marble?stone:wood)
  } else if (range===68) {
    const n=Math.ceil(d/(marble?.73:.254)), pitch=d/n
    const color=marble?0xc5a487:0xb87a55
    for (let i=0;i<n;i++) {
      const z=(i+.5-n*.5)*pitch
      const tint=ink(mix(color,0x664955,random()*.45),marble?'stone':'wood')
      flat(b,0,.075,z,w-.073,pitch-.026,tint)
      if (marble) for (let x=-w*.49+(i%2?.62:1.24);x<w*.49;x+=1.24) {
        flat(b,x,.081,z,.018,pitch,iron)
      }
    }
    for (const s of sides) {
      flat(b,0,.086,s*(d*.5-.142),w,.062,brass)
      flat(b,s*(w*.5-.142),.086,0,.062,d,brass)
    }
  } else if (range===40) {
    for (const s of sides) {
      flat(b,0,.091,s*(d*.5-.211),w-.362,.019,glint)
      for (const t of sides) {
        b.push(s*(w*.5-.176),.096,t*(d*.5-.175),Math.PI*.25)
        flat(b,0,0,0,.213,.213,iron)
        flat(b,0,.004,0,.133,.133,brass)
        flat(b,0,.009,0,.056,.056,glint)
        b.pop()
      }
    }
    // Wind pushes the last leaves to the lee of the beds.
    for (let k=0;k<27;k++) {
      const x=(random()-.5)*(w-.7), z=d*(.267+random()*.21)
      b.tri([x,.095,z],[x+.065,.098,z-.051],[x+.027,.102,z+.094],
        ink(pick(random,[0x935345,0xb95c3b,0xf0a049,0x624346]),'leaf'))
    }
  }
}

function lantern(b,x,y,z,range,metal) {
  if (range===135) {
    b.box(x,y,z,.182,.304,.182,warm)
    wire(b,[x,y,z],[x,y+.388,z],.037,metal)
  } else if (range===68) {
    b.rod([x,y+.142,z],[x,y+.239,z],.186,brass,5,.065)
    b.rod([x,y-.148,z],[x,y-.228,z],.164,metal,5,.038)
  } else if (range===40) {
    for (const a of sides) for (const t of sides) {
      wire(b,[x+a*.092,y-.154,z+t*.092],[x+a*.092,y+.161,z+t*.092],.016,metal)
    }
    panel(b,x+.024,y+.033,z+.094,.034,.162,pearl)
  }
}

function gallery(b,j,range) {
  const {w,h,d,rise,canvas}=j
  const random=rng(j.seed^0x55865)
  const metal=ink(pick(random,[0x4c454f,0x366563,0x7f4f48,0x465664]))
  const accent=canvas?pick(random,[0xa33d51,0xba5741,0x38706e,0xaf713b]):pick(random,[0x649293,0x638494,0x737a91])
  const field=ink(accent,canvas?'cloth':'glass')
  const edge=ink(mix(accent,0xe7bc8b,.4),canvas?'cloth':'glass')
  const n=Math.ceil(w/(canvas?.62:1.32))
  const x=w*.5,z=d*.5,pitch=w/n
  const at=(u,i,bias=0)=>[u,h+rise*heights[i]+bias,z*(i*.5-1)]
  for (let i=0;i<4;i++) {
    if (range===Infinity) {
      b.quad(at(-x,i+1),at(x,i+1),at(x,i),at(-x,i),i===1&&!canvas?edge:field)
    } else if (range===240) {
      for (const s of sides) stroke(b,at(s*x,i),at(s*x,i+1),0,.18,0,metal)
    } else if (range===135) {
      for (let k=0;k<=n;k++) {
        const a=-x+pitch*k
        if (k<n && (canvas?k%2:random()<.47)) {
          const tint=canvas?ink(0xefd4ad,'cloth'):ink(mix(accent,0xeead81,random()*.49),'glass')
          b.quad(at(a,i+1,.028),at(a+pitch,i+1,.028),at(a+pitch,i,.028),at(a,i,.028),tint)
          if (canvas) b.quad(at(a,i,-.027),at(a+pitch,i,-.027),at(a+pitch,i+1,-.027),at(a,i+1,-.027),tint)
        }
        if (!canvas || k%2===0) {
          stroke(b,at(a,i,.066),at(a,i+1,.066),.085,0,0,metal)
          stroke(b,at(a,i,-.067),at(a,i+1,-.067),.084,0,0,metal)
        }
      }
    } else if (range===68) {
      for (const s of sides) {
        stroke(b,at(s*(x+.019),i,.05),at(s*(x+.019),i+1,.05),0,.034,0,brass)
        const a=at(s*x,i,-.14),t=at(s*x,i+1,-.14)
        const pole=[s*x,h-.28,(a[2]+t[2])*.5]
        stroke(b,a,pole,0,.074,0,metal)
        stroke(b,t,pole,0,.074,0,metal)
      }
      if (i>0) {
        stroke(b,at(-x,i,.054),at(x,i,.054),0,.026,.073,metal)
        stroke(b,at(-x,i,-.071),at(x,i,-.071),0,.095,0,metal)
      }
    } else if (range===40) {
      for (let k=0;k<n;k++) {
        const a=-x+pitch*k
        if (!canvas && random()<.42) {
          b.tri(at(a+.071,i,.047),at(a+.327,i,.047),at(a+pitch*.784,i+1,.047),ink(0xb7bdaf,'glass'))
          b.tri(at(a+.381,i,.047),at(a+.463,i,.047),at(a+pitch*.88,i+1,.047),ink(0xd8cab4,'glass'))
        }
        if (canvas && k%2) stroke(b,at(a+.048,i,-.044),at(a+.048,i+1,-.044),.028,0,0,edge)
        if (!canvas || k%2===0) stroke(b,at(a,i,-.088),at(a,i+1,-.088),.026,0,0,brass)
      }
    }
  }
  for (const s of sides) {
    const v=(z-.39)*s
    if (range===240) {
      panel(b,0,h-.047,z*s,w+.048,.219,metal)
      panel(b,0,h-.116,z*s+.047*s,w+.082,.071,brass)
    } else if (range===135) {
      b.box(0,h-.106,v,w-.21,.157,.139,metal)
      b.box(s*(x-.736),h-.083,0,.138,.154,d,metal)
      flat(b,0,h-.153,z*s-s*.2,w,.42,metal)
      if (canvas) for (let k=0;k<n;k++) {
        const a=-x+k*pitch, tint=k%2?ink(0xe7c79f,'cloth'):field
        const side=z*s+s*.03,bottom=h-.32
        panel(b,a+pitch*.5,bottom+.149,side,pitch,.3,tint)
        b.tri([a,bottom,side],[a+pitch,bottom,side],[a+pitch*.5,bottom-.097,side],tint)
      }
    } else if (range===68) {
      if (canvas) for (let k=0;k<n;k++) {
        const a=-x+k*pitch,y=h-.29,side=z*s+.043*s
        stroke(b,[a,y,side],[a+pitch*.5,y-.092,side],0,.022,0,foil)
        stroke(b,[a+pitch,y,side],[a+pitch*.5,y-.092,side],0,.022,0,foil)
      }
      b.box(0,h-.004,s*(z-.052),w+.083,.104,.127,metal)
      b.box(0,h-.183,v,w-.26,.04,.151,brass)
      wire(b,[s*x,h-.285,-z],[s*x,h-.285,z],.083,metal)
    }
    lantern(b,-w*.219,h-.354,v,range,metal)
    lantern(b,w*.219,h-.354,v,range,metal)
    for (const t of sides) {
      const a=t*(x-.736)
      if (range===Infinity) wire(b,[a,0,v],[a,h,v],.155,metal)
      if (range===135) {
        b.box(a,h*.5,v,.143,h,.143,metal)
        wire(b,[a,h-.849,v],[a-t*.718,h-.149,v],.102,metal)
      } else if (range===68) {
        casing(b,a,sill,v,.262,.234,.262,metal,brass)
        b.box(a,h-.261,v,.283,.153,.283,metal)
        b.box(a,h-.343,v,.306,.043,.306,brass)
        stroke(b,[a+t*.073,.868,v+.075*s],[a+t*.073,h-.346,v+.075*s],.036,0,0,brass)
      } else if (range===40) {
        b.box(a,sill+.186,v,.276,.045,.276,foil)
        wire(b,[a,h-.711,v],[a-t*.395,h-.353,v],.037,brass)
        wire(b,[a,h-.622,v],[a-t*.56,h-.12,v],.038,glint)
        wire(b,[a,h-.448,v],[a-t*.67,h-.112,v],.038,brass)
      }
    }
  }
}

function promenade(b,j,range,textured) {
  for (const s of sides) {
    const length=j.d-.43
    b.push(s*(j.w*.5-.736),0,0,-s*Math.PI*.5)
    if (!textured) {
      bed(b,j,range,length,sill,1.04)
      if (range===135) for (const y of [.83,1.593]) wire(b,[-length*.5+.16,y,-.259],[length*.5-.16,y,-.259],.061,brass)
      if (range===68) for (const a of sides) {
        const x=a*(length*.5-.164)
        wire(b,[x,sill,-.259],[x,1.64,-.259],.061,brass)
      }
      bench(b,j,range,j.d-1.94,.52,.53,s<0)
    } else {
      const a=length*.5-.15
      b.quad([-a,.829,-.259],[a,.829,-.259],[a,1.59,-.259],[-a,1.59,-.259],brass,tile('scrolls'))
    }
    foliage(b,j,range,length-.91,sill,1.04,textured,s)
    b.pop()
  }
}

function lawn(b,j,range,textured) {
  const {w,h,d}=j
  if (!textured) {
    bed(b,j,range,w,h,d)
    bench(b,j,range,w*.58,d*.5,.496,true)
  }
  if (j.tree) japaneseMaple(b,j,range,textured)
  foliage(b,j,range,w,h,d,textured,1)
}

export function pergola(b,r,j,range) {
  gallery(b,j,range)
  if (range<=135) surface(b,r,j,range,j.w+.27,j.d+.33)
  promenade(b,j,range,false)
}

export function terrace(b,r,j,range) {
  if (range<=135) surface(b,r,j,range,j.w+.33,3.08)
  lawn(b,j,range,false)
}

export function borders(b,r,j,range) {
  if (j.type==='pergola') {
    promenade(b,j,range,true)
    if (!j.canvas && (j.seed&2)) {
      b.push(0,.091,0,Math.PI*.25)
      const a=.906
      b.quad([-a,0,a],[a,0,a],[a,0,-a],[-a,0,-a],ink(0xdac4a3,'stone'),tile('medallion'))
      b.pop()
    }
  } else if (j.type==='terrace') lawn(b,j,range,true)
  else if (j.type==='walk') avenue(b,j,range,true)
}

// The sheltered part of the garden opens onto an apron of tile.
// Two low borders leave a long, uninterrupted run down its middle.
function avenue(b,j,range,textured) {
  const {w,d}=j, a=(d-1.393)*.5
  const end=d*.5-.601
  const stone=ink(j.seed&16?0xc7a685:0x996650,'stone')
  const edge=ink(j.seed&8?0xb79260:0x698982,'zinc')
  for (const side of sides) {
    const x=side*(w*.5-.602)
    lowBorder(b,j,range,x,a*2,textured)
    if (textured) continue
    if (range===135) {
      flat(b,x,.104,-.314,1.004,a*2+.209,pitch)
      casing(b,x,.063,-.314,.769,.393,a*2,stone,edge)
      flat(b,x,.461,-.314,.607,a*2-.083,pitch)
      casing(b,x,.072,end,.232,.881,.232,iron,brass)
      b.box(x,1.092,end,.275,.282,.275,warm)
      b.box(x,1.253,end,.339,.046,.339,edge)
    } else if (range===68) {
      for (const s of sides) {
        const u=x+s*.409
        stroke(b,[u,.388,-a-.337],[u,.388,a-.29],0,.071,0,brass)
        stroke(b,[u,.18,-a-.319],[u,.18,a-.302],0,.061,0,iron)
        for (const t of sides) {
          const pt=y=>[x+s*.136,y,end+t*.136]
          wire(b,pt(.929),pt(1.241),.036,brass)
        }
      }
      flat(b,x,1.282,end,.277,.277,brass)
      flat(b,x,.957,end,.313,.313,edge)
    } else if (range===40) {
      for (let i=0;i<6;i++) {
        const z=a*(i*.39-.975)-.314
        flat(b,x,.467,z,.833,.077,edge)
        for (const s of sides) {
          stroke(b,[x+.412*s,.111,z],[x+.412*s,.458,z],0,0,.069,edge)
          flat(b,x+s*.31,.478,z,.029,.029,glint)
        }
      }
      for (const s of sides) panel(b,x,1.089,end+s*.148,.263,.032,edge)
      panel(b,x,1.106,end+.154,.052,.201,pearl)
    }
  }
}

export function walk(b,r,j,range) {
  if (range>135) return
  surface(b,r,j,range,j.w,j.d)
  avenue(b,j,range,false)
}
