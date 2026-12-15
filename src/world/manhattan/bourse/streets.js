import { arcade } from './court.js'
import { portal } from './portals.js'
import { flutes, crest, gallery } from './upper.js'

// The first rows belong to the shipping and instrument trades. There are
// slipways between old lots here, many predating the wide streets. Beyond
// the Exchange, wide-shouldered office towers fill out the old back courts.
const ivory=0xd7be9e, buff=0xb88c72, rose=0xad6b60, sandstone=0xca997b
const chalk=0xc5b6ae, ochre=0xba7952, clay=0x995851, oxblood=0x7a4043
const pearl=0xb39c93, slate=0x746978, ink=0x484651, tide=0x51747a
const smoke=0x62596a, copper=0x44736b, gilt=0xc9985d, enamel=0x793946
const clean={ledge:false}, plain={...clean,mural:false}
const custom={...plain,trim:false}, summit={...custom,roof:false}

// Record the parent explicitly so materials, storey grids and detailing
// follow even a small, eccentric elevator housing to the very top.
function rise(p,m,l,n,r,f,y,options={},type=m.type,tone=m.color) {
  return p.mass(l,n,r,f,y,type,tone,{
    base:m.top,accent:m.accent,familySeed:m.familySeed,...options
  })
}

// Sunken clocks on the shipping line's old rotunda watch over the lane.
function mariners(p) {
  const quay=p.mass(0,17,48,69,17,'arc',ivory,{...plain,cut:4.5,accent:copper})
  portal(p,quay,0,0)
  const lantern=rise(p,quay,6,24,42,61,42,custom)
  flutes(p,lantern,'arch')
  crest(p,lantern,'drum')
  p.mass(0,0,47,10,8,'mill',rose)
  p.mass(56,0,94,28,35,'stack',oxblood)
  p.mass(60,36,94,53,13,'mill',ochre)
  p.mass(56,53,73,72,6,'home',clay)
  p.mass(73,53,94,72,22,'arc',buff)
}

// There is room behind the letters for the riggers. A short walk down
// the side street takes you to the old studio doors, facing the avenue.
function wireless(p) {
  const hall=p.mass(1,0,45,56,36,'deco',pearl,{accent:enamel,ledge:false})
  portal(p,hall,3,1)
  const radio=rise(p,hall,1,22,45,55,105,{mural:true},'office',slate)
  radio.radio=true
  p.mass(0,63,44,72,5,'mill',ochre)
  p.mass(54,0,94,34,30,'arc',chalk)
  p.mass(54,43,70,72,13,'home',rose)
  const east=p.mass(70,41,94,72,41,'stack',oxblood,clean)
  rise(p,east,73,44,90,69,54,{},'suite',buff)
}

function timekeepers(p) {
  const house=p.mass(0,0,43,42,28,'deco',buff,{...clean,accent:enamel})
  const tower=rise(p,house,4,3,39,36,64,custom)
  flutes(p,tower,'gold')
  crest(p,tower,'dial')
  p.mass(54,0,94,26,34,'stack',oxblood)
  p.mass(0,50,23,72,14,'mill',clay)
  p.mass(23,50,43,72,5,'home',rose)
  const jeweler=p.mass(54,35,94,71,10,'arc',chalk,{accent:copper})
  portal(p,jeweler,0,2)
  rise(p,jeweler,60,37,94,59,30,{},'suite',ivory)
}

// Two cutting rooms share a glazed walkway over the delivery alley.
function cutters(p) {
  const hall=p.mass(1,0,36,33,42,'arc',sandstone,plain)
  portal(p,hall,3,3)
  p.mass(2,43,36,72,19,'mill',clay)
  gallery(p,11,33,18,43,4,5.2,tide)
  p.mass(45,49,72,72,10,'home',ochre)
  p.mass(72,50,94,72,21,'home',rose)
  const shop=p.mass(45,0,94,40,22,'office',slate,clean)
  const tower=rise(p,shop,51,2,91,37,64,{...custom,round:6},'glass',tide)
  crest(p,tower,'vent')
}

// An old bend between the brokers survived two wider rights of way.
function brokers(p) {
  p.mass(0,0,24,37,35,'suite',ivory,{...clean,cut:4})
  p.mass(32,1,56,28,9,'mill',ochre)
  p.mass(56,0,94,31,21,'stack',oxblood)
  p.mass(0,46,30,72,13,'home',buff)
  const arcade=p.mass(39,39,66,72,18,'arc',rose,{accent:gilt})
  portal(p,arcade,0,4)
  const salon=p.mass(66,39,94,72,28,'deco',sandstone,clean)
  const top=rise(p,salon,68,44,91,69,46,summit)
  crest(p,top,'vent')
}

// A newer sloping street line within the old marble block turns just
// enough for the western sky to rake the whole glass wall.
function silver(p) {
  const hall=p.mass(23,1,93,67,43,'deco',chalk,{...plain,accent:gilt,cut:6})
  portal(p,hall,0,5)
  const blade=rise(p,hall,33,9,83,59,159,{...summit,yaw:-.205},'glass',0x6c7987)
  flutes(p,blade,'foil')
  crest(p,blade,'vent')
  p.mass(0,0,15,26,51,'arc',ochre)
  p.mass(0,35,15,54,13,'home',rose)
  p.mass(0,54,15,72,24,'mill',buff)
}

// Frame the Exchange in the narrow pass between the twin counting houses.
function ledger(p) {
  const west=p.mass(0,0,36,48,73,'deco',sandstone,{...plain,accent:gilt})
  const spire=rise(p,west,3,4,33,42,92,summit)
  crest(p,spire,'torch')
  flutes(p,west,'gold')
  p.mass(0,56,36,72,19,'arc',oxblood)
  const east=p.mass(51,0,94,21,18,'mill',rose)
  rise(p,east,58,2,94,19,47,{},'suite',buff)
  const bank=p.mass(51,28,94,70,45,'arc',pearl,{accent:enamel})
  portal(p,bank,0,6)
  rise(p,bank,54,32,91,66,76,{},'arc',chalk)
  gallery(p,36,35,51,43,-4,7.8,copper)
  arcade(p,west,bank)
}

// The tallest foreground stone face. From the water the thin gold spurs
// separate its shoulders from the Exchange's big crown on the next block.
function mutual(p) {
  const hall=p.mass(0,6,49,70,43,'deco',ivory,{...plain,accent:gilt})
  portal(p,hall,0,7)
  const shaft=rise(p,hall,2,10,46,62,123,custom)
  flutes(p,shaft,'gold')
  const step=rise(p,shaft,5,17,43,56,143,{...summit,cut:4})
  flutes(p,step,'gold')
  const vest=rise(p,step,11,23,37,50,156,summit)
  crest(p,vest,'organ')
  p.mass(58,0,94,23,17,'mill',clay)
  p.mass(58,32,94,53,64,'office',smoke)
  p.mass(58,53,79,72,33,'stack',rose)
  p.mass(79,53,94,72,14,'home',buff)
}

function calendar(p) {
  const frame=p.mass(2,12,41,72,21,'arc',pearl,{...plain,cut:6,accent:copper})
  portal(p,frame,3,8)
  const clock=rise(p,frame,7,42,36,66,44,summit)
  crest(p,clock,'dial')
  p.mass(0,0,41,6,5,'mill',rose)
  p.mass(50,0,94,29,33,'home',buff)
  const shop=p.mass(49,38,72,72,18,'stack',clay)
  rise(p,shop,52,40,70,68,28,{},'suite',rose)
  p.mass(72,38,94,72,7,'mill',oxblood)
}

function copperworks(p) {
  const base=p.mass(1,0,59,43,36,'arc',rose,{...plain,accent:copper})
  portal(p,base,2,9)
  const shaft=rise(p,base,6,3,49,40,111,{...custom,cut:3},'deco',buff)
  flutes(p,shaft,'arch')
  const capital=rise(p,shaft,11,7,44,36,138,summit)
  crest(p,capital,'drum')
  p.mass(67,0,94,44,70,'office',smoke)
  p.mass(0,51,31,72,19,'mill',oxblood)
  p.mass(31,51,60,72,31,'home',ochre)
  p.mass(68,51,94,72,18,'mill',rose)
  gallery(p,49,14,67,21,59,5.9,tide)
}

function capital(p) {
  p.mass(0,0,25,27,27,'arc',sandstone)
  const old=p.mass(0,36,25,72,60,'deco',pearl)
  portal(p,old,3,10)
  const plinth=p.mass(34,0,94,40,48,'office',slate,plain)
  const wing=rise(p,plinth,39,4,89,36,117,custom,'deco',0x736270)
  flutes(p,wing,'copper')
  const summitHall=rise(p,wing,49,6,83,32,133,summit)
  crest(p,summitHall,'torch')
  p.mass(35,49,66,72,15,'home',rose)
  p.mass(66,49,94,72,31,'mill',oxblood)
}

// A neoclassical hall faces the park. Twin wings behind it are offset
// just enough to keep the view between the corner and the central drum.
function archives(p) {
  const vault=p.mass(14,42,81,68,16,'arc',ivory,{...clean,accent:copper})
  portal(p,vault,0,11)
  const rear=p.mass(0,0,56,33,58,'deco',chalk,clean)
  const library=rise(p,rear,5,4,51,29,93,summit)
  flutes(p,library,'arch')
  crest(p,library,'vault')
  p.mass(65,0,94,34,38,'arc',buff)
  p.mass(0,42,14,72,30,'arc',sandstone)
  p.mass(81,42,94,72,26,'arc',sandstone)
}

function lapis(p) {
  const court=p.mass(0,0,41,27,36,'stack',oxblood,{accent:gilt})
  portal(p,court,2,12)
  p.mass(51,0,94,27,21,'mill',buff)
  const hotel=p.mass(0,36,48,71,25,'office',pearl,clean)
  const lounge=rise(p,hotel,4,39,44,68,61,{...summit,round:4},'glass',tide)
  crest(p,lounge,'vent')
  p.mass(59,40,73,72,9,'arc',rose)
  p.mass(73,37,94,72,15,'home',clay)
  gallery(p,63,27,69,40,-6,4,ink)
}

function guild(p) {
  const ground=p.mass(1,3,58,67,68,'deco',smoke,{...plain,accent:gilt,cut:5})
  portal(p,ground,0,13)
  const tower=rise(p,ground,4,7,54,61,182,custom)
  flutes(p,tower,'copper')
  const cliff=rise(p,tower,8,12,50,56,226,summit)
  flutes(p,cliff,'foil')
  const chamber=rise(p,cliff,13,14,45,52,237,summit)
  crest(p,chamber,'blade')
  p.mass(66,0,94,28,45,'mill',rose)
  p.mass(66,37,94,72,115,'office',0x686375)
}

// The tower rake picks up the last light across the cornice line.
function goldleaf(p) {
  const seat=p.mass(30,2,94,68,57,'office',buff,plain)
  portal(p,seat,1,14)
  const upper=rise(p,seat,39,8,85,62,184,{...summit,yaw:-.235},'glass',0x556776)
  flutes(p,upper,'foil')
  crest(p,upper,'torch')
  p.mass(0,0,22,19,45,'arc',ivory)
  p.mass(0,19,22,43,28,'home',clay)
  p.mass(0,51,22,72,68,'stack',oxblood)
}

function charter(p) {
  const colonnade=p.mass(20,0,75,56,31,'arc',sandstone,{...clean,accent:copper})
  portal(p,colonnade,2,15)
  const block=rise(p,colonnade,22,3,73,54,119,{...custom,cut:6})
  flutes(p,block,'arch')
  const pen=rise(p,block,29,11,66,48,143,summit)
  crest(p,pen,'drum')
  p.mass(0,0,13,42,45,'suite',pearl)
  p.mass(0,49,13,72,14,'arc',clay)
  p.mass(82,0,94,56,58,'office',slate)
  p.mass(20,63,64,72,8,'mill',rose)
}

function belvedere(p) {
  const plinth=p.mass(0,0,21,72,43,'office',oxblood)
  portal(p,plinth,3,16)
  const bulk=p.mass(30,0,94,45,48,'deco',0xa49799,{...clean,accent:enamel})
  const shaft=rise(p,bulk,37,3,87,42,117,{...summit,cut:8})
  flutes(p,shaft,'copper')
  crest(p,shaft,'dial')
  p.mass(29,54,53,72,17,'mill',rose)
  p.mass(53,54,75,72,30,'home',ochre)
  p.mass(75,54,94,72,22,'arc',buff)
}

function ceramics(p) {
  const clayHouse=p.mass(1,0,37,43,34,'deco',ochre,{...plain,accent:copper})
  portal(p,clayHouse,3,17)
  const top=rise(p,clayHouse,7,5,32,39,47,summit)
  crest(p,top,'torch')
  p.mass(46,0,94,22,20,'mill',oxblood)
  p.mass(49,32,94,72,39,'arc',chalk,{...clean,round:5})
  p.mass(0,52,23,72,11,'home',clay)
  p.mass(23,52,39,72,18,'stack',rose)
}

export const streets=[
  [mariners,wireless,timekeepers,cutters,brokers],
  [silver,ledger,mutual,null,calendar],
  [copperworks,null,capital,archives,lapis],
  [guild,goldleaf,charter,belvedere,ceramics]
]
