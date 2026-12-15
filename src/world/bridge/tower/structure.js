import { Matrix4, Vector3 } from 'three'

const both = [-1,1]

export function octagon(x,y,w,d,c) {
  const a = x - w/2, b = x + w/2, h = d/2
  return [[a+c,y,h],[b-c,y,h],[b,y,h-c],[b,y,c-h],
    [b-c,y,-h],[a+c,y,-h],[a,y,c-h],[a,y,h-c]]
}

// Constant z in the mason's plan is a long, straight face. Its normal
// isn't parallel to the roadway on the Brooklyn side. Set the hardware
// square to the stone and use the very same frame for drawing and hits.
export function site(ctx,frame,s,skew) {
  const p = new Vector3()
  const baseYaw = Math.atan2(frame.elements[8],frame.elements[10])
  const yaw = Math.atan(skew), scale = Math.hypot(1,skew)
  function mount(x,z,angle=yaw) {
    const matrix = new Matrix4().makeRotationY(angle).setPosition(x,0,z-s-skew*x)
    const world = new Matrix4().multiplyMatrices(frame,matrix)
    function solid(a,y,v,w,h,d,tag='bridge',grip=true,rot=0,r=0) {
      p.set(a,y,v).applyMatrix4(world)
      ctx.solid(p.x,p.y,p.z,w,h,d,{tag,grip,r,yaw:baseYaw+angle+rot})
    }
    const point = (a,y,v) => p.set(a,y,v).applyMatrix4(matrix).toArray()
    function light(a,y,v,radius,color,power) {
      p.set(a,y,v).applyMatrix4(world)
      ctx.light?.(p.x,p.y,p.z,radius,color,power)
    }
    return {matrix,solid,point,light}
  }
  const deck = mount(0,0,0)
  return {mount,deck,skew,scale,yaw}
}

// Sweep each arris inward as far as it fits between the other seven
// planes. This gives a continuous, smooth run on every exposed face,
// including the very acute river-side corners of the skew tower.
function pier(site,x,w,d,c,lo,hi,cap=false) {
  const {deck,skew} = site
  const ring = octagon(x,0,w,d,c).map(([u,,v]) => [u,v-skew*u])
  const edges = ring.map(([a,b],i) => {
    const [q,r] = ring[(i+1)%8], length = Math.hypot(q-a,r-b)
    return {a,b,length,nx:(r-b)/length,nz:(a-q)/length}
  })
  const y = (lo+hi)*.5, h = hi-lo
  for (let i=0;i<8;i++) {
    // With no skew, a single rectangle reaches both parallel faces.
    if (!skew && (i===4 || i===6)) continue
    const {a,b,length,nx,nz} = edges[i]
    const [u,v] = ring[(i+1)%8]
    let depth = Infinity
    for (const f of edges) {
      const approach = -nx*f.nx-nz*f.nz
      if (approach < 1e-6) continue
      const from = (a-f.a)*f.nx+(b-f.b)*f.nz
      const to = (u-f.a)*f.nx+(v-f.b)*f.nz
      depth = Math.min(depth,Math.min(from,to)/approach)
    }
    // The diagonals need only bridge the corner, never span the core.
    if (i%2) depth = Math.min(depth,c*1.6)
    deck.solid((a+u+nx*depth)*.5,y,(b+v+nz*depth)*.5,length,h,depth,
      'bridgewall',true,Math.atan2(-nx,-nz))
  }
  // Close the horizontal walking plane in the middle of a skew cap.
  // Elsewhere the continuous shell stays closed by the course above it.
  if (cap && skew) {
    const n = Math.ceil((w-2*c)*skew/(2*c)), step = (w-2*c)/n
    for (let i=0;i<n;i++) {
      const a = x+step*(i+.5-n*.5)
      deck.solid(a,y,-skew*a,step,h,d-skew*step,'bridge',false)
    }
  }
}

export function abutment(site) {
  // Battered faces recede with elevation. Keep the high-water ledge
  // continuous so a swimmer can also turn around the foot of the pier.
  for (const [lo,hi,e] of [
    [-26,-21.26,2],[-21.26,-20.57,1.67],[-20.57,-20.23,1.39],[-20.23,-19.81,.87],
    [-19.81,-18.81,.51],[-18.81,-13,-.17],
    [-13,-7,-.59],[-7,-1,-1],[-1,5,-1.39],[5,6.28,-1.07],[6.28,7.57,-.43],[7.57,9.65,-1]
  ]) pier(site,0,46+2*e,14.8+2*e,4+e*.24,lo,hi)
  for (const x of [-18.65,0,18.65]) {
    // The end buttresses break out across the mitres of the cutwater.
    // Seal the returns there. Only the two broad faces of the central
    // buttress stand proud of the core.
    for (const [lo,hi,e] of [
      [-19,-15.5,1.84],[-15.5,-12,1.52],[-12,-8.5,1.2],
      [-8.5,-3,.9],[-3,1,.66],[1,6.25,.43],[6.25,7.78,.68],[7.78,10,.2]
    ]) {
      if (x) {
        pier(site,x,4.7+2*e,11.8+2*e,.65+.24*e,lo,hi)
        continue
      }
      for (const face of both) {
        const mount = site.mount(x,face*(5.9+e))
        mount.solid(0,(lo+hi)*.5,-face*.48,(3.4+1.52*e)*site.scale,hi-lo,.96,'bridgewall')
      }
    }
  }
}

export function shaft(site,x,w) {
  for (const [lo,hi,d,e] of [
    [8,12.42,6.1,1.04],[12.42,14.81,6.1,.73],[14.81,15.58,6.1,.43],
    [15.58,24,5.9,.18],[24,32.7,5.9,.06],[32.7,33.7,5.9,.15],[33.7,34.36,5.9,.4],
    [34.36,46.85,5.9,.04],[46.85,50.65,5.9,.13],[50.65,51.55,5.9,.52],
    [51.55,54.08,5.9,.73],[54.08,55.16,5.9,1.09],[55.16,55.57,5.9,.67]
  ]) pier(site,x,w+2*e,d+2*e,.54+.24*e,lo,hi,hi===55.57)
  for (const side of both) {
    const face = site.mount(x,side*3.05)
    face.solid(0,41,0,w*.62*site.scale,13.35,.33/site.scale,'bridgewall')
    // The cable recess is hollow between the projecting sill and lintel.
    // Keep the pair of cast cheeks separate from the slot in the middle.
    for (const [y,z,width,height,depth] of [
      [52.8,3.62,.64,1.55,.58],[52.45,4,.81,.32,.83],[53.92,3.97,.77,.28,1.02]
    ]) site.mount(x,z*side).solid(0,y,0,w*width*site.scale,height,depth/site.scale,'bridgewall')
    for (const sign of both) {
      const u=x+sign*w*.32
      site.deck.solid(u,52.9,side*4-u*site.skew,.29,1.1,.35,'bridgewall')
    }
  }
}

// Two circular arcs meet at a cusp. The same arc drives both the cut
// stones and the soffit contact strips, with extra samples at the apex.
const rise=9.83, run=6.7, radius=(run*run+rise*rise)/(2*run)
export function lancetPoint(x,sign,t,d,z) {
  const a = Math.acos((radius-run)/(radius+d))*t
  return [x+sign*((radius+d)*Math.cos(a)-(radius-run)),34.28+(radius+d)*Math.sin(a),z]
}

export function soffit(site,x) {
  const {deck,skew,scale} = site
  for (const side of both) {
    const n=22
    for (let i=0;i<n;i++) {
      const [a,y0] = lancetPoint(x,side,i/n,0,0)
      const [b,y1] = lancetPoint(x,side,(i+1)/n,0,0)
      const m=(a+b)*.5, w=Math.abs(b-a), lo=(y0+y1)*.5
      deck.solid(m,(lo+46.74)*.5,-skew*m,w,46.74-lo,5.37,'bridgewall',i%2===1)
    }
    const face = site.mount(x,side*2.97)
    face.solid(0,45.59,0,1.27*scale,2.15,.5/scale,'bridgewall')
    face.solid(0,49.93,-side*.08/scale,10.83*scale,1.58,.51/scale,'bridgewall')
  }
  // The dressed courses above the cusp tie the three piers together.
  // Extend their ends into the pilasters, just as the actual beams do.
  const beam = site.mount(x,0)
  for (const [lo,hi,d] of [[46.74,51.57,5.24],[47.78,48.22,6.14],[51.57,53.53,7.24],[53.53,54.305,6.82]]) {
    for (const side of both) {
      beam.solid(-side*skew*d/(4*scale),(lo+hi)*.5,side*d/(4*scale),
        14.24*scale,hi-lo,d/(2*scale),'bridgewall')
    }
  }
}
