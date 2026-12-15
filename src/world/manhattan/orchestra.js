import { imprint } from './fresco/spandrels.js'
import { venue } from './orchestra/doors.js'
import { reeds, courses, lantern, bellows, crossing } from './orchestra/rooflines.js'
import { wings, vault, organ, drumLettering, sailback } from './orchestra/pavilions.js'
import { arcade } from './orchestra/arcades.js'
export { orchestraMaterial } from './orchestra/playbills.js'

// From the river toward the back of the island. Long, low workshop roofs
// hold the opening at the sun. The stages and hotels grow taller up-island.
// Each court has its own cut-throughs and a different arrangement of towers.
function footlights(p) {
  const H=p.cap
  switch(p.k) {
    case 10: {
      // The Wren. A little proscenium stage and the old scenery shop.
      const wren=p.mass(0,30,31,69,1,'arc',0xc09a86)
      venue(p,wren,0,'WREN',0,3,1)
      p.mass(31,34,44,72,8,'home',0x945554)
      p.mass(0,0,44,24,10,'mill',0x976557)
      p.mass(50,0,82,29,21,'deco',0xb5927d)
      p.mass(82,0,94,26,7,'stack',0x784250)
      p.mass(52,4,73,25,H-7,'deco',0xb59380,{base:21,cut:3,ledge:false})
      p.mass(51,36,68,72,16,'arc',0xcfb098)
      const records=p.mass(68,40,94,72,3,'mill',0x8f5248)
      imprint(p,records.faces[0],2,3,['voice','disc'])
      break
    }
    case 11: {
      // Picture palace. The screen wall backs onto the projection lane.
      const sona=p.mass(0,35,39,68,4,'deco',0xd0baa6)
      venue(p,sona,0,'SONA',1,5,-1)
      p.mass(0,0,23,28,18,'mill',0x8c513f)
      p.mass(23,0,40,24,6,'arc',0xb68777)
      p.mass(48,0,94,42,28,'deco',0xac856c)
      const tower=p.mass(52,3,90,39,H-12,'office',0x779090,{base:28,round:8,ledge:false})
      courses(p,tower,0xc9a18a,6)
      bellows(p,tower,H,0x467371)
      p.mass(46,49,64,72,6,'home',0x89535c)
      p.mass(64,50,77,72,15,'home',0xb07c68)
      p.mass(77,47,94,72,19,'suite',0xa49490)
      break
    }
    case 12: {
      // A rotating oval crown over the low hotel, just shy of the landing.
      const foyer=p.mass(0,0,54,68,15,'arc',0xcead93,{cut:5})
      venue(p,foyer,0,'LUMEN',6,0,1)
      const bays=p.mass(7,6,47,61,H-43,'glass',0x547c8c,{base:15,yaw:-.218,round:18,ledge:false})
      courses(p,bays,0xb59280,7)
      drumLettering(p,bays)
      const dome=p.mass(13,13,41,54,H-23,'office',0x9ab7ac,{base:bays.top,round:12,yaw:-.218,ledge:false})
      organ(p,dome,H)
      p.mass(62,0,94,31,39,'deco',0xae866f)
      p.mass(62,38,76,72,9,'arc',0xb78260)
      p.mass(76,42,94,72,18,'stack',0x824f54)
      break
    }
    case 14: {
      // A broad west-facing stair of copper and jade across the landing.
      const peal=p.mass(4,31,39,72,2,'deco',0xd6ba92)
      venue(p,peal,3,'PEAL',2,5,1)
      p.mass(0,0,21,25,14,'mill',0xa05c4e)
      p.mass(21,0,39,23,31,'arc',0xb69589)
      p.mass(46,0,94,25,44,'suite',0x9a7b86)
      p.mass(46,32,94,72,19,'arc',0x996650)
      const hotel=p.mass(50,34,92,69,H-31,'deco',0xb48064,{base:19,cut:5,ledge:false})
      reeds(p,hotel,0xe6bf91,true)
      const crown=p.mass(54,39,86,65,H-9,'deco',0xab775e,{base:hotel.top,cut:4,ledge:false})
      bellows(p,crown,H,0x95715e)
      break
    }
    case 15: {
      // Two studios share a glass recording room over the court.
      p.mass(0,0,40,25,14,'mill',0xa55c55)
      const records=p.mass(0,25,40,51,26,'deco',0xceb097)
      arcade(p,records,1,-6.5,'SIDE B')
      p.mass(0,51,35,72,6,'home',0x895450)
      p.mass(52,0,94,51,26,'deco',0xa28275)
      crossing(p,40,29,12,8,-4)
      const studio=p.mass(55,4,91,48,H-6,'glass',0x514f71,{base:26,round:15,ledge:false})
      courses(p,studio,0xcdafa0,3)
      p.mass(52,57,74,72,9,'arc',0xaf7468)
      p.mass(74,57,94,72,18,'stack',0x8a4a51)
    }
  }
}

function stageDoor(p) {
  const H=p.cap
  switch(p.k) {
    case 10: {
      // Conservatory rehearsal rooms along a cross-shaped court.
      const school=p.mass(0,0,30,39,17,'arc',0xbda487)
      arcade(p,school,0,6.3,'LUTHIER')
      p.mass(30,0,48,33,9,'home',0xae7760)
      p.mass(56,0,94,34,37,'deco',0x8d6865)
      p.mass(58,5,82,31,H-6,'suite',0xbca28a,{base:37,ledge:false})
      p.mass(0,49,39,72,18,'arc',0xc7b396)
      crossing(p,9,39,5,10,-5,true)
      p.mass(45,45,71,72,4,'mill',0x9b5947)
      p.mass(71,40,94,72,11,'arc',0xbf8969)
      break
    }
    case 11: {
      // A weathered private hotel, its portico facing the theatre.
      const inn=p.mass(0,33,44,68,13,'deco',0xdab995)
      venue(p,inn,0,'INEZ',5,0,-1)
      const top=p.mass(3,35,42,64,H-11,'suite',0xc8a283,{base:13,cut:4,ledge:false})
      reeds(p,top,0xf1d3a8,true)
      bellows(p,top,H,0x50817b)
      p.mass(0,0,22,26,21,'stack',0x924b45)
      p.mass(22,0,49,23,1,'mill',0xa36d5a)
      p.mass(57,0,94,36,27,'arc',0xa27b68)
      p.mass(53,44,67,72,6,'home',0xb38160)
      p.mass(67,39,94,72,13,'mill',0x814d55)
      break
    }
    case 12: {
      // Lyra Hall. The shallow public foyer leaves the fly tower and
      // the musicians' loading rooms a separate address one street back.
      const hall=p.mass(24,35,70,65,8.35,'arc',0xdbc1a4)
      venue(p,hall,0,'LYRA',3,7)
      p.mass(24,0,70,35,31,'deco',0xaf8064)
      const upright=p.mass(28,2,66,33,H-54,'deco',0xc49a79,{base:31,cut:4,ledge:false})
      reeds(p,upright,0xeed1a7,true)
      const upper=p.mass(31,5,63,30,H-25,'deco',0xcda37b,{base:upright.top,cut:5,ledge:false})
      lantern(p,upper,H)
      p.mass(0,0,17,39,13,'home',0x884657)
      p.mass(0,39,17,72,21,'arc',0xb18463)
      p.mass(77,0,94,46,42,'mill',0x8e5653)
      p.mass(77,46,94,72,13,'arc',0x997465)
      break
    }
    case 14: {
      // Park hotel. A pair of suites with the upper bar set well back.
      const inn=p.mass(0,4,45,44,22,'arc',0xad8265,{cut:4})
      venue(p,inn,2,'OTTO',7,0,1)
      const south=p.mass(2,7,43,41,H-9,'suite',0xca9980,{base:22,round:11,ledge:false})
      courses(p,south,0xe8b896,4)
      bellows(p,south,H,0x8b4d4b)
      p.mass(53,0,94,34,36,'deco',0x93756a)
      p.mass(57,3,90,31,H-56,'glass',0x4d7180,{base:36,cut:7,ledge:false})
      p.mass(0,51,24,72,14,'mill',0x894351)
      p.mass(24,51,48,72,28,'arc',0xad7354)
      p.mass(54,41,94,72,9,'mill',0x9c645f)
      break
    }
    case 15: {
      // Three successive risers on a long copper-fronted street wall.
      p.mass(0,0,31,23,9,'mill',0xae6561)
      p.mass(0,23,27,48,21,'arc',0xab735f)
      p.mass(0,48,29,72,17,'home',0x9e6663)
      p.mass(39,0,94,35,25,'office',0x7a8e89)
      p.mass(39,35,94,72,36,'deco',0x9f7d70)
      const spire=p.mass(43,38,91,69,H-47,'deco',0x997263,{base:36,cut:5,ledge:false})
      const drum=p.mass(52,40,87,67,H-19,'arc',0xb38b74,{base:spire.top,cut:5,ledge:false})
      reeds(p,spire,0xd7b693,true)
      lantern(p,drum,H)
    }
  }
}

function recital(p) {
  const H=p.cap
  switch(p.k) {
    case 10: {
      p.mass(0,0,47,29,17,'arc',0xc49b83)
      const rehearsal=p.mass(0,41,47,72,11,'mill',0x914e4c)
      arcade(p,rehearsal,2,7.5,'DRUMS')
      const chord=p.mass(3,4,43,26,H-8,'deco',0xb98768,{base:17,round:9,ledge:false})
      courses(p,chord,0xd8ba90,4)
      crossing(p,22,29,7,12,-6,true)
      p.mass(54,0,72,38,7,'home',0xa46e5c)
      p.mass(72,0,94,32,16,'arc',0xc59469)
      p.mass(54,45,94,72,28,'deco',0xb5896e)
      break
    }
    case 11: {
      // Small cabaret on the avenue. A long penthouse sits sideways
      // above the building behind it, with a passage for deliveries.
      const hall=p.mass(54,0,90,32,-1.72,'arc',0xb68169)
      venue(p,hall,1,'AUBADE',4,3)
      p.mass(55,39,94,72,16,'deco',0xbfa386)
      p.mass(58,42,91,69,H-8,'office',0x7a8f94,{base:16,cut:4,ledge:false})
      p.mass(0,0,45,24,26,'suite',0xb8826b)
      p.mass(0,31,20,72,21,'arc',0xc19e8d)
      p.mass(20,34,45,51,7,'mill',0x8b4d46)
      p.mass(20,51,45,72,11,'home',0x955956)
      break
    }
    case 12: {
      // A narrow modern duet. A high crossing opens a view toward Lyra.
      p.mass(0,0,36,60,15,'arc',0xc39d89)
      p.mass(49,0,94,60,15,'arc',0xb5856c)
      const one=p.mass(3,6,33,58,H-11,'glass',0x697683,{base:15,round:13,ledge:false})
      courses(p,one,0xd2b99e,8)
      bellows(p,one,H,0x655574)
      const two=p.mass(51,13,91,54,H-36,'deco',0xc99a73,{base:15,cut:7,ledge:false})
      reeds(p,two,0xe8cdb0,false)
      crossing(p,33,28,18,6,47)
      p.mass(0,60,36,72,4,'mill',0x915b53)
      p.mass(49,60,94,72,5,'mill',0x985c50)
      break
    }
    case 13: {
      // Shadow court behind the radio spire. The shorter houses on the
      // south let the two different crowns read separately from the river.
      p.mass(0,0,53,49,33,'arc',0xcbb097)
      const bar=p.mass(3,4,50,45,H-59,'office',0x76828f,{base:33,cut:6,ledge:false})
      const loft=p.mass(10,8,45,40,H-12,'office',0x79939b,{base:bar.top,cut:5,ledge:false})
      courses(p,loft,0xbd957a,5)
      bellows(p,loft,H,0x507a83)
      p.mass(0,56,22,72,7,'mill',0x8e4a49)
      p.mass(22,56,50,72,21,'arc',0xb88967)
      p.mass(60,0,94,22,29,'deco',0xb39c89)
      p.mass(60,22,94,44,9,'stack',0xa67468)
      p.mass(60,44,94,72,44,'mill',0x774756)
      break
    }
    case 15: {
      // Overlooking the square. The register of ribs faces the park.
      p.mass(0,0,52,48,21,'arc',0xcaad90)
      const shell=p.mass(4,2,49,44,H-67,'deco',0xb08a75,{base:21,cut:6,ledge:false})
      reeds(p,shell,0xedcbad,true)
      const bar=p.mass(8,5,45,42,H-39,'deco',0xb78f75,{base:shell.top,cut:7,ledge:false})
      const crown=p.mass(12,9,41,38,H-20,'arc',0xd1ae8b,{base:bar.top,cut:6,ledge:false})
      vault(p,crown,H)
      p.mass(0,55,52,72,9,'mill',0xb36f58)
      p.mass(60,0,94,29,34,'arc',0xad846d)
      p.mass(60,36,76,72,13,'stack',0x91504e)
      p.mass(76,36,94,72,27,'home',0xa57c73)
    }
  }
}

function upperAvenue(p) {
  const H=p.cap
  switch(p.k) {
    case 10: {
      // Brass and string makers, alternating shallow and deep lots.
      p.mass(0,0,36,32,19,'mill',0xa0635d)
      p.mass(43,0,67,32,28,'arc',0xb49281)
      p.mass(67,0,94,35,14,'mill',0x935049)
      p.mass(0,38,50,72,24,'deco',0xb7866c)
      const tall=p.mass(6,41,46,69,H-11,'deco',0xb8896c,{base:24,cut:6,ledge:false})
      reeds(p,tall,0xedd1aa,true)
      bellows(p,tall,H,0x517476)
      p.mass(56,42,74,72,16,'home',0xa57664)
      p.mass(74,42,94,72,9,'arc',0x84515b)
      break
    }
    case 11: {
      // A long low roof gallery, with a second address on the far side.
      p.mass(0,0,21,33,9,'home',0xb58168)
      p.mass(21,0,47,33,18,'mill',0x904d49)
      p.mass(54,0,94,33,14,'deco',0xb49585)
      p.mass(0,41,27,72,6,'arc',0xcc9b72)
      p.mass(35,41,94,72,19,'arc',0xb39280)
      const attic=p.mass(38,45,89,69,H-7,'office',0x6a8288,{base:19,round:12,ledge:false})
      courses(p,attic,0xd9ba95,3)
      break
    }
    case 12: {
      // A single oblique glazed shaft catches the apricot strip of sky.
      p.mass(0,0,19,36,13,'home',0xc08169)
      p.mass(0,36,19,72,27,'arc',0xab7554)
      p.mass(26,0,94,54,41,'deco',0x927677)
      const glass=p.mass(34,7,85,46,H-14,'glass',0x608596,{base:41,yaw:.257,cut:5,ledge:false})
      courses(p,glass,0xe0ba96,10)
      bellows(p,glass,H,0x62738e)
      p.mass(26,60,67,72,7,'mill',0xad7363)
      p.mass(67,60,94,72,13,'suite',0xb39681)
      break
    }
    case 13: {
      // Paired limestone walls framing a narrow slot of light.
      p.mass(0,0,33,49,22,'mill',0x8c4e4e)
      p.mass(0,49,33,72,9,'arc',0xc69469)
      const flank=p.mass(2,4,31,44,112,'deco',0xb88868,{base:22,cut:4,ledge:false})
      reeds(p,flank,0xdabc98)
      p.mass(43,0,94,55,42,'arc',0xc1a184)
      const tall=p.mass(47,4,91,49,H-57,'deco',0xb98a68,{base:42,cut:5,ledge:false})
      reeds(p,tall,0xedd2ac,true)
      const shaft=p.mass(52,9,87,44,H-24,'deco',0xc89b76,{base:tall.top,cut:7,ledge:false})
      wings(p,shaft,H)
      crossing(p,31,23,16,5,63)
      p.mass(43,61,94,72,5,'mill',0xaa7661)
      break
    }
    case 14: {
      // A crescent of furnished apartments overlooking the upper park.
      p.mass(0,0,94,27,26,'arc',0xbb9579)
      p.mass(0,36,38,72,17,'deco',0x977476)
      p.mass(48,36,94,72,17,'deco',0xbf9477)
      const suites=p.mass(2,38,36,70,H-52,'suite',0xb1856f,{base:17,round:10,ledge:false})
      courses(p,suites,0xecc19a,6)
      const penthouse=p.mass(51,38,91,70,H-11,'suite',0xc3a187,{base:17,round:11,ledge:false})
      courses(p,penthouse,0xe4b387,6)
      bellows(p,penthouse,H,0x558e85)
      crossing(p,38,48,10,7,2)
      break
    }
    case 15: {
      // The last tall corner. The broad sides turn independently of the
      // street grid, ending the avenue in a glancing blade of blue glass.
      p.mass(0,0,32,21,31,'deco',0xb48262)
      p.mass(0,21,32,44,11,'mill',0x8d594e)
      p.mass(0,44,32,72,24,'arc',0xb19a84)
      p.mass(39,0,94,72,36,'office',0x9c8886)
      const tall=p.mass(45,6,88,66,H-38,'glass',0x58728b,{base:36,yaw:-.184,round:15,ledge:false})
      courses(p,tall,0xc2a990,10)
      const crown=p.mass(50,12,83,60,H-15,'glass',0x6b8d97,{base:tall.top,yaw:-.184,round:12,ledge:false})
      sailback(p,crown,H)
    }
  }
}

export function orchestra(p) {
  switch(p.n) {
    case 2: footlights(p); break
    case 3: stageDoor(p); break
    case 4: recital(p); break
    case 5: upperAvenue(p)
  }
}
