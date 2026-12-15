import {rng} from '../../batch.js'
import {ink,mix,pick,sides,casing,wire,panel,flat,brass,iron,steel,cable,glint,pitch,rust} from './common.js'

const colors=[
  [0xdb8f59,0xf4ce9c,0x416c77,0x6e4050,0xb05244],
  [0xb96555,0xbc8b81,0x416460,0x5d5875,0xebbe83],
  [0x617e8a,0xaaa7af,0x8f484e,0xd3934f,0xeccea8],
  [0x6c4259,0xc0ad99,0xc7805b,0x355c6c,0xdaa755]
]

// Pattern pieces share the displacement at their edges, so a cuff or a
// printed stripe follows the same folds as the fabric underneath it.
function garment(b,range,line,x,w,length,hue,type,blow,phase) {
  const base=ink(hue,'cloth')
  const shadow=ink(mix(hue,0x4c3a56,.27),'cloth')
  const trim=ink(mix(hue,0xf6d9a0,.52),'cloth')
  const dot=(u,v,lift=0)=>{
    const p=x+w*u
    const belly=Math.sin(phase+u*6.283+v*.64)
    return [p+v*blow[0],line(p)-v*length+v*(belly*.052+u*.045),
      lift+v*(blow[1]+belly*.12)+Math.sin(v*3.14)*.097]
  }
  const cut=(u,v,p,q,style,lift=0)=>b.quad(dot(u,v,lift),dot(p,v,lift),dot(p,q,lift),dot(u,q,lift),style)
  const shirt=type===0, pants=type===1
  const a=shirt?.164:0
  if (range===240) {
    if (pants) {
      cut(0,0,.5,.082,trim)
      cut(.5,0,1,.082,trim)
      cut(0,.082,.5,.42,base)
      cut(.5,.082,1,.42,shadow)
      b.quad(dot(0,.42),dot(.5,.42),dot(.416,1),dot(-.072,.96),base)
      b.quad(dot(.5,.42),dot(1,.42),dot(1.028,.951),dot(.594,1),shadow)
      return
    }
    cut(a,0,.5,.45,base)
    cut(.5,0,1-a,.45,shadow)
    const v=shirt?.814:.752
    cut(a,.45,.5,v,base)
    cut(.5,.45,1-a,v,shadow)
    if (shirt) {
      for (const s of sides) {
        const u=.5+s*.336
        b.quad(dot(u,0),dot(.5+s*.522,.164),dot(.5+s*.466,.403),dot(u,.327),base)
      }
    }
  } else if (range===135 && !pants) {
    const v=shirt?.814:.752
    cut(a,v,.5,v+.085,trim)
    cut(.5,v,1-a,v+.085,trim)
    cut(a,v+.085,.5,1,base)
    cut(.5,v+.085,1-a,1,shadow)
  } else if (range===68) {
    for (const u of [a+.046,1-a-.057]) {
      const [p,y,z]=dot(u,0)
      b.box(p,y+.011,z,.038,.102,.044,ink(0xcd9b6c,'wood'),.34)
    }
  } else if (range===40) {
    if (shirt) {
      for (const d of sides) {
        b.tri(dot(.398,0,.017*d),dot(.6,0,.017*d),dot(.49,.132,.019*d),shadow)
        b.tri(dot(.527,.235,.021*d),dot(.695,.241,.021*d),dot(.587,.349,.026*d),trim)
      }
    } else if (pants) {
      cut(.089,.145,.39,.337,shadow,.023)
      cut(.594,.145,.89,.337,base,.019)
    }
  }
}

function hamper(b,x,z,range,color) {
  b.push(x,0,z,.203)
  const wood=ink(0xb47d53,'wood'), side=ink(0x966143,'wood')
  if (range===68) {
    flat(b,0,.047,0,.87,.64,pitch)
    casing(b,0,0,0,.694,.382,.476,side,pitch)
    b.quad([-.076,.4,.176],[.247,.404,.19],[.286,.49,-.108],[-.183,.481,-.156],ink(color,'cloth'))
    panel(b,.067,.281,.261,.241,.247,ink(color,'cloth'))
  } else {
    for (const s of sides) {
      b.box(s*.339,.351,0,.033,.076,.484,wood)
      b.box(0,.351,s*.239,.711,.071,.036,wood)
      for (let k=0;k<5;k++) panel(b,0,.051+k*.061,.247*s,.663,.018,wood)
    }
    panel(b,.094,.177,.271,.188,.027,glint)
  }
  b.pop()
}

export function laundry(b,r,j,range) {
  if (range>240) return
  const random=rng(j.seed ^ 0x10a6c)
  const a=j.shift+j.w*.5+.043, t=j.aw*.5-.283, span=t-a
  const h=Math.max(3.3,j.h+.904)
  const at=x=>{
    const u=(x-a)/span
    return h+.21*u-.693*u*(1-u)
  }
  if (range===240) {
    wire(b,[a,.62,0],[a,h+.125,0],.064,iron)
    wire(b,[t,0,0],[t,h+.317,0],.081,iron)
    for (let i=0;i<6;i++) {
      const u=a+i*span/6, v=u+span/6
      wire(b,[u,at(u),0],[v,at(v),0],.021,cable)
    }
  } else if (range===135) {
    casing(b,t,0,0,.406,.217,.473,ink(0x978179,'stone'))
  } else if (range===68) {
    b.box(t,h*.5,0,.074,h,.076,steel)
    b.box(a,1.54,0,.057,2.13,.064,steel)
    for (const d of sides) {
      b.box(a-.067,1.562+d*.41,0,.226,.097,.182,iron)
      wire(b,[t,.19,d*.078],[t,h*.54,0],.045,iron)
      wire(b,[t,.191,d*.711],[t,.973,0],.061,iron)
    }
    b.box(t,1.42,0,.154,.116,.135,brass)
    b.box(t,h+.193,0,.142,.19,.12,brass)
    wire(b,[t-.02,h+.175,-.062],[t-.136,1.421,-.066],.022,cable)
    wire(b,[t-.136,1.421,-.066],[t,1.416,-.062],.025,cable)
  } else {
    for (const s of sides) {
      const x=s<0?a:t
      b.rod([x,at(x),-.056],[x,at(x),.058],.115,steel,7)
      b.rod([x,at(x),-.069],[x,at(x),.069],.056,brass,6)
      b.box(t,.112,s*.693,.177,.198,.191,iron)
    }
    b.box(t,.216,0,.241,.111,.273,rust)
  }
  const breeze=j.front?1:-1
  const wind=[(r.c-.35*r.s)*breeze*.31,(r.s+.35*r.c)*breeze*.49]
  const palette=pick(random,colors)
  let x=a+.189
  for (let i=0;i<10;i++) {
    const choice=random()
    const type=choice<.35?0:choice<.61?1:2
    const w=(type===1?.411:type===2?.579:.794)+random()*.23
    if (x+w+.08>=t) break
    const l=(type===1?1.027:type===0?.683:.756)+random()*.134
    garment(b,range,at,x,w,l,palette[i%5],type,wind,random()*6.28)
    x+=w+.107+random()*.19
  }
  if (range<=68) hamper(b,a+.556,.21,range,palette[1])
}
