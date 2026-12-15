import {terrace,court} from './battery/salon.js'
import {aerial,crossing,lantern,mullions} from './battery/metal.js'
import {arrival,gallery} from './battery/veranda.js'

// At the old waterfront the wider new tower sites still follow the lines
// of the narrow dye houses, counting rooms and hotels along the piers.
const copper=0xb27b55, nickel=0xa6acaf, wine=0x853f4a, ivy=0x47726e
const verdigris=0x638987, pearl=0xc8b5a5, rose=0xba8170, navy=0x4b5d72
const ochre=0xbc8f61, shell=0xd4ba9c, slate=0x626478, blue=0x6c8699
const brass=0xdcad71, plum=0x6e525f, red=0x9b5546, marble=0xb6abae

function packetHouse(p) {
  const apron=p.mass(0,0,48,46,21,'arc',pearl,{accent:ivy})
  const lodge=p.mass(4,2,42,32,p.cap-15,'office',verdigris,{base:21,cut:6,accent:copper})
  lantern(p,lodge,15)
  terrace(p,apron,'river',28,9,'tea',1)
  p.mass(0,53,36,72,9,'mill',red)
  p.mass(55,0,94,25,35,'deco',marble,{accent:rose})
  p.mass(55,32,75,72,13,'home',wine)
  p.mass(75,38,94,72,26,'suite',rose)
}

// A pair of long terraces look down on the park across the avenue.
function mallow(p) {
  const plinth=p.mass(0,0,62,63,10,'arc',shell,{accent:ivy})
  arrival(p,plinth,-1,0,1.38,1)
  const shoulder=p.mass(14,3,58,56,72,'office',marble,{base:10,accent:brass})
  mullions(p,shoulder,'reeds')
  gallery(p,shoulder,-1,2,4)
  p.mass(25.5,9,55,49,p.cap-6,'glass',verdigris,
    {base:72,round:7,ledge:false,accent:brass})
  terrace(p,plinth,'south',29,8,'cascade',3,2.5)
  terrace(p,shoulder,'south',23,7,'vine',4,-5)
  p.mass(70,0,94,31,44,'deco',ochre)
  p.mass(70,31,94,54,18,'home',red)
  p.mass(70,54,94,72,8,'arc',pearl)
}

function reedCourt(p) {
  p.mass(0,0,34,47,50,'arc',rose,{accent:wine})
  p.mass(0,47,34,72,32,'mill',red)
  const shoe=p.mass(47,0,94,38,14,'deco',marble,{accent:brass})
  arrival(p,shoe,0,-10.5,4.28,2)
  const gallery=p.mass(53,4,87,32,p.cap-12,'glass',slate,{base:14,yaw:.13,accent:brass})
  mullions(p,gallery,'lace')
  aerial(p,gallery,12)
  p.mass(73,47,94,72,18,'deco',shell)
  court(p,53,55,23,13,'water',3)
  shoe.alley=false
}

function loggia(p) {
  const south=p.mass(0,0,37,43,35,'arc',pearl,{accent:copper,ledge:false})
  const north=p.mass(54,2,94,69,35,'arc',pearl,{accent:copper,ledge:false})
  const low=p.mass(2,3,34,25,94,'office',rose,{base:35,accent:copper})
  const high=p.mass(60,29,89,64,p.cap-14,'glass',navy,{base:35,accent:copper})
  crossing(p,south,north,32,5.2)
  lantern(p,high,14,'ridge')
  terrace(p,north,'sunset',23,9,'vine',0)
  mullions(p,low,'blush')
  p.mass(0,51,21,72,24,'home',wine)
  p.mass(21,51,40,72,10,'mill',ochre)
}

// Through streets. The back of each block has at least one unbuilt cut
// through to the next street, even where all four corners are occupied.
function bronzeRow(p) {
  p.mass(0,0,22,29,26,'home',red)
  p.mass(22,0,65,29,44,'suite',ochre,{accent:copper})
  const slab=p.mass(24,1.3,62,26.5,p.cap-7,'office',rose,{base:44,accent:copper})
  mullions(p,slab,'blush')
  gallery(p,slab,0,1,1)
  p.mass(71,0,94,27,16,'mill',wine)
  const music=p.mass(0,39,42,72,55,'glass',blue,{cut:5,accent:nickel})
  terrace(p,music,'sunset',21,10,'water',0,-2)
  p.mass(50,41,94,72,33,'deco',pearl)
  p.mass(71,43,92,68,83,'deco',pearl,{base:33,accent:brass})
}

// The building steps back three times to follow the sunlight off the
// square. Each ledge has space to walk behind the trees along its rim.
function hangingGardens(p) {
  const base=p.mass(0,0,59,72,27,'deco',shell,{accent:ivy,cut:4})
  const garden=p.mass(3,2,56,55,88,'glass',verdigris,{base:27,accent:ivy})
  const top=p.mass(5,4,54,42,p.cap-17,'glass',verdigris,{base:88,accent:ivy})
  lantern(p,top,17,'fan')
  mullions(p,garden,'reeds')
  terrace(p,base,'river',32,12,'water',1,2)
  terrace(p,garden,'river',36,9,'cascade',0,-2)
  p.mass(67,0,94,32,31,'suite',rose)
  p.mass(67,41,94,58,11,'home',red)
  p.mass(67,58,94,72,16,'mill',wine)
}

function conservatory(p) {
  const south=p.mass(0,0,49,72,39,'office',plum,{accent:copper})
  const star=p.mass(6,6,42,49,p.cap-19,'glass',navy,{base:39,yaw:-.205,accent:copper})
  mullions(p,star,'bow')
  gallery(p,star,0,2,4)
  aerial(p,star,19)
  terrace(p,south,'river',30,11,'vine',1)
  p.mass(57,0,94,38,64,'stack',red,{cut:3})
  p.mass(61,3,85,33,84,'suite',rose,{base:64})
  p.mass(70,46,94,72,34,'arc',ochre)
  court(p,60.7,60,13,10,'tea',2)
}

function ribbonMills(p) {
  const works=p.mass(0,0,36,35,29,'mill',red,{accent:rose})
  const house=p.mass(0,52,42,72,29,'mill',red,{accent:rose})
  crossing(p,works,house,26,4.2,true)
  p.mass(5,5,32,25,51,'office',plum,{base:29})
  p.mass(44,0,62,41,18,'home',wine)
  p.mass(62,0,94,41,36,'deco',shell)
  const dial=p.mass(64,2,92,39,p.cap-6,'office',marble,{base:36,cut:5,accent:ivy})
  mullions(p,dial,'reeds')
  const bank=p.mass(51,50,94,72,15,'arc',ochre)
  terrace(p,bank,'river',22,9,'tea',3,4)
}

function enamellers(p) {
  const west=p.mass(0,0,94,30,19,'arc',pearl,{accent:ivy})
  const front=p.mass(47,1.5,92,27,84,'office',pearl,{base:19,accent:ivy})
  const jewel=p.mass(56,3,87,25,p.cap-13,'glass',blue,{base:84,accent:ivy})
  lantern(p,jewel,13,'pair')
  terrace(p,west,'sunset',24,9,'orchard',4,25)
  mullions(p,front,'bow')
  p.mass(0,39,25,72,36,'suite',wine)
  p.mass(25,39,46,72,24,'home',rose)
  p.mass(53,39,94,72,54,'mill',red)
}

// The inland avenues turn slightly across the line of the piers. An office
// standing at the angle of the older streets catches a broad shard of sun.
function lentil(p) {
  const base=p.mass(0,0,62,53,38,'office',ochre,{accent:brass})
  const east=p.mass(6,5,56,40,p.cap-10,'glass',blue,
    {base:38,yaw:-.131,round:17.5,ledge:false,accent:nickel})
  terrace(p,base,'river',17,6.8,'cascade',3,8)
  terrace(p,east,'river',11,7,'tea',3)
  p.mass(0,60,25,72,13,'home',red)
  p.mass(25,60,52,72,8,'mill',rose)
  const wing=p.mass(69,0,94,36,75,'suite',shell)
  p.mass(69,43,94,72,41,'deco',wine)
  p.mass(71,3,92,31,91,'suite',shell,{base:wing.top})
}

function gildedHall(p) {
  p.mass(0,0,27,24,18,'home',wine)
  p.mass(0,24,27,48,13,'mill',rose)
  p.mass(0,48,27,72,47,'stack',ochre)
  const base=p.mass(35,0,94,72,20,'deco',pearl,{cut:7,accent:brass})
  arrival(p,base,0,0,1.39,3)
  const office=p.mass(41,5,87,52,p.cap-23,'glass',slate,{base:20,cut:11,ledge:false,accent:brass})
  mullions(p,office,'lace')
  const drum=p.mass(51,13,76,41,p.cap-12,'glass',navy,{base:office.top,accent:brass})
  aerial(p,drum,12)
  terrace(p,base,'river',32,11,'vine',0,-3)
}

function shear(p) {
  const shoe=p.mass(0,0,48,72,24,'office',rose,{accent:brass})
  const wide=p.mass(4,5,43,54,104,'glass',blue,{base:24,yaw:-.112,accent:nickel})
  const top=p.mass(8,11,39,48,p.cap-17,'glass',blue,{base:104,yaw:-.112,accent:nickel})
  mullions(p,wide,'bow')
  mullions(p,top,'bow')
  lantern(p,top,17,'ridge')
  terrace(p,shoe,'river',28,10,'orchard',2)
  const plaza=p.mass(58,0,94,34,63,'arc',plum,{accent:rose})
  p.mass(62,3,91,29,86,'suite',rose,{base:63})
  p.mass(70,44,94,72,16,'mill',ochre)
  plaza.alley=false
  court(p,60.5,52,11,15,'orchard',0)
}

function exchangeHotel(p) {
  p.mass(0,0,63,43,47,'arc',rose,{accent:brass})
  const stem=p.mass(6,4,58,39,116,'glass',plum,{base:47,cut:6,ledge:false,accent:brass})
  const spire=p.mass(28,7,54,34,p.cap-14,'office',plum,{base:116,accent:brass})
  mullions(p,spire,'blush')
  lantern(p,spire,14,'fan')
  terrace(p,stem,'south',17,10,'tea',1)
  p.mass(0,52,34,72,19,'home',ochre)
  p.mass(34,52,63,72,28,'stack',red)
  p.mass(71,0,94,32,54,'suite',marble)
  p.mass(72,39,94,72,24,'deco',pearl)
}

function winterWalk(p) {
  const court=p.mass(0,0,39,72,22,'deco',marble,{accent:ivy})
  const towers=p.mass(49,0,94,48,22,'deco',marble,{accent:ivy})
  const low=p.mass(3,6,33,42,95,'glass',verdigris,{base:22,accent:nickel})
  const high=p.mass(54,4,90,41,p.cap-8,'glass',verdigris,{base:22,accent:nickel})
  crossing(p,court,towers,32,5.8)
  mullions(p,high,'reeds')
  gallery(p,high,0,3,3)
  terrace(p,low,'south',21,9,'vine',3)
  terrace(p,court,'river',25,11,'cascade',2)
  p.mass(49,55,74,72,16,'home',red)
  p.mass(74,55,94,72,21,'home',plum)
}

// At the far edge the government offices are interrupted by small
// apartment courts. Leave light around the Sail at the avenue's centre.
function mineral(p) {
  p.mass(0,0,36,26,82,'deco',rose,{accent:wine})
  p.mass(3,3,33,24,103,'deco',rose,{base:82,accent:wine})
  const east=p.mass(44,0,94,61,36,'arc',pearl,{accent:copper})
  const body=p.mass(50,4,84,52,p.cap-21,'office',plum,{base:36,cut:7,accent:copper})
  mullions(p,body,'blush')
  lantern(p,body,21,'pair')
  p.mass(0,34,36,72,20,'mill',ochre)
  court(p,64,67,21,7.5,'tea',4)
  east.alley=false
}

function lapis(p) {
  const base=p.mass(0,0,61,72,22,'office',blue,{accent:nickel})
  p.mass(4,6,46,62,127,'glass',navy,{base:22,cut:8,ledge:false,accent:nickel})
  const loft=p.mass(11,15,39,56,p.cap-23,'office',blue,{base:127,accent:nickel})
  mullions(p,loft,'bow')
  gallery(p,loft,1,1,4)
  aerial(p,loft,21)
  terrace(p,base,'north',28,10,'tea',0,4)
  p.mass(68,0,94,23,28,'home',wine)
  p.mass(68,31,94,56,39,'arc',pearl)
  p.mass(68,56,94,72,16,'mill',ochre)
}

function orchid(p) {
  p.mass(0,0,43,32,48,'suite',rose,{accent:brass})
  p.mass(4,3,39,29,67,'suite',rose,{base:48,accent:brass})
  const hotel=p.mass(52,0,94,72,62,'office',plum,{accent:brass})
  arrival(p,hotel,-1,17,3.21,0)
  const penthouse=p.mass(56,5,90,54,p.cap-8,'glass',plum,
    {base:62,round:7,ledge:false,accent:brass})
  terrace(p,hotel,'river',24,11,'water',2)
  terrace(p,penthouse,'north',21,8,'cascade',2,-1)
  p.mass(0,40,27,72,12,'mill',wine)
  court(p,39,56,16,13,'vine',1,Math.PI*.5)
}

function aurora(p) {
  const court=p.mass(0,0,94,39,31,'deco',pearl,{accent:brass})
  const light=p.mass(12,4,49,34,146,'glass',verdigris,{base:31,accent:brass})
  const spire=p.mass(18,6,43,32,p.cap-16,'glass',verdigris,{base:146,accent:brass})
  mullions(p,light,'reeds')
  gallery(p,light,0,2,1)
  mullions(p,spire,'reeds')
  lantern(p,spire,16,'ridge')
  terrace(p,court,'north',23,12,'orchard',3)
  p.mass(0,47,32,72,28,'arc',ochre)
  p.mass(32,47,53,72,13,'mill',red)
  p.mass(61,47,94,72,65,'suite',rose)
  p.mass(64,51,91,69,94,'suite',rose,{base:65})
}

const streets=[
  [packetHouse,null,mallow,reedCourt,loggia],
  [bronzeRow,hangingGardens,conservatory,ribbonMills,enamellers],
  [lentil,gildedHall,shear,exchangeHotel,winterWalk],
  [mineral,lapis,null,orchid,aurora]
]

export function battery(p) {
  streets[p.n-2][p.k]?.(p)
}
