import {tower} from './stationTower.js'
import {street} from './stationStreet.js'
import {hall} from './stationHall.js'
import {roof} from './stationRoof.js'
import {ground,sides,navy,ink,brass,teal,tread} from './stationKit.js'

const oak={color:0xa26247,kind:'wood'}

// A slatted bench is tucked against each outer knee wall, facing the car.
function benches({t,solid,floor}) {
  for(const s of sides){
    t.push(7.929*s,floor,-3.743,-s*Math.PI/2)
    for(const k of sides){
      t.box(k*.896,.212,0,.084,.424,.568,teal)
      t.box(k*1.13,.56,0,.079,.294,.411,navy)
      t.box(k*1.13,.692,0,.095,.063,.498,brass)
    }
    for(let j=0;j<4;j++) {
      t.box(0,.434,.229-j*.141,2.456,.08,.13,oak)
      t.box(0,.571+j*.116,-.244,2.456,.102,.074,oak)
    }
    t.pop()
    solid(7.929*s,floor+.237,-3.743,.568,.474,2.456,{tag:'prop',grip:false})
    solid(8.173*s,floor+.751,-3.743,.079,.556,2.456,{tag:'prop',grip:false})
  }
}

function commuters({t,island,floor}) {
  const people=[]
  function add(x,z,yaw,design,role='wait',y=floor) {
    people.push({x,y,z,yaw,design,role})
    const offset=role==='sit'?.42:.043
    t.push(x,y+.017,z,yaw)
    tread(t,0,.001,offset,.371,.193,{kind:'stone',color:0x66505a})
    for(const s of sides)tread(t,.129*s,.005,offset,.106,.188,ink)
    t.pop()
  }
  const side=island?-1:1
  add(-.811,-5.984,3.23,island?18:4)
  add(1.21,-1.16,1.46,island?12:10)
  add(-1.19,.333,-1.448,island?21:6)
  add(side*7.12,.18,-side*1.62,island?20:5)
  add(-side*7.75,2.348,-side*.713,island?3:13,'talk')
  add(-side*7.035,3.127,side*2.296,island?8:25,'talk')
  add(7.94,-4.146,-Math.PI*.5,island?14:17,'sit')
  add(-7.94,-3.523,Math.PI*.5,island?7:20,'sit')
  add(-1.111,island?4.358:3.062,2.954,island?30:32,'wait',ground)
  if(island)add(4.42,-.669,-1.491,27,'wait',ground)
  return people
}

// Local -Z faces the water. Ground and wire share the world Y datum.
// Return poses separately so the lift and platform can share a single
// visitor callback, even when only one level is in view.
export function station(b,trim,solid,island,wire) {
  const site={b,t:trim,solid,island,wire,floor:wire-7.6}
  tower(site)
  street(site)
  hall(site)
  roof(site)
  benches(site)
  return commuters(site)
}
