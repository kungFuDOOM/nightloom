import { object, pi, metal, enamel, ink, gold, iron, rim, cap, panel, disk, foot, tubing } from './form.js'
import { islandPhase } from '../transit/routes.js'
import { uv } from './print.js'

const shaft=[metal(0x365865),metal(0x55546a),metal(0x62414b)]
const shade=[metal(0x3f7c77),metal(0x956847),metal(0xb15b45)]
const crown=[metal(0x688481),metal(0xc49369),metal(0xe8b665)]
const amber=enamel(0xe98d32)
const enamelInk=enamel(0x203448)
const green=enamel(0x1f665c)
const label={color:0xffffff,kind:'paint',glow:.38}
const glass={color:0xffefc6,kind:'glass',glow:1.53}

// These are flared iron castings around a shared anchor. A stamped brass
// band catches the street-facing rake of the sun.
function socle(b,color,trim) {
  cap(b,.035,.192,.21,.148,color)
  cap(b,.21,.148,.63,.131,color)
  cap(b,.63,.147,.73,.11,trim)
  cap(b,.73,.11,.84,.088,color)
  cap(b,.028,.194,.058,.207,trim)
  foot(b,0,0,.236,.218)
}
function pedestal(b,q) {
  socle(b,shaft[q.accent],crown[q.accent])
  cap(b,1.01,.104,1.062,.1,shade[q.accent])
  if (q.seed%5===0) {
    b.box(0,2.34,-.125,.37,.482,.05,iron)
    panel(b,0,2.38,-.153,.305,.355,enamel(0xebd2b1))
  } else if (q.seed%41===0) {
    b.box(0,1.53,-.115,.241,.314,.034,ink)
  }
}
// A curved neck built from mitred quadrilateral sections; the outer facet
// is a long highlight instead of a crease at every tube joint.
function crook(b,q) {
  const {accent:a,h,reach:z}=q
  const lift=[.83,.53,.77][a]
  const path=[
    [h-.93,0,.087],[h-.13,z*.08,.08],[h+lift*.8,z*.34,.073],
    [h+lift,z*.71,.063],[h+lift*.81,z*.942,.06],[h+.22,z,.061]
  ]
  let last
  for(let i=0;i<path.length;i++) {
    const [y,v,r]=path[i], p=path[i?i-1:0], t=path[i+1]??path[i]
    const dy=t[0]-p[0], dz=t[1]-p[1], inv=r/Math.hypot(dy,dz)
    const row=[[-r,y,v],[0,y+dz*inv,v-dy*inv],[r,y,v],[0,y-dz*inv,v+dy*inv]]
    if(last) for(let j=0;j<4;j++) {
      const m=(j+1)%4
      b.quad(last[j],row[j],row[m],last[m],j<2?crown[a]:shaft[a])
    }
    last=row
  }
}
function lantern(b,q) {
  const {h,reach:z,accent:a,light}=q
  b.rod([0,.02,0],[0,h-.86,0],.105,shaft[a],4,.072,false)
  crook(b,q)
  const radius=[.275,.336,.307][a]
  cap(b,h+.109,radius,h+.297,.06,shade[a],6,0,z)
  cap(b,h-.182,a===1?.144:.078,h+.111,radius-.032,
    {...glass,color:light},6,0,z)
}
function detail(b,q) {
  const {h,reach:z,accent:a}=q
  const r=[.275,.336,.307][a]
  cap(b,h+.062,r+.015,h+.141,r,crown[a],7,0,z)
  cap(b,h-.24,.061,h-.168,a===1?.159:.107,shaft[a],6,0,z)
  cap(b,h-.24,.061,h-.27,0,crown[a],6,0,z)
  cap(b,h+.265,.109,h+.36,.061,crown[a],6,0,z)
  cap(b,h-1.34,.108,h-1.21,.12,shade[a])
  if (a===1) tubing(b,[[0,h-1.3,0],[0,h+.28,z*.75],[0,h+.4,z*.94]],.033,shaft[a],3)
  else {
    tubing(b,[[0,h-1.29,0],[0,h-.46,z*.36],[0,h+.45,z*.63],[0,h+.73,z*.81]],.036,shaft[a],3)
    b.tri([0,h-.8,0],[0,h-1.23,0],[0,h+.3,z*.61],shade[a])
  }
  if (q.band) {
    for(const y of [2.95,4.35]) b.rod([0,y,0],[0,y,1.07],.027,rim,4,.027,false)
    for(const y of [2.95,4.35]) cap(b,y-.05,.108,y+.05,.111,crown[a])
  }
}
function close(b,q) {
  const {h,reach:z,accent:a}=q
  for(const s of [-1,1]) {
    b.rod([.089*s,.065,.108],[.077*s,.62,.112],.018,crown[a],4,.008,false)
    if(a!==1) {
      const x=s*.065
      tubing(b,[[x,h-.215,z],[x*3.8,h+.064,z],[x*1.85,h+.22,z]],.016,shaft[a],3)
    }
  }
  if (q.seed%5===0) {
    disk(b,0,2.454,-.158,.081,.081,0xcf4540,9)
    disk(b,0,2.454,-.161,.06,.06,0xf5dfbb,9)
    b.quad([-.064,2.393,-.164],[.053,2.52,-.164],[.072,2.509,-.164],[-.048,2.38,-.164],0xcc393b)
    for(let i=0;i<3;i++) panel(b,0,2.26+i*.031,-.16,i===1?.147:.213,.011,ink)
  }
  if(a===2) {
    // Paired gold scrolls, taking the weight of a hanging opal globe.
    for(const s of [-1,1]) {
      const u=s*.091
      tubing(b,[[u,h-.625,z*.1],[u,h-.276,z*.107],[u,h-.283,z*.246],[u,h-.447,z*.222],[u,h-.406,z*.17]],.025,crown[a],4)
    }
  } else if (a===1) {
    cap(b,h-1.446,.127,h-1.342,.101,crown[a],6)
    cap(b,h-1.528,.091,h-1.446,.127,shade[a],6)
  }
}
function printFlag(b,q) {
  const poster={kind:'cloth',color:0xffdcbf,glow:.26}
  const tex=uv(q.accent===2?'trio':'ferry')
  const u=tex[0][0],v=tex[1][0],base=tex[0][1],span=tex[2][1]-base
  for(const s of [-1,1]) {
    b.push(.012*s,3.65,.572,s*pi*.5)
    for(let i=0;i<4;i++) {
      const low=-.694+.347*i,high=low+.347
      const a=base+i*span*.25,d=a+span*.25
      b.quad([-.405,low,0],[.405,low,0],[.405,high,0],[-.405,high,0],
        poster,[[u,a],[v,a],[v,d],[u,d]])
    }
    b.pop()
  }
}
function notice(b) {
  b.push(0,1.53,-.139,pi)
  panel(b,0,0,0,.24,.314,{kind:'paper',color:0xfbe8c1},'flyers')
  b.pop()
}

export function lamp(p,q) {
  const o=object(p,q)
  o.solid(0,(q.h-.6)*.5,0,.22,q.h-.6,.22,{r:.11})
  o.draw(282,lantern)
  o.draw(94,detail)
  o.draw(63,pedestal)
  o.draw(32,close)
  if (q.band) o.draw(72,printFlag,true)
  if (q.seed%5!==0 && q.seed%41===0) o.draw(28,notice,true)
}

function mast(b) {
  b.rod([0,0,0],[0,6.95,0],.122,iron,4,.078,false)
}
function spans(b,q) {
  for (const {dx,dz,reach:x,y} of q.heads) {
    b.push(0,0,0,Math.atan2(dx,dz))
    b.rod([0,y+.18,0],[x*.39,y+.63,0],.099,iron,4,.074,false)
    b.rod([x*.39,y+.63,0],[x+.09*Math.sign(x),y+.73,0],.074,iron,4,.06,false)
    b.box(x,y+.617,0,.121,.28,.128,iron)
    b.box(x,y,0,.461,1.085,.258,amber)
    panel(b,x,y,.134,.414,1.05,enamelInk)
    b.pop()
  }
}
function signs(b,q) {
  for (const {dx,dz,reach:x,y} of q.heads) {
    b.push(0,0,0,Math.atan2(dx,dz))
    b.rod([0,y+.955,0],[x*.78,y+.684,0],.021,rim,3,.014,false)
    b.rod([x*.23,y+.46,0],[x*.38,y+.825,0],.027,iron,3,.023,false)
    // Place each pedestrian signal along the kerb, looking back towards
    // the opposite crossing. Both faces of the junction share a pushbutton.
    const side=-Math.sign(x)
    b.box(.492*side,2.628,0,.518,.562,.238,amber)
    b.rod([.076*side,2.628,0],[.246*side,2.628,0],.054,iron,4,.054,false)
    b.pop()
  }
  for(const angle of [0,pi/2]) {
    b.push(0,angle?3.51:3.99,0,angle)
    const offset=(angle?-1:1)*q.s
    b.box(offset*.987,0,0,1.786,.42,.065,green)
    b.box(offset*.112,0,0,.204,.24,.133,iron)
    b.pop()
  }
  cap(b,6.89,.13,7.04,.032,rim)
}
function names(b,q) {
  for(const {dx,dz,reach} of q.heads) {
    const phase=islandPhase(-932+118*q.i,-691-96*q.j,!!dz)
    b.push(0,0,0,Math.atan2(dx,dz))
    panel(b,-.492*Math.sign(reach),2.628,.127,.487,.513,
      {kind:'light',color:0xffffff,glow:1.45,ao:-30-phase},'walk')
    b.pop()
  }
  for(const angle of [0,pi/2]) {
    b.push(0,angle?3.51:3.99,0,angle)
    b.push((angle?-1:1)*q.s*.987,0,0)
    for(const a of [0,pi]) {
      b.push(0,0,0,a)
      panel(b,0,0,.039,1.76,.402,label,angle?q.i-1:15+q.j)
      b.pop()
    }
    b.pop()
    b.pop()
  }
}
function signals(b,q) {
  for (const {dx,dz,reach:x,y} of q.heads) {
    const side=-Math.sign(x)
    b.push(0,0,0,Math.atan2(dx,dz))
    b.box(.492*side,2.893,.161,.538,.032,.192,enamelInk)
    b.pop()
    b.push(x*dz,y,-x*dx,Math.atan2(dx,dz))
    for(let i=-1;i<=1;i++) {
      const center=i*.32
      disk(b,0,center,.146,.14,.14,[0x184244,0x543e3b,0x613042][i+1],8)
      let a,brow
      for(let j=0;j<6;j++) {
        const t=pi*(j*.236-.09)
        const u=Math.cos(t)*.154, v=Math.sin(t)*.154, z=.237+v*.71
        const next=[u,center+v,.13], tip=[u,center+v,z]
        if(j) b.quad(a,next,tip,brow,j===3?gold:iron)
        a=next
        brow=tip
      }
    }
    b.box(0,.549,0,.502,.045,.326,gold)
    b.pop()
  }
}
function junction(b,q) {
  socle(b,iron,rim)
  for(const y of [3.51,3.99,5.78]) cap(b,y-.08,.124,y+.08,.109,rim)
  b.push(0,0,0,q.s===1?pi:0)
  // A riveted access door and a belled crossing button on the iron shaft.
  b.box(0,1.21,.126,.24,.338,.116,amber)
  panel(b,0,1.21,.188,.211,.299,enamelInk)
  disk(b,0,1.23,.196,.087,.087,rim)
  disk(b,0,1.23,.2,.067,.067,gold)
  panel(b,0,1.096,.192,.104,.013,rim)
  b.box(0,1.726,-.147,.196,.441,.134,iron)
  b.box(0,1.743,-.225,.152,.307,.028,rim)
  for(const u of [-.054,.054]) disk(b,u,1.857,-.245,.018,.018,ink,5)
  tubing(b,[[0,1.535,-.149],[0,1.161,-.16],[0,.93,-.068]],.018,ink,4)
  b.pop()
  for (const {dx,dz,reach:x,y} of q.heads) {
    b.push(x*dz,y,-x*dx,Math.atan2(dx,dz))
    b.box(0,0,-.16,.1,1.07,.08,gold)
    for(const v of [-.364,0,.364]) {
      b.box(-.203,v,0,.111,.052,.229,gold)
      panel(b,.091,v,-.138,.071,.123,0xb36a3a)
    }
    tubing(b,[[-.12,.54,0],[-.21,.718,0],[0,.846,.065],[.13,.65,.063]],.018,ink,3)
    for(let i=-1;i<=1;i++)
      b.tri([-.087,i*.32-.07,.147],[-.016,i*.32-.078,.147],[-.002,i*.32-.113,.147],0x818183)
    b.pop()
  }
}

export function post(p,q) {
  const o=object(p,q)
  o.solid(0,3.47,0,.242,6.94,.242,{r:.121})
  for(const {dx,dz,reach:x,y} of q.heads)
    o.solid(dz*x,y,-dx*x,.437,1.085,.29,{yaw:Math.atan2(dx,dz)})
  o.draw(Infinity,mast)
  o.draw(284,spans)
  o.draw(108,signs)
  o.draw(81,names,true)
  o.draw(72,signals)
  o.draw(37,junction)
}
