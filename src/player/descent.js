import {sin,cos,PI,mix,smooth,sat} from './atelier.js'

// Distance down the fall, expressed in seconds under the opening gravity.
// Each drawing has a pelvis and spine line, two legs and two arms.
//   hip pitch, cant, azimuth, ribs, twist, chin, eyes
//   lift, open, turn, bend, toe or grip, bank or forearm twist, wrist
const arc=[
  // Ride the lift at the top, one shoulder reaching beyond the toes.
  [.36,[14,-6,0,27,-17,-7,7],
    [-18,10,5,45,25,4],[69,21,13,100,13,-8],
    [49,68,11,42,.19,16,4],[-31,54,12,25,.16,8,-19]],
  [.88,[32,-18,-7,47,18,2,16],
    [1,13,6,29,32,6],[76,24,24,107,13,-6],
    [119,64,16,21,.05,22,-9],[-42,91,7,16,.02,7,-23]],
  // Slip a shoulder and fold into the roll. The knee follows the elbow.
  [1.28,[54,9,12,73,-20,24,19],
    [-17,19,12,39,27,3],[55,24,12,127,12,-8],
    [142,32,29,25,.15,31,5],[-27,67,21,34,.09,19,-6]],
  [1.59,[71,31,14,97,-17,52,6],
    [39,20,18,106,19,3],[97,19,14,133,7,-7],
    [88,34,35,63,.44,21,11],[9,39,17,54,.33,17,13]],
  [1.93,[84,17,2,113,16,73,-12],
    [97,19,20,132,8,7],[71,14,17,103,19,-3],
    [31,40,17,73,.58,20,11],[83,29,34,57,.42,19,8]],
  // Kick out on the other side, hold the arms open against the air.
  [2.28,[71,-21,-7,86,29,33,-18],
    [69,28,13,110,12,9],[-19,13,14,23,29,-5],
    [-38,58,6,33,.13,18,-14],[142,43,11,24,.09,22,-11]],
  [2.67,[72,-26,-6,79,11,28,8],
    [42,23,13,87,14,12],[-8,17,8,31,37,-3],
    [-48,101,2,11,.02,9,-21],[71,87,15,13,.04,24,-21]],
  [3.08,[82,-10,3,76,-17,29,15],
    [12,22,9,51,32,7],[19,19,9,84,22,-3],
    [49,109,14,15,.01,23,-21],[6,89,6,17,.01,17,-17]],
  // Press down through the forearms. The hips climb past the head.
  [3.46,[107,16,9,99,-23,47,8],
    [-8,11,13,23,31,6],[43,23,14,98,19,-5],
    [127,57,14,19,.03,19,-7],[-37,71,4,21,.09,13,-19]],
  [3.87,[139,31,19,127,-17,79,-6],
    [8,8,8,16,39,5],[30,19,14,77,19,-7],
    [158,26,9,11,.07,29,-13],[-46,49,3,26,.12,18,-5]],
  // Streamline. Follow the air with the fingertips and loosen one heel.
  [4.29,[169,38,13,158,8,109,2],
    [-7,6,7,10,39,3],[22,14,11,47,33,-5],
    [153,32,14,13,.12,32,-11],[-43,26,17,13,.22,18,-8]],
  [4.72,[181,15,3,173,19,126,11],
    [-8,6,9,11,36,7],[5,11,8,34,38,-4],
    [57,72,11,22,.14,17,-13],[-27,21,12,12,.09,19,-11]],
  [5.14,[160,-23,-13,139,21,91,19],
    [29,18,12,59,27,8],[-12,9,16,16,32,-6],
    [-48,61,7,25,.21,21,-16],[40,66,25,46,.14,9,13]],
  [5.63,[144,-37,-13,117,-6,72,-7],
    [46,27,14,105,18,5],[-8,13,11,25,33,-2],
    [14,88,9,33,.17,14,-12],[112,56,17,27,.19,29,7]],
  [6.24,[164,3,-2,155,-13,104,-4],
    [-4,13,9,19,33,7],[23,17,9,43,31,-7],
    [-29,34,3,17,.17,11,-15],[151,34,26,13,.12,19,-8]]
]

// Shape-preserving tangents let the wide poses breathe without trapping
// the hands at the keys or carrying a knee past full extension.
function tangent(a,b,c,x,y) {
  const l=(b-a)/x,r=(c-b)/y
  return l*r>0 ? 2*l*r/(l+r) : 0
}
const slope=arc.map((frame,i)=>{
  const a=arc[Math.max(0,i-1)],c=arc[Math.min(arc.length-1,i+1)]
  return frame.map((row,j)=>j && row.map((v,k)=>
    tangent(a[j][k],v,c[j][k],frame[0]-a[0]||1,c[0]-frame[0]||1)))
})
function sample(row,j,t) {
  let i=0
  while(i<arc.length-2 && arc[i+1][0]<t)i++
  const a=arc[i],b=arc[i+1]
  const gap=b[0]-a[0],u=sat((t-a[0])/gap)
  const f=u*u*(3-2*u)
  for(let k=0;k<row.length;k++)
    row[k]=mix(a[j][k],b[j][k],f)+gap*u*(1-u)*((1-u)*slope[i][j][k]-u*slope[i+1][j][k])
}

export function descent({spine,pelvis,arm,leg,pitch,roll,yaw}) {
  const [body,a,b,left,right]=arc[0].slice(1).map(row=>row.slice())
  const face={}
  let distance=0, clock=0, angle=0, phase=0, room=false, turn=false, tilt=0
  let steep=false, elapsed=0
  let bank=0, force=0, hurry=0, now=0
  function step(t,dt,reset,action,v,lean) {
    const down=Math.max(0,-v.y)
    if(reset || action.mode!=='air' || down<1){
      distance=clock=angle=phase=force=hurry=0
      room=turn=steep=false
      elapsed=0
    }
    if(action.mode!=='air' || down<1) return 0
    now=t
    distance=action.drop??distance+down*dt
    const gap=action.clearance??0
    if(!room && distance>.5 && gap>(action.dive ? 75 : 51)) {
      room=true
      steep=action.dive || down>35
      // A powered dive can already be headfirst as a high ledge clears.
      // Enter on the shoulder, keeping that angle through the rotation.
      clock=steep ? 1.14 : 0
    }
    if(!room) return 0
    elapsed+=dt
    const target=Math.sqrt(distance/11.75)
    clock=reset?target:Math.min(clock+1.49*dt,target)
    const step=steep ? smooth(0,.34,elapsed) : smooth(.34,.98,clock)
    if(clock>1.22 && clock<1.38 && gap>73) turn=true
    if(turn) {
      const finish=action.touchdown!=null && action.touchdown<.4
      const goal=smooth(1.26,2.4,clock)
      phase=finish ? mix(phase,phase<.5?0:1,1-Math.exp(-19*dt)) : goal
    }
    angle=360*phase
    bank=lean
    force=smooth(17,98,down)
    hurry=smooth(38,93,down)
    tilt=1-smooth(.22,.55,Math.abs(Math.sin(PI*phase)))
    return step
  }
  function draw(beat) {
    const h=beat.foot
    const z=beat.variation-.5
    const u=clock
    sample(body,1,u)
    sample(a,2,u-.026)
    sample(b,3,u-.084)
    sample(left,4,u+.057)
    sample(right,5,u-.081)
    if(steep) {
      const speed=1-smooth(1.8,4.3,u)
      body[0]=mix(body[0],149,.73*speed)
      body[3]=mix(body[3],144,.67*speed)
      body[5]=mix(body[5],102,.67*speed)
    }
    const drift=sin(2.37*now+beat.variation)
    const tail=sin(2.37*now+beat.variation-.78)
    const flutter=sin(6.72*now+1.6*z)
    const cant=h*(body[1]+5*drift+8*z)-bank*19
    const direction=h*(body[2]+8*z)+bank*17
    const frame=yaw(direction).multiply(roll(cant))
    const lead=frame.clone().multiply(pitch(body[0]+4*tail)).multiply(yaw(h*angle))
    const hip=lead.clone().multiply(yaw(h*(-9*tilt+7*z)))
    const chest=frame.clone().multiply(pitch(body[3]+3*drift))
      .multiply(yaw(h*(angle+body[4])))
    const head=frame.clone().multiply(pitch(body[5]+6*drift))
      .multiply(yaw(h*(angle+body[4]+body[6])+11*bank))
    pelvis.set(-.043*h*drift,.927+.024*tail,-.102+.077*force)
    spine(hip,chest,head)
    a[0]+=8*z+4*force*tail
    b[1]+=3*drift
    b[3]+=5*force*drift
    a[3]+=6*z+4*hurry*flutter
    leg(h,lead,...a)
    leg(-h,lead,...b)
    left[0]+=4*drift
    right[0]-=6*tail
    left[1]+=8*z+4*tail
    right[1]-=7*z+4*drift
    left[6]+=6*flutter+7*drift
    right[6]+=8*cos(now*7.87)*force-5*tail
    arm(h,...left)
    arm(-h,...right)
    face.aimX=.37*bank+.014*h*body[6]
    face.aimY=-.28-.22*force
    face.furrow=.22*tilt-.65*force
    face.drag=-.47*bank+.28*h*drift+.24*hurry*flutter
    face.jolt=.23+.7*force-.22*tail
    return face
  }
  return {step,draw}
}
