// Curved sheet-metal and glass panels. Grids share interior vertices and
// normals, leaving crisp breaks along seams and the lips of the wheel wells.
import { BufferAttribute, BufferGeometry } from 'three'
import { printUV } from './paint.js'

export const enamel = (color,ao=1) => ({color,kind:'paint',ao})
export const glass = color => ({color,kind:'glass'})
export const lamp = (color,glow) => ({color,glow,kind:'light'})
export const chrome = {color:0xaca9ae,kind:'zinc'}
export const rubber = {color:0x201e2b,ao:.69}, ink = 0x191e31
export const windowTint = glass(0xfffdf9)
const {sin,cos,PI} = Math
const lerp = (a,b,t) => a+(b-a)*t
const range = n => Array.from({length:n+1},(_,i)=>i/n)

function append(b,paint,pos,indices,uv,normals) {
  const geo = new BufferGeometry()
  geo.setAttribute('position',new BufferAttribute(new Float32Array(pos),3))
  if (uv.length) geo.setAttribute('uv',new BufferAttribute(new Float32Array(uv),2))
  if (normals?.length) geo.setAttribute('normal',new BufferAttribute(new Float32Array(normals),3))
  geo.setIndex(indices)
  b.mesh(geo,paint)
}

export function patch(b,at, across,up, paint, map) {
  const us=typeof across==='number' ? range(across) : across
  const vs=typeof up==='number' ? range(up) : up
  const n=us.length, pos=[], faces=[], uv=[], normals=[]
  for (let y=0;y<vs.length;y++) for (let x=0;x<n;x++) {
    const u=us[x], v=vs[y]
    pos.push(...at(u,v))
    if (at.normal) normals.push(...at.normal(u,v))
    if (map) uv.push(...(typeof map==='function' ? map(u,v) : printUV(map,u,v)))
    if (x && y) {
      const j=y*n+x
      faces.push(j-n-1,j-n,j,j-n-1,j,j-1)
    }
  }
  append(b,paint,pos,faces,uv,normals)
}

// All panels face out. A front view reads left to right, on +X it runs
// nose to tail, on -X from the tail to the nose.
export function stripe(b,at,paint,x,y,w,h,d=.009,n=1,map,shift=0,top=w,m=1) {
  const get=(u,v)=>at(x+v*shift+lerp(w,top,v)*u,y+v*h,d)
  if (n===1 && m===1) {
    const uv=map && (typeof map==='function' ? map : (a,b)=>printUV(map,a,b))
    b.quad(get(0,0),get(1,0),get(1,1),get(0,1),paint,
      uv && [uv(0,0),uv(1,0),uv(1,1),uv(0,1)])
  } else patch(b,get,n,m,paint,map)
}

// Each glyph comes from the vehicle's permanent number. The plate and
// letters share the roll of the bumper at the front and rear.
export function plate(b,at,x,y,w,h,d) {
  stripe(b,at,ink,x-.006,y-.018,w+.012,h+.036,d-.006,4)
  stripe(b,at,windowTint,x,y,w,h,d,4,'plate')
  for (let n=0;n<6;n++) {
    stripe(b,at,windowTint,x+w*(.058+.137*n+(n>2 ? .074 : 0)),y+h*.094,
      w*.126,h*.557,d+.004,1,(u,v)=>{
      const uv=printUV('glyph',u,v)
      uv[0]+=n
      return uv
    })
  }
}

export function contour(w,height,f,r,corner,sideF,sideR,bow=.043) {
  const rise = typeof height==='function' ? height : ()=>height
  const xEdge=w-corner
  return (i,u) => {
    const front = i===7 || i<2, right = i>0 && i<4
    const depth=front ? f : r, stop=front ? sideF : sideR
    let x,z
    if (i===0 || i===4) {
      const t=u*2-1
      x=xEdge*t
      z=depth-bow*t*t
      if (!front) { x=-x; z=-z }
    } else if (i===2 || i===6) {
      x=right ? w : -w
      z=lerp(sideF,-sideR,right ? u : 1-u)
    } else {
      const t=(i===1||i===5) ? u : 1-u
      // Match the rake of the nose as the fender turns under the lamp.
      const pull=2*bow*corner/xEdge
      x=(right ? 1 : -1)*(w-corner*(1-t)**2)
      z=(front ? 1 : -1)*(depth-bow+(stop-depth+bow)*t*t-2*pull*(1-t)*t)
    }
    return [x,rise(x,z),z]
  }
}

// The bend is a radial bulge at half height. 'arc' rolls sheet metal
// in toward the roof, reaching its high point ahead of the horizontal turn.
export function skin(lo,hi,i,bend=0,arc=0) {
  const at=(u,v,d=0)=>{
    const a=lo(i,u), z=hi(i,u)
    const turn=(i%2 ? i-1+u*2 : i)*PI/4
    const k=v*(1-v), round=4*bend*k+d
    const q=v-arc*k
    return [lerp(a[0],z[0],q)+round*sin(turn),lerp(a[1],z[1],v+arc*k),
      lerp(a[2],z[2],q)+round*cos(turn)]
  }
  // Sample tangents on the continuous section at every level of detail.
  // Highlights can travel right around a fender as the viewer moves.
  at.normal=(u,v)=>{
    const a=at(u-.002,v), z=at(u+.002,v), l=at(u,v-.002), h=at(u,v+.002)
    const x=z[0]-a[0], y=z[1]-a[1], t=z[2]-a[2]
    const dx=h[0]-l[0], dy=h[1]-l[1], dt=h[2]-l[2]
    return [y*dt-t*dy,t*dx-x*dt,x*dy-y*dx]
  }
  return at
}

export function cover(b,edge,steps,paint,lift=0,down=false,dome=false) {
  const pos=[], faces=[]
  const a=edge(0,.5), z=edge(4,.5)
  pos.push(0,(a[1]+z[1])*.5+lift,(a[2]+z[2])*.5)
  for (let i=0;i<8;i++) {
    const nodes=typeof steps[i]==='number' ? range(steps[i]) : steps[i]
    for (let j=0;j<nodes.length-1;j++) pos.push(...edge(i,nodes[j]))
  }
  const n=pos.length/3-1
  if (dome) for(let j=1;j<=n;j++)
    pos.push(.58*pos[j*3],lerp(pos[1],pos[j*3+1],.3364),lerp(pos[2],pos[j*3+2],.58))
  for (let j=1;j<=n;j++) {
    const next=j%n+1
    if (dome) faces.push(0,n+j,n+next,n+j,j,next,n+j,next,n+next)
    else if (down) faces.push(0,next,j)
    else faces.push(0,j,next)
  }
  append(b,paint,pos,faces,[])
}

// One body panel with actual openings, a thin rolled edge and the dark
// interior of each wheel house. Dimensions and axle locations are physical.
export function arches(b,at,ends,axles,radius,paint,close,map) {
  const [front,rear]=ends, points=[0,1], lips=[]
  const bottom=at(0,0)[1], start=radius+.044, cuts=close ? (map==='flank' ? 12 : 9) : 5
  for (const z of axles) {
    const mid=(front-z)/(front+rear)
    const track=t=>mid+start*t/(front+rear)
    points.push(track(-1.039),track(1.039))
    const arc=[]
    for (let j=0; j<=cuts; j++) {
      const a=j*PI/cuts
      const u=track(-cos(a)), y=radius+start*sin(a)
      points.push(u)
      const h=(y-bottom)/(at(u,1)[1]-bottom)
      arc.push({u,h})
    }
    lips.push(arc)
  }
  if (close) for (const u of [.412,.588]) {
    // Short truck cabs can have a single wheel right under the door.
    if (axles.every(z=>Math.abs(front-(front+rear)*u-z)>start*1.05)) points.push(u)
  }
  points.sort((a,b)=>a-b)
  const gaps=new Map(lips.flat().map(({u,h})=>[u,h]))
  const mask=(u,v)=>lerp(gaps.get(u)??0,1,v)
  const flank=(u,v)=>at(u,mask(u,v))
  if (at.normal) flank.normal=(u,v)=>at.normal(u,mask(u,v))
  const car=close && map==='flank'
  if (car) {
    // Spend vertices on the cut line. Over the tire there is barely a
    // hand's breadth between the lip and shoulder, so join shorter columns.
    const pos=[], faces=[], uv=[], normals=[], spans=new Map()
    for(const arc of lips) for(let j=1;j<cuts;j++)
      spans.set(arc[j].u,j<3||j>cuts-3 ? 2 : 1)
    let prev=0
    for(const u of points) {
      const n=spans.get(u)??3, k=pos.length/3
      for(let j=0;j<=n;j++) {
        const v=j/n
        pos.push(...flank(u,v))
        normals.push(...flank.normal(u,v))
        uv.push(...printUV(map,u,mask(u,v)))
      }
      if(k) {
        let l=0,h=0
        const a=k-prev-1
        while(l<prev || h<n) {
          if((h+1)*prev<=(l+1)*n) {
            faces.push(a+l,k+h,k+h+1)
            h++
          } else {
            faces.push(a+l,k+h,a+l+1)
            l++
          }
        }
      }
      prev=n
    }
    append(b,paint,pos,faces,uv,normals)
  } else patch(b,flank,points,close ? [0,.32,.69,1] : 2,paint,
    map && ((u,v)=>printUV(map,u,mask(u,v))))
  if (!close) return points
  for (const arc of lips) {
    const path=(k,d,extra=0)=>{
      const {u,h}=arc[k]
      const p=at(u,h,d)
      const a=k*PI/cuts
      p[1]+=extra*sin(a)
      p[2]+=Math.sign(p[0])*extra*cos(a)
      return p
    }
    if (car) {
      const inside=[], faces=[]
      for (let j=0;j<=cuts;j++) {
        inside.push(...path(j,-.216))
        if (j>1) faces.push(0,j,j-1)
      }
      append(b,rubber,inside,faces,[])
      const band=(a,d,r,e,paint)=>patch(b,(u,v)=>
        path(Math.round(cuts*u),lerp(a,d,v),lerp(r,e,v)),cuts,1,paint)
      band(-.22,0,0,0,rubber)
      band(.002,.026,0,.021,ink)
      band(.026,.006,.021,.056,enamel(paint.color,1.05))
      continue
    }
    for (let k=0;k<cuts;k++) {
      b.quad(path(k,-.22),path(k+1,-.22),path(k+1,0),path(k,0),rubber)
      // A turned dark inner edge and a wider painted brow catching the sky.
      b.quad(path(k,.002),path(k+1,.002),path(k+1,.026,.021),path(k,.026,.021),ink)
      b.quad(path(k,.026,.021),path(k+1,.026,.021),path(k+1,.006,.056),path(k,.006,.056),
        enamel(paint.color,k<cuts*.5 ? 1.13 : .84))
    }
  }
  return points
}

// A rolled bumper that continues around the nose. Its lower edge turns
// under the car and catches the blue of the pavement.
export function bumper(b,at,close,paint,bus=false) {
  const bottom=bus ? .049 : .293, rise=bus ? .187 : .117
  const front=(u,v,d=0)=>{
    const roll=4*v*(1-v)
    return at(.008+u*.984,bottom+v*rise,.006+(bus ? .058 : .031)*roll+d)
  }
  patch(b,front,close ? 7 : 3,2,paint)
  if (close) stripe(b,front,bus ? 0x758399 : 0x48374b,.015,.453,.97,.086,.013,7)
}

// The silvered back and two radii of the cowl share a rounded outline.
export function mirrorShell(b,ry,paint) {
  const p=[], face=[], back=[], rear=[], n=14
  for (let i=0;i<n;i++) {
    const theta=PI*2*i/n
    const x=.161*cos(theta), y=ry*sin(theta)
    p.push(x,y,0,x*.81,y*.81,.073)
    back.push(x*.949,y*.916,-.002)
    const a=i*2,c=(a+2)%(n*2)
    face.push(a,c,c+1,a,c+1,a+1,a+1,c+1,n*2)
    if(i>=2) rear.push(0,i,i-1)
  }
  p.push(0,0,.117)
  append(b,paint,p,face,[])
  append(b,glass(0x75849d),back,rear,[])
}

// A door mirror has a pointed inboard end, a blunt outer knuckle and a
// rolled lower edge. The glass is set just behind the dark rubber surround.
export function wingMirror(b,ry,paint,side) {
  const rim=[
    [-.157,-.34],[-.119,-.78],[-.054,-.96],[.094,-1],[.135,-.88],
    [.156,-.54],[.159,.13],[.152,.57],[.131,.82],[.093,.97],
    [.041,1],[-.067,.88],[-.124,.63],[-.151,.29]
  ]
  const pos=[], face=[], seal=[], edge=[], back=[], rear=[], uv=[], cowl=[]
  const n=rim.length
  for (let i=0;i<n;i++) {
    const [x,t]=rim[side>0 ? i : n-i-1], y=t*ry
    const a=2*i,c=(a+2)%(2*n)
    pos.push(side*x,y,0,side*(x*.804-.007),y*.791,.072-x*.11)
    face.push(a,c,c+1,a,c+1,a+1,a+1,c+1,n*2)
    cowl.push(...printUV('cowl',.5+x*3.08,.5+.48*t),...printUV('cowl',.5+x*2.41,.5+.38*t))
    seal.push(side*x,y,.007,side*x*.98,y*.963,-.009)
    edge.push(a,c,c+1,a,c+1,a+1,a+1,c+1,n*2)
    back.push(side*x*.896,y*.827,-.01)
    if (i>=2) rear.push(0,i,i-1)
    uv.push(...printUV('mirror',.5+x*3.08,.5+t*.48))
  }
  pos.push(-side*.016,.012,.111)
  seal.push(0,0,-.009)
  cowl.push(...printUV('cowl',.45,.575))
  append(b,paint,pos,face,cowl)
  append(b,rubber,seal,edge,[])
  append(b,windowTint,back,rear,uv)
  // A slim side repeater set into the housing, tapering into the joint.
  const blade=(u,v,d=0)=>[
    side*(-.082+.217*u),ry*(-.52+.132*u+.166*v),
    .098+.006*v-.021*u*u-.030*u**6+d]
  patch(b,blade,5,1,ink)
  patch(b,(u,v)=>blade(.025+.938*u,.14+.62*v,.002),5,1,
    {color:0xffd899,kind:'zinc',glow:.341},'marker')
  const flash=(u,v)=>[side*(.028+.101*u),ry*(.813-.206*u*u+v*(.079-.066*u)),
    .068-.014*u-.031*u*u]
  patch(b,flash,3,1,{color:0xffdfd1,kind:'zinc',glow:.332})
}

// A rounded graphite shoulder and dished alloy face. The same axle and
// radius used to turn the mesh also place each vertex on the wheel print.
function wheelFace(b,pt,r,z) {
  const pos=[], faces=[], uv=[], n=24
  for (let i=0;i<n;i++) {
    const a=2*PI*i/n, j=i*3, k=(j+3)%(3*n)
    pos.push(...pt(a,1,-.061),...pt(a,.922,-.018),...pt(a,.658,.005))
    uv.push(-r,z,-r,z,-r,z)
    faces.push(j,k,k+1,j,k+1,j+1,j+1,k+1,k+2,j+1,k+2,j+2,j+2,k+2,3*n)
  }
  pos.push(...pt(0,0,.016))
  uv.push(-r,z)
  append(b,{color:0xfffeff,kind:'iron',glow:.174},pos,faces,uv)
}

export function wheels(b,w,z,r,close,model) {
  const n=close ? 16 : 8
  const bus=model==='bus'
  const spokeUV=Array(4).fill([-r,z])
  for (const dir of [-1,1]) {
    const pt=(a,R,d)=>[dir*(w+d),r+r*R*cos(a),z+dir*r*R*sin(a)]
    const disc=(R,d,color,segments=n)=>{
      const pos=[], faces=[]
      for (let i=0;i<segments;i++) {
        pos.push(...pt(2*PI*i/segments,R,d))
        if (i>=2)faces.push(0,i-1,i)
      }
      append(b,color,pos,faces,[])
    }
    if (!close) {
      patch(b,(u,v)=>pt((u+.5)*PI,1,-.206+.2*v),4,1,rubber)
      disc(1,-.006,rubber)
      disc(.56,.011,0x777584)
      continue
    }
    if (!bus) {
      // The upper quarter of the barrel is hidden inside the wheel arch.
      patch(b,(u,v)=>pt((.25+1.5*u)*PI,1,-.236+.175*v),18,1,rubber)
      wheelFace(b,pt,r,z)
      continue
    }
    // Tread, rounded shoulder and recessed lip. The spoke UVs encode
    // the axle transform used by the shared spinning-wheel shader.
    patch(b,(u,v)=>pt(2*PI*u,[1,1,.898,.653][Math.round(v*3)],
      [-.236,-.061,-.021,-.004][Math.round(v*3)]),n,3,rubber)
    disc(1,-.23,ink,8)
    disc(.658,-.011,chrome)
    disc(.543,-.003,0x302e3d)
    const count=8
    for (let j=0;j<count;j++) {
      const a=2*PI*j/count
      b.quad(pt(a-.084,.585,.007),pt(a+.204,.585,.007),
        pt(a+.54,.21,.016),pt(a-.113,.21,.016),
        j%3===0 ? 0xc2bfc7 : 0x9899a6,spokeUV)
    }
    disc(.319,.019,0x7b7e8e,10)
  }
}
