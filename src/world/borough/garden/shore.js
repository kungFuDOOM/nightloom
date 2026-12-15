import { parcel, terraces, row } from './parcel.js'
import { ribs, frieze, marquee } from './relief.js'
import { lane, court, link } from './yards.js'
import { chimney, northlights, hip, vent } from './works.js'
import { exchange, silos, hotel } from './wharf.js'

// The west fronts catch the last light. Gaps at right angles to the
// water give glimpses of the river from underneath the train.
export function shore(p) {
  switch (p.k) {
    case 5: {
      const inn = terraces(p,
        ['apricot',0,0,31,25,46,{cut:2.4}],
        ['apricot',3,2,28,22,68,{cut:1.8}])
      frieze(p, inn[0], 0,-1, 'wave')
      parcel(p,'ginger',36,0,56,25,21)
      row(p,0,31,55,['plum',19,26],['honey',30,15],['slip',56,31])
      lane(p,2,28,52,6,'tables',true)
      break
    }
    case 6: {
      parcel(p,'opal',0,0,18,30,39)
      parcel(p,'tobacco',0,35,18,55,21)
      const hall = parcel(p,'malt',24,0,56,32,16,{roof:false})
      frieze(p,hall,0,-1,'iris')
      northlights(p,hall,4)
      const rear = parcel(p,'kiln',24,36,56,55,27,{roof:false})
      chimney(p,50,27,44,33,2.45)
      vent(p,rear)
      lane(p,21,0,28,6,'freight')
      break
    }
    case 7: exchange(p); break
    // The next block belongs to the reflecting pool.
    case 9: {
      const west = terraces(p,
        ['shell',0,0,23,55,16,{round:4}],
        ['jade',1.8,4,21.2,51,57,{round:5}],
        ['jade',2,10,21,36,90,{round:8.5}])
      const east = terraces(p,
        ['opal',32,0,56,55,12,{round:4}],
        ['shell',34,3,54,51,50,{round:5}],
        ['shell',34.2,18,53.8,47,71,{round:7}])
      link(p,21.2,24,12.8,5.4,35,4.8)
      marquee(p,west[0],-1,0,10,1.15)
      frieze(p,east[0],0,-1,'wave')
      court(p,27.5,14,0,8,14)
      break
    }
    case 10: silos(p); break
    case 11: {
      row(p,0,0,20,['currant',10,17],['walnut',19,14],['biscuit',28,17])
      const flats=parcel(p,'ochre',34,0,56,31,38)
      frieze(p,flats,0,-1,'wave')
      parcel(p,'rose',0,24,17,55,21)
      parcel(p,'iron',22,36,56,55,23)
      lane(p,19.5,38,17,5,'wash')
      break
    }
  }
}

// Approaches to the El. Lower sheds, warehouses and houses along the
// tracks, then in the second rank the new hotel and cliff of apartments.
export function elevated(p) {
  switch (p.k) {
    case 5: {
      const [old] = row(p,0,0,23,['malt',27,32],['mustard',43,18],['red',56,39])
      frieze(p,old,0,-1,'iris')
      parcel(p,'russet',0,28,20,54,53)
      terraces(p,
        ['ecru',24,28,56,54,29],
        ['ecru',27,30,54,50,82,{cut:2}])
      lane(p,0,25.5,19,5,'wash',true)
      break
    }
    case 6: {
      // The side of the kiln carries its surviving ghost advertisement.
      parcel(p,'kiln',0,0,23,24,20,{trim:false,mural:true})
      const slip = parcel(p,'slip',0,29,23,54,15,{roof:false})
      northlights(p,slip,3)
      const gum = parcel(p,'tobacco',29,0,56,34,28,{roof:false})
      chimney(p,34,28,24,39,2.2)
      vent(p,gum)
      parcel(p,'malt',29,39,56,54,35)
      lane(p,26,0,24,6,'freight')
      link(p,23,10.5,6,4.5,5,4.1)
      break
    }
    case 7: {
      const front = parcel(p,'flint',0,0,37,17,19)
      frieze(p,front,0,-1,'wave')
      parcel(p,'honey',42,0,56,17,11)
      const short = parcel(p,'apricot',0,23,19,54,34,{roof:false})
      hip(p,short,4)
      terraces(p,
        ['umber',24,23,56,54,14,{cut:3}],
        ['umber',28,26,53,51,56,{cut:2}])
      lane(p,0,20,35,6,'tables',true)
      break
    }
    case 8: hotel(p); break
    case 9: {
      row(p,0,0,21,['ochre',16,22],['tobacco',33,27],['currant',45,14],['rose',56,17])
      const long = terraces(p,
        ['bottle',0,27,56,54,24,{round:4}],
        ['bottle',4,29,53,52,65,{round:5}],
        ['malachite',23,29.6,52.4,51.4,86,{round:5}])
      ribs(p,long,'rail')
      lane(p,5,24,46,6,'wash',true)
      break
    }
    case 10: {
      const loft = parcel(p,'mustard',0,0,22,54,29,{roof:false})
      frieze(p,loft,0,-1,'iris')
      hip(p,loft,4.8)
      parcel(p,'iron',27,0,56,25,18)
      const annex = parcel(p,'kiln',27,30,56,54,12,{roof:false})
      northlights(p,annex,3)
      lane(p,24.5,0,25,5,'freight')
      break
    }
    case 11: {
      parcel(p,'cork',0,0,25,23,44)
      parcel(p,'ginger',0,28,25,54,29)
      row(p,31,0,26,['biscuit',43,18],['slate',56,13])
      row(p,31,31,54,['currant',40,15],['rose',49,11],['walnut',56,14])
      lane(p,28,29,25,6,'wash')
      break
    }
  }
}
