import {CatmullRomCurve3,ShapeUtils,Vector2} from 'three'
import {V,Z,TAU,PI,cos,sin,mix,abs,smooth,min,max,rng,point,COIL,CLOTH,INK,LEATHER,METAL} from './atelier.js'

const root = 0x100c1b, indigo = 0x170f23, plum = 0x24152b
const graphite = 0x1b1528, apricot = 0xffac22, orange = 0xda561b, lemon = 0xffdf74
const range = (n,f) => Array.from({length:n+1},(_,i)=>f(i/n,i))
const curve = points => new CatmullRomCurve3(points.map(point),false,'catmullrom',.5)
const across = (v,t) => v.clone().addScaledVector(t,-v.dot(t)).normalize()

// Meridians from the widow's peak, down past the ear to the nape. Each one
// starts just under the skin and ends inside the tie, behind the headphones.
const scalp = [
  [[0,1694,103],[0,1699,117],[0,1726,110],[0,1750,86],[0,1763,51],[0,1763,6],[0,1760,-36]],
  [[32,1695,101],[37,1701,110],[38,1728,103],[38,1747,82],[34,1760,47],[29,1760,7],[23,1756,-38]],
  [[60,1681,82],[64,1684,99],[69,1714,91],[66,1736,74],[59,1752,44],[50,1758,2],[34,1752,-42]],
  [[77,1651,56],[81,1655,77],[88,1691,75],[88,1722,58],[80,1740,33],[65,1753,-7],[45,1748,-46]],
  [[85,1613,33],[94,1624,48],[101,1665,53],[104,1700,39],[94,1728,16],[76,1746,-16],[48,1742,-51]],
  [[78,1590,2],[101,1603,12],[107,1640,4],[108,1680,2],[102,1711,-10],[82,1733,-34],[48,1737,-57]],
  [[64,1568,-19],[79,1570,-26],[96,1615,-38],[101,1658,-45],[96,1693,-51],[76,1719,-62],[44,1730,-66]],
  [[42,1551,-17],[59,1559,-37],[75,1582,-68],[84,1628,-78],[81,1675,-84],[61,1708,-86],[34,1726,-78]],
  [[27,1524,-26],[35,1538,-55],[48,1564,-79],[54,1610,-100],[51,1657,-108],[40,1699,-102],[19,1721,-83]],
  [[0,1524,-32],[0,1532,-52],[0,1557,-83],[0,1604,-107],[0,1653,-117],[0,1694,-109],[0,1718,-86]]
].map(curve)

function pull(a,t) {
  const b = Math.acos(cos(a))*9/PI
  const i = min(Math.floor(b),8), k=b-i
  const sample = j => {
    const p=scalp[j>9?8:abs(j)].getPoint(t)
    if(j<0||j>9) p.x*=-1
    return p
  }
  const p = curve([sample(i-1),sample(i),sample(i+1),sample(i+2)]).getPoint((k+1)/3)
  p.x *= sin(a)<0?-1:1
  const sweep = sin(t*PI)
  p.x += 1.5*sweep+8*t*t
  p.y += (2.9*sin(7*a-1)+2.2*sin(12*a+2.1*t)+1.1*sin(35*a))*smooth(.6,0,t)-4*sweep*sin(a)
  const ridge = (1.15*sin(19*a+.6*sin(a*8)+3*t)+.77*cos(39*a+4*t))*smooth(0,.2,t)
  p.x += ridge*sin(a)
  p.z += ridge*cos(a)
  return p
}

// Spherical atlas of an off-centre, swept high puff. Keep a broad, quiet
// light normal through the fine curls, especially where curls double back.
function puff(d) {
  const {x,y,z}=d
  const wave = sin(7*x+4*z-2*y)+.66*sin(10*y-6*x+5*z)+.49*cos(15*z+3*x+7*y)
  const notch = Math.exp(-18*(x+.3)**2)*max(0,y)
  const e = 1+.058*wave+.045*(1-y*y)+.11*y
  const n = V(.84*x-.08*y,1.21*y+.15*z-.15*x,z).normalize()
  const p = V(16+19*y+124*e*x,
    1788+89*y+10*z+14*x+7*wave-9*notch,
    -97-19*y+100*z*e+11*x)
  return {p,n}
}

const tie=V(3,1732,-58)
// COIL stores the follow-through weight and exposure to rim light in brush.xy.
// Keep the interior dark. The fine pen strokes catch light along the outside.
function puffLight(p,shine) {
  const free=smooth(28,151,p.distanceTo(tie))
  return [free*(.86+.18*smooth(-85,-200,p.z)), .14+shine*free]
}

export function hair(table) {
  const {put,panel,cord} = table
  const random = rng(732907)
  const tint = () => [root,indigo,0x1e1326,0x140e1d,0x1d1023][Math.floor(random()*5)]
  panel(96,15,(u,v)=>{
    const a=u*TAU
    const p=pull(a,v)
    return put(p,'head',indigo,COIL,[13*u,v],[0,.18+.27*sin(v*PI)])
  },{closed:true})

  // Broken dark sweeps follow the pull of the hair. These strips make thin
  // pen strokes at glancing angles without fattening the silhouette.
  function flick(pts,width,col,normal,light,axis) {
    panel(1,pts.length-1,(u,v,i,j)=>{
      const t=pts[min(j+1,pts.length-1)].clone().sub(pts[max(0,j-1)]).normalize()
      const n=normal[j]
      const dir=t.clone().cross(axis||n).normalize()
      const p=pts[j].clone().addScaledVector(dir,(2*u-1)*width*Math.pow(sin(v*PI),.72))
      return put(p,'head',col,COIL,[u,v],light(p,v),n)
    })
  }
  for(let j=0;j<49;j++) {
    const a=TAU*(j+random())/49
    const lo=.015+random()**3*.22, len=.18+random()*.46
    const lift=1.5+random()**4*9
    const offset=(random()-.5)*.16
    for(let k=0;k<2;k++) {
      const ns=[]
      const pts=range(11,v=>{
        const t=lo+len*v
        const b=a+k*.018*(1+sin(4*v))+offset*sin(PI*v)+.09*v*v*cos(a)
        const p=pull(b,t)
        const n=pull(b+.012,t).sub(pull(b-.012,t)).cross(pull(b,t+.005).sub(pull(b,t-.005))).normalize()
        ns.push(n)
        return p.addScaledVector(n,.33+lift*sin(PI*v)+k*.8*sin(TAU*v))
      })
      flick(pts,(k ? .42 : 1)*(.41+random()**2*.87),random()<.34?0x332041:root,ns,()=>[0,.41])
    }
  }

  panel(60,26,(u,v)=>{
    const a=u*TAU,b=PI*(v-.5)
    const {p,n}=puff(V(sin(a)*cos(b),sin(b),cos(a)*cos(b)))
    return put(p,'head',indigo,COIL,[14*u,v],puffLight(p,.34),n)
  },{closed:true})

  // Each curl turns on a different plane. A broader lock and two escaped
  // lines share a gesture, then split apart before dipping into the mass.
  const turns=rng(8275)
  for(let j=0;j<128;j++) {
    const a=TAU*(j*.618+random()*.055)
    const h=mix(-.91,.997,(j+random())/128), r=Math.sqrt(1-h*h)
    const d=V(sin(a)*r,h,cos(a)*r)
    const right=V(cos(a),0,-sin(a)).applyAxisAngle(d,random()*TAU)
    const up=d.clone().cross(right)
    const size=.085+.14*random(), phase=random()*TAU
    const turn=PI*(1.25+random()*1.05)
    const rise=4+random()*7, col=tint()
    const crown=smooth(.47,.84,h)
    for(let k=0;k<3;k++) {
      const ns=[]
      const off=k===0?0:(k===1?1:-1)*(.018+.034*random())
      if(k===2 && j%4!==0) continue
      const guides=range(9,v=>{
        const spin=turn*(v-.5)
        const q=d.clone().addScaledVector(right,(size+off)*sin(spin)+.16*(v-.5))
          .addScaledVector(up,(size*cos(spin)-.06)*.87+off+.037*sin(phase+7*v)).normalize()
        const {p,n}=puff(q)
        const bump=(rise+6+k*1.9-3*crown)*sin(PI*v)-9+1.5*sin(10*v+phase)
        return p.addScaledVector(n,bump)
      })
      // Round the corners without overshooting tight reversals in the path.
      const pts=range(17,(_,i)=>{
        const k=Math.floor(i/2)
        const p=guides[k].clone().lerp(guides[k+1],i%2 ? .75 : .25)
        const y=(p.y-1788)/90
        ns.push(V((p.x-16-19*y)/144,1.11*y,(p.z+97+19*y)/100).normalize())
        return p
      })
      if(k) {
        flick(pts,1.35-.4*k,k===2?0x332037:col,ns,p=>puffLight(p,.63))
        continue
      }
      const thick=(3+5*turns())*(1-.39*crown)
      // More sides near the crown where the hollow of a curl can catch sky.
      const sides=h>.76?5:3
      panel(sides,pts.length-1,(u,v,i,l)=>{
        const prev=pts[max(0,l-1)], next=pts[min(l+1,pts.length-1)]
        const t=next.clone().sub(prev).normalize()
        const radial=across(ns[l],t)
        const width=min(1.6+.62*next.distanceTo(prev),thick*(.26+.76*sin(PI*v))*(1+.17*sin(phase+12*v)))
        const a=TAU*u+PI/sides
        const edge=t.clone().cross(radial).multiplyScalar(sin(a)).addScaledVector(radial,.78*cos(a))
        const p=pts[l].clone().addScaledVector(edge,width)
        const n=ns[l].clone().addScaledVector(edge,.21).normalize()
        return put(p,'head',col,COIL,[u,v],puffLight(p,.32+.14*cos(a)*sin(PI*v)),n)
      },{closed:true})
    }
  }

  // Fine spirals lift clear of the denser coils near the light. Their pen
  // planes are tilted away from the surface so they read in silhouette.
  for(let j=0;j<192;j++) {
    const a=TAU*(j*.618+random()*.014)
    const h=mix(-.72,.997,(j+random())/192), r=Math.sqrt(1-h*h)
    const d=V(sin(a)*r,h,cos(a)*r)
    const {p,n}=puff(d)
    const right=V(cos(a),0,-sin(a)).applyAxisAngle(n,random()*TAU)
    const axis=right.clone().cross(n).normalize()
    const w=2.6+random()*3.4
    const span=14+random()*11
    const turn=PI*(2.55+random()*.7)
    const lift=5+random()**2*6
    const ns=[]
    const pts=range(18,v=>{
      const t=(v-.5)*turn, f=sin(v*PI)
      ns.push(n.clone().addScaledVector(right,.24*cos(t)).normalize())
      return p.clone().addScaledVector(right,(v-.5)*span-1.25*w*sin(t))
        .addScaledVector(axis,v*11-6-.62*w*sin(t))
        .addScaledVector(n,-6+(lift+6)*f+w*f*cos(t))
    })
    flick(pts,.42+.61*random(),random()<.32?plum:root,ns,p=>puffLight(p,.85),axis)
  }

  // Face-framing loops. Pair the thick calligraphic stroke with a fine
  // echo, allowing the ends to drift away from one another.
  function loose(nodes,w,free=0,col=root) {
    const path=curve(nodes)
    for(let j=0;j<2;j++) {
      const pts=range(nodes.length*4,v=>{
        const p=path.getPoint(v)
        if(j) p.add(V(w*(.5+.58*sin(6*v)),2*sin(8*v),w*cos(9*v)))
        return p
      })
      const widths=pts.map((_,i)=>{
        const v=i/(pts.length-1)
        return (j ? .23 : 1)*w*mix(.74,1,sin(6*v))*Math.pow(1-v,.62)
      })
      cord(pts,widths,'head',j?plum:col,COIL,{n:j?3:5,flat:.7,
        extra:(p,v)=>free>1
          ? [mix(.41,free,v),.24+.3*sin(v*PI)]
          : [free*v*v,.16+.21*sin(v*PI)]})
    }
  }
  loose([[-48,1726,87],[-52,1712,111],[-43,1694,115],[-30,1682,122],[-33,1671,123],[-44,1672,118],[-44,1678,114],[-40,1677,117]],8,.12)
  loose([[74,1686,78],[86,1662,81],[78,1645,80],[84,1632,77],[95,1637,69],[91,1646,66]],6,.16)
  loose([[-84,1669,57],[-83,1642,68],[-94,1623,65],[-88,1605,64],[-94,1588,65],[-105,1594,66],[-101,1602,66]],6,.27)
  loose([[82,1640,41],[88,1627,51],[84,1609,55],[89,1597,55],[96,1603,55]],4,.15)
  loose([[-41,1570,-75],[-57,1545,-60],[-45,1522,-57],[-46,1509,-53],[-55,1508,-52],[-58,1514,-54]],6,.18)
  loose([[52,1593,-75],[62,1563,-65],[52,1541,-59],[56,1525,-52],[65,1528,-54],[65,1536,-54]],6,.25)
  loose([[24,1711,108],[35,1699,115],[54,1694,115],[65,1682,105],[62,1674,104],[55,1676,104]],3,.09)
  loose([[-78,1691,61],[-78,1672,82],[-69,1663,91],[-70,1656,92],[-75,1654,90]],3.5,.08)
  loose([[6,1564,-74],[-5,1543,-71],[-16,1533,-62],[-14,1521,-57],[-4,1521,-55],[2,1527,-55]],2,.1)

  // A loose spring just beneath the puff, free to swing past the tie.
  loose([[78,1762,-66],[99,1752,-56],[111,1738,-50],[108,1726,-52],
    [114,1711,-61],[130,1712,-68],[136,1721,-58],[125,1723,-49],
    [121,1713,-47],[129,1698,-53],[141,1701,-62],[140,1707,-59]],6,1.27,indigo)
  loose([[-64,1742,-132],[-82,1729,-124],[-87,1715,-116],[-80,1705,-114],
    [-68,1712,-119],[-70,1722,-125],[-78,1725,-127]],4,1.16)

  headphones(table)
}

function headphones({panel,put,cord,tri}) {
  // Curved spring with a leather lining, drawn from one hinge to the other.
  const half=[[116,1619,10],[116,1655,19],[111,1697,31],[99,1727,40],[76,1750,48],[41,1764,53],[0,1768,54]]
  const band=curve([...half,...half.slice(0,-1).reverse().map(([x,y,z])=>[-x,y,z])])
  const frame=t=>{
    const p=band.getPoint(t)
    const n=Z.clone().cross(band.getTangent(t)).negate().normalize()
    const w=n.clone().cross(band.getTangent(t)).normalize()
    return (x,y)=>p.clone().addScaledVector(n,x).addScaledVector(w,y)
  }
  const section=[[-6,-10],[-5,-13],[0,-13],[3,-12],[5,-10],[5,10],[3,12],[0,13],[-5,13],[-6,10]]
  for(let i=0;i<section.length;i++) {
    const col=[graphite,graphite,orange,lemon,apricot,lemon,orange,graphite,graphite,graphite][i]
    panel(1,28,(u,v)=>{
      const [x,y]=section[(i+u)%section.length]
      return put(frame(v)(x,y),'head',col,i===4?CLOTH:LEATHER,[u,v])
    })
  }

  for(const s of [-1,1]) {
    const local=(x,y,z)=>V(s*(x+.16*y-2),1599+y-.16*(x-100),9+z)
    // Enamel keeper around the sliding rail and a knurled stop.
    const collar=(from,to,pad,col,closed=false)=>{
      panel(section.length,closed?3:1,(u,v,i,j)=>{
        const t=mix(from,to,v)
        const scale=closed&&(j===0||j===3) ? .98 : pad
        const [x,y]=section[i%section.length]
        return put(frame(s<0?1-t:t)(x*scale,y*scale),'head',col,METAL,[u,v])
      },{closed:true})
    }
    collar(.028,.086,1.11,graphite,true)
    collar(.064,.086,1.26,orange)
    collar(.068,.082,1.31,apricot)
    collar(.083,.089,1.29,lemon,true)
    collar(.059,.062,1.14,lemon)
    collar(.043,.049,1.2,0x726983)
    for(const front of [-1,1]) {
      const rail=range(6,v=>frame(s<0?1-(.031+v*.035):.031+v*.035)(5.2,front*7.6))
      cord(rail,1.65,'head',apricot,METAL,{n:5})
    }
    // A turned aluminium shell seated in a thick circumaural pad.
    function lathe(profile,col,group=METAL,n=32) {
      panel(n,profile.length-1,(u,v,i,j)=>{
        const [x,r]=profile[j]
        return put(local(x,r*1.04*cos(u*TAU),r*sin(u*TAU)),'head',col,group,[u,v])
      },{reverse:s<0,closed:true})
    }
    lathe([[72,0],[72,31],[78,39],[85,43],[100,44],[106,41],[108,29],[108,0]],0x221a30,LEATHER)
    lathe([[87,42],[88,43.5],[90,43.55],[91,42]],root,INK,28)
    lathe([[103,40],[106,42],[109,42],[111,40]],root,INK)
    lathe([[108,38],[110,41],[123,41],[127,38],[128,30],[128,0]],apricot)
    lathe([[111,40.9],[111.5,41.5],[113,41.5],[114,40.9]],orange)
    lathe([[124,39],[125,40.3],[126,40],[127,38]],lemon)
    lathe([[126,36],[128,35],[129,32],[129,0]],graphite)
    lathe([[128,30],[130,29],[131,27],[131,0]],apricot,CLOTH)
    // A small offset feather insignia and two vents in the rear.
    const mark=[[-13,14],[-11,-8],[-8,-13],[-5,-16],[2,-17],[-4,-7],[4,-10],[12,-8],[16,-2],[7,-2],[14,4],[15,11],[11,16],[-4,-5]]
    const loop=mark.map(([y,z])=>put(local(131.5,y,z),'head',graphite,INK))
    for(const [a,b,c] of ShapeUtils.triangulateShape(mark.map(([y,z])=>new Vector2(y,z)),[])) {
      if(s<0) tri(loop[a],loop[c],loop[b])
      else tri(loop[a],loop[b],loop[c])
    }
    for(const dy of [0,5]) {
      const pts=range(6,v=>local(112+v*10,dy-6,-Math.sqrt(41*41-(dy-6)**2)))
      cord(pts,1.3,'head',graphite,INK)
    }
  }
}

// The puff follows the moving crown. Integrate a damped spring after each
// change of velocity, including turns and abrupt changes of support.
export function hairSpring({bones,bind},actor) {
  const i=bones.findIndex(b=>b.name==='head')
  const head=bones[i]
  const crown=V(.016,1.808,-.119).applyMatrix4(bind[i].clone().invert())
  const up=V(0,1,0)
  const point=V(),last=V(),speed=V()
  const lag=V(),rate=V(),delta=V()
  let frames=0
  return (dt,reset,result)=>{
    point.copy(crown).applyMatrix4(head.matrixWorld)
    if(reset || !frames || dt>.1) {
      last.copy(point)
      rate.setScalar(0)
      lag.setScalar(0)
      frames=1
    } else if(dt>0) {
      delta.subVectors(point,last).multiplyScalar(1/dt)
      if(frames===1) speed.copy(delta)
      speed.sub(delta).clampLength(0,2.3)
      rate.addScaledVector(speed,.30).clampLength(0,.61)
      last.copy(point)
      speed.copy(delta)
      // Exact underdamped step with a 22 rad/s oscillation.
      const c=Math.cos(22*dt),s=Math.sin(22*dt)/22,k=Math.exp(-13*dt)
      delta.copy(lag)
      lag.multiplyScalar(c+13*s).addScaledVector(rate,s).multiplyScalar(k).clampLength(0,.022)
      rate.multiplyScalar(c-13*s).addScaledVector(delta,-653*s).multiplyScalar(k)
      frames=2
    }
    result.copy(lag).applyAxisAngle(up,-actor.rotation.y)
  }
}
