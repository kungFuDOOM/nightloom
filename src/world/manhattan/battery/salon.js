import {rng} from '../../batch.js'
import {stamp} from '../../borough/attic/herbarium.js'
import {tile as decal} from '../../borough/iron/atlas.js'
import {place,material,panel,drum,tile,rail,brass,bronze,oak,ipe,iron,rib,gilt,shade,ivory,opal} from './setting.js'
import {bed} from './planting.js'
import {landing} from './landing.js'

const stone=material(0xbfb5ad), cobalt=material(0x30395c,'paint'), pale=material(0xefdec6,'cloth')
const enamel=material(0x236c72,'paint'), burgundy=material(0x982e43,'paint')
const tartan=material(0xd85544,'cloth'), cloth=material(0x386f70,'cloth')
const water=material(0x386573,'glass',.73,-.32)
const foam=material(0xaccabf,'glass',1,-.63)
const teals=[0x4e7982,0x568080,0x345970,0x80b6aa,0x436467].map(c=>material(c,'glass',.79,-.36))
const worn=material(0x79666d,'sand',.76)
const paper=material(0xe7cfb2,'paper'), ash=material(0x694e59,'paper')
const sage=material(0xcbd690,'leaf')
const leaves=[0xce7742,0x984338,0xeeaa50,0x6e7743,0x965445].map(c=>material(c,'leaf'))

function bench(site,x,z,length,angle=0) {
  site.solid(x,.245,z,length,.49,.76,false,angle)
  site.seat(x-length*.185,z-.094,angle+Math.PI,.489)
  site.draw(125,b=>{
    b.push(x,0,z,angle)
    drum(b,0,0,0,length-.42,.35,.5,stone)
    b.box(0,.417,0,length,.14,.75,oak)
    b.pop()
  })
  site.draw(36,b=>{
    b.push(x,0,z,angle)
    tile(b,0,.082,0,length,.79,worn)
    tile(b,0,.089,0,length-.19,.65,shade)
    for(let i=1;i<6;i++) tile(b,0,.494,(i-3)*.125,length,.015,ipe)
    for(const s of [-1,1]) {
      const u=s*(length*.5-.39)
      b.box(u,.523,0,.065,.065,.74,bronze)
      b.box(u,.308,.378,.065,.494,.055,bronze)
      b.box(u,.308,-.378,.065,.494,.055,bronze)
    }
    // Save the far end of a bench for a half-read programme or a parcel.
    if(length>3.25) {
      b.push(length*.253,.489,.014,-.37)
      if(site.seed&2) {
        b.box(0,.157,0,.346,.31,.211,paper)
        tile(b,0,.316,0,.337,.2,ash)
        for(const a of [-1,1]) {
          b.beam([-.116,.296,.086*a],[-.072,.454,.086*a],.013,.019,oak)
          b.beam([.116,.296,.086*a],[.072,.454,.086*a],.013,.019,oak)
          b.box(0,.452,.086*a,.15,.017,.016,oak)
          panel(b,0,.167,.108*a,.261,.068,burgundy)
        }
      } else {
        b.box(0,.011,0,.313,.022,.414,paper)
        tile(b,0,.026,-.138,.262,.068,cobalt)
        tile(b,-.065,.027,.034,.119,.196,burgundy)
        for(let i=0;i<6;i++) tile(b,.071,.027,i*.029-.05,.112,.012,ash)
        b.rod([.282,.004,0],[.282,.157,0],.047,ivory,7,.065)
        b.rod([.282,.055,0],[.282,.111,0],.056,burgundy,7,.061,false)
        b.rod([.282,.151,0],[.282,.17,0],.069,rib,7,.064)
      }
      b.pop()
    }
    b.pop()
  })
}

// A shallow runnel, only ankle deep. The fluted centrepiece is a set of
// swept bronze reeds on a dark basalt base. Broken glazes follow the ripples.
function basin(site,x,z,length,d,n) {
  const R=rng(site.seed+19), at=length*.5
  const plinth=(length-3.1)*.29
  const lean=R()<.5?1:-1, footing=lean*plinth
  site.solid(x+lean*plinth,.29,z,1.43,.58,1.32)
  site.solid(x+footing,1.56,z-.1,.71,2,.49)
  site.light(x+footing,1.02,z+.61,4.2,0xffb758,.41)
  site.draw(190,b=>{
    b.push(x,0,z)
    drum(b,0,0,0,length,.18,d,cobalt,water)
    for(const s of [-1,1]) {
      drum(b,0,.18,s*(d/2-.13),length,.117,.26,stone,ivory)
      drum(b,s*(at-.13),.18,0,.26,.117,d-.52,stone,ivory)
    }
    drum(b,footing,0,0,1.43,.58,1.32,rib,bronze)
    drum(b,footing,.58,-.1,.76,.34,.53,bronze,brass)
    b.pop()
  })
  site.solid(x,.087,z,length,.174,d)
  site.draw(125,b=>{
    b.push(x+footing,.77,z)
    const random=rng(site.seed+25)
    for(let i=0;i<n;i++) {
      const t=(i-(n-1)*.5)/n, h=2.35+random()*1.82
      const path=(l,r)=>[.69*t+(t*2+.37)*l*l+r*(1-l*l),h*l,-.1+.43*t-l*.52+r*.55]
      let a=path(0,-.12), c=path(0,.12)
      for(let j=1;j<4;j++) {
        const u=path(j*.25,-.24), v=path(j*.25,.24)
        b.quad(a,c,v,u,i%2?bronze:brass)
        b.quad(a,u,[u[0],u[1],u[2]-.15],[a[0],a[1],a[2]-.15],i%2?iron:bronze)
        a=u; c=v
      }
      b.tri(a,c,path(1,0),brass)
    }
    b.pop()
  })
  site.draw(70,b=>{
    b.push(x,0,z)
    const random=rng(site.seed+21)
    tile(b,0,.085,0,length+.21,d+.22,shade)
    const lanes=Math.ceil(length*.91)
    for(let i=0;i<lanes;i++) {
      const u=(i+.5-lanes/2)*(length-.58)/lanes
      tile(b,u,.203,0,(length-.58)/lanes-.03,d-.57,teals[2*(i%2)])
    }
    for(let i=0;i<Math.floor(length*d*1.56);i++) {
      const u=(random()-.5)*(length-2), v=(random()-.5)*(d-.83)
      const l=.13+random()*.59
      b.quad([u-l,.231,v],[u+l,.228,v+.05],[u+.36*l,.233,v+.08],[u-l*.41,.232,v+.09],
        i%8===0?foam:teals[i%5])
    }
    for(let i=1;i<length/.48-.2;i++) {
      for(const s of [-1,1]) tile(b,i*.48-at,.308,s*(d/2-.128),.014,.25,bronze)
    }
    b.pop()
  })
  site.draw(36,b=>{
    b.push(x,0,z)
    for(const s of [-1,1]) {
      panel(b,0,.127,s*(d*.5+.011),length,.032,gilt)
      tile(b,s*(at-.26),.31,0,.046,d-.46,brass)
      tile(b,0,.311,s*(d/2-.23),length-.46,.042,brass)
      panel(b,footing,.385,s*.664,1.32,.048,gilt)
      tile(b,footing,.591,s*.598,1.43,.056,gilt)
      for(let i=0;i<4;i++) {
        const u=footing+s*(.81+i*.235)
        tile(b,u,.262,.21+i*.065,.12,.024,gilt)
        tile(b,u+.049,.262,-.47+i*.033,.14,.061,foam)
      }
    }
    for(const u of [-at+.86,at-.86]) {
      for(const s of [-1,1]) {
        for(let i=0;i<3;i++) tile(b,u,.249,s*(d/2-.47)-i*.061*s,.22,.029,foam)
      }
    }
    b.pop()
  })
}

function canopy(site,x,z,fabric,offset) {
  const at=i=>[x+1.77*Math.sin(i*.7854+offset),2.38,z+1.77*Math.cos(i*.7854+offset)]
  const peak=[x,2.91,z]
  site.solid(x,1.25,z,.088,2.5,.088,false,0,.044)
  site.solid(x,2.555,z,3.36,.31,3.36,false,0,1.68)
  site.light(x,1.99,z,4,0xffb276,.34)
  site.draw(Infinity,b=>{
    for(let i=0;i<8;i++) b.tri(at(i),at(i+1),peak,i%2?fabric:pale)
  })
  site.draw(125,b=>{
    b.rod([x,0,z],[x,2.99,z],.043,oak,5,.036,false)
    for(let i=0;i<8;i++) {
      const a=at(i), c=at(i+1)
      b.quad([a[0],2.253,a[2]],[c[0],2.253,c[2]],c,a,i%2?fabric:pale)
    }
  })
  site.draw(36,b=>{
    b.rod([x,2.06,z],[x,2.27,z],.114,opal,6,.179)
    b.rod([x,2.27,z],[x,2.34,z],.225,brass,8,.08,false)
    for(let i=0;i<8;i++) {
      const a=at(i), c=at(i+1)
      b.quad(a,peak,[x,2.84,z],[a[0],2.334,a[2]],bronze)
      b.tri([a[0],2.254,a[2]],[(a[0]+c[0])*.5,2.15,(a[2]+c[2])*.5],[c[0],2.254,c[2]],i%2?fabric:pale)
      b.quad([a[0],2.222,a[2]],[a[0],2.239,a[2]],
        [(a[0]+c[0])*.5,2.195,(a[2]+c[2])*.5],[(a[0]+c[0])*.5,2.173,(a[2]+c[2])*.5],gilt)
    }
    b.rod([x,2.912,z],[x,3.015,z],.072,brass,6,.061)
  })
}

function supper(site,x,z,tone,awning=true) {
  const clothColor=tone%2?tartan:cloth
  const lacquer=tone%2?burgundy:enamel
  const seed=(site.seed+301*x)|0, R=rng(seed)
  if(awning) canopy(site,x,z,clothColor,R())
  site.solid(x,.39,z,1.26,.78,1.26,false,0,.63)
  const chairs=[]
  for(let i=0;i<3;i++) {
    const yaw=[1.515,-1.47,0][i]+(R()-.5)*.19
    const r=.924+R()*.121
    const cx=x-r*Math.sin(yaw), cz=z-r*Math.cos(yaw)
    chairs.push([cx,cz,yaw])
    site.solid(cx,.37,cz,.46,.74,.5,false,yaw)
    if(i<2) site.seat(cx,cz,yaw,.46,true)
  }
  site.draw(70,b=>{
    b.rod([x,.715,z],[x,.78,z],.64,ivory,9)
    b.rod([x,0,z],[x,.723,z],.133,rib,6,.084,false)
    for (const [cx,cz,yaw] of chairs) {
      b.push(cx,0,cz,yaw)
      drum(b,0,.403,0,.467,.06,.494,lacquer,lacquer)
      panel(b,0,.718,-.236,.469,.34,lacquer)
      for (const s of [-1,1]) {
        b.quad([s*.21,0,-.24],[s*.21,0,-.187],[s*.21,.832,-.212],[s*.21,.832,-.256],bronze)
        panel(b,s*.21,.22,.2,.044,.44,bronze)
      }
      b.pop()
    }
  })
  site.draw(36,b=>{
    b.rod([x,.069,z],[x,.079,z],.71,worn,9)
    b.rod([x,.078,z],[x,.107,z],.36,bronze,8)
    b.rod([x,.699,z],[x,.727,z],.645,bronze,9,.645,false)
    for(const [index,[cx,cz,yaw]] of chairs.entries()) {
      b.push(cx,0,cz,yaw)
      tile(b,0,.083,0,.54,.621,worn)
      panel(b,0,.81,-.241,.43,.021,brass)
      tile(b,0,.471,0,.43,.46,clothColor)
      for(const s of [-1,1]) {
        panel(b,s*.21,.424,-.233,.041,.84,bronze)
        b.quad([s*.21,0,.159],[s*.21,0,.2],[s*.21,.419,.2],[s*.21,.419,.159],bronze)
      }
      b.box(0,.177,.187,.429,.034,.032,lacquer)
      b.box(0,.875,-.231,.483,.049,.042,bronze)
      if(index===2) {
        const folded=tone%2?cloth:pale
        b.quad([-.17,.872,-.275],[.136,.878,-.269],[.103,.919,-.204],[-.193,.911,-.193],folded)
        b.quad([-.121,.197,-.312],[.183,.22,-.326],[.136,.878,-.269],[-.17,.872,-.275],folded)
        b.quad([-.191,.527,-.147],[.063,.542,-.146],[.103,.919,-.204],[-.193,.911,-.193],folded)
        panel(b,-.073,.568,-.144,.208,.031,tartan)
      }
      b.pop()
    }
    // Two covers have gone down. One cup is untouched.
    for(const s of [-1,1]) {
      tile(b,x+.35*s,.792,z,.314,.408,clothColor)
      b.rod([x+.35*s,.797,z],[x+.35*s,.838,z],.114,opal,8,.134)
      b.rod([x+.35*s,.821,z],[x+.35*s,.84,z],.088,pale,7,.092)
    }
    b.rod([x+.18,.78,z+.324],[x+.18,.905,z+.324],.043,ivory,6,.054)
    b.rod([x+.18,.906,z+.324],[x+.18,.912,z+.324],.043,ipe,6)
    tile(b,x-.23,.805,z-.266,.14,.215,pale)
    tile(b,x-.23,.813,z-.219,.109,.013,burgundy)
    for(let i=0;i<3;i++) tile(b,x-.23,.814,z-.254-i*.021,.085,.005,rib)
    for(const t of [-1,1]) {
      tile(b,x+.18*t,.799,z,.014,.224,bronze)
      tile(b,x+.18*t,.805,z+.076,.031,.089,brass)
    }
  })
}

// A single walkable sun shade on a pair of slender cantilevered frames.
function arbor(site,x,z,length) {
  site.solid(x,3.06,z,length,.16,3.48,true)
  site.light(x,2.2,z,6.1,0xffc676,.43)
  const bays=Math.ceil((length-1.42)/6.6)
  const posts=Array.from({length:bays+1},(_,i)=>x+(i/bays-.5)*(length-1.42))
  for(const a of posts) site.solid(a,1.5,z-1.37,.184,3,.184)
  site.draw(Infinity,b=>{
    drum(b,x,2.98,z,length,.16,3.48,bronze,oak,ipe)
    for(const a of posts) drum(b,a,0,z-1.37,.184,3,.184,iron)
  })
  site.draw(125,b=>{
    b.box(x,2.84,z-1.37,length-.16,.308,.248,rib)
    b.box(x,2.897,z+1.59,length-.16,.184,.161,bronze)
    for(const a of posts) {
      b.beam([a,2.2,z-1.37],[a,2.914,z+1.23],.13,.14,bronze)
      b.box(a,2.908,z,.168,.15,3.38,rib)
      b.box(a,2.6,z-1.37,.21,.12,.21,brass)
    }
    panel(b,x,3.053,z+1.748,length,.038,gilt)
    for(let i=0;i<Math.floor(length/.38);i++) {
      const u=x-length*.5+.17+i*.38
      tile(b,u,3.162,z,.091,3.44,bronze)
      tile(b,u,2.961,z,.089,-3.44,bronze)
    }
  })
  site.draw(70,b=>{
    const n=Math.ceil(length/3.52)
    for(let i=0;i<n;i++) {
      const left=x+(i/n-.5)*length, right=left+length/n
      b.quad([left,3.177,z+1.75],[right,3.177,z+1.75],
        [right,3.177,z-1.75],[left,3.177,z-1.75],sage,decal('herbs'))
      b.quad([left,2.68,z+1.781],[right,2.68,z+1.784],
        [right,3.394,z+1.642],[left,3.401,z+1.678],sage,decal('roses'))
    }
    for(const a of posts) {
      const v=z+1.69
      b.quad([a-.18,3.25,v],[a+.18,3.22,v],[a+.36,2.29,v+.24],[a-.24,2.32,v+.21],sage,stamp('thyme'))
    }
  },'iron')
  site.draw(36,b=>{
    for(let i=0;i<bays;i++) {
      const a=(posts[i]+posts[i+1])*.5
      b.rod([a,2.96,z],[a,2.52,z],.018,bronze,4,.018,false)
      b.rod([a,2.52,z],[a,2.395,z],.068,brass,6,.216,false)
      b.rod([a,2.395,z],[a,2.35,z],.171,opal,6,.138)
    }
  })
}

function fallen(s) {
  s.draw(36,b=>{
    const r=rng(s.seed+504)
    for(let i=0;i<s.w*1.07;i++) {
      const u=(r()-.5)*(s.w-.4), z=s.d*.5-.164-r()**2*(s.d-.34)
      const x=u+.023, h=.079+i*.000128, l=.042+r()*.094
      b.tri([u,h,z],[u+l,h,z-.032],[x+l*.25,h+.017,z+.066],leaves[i%5])
      if(i%3===0) b.tri([u,h,z],[x,h+.021,z+.052],[u-.057,h,z+.043],leaves[(i+2)%5])
    }
  })
}

// Lay the seams in stretcher bond, with a single darker frame to pick
// out the court from a distance. Never continue a rug through a wall.
function paving(s,tone) {
  const {w,d}=s
  const rim=tone%2?ipe:iron, wash=tone%2?material(0xb8846b):material(0x968c95)
  s.draw(190,b=>{
    tile(b,0,.027,0,w,d,rim)
    tile(b,0,.048,0,w-.54,d-.54,wash)
  })
  s.draw(70,b=>{
    const r=rng(s.seed), a=Math.ceil(d/.87), n=Math.ceil(w/1.64)
    for(let i=1;i<a;i++) tile(b,0,.064,(d-.54)*(i/a-.5),w-.54,.026,rim)
    for(let i=0;i<a;i++) {
      const z=(d-.54)*((i+.5)/a-.5)
      for(let j=1;j<n;j++) {
        if(r()<.52) continue
        const x=(w-.54)*((j+(i%2)*.5)/n-.5)
        tile(b,x,.062,z,.021,(d-.54)/a,rim)
      }
    }
    for(const sign of [-1,1]) {
      tile(b,sign*(w*.5-.145),.049,0,.038,d-.25,brass)
      tile(b,0,.049,sign*(d*.5-.145),w-.25,.038,brass)
    }
  })
}

function furnish(site,scheme,tone,lip=null) {
  const {w,d}=site, edge=d*.5-.75
  paving(site,tone)
  fallen(site)
  if(scheme==='cascade') {
    bed(site,0,edge,w-.48,tone,Math.max(1,Math.floor(w/6)),lip)
    if(d>5.9) bench(site,w*.17,edge-1.28,w*.31)
  } else if(scheme==='water') {
    basin(site,-w*.046,-.31,w-6.85,Math.min(d-4,3.47),7)
    bench(site,0,edge-.29,Math.min(6,w*.36))
    bed(site,w*.5-1,0,2.88,tone,1)
  } else if(scheme==='vine') {
    arbor(site,0,.14,w-3.1)
    bed(site,0,edge,w-.32,tone,0,lip)
    supper(site,-w*.19,.22,tone,false)
    bench(site,w*.2,.46,w*.23)
  } else if(scheme==='tea') {
    bed(site,w*.24,edge,w*.45,tone,1,lip)
    supper(site,-w*.26,.17,tone)
    if(w>14) supper(site,w*.088,-.48,tone)
    else bench(site,w*.24,0,w*.26)
  } else {
    bed(site,-w*.31,edge,w*.33,tone,1,lip)
    bed(site,w*.31,edge,w*.33,tone,1,lip)
    bench(site,-w*.23,edge-1.35,w*.32)
    bench(site,w*.23,edge-1.35,w*.32)
  }
  if(lip!==null) rail(site,0,d*.5+.08,w)
}

const directions={river:0,north:Math.PI*.5,sunset:Math.PI,south:-Math.PI*.5}
export function terrace(p,m,side,w,d,theme,tone=0,offset=0) {
  const a=directions[side], length=(side==='river'||side==='sunset'?m.d:m.w)
  const yaw=m.yaw+a, lip=d*.5+.48, inset=length*.5-lip
  const x=m.x+Math.cos(yaw)*offset+Math.sin(yaw)*inset
  const z=m.z-Math.sin(yaw)*offset+Math.cos(yaw)*inset
  const site=place(p,m,x,z,w,d,yaw)
  furnish(site,theme,tone,lip)
  landing(p,m,site,theme)
}

export function court(p,x,z,w,d,theme,tone=0,yaw=0) {
  const site=place(p,null,x,z,w,d,yaw)
  furnish(site,theme,tone)
}
