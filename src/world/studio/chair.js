import { BoxGeometry, Matrix4, Vector3 } from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

const cloth = color => ({kind:'cloth', color})
const russet = cloth(0xac5937), saddle = cloth(0xbf6843), welt = cloth(0xe5975d)
const dark = cloth(0x58313a)
const buttons = [[-.167,.123],[.167,.123],[-.167,-.091],[.167,-.091]]

// Inflate over a rounded wooden core. The recovered upholstery still shows
// puckering at each button and sags in the middle of the seat.
function pad(b, w, h, d, radius, shape, color, nx, ny, nz) {
  const rounded = new BoxGeometry(w,h,d,nx,ny,nz)
  const vertex = new Vector3(), foot = new Vector3()
  const hi = new Vector3(w/2-radius, h/2-radius, d/2-radius)
  const lo = hi.clone().negate()
  const pos = rounded.attributes.position
  for (let i = 0; i < pos.count; i++) {
    vertex.fromBufferAttribute(pos, i)
    foot.copy(vertex).clamp(lo,hi)
    vertex.sub(foot).setLength(radius).add(foot)
    if (shape) shape(vertex)
    pos.setXYZ(i,vertex.x,vertex.y,vertex.z)
  }
  rounded.deleteAttribute('normal')
  rounded.deleteAttribute('uv')
  const surface = mergeVertices(rounded)
  surface.computeVertexNormals()
  b.mesh(surface, color)
}

function seam(b, w, h, z, r, color) {
  const path = []
  for (let j = 0; j < 4; j++) {
    const x = (j === 0 || j === 3 ? 1 : -1)*(w/2-r)
    const y = (j < 2 ? 1 : -1)*(h/2-r)
    for (let i = 0; i <= 4; i++) {
      const t = Math.PI/2*(j+i/4)
      path.push([x + r*Math.cos(t), y + r*Math.sin(t), z])
    }
  }
  path.push(path[0])
  b.line(path, .005, color, 5)
}

function seat(v) {
  const x = v.x/.344, y = v.y/.094, z = v.z/.341
  if (y > 0) v.y -= y*.036*(1-x*x)*(1-z*z)
  v.y += .013*z
  if (y > 0) v.y += .003*Math.sin(x*13 + z*1.6)*z*z
}

function tuft(v) {
  const k = Math.max(0,v.z/.1)
  if (k === 0) return
  let p = .047*(1-(v.x/.403)**2)*(1-(v.y/.324)**2)
  for (const [x,y] of buttons) {
    const dx = v.x-x, dy = v.y-y
    const lens = Math.exp(-69*(dx*dx+dy*dy))
    const fold = Math.exp(-3500*(Math.abs(dx)-Math.abs(dy))**2)
    p -= (.048+.034*fold)*lens
  }
  v.z += k*p
}

function arm(b, side) {
  b.push(side*.426,.419,.018)
  pad(b,.195,.502,.818,.07,null,russet,6,8,12)
  b.pop()
  b.push(side*.426,.579,.046)
  pad(b,.223,.213,.844,.088,null,saddle,8,8,12)
  seam(b,.19,.173,.389,.071,dark)
  seam(b,.176,.163,.395,.065,welt)
  b.pop()
}

// Striped cloth draped over the arm. The varying hem follows its folded edge.
function throwRug(b) {
  const bands = [cloth(0x17616b), cloth(0x298c8f), cloth(0x58bbb0), cloth(0xefcb91), cloth(0x39495c)]
  const path = [[.189,.463],[.242,.485],[.274,.507],[.296,.616],[.313,.669],[.361,.705],
    [.423,.71],[.494,.7],[.544,.657],[.557,.591],[.552,.418],[.562,.31],[.57,.28],[.57,.245],[.57,.233],[.57,.205],[.57,.19],[.57,.174]]
  function point(i,j) {
    const [x,y] = path[i], t = j/16
    const fold = Math.sin((t*7.7+i*.034)*Math.PI)
    return [
      x + (i >= 8 ? .011*fold : -.006*fold) + (i > 11 ? (i-10)*.003 : 0),
      y + (i > 11 ? .047*t + .011*fold : .009*fold),
      -.108+t*.323+.013*Math.sin(.417*i) + .007*fold
    ]
  }
  for (let j = 0; j < 16; j++) {
    for (let i = 0; i < path.length-1; i++) {
      const k = i === 12 || i === 15 ? 3 : i === 14 ? 4 : j%7 === 0 ? 0 : j%7 === 1 ? 2 : 1
      b.quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),bands[k])
    }
    const [x,y,z] = point(path.length-1,j)
    b.rod([x,y,z], [x+.017,y-.052-.009*Math.sin(j),z-.009], .0054, bands[3], 4)
  }
}

export function chair(b) {
  b.push(2.535,0,.689,-.29)
  for (const x of [-.392,.392]) for (const z of [-.317,.317]) {
    const foot = [x*1.09,.008,z*1.1], leg = [x,.192,z]
    b.rod(foot, leg, .032, {kind:'wood',color:0x56343b}, 8, .048)
    b.rod([foot[0],0,foot[2]], [x*1.08,.037,z*1.089], .034, {kind:'iron',color:0xab7a57}, 8)
  }
  b.push(0,.218,0)
  pad(b,1.008,.165,.811,.062,null,dark,9,5,8)
  b.pop()
  b.push(0,.357,.093)
  pad(b,.691,.195,.693,.066,seat,saddle,16,7,14)
  b.line([[-.337,.066,.264],[-.318,.066,.322],[-.277,.066,.345],[.277,.066,.345],[.318,.066,.322],[.337,.066,.264]], .006, welt)
  b.pop()
  b.push(new Matrix4().makeRotationX(-.149).setPosition(0,.698,-.299))
  pad(b,.906,.737,.201,.096,null,russet,14,10,6)
  b.push(0,.019,.108)
  pad(b,.807,.648,.2,.082,tuft,saddle,32,26,6)
  for (const [x,y] of buttons) {
    const center = new Vector3(x,y,.1)
    tuft(center)
    b.sphere(x, y, center.z+.012, .021, .021, .01, dark)
    b.sphere(x-.001, y+.002, center.z+.019, .014, .014, .007, russet)
  }
  seam(b,.794,.631,.058,.068,welt)
  b.pop()
  b.pop()
  arm(b,-1)
  arm(b,1)
  throwRug(b)
  b.pop()
}
