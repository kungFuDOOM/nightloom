import { parcel, terraces, row } from './parcel.js'
import { ribs, frieze, marquee } from './relief.js'
import { lane, court, link } from './yards.js'
import { chimney, northlights, hip, vent } from './works.js'
import { telegraph } from './towers.js'

function studios(p) {
  switch (p.n) {
    case 1: {
      const studio = terraces(p,
        ['malt',0,0,56,31,16],
        ['bottle',4,3,52,28,37,{cut:3.5}],
        ['malachite',14,6,49,25,76,{round:8,yaw:.15}])
      frieze(p,studio[0],0,-1,'iris')
      row(p,0,37,54,['currant',11,18],['rose',20,13],['honey',32,21],['iron',56,28])
      lane(p,0,34,54,6,'wash',true)
      break
    }
    case 2: {
      parcel(p,'lilac',0,0,24,19,36)
      const kiln = parcel(p,'slip',0,25,24,54,18,{roof:false})
      northlights(p,kiln,3)
      parcel(p,'opal',33,0,56,25,29)
      const gallery = parcel(p,'ginger',33,31,56,54,31)
      frieze(p,gallery,1,0,'wave')
      link(p,24,39,9,5.2,5,4.6)
      lane(p,28.5,31,23,9,'tables')
      break
    }
    case 3: {
      const arc = terraces(p,
        ['opal',0,0,56,54,15,{round:7}],
        ['jade',3,5,53,49,46,{round:14}],
        ['lagoon',8,15,48,39,97,{round:12,yaw:.37}],
        ['lagoon',9,16,47,38,119,{round:11,yaw:.37}])
      ribs(p,arc,'rail')
      marquee(p,arc[0],1,0,13,1.2,0x397274,'office')
      break
    }
    case 4: {
      const tower = terraces(p,
        ['coral',0,0,26,54,24],
        ['coral',2,5,24,50,67],
        ['coral',3,13,23,48,82])
      ribs(p,tower,'shade')
      parcel(p,'ochre',32,0,56,30,42)
      parcel(p,'walnut',32,35,56,54,28)
      lane(p,29,4,23,6,'tables')
      break
    }
    case 5: {
      parcel(p,'plum',0,0,32,21,39)
      const room=parcel(p,'honey',37,0,56,21,23)
      frieze(p,room,1,0,'wave')
      const hotel=terraces(p,
        ['apricot',0,28,56,54,32,{round:3}],
        ['apricot',3,30,40,52,56,{round:3}],
        ['apricot',5,32,29,50,76,{round:3}])
      marquee(p,hotel[0],0,1,9,1.1,0x66503b,'bakery')
      lane(p,0,24.5,31,7,'wash',true)
      break
    }
    case 6: {
      // Furnace rooms now divided into pottery studios.
      const furnace=parcel(p,'tobacco',0,0,24,54,28,{roof:false})
      chimney(p,18,28,12,28,1.8)
      vent(p,furnace)
      const wing=parcel(p,'kiln',30,0,56,30,19,{roof:false})
      northlights(p,wing,4)
      parcel(p,'flint',30,36,56,54,36)
      lane(p,27,0,30,6,'freight')
      link(p,24,17,6,3.8,11,4.4)
      break
    }
    case 7: {
      const courtHouse=terraces(p,
        ['buttermilk',0,0,30,54,18,{cut:3}],
        ['ecru',3,4,27,49,56,{cut:2}],
        ['ecru',5,12,25,36,69,{cut:2,roof:false}])
      hip(p,courtHouse[2],5)
      frieze(p,courtHouse[0],-1,0,'iris')
      parcel(p,'slip',37,0,56,23,25)
      parcel(p,'cork',37,29,56,54,37)
      court(p,33.5,26,0,6.5,14)
      break
    }
  }
}

function radio(p) {
  switch (p.n) {
    case 1: {
      parcel(p,'walnut',0,0,16,32,28)
      const flats=parcel(p,'red',22,0,56,21,41)
      frieze(p,flats,0,-1,'wave')
      parcel(p,'iron',0,37,16,54,17)
      const yard=parcel(p,'mustard',22,26,56,54,19,{roof:false})
      hip(p,yard,4.5)
      lane(p,19,0,21,6,'wash')
      break
    }
    case 2: {
      const offices=terraces(p,
        ['pearl',0,0,56,25,21,{cut:3}],
        ['ash',8,2,53,23,65,{cut:2}])
      ribs(p,offices,'shade')
      row(p,0,30,54,['biscuit',12,17],['rose',23,23],['currant',33,20],['honey',43,27],['slate',56,21])
      lane(p,0,27.5,49,5,'wash',true)
      break
    }
    case 3: telegraph(p); break
    case 4: {
      const show=parcel(p,'opal',0,0,18,25,27)
      frieze(p,show,0,-1,'iris')
      parcel(p,'kiln',0,30,18,54,35)
      const tall=terraces(p,
        ['salt',27,0,56,54,39,{round:5}],
        ['salt',29,5,53,31,78,{round:4}])
      marquee(p,tall[0],0,1,10,1.1)
      court(p,22.5,26,0,8,25)
      break
    }
    case 5: {
      const academy=parcel(p,'malt',0,0,25,36,36,{roof:false})
      hip(p,academy,5)
      parcel(p,'plum',31,0,56,36,23)
      row(p,0,41,54,['rose',12,13],['walnut',21,17],['biscuit',30,16],['rose',41,19],['honey',56,22])
      lane(p,28,1,33,6,'tables')
      break
    }
    case 6: {
      parcel(p,'ginger',0,0,21,24,26)
      // A mosaic of painted plates faces the rookery boardwalk.
      parcel(p,'mustard',28,0,56,24,29,{trim:false,mural:true})
      const pottery=parcel(p,'tobacco',0,31,38,54,17,{roof:false})
      northlights(p,pottery,3)
      parcel(p,'honey',43,31,56,54,15)
      lane(p,29,27.5,26,7,'freight',true)
      break
    }
    case 7: {
      parcel(p,'cork',0,0,19,28,34)
      parcel(p,'currant',0,33,19,54,17)
      const hotel=terraces(p,
        ['clay',25,0,56,54,24,{cut:3}],
        ['clay',28,6,53,49,48,{cut:2}],
        ['copper',31,20,50,46,65,{cut:2}])
      ribs(p,hotel,'flame')
      lane(p,22,0,25,6,'wash')
      break
    }
  }
}

function works(p) {
  switch (p.n) {
    case 1: {
      const tower=terraces(p,
        ['malt',0,0,29,54,25],
        ['umber',3,4,26,42,70,{cut:2}],
        ['umber',5,6,24,29,94,{cut:2,roof:false}])
      frieze(p,tower[0],-1,0,'wave')
      hip(p,tower[2],8.5)
      parcel(p,'ochre',35,0,56,26,34)
      parcel(p,'slip',35,31,56,54,27)
      lane(p,32,32,22,6,'wash')
      break
    }
    case 2: {
      row(p,0,0,18,['honey',15,15],['iron',37,19],['red',56,33])
      parcel(p,'ginger',0,23,22,54,31)
      parcel(p,'mustard',30,23,56,54,17)
      court(p,26,38,0,7.5,17)
      break
    }
    case 3: {
      const works=parcel(p,'kiln',0,0,56,23,24,{roof:false})
      chimney(p,9,24,14,31,2.5)
      chimney(p,16,24,14,31,2.5)
      vent(p,works)
      parcel(p,'tobacco',0,29,32,54,41)
      const office=parcel(p,'malt',37,29,56,54,29)
      frieze(p,office,0,1,'iris')
      lane(p,1,26,31,6,'freight',true)
      break
    }
    case 4: {
      const inn=terraces(p,
        ['shell',0,0,30,54,25,{round:4}],
        ['shell',2,4,28,48,51,{round:3}])
      marquee(p,inn[0],-1,0,10,1.1)
      row(p,35,0,24,['currant',45,17],['walnut',56,21])
      parcel(p,'biscuit',35,30,56,54,25)
      lane(p,32.5,1,22,5,'tables')
      break
    }
    case 5: {
      row(p,0,0,24,['slip',23,28],['lilac',41,39],['rose',56,22])
      const parkSide=parcel(p,'apricot',0,32,18,54,35)
      frieze(p,parkSide,0,1,'wave')
      parcel(p,'opal',24,32,56,54,17,{cut:3})
      lane(p,0,28,21,8,'wash',true)
      break
    }
    case 7: {
      // Shallow wings facing the reeds, lower than the long rear wall.
      parcel(p,'ginger',0,0,21,24,18,{cut:2})
      parcel(p,'slate',37,0,56,24,14)
      const store=parcel(p,'flint',0,30,56,54,34)
      frieze(p,store,0,1,'wave')
      court(p,29,13,0,14,21)
      break
    }
  }
}

function north(p) {
  switch (p.n) {
    case 1: {
      row(p,0,0,24,['biscuit',10,17],['slate',22,15],['currant',32,21],['honey',40,17],['ochre',56,25])
      row(p,0,30,54,['kiln',21,14],['rose',32,18],['mustard',56,27])
      lane(p,2,27,52,6,'wash',true)
      break
    }
    case 2: {
      const loft=parcel(p,'iron',0,0,25,54,26,{roof:false})
      northlights(p,loft,5)
      const old=parcel(p,'slip',32,0,56,21,22)
      frieze(p,old,1,0,'iris')
      parcel(p,'red',32,26,56,54,38)
      lane(p,28.5,1,20,7,'freight')
      break
    }
    case 3: {
      const sky=terraces(p,
        ['cork',0,0,56,22,29],
        ['cork',4,2,39,20,45])
      frieze(p,sky[0],0,-1,'wave')
      row(p,0,30,54,['currant',11,16],['biscuit',22,21],['rose',33,17],['honey',43,19],['slate',56,15])
      lane(p,0,26,50,8,'wash',true)
      break
    }
    case 4: {
      parcel(p,'mustard',0,0,24,25,19)
      parcel(p,'plum',0,31,24,54,24)
      const hall=parcel(p,'malt',31,0,56,54,28,{roof:false})
      hip(p,hall,6.4)
      frieze(p,hall,1,0,'wave')
      link(p,24,40,7,4.5,4,4.1)
      lane(p,27.5,31,23,7,'tables')
      break
    }
    case 5: {
      const school=parcel(p,'ginger',0,0,35,21,22)
      frieze(p,school,0,-1,'iris')
      parcel(p,'rose',41,0,56,21,14)
      parcel(p,'lilac',0,28,23,54,31)
      row(p,30,28,54,['slate',42,15],['biscuit',56,12])
      lane(p,1,24.5,21,7,'wash',true)
      break
    }
    case 6: {
      const wing=terraces(p,
        ['jade',0,0,24,54,18,{round:5}],
        ['jade',2,11,22,51,40,{round:4}])
      marquee(p,wing[0],-1,0,9,1.1,0x335450,'cafe')
      parcel(p,'apricot',34,0,56,25,27)
      parcel(p,'shell',34,30,56,54,22)
      court(p,29,26,0,9,17)
      break
    }
    case 7: {
      row(p,0,0,28,['red',17,31],['kiln',39,22],['honey',56,14])
      const shed=parcel(p,'slip',0,34,28,54,13,{roof:false})
      northlights(p,shed,3)
      row(p,34,34,54,['walnut',45,18],['rose',56,16])
      lane(p,0,31,26,6,'freight',true)
      break
    }
  }
}

export function east(p) {
  if (p.k === 8) studios(p)
  else if (p.k === 9) radio(p)
  else if (p.k === 10) works(p)
  else north(p)
}
