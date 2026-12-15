import { District,Lot } from './manhattan/masonry.js'
import { letters,boards } from './manhattan/letters.js'
import { shore,fringe,headland } from './manhattan/shore.js'
import { material,dice } from './manhattan/glass.js'
import { exchange,radiogram,sail } from './manhattan/crowns.js'
import { tenement,derrick } from './manhattan/blocks.js'
import { island } from './manhattan/island.js'
import { harbor } from './manhattan/harbor.js'
import { occupied,uptown } from './manhattan/uptown.js'

// The major uprights, moving uptown. X, distance inland from origin, height
// above roof level, lot width and depth, rotation, architecture, sunset reflection.
const landmarks=[
  [-2124,1215,208,77,69,-.26,1],
  [-1750,922,160,71,45,-.14,11],
  [-1663,1064,199,48,61,-.23,5],
  [-1554,1257,322,77,66,.23,6,.33],
  [-1453,1330,216,55,45,.2,4],
  [-1405,1070,182,47,63,-.23,3],
  [-1296,946,130,48,57,-.05,9],
  [-1193,1116,182,72,43,.23,1],
  [-1108,1225,237,66,42,-.17,5],
  [-1055,1108,248,54,56,.07,3],
  [-964,1168,179,58,52,.11,2,.29],
  [-914,1271,218,78,59,-.17,1],
  [-859,1028,141,61,61,.12,4],
  [-784,1180,181,50,44,-.04,7],
  [-703,1127,209,55,46,-.11,3],
  [-678,1232,285,79,68,-.14,'sail'],
  [-602,1016,142,64,42,-.16,0],
  [-563,1153,214,61,70,-.135,8],
  [-493,1224,171,43,51,-.08,11],
  [-474,944,123,48,42,-.25,7,.41],
  [-416,1214,213,47,53,.09,1],
  [-342,1117,186,63,47,-.24,10],
  [-293,1290,266,64,58,-.12,5],
  [-255,1040,163,47,53,-.25,2,.67],
  [-170,1090,335,102,80,-.25,'exchange'],
  [-125,1273,229,52,48,-.26,6],
  [-81,980,175,49,48,-.22,3],
  [-58,1135,154,42,49,.08,11],
  [1,1213,159,61,65,-.16,2,.11],
  [66,1077,121,42,44,-.13,9],
  [113,1280,168,53,58,-.17,1],
  [154,1053,115,32,45,.13,6,.37],
  [196,1203,102,48,42,.15,4],
  [257,1168,72,46,50,.16,3],
  [355,1111,58,56,52,-.13,0],
  [436,1186,85,37,41,.18,5,.21],
  [473,1102,130,52,38,.08,11],
  [511,982,169,57,57,.11,7],
  [536,1202,198,57,59,.21,2,.64],
  [614,1326,246,67,62,.19,3],
  [630,1040,293,87,76,-.425,'radiogram'],
  [660,1201,238,54,51,.26,7],
  [699,1116,183,47,48,.28,8,.19],
  [742,975,153,52,43,.18,2,.31],
  [855,1180,212,77,49,.06,6],
  [904,1241,243,56,72,.09,1],
  [962,987,128,64,56,-.07,0,.12],
  [1032,1180,212,71,58,.25,4],
  [1062,1306,183,77,44,.21,11],
  [1115,1075,165,52,50,-.12,5],
  [1195,1025,224,52,48,.15,2],
  [1298,1164,261,61,54,.08,3,.22],
  [1349,1036,192,48,65,.22,7],
  [1372,1226,264,55,59,.23,10],
  [1627,1078,176,54,49,.24,4],
  [1734,1240,208,59,52,.04,1],
  [1870,1075,146,52,43,-.23,5],
  [2123,1098,200,77,69,.14,11]
]

// A low notch at the sun. The shoulders should retain a legible rhythm
// of clusters and gaps even as the viewer moves up to the north roof.
function profile(t){
  const points=[
    [-3,.11],[-1.7,.128],[-1.28,.16],[-1.1,.171],[-.9,.19],[-.71,.14],
    [-.59,.18],[-.48,.156],[-.399,.104],[-.31,.165],[-.18,.2],[-.11,.159],
    [-.07,.175],[-.04,.108],[.034,.09],[.112,.108],[.19,.076],
    [.238,.048],[.314,.04],[.355,.051],[.404,.113],[.55,.188],
    [.69,.142],[.8,.17],[.915,.13],[1.13,.19],[1.4,.15],[1.74,.095],[3,.092]
  ]
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i], [old,h]=points[i-1]
    if(t<=x)return h+(y-h)*(t-old)/(x-old)
  }
  return .1
}

function streets(){
  const towers=landmarks.map(site=>site.slice()),r=dice(740383)
  const rows=[712,769,839,914,995,1083,1172,1268,1360,1470,1580,1710,1850,2010,2190,2370,2600,2820,3030]
  for(let i=0;i<rows.length;i++){
    const z=rows[i], scale=Math.min(1.5,.74+.067*i)
    const head=i===0?.048:i===1?.081:i===2?.118:i===3?.154:.25
    const bearing=i<8?-.158:.043
    let next=-2280
    for(let j=0;j<160&&next<2280;j++){
      const w=(23+r()*35)*scale,d=(29+r()*29)*scale
      const x=next+w*.5
      next+=w+scale*(11+r()*17)
      const t=x/z, sun=Math.abs(t-.276)
      const rz=z+(r()-.5)*13
      if(x>2240||Math.abs(x-rz+252)<.57*(w+d)+35&&rz<858)continue
      if(towers.some(([cx,cz,h,cw,cd])=>Math.abs(cz-rz)<.51*(cd+d)+2&&Math.abs(x-cx)<.53*(cw+w)+1))continue
      const size=sun<.105?65:323
      const y=Math.max(2, Math.min(size,Math.min(head,profile(t))*z)*(.18+.88*r()**1.4))
      const h=i===0?Math.max(2,y-8):y
      const k=Math.floor(r()*12)
      const yaw=(x<212?1:-1)*(bearing+.24*(r()-.5))
      const flame=r()<.063&&i>1&&i<11?.24+r()*.28:undefined
      towers.push([x,rz,h,w,d,yaw,k,flame])
    }
  }
  // Pick existing sites in the next streets inland. Distant, translucent
  // uprights show through the channels between the banks of shadow.
  const suggested=[
    [-.94,.153],[-.791,.183],[-.686,.179],[-.647,.16],[-.589,.207],
    [-.467,.179],[-.42,.161],[-.378,.174],[-.348,.168],[-.286,.183],
    [-.195,.15],[-.064,.197],[-.042,.15],[.019,.141],[.068,.119],
    [.121,.137],[.155,.12],[.177,.089],[.389,.119],[.416,.167],
    [.473,.197],[.563,.15],[.641,.19],[.696,.163],[.804,.16],[.87,.135]
  ]
  for(const [direction,rise] of suggested){
    let best=0.03, site
    for(const t of towers){
      const [x,z]=t
      if(z>1490 && z<2090 && Math.abs(x/z-.276)>.109){
        const delta=Math.abs(direction-x/z)+Math.abs(z-1760)*.000009
        if(delta<best){best=delta; site=t}
      }
    }
    if(site)site[2]=Math.min(359,site[1]*rise)
  }
  for(const [x,z,name] of boards){
    const site=towers.find(([cx,cz])=>Math.abs(cx-x)<1&&Math.abs(cz-z)<1)
    if(site)site[8]=name
  }
  return towers
}

export function horizon(ctx,crossing=false){
  const city=material(ctx),rng=dice(578140)
  const areas=Array.from({length:5},()=>new District(crossing))
  const area=(x,z)=>areas[Math.min(4,Math.max(0,Math.floor((x/z+.96)/.386)))]
  for(const [x,z,height,w,d,yaw,k,flare,board] of streets()){
    const a=new Lot(area(x,z),x,-z,yaw,rng())
    let h=height
    if(crossing){
      const rx=.5*(Math.abs(a.c)*w+Math.abs(a.s)*d)
      const rz=.5*(Math.abs(a.c)*d+Math.abs(a.s)*w)
      if(x+rx> -1062 && x-rx<1086 && z-rz<1370)continue
      if(occupied(x,z,rx,rz))continue
      if(z-rz<828){
        const approach=x>0?1482+.199*(z-662):-1437-.253*(z-662)
        if(Math.abs(x-approach)<31+rx+.26*rz)continue
      }
      if(z>1370){
        // Make room above the skyline for the new peaks. Interrupt the
        // taller bands on both sides of the notch with sloping shoulders.
        const gap=Math.abs(x/z-.276)
        const rise=Math.max(0,Math.min(1,(gap-.095)*9))
        const shoulders=89+(189+42*Math.sin(x*.017-z*.024))*rise
        h=Math.min(h*(.84+.18*a.seed),shoulders*(.69+.37*a.seed))
      }
    }
    if(k==='exchange')exchange(a)
    else if(k==='radiogram')radiogram(a)
    else if(k==='sail')sail(a,h,w,d)
    else{
      const full=(z<1430&&Math.abs(x/z)<1.4)||(z<1000&&Math.abs(x/z)<1.95)
      tenement(a,w,d,h,k,flare,full)
      if(board)letters(a,w,d,h,board)
      if(x===-342||x===855||x===-1193||x===113||x===1627)derrick(a,7,h,-7,x>0?-1:1)
    }
  }
  if(crossing)uptown(area,rng)
  for(const side of [-1,1]){
    const outer=new District(crossing)
    fringe(outer,side)
    if(!crossing)headland(outer,side)
    outer.draw(ctx,city,side<0?'The Battery':'Upper East River')
  }
  const quay=new District(crossing)
  shore(quay)
  quay.draw(ctx,city,'South Street • ferry landings')
  areas.forEach((area,i)=>area.draw(ctx,city,'Manhattan • '+(i+1)))
}

export function manhattan(ctx){
  const crossing=ctx.crossing===true
  horizon(ctx,crossing)
  if(crossing)island(ctx,harbor)
}
