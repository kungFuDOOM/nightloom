// A small map of the course in the top left corner during a race, and of
// the city alone in free roam, with no marks of the race on it. It turns
// with the camera, so the next checkpoint sits left or right of where you
// are looking, as the stick steers. A checkpoint beyond the edge waits on
// the rim, never hidden behind the player's marker. A 2D canvas, redrawn a
// dozen times a second; nothing is allocated per redraw.
const paper = '#f3ead8', ink = '#121118', cool = '#38c9b4'
const ground = '#15131f', river = '#1d2f52', arrow = '#ffb22e'
// The roofs, in bands of height above the street: low and dusky, the
// towers warm, the tallest gold.
const tiers = [30,80,150,250]
const roofs = ['#2f2b4f','#463f75','#6a4f8c','#b0567f','#ffb22e']
const reach = 420
// Metres to a pixel of the plan of the city drawn under the map.
const plan = 2
// The street, in metres: heights on the map count from here.
const street = -19.2

// Which band of the roofs a height above the street falls in.
export function band(height) {
  let i = 0
  while (i < tiers.length && height >= tiers[i]) i++
  return i
}

// The buildings' footprints, taken once from the collision shapes while the
// city still holds them: x, z, half width, half depth, the turn of each and
// its height above the street, lowest first, so a tower is painted over
// the podium it stands on.
export function footprints(shapes=[]) {
  const out = []
  for (const s of shapes) {
    if (s.player === false || s.dynamic || s.vx || s.vz) continue
    const h = s.h || 0, top = (s.y || 0)+h/2
    const w = s.w ?? 2*(s.r||0), d = s.d ?? 2*(s.r||0)
    // Solid blocks that stand up out of the street, not props, decks or trim.
    if (h < 6 || top < -12 || w*d < 60 || /^(trim|prop|sign|pier|rail|bridge|awning|canopy|pole|spar|ship)$/.test(s.tag||'')) continue
    out.push([s.x,s.z,w/2,d/2,s.yaw||0,top-street])
  }
  out.sort((a,b)=>a[5]-b[5])
  return new Float32Array(out.flat())
}

// Paint the water and the footprints once onto a canvas in world units,
// north up. Flat colour and no outlines: at the map's size the bands read
// as the shape of the city.
function paint(blocks,water) {
  if (!blocks?.length || typeof document === 'undefined') return null
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity
  for (let i = 0; i < blocks.length; i += 6) {
    const r = Math.hypot(blocks[i+2],blocks[i+3])
    x0 = Math.min(x0,blocks[i]-r); x1 = Math.max(x1,blocks[i]+r)
    z0 = Math.min(z0,blocks[i+1]-r); z1 = Math.max(z1,blocks[i+1]+r)
  }
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil((x1-x0)/plan)+2
  canvas.height = Math.ceil((z1-z0)/plan)+2
  const c = canvas.getContext('2d')
  if (!c) return null
  // The water, asked of the world itself in runs along each row of cells.
  if (water) {
    const cell = 2
    c.fillStyle = river
    for (let y = 0; y < canvas.height; y += cell) {
      const z = z0+(y+cell/2-1)*plan
      let from = -1
      for (let x = 0; x <= canvas.width; x += cell) {
        const wet = x < canvas.width && water(x0+(x+cell/2-1)*plan,z)
        if (wet && from < 0) from = x
        else if (!wet && from >= 0) { c.fillRect(from,y,x-from,cell); from = -1 }
      }
    }
  }
  for (let i = 0; i < blocks.length; i += 6) {
    const [x,z,w,d,yaw,height] = blocks.subarray(i,i+6)
    const cos = Math.cos(yaw), sin = Math.sin(yaw)
    c.fillStyle = roofs[band(height)]
    // Local +Z turns towards +X with positive yaw.
    c.setTransform(cos,-sin,sin,cos,(x-x0)/plan+1,(z-z0)/plan+1)
    c.fillRect(-w/plan,-d/plan,2*w/plan,2*d/plan)
  }
  return {canvas,x0:x0-plan,z0:z0-plan}
}

export function minimap(parent,blocks,water) {
  let city = null, painted = false
  const canvas = document.createElement('canvas')
  canvas.className = 'map'
  canvas.setAttribute('aria-hidden','true')
  parent.append(canvas)
  const c = canvas.getContext('2d')
  let size = 0, scale = 1, last = -1, kept = true

  function fit() {
    const css = canvas.clientWidth
    const ratio = Math.min(2,devicePixelRatio||1)
    if (!css || Math.round(css*ratio) === size) return
    size = Math.round(css*ratio)
    canvas.width = canvas.height = size
    scale = ratio
  }

  // Without marks, only the plan, the player and north: no checkpoints.
  function draw(run,camera,now,marks=true) {
    // A dozen times a second, and at once when the marks come or go.
    if (now-last < .08 && now >= last && marks === kept) return
    last = now
    kept = marks
    fit()
    if (!size) return
    const {course,mark,state} = run
    const e = camera.matrixWorld.elements
    // Forward on the ground, from the camera's own axes.
    let fx = -e[8], fz = -e[10]
    const fl = Math.hypot(fx,fz) || 1
    fx /= fl; fz /= fl
    const p = run.motor?.position || camera.position
    const r = size/2, edge = .92*(r-2*scale)-3*scale, k = edge/reach
    // Ground offsets to the canvas: forward is up, right is right.
    const sx = (x,z)=>r+((x-p.x)*-fz+(z-p.z)*fx)*k
    const sy = (x,z)=>r-((x-p.x)*fx+(z-p.z)*fz)*k
    c.clearRect(0,0,size,size)
    c.save()
    // An octagon, a comic panel's cut corners.
    c.beginPath()
    for (let i = 0; i < 8; i++) {
      const a = (i+.5)*Math.PI/4, R = r-2*scale
      c.lineTo(r+Math.cos(a)*R,r+Math.sin(a)*R)
    }
    c.closePath()
    c.fillStyle = ground
    c.fill()
    if (!painted) { painted = true; city = paint(blocks,water) }
    if (city) {
      // The plan under the map, turned with the view: world to canvas is
      // the same turn and scale as the dots below.
      c.save()
      c.clip()
      const m = k*plan, ox = city.x0-p.x, oz = city.z0-p.z
      c.setTransform(-fz*m,-fx*m,fx*m,-fz*m,r+k*(-fz*ox+fx*oz),r-k*(fx*ox+fz*oz))
      c.drawImage(city.canvas,0,0)
      c.restore()
    }
    c.lineWidth = 4*scale
    c.strokeStyle = ink
    c.stroke()
    c.lineWidth = 1.5*scale
    c.strokeStyle = arrow
    c.stroke()
    c.restore()
    // The checkpoint to reach, bright, and once one is passed the one after
    // it, small and faint. Held on the rim when far. No line of the course.
    if (marks && state !== 'idle') for (let j=mark>0?1:0;j>=0;j--) {
      const ring = course[mark+j]
      if (!ring) continue
      const dot = j ? 3 : 5.5
      let x = sx(ring.x,ring.z)-r, y = sy(ring.x,ring.z)-r
      const d = Math.hypot(x,y), out = d > edge-dot*scale
      if (out) { x *= (edge-dot*scale)/d; y *= (edge-dot*scale)/d }
      c.globalAlpha = j ? .45 : 1
      c.beginPath()
      if (out) {
        // A wedge pointing on, out past the rim.
        const a = Math.atan2(y,x), w = dot*1.5*scale
        c.moveTo(r+x+Math.cos(a)*w,r+y+Math.sin(a)*w)
        c.lineTo(r+x+Math.cos(a+2.3)*w,r+y+Math.sin(a+2.3)*w)
        c.lineTo(r+x+Math.cos(a-2.3)*w,r+y+Math.sin(a-2.3)*w)
        c.closePath()
      } else c.arc(r+x,r+y,Math.max(dot,ring.r*k/scale)*scale,0,2*Math.PI)
      c.fillStyle = cool
      c.fill()
      // A dark ring keeps it apart from the gold towers and the water.
      c.globalAlpha = j ? .8 : 1
      c.lineWidth = 2*scale
      c.strokeStyle = ink
      c.stroke()
      c.globalAlpha = 1
    }
    // You, always pointing up.
    const s = 6*scale
    c.beginPath()
    c.moveTo(r,r-s*1.3)
    c.lineTo(r+s*.85,r+s)
    c.lineTo(r,r+s*.45)
    c.lineTo(r-s*.85,r+s)
    c.closePath()
    c.fillStyle = arrow
    c.fill()
    c.lineJoin = 'round'
    c.lineWidth = 2*scale
    c.strokeStyle = ink
    c.stroke()
    // North, on the rim.
    const nx = sx(p.x,p.z+1)-r, ny = sy(p.x,p.z+1)-r, nl = Math.hypot(nx,ny) || 1
    c.font = `700 ${9*scale}px 'Chakra Petch',sans-serif`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.lineWidth = 3*scale
    c.strokeStyle = ink
    c.strokeText('N',r+nx/nl*(edge-3*scale),r+ny/nl*(edge-3*scale))
    c.fillStyle = paper
    c.fillText('N',r+nx/nl*(edge-3*scale),r+ny/nl*(edge-3*scale))
  }
  return {draw,canvas}
}
