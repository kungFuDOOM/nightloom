import {counters} from './alleys/counters.js'
import {rng} from '../batch.js'
import {survey,span} from './alleys/places.js'
import {far,middle,near,grade} from './alleys/materials.js'
import {garland} from './alleys/garlands.js'
import {paving} from './alleys/paving.js'
import {cafe,reading} from './alleys/cafe.js'
import {court} from './alleys/court.js'
import {bike} from './alleys/bike.js'
import {cart,cases,dumpster,parcels} from './alleys/delivery.js'
import {clock,piano,sconce} from './alleys/matinee.js'
import {drain,pot,service,chalk} from './alleys/gutters.js'

const scenes={
  seaport:[parcels,dumpster,court,reading,bike,cafe],
  bourse:[reading,cafe,clock,parcels,bike],
  battery:[bike,cafe,clock,reading,court],
  orchestra:[piano,cases,reading,cafe,bike]
}

function address(p,{x,z,yaw}) {
  const c=Math.cos(yaw), s=Math.sin(yaw)
  const X=(u,v)=>x+c*u+s*v, Z=(u,v)=>z-s*u+c*v
  return {
    box(u,y,v,w,h,d,r=0,turn=0) {
      p.solid(X(u,v),grade+y,Z(u,v),w,h,d,{yaw:yaw+turn,r,tag:'prop',grip:false,roof:false})
    },
    bench(u,v,a) {
      p.benches.push([p.x+X(u,v),grade,p.z+Z(u,v),yaw+a,.498])
    },
    diner(u,v,a) {
      p.cafe.push([p.x+X(u,v),grade,p.z+Z(u,v),yaw+a,.461])
    },
    perform(u,v,a,seatHeight) {
      p.parkLife.push({x:p.x+X(u,v),y:grade,z:p.z+Z(u,v),yaw:yaw+a,seatHeight,role:'piano'})
    },
    wait(u,v,a) {
      p.parkLife.push({x:p.x+X(u,v),y:grade,z:p.z+Z(u,v),yaw:yaw+a,role:'wait'})
    },
    lamp(u,y,v) {
      p.light(X(u,v),grade+y,Z(u,v),3.286,0xffaf61,.92)
    }
  }
}

const every=[far,middle,near], structures=[far,middle], surface=[middle,near]
const ranges=new Map([
  [garland,structures],[cart.draw,structures],[parcels.draw,structures],
  [sconce.draw,structures],[service.draw,structures],[chalk.draw,surface],[drain.draw,surface]
])

// Keep one bounding box per encounter and per distance. A walk along the
// outside of the block should cost very little even when a yard is busy.
function stage(p,site,draw,random) {
  site.seed=Math.floor(random()*0x40000000)
  site.district=p.district
  for (const pass of ranges.get(draw)??every) {
    p.draw(pass,b=>{
      b.push(site.x,grade,site.z,site.yaw)
      draw(b,pass,site,rng(site.seed))
      b.pop()
    })
  }
}

export function alleys(p) {
  const choices=scenes[p.district]
  const windows=p.backWindows
  p.backWindows=null
  if (!choices || !p.masses.length) return
  const {walls,place,frontage,runs,used}=survey(p)
  const random=rng(p.seed^0xf52685)
  if (random()<(p.district==='battery'?.39:.69)) {
    const line=span(p,walls,random)
    if (line) stage(p,line,garland,random)
  }
  if (!frontage) return

  const placed=new Map()
  let flame
  function set(design,nextTo) {
    const site=place(design,random,nextTo)
    if (!site) return
    stage(p,site,design.draw,random)
    const a=address(p,site)
    design.reserve?.(a,site)
    if (design.lit && (design===piano || !flame && (design===cafe || site.seed%6===0))) {
      flame={a,point:design.lit}
    }
    placed.set(design,site)
    return site
  }

  const available=choices.slice()
  const count=frontage>84?2:1
  while (placed.size<count && available.length) {
    const index=Math.floor(random()*available.length)
    set(available.splice(index,1)[0])
  }
  if (!placed.size) return
  // Details cluster around their destination. Cases and a trolley at the
  // stage door, flowers near the clock, a grate below the stopcock.
  const working=placed.get(parcels) || placed.get(cases) || placed.get(dumpster)
  const garden=placed.get(cafe) || placed.get(clock) || placed.get(reading)
  if (frontage>112) {
    if (working) set(cart,working)
    else if (garden) set(pot,garden)
    else set(random()<.5?chalk:pot)
  }
  if (random()<.81) set(sconce)
  if (random()<.52) set(service)
  if (random()<.85) set(placed.has(chalk)||random()<.73?drain:chalk,placed.get(service))
  if (flame) flame.a.lamp(...flame.point)
  if (!p.customCourt) paving(p,walls,runs,used)
  counters(p,windows,runs,used)
}
