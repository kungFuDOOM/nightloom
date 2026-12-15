// Rasterise signed distances to each footprint, so grit and rainwater
// can collect along the brickwork even in round or diagonal courts. Both
// riverbanks share a sheet. One texel of gutter isolates adjoining lots.
export function court(plate,p) {
  if (!plate?.image?.data || plate.userData.lots>=24*24) return
  const {data,width:n}=plate.image, tile=Math.floor(n/24)
  const id=plate.userData.lots++, x0=1+id%24*tile, z0=1+Math.floor(id/24)*tile
  const size=tile-2, dx=p.width/size, dz=p.depth/size
  for (const m of p.masses) if (m.ground) {
    let left=p.width,right=0,near=p.depth,far=0
    for (const [x,z] of m.points) {
      left=Math.min(left,x);right=Math.max(right,x)
      near=Math.min(near,z);far=Math.max(far,z)
    }
    const l=Math.max(-1,Math.floor((left-4)/dx)),r=Math.min(size,Math.floor((right+4)/dx))
    const a=Math.max(-1,Math.floor((near-4)/dz)),t=Math.min(size,Math.floor((far+4)/dz))
    for (let j=a;j<=t;j++) {
      const z=(j+.5)*dz
      let at=4*((z0+j)*n+x0+l)+3
      for (let i=l;i<=r;i++,at+=4) {
        const x=(i+.5)*dx
        let d=-4
        for (const f of m.faces) d=Math.max(d,(x-f.x)*f.nx+(z-f.z)*f.nz)
        if (d<4) data[at]=Math.max(data[at],(4-d)*31.875)
      }
    }
  }
  // Signs distinguish darker service yards and courses of fired pavers.
  const bond=p.district==='press'||p.district==='garden'&&p.seed%3===0
  const mill=p.district==='slip'||p.district==='press'&&p.seed%3===1
  const sx=(bond?-1:1)/n, sz=(mill?-1:1)/n
  const l=x0*sx,r=(x0+size)*sx,a=z0*sz,t=(z0+size)*sz
  return [[l,t],[r,t],[r,a],[l,a]]
}
