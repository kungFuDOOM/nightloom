import assert from 'node:assert/strict'

// How the traversal should feel, as numbers. Every run replays scripted
// input on the fixed clock over the real city, so the figures are exact.
const ticksPerSecond=60
const avenue={position:[135,70,200],heading:0,view:{yaw:Math.PI,pitch:.2}}
const roof={position:[-1.5,0,13.5],heading:0,view:{yaw:0,pitch:.1}}

const fly=(page,spec,ticks)=>page.evaluate(({spec,ticks})=>
  window.study.draw({reset:true,sound:true,...spec,ticks}).sound.map(({x,y,z,mode,yaw,corners})=>({x,y,z,mode,yaw,corners})),
{spec,ticks})
// Speed over the ground and its direction, from the last few positions.
const pace=(path,i,n=6)=>Math.hypot(path[i].x-path[i-n].x,path[i].z-path[i-n].z)*ticksPerSecond/n
const course=(path,i,n=6)=>Math.atan2(path[i].x-path[i-n].x,path[i].z-path[i-n].z)
const turned=(path,i,from,n=6)=>{
  const d=course(path,i,n)-course(path,from)
  return Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))
}
const modes=path=>[...new Set(path.map(p=>p.mode))].join(',')
const airborne=path=>path.every(p=>p.mode==='swing'||p.mode==='air'||p.mode==='jump')
const held=n=>Array.from({length:n},()=>({locked:true,y:1,grip:true}))

// Somebody playing by rhythm: forward and the line held, let go once
// each swing is rising at `angle`, and the line taken again at the top
// of the float, or a quarter of a second later after a zip. Found by
// flying the avenue again after each release: the game is deterministic.
async function player(page,spec,length,angle,zip=false){
  const ticks=held(length)
  let path=await fly(page,spec,ticks)
  for(let from=0;;){
    const cast=path.findIndex((p,i)=>i>=from&&p.mode==='swing'&&path[i-1]?.mode!=='swing')
    if(cast<0||cast>length-60)break
    let at=-1, i=cast+21
    for(;i<length-20&&path[i].mode==='swing';i++){
      const rise=path[i].y-path[i-2].y, run=Math.hypot(path[i].x-path[i-2].x,path[i].z-path[i-2].z)
      if(Math.atan2(rise,run)>angle){at=i;break}
    }
    from=i+1
    if(at<0)continue
    let back=at+16
    if(!zip){
      const free=await fly(page,spec,ticks.map((t,k)=>k>=at?{...t,grip:false}:t))
      back=free.findIndex((p,k)=>k>at+8&&(p.y-free[k-1].y)*ticksPerSecond<2)
      if(back<0)back=length
    }
    for(let k=at;k<Math.min(back,length);k++)ticks[k]={...ticks[k],grip:false,jump:zip&&(k===at+4||k===at+5)}
    from=back
    path=await fly(page,spec,ticks)
  }
  return {ticks,path}
}

export async function checkFeel(page){
  // The line stays on for as long as it is held. Held for good it is a
  // pendulum: through the low point, up the far side until the speed
  // runs out, and back the way it came. It never lets go by itself on
  // the way and never hangs still.
  {
    const path=await fly(page,avenue,held(400))
    const top=path.findIndex((p,i)=>i>60&&p.z<path[i-1].z)
    assert(top>120&&top<300,`Held line turned back after ${top/ticksPerSecond} s`)
    assert(path.slice(0,top+120).every(p=>p.mode==='swing'),'A held line let go by itself: '+modes(path.slice(0,top+120)))
    assert(path[top].y>path[60].y+20,`Held swing rose only ${path[top].y-path[60].y} m up the far side`)
    assert(path[top+120].z<path[top].z-15,'Held swing did not come back')
    let still=0, most=0
    for(let i=30;i<path.length;i++){still=pace(path,i,1)<1&&Math.abs(path[i].y-path[i-1].y)*ticksPerSecond<1?still+1:0;most=Math.max(most,still)}
    assert(most<20,`Held swing hung still for ${most/ticksPerSecond} s`)
  }

  // The plainest way to travel: forward and the line held, let go on
  // each upswing, take the next line. It has to chain, stay between
  // the roofs and the street, and keep its pace.
  const {ticks:rhythm,path:chain}=await player(page,avenue,900,.36)
  const hold=n=>n<=rhythm.length?rhythm.slice(0,n):[...rhythm,...held(n-rhythm.length)]
  const casts=chain.flatMap((p,i)=>p.mode==='swing'&&chain[i-1]?.mode!=='swing'?[i]:[])
  const ends=chain.flatMap((p,i)=>p.mode!=='swing'&&chain[i-1]?.mode==='swing'?[i]:[])
  const laps=[]
  for(let i=120;i<=840;i+=60)laps.push(pace(chain,i,60))
  const heights=chain.map(p=>p.y)
  assert(airborne(chain),'Chain touched down: '+modes(chain))
  assert(casts.length>=6,`Only ${casts.length} swings in 15 s`)
  assert(Math.min(...laps)>26&&Math.max(...laps)<62,`Chain pace out of range, m/s by second: ${laps.map(v=>v.toFixed(1))}`)
  assert(Math.min(...heights)>45&&Math.max(...heights)<170,
    `Chain left its band: ${Math.min(...heights).toFixed(0)} to ${Math.max(...heights).toFixed(0)} m`)
  // Each arc should dip below where it was caught, not hang level.
  const dips=casts.slice(1,5).map((cast,k)=>chain[cast].y-Math.min(...chain.slice(cast,ends[k+1]).map(p=>p.y)))
  assert(dips.every(d=>d>4),`Flat arcs, dips of ${dips.map(d=>d.toFixed(1))} m`)

  // Letting go on the upswing is the skill. The same swing released on
  // the way down, at the bottom and on the way up has to tell them apart:
  // early on the upswing it throws forward, later it throws up.
  const cast=casts[2], end=ends[2]
  const arc=chain.slice(cast,end)
  const valley=cast+arc.indexOf(arc.reduce((a,b)=>a.y<b.y?a:b))
  const release=async at=>{
    const path=await fly(page,avenue,[...hold(cast),...held(at+90-cast)].map((t,i)=>i>=at?{...t,grip:false}:t))
    assert.equal(path[at].mode,'air','Did not release on key-up')
    return {rise:Math.max(...path.slice(at).map(p=>p.y))-path[at-1].y,carry:path[at+89].z-path[at].z,
      gain:pace(path,at+24)-pace(path,at-1)}
  }
  const down=await release(valley-12), bottom=await release(valley)
  const forward=await release(valley+16), up=await release(valley+22)
  assert(down.rise<.5&&bottom.rise<1.5,`A release before the upswing bounced ${down.rise} m, ${bottom.rise} m`)
  assert(up.rise>9&&up.rise>bottom.rise+8,`Upswing release gained only ${up.rise} m against ${bottom.rise} m`)
  assert(forward.gain>1&&forward.gain>bottom.gain+3&&forward.carry>bottom.carry+5,
    `An early upswing release gained ${forward.gain} m/s and ${forward.carry-bottom.carry} m on one at the bottom`)
  assert(forward.rise<up.rise-5,`An early release rose ${forward.rise} m against ${up.rise} m later`)
  assert(Math.min(down.carry,bottom.carry,forward.carry,up.carry)>45,'A release lost its forward momentum')

  // Off the line the stick can bend the flight but never stop it or
  // turn it round. Ask for the worst: hard sideways, then straight back.
  const free=end+6
  for(const [name,stick] of [['sideways',{x:1,y:0}],['backwards',{x:0,y:-1}]]){
    const ticks=hold(free+70).map((t,i)=>i>=end-2?{...t,grip:false,...(i>=free?stick:{})}:t)
    const path=await fly(page,avenue,ticks)
    assert(airborne(path),'Free flight ended early: '+modes(path))
    const before=pace(path,free), after=pace(path,free+60)
    const bend=turned(path,free+60,free)
    let rate=0
    for(let i=free+12;i<=free+60;i+=6)rate=Math.max(rate,turned(path,i,i-6)*ticksPerSecond/6)
    assert(before>32,`Too slow to judge air control at ${before} m/s`)
    assert(rate<.5&&bend<.45,`Stick ${name} turned the flight ${bend} rad in a second, ${rate} rad/s`)
    assert(bend>.15,`Stick ${name} could not bend the flight at all`)
    assert(after>before*.88,`Stick ${name} braked the flight from ${before} to ${after} m/s`)
  }

  // A jump in mid-air is a rope zip: a flat burst that stops the fall.
  {
    const at=end+20
    const ticks=hold(at+40).map((t,i)=>i>=end-2?{...t,grip:false,jump:i===at||i===at+1}:t)
    const path=await fly(page,avenue,ticks)
    const plain=await fly(page,avenue,ticks.map(t=>({...t,jump:false})))
    const before=pace(path,at-1)
    let peak=0
    for(let i=at+4;i<at+24;i++)peak=Math.max(peak,pace(path,i,3))
    assert(airborne(path),'Zip ended the flight: '+modes(path))
    assert(peak>before+10&&peak<72,`Zip burst from ${before} to ${peak} m/s`)
    assert(pace(path,at+30)>before+3,`Zip left no extra pace: ${pace(path,at+30)} from ${before} m/s`)
    assert(Math.abs(path[at+24].y-path[at+6].y)<3,'Zip did not fly level')
    assert(path[at+36].z-plain[at+36].z>3,'Zip gained no ground on the same flight without it')
  }

  // At speed the zip is for the burst. Wherever in a flight it is asked
  // for, it must not drag the player down to a roof or cost them pace.
  for(const end of ends.slice(1,5))for(const wait of [8,58]){
    const at=end+wait
    const path=await fly(page,avenue,hold(at+90).map((t,i)=>i>=end-2?{...t,grip:false,jump:i===at}:t))
    if(path[at].mode==='swing'||!airborne(path.slice(0,at+1)))continue
    const before=pace(path,at-1)
    let after=Infinity
    for(let i=at+12;i<=at+84&&airborne(path.slice(at,i+1));i+=6)after=Math.min(after,pace(path,i))
    assert(after>before*.9,`A zip at ${before} m/s left ${after} m/s`)
    assert(path[at+24].y>path[at].y-6,`A zip at ${before} m/s dropped ${path[at].y-path[at+24].y} m`)
  }

  // Out of a dive the zip line takes the fall with it: most of that
  // speed comes out as travel, and the drop is arrested.
  {
    const summit={position:[94,460,294],heading:.3267,view:{yaw:-2.8149,pitch:.62}}
    const at=230
    const path=await fly(page,summit,Array.from({length:at+40},(_,i)=>(
      {locked:true,y:1,run:true,jump:i===0||i===at,dive:i>=30&&i<at})))
    const fall=(path[at-7].y-path[at-1].y)*ticksPerSecond/6, after=pace(path,at+30)
    assert(fall>80,`Dive reached only ${fall} m/s`)
    assert(after>58&&after<80,`Zip out of a ${fall} m/s dive left ${after} m/s over the ground`)
    assert(path[at+24].y-path[at+36].y<5,'Zip did not arrest the dive')
  }

  // A wall met square on at speed with nothing held is run up on that
  // speed and held at the top for a moment: never a dead stop, never a
  // bounce back. The second run tops out where one storey ends and the
  // next stands on it.
  for(const [name,spec,at,ticks] of [
    ['off the avenue',avenue,200,i=>i<200?hold(200)[i]:i===200?{dx:-Math.PI/2}:{jump:i===202||i===203}],
    ['from a standstill',{position:[135,70,296],heading:Math.PI/2,view:{yaw:Math.PI/2,pitch:.1}},18,i=>({jump:i===20||i===21})]
  ]){
    const path=await fly(page,spec,Array.from({length:at+200},(_,i)=>ticks(i)))
    const touch=path.findIndex((p,i)=>i>at+3&&pace(path,i,1)<3)
    assert(touch>0&&touch<at+40,`Zip ${name} never reached the wall`)
    const met=pace(path,touch-1,3), after=path.slice(touch)
    const up=Math.max(...after.map(p=>p.y))-path[touch].y, back=Math.max(...after.map(p=>p.x))-path[touch].x
    assert(met>35,`Zip ${name} met the wall at only ${met} m/s`)
    assert(up>15,`Ran only ${up} m up a wall met at ${met} m/s ${name}`)
    assert(back<.5,`Came ${back} m back off the wall ${name}`)
    assert(after.filter(p=>p.mode==='wall').length>45,`Did not hold the wall at the top of the run ${name}`)
  }

  // A wall met at a glance is run along. A sprint held into the side of
  // a block at 20 degrees steps up onto it without a jump, keeps its
  // pace along it and holds its height. From there Jump kicks off, away
  // and up with the pace kept, letting the stick go hops off, and the
  // stick held into the wall climbs it.
  {
    const face=122.35, street=-19.06, glance=20*Math.PI/180
    const spec={position:[face+6*Math.sin(glance),street,347-6*Math.cos(glance)],heading:-glance,
      view:{yaw:Math.PI-glance,pitch:.1}}
    const sprint={locked:true,y:1,run:true}
    const on=p=>p.mode==='air'&&p.x-face<.15&&p.y>street+.2
    const run=await fly(page,spec,Array.from({length:240},()=>sprint))
    const start=run.findIndex(on)
    assert(start>0&&start<40,'A sprint held into a wall at a glance never left the street: '+modes(run))
    const span=run.slice(start).findIndex((p,i)=>!on(p)||i>6&&pace(run,start+i,1)<6), last=start+span-1
    assert(span>120,`Wall run lasted only ${span/ticksPerSecond} s`)
    assert(run.slice(0,last).every(p=>p.mode!=='wall'&&p.mode!=='vault'&&p.mode!=='jump'),
      'The glance was climbed or jumped instead of run: '+modes(run.slice(0,last)))
    const along=run[last].z-run[start].z, top=Math.max(...run.slice(start,last).map(p=>p.y))-street
    assert(along>30&&pace(run,start+30)>12,`Wall run kept ${pace(run,start+30)} m/s and covered ${along} m`)
    assert(top>.7&&top<1.8,`Wall run rose ${top} m off the street`)
    assert(run[last].y-street>.7,`Wall run came back down to ${run[last].y-street} m above the street`)

    const kick=await fly(page,spec,Array.from({length:start+120},(_,i)=>({...sprint,jump:i===start+30||i===start+31})))
    const off=start+31, flight=kick.slice(off,off+45)
    assert.equal(kick[off].mode,'jump','Jump did not kick off the wall')
    assert(kick[off+30].x-face>3.5,`Kick carried only ${kick[off+30].x-face} m off the wall`)
    assert(Math.max(...flight.map(p=>p.y))-kick[off-1].y>2.5,'Kick off the wall gave no height')
    assert(pace(kick,off+20)>14,`Kick off the wall left ${pace(kick,off+20)} m/s`)

    const loose=await fly(page,spec,Array.from({length:start+90},(_,i)=>i<start+30?sprint:{locked:true}))
    const hop=loose.findIndex((p,i)=>i>=start+30&&p.mode==='jump')
    assert(hop>0&&hop<start+45,'Letting the stick go did not hop off the wall: '+modes(loose.slice(start+30)))
    assert(loose[hop+15].x-face>1,`The hop carried only ${loose[hop+15].x-face} m off the wall`)

    const press=await fly(page,spec,Array.from({length:start+150},(_,i)=>i<start+30?sprint:{locked:true,x:1,run:true}))
    const hands=press.findIndex((p,i)=>i>=start+30&&p.mode==='wall')
    assert(hands>0&&hands<start+45,'The stick held into the wall did not turn the run into a climb: '+modes(press.slice(start+30)))
    assert(press.at(-1).y>press[hands].y+8,`Climbed only ${press.at(-1).y-press[hands].y} m out of the wall run`)

    // In the air the stick does not have to point at the wall. Drifting
    // into it at 20 m/s while looking and steering down the street, or
    // with the stick at rest, is run along and comes down slowly. With
    // the line held, in a dive, or passing at swinging speed, the wall is
    // only brushed and the fall goes on.
    const drift=(speed,input,n=90)=>fly(page,{position:[face+1.5,11,350],heading:0,view:{yaw:Math.PI,pitch:.1},
      warp:[face+1.5,11,350],velocity:[-Math.sin(glance)*speed,2,Math.cos(glance)*speed]},
      Array.from({length:n},()=>input))
    // Ticks spent against the wall coming down at a wall run's pace.
    const riding=path=>path.filter((p,i)=>i>20&&p.mode==='air'&&p.x-face<.15&&(path[i-6].y-p.y)*ticksPerSecond/6<3.6).length
    for(const [name,input] of [['steering down the street',{y:1}],['with the stick at rest',{}]]){
      const path=await drift(20,input)
      assert(riding(path)>55,`A glance at 20 m/s ${name} was not run along: ${riding(path)} ticks on the wall, ${modes(path)}`)
      assert(pace(path,60)>14,`A wall run in the air ${name} kept ${pace(path,60)} m/s`)
    }
    for(const [name,speed,input] of [['at 45 m/s',45,{y:1}],['with the line held',25,{y:1,grip:true}],['in a dive',20,{y:1,dive:true}]]){
      const path=await drift(speed,input)
      assert(riding(path)<6,`A glance ${name} was run along for ${riding(path)} ticks`)
    }
  }

  // Corner swing: the same turn asked for with the swing button thrown
  // sideways on a phone, and with a direction key alone on a keyboard.
  // A thrown turn is a quarter turn whether the thumb flicks the button
  // or holds it over, and it brings the view round with it. The drag
  // that throws the button also turns the view while it lasts.
  const thrown=on=>({y:1,grip:true,whip:+on,dx:on?-2.75/ticksPerSecond:0})
  for(const [name,span,input] of [
    ['Flicked',3,thrown],['Thrown',40,thrown],['Held over',100,thrown],
    ['Keyed',100,on=>({locked:true,y:+!on,x:+on,grip:true})]
  ]){
    const at=190
    const path=await fly(page,avenue,Array.from({length:at+100},(_,i)=>i<at?hold(at)[i]:input(i<at+span)))
    const round=path.findIndex((p,i)=>i>at&&turned(path,i,at,3)>1.31)
    assert(round>0&&round-at<84,`${name} corner swing took ${round<0?'forever':(round-at)/ticksPerSecond+' s'}`)
    assert(airborne(path.slice(at)),`${name} corner swing hit something: ${modes(path.slice(at))}`)
    const before=pace(path,at), after=pace(path,round+6)
    assert(after>before*.95&&after<before*1.15,`${name} corner swing went from ${before} to ${after} m/s`)
    // Out along the cross street, clear of the corner it went round.
    assert(path.at(-1).x<118&&path.at(-1).z>320&&path.at(-1).z<341,
      `${name} corner swing came out at ${path.at(-1).x}, ${path.at(-1).z}`)
    // The motor says beforehand that there is a corner to swing round
    // on that side, and none where the block wall runs on.
    assert(path.slice(at-8,at).every(p=>p.corners&2),`${name} corner swing was not signalled as in reach`)
    assert(path.slice(116,136).every(p=>!(p.corners&2)),'A corner was signalled where the block wall runs on')
    if(name==='Keyed')continue
    const swung=turned(path,path.length-1,at), view=Math.abs(path.at(-1).yaw-path[at].yaw)
    assert(Math.abs(swung-Math.PI/2)<.12,`${name} corner swing turned ${swung} rad, not a quarter turn`)
    assert(Math.abs(view-Math.PI/2)<.12,`${name} corner swing left the view turned ${view} rad`)
  }

  // Point launch: zip to the edge of the next roof. A second jump timed
  // to the arrival springs off it, an untimed pass only hops, and with
  // the stick at rest the feet stay on the point.
  const zip=(second,rest)=>fly(page,roof,Array.from({length:150},(_,i)=>(
    {locked:true,y:rest&&i>=72?0:1,run:true,jump:i===20||i===21||i===70||i===second}
  )))
  const launch=path=>{
    const off=path.findIndex((p,i)=>i>70&&p.mode==='jump')
    assert(off>70&&off<115&&Math.abs(path[off].z+28.8)<1.5,'Zip did not reach the roof edge ahead')
    return {speed:pace(path,off+8),rise:Math.max(...path.slice(off).map(p=>p.y))-path[off].y}
  }
  const timed=launch(await zip(98)), late=launch(await zip(104)), hop=launch(await zip(-1))
  assert(timed.speed>hop.speed+14&&timed.rise>hop.rise+4,
    `Timed launch ${timed.speed} m/s, ${timed.rise} m against a hop of ${hop.speed} m/s, ${hop.rise} m`)
  assert(late.speed>hop.speed+4&&late.speed<timed.speed-6,`Late launch ${late.speed} m/s`)
  const perch=(await zip(-1,true)).at(-1)
  assert(perch.mode==='ground'&&Math.abs(perch.z+28.8)<.6&&perch.y> -.5,'Did not settle on the point')

  // The same avenue flown by a first-timer, who lets go late on every
  // upswing, by a player who has learnt to let go early, and by a
  // practised one, who lets go, zips at once and casts again. Each step
  // of skill has to be clearly faster.
  {
    const length=1500, far=avenue.position[2]+800
    const average=async(name,angle,zip)=>{
      const {path}=await player(page,avenue,length,angle,zip)
      const end=path.findIndex(p=>p.z>=far)
      assert(end>0&&airborne(path.slice(0,end)),`${name} did not carry 800 m: `+modes(path))
      return 800*ticksPerSecond/end
    }
    const slow=await average('A late release',.36), free=await average('An early release',.18)
    const quick=await average('Release and zip',.36,true)
    assert(slow>30&&slow<46,`Letting go late averaged ${slow} m/s over 800 m`)
    assert(free>slow*1.25&&free<72,`Letting go early on the upswing averaged ${free} m/s against ${slow} m/s late`)
    assert(quick>slow*1.4&&quick<80,`Skilled play averaged ${quick} m/s against ${slow} m/s`)
  }

  // Speed brought to the ground is not gone in a step. With the stick at
  // rest it rolls out to a stop. Held forward it comes down to a run.
  for(const forward of [0,1]){
    const ticks=Array.from({length:330},(_,i)=>({locked:true,y:i<190||forward?1:0,grip:i<74}))
    const path=await fly(page,{...avenue,position:[135,-5,200]},ticks)
    const touch=path.findIndex((p,i)=>i>74&&(p.mode==='land'||p.mode==='ground'))
    assert(touch>0,'Never landed')
    const speed=pace(path,touch,3)
    const slow=forward?8:.5
    let stop=touch
    while(stop<path.length-1&&pace(path,stop+1,1)>slow)stop++
    const slide=Math.hypot(path[stop].x-path[touch].x,path[stop].z-path[touch].z)
    const time=(stop-touch)/ticksPerSecond
    assert(speed>30,`Landed at only ${speed} m/s`)
    assert(slide>7&&slide<17&&time>.4&&time<.8,
      `A ${speed} m/s landing slid ${slide} m in ${time} s with forward ${forward}`)
    // Judge the landing itself, before a stride carries on into the traffic.
    assert(path.slice(touch,touch+75).every(p=>p.mode==='land'||p.mode==='ground'),
      'Bounced off the landing: '+modes(path.slice(touch,touch+75)))
    if(!forward)assert(pace(path,touch+74,6)<.1,'Still moving after the roll')
  }
}
