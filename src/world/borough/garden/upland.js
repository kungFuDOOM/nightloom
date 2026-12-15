import { parcel, terraces, row } from './parcel.js'
import { ribs, frieze, marquee } from './relief.js'
import { lane, court, link } from './yards.js'
import { chimney, northlights, hip, vent } from './works.js'
import { clayHouse, dayflower, shoulder, shadow } from './towers.js'

// Inland, tall studios and apartment houses take the sun over the
// roofs of the old yards. Keep the approach through the park open.
function avenue(p) {
  switch (p.n) {
    case 1: {
      const tower = terraces(p,
        ['clay',0,0,34,54,31,{cut:3.4}],
        ['clay',2,6,32,50,97,{cut:3}],
        ['clay',4,17,30,49,128,{cut:3}],
        ['copper',8,21,26,45,141,{cut:2}])
      ribs(p,tower,'flame')
      marquee(p,tower[0],-1,0,11,1.1)
      parcel(p,'russet',39,0,56,31,42)
      parcel(p,'currant',39,36,56,54,26)
      lane(p,36.5,0,31,5,'tables')
      break
    }
    case 2: {
      const overlook = terraces(p,
        ['buttermilk',28,0,56,54,18,{round:3.8}],
        ['salt',31,3,54,50,74,{round:5}],
        ['salt',31.2,9,53.8,42,96,{round:5}])
      frieze(p,overlook[0],1,0,'iris')
      parcel(p,'cork',0,0,21,25,46)
      parcel(p,'flint',0,34,21,54,33)
      court(p,24.5,29.5,Math.PI/2,8,13)
      break
    }
    case 3: {
      const loft = terraces(p,
        ['pearl',0,0,56,32,46],
        ['pearl',3,3,53,29,74],
        ['mist',18,5,50,27,126,{cut:5}])
      ribs(p,loft,'rail')
      row(p,0,37,54,['walnut',13,24],['red',29,44],['ginger',56,55])
      lane(p,0,34.5,28,5,'wash',true)
      break
    }
    case 4: clayHouse(p); break
    case 5: {
      // Old display rooms straddle a tiled passage through the block.
      const tile = parcel(p,'malt',0,0,20,33,47)
      frieze(p,tile,-1,0,'wave')
      parcel(p,'kiln',0,38,20,54,33)
      const showroom = terraces(p,
        ['ginger',27,0,56,54,29],
        ['apricot',29,5,53,51,75],
        ['apricot',31,11,51,41,98])
      marquee(p,showroom[0],1,0,10,1.2,0x504151,'studio')
      link(p,20,16,7,6,18,4.6)
      lane(p,23.5,1,31,7,'tables')
      break
    }
    case 6: {
      const light = terraces(p,
        ['bottle',0,0,56,27,24,{cut:2.5}],
        ['lagoon',3,3,52,25,95,{round:4}],
        ['lagoon',10,4,39,24,156,{round:6}])
      ribs(p,light,'shade')
      parcel(p,'iron',0,33,23,54,53)
      const studio = parcel(p,'slip',28,33,56,54,30,{roof:false})
      northlights(p,studio,3)
      lane(p,29,30,27,6,'freight',true)
      break
    }
    case 7: {
      const academy = terraces(p,
        ['flint',0,0,33,54,47,{cut:3}],
        ['umber',3,4,30,50,96,{cut:3}],
        ['umber',6,19,27,46,114,{cut:3,roof:false}])
      hip(p,academy[2],7.5)
      frieze(p,academy[0],0,1,'iris')
      parcel(p,'cork',39,0,56,23,48)
      parcel(p,'shell',39,29,56,54,61)
      lane(p,36,30,24,6,'tables')
      break
    }
  }
}

function square(p) {
  switch (p.n) {
    case 1: {
      row(p,0,0,20,['rose',13,21],['walnut',26,16],['ochre',40,31],['biscuit',56,18])
      parcel(p,'malt',0,25,17,54,35)
      const inn = parcel(p,'shell',38,25,56,54,51,{round:2.5})
      frieze(p,inn,0,1,'wave')
      court(p,27.5,38,0,19,27)
      break
    }
    case 3: {
      // A notch between the wings of the baths frames the lantern
      // directly behind as you cross the park heading inland.
      const baths = terraces(p,
        ['opal',0,0,23,54,19,{round:5}],
        ['jade',1.8,12,21.2,50,64,{round:6}])
      marquee(p,baths[0],0,-1,8,1.2)
      parcel(p,'mustard',33,0,56,22,24)
      parcel(p,'russet',33,27,56,54,48)
      court(p,28,13,0,9,16)
      break
    }
    case 4: dayflower(p); break
    case 5: shadow(p); break
    case 6: {
      const rear = terraces(p,
        ['ivory',0,24,56,54,43,{round:4}],
        ['ivory',4,26,51,52,71,{round:3.8}],
        ['fern',7,28,35,50,129,{round:7}])
      ribs(p,rear,'flame')
      row(p,0,0,18,['plum',21,27],['rose',32,18],['lilac',45,40],['slate',56,19])
      lane(p,33,21,22,6,'wash',true)
      break
    }
    case 7: {
      parcel(p,'red',0,0,23,25,47)
      const workshop = parcel(p,'tobacco',0,31,23,54,27,{roof:false})
      chimney(p,5,27,38,27,1.7)
      vent(p,workshop)
      const house = terraces(p,
        ['buttermilk',29,0,56,54,20],
        ['shell',32,3,54,45,78,{cut:2}])
      frieze(p,house[0],0,1,'iris')
      lane(p,26,32,22,6,'freight')
      break
    }
  }
}

function terrace(p) {
  switch (p.n) {
    case 1: {
      const hotel = terraces(p,
        ['copper',0,0,56,28,30,{round:6}],
        ['copper',3,2,53,26,59,{round:6}],
        ['clay',5,4,28,24,81,{round:6}])
      ribs(p,hotel,'flame')
      marquee(p,hotel[0],0,-1,10,1.15)
      row(p,0,34,54,['iron',20,24],['cork',39,37],['rose',56,23])
      lane(p,0,31,29,6,'tables',true)
      break
    }
    case 2: {
      const flat = parcel(p,'biscuit',0,0,20,24,21)
      frieze(p,flat,-1,0,'wave')
      // A painted warbler faces the conservatory across the avenue.
      parcel(p,'slip',0,30,20,54,24,{mural:true,trim:false})
      parcel(p,'apricot',26,0,56,19,41)
      const studio = parcel(p,'malt',26,25,56,54,30,{roof:false})
      northlights(p,studio,3)
      lane(p,23,31,23,6,'tables')
      break
    }
    case 3: {
      const sea = terraces(p,
        ['coral',0,0,30,54,30],
        ['coral',2,4,28,51,65],
        ['bronzed',3,8,27,41,105,{cut:5}])
      ribs(p,sea,'shade')
      parcel(p,'red',36,0,56,27,46)
      parcel(p,'honey',36,32,56,54,23)
      lane(p,33,0,26,6,'wash')
      break
    }
    case 4: shoulder(p); break
    case 5: {
      parcel(p,'lilac',0,0,20,29,49)
      parcel(p,'slip',0,34,20,54,32)
      terraces(p,
        ['ecru',25,0,56,54,35,{cut:4}],
        ['ecru',28,4,53,50,87,{cut:3}],
        ['ecru',30,18,51,49,107,{cut:3}])
      lane(p,22.5,2,25,5,'wash')
      break
    }
    case 6: {
      const stage = parcel(p,'ginger',0,0,36,28,14,{roof:false})
      hip(p,stage,5.4)
      marquee(p,stage,0,-1,12,1.16,0x374864,'records')
      const rooms = parcel(p,'russet',0,34,36,54,44)
      frieze(p,rooms,-1,0,'iris')
      parcel(p,'ochre',42,0,56,23,30)
      parcel(p,'midnight',42,28,56,54,71,{cut:2})
      lane(p,38.9,28,25,5.8,'tables')
      break
    }
    case 7: {
      row(p,0,0,22,['currant',12,22],['honey',22,19],['slate',34,21],['mustard',56,39])
      const school = terraces(p,
        ['malt',0,30,56,54,24],
        ['malt',9,32,40,52,52,{roof:false}])
      hip(p,school[1],6)
      frieze(p,school[0],0,1,'wave')
      lane(p,3,26,30,8,'wash',true)
      break
    }
  }
}

export function upland(p) {
  if (p.k === 5) avenue(p)
  else if (p.k === 6) square(p)
  else terrace(p)
}
