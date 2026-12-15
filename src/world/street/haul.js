// Short-wheelbase cab-over. Front is +Z and the driver's side is +X.
// Keep the livery on the largest faces at every distance, including overhead.
import { enamel, lamp, ink, rubber, chrome, patch, stripe } from './motors/sheet.js'
import { tile } from './haul/paint.js'
import { cab } from './haul/cab.js'
export { haulBend, haulPaint, haulColors } from './haul/paint.js'

const print=enamel(0xfdfaff)
const steel={color:0x74717c,kind:'iron'}
const rail={color:0xacaba8,kind:'zinc'}
const lampRed=lamp(0xff2231,1.57), marker=lamp(0xff402e,1.16)
const amber=lamp(0xff983e,1.26)
const light={head:lamp(0xffe9be,1.88),amber}
const wheelR=.409
const {PI,cos,sin}=Math

function wheel(b,sign,axle,near) {
  const spinning=()=>[-wheelR,axle]
  const n=near?16:8, w=axle>0?.988:1.035
  const point=(u,r,d)=>{
    const a=2*PI*u
    return [sign*(w+d),wheelR+r*cos(a),axle+sign*r*sin(a)]
  }
  const inner=axle>0?-.266:-.436
  patch(b,(u,v)=>point(u,wheelR,inner*(1-v)-(near?.042:0)*v),n,1,rubber)
  if(near) {
    // Roll the shoulder of the tyre and set the stamped rim into its side.
    patch(b,(u,v)=>point(u,[wheelR,.37,.251,.21][v],[-.042,0,.006,-.015][v]),
      n,[0,1,2,3],print,spinning)
    for(let j=0;j<8;j++) b.tri(point(0,0,inner),point((j+1)/8,wheelR,inner),
      point(j/8,wheelR,inner),rubber)
  }
  for(let j=0;j<n;j++) {
    const rim=u=>point(u,near?.21:wheelR,near?-.015:0)
    b.tri(point(0,0,.014),rim(j/n),rim((j+1)/n),print,
      [spinning(),spinning(),spinning()])
  }
}

function runningGear(b,near) {
  b.box(0,.644,-.707,1.374,.485,4.845,rubber)
  b.box(0,.802,-.768,2.059,.167,4.701,ink)
  for(const s of [-1,1]) {
    for(const z of [2.04,-2.04]) wheel(b,s,z,near)
    // Fuel tank and the straps under the bed. The passenger side carries
    // a low tool locker instead, with a dark lip on the lid.
    const side=(z,y,l,h,x,color)=>b.quad(
      [s*x,y,z],[s*x,y,z-s*l],[s*x,y+h,z-s*l],[s*x,y+h,z],color)
    if(s>0) {
      if(near) {
        b.rod([.792,.551,-.568],[.792,.551,.83],.199,steel,10)
        for(const z of [-.345,.548]) b.rod([.792,.551,z],[.792,.551,z+.056],.21,ink,10,.21,false)
        b.rod([.902,.664,.248],[.972,.74,.248],.061,rail,6)
      } else side(.83,.364,1.395,.326,.974,steel)
    } else {
      b.box(-.797,.558,.17,.371,.361,1.306,steel)
      if(near) {
        side(-.486,.652,1.31,.04,.991,ink)
        side(-.454,.392,1.243,.012,.995,chrome)
        for(const z of [-.354,.6]) side(z,.597,.101,.085,.994,chrome)
      }
    }
    if(!near) continue
    const guard=(i,r,depth)=>[s*depth,wheelR+r*sin(i*PI/10),-2.04+s*r*cos(i*PI/10)]
    for(let i=0;i<10;i++) {
      b.quad(guard(i,.466,.624),guard(i+1,.466,.624),guard(i+1,.466,1.061),guard(i,.466,1.061),rubber)
      b.quad(guard(i,.434,1.059),guard(i+1,.434,1.059),guard(i+1,.474,1.059),guard(i,.474,1.059),steel)
    }
    for(const z of [-2.523,1.551]) {
      b.box(s*.873,.321,z,.369,.44,.035,rubber)
      b.box(s*.873,.388,z-.02,.343,.031,.028,steel)
    }
    // A sharp thin step under the cab.
    b.box(s*.843,.348,2.802,.362,.104,.593,ink)
    side(2.8+s*.231,.334,.467,.027,1.026,rail)
  }
}

function freight(b,lod) {
  const near=lod===0,mid=lod<2, ghost=lod===3
  const w=mid?1.074:1.1
  const floor=mid?.943:.858,top=mid?3.014:3.04
  const a=1.45,e=-3.153
  const roof=(u,v,d=0)=>[(2*u-1)*w,top+d,a-(a-e)*v]
  patch(b,roof,1,1,print,tile('roof'))
  if(mid) stripe(b,roof,print,.089,.149,.296,.121,.029,1,tile('number'))
  b.quad([-w,floor,a],[w,floor,a],[w,top,a],[-w,top,a],enamel(0xaaa7a4),tileQuad('wear'))
  if(mid) b.quad([-w,floor,e],[w,floor,e],[w,floor,a],[-w,floor,a],rubber)
  for(const s of [-1,1]) {
    const flank=(u,v,d=0)=>[s*(w+d),floor+(top-floor)*v,s===1?a+(e-a)*u:e+(a-e)*u]
    patch(b,flank,1,1,print,tile('wrap'))
    if(!mid) {
      if(!ghost) {
        stripe(b,flank,steel,0,-.012,1,.07,.018)
        stripe(b,flank,rail,0,.949,1,.051,.018)
        stripe(b,flank,print,.052,.006,.896,.035,.041,1,tile('tape'))
      }
      continue
    }
    for(const z of [a-.042,e+.042]) {
      b.box(s*1.065,1.976,z,.064,2.101,.115,steel)
      if(near) {
        b.box(s*1.081,1.975,z,.036,2.08,.072,rail)
        b.box(s*1.088,1.061,z,.024,.229,.092,ink)
      }
    }
    b.box(s*1.047,.953,-.853,.103,.155,4.66,steel)
    b.box(s*1.059,2.975,-.853,.079,.127,4.661,rail)
    stripe(b,flank,print,.027,-.017,.946,.044,.028,1,tile('tape'))
    for(const u of [.041,.952]) {
      const rear=(u>.5)===(s===1)
      stripe(b,flank,rear?marker:amber,u,.008,.025,.019,.039)
      if(near) {
        stripe(b,flank,ink,u-.002,.961,.03,.028,.031)
        stripe(b,flank,rear?marker:amber,u,.965,.024,.019,.039)
      }
    }
    if(!near) continue
    stripe(b,flank,ink,.025,.936,.954,.007,.012)
    stripe(b,flank,rail,.028,.045,.946,.009,.013)
    for(const z of [-2.317,.838]) {
      b.box(s*.999,.812,z,.164,.093,.138,rubber)
      b.box(s*1.033,.801,z,.121,.051,.089,steel)
    }
  }
  if(!mid) return
  b.box(0,2.973,1.452,2.147,.12,.052,rail)
  // Five clearance markers above the cab.
  for(const x of [-.947,-.168,0,.168,.947]) {
    if(near) b.box(x,2.985,1.474,.129,.074,.051,ink)
    b.quad([x-.041,2.965,1.511],[x+.041,2.965,1.511],
      [x+.041,3.006,1.511],[x-.041,3.006,1.511],amber)
  }
  if(!near) return
  for(let i=0;i<8;i++) {
    const u=(2+12*i)/88
    stripe(b,roof,steel,u,.03,.021,.944,.017)
    stripe(b,roof,rail,u+.002,.031,.014,.942,.021)
  }
  for(const x of [-.87,-.71,-.55,.55,.71,.87]) {
    b.quad([x-.026,1.17,1.453],[x,1.17,1.477],[x,2.898,1.477],[x-.026,2.898,1.453],steel)
    b.quad([x,1.17,1.477],[x+.026,1.17,1.453],[x+.026,2.898,1.453],[x,2.898,1.477],rail)
  }
}

// Flat panels perpendicular to the road. The reverse view reads +X to -X.
function tileQuad(name) {
  const uv=tile(name)
  return [uv(0,0),uv(1,0),uv(1,1),uv(0,1)]
}

function gate(b,lod) {
  const near=lod===0,mid=lod<2
  const rear=(u,v,d=0)=>[1.1-2.2*u,v,-3.153-d]
  stripe(b,rear,enamel(0xd1caca),0,mid?.89:.86,1,mid?2.126:2.18,0,1,tile('shutter'))
  if(lod===3) {
    stripe(b,rear,lampRed,.022,.706,.956,.239,.072,1,tile('pair'))
    return
  }
  stripe(b,rear,print,.256,1.788,.488,.455,.018,1,tile('wrap'))
  if(mid) stripe(b,rear,print,.121,2.588,.057,.138,.022,1,tile('number'))
  if(near) for(let j=0;j<3;j++) {
    stripe(b,rear,0x5c4450,.257,1.825+.201*j,.486,.008,.026)
  }
  for(const u of [.027,.87]) {
    stripe(b,rear,lampRed,u,.742,.103,.159,.091)
    if(!mid) continue
    stripe(b,rear,amber,u,.912,.103,.057,.095)
    stripe(b,rear,marker,u,.636,.103,.088,.098)
    if(near) {
      stripe(b,rear,chrome,u+.005,.623,.09,.015,.107)
      stripe(b,rear,marker,u+.014,.782,.075,.024,.104)
      stripe(b,rear,marker,u+.014,.841,.075,.018,.104)
    }
  }
  if(!mid) {
    stripe(b,rear,steel,.001,.613,.998,.315,.032)
    for(const u of [.002,.922]) stripe(b,rear,steel,u,.86,.076,2.147,.037)
    stripe(b,rear,steel,.001,2.879,.998,.149,.046)
    stripe(b,rear,print,.076,.351,.848,.105,.053,1,tile('tape'))
    return
  }
  for(const s of [-1,1]) {
    b.box(s*1.011,1.892,-3.17,.145,2.209,.095,steel)
    b.box(s*.915,.79,-3.161,.343,.438,.134,ink)
    b.box(s*.564,.583,-3.029,.135,.487,.198,steel)
    if(!near) continue
    b.box(s*1.041,1.952,-3.198,.039,1.965,.059,rail)
    b.box(s*.938,1.965,-3.207,.034,1.933,.05,ink)
    for(const y of [1.108,2.765])
      b.box(s*.991,y,-3.209,.084,.075,.036,rail)
    b.box(s*.898,.408,-3.203,.136,.144,.133,rubber)
  }
  b.box(0,2.968,-3.172,2.194,.138,.113,steel)
  b.box(0,.903,-3.163,2.139,.121,.119,steel)
  b.box(0,.384,-3.157,1.979,.122,.19,rail)
  stripe(b,rear,print,.067,.344,.866,.081,.111,1,tile('tape'))
  stripe(b,rear,print,.421,.661,.158,.165,.105,1,tile('plate'))
  stripe(b,rear,print,.453,.702,.042,.078,.117,1,tile('number'))
  for(const u of [.024,.396,.474,.552,.924]) {
    if(near) stripe(b,rear,ink,u-.005,2.924,.062,.083,.086)
    stripe(b,rear,marker,u,2.94,.052,.05,.096)
  }
  if(!near) return
  b.box(0,.749,-3.101,1.469,.168,.172,rubber)
  // Bottom seal, grab handle, offset hasp and loop of the pull strap.
  b.box(0,.995,-3.15,1.821,.066,.087,rail)
  b.box(0,1.028,-3.159,1.83,.017,.056,ink)
  for(const x of [.322,.552]) b.box(x,1.228,-3.19,.04,.071,.099,steel)
  b.box(.437,1.23,-3.234,.276,.037,.058,rail)
  b.box(0,1.065,-3.186,.203,.204,.074,steel)
  b.box(-.063,1.153,-3.224,.327,.056,.049,rail)
  b.box(.03,1.091,-3.244,.065,.114,.051,ink)
  b.box(.03,1.077,-3.256,.049,.061,.04,0xf0b45e)
  b.beam([-.311,1.081,-3.198],[-.256,.812,-3.239],.041,.022,ink)
  b.beam([-.256,.812,-3.239],[-.245,1.083,-3.201],.041,.021,0x564454)
}

export function haul(b,lod=0) {
  freight(b,lod)
  gate(b,lod)
  if(lod<2) runningGear(b,lod===0)
  else if(lod===2) {
    b.box(0,.613,-.159,1.892,.512,5.935,rubber)
    b.quad([-.964,.29,3.241],[.964,.29,3.241],[.964,.412,3.241],[-.964,.412,3.241],rubber)
    for(const s of [-1,1]) for(const z of [-2.04,2.04]) {
      const at=(u,v)=>[1.024*s,.816*v,z+(.5-u)*.816*s]
      patch(b,at,1,1,print,tile('wheel'))
      b.quad([s*.674,.008,z],[s*1.015,.008,z],[s*1.015,.421,z],[s*.674,.421,z],rubber)
    }
  } else {
    // Keep a dark undercarriage at an apparent height of just a few pixels.
    b.quad([0,.018,2.374],[0,.018,-2.374],[0,.872,-3.15],[0,.872,3.15],
      rubber,[[0,2],[1,2],[1,2],[0,2]])
  }
  cab(b,lod,light)
}
