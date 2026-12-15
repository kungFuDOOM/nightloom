import {V, abs, smooth, mix, max, min, FACE, HAND, DENIM, TAU, sin, cos, METAL} from './atelier.js'

// Finger-space marks stay on the skin as the grip tightens.
function fingers(table) {
  const tips = {}
  const digits = ['thumb','index','middle','ring','pinky']
  for(const side of [1,-1]){
    const suffix = side>0 ? '_l' : '_r'
    digits.forEach((digit,i) => {
      const key = digit+'_03'+suffix
      const inv = table.bind[table.index[key]].clone().invert()
      const width = [5.6,4.32,4.58,4.22,3.56][i]
      const len = [6.32,5.8,6.26,5.74,5.15][i]
      const at = [15.4,13.34,15,14.25,12.7][i]
      const tint = [1,2,1,3,1][i]
      const locate = p => {
        const q = p.clone().multiplyScalar(.001).applyMatrix4(inv).multiplyScalar(side*1000)
        return [(q.x-at)/len, (q.z+.33)/width, -q.y, tint]
      }
      tips[table.index[key]] = locate
      tips[table.index[digit+'_02'+suffix]] = locate
    })
  }

  // Two small hammered bands. A wire lip at each edge catches the sun.
  for(const [joint,side,along,r,hue] of [
    ['middle_01_l',1,20,10.6,0xf6b953],
    ['index_01_r',-1,18.4,10.1,0x91a8c6]
  ]) {
    const m = table.bind[table.index[joint]]
    const cross=[[-3.2,-2.4],[-3.15,.29],[-2.5,.5],[-2.15,0],[2.22,0],[2.56,.52],[3.1,.33],[3.2,-2.4]]
    table.panel(18,cross.length-1,(u,v,i,j) => {
      const [span,lip] = cross[j]
      const a = u*TAU
      const p = V(along+span,4.7+(r+lip)*cos(a),-.7+(r+lip-.3)*sin(a))
          .multiplyScalar(side*.001).applyMatrix4(m).multiplyScalar(1000)
      return table.put(p,joint,hue,METAL,[u,v])
    },{closed:true})
  }
  return tips
}

// Rook's face: the scan's skull lifted and widened, and each eye socket
// smoothed into one convex surface for the painted eye (features.js).
export function sculpt(p,n,weights) {
  const {x,y,z} = p
  const skull = smooth(1500,1555,y)
  if(y<1485) p.x=max(-61,min(61,x))
  p.x *= mix(.92,1.14,smooth(1512,1605,y))
  p.y += .103*(y-1512)*skull
  p.z = max(z,-44-31*smooth(1510,1635,y))*(1+.063*skull)
  // Reshape the eye socket as one convex drawing surface. The scan's
  // tiny eyelid cut is hidden under the new, considerably larger eye.
  const ex = abs(x)-29, ey = y-1615
  const eye = smooth(22,10,abs(ey))*smooth(25,15,abs(ex))*smooth(74,92,z)
  const dome = 104.4-.18*ex-.016*ex*ex-.025*ey*ey
  p.z = mix(p.z,dome*1.063,eye)
  n.lerp(V(Math.sign(x)*(.18+.032*ex),.043*ey,1).normalize(),eye).normalize()
  if(eye>.3){
    weights.length = 0
    weights.push('head',1)
  }
  const chin = smooth(1541,1515,y)*smooth(1495,1513,y)*smooth(44,92,z)
  p.z -= 4*chin
  p.y += 2*chin
  const smile = smooth(14,5,abs(y-1550))*smooth(20,4,abs(abs(x)-23))*smooth(95,109,z)
  p.y += smile*(x<0?1.8:1.)
}

// Keep the scanned hands, face, and the broad stresses around the knees. The
// rest of the silhouette is re-cut. Never interpolate a shader id across a seam.
// A person may shade their face by place (`shade(p)` gives the colour at a
// drawn point), e.g. a shadow of stubble; otherwise it is one flat skin.
export function figure(table, {face = sculpt, skin = 0xb95841, shade} = {}) {
  const {source,put,tri,vertex} = table
  const {index,attributes:{uv,normal,skinIndex,skinWeight}} = source.geometry
  const count = uv.count
  const sourcePoints = Array.from({length:count},(_,i)=>vertex(i))
  const tips = fingers(table)
  const centres = V()
  const written = new Int32Array(count*3).fill(-1)
  function add(i,kind) {
    const key = i+(kind===HAND?count:kind===FACE?2*count:0)
    if(written[key]!==-1) return written[key]
    const weights = []
    for(let k=0;k<4;k++) weights.push(skinIndex.getComponent(i,k),skinWeight.getComponent(i,k))
    const p = sourcePoints[i].clone()
    const n = V().fromBufferAttribute(normal,i)
    const {x,y,z} = p
    let mark = [x,y]
    let colour
    if(kind===FACE) {
      face(p,n,weights)
      colour = shade ? shade(p) : skin
    } else if(kind===HAND) {
      let major=0
      for(let k=2; k<8; k+=2) if(weights[k+1]>weights[major+1]) major=k
      mark=tips[weights[major]]?.(p) ?? [-7,0,-8,0]
      colour = skin
    } else {
      const side = Math.sign(x)
      const core = side*mix(side>0?92:106,96,smooth(240,645,y))
      const slim = smooth(890,470,y)
      p.x = mix(core+(x-core)*(.915-.12*slim),x,smooth(710,865,y))
      p.z = mix(-20,18,smooth(220,590,y))*(.1+.13*slim) + z*(.91-.12*slim)
      p.y -= 15*smooth(340,235,y)
      mark[0] = (p.x-core)*side
      colour = 0x312e54
    }
    const id = put(p,weights,colour,kind,[uv.getX(i),uv.getY(i)],mark,n)
    written[key] = id
    return id
  }
  for(let k=0; k<index.count; k+=3) {
    const a = index.getX(k), b = index.getX(k+1), c = index.getX(k+2)
    centres.copy(sourcePoints[a]).add(sourcePoints[b]).add(sourcePoints[c]).multiplyScalar(1/3)
    const {x,y,z} = centres
    let kind
    if((y>1490 && abs(x)<100) || (y>1452 && abs(x)<62 && abs(z)<65)) kind=FACE
    else if(abs(x)>451 && abs(x)-y+z*.5>-515) kind=HAND
    else if(y>270 && y<952 && abs(x)<220 && z<148) kind=DENIM
    else continue
    tri(add(a,kind),add(b,kind),add(c,kind))
  }
}
