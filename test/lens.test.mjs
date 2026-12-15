import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {createLens} from '../src/game/camera.js'

const tick=1/60
// An open sky: every probe of the lens comes back clear.
function flight(aspect,{captured=false,dive=false,under=false,mark=null,watch=mark,look=()=>null,seconds=4,ctx={}}={}){
  const camera=new PerspectiveCamera(50,aspect,.1,4000)
  const position=new Vector3(0,270,0),velocity=new Vector3(0,0,-50)
  const action={mode:'air',age:0,velocity,hand:0,anchor:null,wall:null,support:null,grade:null,sample:null,
    impact:0,tension:0,dive,touchdown:Infinity,clearance:150,drop:0,releaseRise:0,catchAge:Infinity,
    catchSpeed:0,ascent:null,hoist:null}
  const motor={position,velocity,action,yaw:Math.PI,cast:(a,b)=>a.distanceTo(b)}
  const lens=createLens(camera,motor,ctx)
  lens.reset({yaw:0,pitch:.3,zoom:6.1})
  const frames=[],seen=new Vector3()
  for(let i=1;i<=seconds/tick;i++){
    const t=i*tick
    // Fall, then hold the glide slope that leads down through the ring.
    // A dive gets down sooner and comes in flatter.
    if(under)velocity.y=Math.max(-70,velocity.y-50.5*tick)
    else if(!dive)velocity.y=Math.max(-33,velocity.y-23.5*tick)
    else velocity.y=position.y>190?Math.max(-44,velocity.y-50.5*tick):velocity.y+(-13-velocity.y)*.08
    position.addScaledVector(velocity,tick)
    action.age=t
    action.drop=270-position.y
    action.clearance=Math.min(150,position.y)
    lens.look({locked:captured,...look(t)})
    const next=typeof mark==='function'?mark(position):mark
    const point=typeof watch==='function'?watch(position):watch
    lens.update(tick,{dive},position,next)
    camera.updateMatrixWorld(true)
    const at=point&&seen.copy(point).project(camera)
    frames.push({t,y:at?.y,x:at?.x,away:point?position.distanceTo(point):Infinity,yaw:lens.yaw,pitch:lens.pitch,
      tilt:camera.rotation.x,size:1.7/(2*lens.arm*Math.tan(camera.fov*Math.PI/360)),arm:lens.arm,fov:camera.fov})
  }
  return frames
}
const ring=new Vector3(0,170,-190)
// A column of light stands from the street to the sky: the race gives the
// point on it level with the player.
const level=new Vector3()
const column=at=>p=>level.set(0,p.y,at)
const screens={wide:16/9,phone:9/19.5}
// Once the eye has had a moment to turn, and until the ring is about to be passed.
const judged=frames=>frames.filter(f=>f.t>.9&&f.away>30)

test('a race ring ahead and below stays inside the frame on a long fall',()=>{
  for(const [name,aspect] of Object.entries(screens))for(const captured of [false,true])for(const dive of [false,true]){
    const label=`${name}${captured?', mouse captured':''}${dive?', diving':''}`
    const worst=Math.max(...judged(flight(aspect,{captured,dive,mark:ring})).map(f=>Math.abs(f.y)))
    assert(worst<.78,`${label}: the ring reached ${worst.toFixed(2)} of the half height`)
  }
  // Without a race the same dive leaves the ring over the top edge.
  const lost=Math.max(...judged(flight(screens.wide,{dive:true,watch:ring})).map(f=>f.y))
  assert(lost>1,'The check must cover a fall that looked away: '+lost.toFixed(2))
})

test('a race column ahead stays on screen with the skyline through a dive',()=>{
  for(const [name,aspect] of Object.entries(screens))for(const captured of [false,true])for(const dive of [false,true]){
    const label=`${name}${captured?', mouse captured':''}${dive?', diving':''}`
    const raced=judged(flight(aspect,{captured,dive,under:dive,mark:column(-400)}))
    const worst=Math.max(...raced.map(f=>f.y))
    assert(worst<.78,`${label}: the way ahead reached ${worst.toFixed(2)} of the half height`)
    assert(Math.min(...raced.map(f=>f.y))>-.3,`${label}: and the view did not swing up past it`)
  }
  // Without a race the same dive stares at the street.
  const plain=judged(flight(screens.wide,{dive:true,under:true,watch:column(-400)}))
  assert(Math.max(...plain.map(f=>f.y))>1.2&&Math.max(...plain.map(f=>-f.tilt))>1)
})

// How far the ring moves the eye, tick by tick, against the same flight without it.
const turned=(raced,plain)=>raced.map((f,i)=>f.tilt-plain[i].tilt)
const jumps=list=>Math.max(...list.map((x,i)=>i?Math.abs(x-list[i-1]):0))

test('the race turns the eye only, and gives way to a hand on the view',()=>{
  for(const captured of [false,true]){
    const free=flight(screens.phone,{captured}),raced=flight(screens.phone,{captured,mark:ring})
    for(let i=0;i<free.length;i++){
      assert.equal(raced[i].yaw,free[i].yaw,'The heading is the player\'s')
      assert.equal(raced[i].pitch,free[i].pitch,'So is the aim that picks an anchor')
    }
  }
  // A ring behind the view is no reason to look up or down.
  const behind=flight(screens.wide,{mark:new Vector3(0,170,190)}),plain=flight(screens.wide)
  assert(behind.every((f,i)=>Math.abs(f.tilt-plain[i].tilt)<1e-9))
  // Dragging the view down takes over from where the eye is, without a jump,
  // and the eye stays where the hand put it.
  const drag=t=>t>2&&t<2.5?{dy:.02}:null
  for(const captured of [false,true]){
    const held=flight(screens.wide,{captured,dive:true,under:true,mark:column(-400),look:drag})
    const start=held.findIndex(f=>f.t>2)
    const steps=held.map((f,i)=>i?f.tilt-held[i-1].tilt:0).slice(start,start+30)
    assert(steps.every(step=>step<.001&&step>-.05),'The view fought the hand: '+steps.map(x=>x.toFixed(3)))
    assert(-held[start+30].tilt>-held[start-1].tilt+.4,'The player could not look down past the mark')
  }
  // With the mouse captured, a view the player chose to point down stays theirs.
  const chosen={captured:true,dive:true,under:true,look:t=>t<.2?{dy:.05}:null}
  const own=flight(screens.wide,chosen).at(-1),kept=flight(screens.wide,{...chosen,mark:column(-400)}).at(-1)
  assert(-own.tilt>.85,'The check needs a view held well down')
  assert(-kept.tilt>=own.pitch-1e-9,`The race lifted a chosen view from ${own.pitch.toFixed(2)} to ${(-kept.tilt).toFixed(2)}`)
})

test('a mark passed, changed or left far overhead moves the view gently',()=>{
  // One mark below, and past it the next one level and far off.
  const pair=p=>p.z>-100?level.set(0,p.y-25,-100):level.set(0,p.y,-500)
  const moved=turned(flight(screens.wide,{dive:true,under:true,mark:pair}),flight(screens.wide,{dive:true,under:true}))
  assert(jumps(moved)<.032,'The eye snapped '+jumps(moved).toFixed(3)+' rad in a tick to a new mark')
  assert(moved.at(-1)>.3,'and it holds the new one')
  for(const options of [{dive:true,mark:ring},{under:true,mark:ring},{dive:true,under:true,mark:column(-190)}]){
    const raced=flight(screens.wide,{...options,seconds:5}),plain=flight(screens.wide,{...options,mark:null,seconds:5})
    const worst=jumps(turned(raced,plain))
    assert(worst<.046,'The eye snapped '+worst.toFixed(3)+' rad in a tick')
    assert(Math.abs(turned(raced,plain).at(-1))<.02,'and it comes back to the player\'s own view')
  }
})

test('speed does not carry the eye away from the figure on a tall screen',()=>{
  const phone=flight(screens.phone).at(-1),wide=flight(screens.wide).at(-1)
  assert(wide.arm>6.3,'A wide screen pulls back from the chosen 6.1 m with speed')
  assert(phone.arm<6.1,'A tall one stays at '+phone.arm.toFixed(2)+' m')
  assert(phone.size>.18,'The figure is '+phone.size.toFixed(3)+' of the height')
})

// Solid slabs in an otherwise open sky: how far a probe of radius r gets
// from a toward b.
const slabs=boxes=>(a,b,r=0)=>{
  const from=[a.x,a.y,a.z],step=[b.x-a.x,b.y-a.y,b.z-a.z]
  let clear=1
  for(const [low,high] of boxes){
    let enter=0,leave=1
    for(let i=0;i<3&&enter<=leave;i++){
      if(Math.abs(step[i])<1e-9){if(from[i]<low[i]-r||from[i]>high[i]+r)leave=-1}
      else {
        const one=(low[i]-r-from[i])/step[i],other=(high[i]+r-from[i])/step[i]
        enter=Math.max(enter,Math.min(one,other))
        leave=Math.min(leave,Math.max(one,other))
      }
    }
    if(enter<=leave)clear=Math.min(clear,enter)
  }
  return clear*a.distanceTo(b)
}
// A straight run at speed, wherever the race points and whatever is overhead.
function run(aspect,{from=[0,100,0],speed=[0,0,-50],mark=null,boxes=[],captured=false,seconds=4,turn=()=>0,ground=0}={}){
  const camera=new PerspectiveCamera(50,aspect,.1,4000)
  const position=new Vector3(...from),velocity=new Vector3(...speed)
  const action={mode:'air',age:0,velocity,hand:0,anchor:null,wall:null,support:null,grade:null,sample:null,
    impact:0,tension:0,dive:false,touchdown:Infinity,clearance:150,drop:0,releaseRise:0,catchAge:Infinity,
    catchSpeed:0,ascent:null,hoist:null}
  const lens=createLens(camera,{position,velocity,action,yaw:Math.PI,cast:slabs(boxes)},{})
  lens.reset({yaw:0,pitch:.3,zoom:6.1})
  const frames=[],seen=new Vector3(),head=new Vector3(),feet=new Vector3()
  for(let i=1;i<=seconds/tick;i++){
    const t=i*tick,angle=turn(t)
    if(angle){
      // The player turns the view and the flight together.
      velocity.applyAxisAngle(camera.up,angle)
      lens.look({locked:captured,dx:angle})
    }else lens.look({locked:captured})
    position.addScaledVector(velocity,tick)
    // On foot to begin with, then off the edge.
    action.mode=t<ground?'ground':'air'
    action.age=t<ground?t:t-ground
    const next=typeof mark==='function'?mark(position):mark
    lens.update(tick,{},position,next)
    camera.updateMatrixWorld(true)
    const at=next&&seen.copy(next).project(camera)
    head.copy(position).setY(position.y+1.75).project(camera)
    feet.copy(position).project(camera)
    frames.push({t,x:at?.x,y:at?.y,head:head.y,feet:feet.y,away:next?position.distanceTo(next):Infinity,yaw:lens.yaw,
      pitch:lens.pitch,tilt:camera.rotation.x,arm:lens.arm,eye:camera.position.y,z:position.z,eyeZ:camera.position.z})
  }
  return frames
}

test('a ring above the flight line tips the view up to it',()=>{
  const high=new Vector3(0,160,-230)
  for(const [name,aspect] of Object.entries(screens)){
    const raced=run(aspect,{mark:high}).filter(f=>f.t>.9&&f.away>100)
    const worst=Math.max(...raced.map(f=>f.y))
    assert(worst<.78&&Math.min(...raced.map(f=>f.y))>.5,`${name}: the ring sat at ${worst.toFixed(2)} of the half height`)
    assert(Math.max(...raced.map(f=>f.tilt))>.1,`${name}: the eye looks up at it`)
  }
  // Left alone, the view holds its angle and the ring climbs out of the top.
  const plain=run(screens.wide,{captured:true}).map(f=>f.tilt),lost=run(screens.wide,{mark:high,captured:true})
  assert(lost.every((f,i)=>Math.abs(f.tilt-plain[i])<1e-9),'A captured mouse aims for itself')
  assert(Math.max(...lost.filter(f=>f.away>100).map(f=>f.y))>1.5)
})

test('a ring to fly through shows over the figure on the way in',()=>{
  // Level, and the ring 25 m lower: left alone it slides down behind the figure.
  const low=new Vector3(0,75,-200)
  for(const [name,aspect] of Object.entries(screens)){
    const final=run(aspect,{speed:[0,0,-45],mark:low,seconds:3.6}).filter(f=>f.away<90&&f.away>46)
    assert(final.length>40)
    for(const f of final)assert(f.y>f.head+.08&&f.y<.78,`${name}, ${f.away.toFixed(0)} m out: ring at ${f.y.toFixed(2)}, head at ${f.head.toFixed(2)}`)
  }
  const hidden=run(screens.phone,{speed:[0,0,-45],mark:low,captured:true,seconds:3.6}).filter(f=>f.away<90&&f.away>46)
  assert(hidden.some(f=>Math.abs(f.y-f.head/2)<.1),'The check must cover a ring that passed behind the figure')
})

test('past one ring, the next one far below comes out from behind the figure',()=>{
  // Through a ring at flight height; the next is 246 m on and 190 m lower.
  const first=new Vector3(0,100,-60),next=new Vector3(0,-90,-306)
  for(const [name,aspect] of Object.entries(screens)){
    const raced=run(aspect,{speed:[0,0,-45],mark:p=>p.z>-60?first:next,seconds:4.5})
    const steps=raced.map((f,i)=>i?Math.abs(f.tilt-raced[i-1].tilt):0)
    assert(Math.max(...steps)<.046,`${name}: the eye snapped ${Math.max(...steps).toFixed(3)} rad in a tick`)
    for(const f of raced.filter(f=>f.t>2.4&&f.t<3.6))assert(f.y>f.head+.05&&f.y<.78,`${name}, ${f.t.toFixed(1)} s: ring at ${f.y.toFixed(2)}, head at ${f.head.toFixed(2)}`)
  }
})

test('running off an edge over a mark far below, the eye does not lurch ahead of her',()=>{
  // A jog off a roof, the next mark 240 m down and 150 m on.
  const deep=new Vector3(0,-140,-150)
  for(const [name,aspect] of Object.entries(screens)){
    const frames=run(aspect,{speed:[0,0,-8],mark:deep,seconds:2.4,ground:.5})
    const first=frames.filter(f=>f.t>.5&&f.t<=1)
    const eye=(first[0].eyeZ-first.at(-1).eyeZ)/(first.at(-1).t-first[0].t)
    assert(eye<10,`${name}: the eye covered ${eye.toFixed(1)} m/s while she ran at 8`)
    // The view does come down to the mark once she is on her way.
    assert(frames.at(-1).tilt<frames[0].tilt-.15,`${name}: the eye never looked down for the mark`)
  }
})

test('hanging over a mark far below, the eye stays off a plan view',()=>{
  // 150 m over the mark and 120 m short of it: rising slowly on a line, then flying in at speed.
  const deep=new Vector3(0,-50,-120)
  for(const [name,aspect] of Object.entries(screens)){
    const hung=run(aspect,{speed:[0,5,-2],mark:deep,seconds:3}).filter(f=>f.t>1.5)
    const steepest=Math.min(...hung.map(f=>f.tilt))
    assert(steepest>-.86,`${name}: the eye looked ${(-steepest).toFixed(2)} rad down at her`)
    const flown=run(aspect,{speed:[0,0,-30],mark:deep,seconds:2}).filter(f=>f.t>1.2)
    assert(Math.min(...flown.map(f=>f.tilt))<-.95,`${name}: a mark she is closing on must show past her`)
  }
})

test('a mark far off and almost straight below shows under her shoes, not behind her',()=>{
  // Off a summit: the first mark is 360 m down and 150 m out.
  const mark=new Vector3(0,100,-150)
  for(const [name,aspect] of Object.entries(screens)){
    const raced=run(aspect,{from:[0,460,0],speed:[0,-55,-22],mark,seconds:3})
    // The flight here starts at full speed: judge it once that is taken up.
    const steps=raced.map((f,i)=>i>12?Math.abs(f.tilt-raced[i-1].tilt):0)
    assert(Math.max(...steps)<.046,`${name}: the eye snapped ${Math.max(...steps).toFixed(3)} rad in a tick`)
    for(const f of raced.filter(f=>f.t>1.2))
      assert(f.y<f.feet-.05&&f.y>-.9,`${name}, ${f.t.toFixed(1)} s: mark at ${f.y.toFixed(2)}, shoes at ${f.feet.toFixed(2)}`)
  }
})

test('past one ring, the next one off to the side is found by the player\'s own turn',()=>{
  // The next ring is a quarter turn to the left and 30 m lower.
  const first=new Vector3(0,100,-60),next=new Vector3(-160,70,-100)
  const quarter=t=>t>1.9&&t<=2.9?Math.PI/120:0
  for(const [name,aspect] of Object.entries(screens)){
    const raced=run(aspect,{speed:[0,0,-45],mark:p=>p.z>-60&&p.x>-1?first:next,turn:quarter,seconds:4.2})
    const free=run(aspect,{speed:[0,0,-45],turn:quarter,seconds:4.2})
    assert(raced.every((f,i)=>f.yaw===free[i].yaw&&f.pitch===free[i].pitch),`${name}: the heading and the aim stay the player's`)
    const steps=raced.map((f,i)=>i?Math.abs(f.tilt-raced[i-1].tilt):0)
    assert(Math.max(...steps)<.046,`${name}: the eye snapped ${Math.max(...steps).toFixed(3)} rad in a tick`)
    // Turned to, it stands clear of the figure.
    for(const f of raced.filter(f=>f.t>3.4))assert(f.y>f.head+.05&&f.y<.78,`${name}: ring at ${f.y.toFixed(2)}, head at ${f.head.toFixed(2)}`)
  }
})

test('under a low deck the eye comes down with the figure',()=>{
  // A bridge deck 30 m deep across the way, its underside 0.65 m over the head.
  const deck=[[[-200,40,-230],[200,43,-200]]],gap=new Vector3(0,37,-215)
  const through=p=>p.z>-215?gap:null
  const beneath=frames=>frames.filter(f=>f.z< -200&&f.z> -230)
  for(const [name,aspect] of Object.entries(screens)){
    const raced=run(aspect,{from:[0,37.6,0],speed:[0,0,-55],boxes:deck,mark:through,seconds:5.2})
    assert(Math.min(...raced.map(f=>f.arm))>3.6,`${name}: the boom pulled in to ${Math.min(...raced.map(f=>f.arm)).toFixed(2)} m`)
    assert(beneath(raced).every(f=>f.eye<39.8),`${name}: the eye stayed over the deck`)
    assert(raced.every(f=>Math.abs(f.head)<.6),`${name}: the figure left the middle of the frame`)
    // Out the far side the view comes back.
    assert(Math.abs(raced.at(-1).tilt+raced[150].tilt)<.02+Math.abs(raced[150].tilt)*2&&-raced.at(-1).tilt>.3)
  }
  // The same pass without the race: the boom meets the deck and closes up.
  const plain=run(screens.wide,{from:[0,37.6,0],speed:[0,0,-55],boxes:deck,seconds:5.2})
  assert(Math.min(...plain.map(f=>f.arm))<2,'The check must cover a pass that closed the boom')
  // Open sky overhead leaves the view alone.
  const open=run(screens.wide,{mark:through}),clear=run(screens.wide,{boxes:deck,mark:through})
  assert(open.every((f,i)=>Math.abs(f.tilt-clear[i].tilt)<1e-9),'A deck far below changed the view')
})
