// Bay windows on the apartment houses: a pair of two-window oriels run up
// a street face from above the base to below the top storey, their fronts
// the same wall as the house (the window grid continues across them, so
// the lit rooms line up), their sides plain wall, on stone corbels under
// a coping. Colours are the building's own wall and palette.
export function oriels(kit,street) {
  for (const r of kit.lots) {
    if (!r.palette || r.low) continue
    if (r.type !== 'suite' && r.type !== 'home') continue
    if (r.district !== 'park' && r.district !== 'parade' || r.key%3 === 2) continue
    const p = r.palette
    for (const f of r.faces) {
      if (f.blank || f.flat || !f.grid || f.width < 14) continue
      const g = f.grid
      if (g.cols < 6 || g.rows < 6) continue
      const j0 = r.ground ? 2 : 1, j1 = g.rows-1
      if (j1-j0 < 3) continue
      const y0 = g.base+j0*g.rise, y1 = g.base+j1*g.rise, d = .62
      const along = [f.nz,-f.nx], ny = [f.nx,f.nz]
      for (const c of [1,g.cols-3]) {
        const u = (c+1)*g.pitch-f.width/2, w = 2*g.pitch
        const at = (s,o) => [f.x+along[0]*s+ny[0]*o,f.z+along[1]*s+ny[1]*o]
        const [fx,fz] = at(u,d)
        kit.wall({x:fx,z:fz,yaw:f.yaw,width:w,base:y0,top:y1,type:r.type,color:r.color,cols:2,rows:j1-j0,
          xFill:g.xFill,yFill:g.yFill,seed:f.seed+c,key:r.key,kind:f.kind,coat:f.coat})
        for (const s of [-1,1]) {
          const [sx,sz] = at(u+s*w/2,d/2)
          kit.wall({x:sx,z:sz,yaw:f.yaw+s*Math.PI/2,width:d,base:y0,top:y1,type:r.type,color:r.color,blank:true,
            cols:1,rows:1,xFill:.5,yFill:.5,seed:f.seed,key:r.key,kind:f.kind,coat:f.coat})
        }
        kit.face(f,400,b => {
          b.box(u,y1+.11,d/2,w+.16,.22,d+.12,p.coping)
          b.box(u,y0-.17,d/2,w,.34,d,p.lintel)
        })
        const [cx,cz] = at(u,d/2)
        kit.ctx.solid(cx,(y0+y1)/2,cz,w,y1-y0,d,{yaw:f.yaw,tag:'building'})
      }
    }
  }
}
