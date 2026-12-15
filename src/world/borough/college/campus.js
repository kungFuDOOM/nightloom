import { copper, rib, slate, seats } from './masonry.js'
import { mansard, northLights } from './roofs.js'
import { gallery, vault } from './arcade.js'
import { beacon, piers, steeple } from './towers.js'
import { observatory } from './observatory.js'
import { drumTrim, schoolFront } from './school.js'

// The Arts & Mechanics school. Long before the tall buildings there were
// brick workshops either side of the square. The old red walls, paired
// lights and three courses of pale stone survive even high up the spires.
const russet=0x914648, honey=0xc09670, biscuit=0xb98665
const teal=0x427e77, gold=0xd89352, clay=0xac574b
const hall={kind:'brick',accent:teal,mural:false}
const covered={...hall,roof:false}
const stone={accent:gold,roof:false,mural:false}
const cap={...covered,ledge:false}

// Over the north avenue a bridge connects the engineering building to
// the testing hall. The floors either side meet at the same datum.
function engineering(p) {
  const atrium=p.mass(1.5,1.5,40.5,52.5,32.6,'arc',russet,{...covered,cut:2.5})
  schoolFront(p,atrium,0,-1,'green')
  schoolFront(p,atrium,-1,0)
  const wing=p.mass(40.5,5,54.5,49,52,'arc',0x9b4e47,cap)
  mansard(p,wing,copper,5.45)
  const shaft=p.mass(5.5,9.5,36.5,44.5,155.6,'deco',0xb78465,{...stone,base:32.6,cut:4.6})
  const lantern=p.mass(7.8,11.8,34.2,42.2,174.8,'deco',0xc69a70,{...stone,base:155.6,cut:2.3})
  piers(p,shaft,[8,9,2])
  piers(p,lantern,[8,9,1])
  beacon(p,lantern)
  gallery(p,69,29.5,31,29,6.4)
}

function testing(p) {
  const wing=p.mass(1.5,14,22,52,52,'arc',0x9c5148,cap)
  wing.faces.find(f=>f.nx<-.99).art=true
  mansard(p,wing,copper)
  p.mass(1.5,1.5,54.5,10.3,19.2,'arc',russet,hall)
  p.mass(26.3,15.5,54.5,52.5,64.25,'deco',honey,{...stone,cut:2.5})
  piers(p,p.mass(28,18.5,52.8,49.5,125.5,'deco',0xbe936d,{...stone,cut:4,base:64.25}),[6,8,2])
  p.mass(31.5,23.5,49.3,44.5,137.2,'deco',0xc39c7e,{base:125.5,cut:2.2})
}

// Two houses straddle an open passage to the green.
function twinHouses(p) {
  const family=p.seed+7919
  for (const sign of [-1,1]) {
    const x=28+sign*17.6
    const height=sign<0?94.4:79.7
    const lower=seats(p.mass(x-8.9,31,x+8.9,52.5,22.85,'arc',0x8f4d47,
      {...covered,familySeed:family}),[5,6])
    lower.rows=9
    schoolFront(p,lower,0,1,sign<0?'green':'oxblood')
    p.mass(x-8.5,31.4,x+8.5,52.1,65.9,'deco',0xa75c4b,
      {...covered,base:22.85,cut:1.2,familySeed:family})
    const bell=p.mass(x-7.45,33,x+7.45,50.5,height,'arc',0xb07552,
      {...covered,base:65.9,familySeed:family})
    steeple(p,bell,sign<0?15:11)
    p.mass(x-7.1,19.8,x+7.1,31,43.4,'suite',0x8b5148,{...hall,familySeed:family})
    const studio=p.mass(x-8.8,2,x+8.8,19.8,sign<0?32.8:36.9,'arc',0x9c664f,
      {...cap,familySeed:family})
    mansard(p,studio,slate,4.3)
    schoolFront(p,studio,0,-1)
  }
  gallery(p,28,44.4,6.65,17.4,8.4)
}

function auditorium(p) {
  const nave=p.mass(14.5,1.5,41.5,52.5,26.4,'arc',0xb35b4d,cap)
  vault(p,nave,10.6)
  schoolFront(p,nave,0,-1,'oxblood')
  p.mass(1.5,4.5,14.5,49.5,42.77,'arc',clay,hall)
  const wing=p.mass(41.5,5.2,54.5,48.8,54.95,'arc',clay,cap)
  mansard(p,wing,slate,4.3)
}

function conservatory(p) {
  p.mass(1.3,1.5,33.5,52.5,40.5,'suite',0x9c6159,{kind:'brick',roof:false,cut:3})
  p.mass(4.1,5,30.7,49,93.1,'suite',0xa26a60,{kind:'brick',base:40.5,cut:4.6,roof:false})
  const cap=p.mass(6.3,9,28.5,34.6,118.8,'suite',0xad7064,{kind:'brick',base:93.1,roof:false,ledge:false})
  mansard(p,cap,copper,6.3)
  const wing=p.mass(38,1.5,54.5,31.3,28.3,'arc',0xc49f7d,{...stone,ledge:false})
  vault(p,wing,6.1,slate)
  p.mass(38,36,54.5,52.5,49.1,'deco',0xac7b62,{accent:0x41847c,cut:2})
}

function muralCourt(p) {
  const study=p.mass(1.5,1.5,54.5,17,48.65,'deco',0xba825d,cap)
  seats(p.mass(33,17,54.5,37,25,'arc',0x9a564f,{...hall,mural:true}),[6,5])
  const studio=p.mass(1.5,37,54.5,52.5,36.2,'arc',0xa45647,cap)
  schoolFront(p,study,0,-1)
  schoolFront(p,studio,0,1)
  mansard(p,study,slate,4.4)
  mansard(p,studio,slate,4.4)
}

function library(p) {
  const base=seats(p.mass(1.5,12,40,42,34.75,'arc',0xcaa57d,stone),[10,8])
  schoolFront(p,base,-1,0,'oxblood')
  p.mass(4.2,1.5,54.5,12,21.1,'arc',0xb29373,{accent:teal})
  p.mass(4.2,42,54.5,52.5,21.1,'arc',0xb29373,{accent:teal})
  p.mass(44,15.5,54.5,38.5,39.8,'arc',0xa87f67,{accent:teal})
  p.mass(5.5,14.3,36,39.7,75.6,'deco',0xc19b75,{...stone,base:base.top,cut:1.7})
  const tower=p.mass(9,16.5,32.5,37.5,135.85,'deco',0xb88a65,{...stone,base:75.6})
  piers(p,tower,[6,6])
  steeple(p,tower,21.7)
}

function union(p) {
  p.mass(1.5,1.5,29.5,52.5,40.9,'office',0x738581,{...stone,round:5})
  p.mass(3.3,5,27.7,49,105.7,'office',0x637d78,{...stone,round:6,base:40.9})
  p.mass(5.7,17.5,25.3,46.6,160.4,'office',0x6a7d77,{base:105.7,round:6})
  p.mass(34,1.5,54.6,23.5,69.2,'suite',0xbc9c83,{cut:2.6})
  p.mass(34,28.3,54.6,52.5,49.8,'arc',0xb58d75,{accent:0x44816c})
}

function forge(p) {
  const wind=p.mass(1.5,1.5,29.5,52.5,28.6,'mill',0x9b5d4b,{roof:false,accent:teal})
  northLights(p,wind,4,3.3)
  p.mass(33.9,1.5,54.5,22.8,63.2,'arc',0xb27255,{...hall,cut:2.6})
  p.mass(33.9,27.4,54.5,52.5,39.8,'mill',0x9b5949,{accent:teal})
}

function astronomy(p) {
  // The large arched reading room stands proud of the sides, with its
  // own foundation down to the foot of the green. A continuous datum at
  // 17.82 links the narrow flanks to the block carrying the telescope.
  const entry=seats(p.mass(14.7,2,41.3,12.1,31.96,'arc',0xa6674e,cap),[7,3])
  entry.rows=11
  schoolFront(p,entry,0,-1,'green')
  vault(p,entry,8.3)
  for (const sign of [-1,1]) {
    const x=28+sign*19.9
    p.mass(x-6.6,4.2,x+6.6,12.1,17.82,'arc',0x934a43,covered)
  }
  p.mass(1.5,12.1,54.5,52,17.82,'arc',0x934a43,covered)
  p.mass(7.5,12.7,48.5,51.4,46.88,'deco',0x995446,{...covered,base:17.82,cut:4})
  const turret=p.mass(10.5,13.5,45.5,48.5,110.1,'deco',0xb06a4e,{...stone,base:46.88,cut:9})
  const neck=p.mass(12,15,44,47,129.8,'deco',0xb47655,{...stone,base:110.1,cut:8})
  piers(p,turret,[6,6,4])
  piers(p,neck,[6,6,4])
  const drum=p.mass(13,16,43,46,149.7,'arc',biscuit,{...stone,base:129.8,round:15})
  drumTrim(p,drum)
  observatory(p,drum,Math.PI-.56)
  gallery(p,28,63.75,8.4,23.5,6.6,true)
}

function botany(p) {
  p.mass(1.4,1.5,26.2,52.5,29,'office',0xa1886a,{...stone,cut:2.5})
  p.mass(3.7,5.5,23.9,48.5,87.8,'office',0xb39677,{base:29,cut:2.8,accent:teal})
  const greenhouse=p.mass(30.6,1.5,54.5,35.7,34.1,'arc',0xad694c,cap)
  vault(p,greenhouse,8.9,rib)
  p.mass(30.6,40,54.5,52.5,26.3,'arc',0xa96451,hall)
}

function drafting(p) {
  const entry=p.mass(16.5,1.5,39.5,33,60.2,'arc',0xae694f,cap)
  entry.faces.find(f=>f.nz<-.99).art=true
  mansard(p,entry,copper)
  p.mass(1.5,1.5,16.5,33,25,'arc',russet,hall)
  p.mass(39.5,1.5,54.5,33,25,'arc',russet,hall)
  const loft=p.mass(1.5,37.1,54.5,52.5,20.2,'mill',0xb85f43,{roof:false})
  northLights(p,loft,6,3.5)
}

// Workshop studios overlook the small football ground. Keep the mural on
// the playing-field wall visible even from the lower tier of the stands.
function drawingOffice(p) {
  p.mass(1.3,2,21,26,32,'mill',0x9b5042,{mural:true})
  const wing=p.mass(1.3,30,21,52.8,25.7,'mill',0xa65044,{roof:false})
  northLights(p,wing,3,3.6)
  p.mass(25.1,1.4,54.7,52.6,43.4,'deco',0xad764e,{...stone,cut:3})
  const shaft=p.mass(27,6.4,52.8,47.6,104.3,'deco',0xb4734b,{...stone,base:43.4,cut:5.4})
  piers(p,shaft,[5,10,2],rib)
  const crown=p.mass(29,13.8,50.8,40.2,134.6,'deco',0xb57d57,{...stone,base:104.3,cut:5.4})
  piers(p,crown,[4,5,2],rib)
  p.mass(32,19,47.8,35,141.4,'glass',0x3d6569,{base:134.6,cut:3.1})
}

export const campus={
  8:[engineering,testing,twinHouses,auditorium],
  9:[conservatory,muralCourt,null,library],
  10:[union,forge,astronomy,botany],
  11:[null,null,drafting],
  12:[null,null,null,null,null,drawingOffice]
}
