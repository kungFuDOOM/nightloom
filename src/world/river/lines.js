// Each sailing keeps its own slot while crossing x=0 and both boundaries
// of the playable district. Reset a slot only out past the headlands.
export const routes = [
  {name:'Evening ferry', x:38, z:-298, halfLength:20.8, vx:4.53, scale:1, spacing:983, count:7},
  {name:'Express ferry', x:341, z:-437, halfLength:18, vx:-6.24, scale:1, spacing:1114, count:7},
  {name:'Harbor tug', x:-13, z:-240, halfLength:13.6, vx:-2.16, scale:1, spacing:3020, count:3},
  {name:'Crane tender', x:-257, z:-365, halfLength:10.8, vx:2.89, scale:.8, spacing:3020, count:3},
  {name:'Water taxi', x:-304, z:-570, halfLength:9.3, vx:6.86, scale:1, spacing:1575, count:3, taxi:true}
]

// Audio, riders and the drawn boats share one absolute clock. Callers
// stepping every simulation tick can recycle their own array of records.
export function sailings(t, out = []) {
  let id = 0
  for (let index = 0; index < routes.length; index++) {
    const {x,z,vx,scale,halfLength,spacing,count} = routes[index]
    const span = spacing*count
    for (let k=0; k<count; k++,id++) {
      const ship = out[id] ??= {id,index,z,vx,scale,halfLength,ferry:index<2 || !!routes[index].taxi}
      const offset = x + t*vx + k*spacing
      ship.x = offset - span*Math.floor(offset/span+.5)
    }
  }
  return out
}

// A map's own lines (service.js, people.js): each route runs a lane, [x, z]
// points, to and fro, easing in and dwelling at the slip at either end.
// hull picks the city's boat (an index of the routes above); phase, 0..1,
// staggers its sailings. A ship's yaw turns its bow (+x) as Matrix4's does.
export function lanes(list) {
  const routes = list.map(route => {
    const at = [0]
    for (let i = 1; i < route.lane.length; i++)
      at.push(at[i-1]+Math.hypot(route.lane[i][0]-route.lane[i-1][0],route.lane[i][1]-route.lane[i-1][1]))
    return {dwell:40,ramp:8,phase:0,scale:1,...route,at}
  })
  function point(lane,at,s) {
    let i = 1
    while (i < at.length-1 && at[i] < s) i++
    const [ax,az] = lane[i-1], [bx,bz] = lane[i], k = (s-at[i-1])/(at[i]-at[i-1] || 1)
    return [ax+(bx-ax)*k,az+(bz-az)*k]
  }
  // Chainage at time f into one crossing: dwell, ease off, run, ease in.
  function chainage({at,speed,dwell,ramp},f) {
    const total = at.at(-1), run = total/speed+ramp
    const u = Math.min(Math.max(f-dwell,0),run)
    return u < ramp ? .5*speed*u*u/ramp : u < run-ramp ? speed*(u-.5*ramp) : total-.5*speed*(run-u)**2/ramp
  }
  function place(route,ship,t) {
    const {lane,at,speed,dwell,ramp} = route, total = at.at(-1), halfLength = route.halfLength*route.scale
    const half = dwell+total/speed+ramp, loop = 2*half
    const f = ((t+route.phase*loop+ship.k*loop/route.count)%loop+loop)%loop
    const back = f >= half, g = back ? f-half : f
    const s = back ? total-chainage(route,g) : chainage(route,g)
    const [x,z] = point(lane,at,s)
    const [ax,az] = point(lane,at,Math.max(0,s-halfLength)), [bx,bz] = point(lane,at,Math.min(total,s+halfLength))
    const dx = (bx-ax)*(back ? -1 : 1), dz = (bz-az)*(back ? -1 : 1)
    // At the slip she comes about, slowly, in the middle of her dwell.
    const turn = Math.min(Math.max((g-dwell*.25)/(dwell*.5),0),1)
    return {x,z,yaw:Math.atan2(-dz,dx)+Math.PI*(1-turn*turn*(3-2*turn))}
  }
  function sailings(t, out = []) {
    let id = 0
    for (let index = 0; index < routes.length; index++) {
      const route = routes[index], {scale,halfLength,count,taxi,hull=index} = route
      for (let k = 0; k < count; k++,id++) {
        const ship = out[id] ??= {id,index,hull,k,scale,halfLength,ferry:hull<2 || !!taxi}
        const now = place(route,ship,t), then = place(route,ship,t-.05)
        ship.x = now.x; ship.z = now.z; ship.yaw = now.yaw
        ship.vx = (now.x-then.x)*20; ship.vz = (now.z-then.z)*20
      }
    }
    return out
  }
  return {routes,sailings,turned:true}
}
