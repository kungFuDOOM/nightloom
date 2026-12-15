import { cast, boroughCount } from './wardrobe.js'

// Each guest has a Z address, distance from the frontage, wardrobe
// design and dye. The last number is a soloist's turn in degrees from
// the street, or the hand pose of a speaker in a conversation.
function rose({solo,pair}){
  // Ticket in hand at the small door. The line tails off into twos
  // below the gramophone, with a gap beside the stacked delivery boxes.
  solo(136.62,.8,30,3,-151)
  pair([135.57,.8,29,0,2],[134.54,1.07,28,1,1])
  solo(133.52,.84,12,2,-62)
  pair([132.43,1.09,7,0,3],[131.23,.87,23,2,0])
  pair([129.57,.76,32,1,2],[128.43,.84,1,0,1])
  solo(128.96,1.54,20,1,-19)
  pair([141.64,3.28,11,3,2],[142.84,3.02,24,3,3])

  // Friends under the striped awning. Someone with flowers keeps
  // an eye out for a cab on the other side of the hotel doors.
  pair([149.67,.55,25,0,3],[150.69,1.31,13,3,2])
  solo(151.57,.74,33,0,35)
  pair([154.59,1.03,8,1,2],[155.68,.8,0,0,1])
  solo(161.97,3.17,21,0,-29)
}

function exchange({solo,pair}){
  // See the paper fish turn, then join the gallery opening.
  solo(129.13,1.06,10,1,166)
  pair([137.01,3.22,18,2,1],[138.21,3.03,1,3,2])
  pair([141.26,.92,33,3,3],[142.42,1.28,4,1,0])
  solo(143.93,1.58,2,1,123)
  pair([144.63,.78,24,1,2],[145.8,1.09,25,2,0])
  pair([149.69,.88,28,3,3],[150.9,1.18,29,3,1])
  solo(154.21,3.29,6,0,98)
  pair([163.23,.91,11,1,0],[164.45,1.24,17,1,2])
}

function clipper({solo,pair}){
  // The little box office is on the narrow side of the stop.
  solo(48.23,.81,32,2,168)
  pair([49.34,.79,30,1,3],[50.4,.99,13,0,1])
  solo(51.31,.73,24,0,53)
  pair([62.08,3.23,7,1,1],[63.24,3.07,23,0,3])
  pair([78.98,.91,1,2,2],[80.09,1.18,25,0,0])
}

function lark({solo,pair}){
  // Last night of the run. Leave the double doors in the middle
  // easy to reach from both the stoop and the bus shelter.
  pair([73.6,1.17,29,2,1],[74.78,.93,11,3,3])
  solo(75.96,.85,32,1,75)
  pair([79.62,1.08,30,2,3],[80.79,.8,17,0,1])
  pair([93.45,3.14,18,3,2],[94.57,3.29,2,0,3])
}

function meridian({solo,pair}){
  solo(202.54,.76,12,0,-41)
  pair([216.49,.64,33,2,1],[217.64,1.09,28,0,3])
  pair([223.29,.76,8,3,2],[224.43,.59,4,2,0])
  solo(225.04,1.48,24,2,111)
  solo(231.35,3.19,0,2,-17)
}

function rutherford({solo,pair}){
  pair([200.23,3.29,9,2,1],[201.37,3.05,7,2,2])
  solo(230.09,1.14,21,3,163)
  pair([235.04,1.14,13,3,0],[233.89,.89,25,1,2])
  pair([238.39,.92,29,0,1],[239.62,1.31,23,0,3])
}

function luna({solo,pair}){
  solo(-24.82,1.41,12,2,172)
  solo(-25.91,1.07,1,2,46)
  pair([-17.93,.78,30,0,1],[-16.86,1.08,13,1,0])
  solo(-15.79,.81,32,2,-74)
  pair([-14.67,.92,7,1,3],[-13.55,.84,23,3,2])
}

const playbills=[null,[luna,clipper,rose,meridian],[null,lark,exchange,rutherford]]
const visitors=[18,30,6,33,17,3,23,25,31,5,21,24,11,1,12,7,9,16]
// The smaller district preview omits the six box-office designs.
const understudies=[4,13,5,3,12,1]

// Break up the longest empty stretches of the two circuits. Walkers
// are already ordered by distance within each lane and share its pace.
function arrivals(people,build,crossing,show){
  const count=show?6:3
  // At the Rose Room let walkers leave in looser waves, with a
  // longer opening between groups to cross from the curb to the door.
  const lead=show===rose?.23:.36
  const gaps=[]
  for(const dir of [-1,1]){
    const lane=people.filter(p=>p.route?.clearance!==undefined&&p.dir===dir)
    for(const [i,a] of lane.entries()){
      const next=lane[i+1]?.offset??lane[0].offset+a.route.length
      gaps.push({a,gap:next-a.offset})
    }
  }
  gaps.sort((a,b)=>b.gap-a.gap)
  let i=0
  for(const design of visitors){
    if(i>=count||i>=gaps.length)break
    if((!crossing&&design>=boroughCount)||people.some(p=>p.design===design))continue
    const {a,gap}=gaps[i++]
    const p=build(design,'walk',0,0,0)
    p.arriving=true
    p.route=a.route
    p.speed=a.speed
    p.dir=a.dir
    p.offset=a.offset+gap*(lead+.28*p.phase)
    p.stride=1.19+.139*(p.seed%1)
  }
}

// Reserve shoulders on the walking curves only. The player can walk
// through a group, and the guests turn to look as they pass.
export function showtime(g){
  const {k,j,island}=g.S
  if(island||j<0||j>3)return
  const show=playbills[k]?.[j]
  const centre=(k===0&&j<3)||(k===-1&&j===1)
  if(!show&&!centre)return
  const e=k===1&&show!==luna?g.E:g.W
  const audience=[]
  function guest(z,v,design,tint,habit){
    const a={x:e.x+e.s*v,z,design,tint,habit}
    audience.push(a)
    const u=(e.z-z)*e.s
    // Give a folded paper, a swinging case or an outstretched arm
    // enough room even at the widest point of the gesture.
    const {prop,girth}=cast[design]
    const wide=prop==='phone'||girth>1.1
    const reach=prop==='paper'?.57:prop==='case'?.49:wide?.44:.38
    e.obstacles.push({u,w:.12,min:v<2?0:v-reach,max:v<2?v+reach:4})
    return a
  }
  function solo(z,v,design,tint,turn){
    guest(z,v,design,tint).yaw=e.yaw+turn*Math.PI/180
  }
  function pair(left,right){
    const a=guest(...left), b=guest(...right)
    const clock=a.x*.688+a.z*2.317
    for(const [person,other] of [[a,b],[b,a]]){
      const side=Math.sign((person.z-other.z)*e.s)
      const open=side*(.35+.36*Math.abs(Math.sin(person.z*1.34)))*(left[1]>2?-1:1)
      person.yaw=Math.atan2(other.x-person.x,other.z-person.z)-open
      person.talk={partner:open,habit:person.habit,conversation:clock,side}
    }
  }
  show?.({solo,pair})
  // Cast after the existing residents to keep the seeded passers-by,
  // seats and clothes independent of the bill.
  return (people,build,crossing)=>{
    for(const {x,z,design,tint,yaw,talk} of audience){
      const id=crossing||design<boroughCount?design:understudies[design-boroughCount]
      const a=build(id,talk?'talk':'wait',x,z,yaw,1,tint)
      if(talk)Object.assign(a,talk)
      a.audience=true
    }
    arrivals(people,build,crossing,show)
  }
}
