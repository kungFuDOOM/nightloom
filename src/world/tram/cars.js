// Rail, carriage and foot support all advance on the same clock. The
// side-by-side cars balance each other and share both terminal dwells.
import {route} from './route.js'

const speed=9, ramp=4, dwell=8, lead=10

// The cars on a route (tram/route.js line): the city's by default.
export function motion({tracks,length,height,world,yaw,bounds}=route) {
  const run=length/speed+ramp
  const half=run+dwell, period=2*half
  const sn=Math.sin(yaw),cs=Math.cos(yaw)

  function progress(time){
    const f=((time+lead)%period+period)%period
    const u=Math.max(0,(f<half?f:f-half)-dwell)
    const s=u<ramp ? .5*speed*u*u/ramp :
      u<run-ramp ? speed*(u-.5*ramp) : length-.5*speed*(run-u)**2/ramp
    return f<half?s:length-s
  }

  function car(s,i) {
    if(i)s=length-s
    const slope=(height(s-1.2)-height(s+1.2))/2.4
    // The link pivots 745 mm below the line. Keep the body plumb.
    const base=height(s)-7.6-.745*(Math.hypot(1,slope)-1)
    const [x,y,z]=world(tracks[i],base,s)
    return {x,y,z,s,slope}
  }

  const [x0,x1,z0,z1]=bounds
  function trams(t,p){
    if(p&&(p.z>z1||p.z<z0||p.x<x0||p.x>x1))return []
    const s=progress(t),shapes=[]
    for(let i=0;i<2;i++){
      const {x,y,z,slope}=car(s,i)
      if(p&&((x-p.x)**2+(z-p.z)**2>54**2||Math.abs(y-p.y)>54))continue
      const past=progress(t-.0001),v=(s-past)*1e4*(i?-1:1)
      const vy=(y-car(past,i).y)*1e4
      const body={id:800000+i*10,x,y:y+1.5,z,w:3.6,h:3,d:8.4,yaw,
        tag:'tram',vx:-sn*v,vy,vz:-cs*v,grip:false}
      shapes.push(body,
        {...body,id:body.id+1,y:y+5.263,w:1.04,h:4.526,d:2.14},
        {...body,id:body.id+2,y:y+7.526,w:1.41,h:1.09,d:3.38,slope})
    }
    return shapes
  }
  return {progress,car,trams}
}

export const {progress,car,trams}=motion()
