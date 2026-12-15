// The inland elevated line. It runs east and west above the cross street
// south of the raised park, through the row houses and the towers, from
// one car barn to the other. Kept high, so the street beneath is clear.
export const line = {
  z: 1589,
  bay: 82/3,
  // Underside of every girder and cap beam: fourteen metres over the road.
  under: -5.2,
  deck: -2.5,
  floor: -2.45,
  columns: 6.6,
  truss: 5,
  tracks: 2.25,
  speed: 15
}

// Bents stand every third of a block, one pair either side of each avenue,
// from beyond the mills' western avenue to beyond the towers. They are
// counted from the first bent west of the row houses, so the bents there
// and east of it stand exactly where they did before the line was extended.
const first = 82*-8+39+1/3, before = 12, count = 71
export const bents = Array.from({length:count},(_,i) => first+(i-before)*line.bay)
export const west = bents[0], east = bents.at(-1)

// Two services, each two trains on a fixed clock, kept to the same times
// over the row houses and the towers as before the line was extended. A
// third box per service carries whichever train is out on the stretch past
// the row houses at that moment. A train between the car barns is visible;
// one inside them is parked far below the street, so the number of moving
// supports never changes.
const cars = [6,5], period = 120, gap = 60, start = bents[before]
function train(x,inside,z,w,s,direction) {
  return {
    x, y:inside ? line.floor+1.8 : -400, z, w, h:3.6, d:3.05,
    vx:inside ? direction*line.speed : 0, vz:0, yaw:0, r:0,
    line:s, direction, inside,
    tag:'train', roof:true, grip:false, camera:true, player:true
  }
}
export function schedule(t) {
  return clock(t)
}

// The same services on a map's own lines: polylines [x, z, ...] in place of
// the city's one straight line. Bents stand a bay apart by arc length, each
// bay turned to its chord, with a car barn at either end; the trains run by
// arc length, two to a track, each turned to the line where its middle is.
// Their clock is long enough for each run, so the two to a track never meet.
export function along(polylines) {
  return polylines.map((points,index) => {
    const at = [0]
    for (let k = 2; k < points.length; k += 2) at.push(at.at(-1)+Math.hypot(points[k]-points[k-2],points[k+1]-points[k-1]))
    const length = at.at(-1)
    // The point and direction at arc length a, past the ends straight on.
    const point = a => {
      let k = 1
      while (k < at.length-1 && at[k] < a) k++
      const t = (a-at[k-1])/(at[k]-at[k-1] || 1)
      const ax = points[2*k-2], az = points[2*k-1], bx = points[2*k], bz = points[2*k+1]
      const l = Math.hypot(bx-ax,bz-az) || 1
      return {x:ax+(bx-ax)*t,z:az+(bz-az)*t,ux:(bx-ax)/l,uz:(bz-az)/l}
    }
    const n = Math.max(1,Math.floor(length/line.bay)), first = (length-n*line.bay)/2
    const bents = Array.from({length:n+1},(_,i) => point(first+i*line.bay))
    // Each bay along its chord; local X along the track, as the city's are.
    const bays = bents.slice(0,-1).map((p,i) => {
      const q = bents[i+1], l = Math.hypot(q.x-p.x,q.z-p.z)
      return {x:p.x,z:p.z,ux:(q.x-p.x)/l,uz:(q.z-p.z)/l,length:l,yaw:Math.atan2(p.z-q.z,q.x-p.x)}
    })
    const last = bays.at(-1)
    const ends = [{...bents[0],ux:bays[0].ux,uz:bays[0].uz,yaw:bays[0].yaw,out:-1},
      {...bents.at(-1),ux:last.ux,uz:last.uz,yaw:last.yaw,out:1}]
    const from = first, to = first+n*line.bay
    const runs = cars.map(c => to-from+c*18.6)
    const loop = Math.max(period,Math.ceil((Math.max(...runs)+60)/line.speed/2)*2)
    function trains(t) {
      const boxes = []
      for (let s = 0; s < 2; s++) {
        const direction = s ? -1 : 1, w = cars[s]*18.6, run = runs[s], span = line.speed*loop
        for (let i = 0; i < 2; i++) {
          const travelled = ((t+i*loop/2+s*37+index*23)*line.speed%span+span)%span
          const inside = travelled < run
          const a = direction > 0 ? from-w*.5+travelled : to+w*.5-travelled
          // The train is rigid: its ends on the line, its middle between.
          const q = point(a-w*.5), r = point(a+w*.5), l = Math.hypot(r.x-q.x,r.z-q.z)
          const ux = (r.x-q.x)/l, uz = (r.z-q.z)/l, across = direction*line.tracks
          boxes.push({
            x:(q.x+r.x)*.5-uz*across, y:inside ? line.floor+1.8 : -400, z:(q.z+r.z)*.5+ux*across, w, h:3.6, d:3.05,
            vx:inside ? direction*line.speed*ux : 0, vz:inside ? direction*line.speed*uz : 0,
            yaw:Math.atan2(-uz,ux), r:0, ux, uz,
            line:s, direction, inside,
            tag:'train', roof:true, grip:false, camera:true, player:true
          })
        }
      }
      return boxes
    }
    return {points,length,bents,bays,ends,trains}
  })
}

function clock(t) {
  const boxes = [], beyond = []
  for (let s = 0; s < 2; s++) {
    const direction = s ? -1 : 1, w = cars[s]*18.6
    const z = line.z+direction*line.tracks
    const run = east-start+w, loop = line.speed*period, extra = start-west
    let out = null
    for (let i = 0; i < 2; i++) {
      const travelled = ((t+i*gap+s*37)*line.speed%loop+loop)%loop
      const inside = travelled < run
      const centre = direction > 0 ? start-w*.5+travelled : east+w*.5-travelled
      boxes.push(train(centre,inside,z,w,s,direction))
      if (direction > 0) {
        if (travelled >= loop-extra) out = start-w*.5-(loop-travelled)
      } else {
        const gone = travelled >= run ? travelled : travelled+loop
        if (gone < run+extra) out = east+w*.5-gone
      }
    }
    beyond.push(train(out ?? west-w*.5,out != null,z,w,s,direction))
  }
  return boxes.concat(beyond)
}
