import { Vector3 } from 'three'

// A leap at a shopfront can begin the wall run at its outer lip.
// Leave room to straighten the legs before passing the leading edge.
export function awning(geo,p,v) {
  const to = new Vector3(), origin = new Vector3(), course = new Vector3(), near = []
  const speed = 14.7
  let distance, height
  function clear() { distance = null }
  function start(heading) {
    clear()
    to.copy(p).addScaledVector(heading,6)
    let first = Infinity, top = -Infinity, wall = Infinity, lip = Infinity, soffit = 0
    const group = geo.query(Math.min(p.x,to.x)-.35,Math.min(p.z,to.z)-.35,
      Math.max(p.x,to.x)+.35,Math.max(p.z,to.z)+.35,near,p.y,p.y+4.4)
    for (const s of group) {
      if (!s.player || s.dynamic || s.tag!=='awning' && s.tag!=='building' && s.tag!=='pier' && s.tag!=='crane') continue
      const hit = geo.sweep(s,p,to,.35,4.4)
      if (!hit || hit.nx*heading.x+hit.nz*heading.z>-.83) continue
      if (s.tag!=='awning') {
        if (s.grip && s.minY >= p.y+1.69 && s.minY < p.y+4.2 &&
            hit.t*6<lip) {
          lip = hit.t*6
          soffit = s.maxY-p.y < 4.4 ? s.maxY+.08 : s.minY-.54
        }
        if (s.grip && s.maxY>p.y+5 && s.minY<=p.y+1) wall = Math.min(wall,hit.t*6)
      } else if (s.minY>p.y+1.9 && s.maxY<p.y+4.4) {
        first = Math.min(first,hit.t*6)
        top = Math.max(top,s.maxY)
      }
    }
    if (lip < 2 && lip < first && lip <= wall) {
      origin.copy(p)
      course.copy(heading)
      height = soffit
      distance = Math.max(0,lip-.035)
      return true
    }
    if (first<.2 || first>3.9 || wall<first || wall>first+1.8) return false
    origin.copy(p)
    course.copy(heading)
    height = top+.08
    distance = first-.065
    return true
  }

  function rise(heading,g) {
    if (distance===null) return
    if (v.y<=0 || p.y>=height || heading.dot(course)<.83) return clear()
    const t = (v.y-Math.sqrt(Math.max(0,v.y*v.y-2*g*(height-p.y))))/g+.02
    const left = distance-((p.x-origin.x)*course.x+(p.z-origin.z)*course.z)
    const advance = v.x*course.x+v.z*course.z
    if (advance>0 && advance*t>left) {
      const k = Math.max(0,left)/(advance*t)
      v.x *= k
      v.z *= k
    }
  }
  return {clear,start,rise,speed}
}
