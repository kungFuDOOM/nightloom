// The bowtie's pedestrian plaza: Broadway between 42nd and 47th Streets,
// paved by its landmark entry. Here the dresser keeps cars and traffic
// off it and fills it with people walking both ways, café tables and
// chairs, carts and post lamps. The cross streets still run through it.
const BROADWAY = [[690,-449],[772,-466],[852,-482],[933,-500],[1011,-524],[1089,-545]]
const CROSS = [773,852,932,1012]
const HALF = 11

// The local frame of each block of the plaza: along (ux,uz), across (vx,vz).
const SEGMENTS = BROADWAY.slice(0,-1).map(([ax,az],i) => {
  const [bx,bz] = BROADWAY[i+1], length = Math.hypot(bx-ax,bz-az)
  const ux = (bx-ax)/length, uz = (bz-az)/length
  return {ax,az,length,ux,uz,vx:uz,vz:-ux}
})

const crossing = x => CROSS.some(c => Math.abs(x-c) < 9)

// The pavements under the square's screens: the walls the screens hang on
// (times.js), [ax, az, bx, bz, outward nx, nz], each with a packed file of
// people walking its length both ways, a step out from the wall.
const FRONTS = [
  [1060.9,-551,1046.8,-547.5,0.24,0.97],[1032.2,-485.1,1040,-485.1,0,-1],[1040,-485.1,1050.9,-485.1,0,-1],
  [916.4,-515.2,866.9,-514.9,0.01,1],[1000,-534.7,992.2,-532.8,0.24,0.97],[954.6,-526.5,942.5,-523.7,0.23,0.97],
  [781,-453.5,799.3,-453.6,-0.01,-1],[799.3,-460.4,835.1,-466.3,-0.16,-0.99],[711.9,-437.6,721.2,-440.3,-0.28,-0.96],
  [721.2,-440.3,751,-448.7,-0.27,-0.96],[940,-484.3,994.6,-485,-0.01,-1],[1050.9,-484.5,1070.5,-484.5,0,-1],
  [1033.9,-544.3,1019.6,-540.8,0.24,0.97],[1080.3,-555.8,1067.5,-552.6,0.24,0.97],[861.1,-464.7,870.9,-472.7,-0.63,-0.77],
  [870.9,-472.7,906.6,-478.5,-0.16,-0.99],[906.6,-478.5,918.9,-480.5,-0.16,-0.99],[842.8,-515.3,814.8,-515.3,0,1],
  [814.8,-515.3,782,-515.3,0,1],[759.7,-514.9,745.3,-515,-0.01,1],[745.3,-518.1,722,-518.2,0,1],
  [1041.2,-546.1,1033.9,-544.3,0.24,0.97],[868.8,-521.8,861.1,-522.8,0,1],[922.1,-523.1,913.9,-522.1,0,1],
  [781,-453.6,781,-439.6,-1,0],[842.5,-467.6,842.5,-453.6,1,0],[861.1,-464.8,861.1,-450.8,-1,0],
  [940.1,-484.3,940.1,-470.3,-1,0],[1002.1,-485.1,1002.1,-471.1,1,0],[1020.3,-483.2,1020.3,-469.2,-1,0],
  [781.6,-515.3,781.6,-529.3,-1,0],[842.8,-515.3,842.8,-529.3,1,0],[861.1,-522.8,861.1,-536.8,-1,0],
  [922.1,-523.1,922.1,-537.1,1,0],[942.6,-523.7,942.6,-532.4,-1,0],[1000,-534.7,1000,-548.7,1,0],
  [1019.6,-540.8,1019.6,-554.8,-1,0],[1080.3,-555.8,1080.3,-569.8,1,0]
]
// How close the walkers come: metres of a lane per person, on the plaza
// and on the pavements.
export const PACKED = {plaza:.85,pavement:1}

// Whether a point lies on the plaza (within pad metres of its edge), off
// the cross streets that pass through it.
export function inPlaza(x,z,pad = 0) {
  if (x < 680 || x > 1100 || z > -430 || z < -565 || crossing(x)) return false
  for (const s of SEGMENTS) {
    const along = (x-s.ax)*s.ux+(z-s.az)*s.uz
    if (along < -pad || along > s.length+pad) continue
    if (Math.abs((x-s.ax)*s.vx+(z-s.az)*s.vz) < HALF+pad) return true
  }
  return false
}

// Whether a straight run from (x0,z0) to (x1,z1) touches the plaza.
export function crossesPlaza(x0,z0,x1,z1) {
  const n = Math.ceil(Math.hypot(x1-x0,z1-z0)/4)
  for (let k = 0; k <= n; k++) if (inPlaza(x0+(x1-x0)*k/n,z0+(z1-z0)*k/n,1)) return true
  return false
}

export function dressPlaza(bounds,y,rnd,out,shapes) {
  const [x0,z0,x1,z1] = bounds
  const mine = (x,z) => x >= x0 && x < x1 && z >= z0 && z < z1
  for (const s of SEGMENTS) {
    const at = (a,c) => [s.ax+s.ux*a+s.vx*c,s.az+s.uz*a+s.vz*c]
    const yaw = Math.atan2(s.ux,s.uz)
    // People, packed: a dozen loose files along each block, each its own
    // stretch at its own offset, and a few crossing it.
    for (let k = 0; k < 12; k++) {
      const c = -9.5+19*rnd(), a0 = 2+rnd()*s.length*.3, a1 = s.length-2-rnd()*s.length*.3
      const [x,z] = at(a0,c)
      if (a1-a0 < 6 || !mine(...at((a0+a1)/2,c))) continue
      out.walk.push(x,y,z,Math.atan2(-s.uz,s.ux),a1-a0,Math.round((a1-a0)/PACKED.plaza*.6),1,rnd())
    }
    for (let a = 8+rnd()*10; a < s.length-8; a += 14+rnd()*12) {
      const [x,z] = at(a,-HALF+1.5), [ex,ez] = at(a+(rnd()-.5)*8,HALF-1.5)
      if (crossing(at(a,0)[0]) || !mine(x,z)) continue
      const len = Math.hypot(ex-x,ez-z)
      out.walk.push(x,y,z,Math.atan2(-(ez-z)/len,(ex-x)/len),len,Math.round(len/PACKED.plaza*.8),1,rnd())
    }
    const open = a => {
      const [x] = at(a,0)
      return a > 6 && a < s.length-6 && !crossing(x)
    }
    // Post lamps down both edges.
    for (let a = 8; a < s.length; a += 24) for (const c of [-8.3,8.3]) {
      const [x,z] = at(a,c)
      if (!open(a) || !mine(x,z)) continue
      out['park-lamp'].push(x,y,z,yaw+(c > 0 ? Math.PI/2 : -Math.PI/2),1,1,1,0)
      out.pool.push(x,y+.12,z,yaw,5,1,5,rnd())
      shapes.push(x,y+2.2,z,.3,4.4,.3,0,.15)
    }
    // Café tables and chairs in loose groups across the middle.
    for (let a = 10; a < s.length-8; a += 6+rnd()*5) {
      if (!open(a) || rnd() < .25) continue
      for (const c of [-3.2,1.8].filter(() => rnd() < .7)) {
        const [x,z] = at(a+(rnd()-.5)*2,c+(rnd()-.5)*1.6)
        if (!mine(x,z)) continue
        out.cafe.push(x,y,z,rnd()*6.283,1,1,1,rnd())
        shapes.push(x,y+.37,z,.9,.74,.9,0,.45)
      }
    }
    // A cart or two by the edges.
    for (const a of [s.length*.3,s.length*.7]) {
      if (!open(a) || rnd() < .35) continue
      const c = rnd() < .5 ? -6.2 : 6.2
      const [x,z] = at(a,c)
      if (!mine(x,z)) continue
      out.cart.push(x,y,z,yaw,1,1,1,rnd())
      shapes.push(x,y+.75,z,1.1,1.5,2.2,yaw,0)
    }
  }
  for (const [ax,az,bx,bz,nx,nz] of FRONTS) {
    const len = Math.hypot(bx-ax,bz-az), ux = (bx-ax)/len, uz = (bz-az)/len
    const x = ax+nx*1.3+ux, z = az+nz*1.3+uz
    if (!mine((ax+bx)/2,(az+bz)/2)) continue
    out.walk.push(x,y,z,Math.atan2(-uz,ux),len-2,Math.round((len-2)/PACKED.pavement),1,rnd())
  }
  // People on the red stair in the north triangle (its landmark draws it:
  // eighteen steps from x 1024 to 1062.5 rising 6.5 m, 12 wide at z -518.5), crossing along steps.
  for (const i of [2,5,8,11,14,17]) {
    const x = 1024+38.5*(i+.5)/18, z = -523.5
    if (!mine(x,z)) continue
    out.walk.push(x,y+6.5*(i+1)/18,z,-Math.PI/2,10,2,1,rnd())
  }
}
