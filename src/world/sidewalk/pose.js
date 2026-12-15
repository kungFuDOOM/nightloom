import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { shoulder, thigh, hipY, shoulderY, elbowY, wristY, ankleY, luggage, clamp, pi, tau } from './pattern.js'
import { cast } from './wardrobe.js'
import { kick } from './match.js'

const sin=Math.sin, cos=Math.cos
const smooth=x=>(x=clamp(x),x*x*(3-2*x))
const rest=new Vector3(),pivot=new Vector3(),axis=new Vector3(),pole=new Vector3()
const q=new Quaternion(),angles=new Euler(0,0,0,'YXZ'),down=new Vector3(0,-1,0)
const hinge=new Matrix4(),root=new Matrix4(),halfTurn=new Matrix4().makeRotationZ(pi), scale=new Vector3(),world=new Matrix4()
const bones=Array.from({length:16},()=>new Matrix4())
const kneeY=.536, headY=1.544
const hip=new Vector3(),socket=new Vector3(),knee=new Vector3(),ankle=new Vector3()
const elbow=new Vector3(),wrist=new Vector3(),spine=new Vector3()
const feet=[{},{}]
const seated=a=>a.seatHeight!==undefined||a.role==='sit'
const height=a=>(a.seatHeight??.618)/a.scale

// Move a bind-space pivot onto its posed position.
function mount(i,x,y,p,a=0,b=0,c=0,order='YXZ'){
  const m=bones[i].makeRotationFromEuler(angles.set(a,b,c,order))
  return m.setPosition(pivot.set(-x,-y,0).applyMatrix4(m).add(p))
}

function limb(i,x,y,length,from,to,follow=false){
  const span=axis.subVectors(to,from).length()
  axis.multiplyScalar(1/Math.max(.001,span))
  // Carry the grain of the sleeve around the hinge. Measuring the forearm
  // rotation from world down would twist it through a half-turn as the
  // hand rises past the elbow to touch a collar or take a sip.
  const m=bones[i]
  if(follow){
    hinge.extractRotation(bones[i-1])
    pole.copy(down).transformDirection(hinge)
    m.makeRotationFromQuaternion(q.setFromUnitVectors(pole,axis)).multiply(hinge)
  }else m.makeRotationFromQuaternion(q.setFromUnitVectors(down,axis))
  m.scale(scale.set(1,span/length,1))
  m.setPosition(pivot.set(-x,-y,0).applyMatrix4(m).add(from))
}

function bend(from,to,upper,lower,out){
  axis.subVectors(to,from)
  const d2=Math.max(.0001,axis.lengthSq()), along=.5+(upper**2-lower**2)/(2*d2)
  // Soften the last degree or two before full extension.
  const v=upper**2-along**2*d2
  const height=Math.sqrt(.5*(v+Math.sqrt(v*v+.00000049)))
  pole.addScaledVector(axis,-pole.dot(axis)/d2).normalize()
  out.copy(from).addScaledVector(axis,along).addScaledVector(pole,height)
}

// During stance the shoe travels backwards exactly one walking speed.
// Roll about the heel on arrival, then the ball of the foot on release.
function plant(a,d,s,p) {
  const i=thigh(s),x=d.hip*s
  hip.set(x,hipY,0).applyMatrix4(bones[0])
  let pitch=0, yaw=s*.094
  if(a.role==='walk'){
    const f=clamp((p-.575)/.425)
    const slide=f*f*f*(10+f*(-15+6*f))
    pitch=-.173*(1-smooth(p/.099))+.48*smooth((p-.455)/.163)
    pitch+=.18*sin(tau*f)*smooth(f/.24)-.653*smooth((f-.17)/.65)
    const roll=pitch>0?.177:-.061
    const y=ankleY*cos(pitch)+roll*sin(pitch)+.046*sin(pi*f)
    const z=(.253-p+slide)*a.stride+ankleY*sin(pitch)+roll*(1-cos(pitch))
    ankle.set(x*.79+s*.029*sin(pi*f),y,z)
    yaw+=s*.081*sin(pi*f)+.041*sin(a.seed)
  }else if(a.role==='jog'){
    // Short contact and an airborne phase. The heel comes up earlier
    // than the knee. Keep the forefoot on the same spot through push-off.
    const f=clamp((p-.347)/.653), slide=f*f*(3-2*f)
    pitch=-.089*(1-smooth(p/.062))+.806*smooth((p-.174)/.184)
    pitch+=.249*sin(tau*f)*smooth(f/.12)-.895*smooth((f-.292)/.573)
    const roll=pitch>0?.19:-.061
    const lift=.226*sin(pi*f)*(1+.315*cos(pi*f))
    const y=ankleY*cos(pitch)+roll*sin(pitch)+lift
    const z=(.132-p+slide)*a.stride+ankleY*sin(pitch)+roll*(1-cos(pitch))
    ankle.set(x*.68+s*.027*sin(pi*f),y,z)
    yaw=.046*s
  }else if(a.role==='football'){
    if(s===a.side){
      const f=a.swing
      const z=.011+(a.kickZ-.011)*a.punch+.431*f+.055*a.trap
      const y=ankleY+.141*f*f+.055*Math.max(0,f)+.015*a.punch+.041*a.trap
      pitch=-.46*f+.042*a.trap
      ankle.set(s*(.099/a.scale+.014*f),y,z)
      yaw=s*.063
    }else{
      ankle.set(x*1.52,ankleY,-.041)
      yaw=s*(.26+.087*a.punch)
    }
  }else if(seated(a)){
    const seat=height(a)
    pitch=Math.max(0,seat-.49)*(1.95-.75*a.side*s)
    const feet=a.role==='watch'?.196+s*.016*a.side:.407+.436*(seat-.44)+s*.051*a.side
    ankle.set(x*1.18,ankleY*cos(pitch)+.177*sin(pitch),feet)
    yaw=s*.177
  }else{
    const lead=s===a.side,turn=sin(a.seed*2.57)
    yaw=s*(lead?.235+.151*turn:.112-.048*turn)
    const width=lead?1.108+.157*sin(a.seed):1.021
    ankle.set(x*width,ankleY,.019+s*a.side*(.074+.035*turn))
  }
  pole.set(.11*s,0,1)
  bend(hip,ankle,hipY-kneeY,kneeY-ankleY,knee)
  limb(i,x,hipY,hipY-kneeY,hip,knee)
  limb(i+1,x,kneeY,kneeY-ankleY,knee,ankle)
  mount(i+2,x,ankleY,ankle,pitch,yaw)
  const foot=feet[s>0?0:1]
  const sole=.059+(pitch<0?-.12*smooth(-pitch*7):.118*smooth(pitch*5))
  const reach=sole*cos(pitch)-.086*sin(pitch)
  foot.roll=sole-.059
  foot.x=ankle.x+sin(yaw)*reach
  foot.z=ankle.z+cos(yaw)*reach
  foot.lift=Math.max(0,ankle.y-.086*cos(pitch)-sole*sin(pitch))
  foot.weight=clamp(1-foot.lift*10,.09)
  foot.kx=knee.x
  foot.ky=knee.y
  foot.kz=knee.z
}

function arms(a,d,s,p,t,beat,sip){
  const i=shoulder(s),x=d.shoulder*s,prop=d.prop
  const walking=a.role==='walk', sitting=seated(a),cart=a.role==='cart'
  const paper=prop==='paper',bag=s>0&&(prop==='case'||prop==='tote'||prop==='clutch')
  const phone=s>0&&(prop==='phone'||prop==='ticket'),coffee=prop==='coffee'&&s===(d.cupSide??1)
  const swing=walking?cos(tau*p-.287):0
  const grip=prop==='pack'&&(walking||a.role==='wait')&&s===(d.hip>.09?1:-1)
  const aside=a.aside||0
  socket.set(x,shoulderY,0).applyMatrix4(bones[1])
  const sway=.008*sin(t*1.57+s)
  let tilt=0,turn=0,roll=0,free=false
  // Wrist targets share the upper body's reference frame.
  if(grip){
    wrist.set(s*(.17+.015*(d.girth-1)),1.258+.006*beat,.16*d.depth+.018).applyMatrix4(bones[1])
  }else if(prop==='guitar'){
    if(s>0){
      const chord=.543+.063*smooth(.521+.65*sin(t*2.382))
      wrist.set(chord,-.06,.034).applyMatrix4(bones[luggage])
    }else{
      wrist.set(-.054,.099+.064*sin(12.442*t)+.019*beat,.122).applyMatrix4(bones[luggage])
      tilt=.386
      turn=.07
      roll=.351+.18*cos(12.442*t)
    }
  }else if(paper){
    wrist.set(.146*s,1.139+.021*beat,.332)
    tilt=.052*beat
    if(a.role==='cafe'){
      wrist.set(.146*s,.755/a.scale+.146+.019*beat,.247)
      if(s>0)mount(luggage,0,wristY,rest.set(0,wrist.y,wrist.z),tilt-.123)
    }else{
      if(s>0)mount(luggage,0,wristY,rest.set(0,wrist.y,wrist.z).applyMatrix4(bones[1]),tilt+.156)
      wrist.applyMatrix4(bones[1])
    }
  }else if(coffee||phone){
    const lift=smooth((beat-.53)/.46)
    if(phone){
      wrist.set(.147-.045*lift,1.201+lift*.154+sway,.27+sway-.042*lift)
      tilt=sway*2-lift*.158
      turn=.245
      wrist.applyMatrix4(bones[1])
    }else{
      if(a.role==='cafe')wrist.set(.188*s,.755/a.scale+.066+sway,.317)
      else wrist.set(.192*s,1.143+sway,.242).applyMatrix4(bones[1])
      // Bring the elbow forward, rotating the grip around the cup to
      // clear the scarf. Tilt the lid towards the lip in body space.
      const lip=rest.set(0,1.55+.013*d.head,.11*d.head).applyMatrix4(bones[2])
      turn=-s*(.246+.966*sip)
      tilt=sway-.306*sip
      pivot.set(-.049*s,.098,.092).applyEuler(angles.set(tilt,turn,0,'XYZ'))
      pivot.y+=.049*sin(tilt)
      pivot.z-=.049*cos(tilt)
      lip.sub(pivot)
      wrist.lerp(lip,sip)
      wrist.z+=.054*sin(pi*sip)
    }
  }else if(cart){
    const reach=smooth(.52+.6*sin(t*.99+1.55*s))
    wrist.set(.189*s+reach*.056,1.221+reach*.073+sway,.226+.193*reach).applyMatrix4(bones[1])
    tilt=-1.088
    turn=-s*.36
  }else if(a.role==='piano'){
    const chord=.083*sin(t*3.14+s*.883)+.023*sin(t*6.48+s)
    const pressure=.017*(1+sin(t*10.49+s*.773))
    wrist.set((.177*s+chord)/a.scale,.798/a.scale+.772*pressure,.338/a.scale+.026*beat)
    tilt=-1.157-pressure*2
    turn=-.234*s+.233*beat
    roll=.117*s+.126*sin(t*5.22+s)
  }else if(a.role==='cafe'){
    const gesture=a.pair&&s<0?smooth((beat-.039)/.78):0
    wrist.set(s*(.146+.066*gesture),.755/a.scale+.068+.19*gesture+.5*sway,.319+.035*gesture)
    tilt=-1.475-.348*gesture
    turn=-s*.286
    roll=-.2*s*gesture
  }else if(sitting){
    const seat=height(a)
    wrist.set(knee.x*1.151,knee.y+.101+.006*beat,knee.z+.023)
    tilt=-.713
    if(a.posture===0){
      wrist.set(s*.083,seat+.229+.012*beat,.344+.014*s)
      tilt=-.292
      turn=-.642*s
    }else if(a.posture===1){
      wrist.set(-s*.126,seat+.342+.05*s,.208+.027*s)
      tilt=-1.42
      turn=-1.491*s
    }else if(a.posture===2&&s===a.side){
      const gesture=smooth((beat+.37)/.94)
      wrist.set(s*.157,seat+.242+.236*gesture,.319-.082*gesture)
      tilt=-.727-gesture*.986
      turn=.482*s
    }else if(a.posture===3&&s===a.side){
      wrist.set(s*.086,1.46,.147).applyMatrix4(bones[2])
      tilt=-2.81
      turn=-.722*s
    }else if(a.posture===4){
      const applause=smooth((1.316-Math.abs(t%10.9-5.45))/.596)
      const clap=.109+.069*sin(t*16.391)
      wrist.lerp(rest.set(s*clap,seat+.573,.355),applause)
      tilt-=applause*1.321
    }
  }else if(a.role==='football'){
    const counter=-s*a.side*a.swing
    wrist.set(socket.x+s*(.093+.213*a.balance),socket.y-.573+.176*a.balance,
      socket.z+.058+counter*.172+sway)
    tilt=-.35-.621*a.balance
    turn=.192*s
    roll=s*.46*a.balance
  }else if(a.role==='jog'){
    const reach=.5-.5*cos(tau*p-.317)
    wrist.set(s*(d.shoulder+.076-.102*reach),socket.y-.414+.354*reach,
      socket.z-.074+.451*reach+.066*sin(pi*reach))
    tilt=-.913-reach*1.106
    turn=-s*.418
  }else if(!bag&&(a.partner||a.role==='talk'||a.role==='wait')){
    // A speaker returns to a particular resting gesture, and only raises
    // one hand on an accent. The other wrist follows the shoulder loosely.
    const active=s===(prop==='none'?a.side:-(d.cupSide??1)),habit=a.habit??Math.floor(a.seed*3)%4
    const collar=active&&(habit===2||prop==='clutch'&&!a.partner)
    const tuck=habit===1&&active||habit===3&&!active
    const accent=.52+.34*beat+.29*sin(t*3.83)
    const lift=active&&a.voice?a.voice*smooth(accent):0
    const emphasis=sin(4.16*t+.534)
    if(collar){
      const rest=a.role==='wait'?smooth(.383+.741*sin(t*.813)):0
      wrist.set(s*(.086+.019*beat+.034*rest),1.336+sway-.284*rest,.192*d.depth+.012*beat+.039*rest)
      if(d.finish==='cape')wrist.z+=.028
      tilt=-2.831+.084*beat+1.507*rest
      turn=-s*(.748+.572*rest)
      roll=-s*(.224+.116*rest)
    }else if(tuck){
      wrist.set(s*(.128*d.girth+.01*beat),1.043+sway,.185*d.depth+.023)
      tilt=-1.079-.192*beat
      turn=-s*1.207
      roll=-s*.035
    }else{
      const gather=smooth(.469+.624*sin(t*.806+s))
      // Let a relaxed hand clear the widest part of a flared coat.
      const flare=d.finish==='cape'?.067-.026*gather:0
      wrist.set(s*(d.shoulder+.068+flare+.014*beat-.059*gather),.843+.019*s*a.side+.109*gather,
        .085+.031*beat+.128*gather)
      tilt=-.352+.081*beat-.474*gather
      turn=s*(.336+.094*beat-.872*gather)
      roll=-s*(.113+.091*gather)
    }
    const sweep=.038*sin(t*3.02)+.058*habit
    wrist.lerp(rest.set(s*(.092+sweep),1.21+.065*emphasis+.039*habit,.352+.039*beat),lift)
    wrist.z+=.034*sin(pi*lift)
    wrist.applyMatrix4(bones[1])
    tilt+=(-1.53-.274*emphasis-tilt)*lift
    turn+=(-s*.582-turn)*lift
    roll+=(s*(.186+.27*beat)-roll)*lift
  }else if(walking&&!bag){
    // A calm counter-swing. Lead with the upper arm, let the hand
    // follow a fraction of a beat late and flex at the front of the arc.
    free=true
    const manner=sin(a.seed*3.15)
    const full=.382+.074*sin(a.seed)+.19*(a.stride-1.269)
    const upper=.161+full*swing+.061*sin(t*.474)
    const lower=upper-.469+.078*manner+.145*swing+.087*sin(tau*p-.53)
    const out=.046+.012*beat+.014*swing+.011*aside
    elbow.set(socket.x+s*out,socket.y-.32*cos(upper),socket.z-.32*sin(upper))
    wrist.set(elbow.x+s*(.007+.047*swing)+.013*beat,
      elbow.y-.281*cos(lower),elbow.z-.281*sin(lower))
    tilt=.668*lower-.096+.118*sin(tau*p-.704)
    turn=s*(.446-.14*swing-.117*manner)
    roll=-s*(.092+.084*beat+.066*swing)
  }else{
    const offset=bag?.115:.057
    const z=.053+sway-swing*.132+(bag?0:s*.041*a.side)
    const y=-.579+(bag?.017*swing*swing+.009*beat:.027*s*a.side)
    wrist.set(socket.x+s*(offset+.012*beat+.026*aside),socket.y+y,socket.z+z)
    tilt=(bag?-.058:-.276)+swing*(bag?.098:.403)
    turn=s*(bag?.095:.473)
    if(bag){
      const sway=walking?.042*sin(tau*p-.864):.076*sin(t*1.052)
      mount(luggage,x+.052,wristY,wrist,swing*.152+sway,.083*beat,.042+.021*beat)
    }
  }
  if(grip)pole.set(.436*s,-.814,-.57)
  else if(a.role==='piano')pole.set(.653*s,-.67,-.518)
  else if(prop==='guitar')pole.set(.65*s,-.64,s<0?.704:-.389)
  else if(a.role==='cafe')pole.set(.665*s,-.58,-.694)
  else if(a.posture===1)pole.set(.81*s,-.63,.42)
  else if(sitting&&!paper)pole.set(.477*s,-.685,-.453)
  else if(phone||coffee)pole.set(.46*s,-.79,-.53+(coffee?.54*sip:0))
  else if(!bag&&(a.partner||a.role==='talk'||a.role==='wait')){
    const high=smooth((wrist.y-.85)/.31)
    pole.set((.232+.434*high)*s,-.627,-.883+.55*high)
  }
  else pole.set(.25*s,0,-1)
  if(!free)bend(socket,wrist,shoulderY-elbowY,elbowY-wristY,elbow)
  limb(i,x,shoulderY,shoulderY-elbowY,socket,elbow)
  limb(i+1,x,elbowY,elbowY-wristY,elbow,wrist,true)
  if(grip||prop==='guitar'&&s>0){
    const m=bones[i+2].extractRotation(bones[grip?1:luggage]).setPosition(0,0,0)
    if(grip)m.multiply(halfTurn)
    m.setPosition(pivot.set(-x,-wristY,0).applyMatrix4(m).add(wrist))
  }else mount(i+2,x,wristY,wrist,tilt,turn,roll,coffee?'XYZ':'YXZ')
  const arm=feet[s>0?0:1]
  arm.sx=socket.x;arm.sy=socket.y;arm.sz=socket.z
  arm.ex=elbow.x;arm.ey=elbow.y;arm.ez=elbow.z
  arm.wx=wrist.x;arm.wy=wrist.y;arm.wz=wrist.z
  if(phone||coffee||paper)rest.set(x,wristY+.006,.086)
  else if(prop==='guitar'&&s>0)rest.set(x,wristY+.062,.034)
  else rest.set(x,wristY-.097,.005)
  rest.applyMatrix4(bones[i+2])
  arm.px=rest.x;arm.py=rest.y;arm.pz=rest.z
}

// Store a compact three-row affine transform per joint. The same palette
// drives all three ranges, including when a pedestrian changes range.
export function pose(a,t,buffer,base) {
  const d=cast[a.design], walk=a.role==='walk', sitting=seated(a), jog=a.role==='jog'
  const p=a.phase%1, phase=tau*p
  const beat=sin(t*1.814+a.seed)*.47+sin(t*.761+a.seed)*.69
  const sip=d.prop==='coffee'?smooth((1.132-Math.abs((t+a.seed)%8.9-4.23))/.777):0
  const attention=(a.notice??0)*(1-sip)
  const small=sin(t*3.172+a.seed)*.03
  const watch=a.role==='watch',playing=a.role==='football'
  if(playing)kick(a,t)
  const conversation=watch?smooth((sin(t*.61+a.conversation)-.217)*1.542):0
  const pack=d.prop==='pack'
  const waiting=!!a.partner
  const interest=waiting?smooth(.627+.693*sin(t*.745+a.conversation)):0
  const speech=waiting?smooth(.537+a.side*.717*sin(t*1.121+a.conversation)):
    a.role==='talk'||a.pair?smooth(.372+.761*sin(t*1.106+a.seed)):0
  const voice=speech*(1-sip)
  a.voice=voice
  const balance=sin(t*.749+a.seed*4.08)
  const nod=sin(t*4.356+a.seed)*(.41+.59*voice)
  const bearing=sin(a.seed*3.19)
  const pitch=playing?.089+.111*a.balance:watch?[.289,-.047,.147,.25,.091,.21][a.posture]:
    sitting?.157:jog?.187:a.role==='cart'?.105:
    waiting?.041+.043*beat+.078*voice+.022*nod:
    walk?(pack?.178:.118)+.034*bearing+.021*sin(2*phase-.582):.037+.031*bearing
  const step=walk?cos(phase-.278):jog?1.34*cos(phase-.421):playing?a.side*a.swing:0
  const side=playing?-.087*a.side*a.balance+.013*beat:
    walk?.043*sin(phase-.29):jog?.024*sin(phase+.412):
    sitting?.008*beat:waiting?.048*a.side*balance+.032*bearing:a.side*(.049+.026*balance)
  const y=playing?.945-.027*a.balance+.008*beat:sitting?height(a)+.104:
    jog?.934-.041*cos(phase*2-2.03):walk?.954-.024*cos(phase*2-.57):.963+.008*beat-.006*voice
  const roll=playing?.131*a.balance*a.side:
    walk?.071*sin(phase+.058)+.019*bearing:jog?.031*sin(phase+.06):
    sitting?.009*beat:waiting?.092*balance*a.side+.031*bearing:.031*beat+.048*a.side
  mount(0,0,hipY,hip.set(side,y,0),0,-.149*step,.717*roll)
  spine.set(0,1.043,0).applyMatrix4(bones[0])
  const rotation=(walk?.217:.133)*step+.055*beat+conversation*.195*a.side+
    (waiting?a.partner*(.311*interest-.047)+.087*a.side*voice:0)
  mount(1,0,1.043,spine,pitch+.016*beat-.081*attention,
    rotation+.26*attention*(a.lookSide??0),-roll+.014*beat-.083*a.aside)
  const reading=d.prop==='phone'||d.prop==='paper'||d.prop==='ticket'
  const music=d.prop==='guitar'
  if(music){
    rest.set(-.141,1.057+.012*beat,.232).applyMatrix4(bones[1])
    mount(luggage,0,0,rest,-.102,.032*beat,.292+.036*beat)
  }
  let look=reading?.17:.34*beat+.012*small
  if(walk)look+=.101*step+.123*bearing
  if(music)look=.468*smooth(beat+.366)+.112*beat
  if((a.role==='talk'||a.pair)&&!reading)look=a.side*.027+.204*beat
  if(a.role==='wait'||a.role==='sit')look+=.44*a.side*smooth((sin((t+a.seed)*.858)-.35)*2)
  if(watch||jog||playing)look*=.39
  if(watch)look+=conversation*.711*a.side
  look+=a.glance
  if(waiting)look=(.496+.523*interest+.133*voice)*a.partner+.104*beat+a.glance
  let tilt=(waiting?(reading?.46*(1-interest):.076)+.043*voice*sin(t*5.46+a.seed):
    a.role==='piano'?.35:music?.162+.226*beat:playing?.093+.391*a.eyes:reading?.37:watch?.029-conversation*.06:sitting?.124:.074)+.054*beat+(walk||jog?.019*sin(2*phase-.861):small)
  if(attention>0){
    look+=attention*(a.lookSide-look)
    tilt-=attention*(a.lookHeight+tilt)
  }
  spine.set(0,headY,0).applyMatrix4(bones[1])
  mount(2,0,headY,spine,tilt-.064*Math.abs(a.glance)-.079*sip,
    look*(1-sip)+.109*sip*(d.cupSide??1),.046*beat-.43*roll+.05*bearing+(waiting?.061*nod*a.side:0))
  for(let i=0;i<2;i++){
    const s=1-i*2, f=(p+.5*i)%1
    plant(a,d,s,f)
    arms(a,d,s,f,t+a.seed,beat,sip)
  }
  const body=feet[0]
  body.hx=side;body.hy=y
  body.cx=spine.x;body.cy=spine.y;body.cz=spine.z
  rest.set(0,1.55+.198*d.head,.011).applyMatrix4(bones[2])
  body.ax=rest.x;body.ay=rest.y;body.az=rest.z
  if(a.afterPose)a.afterPose(a,t,bones,feet)
  if(!buffer)return feet
  const scale=a.scale
  root.makeRotationY(a.yaw).scale(rest.set(scale,scale,scale)).setPosition(a.x,a.y,a.z)
  for(let j=0;j<bones.length;j++){
    const m=world.multiplyMatrices(root,bones[j]).elements
    let k=base+j*12
    for(let i=0;i<3;i++){
      buffer[k++]=m[i]
      buffer[k++]=m[4+i]
      buffer[k++]=m[8+i]
      buffer[k++]=m[12+i]
    }
  }
  return feet
}
