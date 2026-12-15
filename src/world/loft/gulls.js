import { DoubleSide, DynamicDrawUsage, Euler, InstancedBufferAttribute,
  InstancedMesh, Matrix4, Sphere, Vector3 } from 'three'
import { gull, bend, bendDecl } from './gull.js'

const {sin,cos,PI,hypot,atan2,min,max}=Math
function ease(a,b,x) {
  const u=max(0,min(1,(x-a)/(b-a)))
  return u*u*(3-2*u)
}

// Each track starts on the long axis of the flight, facing the prevailing
// breeze. Offsets run along the track, across it and up from its centre.
function track(x,y,z,epoch,angle,rx,rz,speed,lift,thermal,birds) {
  const eccentricity=(rx-Math.abs(rz))/(rx+Math.abs(rz))
  return {
    x,y,z,epoch,rx,rz:Math.abs(rz),lift,thermal,
    side:Math.sign(rz),fx:cos(angle),fz:-sin(angle),
    eccentricity,rate:speed/(rx*(1-eccentricity)),birds
  }
}

const routes=[
  // Five gulls rising on the column of air beside the high mast.
  track(117,464,261,5.1,.34,78,69,12.64,1.8,7.9,[
    [7.35,1.17,-.77],[1.35,-2,.33],[-.38,2.85,1.64],[-4.72,-.97,-.69],[-7.8,-3.64,.67]
  ]),
  // The updraft on the Brooklyn tower carries this little group high over
  // the flagstaff and then back down to the main span.
  track(-70,73,-160,7.86,0,51,62,11.47,12.1,3.71,[
    [0,0,.5],[-3.4,4.64,-1.3],[-9.41,.24,.82],[-14,-5.5,-.74]
  ]),
  // Farther up the East River. The lower birds use the open express lane,
  // skimming through the gap between the deck and the wakes.
  track(173,50,-258,17.24,-1.28,54,49,13.12,-3.5,3.82,[
    [0,.51,-1.11],[-3.7,-4.07,2.49],[-9.13,4.2,-2.11]
  ]),
  track(176,-.52,-415,14.7,0,71,43,12.3,1.17,.84,[
    [0,1.3,.54],[-6.4,-2.47,.22],[-10.8,3.21,.5],[-18.2,-.8,1.28]
  ]),
  // A broken diagonal low over the north channel and a more widely
  // scattered wheel against the distant southern towers.
  track(519,41,-277,0,.047,177,119,13.5,3.2,5.47,[
    [26,11,-.93],[18,7.31,-2.11],[11,9.2,2.08],[8,3.8,.71],[4,1,-1.03],
    [-2.7,-3.8,1.8],[-7.1,.83,1.12],[-11,-6,.41],[-16,-10.3,-.36],
    [-25,-5,1.09],[-28.17,-1.06,2.19]
  ]),
  track(-428,52,-536,9.35,.04,171,-139,12.43,6.18,8.1,[
    [19,-9.11,-1.21],[12.32,-4.15,.91],[8,3.84,1.6],[1.39,1.3,-1.29],
    [-4.65,-5.53,2.2],[-6.4,4.93,.48],[-13,1.58,-.75],[-22,7.4,-.48]
  ]),
  // Two quiet turns over the high roofs on opposite banks.
  track(378,147,-706,1.95,.11,98,72,12.45,9.6,7.2,[
    [6.4,-3.15,-2.11],[.61,2.9,.52],[-2.9,.18,2.01],[-8.93,-3,.13],[-12.8,3.47,.73]
  ]),
  track(-239,243,123,6.26,0,50,-58,11.9,-3.2,6.22,[
    [9.18,.2,1.1],[1.51,-2.38,.48],[-1.6,.03,-1.31],[-5.4,5.2,1.11],[-7.02,-3,.1],[-12,-1.5,2.03]
  ])
]

// Delay each turn a little farther back in the flock. A change in
// angular speed keeps the long routes from stalling around the ends.
function sail(g,route,slot,t,wind,seed) {
  const [trail,flank,above]=slot
  const drift=.32*t+seed
  const u=route.rate*(t-route.epoch+trail*.079)
  const a=u-.5*route.eccentricity*sin(2*u)
  const rate=route.rate*(1-route.eccentricity*cos(2*u))
  const lateral=flank+.49*sin(drift)+.29*wind*sin(.73*t+seed*3.11)
  const width=route.rx+lateral, depth=route.rz+lateral
  const c=cos(a),s=sin(a)
  const along=width*s, across=route.side*(depth*c-route.rz)
  const du=width*c, dv=-route.side*depth*s
  const {fx,fz}=route
  g.x=route.x+fx*along-fz*across
  g.z=route.z+fz*along+fx*across
  g.y=route.y+above+route.lift*(c-1)+route.thermal*s+.57*sin(drift)+.19*wind*cos(t+seed)
  g.yaw=atan2(du*fx-dv*fz,du*fz+dv*fx)
  g.pitch=-atan2(-route.lift*s+route.thermal*c,hypot(du,dv))
  g.roll=-route.side*atan2(width*depth*rate*rate,9.81*hypot(du,dv))
    +.107*cos(1.85*drift)+.078*wind*sin(t*.97+seed)
  // A few strong strokes, a catch at the elbow, long still sails.
  const burst=.5+.5*cos((.9+.075*sin(seed))*t+seed*2.7)
  const power=ease(.661,.975,burst)
  const phase=(2.6+.271*sin(3*seed))*2*PI*t+seed+.37*sin(drift)
  const turn=phase+.176*sin(phase)
  g.arm=.055+.043*sin(drift*2.4)+power*(.15+.824*cos(turn))
  g.wrist=.037*cos(1.33*t+seed)+power*(.39*sin(turn)-.113)
  g.y-=.043*power*cos(turn)
  g.trim=.042*sin(t*2.04+seed)+wind*.022*cos(turn)
}

export function gulls(ctx) {
  const count=routes.reduce((n,r)=>n+r.birds.length,0)
  const geometry=gull()
  const stroke=new InstancedBufferAttribute(new Float32Array(4*count),4)
  geometry.setAttribute('stroke',stroke.setUsage(DynamicDrawUsage))
  const material=ctx.material({name:'Silver wings',side:DoubleSide,dynamic:true,bendDecl,bend})
  const flight=new InstancedMesh(geometry,material,count)
  flight.name='East River gulls'
  flight.userData.dynamic=true
  flight.frustumCulled=false
  flight.instanceMatrix.setUsage(DynamicDrawUsage)
  flight.count=0
  ctx.scene.add(flight)
  const model=new Matrix4(),rotation=new Euler(0,0,0,'YXZ')
  const span=new Sphere(new Vector3(),1.35),p=span.center
  const g={}
  return (t,wind,camera,view)=>{
    let id=0, visible=0
    for(const route of routes) {
      for(const slot of route.birds) {
        const seed=++id*2.39996
        sail(g,route,slot,t,wind,seed)
        p.set(g.x,g.y,g.z)
        if(!view.intersectsSphere(span))continue
        const range=camera.position.distanceTo(p)
        if(range<1.8 || range>545)continue
        const size=(.915+.162*sin(seed*4.17))*(1+.46*ease(46,148,range))
          *ease(1.8,5.45,range)*ease(545,357,range)
        model.makeRotationFromEuler(rotation.set(g.pitch,g.yaw,g.roll))
        model.multiplyScalar(size).setPosition(p)
        model.elements[15]=1
        flight.setMatrixAt(visible,model)
        stroke.setXYZW(visible++,g.arm,g.wrist,g.trim,.86+.14*sin(seed*2.83))
      }
    }
    flight.count=visible
    flight.visible=visible>0
    if(visible)flight.instanceMatrix.needsUpdate=stroke.needsUpdate=true
  }
}
