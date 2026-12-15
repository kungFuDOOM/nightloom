import {rng} from '../../batch.js'
import {access} from '../../borough/attic/access.js'
import {ink,mix,pick,sides,tau,flat,panel,casing,wire,stroke,
  iron,pitch,brass,cable,steel,glint,rust} from '../../borough/attic/common.js'

const red=ink(0xb44538,'paint')
const cream=ink(0xdac3a2,'paint')
const lens={color:0xff372c,kind:'light',glow:-2.19}

export function stationSolids(j,solid) {
  const {w,d,h,mast}=j
  solid(0,(h+.074)*.5,0,w+.216,h+.074,d+.216,true)
  solid(-w*.205,h+mast*.5,-.16,.25,mast,.25,true,.125)
  solid(w*.224,h+.55,-.093,.163,1.1,.163)
  for (const s of sides) solid(w*.224,h+1.24+s*.316,-s*.171+.067,1.28,.63,.351)
}

// An enamelled microwave reflector. Sweep the points in the inclined
// plane of the dish, then push the inner rings back along the axis.
function dish(b,j,range) {
  const random=rng(j.seed ^ 0x1847)
  const tone=pick(random,[0xb6ada1,0xd2b08f,0x9598ac,0x899d9e])
  const enamel=ink(tone,'zinc')
  const trim=ink(mix(tone,0x483c47,.54))
  const n=12
  const at=(i,t=1,bias=0)=>{
    const a=t*Math.sin(i*tau/n)*.784, y=t*Math.cos(i*tau/n)*.784
    const h=.262*t*t+bias
    return [a,1.24+y*.887+h*.461,h*.887-y*.461-.135]
  }
  b.push(j.w*.224,j.h+.067,0)
  if (range===240) {
    wire(b,[0,0,-.255],[0,1.238,-.255],.159,iron)
    for (let i=0;i<n;i++) b.tri(at(i),at(0,0),at(i+1),enamel)
  } else if (range===135) {
    casing(b,0,0,-.177,.741,.164,.64,iron,steel)
    b.rod([0,.121,-.255],[0,1.238,-.255],.086,trim,6)
    b.rod([0,1.181,-.494],at(0,0),.196,iron,7,.251)
    for (let i=0;i<n;i++) {
      const tint=ink(mix(tone,random()<.41?0xddae78:0x474658,.207),'zinc')
      b.tri(at(i,1,.027),at(0,0,.027),at(i+1,1,.027),tint)
      stroke(b,at(i),at(i+1),0,.043,.078,trim)
    }
    const horn=at(0,0,.758)
    for (let i=0;i<n;i+=4) wire(b,at(i),horn,.047,trim)
    b.rod(at(0,0,.594),at(0,0,.834),.162,iron,7,.097)
  } else if (range===68) {
    const end=at(0,0,.838)
    b.rod(at(0,0,.797),end,.123,brass,8,.099)
    for (let i=0;i<n;i++) {
      b.quad(at(i,1.016),at(i+1,1.016),at(i+1,1.016,-.067),at(i,1.016,-.067),steel)
      if (i%2) wire(b,at(i,1,-.064),at(0,0,-.101),.053,trim)
    }
    for (const s of sides) {
      b.box(s*.199,.324,-.207,.085,.34,.229,iron)
      wire(b,[s*.199,.428,-.207],[0,.67,-.255],.102,trim)
    }
  } else if (range===40) {
    for (let i=0;i<n;i++) {
      const a=at(i,1.016,.025),p=at(i+1,1.016,.025)
      stroke(b,a,p,0,.019,.033,i%3?glint:rust)
      if (i%3===0) {
        const t=at(i,1.013,-.058)
        b.box(t[0],t[1],t[2],.078,.074,.068,brass)
      }
    }
    const lead=[[.152,1.126,-.335],[.476,.994,-.516],[.347,.594,-.626],[.21,.191,-.439]]
    for (let i=1;i<lead.length;i++) wire(b,lead[i-1],lead[i],.029,cable)
  }
  b.pop()
}

function signal(b,j,range) {
  const {mast:h}=j
  const random=rng(j.seed ^ 0x5528)
  const navy=ink(pick(random,[0x384956,0x554455,0x3f5f61]))
  const varnish=ink(pick(random,[0xa96849,0xb59079,0x91838b]))
  b.push(-j.w*.205,j.h,-.16)
  if (range===Infinity) {
    b.rod([0,0,0],[0,h,0],.193,steel,5,.059,false)
  } else if (range===240) {
    casing(b,0,0,0,1.016,.328,1.016,navy,steel)
    for (const s of sides) wire(b,[s*.819,.078,.33],[s*.09,h*.715,0],.116,navy)
    b.box(0,h,0,.169,.238,.162,lens)
  } else if (range===135) {
    const y=h*.715, n=Math.ceil(y/.851)
    const point=(s,i)=>[s*(.819-.729*i/n),.078+(y-.078)*i/n,.33*(1-i/n)]
    for (let k=0;k<n;k++) {
      const s=k%2?1:-1
      wire(b,point(s,k),point(-s,k+1),.073,varnish)
    }
    wire(b,[0,.09,-.947],[0,y,0],.113,navy)
    for (let i=0;i<4;i++) {
      const t=h-.272-i*.42
      b.rod([0,t-.42,0],[0,t,0],.122,i%2?cream:red,6,.119,false)
    }
    const a=h*.683
    wire(b,[-.489,a,0],[.471,a,0],.113,iron)
    for (const s of sides) {
      b.box(.453*s,a+.138,0,.149,1.133,.152,cream)
      panel(b,.453*s,a+.123,.087,.148,.152,red)
    }
  } else if (range===68) {
    for (const s of sides) {
      casing(b,.82*s,.068,.33,.359,.17,.318,navy,brass)
      wire(b,[s*1.31,.117,1.201],[0,h*.655,0],.031,cable)
      b.box(s*1.31,.136,1.201,.21,.148,.207,steel)
      const v=(h*.715-.078)*.34
      for (let i=0;i<3;i++) {
        wire(b,[0,v*i+.104,-.948*(1-i*.333)],[(.819-.243*(i+1))*s,
          v*(i+1)+.08,.33*(1-(i+1)/3)],.054,navy)
      }
    }
    casing(b,0,.057,-.946,.38,.183,.326,navy,steel)
    for (const t of [.42,h*.374,h*.66,h-.128]) {
      const r=t<.5?.226:t<h*.5?.187:.131
      b.rod([0,t-.053,0],[0,t+.041,0],r,navy,7)
    }
    // Shielded feed leading back down into the roof gland.
    wire(b,[.163,h*.626,.091],[.182,.224,.31],.044,cable)
    wire(b,[.234,.237,.371],[.431,.123,.586],.057,cable)
    wire(b,[.431,.123,.586],[1.47,.124,.676],.057,cable)
    casing(b,1.47,.061,.676,.346,.136,.249,iron)
  } else if (range===40) {
    for (const s of sides) {
      for (const t of sides) for (const u of sides) flat(b,.82*s+.102*t,.247,.33+u*.09,.046,.053,glint)
      flat(b,.335*s,.35,0,.067,.834,steel)
      panel(b,.344*s,.188,.517,.067,.184,brass)
      panel(b,.344*s,.188,.53,.033,.054,pitch)
      wire(b,[s*1.261,.267,1.166],[s*1.192,.447,1.089],.07,brass)
    }
    b.box(.119,h*.414,.128,.26,.408,.146,iron)
    panel(b,.125,h*.414,.215,.159,.176,glint)
    panel(b,.125,h*.414,.225,.131,.04,red)
  }
  b.pop()
}

export function station(b,r,j,range) {
  access(b,r,{...j,mast:false,type:'shed'},range)
  if (range<Infinity) dish(b,j,range)
  signal(b,j,range)
}
