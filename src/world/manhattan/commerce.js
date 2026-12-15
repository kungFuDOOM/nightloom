import {lease,GRADE} from './commerce/lease.js'
import {elevation,notices} from './commerce/face.js'
import {silhouette,casing,detail,fittings} from './commerce/metal.js'
export {commerceMaterial} from './commerce/varnish.js'

// A face is one visibility section. A window can be seen from across a
// square, a piece of paper in its glass only from the adjacent pavement.
// Keep the expensive hardware out of the long-range vertex buffers.
function run(b,wall,paint) {
  for(const unit of wall.bays) {
    b.push(unit.x,GRADE)
    paint(b,unit)
    b.pop()
  }
}

export function commerce(p) {
  const walls=lease(p)
  if (p.district!=='royal' && p.district!=='gardens' && p.district!=='terrace') p.backWindows=walls
  for (const wall of walls) {
    const f=wall.f
    // A hanging hem and the lintel behind it close the sight line
    // below the canvas. Keep these out of the pavement layout.
    for (const q of wall.bays) {
      const c=q.cover
      if (!c || c.mode!==1 && c.mode!==4) continue
      const x=p.x+f.x+q.x*f.nz,z=p.z+f.z-q.x*f.nx
      const trim={tag:'casing',yaw:f.yaw,grip:false,player:false,roof:false}
      p.shapes(x+.106*f.nx,GRADE+q.lintel+.0275,z+.106*f.nz,q.w-.25,.095,.212,trim)
      p.shapes(x+c.depth*f.nx,GRADE+c.front-c.drop*.5,z+c.depth*f.nz,c.w,c.drop,.025,trim)
    }
    const active=wall.bays.some(q=>q.type!=='pane')
    const windowRange=p.n===0 && f.nz>.94 && f.street ? 309 : 181
    p.face(f,f.street?windowRange:115,b=>run(b,wall,elevation),'commerce')
    p.face(f,f.street?123:69,b=>run(b,wall,casing))
    if (!active) continue
    if (wall.bays.some(q=>q.cover||q.type==='store'))
      p.face(f,windowRange,b=>run(b,wall,silhouette))
    p.face(f,63,b=>run(b,wall,detail))
    p.face(f,34,b=>{
      for (const q of wall.bays) if(q.door) {
        b.push(q.x,GRADE)
        fittings(b,q)
        b.pop()
      }
    })
    if(wall.bays.some(q=>q.type==='store'||q.type==='bay'||q.type==='back'))
      p.face(f,38,b=>run(b,wall,notices),'commerce')
  }
}
