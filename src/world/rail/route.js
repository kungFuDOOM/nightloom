export const pitch = 18.6
export const railY = -5.5
export const services = [
  { x:-38, t:3.8, vx:13.8, z:-39.75, cars:[0,3,2,1,4,5] },
  { x:65, t:27, vx:-12.4, z:-44.25, cars:[4,0,5,2,1] }
]
export const period = 42
export const halt = 18
export const braking = 10.4
export const stations = [-726,750]

// Keep both ends beyond the range where a full train can come into focus.
// The extra section on the right spans the last playable intersection.
const core={first:-4,last:5,left:-620,right:644,slots:3}
const borough={first:-11,last:12,left:-1176,right:1200,slots:7}
export function route(expanded) {
  return expanded===true ? borough : core
}

function stopAge(station,vx) {
  const run=station/vx
  return run+(run<0?-braking*.5-halt:braking*.5)
}

// A clock for the waiting platform cast, in the same phase as the train.
export function stationTime(station,line) {
  const {vx,x,t,cars}=services[line]
  const centre=t+(Math.sign(vx)*cars.length*pitch*.5-x)/vx
  const arrival=centre+stopAge(station,vx)
  return arrival-period*Math.floor(arrival/period)
}

// Elapsed seconds from the instant the train comes to rest. Integrate
// the velocity along each approach so there is no jump at a phase change.
function distance(t,v) {
  if (t< -braking) return v*(t+braking*.5)
  if (t<0) return -.5*v*t*t/braking
  if (t<halt) return 0
  if (t<halt+braking) return .5*v*(t-halt)**2/braking
  return v*(t-halt-braking*.5)
}

// One absolute clock drives the artwork, moving platforms and sound.
// Anchor every service to its passing time at x=0. At either end,
// insert the stop beyond the original district. No retiming downtown.
export function trains(t,expanded=false) {
  const boxes=[], {slots}=route(expanded)
  const cycle=slots*period
  for(const [line,service] of services.entries()) {
    const {x:nose,t:start,vx:speed,z,cars}=service
    const w=cars.length*pitch
    const direction=Math.sign(speed)
    const centre=t-start+(nose-direction*w*.5)/speed
    for(let i=0;i<slots;i++) {
      // Never change a moving support's ID underneath its rider.
      const offset=centre+i*period
      const age=offset-cycle*Math.round(offset/cycle)
      let x=age*speed, vx=speed, station=null, dwell=null
      if(expanded===true) {
        station=stations[x<0?0:1]
        dwell=age-stopAge(station,speed)
        x=station+distance(dwell,speed)
        // Foot support uses this step's velocity for the next 60 Hz
        // interval. Use its mean to prevent shoes drifting as we brake.
        if(dwell>=-braking-1/60 && dwell<=halt+braking)
          vx=60*(distance(dwell+1/60,speed)-distance(dwell,speed))
      }
      boxes.push({
        x,y:railY+1.8,z,w,h:3.6,d:3.05,vx,vz:0,yaw:0,r:0,
        line,direction,station,dwell,
        tag:'train',roof:true,grip:false,camera:true,player:true
      })
    }
  }
  return boxes
}
