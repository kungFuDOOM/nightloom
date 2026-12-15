import {openMic,starlingHotel} from './fresco/spandrels.js'
import {arcade} from './seaport/arcade.js'
import {flight} from './seaport/flight.js'
import {lantern,piers} from './seaport/lantern.js'
import {billboard,hotel} from './seaport/marquees.js'
import {bay,gold,grade,iron,margin,red,sage,shell,tin,wine} from './seaport/metal.js'
import {pennants,stall} from './seaport/trade.js'
import {bins,crossing,flue,gallery,monitor,saw} from './seaport/works.js'
import {auction} from './seaport/yardarm.js'

const brick={kind:'brick'}
const copper={accent:0x417c74}
const mill={...copper,...brick}
const brickwork={kind:'brick',accent:0xb78558}
const quay={kind:'stone',accent:0x404157}

// Public faces of the pedestrian streets in the market, including
// the cut through the merchants' hall. Give them their own leases.
function shops(m,axis,direction) {
  for(const f of m.faces)if(f[axis]*direction>.67) {
    f.street=true
    f.alley=false
  }
}

// On the old wharf roads only one corner is splayed. Two short wings
// and a forty-five degree strip against the cut form the exact footprint.
// A and B indicate which corner in the block, looking out to the river.
function bend(p,l,n,r,f,c,A,B,y,type,color,style={}) {
  const w=r-l,d=f-n
  const x=A>0?r:l,z=B>0?f:n
  const u=x-A*w,v=z-B*d
  return p.poly([[u,v],[u,z],[x-c*A,z],[x,z-c*B],[x,v]],y,type,color,{
    ...style,proxies:[
      [(l+r)/2,(n+f-B*c)/2,w,d-c],
      [(l+r-A*c)/2,z-B*c/2,w-c,c],
      [x-A*c*.75,z-B*c*.75,c*Math.SQRT2,c*Math.SQRT1_2,A*B*Math.PI*.25]
    ]
  })
}

// From the flour elevators at the south end of the waterfront up to
// the musicians' boarding houses. Narrow plots follow the former slips,
// large plots the landings where the rail spurs used to come in.
const water=[
  p=>{
    const flour=p.mass(0,0,53,37,7,'mill',0x924638,brickwork)
    bins(p,flour,26.5,22,5.43,4,36)
    p.mass(61,0,94,29,16,'arc',0xb4704e,brick)
    p.mass(61,29,94,46,9.5,'stack',0x754649)
    p.mass(0,44,21,72,13.5,'mill',0x78444a)
    p.mass(21,44,42,72,19,'home',0xb16b46)
    p.mass(51,53,94,72,5,'mill',0xb8835a)
    crossing(p,53,14,61,14,1,true,red)
  },
  p=>{
    const ice=p.mass(0,0,36,30,13.6,'arc',0xbb8b75,mill)
    saw(p,ice,18,15,27,10,4.15)
    p.mass(0,40,28,72,13.6,'mill',0x8c564d)
    p.mass(28,40,47,72,18,'stack',0xbd6949)
    p.mass(42,0,63,30,23,'home',0x844444)
    p.mass(63,0,94,30,19,'mill',0x9a734c)
    bend(p,53,36,94,72,17,-1,1,7.4,'arc',0x9f5a47,brick)
    crossing(p,13,30,13,40,13.6,false,sage)
    pennants(p,47,56,53,55,-12.5)
  },
  p=>{
    p.mass(0,0,21,33,15,'suite',0xba946d)
    p.mass(0,33,21,72,9,'home',0xab634c)
    p.mass(28,0,58,25,23,'stack',0x843945)
    p.mass(65,0,94,47,14,'mill',0x9b5d42)
    const base=p.mass(28,33,58,72,16.5,'deco',0xc29a72,copper)
    piers(p,base.faces[0])
    const signal=p.mass(33,46,52,66,32,'arc',0xac7652,{base:base.top,roof:false})
    lantern(p,signal)
    p.mass(65,54,94,72,6,'suite',0xad8265)
  },
  p=>{
    const head=bend(p,0,0,48,29,13,1,1,15,'arc',0x90443d,mill)
    const hall=p.mass(0,37,29,72,15,'mill',0xb8693f)
    p.mass(57,0,94,27,21,'deco',0xbd8963,brickwork)
    shops(p.mass(62,34,94,53,24,'stack',0x844444),'nx',-1)
    shops(p.mass(62,53,94,72,11,'arc',0xb57654,mill),'nx',-1)
    crossing(p,12,29,12,37,hall.top,false,bay)
    shops(head,'nz',1)
    shops(hall,'nx',1)
    auction(p)
  },
  p=>{
    // The little houses stop short of the hotel sightline across the street.
    const annex=p.mass(0,0,45,28,2.94,'mill',0xad5c46)
    saw(p,annex,23,13,34,11,2.81,tin)
    p.mass(0,37,21,72,10,'home',0xa05649)
    p.mass(21,37,48,72,4,'arc',0x9c684a,brick)
    const pier=p.mass(62,0,94,26,43,'mill',0x834043,mill)
    piers(p,pier.faces[0],shell,bay)
    billboard(p,pier,'PIER 8',28.6,7.63)
    p.mass(59,41,94,72,13,'stack',0x814449,{cut:4.5})
    crossing(p,45,11,62,11,-5.3,true,iron)
  },
  p=>{
    const oven=p.mass(0,0,31,47,9.4,'mill',0x91493f)
    flue(p,oven,9,14,2.46,31,red)
    flue(p,oven,21,14,2.17,28,red)
    p.mass(0,47,31,72,6.5,'arc',0xb0704c,mill)
    p.mass(42,0,73,28,17,'mill',0xb07b54)
    p.mass(73,0,94,28,24,'stack',0x744348)
    p.mass(41,37,60,72,13,'home',0x98584a)
    p.mass(60,37,94,72,10,'deco',0xc39675)
    crossing(p,31,22,42,22,2.7,true,red)
    stall(p,37,59,-1.49,1)
    pennants(p,31,52,41,62,-13.11,.77)
  },
  p=>{
    p.mass(0,0,30,31,14,'mill',0xb56c50)
    p.mass(0,40,18,72,17,'home',0x993f41)
    p.mass(18,40,38,72,12.5,'home',0xbd7b59)
    const west=p.mass(37,0,94,31,8.8,'arc',0x925241,mill)
    monitor(p,west,57,15,31,14,3.81,bay)
    const lark=p.mass(49,38,94,72,21,'deco',0xac715b,brickwork)
    billboard(p,lark,'LARK',31.4,7.48)
    piers(p,lark.faces[0],shell,wine)
    crossing(p,75,31,75,38,.4,true)
  },
  p=>{
    // The first grip after the crossing. Keep a broad landing clear
    // behind the waterside cornice, including the lip at -15, -703.
    const rope=p.mass(63,35,91,72,42,'arc',0x995243,mill)
    piers(p,rope.faces[0],shell,bay)
    margin(rope,77,63,28,21)
    flight(p,rope)
    shops(p.mass(63,16,94,28,26,'mill',0xab6745,brickwork),'nx',-1)
    const walk=p.mass(0,16,24,30,11.1,'home',0xac6042)
    const scales=p.mass(0,36,24,53,19,'arc',0x7c4948,mill)
    const house=p.mass(0,53,24,72,13,'suite',0xc98f62,brick)
    // Old cartway between two weigh houses. Looking through the three
    // gates from the water, the centreline runs right to the watchmakers.
    p.mass(0,0,37,16,5.21,'mill',0x8c443f)
    p.mass(53,0,94,16,9.15,'arc',0x9e5347,mill)
    crossing(p,37,6,53,6,-5.51,true,bay)
    for(const m of [walk,scales,house])shops(m,'nx',1)
    shops(rope,'nx',-1)
    arcade(p,45,46)
  },
  p=>{
    const forge=bend(p,0,0,39,45,15,1,1,19,'mill',0x98523f,brickwork)
    saw(p,forge,18,11,26,9,3.3,red)
    saw(p,forge,18,21,26,9,3.3,red)
    p.mass(0,54,27,72,24.7,'arc',0x8f4345,mill)
    p.mass(27,54,49,72,9.7,'home',0xc39165)
    p.mass(47,0,67,31,12.5,'home',0xa56250)
    p.mass(67,0,94,31,17,'stack',0xb98154)
    const press=p.mass(56,39,94,72,7,'mill',0xb16f46)
    flue(p,press,79,51,2.56,31.6)
  },
  p=>{
    const bath=p.mass(0,0,43,31,6.5,'suite',0xc8a381,{round:6,accent:0x316671})
    monitor(p,bath,22,15,27,8,3.22)
    const shed=p.mass(52,0,94,31,7.61,'arc',0xb56e51,brick)
    saw(p,shed,73,8,34,6,2.64,tin)
    saw(p,shed,73,21,34,6,2.64,tin)
    p.mass(0,40,17,72,3.24,'home',0x8a4e45)
    p.mass(17,40,41,72,10.25,'stack',0xbf7857)
    p.mass(52,39,94,72,.13,'mill',0x895448)
    stall(p,47,56,1.43,2)
  },
  p=>{
    p.mass(0,0,26,25,6.19,'arc',0xb97449,mill)
    p.mass(26,0,63,25,12.5,'mill',0x9d644a)
    p.mass(71,0,94,25,8.27,'home',0xac6343).outbuilding='terrace'
    const club=p.mass(0,36,45,72,10.86,'deco',0xc59570,quay)
    piers(p,club.faces[0],shell,wine)
    p.mass(7,40,38,61,16.9,'suite',0xb69982,{base:club.top,accent:0x457b78})
    const arcadeCourt=bend(p,53,33,94,72,21,-1,1,4.5,'arc',0xb86e4c,mill)
    shops(arcadeCourt,'nx',-1)
    shops(club,'nx',1)
    pennants(p,45,51,70,68,-11,1.81)
    stall(p,53,62,.35,1,wine)
    p.light(53.21,grade+2.29,62.61,5.62,0xffb961,1.11)
    p.parkLife.push({role:'line',x:p.x+53.47,z:p.z+63.31,y:grade,yaw:.35+Math.PI,count:2})
  },
  null,null, // Bridge approach gardens
  p=>{
    const corner=bend(p,0,0,46,36,22,-1,-1,15.5,'deco',0xc59469,brickwork)
    p.mass(21,7,43,32,32,'office',0xb79072,{base:corner.top,accent:0x477471})
    p.mass(52,0,94,36,14,'arc',0x964f44,mill)
    p.mass(0,46,19,72,12,'home',0x844249)
    p.mass(19,46,38,72,9,'home',0xad7049)
    p.mass(52,44,75,72,17.42,'stack',0xaf5c46)
    p.mass(75,44,94,72,12.9,'mill',0x855042)
    pennants(p,38,58,52,49,-12.6)
  },
  p=>{
    const turbine=p.mass(0,0,56,32,14.3,'arc',0x924233,mill)
    for(const x of [11,27,43])flue(p,turbine,x,15,2.55,x===43?42:46.5,sage)
    gallery(p,turbine)
    p.mass(64,0,94,39,27,'mill',0xb07253,mill)
    const net=p.mass(0,39,31,72,11,'mill',0xbc7750)
    p.mass(37,41,56,72,17,'stack',0x804849)
    p.mass(64,46,94,72,9,'arc',0x9a5042,mill)
    monitor(p,net,16,57,20,12,3.22,bay)
    crossing(p,56,20,64,20,5.8,true,iron)
  },
  p=>{
    p.mass(0,0,24,34,17,'home',0xb57351)
    p.mass(24,0,43,34,14,'home',0x8e4d47)
    p.mass(52,0,94,34,21,'arc',0x9b6348,mill)
    const hall=p.mass(4,48,43,68,9.44,'arc',0xc69065,{...mill,yaw:.12})
    monitor(p,hall,23,57,26,9,4.52)
    p.mass(53,43,70,72,13,'home',0xb56946)
    p.mass(70,43,94,72,19,'suite',0x984c49,brick)
  }
]

// One street inland. Larger through-block cooperatives, shipping offices,
// night work in the bakeries and service bridges above the coal alleys.
const inland=[
  p=>{
    p.mass(0,0,19,29,23,'home',0xa9624c)
    p.mass(19,0,39,29,31,'stack',0x7f4140)
    const loft=p.mass(48,0,94,37,32,'mill',0x904334)
    const head=p.mass(62,5,90,32,58,'mill',0x964c3f,{base:loft.top,...copper})
    piers(p,head.faces[0],shell,sage)
    p.mass(0,37,39,72,28,'arc',0xaf7759,mill)
    p.mass(48,47,94,72,17,'mill',0xa7704c)
    crossing(p,39,18,48,18,11.27,true,red)
    crossing(p,57,37,57,47,6.2,true,bay)
  },
  p=>{
    const bank=p.mass(0,0,45,31,20.8,'deco',0xb9916f)
    const high=p.mass(4,4,38,26,78,'glass',0x57777b,{base:bank.top,cut:4,...copper})
    monitor(p,high,21,16,24,7,5.82,tin)
    p.mass(52,0,94,31,37,'arc',0xb68459,mill)
    p.mass(0,37,23,72,26,'suite',0xbc936f)
    p.mass(23,37,41,72,19,'home',0x995653)
    p.mass(52,37,94,72,24,'mill',0x7b453e)
  },
  p=>{
    p.mass(0,0,41,36,29,'mill',0xa55c4f)
    const cable=p.mass(49,0,94,29,17,'arc',0x89433b,mill)
    flue(p,cable,59,19,2.85,59,red)
    p.mass(0,44,24,72,20,'home',0xbf885d)
    p.mass(24,44,41,72,25,'stack',0x854040)
    const bind=p.mass(49,37,94,72,16,'deco',0xbf946e,quay)
    p.mass(61,42,88,67,42,'office',0xb29c87,{base:bind.top})
    crossing(p,41,19,49,19,6,true,bay)
  },
  p=>{
    p.mass(0,0,31,28,43,'arc',0x934537,brickwork)
    p.mass(0,36,31,72,22,'home',0xa86949)
    const club=p.mass(43,0,94,34,39,'deco',0xa45940,brickwork)
    const tower=p.mass(50,4,86,28,72,'deco',0xa96442,{base:club.top,...brick})
    piers(p,tower.faces[0],shell,wine)
    p.mass(43,42,69,72,27,'mill',0x864849)
    p.mass(69,42,94,72,23,'stack',0xbb7d59)
    crossing(p,31,12,43,12,27.24,true,wine)
  },
  p=>{
    const west=p.mass(0,0,37,34,39,'suite',0xc18b70,brickwork)
    const stair=p.mass(1.5,34,10.5,41,55,'arc',0x995449,{...brickwork,roof:false})
    hotel(p,stair)
    piers(p,west.faces[3],shell,gold)
    p.mass(46,0,94,34,27,'mill',0xa1604d)
    bend(p,0,51,29,72,11,1,-1,3,'arc',0xb38868)
    p.mass(46,42,73,72,13,'stack',0x8b4b46)
    p.mass(73,42,94,72,19,'home',0xa7594c)
  },
  p=>{
    const main=p.mass(0,0,62,32,31,'arc',0x793c35,mill)
    piers(p,main.faces[0],shell,iron)
    bins(p,main,23,20,4.61,4,54,red)
    p.mass(69,0,94,32,39,'stack',0x874748)
    p.mass(0,40,24,72,23,'home',0xb36e4f)
    p.mass(24,40,48,72,29,'mill',0x9b483d)
    p.mass(56,40,94,72,13.6,'arc',0xba844c,brick)
    crossing(p,14,32,14,40,14.1,true,iron)
  },
  p=>{
    const head=bend(p,0,0,38,72,23,1,1,33,'arc',0xbb804d,brick)
    const spire=p.mass(5,6,33,45,55,'office',0xb28a69,{base:head.top})
    piers(p,spire.faces[1],gold,bay)
    p.mass(47,0,94,28,26,'mill',0x874340)
    p.mass(47,37,69,72,15,'home',0x985646)
    p.mass(69,37,94,72,21,'suite',0xb7694f,brick)
    stall(p,39,63,1.18,2,sage)
  },
  p=>{
    p.mass(0,0,40,35,22,'mill',0x964c3f)
    p.mass(0,43,38,72,32,'arc',0xb07b52,mill)
    p.mass(53,0,74,27,18.41,'home',0x8a4d4b)
    p.mass(74,0,94,27,16.12,'stack',0xbd7f54)
    const tower=p.mass(54,35,70,72,26,'deco',0xc79a76,brickwork)
    const grip=p.mass(70,35,94,72,46,'arc',0xad6d52,mill)
    piers(p,grip.faces[0],shell,iron)
    crossing(p,38,51,54,51,tower.top-7.8,true,bay)
  },
  p=>{
    const loft=p.mass(0,0,46,30,19,'mill',0xa05742)
    p.mass(0,41,31,72,22,'home',0xbb8161)
    p.mass(31,41,46,72,14,'home',0xa4514a)
    p.mass(56,0,94,30,29,'arc',0xbe966c,brick)
    const news=p.mass(56,41,94,72,18,'deco',0x9e6758,mill)
    monitor(p,loft,17,16,24,11,4.3,red)
    flue(p,news,73,55,2.44,39.2,iron)
    crossing(p,46,20,56,20,2,true,bay)
  },
  p=>{
    const dairy=p.mass(0,0,34,28,3,'arc',0xbc7850,brick)
    const dairy2=p.mass(0,41,34,72,3,'mill',0xa96954)
    monitor(p,dairy,17,14,24,8,3,sage)
    monitor(p,dairy2,17,56,24,8,3,sage)
    crossing(p,12,28,12,41,3,false,red)
    p.mass(43,0,69,36,17,'home',0x91493f)
    p.mass(69,0,94,36,23,'stack',0xab7051)
    p.mass(43,45,94,72,12,'arc',0x905647,mill)
  },
  p=>{
    bend(p,0,0,48,39,17,-1,-1,23,'deco',0xc7a681,copper).outbuilding='station'
    const loft=p.mass(55,0,94,39,11,'mill',0x925041)
    openMic(p,loft.faces[1])
    const small=p.mass(0,46,29,72,10,'arc',0xaa684a,brick)
    p.mass(37,46,62,72,12,'home',0xc5845a)
    p.mass(62,46,94,72,16,'stack',0x8f5451).outbuilding='terrace'
    pennants(p,29,63,37,56,-13.16,.83)
    stall(p,33,49,0,1)
    crossing(p,13,39,13,46,small.top-3.7,true,sage)
    p.paving=0x94756b
  },
  p=>{
    const club=bend(p,0,0,54,44,28,1,1,26,'arc',0x854941,mill)
    const high=p.mass(4,6,32,37,59,'deco',0xa8634b,{base:club.top,...brickwork})
    piers(p,high.faces[0],shell,sage)
    starlingHotel(p,high.faces[0])
    p.mass(0,51,23,72,18,'home',0x9c564b).outbuilding='terrace'
    p.mass(23,51,47,72,27,'suite',0xbc895f)
    const ice=p.mass(60,0,94,37,17,'mill',0xac7852)
    p.mass(60,43,94,72,10,'arc',0x8e4d4a,mill)
    monitor(p,ice,78,19,22,17,3.8)
  },
  null,null,
  p=>{
    const brickhouse=p.mass(0,0,35,72,35,'deco',0x9e503e,mill)
    p.mass(6,7,31,49,72,'deco',0x994936,{...brickwork,base:brickhouse.top})
    p.mass(44,0,94,30,24,'mill',0xb67458)
    p.mass(44,37,65,72,38,'stack',0xb47452)
    p.mass(65,37,94,72,25,'home',0x875050)
    crossing(p,35,15,44,15,15.54,true,red)
  },
  p=>{
    const head=p.mass(0,0,46,32,23,'mill',0xaf6952,brickwork)
    saw(p,head,23,9,36,7,3.71,bay)
    saw(p,head,23,22,36,7,3.71,bay)
    p.mass(0,41,24,72,21,'home',0x904646)
    p.mass(24,41,46,72,19,'stack',0xb78061)
    const turn=p.mass(55,0,94,50,23,'suite',0xc39075,brick)
    p.mass(61,5,89,40,57,'suite',0xbb8459,{base:turn.top,kind:'brick',cut:5})
    p.mass(55,55,94,72,13,'arc',0x98504c,mill)
    crossing(p,46,13,55,13,23,false,sage)
  }
]

export function seaport(p) {
  const plan=[water,inland][p.n]?.[p.k]
  if(!plan)return
  p.paving=p.n?0x907770:0x977e74
  plan(p)
}
