import assert from 'node:assert/strict'
import { checkFeel } from './feel.mjs'
import { checkInland } from './inland.mjs'

const ticksPerSecond=60
const west=Math.PI/2, south=Math.PI

// The capture cue sheet includes the motor position at every fixed step.
// Sample the whole crossing with a single render, including one-tick jumps.
async function travel(page,position,yaw,input,seconds){
  const steps=seconds*ticksPerSecond
  const path=await page.evaluate(frame=>window.study.draw(frame).sound.map(
    ({t,x,y,z,mode})=>({t,x,y,z,mode})
  ),{
    reset:true,position,view:{yaw},
    input:{...input,locked:true},steps,sound:true
  })
  assert.equal(path.length,steps,'Missing movement samples')
  assert.equal(path.at(-1).t,seconds,'Unexpected simulation clock')
  return path
}

export async function checkFooting(page){
  // Clear shoulder probes can be shorter by the last few binary digits.
  // During a small steady pan a false contact made the eye jump sideways.
  const distances=await page.evaluate(()=>{
    const view={yaw:4.22,pitch:.235,zoom:4.38}
    let prev=window.study.draw({reset:true,position:[94,460,294],view,steps:0}).camera
    return Array.from({length:10},()=>{
      const {camera}=window.study.draw({input:{locked:true,dx:-.009}})
      const span=Math.hypot(...camera.map((v,j)=>v-prev[j]))
      prev=camera
      return span
    })
  })
  assert(distances.every(d=>d>.035&&d<.042),
    `Uneven orbit with an unobstructed shoulder, metres per frame ${distances}`)

  // Leave the actor at the default heading. A quarter turn of the camera
  // should rotate all four keys on the open starting roof.
  const start=[-1.5,0,13.5]
  const minimumTravel=1, driftLimit=.1
  for(const [key,yaw,input,forwardX,forwardZ] of [
    ['W',0,   {y:1},  0,-1],
    ['W',west,{y:1}, -1, 0],
    ['A',west,{x:-1}, 0, 1],
    ['S',west,{y:-1}, 1, 0],
    ['D',west,{x:1},  0,-1]
  ]){
    const path=await travel(page,start,yaw,input,.5)
    const dx=path.at(-1).x-start[0], dz=path.at(-1).z-start[2]
    const along=dx*forwardX+dz*forwardZ
    const drift=Math.abs(dx*forwardZ-dz*forwardX)
    assert(path.every(p=>p.mode==='ground'),`${key} left the starting roof`)
    assert(along>minimumTravel&&drift<driftLimit,
      `${key} at yaw ${yaw} moved ${along} m along the key and ${drift} m across it`)
  }

  // Use the fixed-step samples, independent of the display's frame rate.
  for(const [name,control,speed] of [
    ['Walk',{walk:true},2.55],['Run',{},7.6],['Sprint',{run:true},17.4]
  ]){
    const path=await travel(page,start,0,{y:1,...control},.5)
    const rate=(path.at(-7).z-path.at(-1).z)*ticksPerSecond/6
    assert(Math.abs(rate-speed)<.05,`${name} reached ${rate} m/s`)
  }

  for(const [name,input,height] of [
    ['Standing',{},7],['Running',{y:1},9],['Sprinting',{y:1,run:true},12.35]
  ]){
    const path=await travel(page,start,0,{jump:true,...input},1.25)
    const top=Math.max(...path.map(p=>p.y))
    assert(Math.abs(top-height)<.2,`${name} jump reached ${top} m`)
  }

  // Make an early release, a late one and a second cast from the same
  // approach. Letting go on the way down should never add a bounce.
  for(const at of [60,88]){
    const flight=await page.evaluate(({start,at})=>{
      const ticks=Array.from({length:218},(_,i)=>({
        y:1,run:true,locked:true,grip:i<at||i>=at+82
      }))
      return window.study.draw({reset:true,position:start,ticks,sound:true})
        .sound.map(({x,y,z,mode})=>({x,y,z,mode}))
    },{start,at})
    assert.equal(flight[at-1].mode,'swing','No live line at key-up')
    assert.equal(flight[at].mode,'air','Did not release on the first tick')
    const coast=flight.slice(at,at+82)
    const rise=Math.max(...coast.map(p=>p.y))-flight[at-1].y
    assert(at===60?rise<=0:rise>11,`Unexpected launch at ${at}, gained ${rise} m`)
    assert(coast.at(-1).z<flight[at-1].z-20,'Lost all forward momentum on release')
    assert(flight.slice(at+82).some(p=>p.mode==='swing'),'Could not catch a second line')
  }

  // A late cast in this avenue used to lead directly into the corner
  // window when E came up. Keep the full-speed approach and the coast.
  const inland={yaw:-2.8149,pitch:.62,zoom:6.10}
  const starts=[
    // The line stays on until it is let go, so each catch is released
    // by hand on the upswing. Held longer it would swing on up and round.
    [true,31,350,394,{yaw:-.324,pitch:.33,zoom:4.38}],
    [false,1,334,378,{yaw:-.324,pitch:.33,zoom:4.38}],
    [true,32,328,372,{yaw:-.3199,pitch:.534,zoom:5.32}],
    [true,32,328,362,inland]
  ]
  for(const [run,dive,cast,release,view] of starts){
    const path=await page.evaluate(({run,dive,cast,release,view})=>{
      const ticks=Array.from({length:release+78},(_,j)=>{
        const i=j+1
        return {locked:true,y:1,run,jump:i===1,dive:i>=dive&&i<cast,grip:i>=cast&&i<release}
      })
      return window.study.draw({reset:true,position:[94,460,294],heading:Math.PI+view.yaw,
        view,ticks,sound:true})
        .sound.map(({x,y,z,mode})=>({x,y,z,mode}))
    },{run,dive,cast,release,view})
    const valley=path.slice(cast-1,release).reduce((a,b)=>a.y<b.y?a:b)
    const top=Math.max(...path.slice(release-1).map(p=>p.y))
    const speed=(i)=>(path[i-6].y-path[i].y)*ticksPerSecond/6
    assert(speed(cast-2)>98&&speed(126)<85,'Dive did not accelerate into the catch')
    assert.equal(path[cast-1].mode,'swing','Missed the line above the avenue')
    assert(path.slice(cast-1).every(p=>p.mode==='swing'||p.mode==='air')&&top-valley.y>28&&
      (valley.z-path.at(-1).z)*Math.sign(Math.cos(view.yaw))>106,
      'Caught the tower corner after releasing the line')
  }

  // Holding W and E from rest should find a line between the next pair
  // of roofs on its own, without requiring a launch jump or a perfectly
  // timed cast, and swing on down the avenue on it.
  const glide=await page.evaluate(view=>window.study.draw({
    reset:true,position:[94,460,294],heading:Math.PI+view.yaw,view,
    input:{locked:true,y:1,grip:true},steps:660,sound:true
  }).sound.map(({y,z,mode})=>({y,z,mode})),inland)
  const casts=glide.filter((p,i)=>p.mode==='swing'&&glide[i-1]?.mode!=='swing')
  assert(casts.length>=1&&glide.at(-1).z>550&&glide.at(-1).y>150&&
    glide.every(p=>['jump','air','swing'].includes(p.mode)),
    'Could not swing straight out from the inland side of the summit')

  // From a café seat the only way back to the sidewalk can be over
  // the chair back. A stride should clear it without a jump or cast.
  const seat=await travel(page,[-308.887,-18.59,-871.64],west,{y:1,run:true},1)
  assert(seat.some(p=>p.mode==='ground'&&p.y> -18.3)&&
    seat.at(-1).mode==='ground'&&seat.at(-1).x< -313,'Caught on the café chair')

  // A straight swim into Wren should slide along the taper and round
  // the bow, across both the shoulder seam and the narrow stem.
  const bow=await travel(page,[17,-22.92,-497],0,{y:1,run:true},4.5)
  assert(bow.every(p=>p.mode==='swim')&&bow.at(-1).x>26&&bow.at(-1).z< -507,
    'Swimmer caught on the schooner hull')

  // A cast can meet the hull before surfacing. Leave the full body
  // below the overhang, both at the side and under the bow.
  for(const [x,z,ceiling] of [[15,-499.2,-20.86],[26.9,-504,-20.84]]){
    const launch=await travel(page,[x,-22.92,z],0,{y:1,run:true,grip:true},.1)
    assert(launch[0].mode==='jump'&&launch.at(-1).mode==='swim'&&
      launch.every(p=>p.y+1.69<=ceiling+.001),`Cast through the hull at ${x}, ${z}`)
  }

  // Release on the painted wall and land between a pot and the stool.
  // Either contact can have the larger impulse on the next diagonal run.
  for(const angle of [52.74,60]){
    const route=await page.evaluate(({start,yaw})=>{
      window.study.draw({reset:true,position:start,view:{yaw},steps:0})
      function leg(steps,y){
        return window.study.draw({input:{y,run:!!y,locked:true},steps,sound:true}).sound
          .map(({x,y,z,mode})=>({x,y,z,mode}))
      }
      leg(54,1)
      return {rest:leg(122,0).at(-1),retry:leg(75,1)}
    },{start,yaw:-angle*Math.PI/180})
    const {rest,retry}=route
    assert(rest.mode==='ground'&&Math.hypot(rest.x-10.22,rest.z-7.65)<.02,
      `Missed mural corner at ${angle} degrees ${JSON.stringify(rest)}`)
    assert(retry.some(p=>p.mode==='wall')&&retry.some(p=>p.y>3.5),
      `Stuck between paint pot and stool at ${angle} degrees`)
  }

  // Sprint diagonally from the storefront platform into the curved bay.
  // Dropping back onto the platform used to restart the same climb.
  const platform=[75,-15.09,44.6], approach=15*Math.PI/180
  const climb=await travel(page,platform,south+approach,{y:1,run:true},9)
  const bayRoofMinimum=40
  assert(climb.some(p=>p.mode==='wall'),'Missed the wall beside the bay')
  assert(climb.some(p=>p.mode==='ground'&&p.y>bayRoofMinimum),
    'Holding sprint never reached a foothold on the bay roof')

  // Press into the corner where the narrow pilaster meets the tower.
  const pilaster=await travel(page,[7.5,81,820.36],1.25,{y:1,run:true},6.5)
  assert(pilaster.slice(0,18).some(p=>p.mode==='wall')&&
    pilaster.some(p=>p.mode==='wall'&&p.y>115)&&
    pilaster.some(p=>p.mode==='ground'&&p.y>123),'Failed to mantle the pilaster')

  // The canvas projects well beyond the storefront. Clear its leading
  // edge before reaching back to the brick above it.
  const canvas=await travel(page,[764,-19,-798.6],0,{y:1},2.5)
  assert(canvas.some(p=>p.mode==='vault'&&p.z> -797.5),'Missed awning edge')
  assert(canvas.at(-1).mode==='wall'&&canvas.at(-1).z< -798.5&&canvas.at(-1).y> -6,
    'Failed to regain the storefront above the awning')

  // A small camera offset should still plant a foot under the awning.
  // A sustained sprint used to rebuild a sideways run along the shop.
  const offset=await travel(page,[764,-19,-798.6],.08,{y:1,run:true},2.5)
  assert(offset.some(p=>p.mode==='vault')&&offset.at(-1).mode==='wall'&&
    Math.abs(offset.at(-1).x-764)<1.5&&offset.at(-1).y> -10,'Slid past the awning instead of climbing')

  // Sprint off the studio, reach for the line on the way down,
  // release over the loading doors and recast under the freight deck.
  const shutter=await page.evaluate(position=>{
    const ticks=Array.from({length:585},(_,i)=>({
      y:+(i>=53),walk:i>=55&&i<121,run:i>=174,jump:i>=218&&i<224,
      grip:i>=359&&i<445||i>=512
    }))
    return window.study.draw({reset:true,position,ticks,sound:true}).sound
      .map(({mode,y,z})=>({mode,y,z}))
  },start)
  assert(shutter.some(p=>p.mode==='vault'&&p.z< -53&&p.y< -14)&&
    shutter.some(p=>p.mode==='vault'&&p.z< -53&&p.y> -11)&&
    shutter.some(p=>p.mode==='swing'&&p.z< -65),
    'Held cast stalled under the loading canopy or failed to resume above the handrail')
  const doors=await travel(page,[-1.5,-19,-54.64],0,{y:1,run:true},3.5)
  assert(doors.some(p=>p.mode==='ground'&&p.z< -56&&p.y> -9),
    'Forward sprint failed to clear the canopy and rail at the loading doors')

  // A slightly later jump lands on the steel deck behind the handrail.
  const deck=await travel(page,[-1.5,-10.32,-54.64],.017,{y:1,run:true},1.5)
  assert(deck.some(p=>p.mode==='ground'&&p.z< -56&&p.y> -9),
    'Direct landing on the freight deck stalled against the coping')

  // The next stride over the crate reaches the overhead gantry.
  const girder=await travel(page,[-2.19,-7.44,-62.56],0,{y:1,run:true},2)
  assert(girder.some(p=>p.mode==='ground'&&p.y> -5.1)&&girder.at(-1).z< -70,
    'Stalled on the crate beneath the overhead gantry')

  // Neither the bottom rung over the loading doors nor the rail over
  // the freight platform should trap an uninterrupted ascent.
  const quay=[21,-19,-12]
  // A near-square approach to the crate should clear it before the
  // crouched body slides into the gap beside the next crate.
  const crate=await travel(page,quay,west-.086,{y:1,run:true},2)
  assert(crate.some(p=>p.mode==='vault')&&crate.at(-1).mode==='wall'&&
    crate.at(-1).y> -15,'Wedged between the freight crates')
  const iron=await travel(page,quay,3*west,{y:1},3.5)
  assert(iron.some(p=>p.mode==='wall'&&p.z< -13.4)&&iron.at(-1).y> -3,
    'Could not climb around the fire escape')
  const cast=await page.evaluate(position=>{
    window.study.draw({reset:true,position,view:{yaw:3*Math.PI/2},steps:28,input:{y:1,locked:true}})
    return window.study.draw({steps:65,input:{y:1,locked:true,grip:true},sound:true}).sound
      .map(({mode,y})=>({mode,y}))
  },quay)
  assert(cast[0].mode==='jump'&&cast.slice(0,16).some(p=>p.mode==='swing')&&
    cast.at(-1).y> -6,'Cast under the fire escape stalled or pulled back')
  const freight=await travel(page,quay,-.14135,{y:1,run:true},8.1)
  const rail=freight.findIndex(p=>p.mode==='vault'&&p.z> -54.2&&p.y> -11)
  // At full speed she crosses the roof and runs off the far edge.
  assert(rail>=0&&freight.slice(rail).some(p=>p.z< -56&&p.y> -7&&p.mode==='ground'),
    'Failed to clear the rail and vault onto the freight roof')

  // Both ridges have several strips with a common vertical face. A sweep
  // can reach the lowest strip or the narrow cap first on a numerical tie.
  const maxRisePerTick=.5, minimumCrossing=1
  for(const ridge of [[79,35.81,83],[-140,27.65,232]]){
    const path=await travel(page,ridge,south,{y:1},1)
    const rise=Math.max(...path.map((p,i)=>p.y-(i?path[i-1].y:ridge[1])))
    assert(rise<maxRisePerTick,`Sawtooth at ${ridge} rose ${rise} m in one tick`)
    assert(path.at(-1).mode==='ground'&&path.at(-1).z>ridge[2]+minimumCrossing,
      `Failed to cross the sawtooth at ${ridge} on foot`)
  }

  await checkFeel(page)
  await checkInland(page)
}
