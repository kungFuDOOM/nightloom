import { terraces } from './mint/terraces.js'
import { clearingHouse, flues, hoist, lookout } from './mint/crest.js'
import { confectionery, copperFlats, tension, cistern, greenhouse } from './mint/spire.js'
import { exchange } from './mint/exchange.js'
import { lyric, market } from './mint/lyric.js'
import { vault } from './mint/vault.js'
import { braid } from './mint/braid.js'
import { lantern, penthouse, dormers, flutes, foundry, observatory } from './mint/roofs.js'

// Ledger district. The old stone offices cluster around the square, the
// larger curtain walls follow the two avenues north of it. Behind these
// the old gallery and printing streets still have their narrow plots.
const pearl   = ['deco',  0xd4ba9f, 0x457e7f]
const chalk   = ['deco',  0xbab1a2, 0x826651]
const gilt    = ['deco',  0xb09174, 0xd4b276]
const ochre   = ['deco',  0xc68a5d, 0x537777]
const shale   = ['deco',  0x735d6a, 0xcb986b]
const lapis   = ['deco',  0x465771, 0xe0b76e]
const viridian= ['deco',  0x5f8485, 0xe0ae77]
const jasper  = ['deco',  0xa4665d, 0x536475]
const copper  = ['office',0x886664, 0xc89065]
const zinc    = ['office',0x878799, 0xd09d75]
const bronze  = ['office',0x594a53, 0xc99774]
const basalt  = ['office',0x47566a, 0xc8ac90]
const fern    = ['office',0x587675, 0xb8bc9c]
const satin   = ['glass', 0x829ba0, 0xa7c6bd]
const ink     = ['glass', 0x344e68, 0xbeb3ad]
const jade    = ['glass', 0x3b6976, 0x9dc4af]
const foil    = ['glass', 0x8e7d8a, 0xd5baa3]
const linen   = ['suite', 0xd0a281, 0x47526c]
const rose    = ['suite', 0xc68374, 0x6f4454]
const lilac   = ['suite', 0x96747c, 0xc28266]
const beech   = ['suite', 0x92715e, 0x42787d]
const garnet  = ['arc',   0xa14f51, 0xd09b77]
const marble  = ['arc',   0xc7a68f, 0x865252]
const cayenne = ['arc',   0xb46749, 0x4e5b72]
const alder   = ['arc',   0x855862, 0x7ca19c]
const wheat   = ['stack', 0xc38e68, 0x693f52]
const plum    = ['stack', 0x795363, 0x875357]
const maple   = ['stack', 0xae6c58, 0x417079]
const claret  = ['home',  0x833e4a, 0x65828a]
const umber   = ['home',  0x8e5544, 0xc4815f]
const cherry  = ['home',  0xbc5e52, 0x416477]
const sand    = ['home',  0xc19774, 0x8a5053]
const raisin  = ['home',  0x654354, 0xb4785b]
const oyster  = ['home',  0xb98d84, 0x45717b]
const iron    = ['mill',  0x6c535b, 0xb89361]
const found   = ['mill',  0x874845, 0x57858a]
const ocherBrick = ['mill',0xb87e59,0x396477]
const cinnabar= ['mill',  0xb2574c, 0x674954]

// One line per parcel. Each tier is [left, near, right, far, elevation,
// chamfer (negative rounds the corner), optional change in material].
function builder(p) {
  return (skin, ...tiers) => {
    let m
    for (const [left, near, right, far, top, corner, change] of tiers) {
      if (change) skin = change
      const [type, color, accent] = skin
      m = p.mass(left, near, right, far, top, type, color, {
        base: m ? m.top : -19.25, accent,
        cut: corner > 0 ? corner : 0, round: corner < 0 ? -corner : 0,
        roof: top === tiers[tiers.length-1][4]
      })
    }
    return m
  }
}

// Toward the older downtown. A row of currency offices, then the narrow
// dealer streets on either side of the exchange.
const clearing = [
  (p,lot) => {
    flues(p,lot(garnet,[0,0,21,29,52]),12,9,7.4)
    lot(linen, [0,33,21,54,73], [4,35,19,51,93])
    observatory(p,lot(chalk,[25,0,56,54,40,3],[27,5,54,42,132,4],[29,11,52,37,168,4]),0xd9b789,'lantern')
  },
  (p,lot) => {
    lot(lilac, [0,0,24,25,42])
    lot(jasper, [24,0,56,24,87], [27,4,54,21,104,3])
    const quay=lot(ink,[0,29,36,54,109,-5],[2,30,29,53,153,-7])
    penthouse(p,quay,0xc88463)
    lot(umber, [40,29,56,54,26])
  },
  (p,lot) => {
    lantern(p, lot(gilt, [0,0,56,29,54], [3,2,37,26,111,2], [6,4,32,24,137,3]), 0x537977, 15)
    lot(cinnabar, [0,34,25,54,15])
    lot(cayenne, [25,34,43,54,39])
    lot(raisin, [43,35,56,54,18])
  },
  exchange,
  (p,lot) => {
    clearingHouse(p,lot,copper)
    lot(plum, [34,0,56,23,39])
    lot(iron, [34,27,56,54,50])
  },
  (p,lot) => {
    const house=lot(fern,[0,0,31,27,65,-3],[3,2,28,24,90,-4])
    greenhouse(p,house,15,11,17,8,true)
    lot(lilac, [35,0,56,27,48])
    lot(ochre, [0,32,23,54,62])
    lot(garnet, [23,32,41,54,35])
    lot(umber, [41,32,56,54,32])
  },
  (p,lot) => {
    lookout(p,lot(rose,[0,0,56,23,66,3],[7,2,33,21,97,3]),17,11,12,true)
    lot(cherry, [0,28,14,54,24])
    lot(sand, [14,28,28,54,31])
    lot(maple, [32,28,56,54,44])
  }
]

const square = [
  (p,lot) => {
    dormers(p, lot(linen, [0,0,30,54,37], [2,4,28,50,77], [4,7,26,37,95]))
    lot(cinnabar, [34,0,56,19,27])
    flues(p,lot(iron,[34,19,56,34,39]),41,26,10.2,2,true)
    lot(marble, [34,38,56,54,21])
  },
  lyric,
  null, // sundial
  (p,lot) => {
    flues(p,lot(marble,[0,0,19,31,49],[2,3,17,28,62]),8.5,10,5.2,3)
    lot(garnet, [0,31,19,54,20])
    penthouse(p, lot(basalt, [24,0,56,54,45,3], [26,6,54,51,145,4,ink], [30,9,52,37,185,3]), 0xabc3b5)
  },
  braid,
  (p,lot) => {
    lot(ocherBrick, [0,0,23,23,34])
    copperFlats(p,lot(satin,[27,0,56,23,47,-8],[29,1,54,22,110,-8]))
    lookout(p,lot(gilt,[0,28,36,54,54,3],[3,30,30,52,135,4]),14,40,10)
    lot(wheat, [40,28,56,54,26])
  },
  (p,lot) => {
    lot(viridian, [0,0,34,31,36], [4,4,31,28,88,3])
    lot(lilac, [38,0,56,31,56])
    lot(raisin, [0,36,15,54,18])
    lot(cherry, [15,36,29,54,20])
    lot(oyster, [29,36,42,54,17])
    lot(umber, [42,36,56,54,24])
  }
]

const galleries = [
  (p,lot) => {
    lot(iron, [0,0,20,25,25])
    lot(alder, [0,30,20,54,39])
    lantern(p,lot(rose,[25,0,56,30,62],[28,5,54,28,105]),0x455f6c,11)
    lot(beech, [25,34,56,54,57])
  },
  (p,lot) => {
    observatory(p,lot(ochre,[0,0,56,35,43,4],[16,3,53,32,89,5],[20,5,51,30,160,4],[25,7,49,26,177,2]),0x8a4d4b,'wings')
    lot(found, [0,40,21,54,18])
    lot(umber, [21,40,36,54,22])
    lot(lilac, [36,40,56,54,32])
  },
  vault,
  (p,lot) => {
    lot(cayenne, [0,0,19,23,28])
    lot(oyster, [19,0,32,23,24])
    lot(viridian,[36,0,56,23,48,-4],[38,2,54,19,77,-5])
    dormers(p, lot(linen, [0,27,56,54,38], [9,29,50,52,87], [23,31,48,51,96]))
  },
  braid,
  (p,lot) => {
    lot(beech, [0,0,23,54,55], [1,14,21,49,79])
    tension(p, lot(bronze, [27,0,56,54,27], [29,3,54,41,152,-6,foil]), 0xce8365)
  },
  (p,lot) => {
    lot(garnet, [0,0,22,24,38])
    flues(p,lot(ocherBrick,[26,0,56,24,23]),41,17,11.3,3)
    lot(umber, [0,29,14,54,21])
    lot(claret, [14,29,29,54,15])
    lot(wheat, [33,29,56,54,52])
  }
]

const courts = [
  (p,lot) => {
    lantern(p, lot(pearl, [0,0,35,54,44,3], [3,3,32,39,106,4], [5,6,30,31,139,5]), 0x528988, 24)
    lot(maple, [39,0,56,30,62])
    lot(cherry, [39,35,56,54,20])
  },
  (p,lot) => {
    hoist(p,lot(iron,[0,0,26,26,40]),16,15,2)
    lot(alder, [31,0,56,26,29])
    lot(cinnabar, [0,30,21,54,34])
    lot(sand, [21,30,34,54,18])
    lot(lilac, [34,30,56,54,51])
  },
  (p,lot) => {
    const garden=lot(fern,[0,0,29,54,54],[1,3,28,41,81,2],[2,4,27,35,121,3])
    flues(p,garden,12,10,7.7)
    tension(p,garden,0xc4ae77,'z')
    lot(rose, [34,0,56,24,65])
    lot(maple, [34,28,56,54,46])
  },
  (p,lot) => {
    lookout(p,lot(chalk,[0,0,56,23,40,2],[19,2,53,21,76,3]),43,11,7.1,true)
    lot(garnet, [0,28,24,54,36])
    lot(iron, [28,28,56,54,52])
  },
  (p,lot) => {
    const studio=lot(ink, [0,0,33,54,62,5], [2,4,31,38,112,4])
    greenhouse(p,studio,17,22,19,12)
    lot(wheat, [38,0,56,22,42])
    lot(lilac, [38,27,56,54,35])
  },
  (p,lot) => {
    dormers(p, lot(rose, [0,0,32,54,40], [2,3,30,50,93], [4,17,28,48,113]))
    lot(umber, [36,0,56,25,22])
    lot(cayenne, [36,30,56,54,18])
  },
  (p,lot) => {
    lot(sand, [0,0,16,26,26])
    lot(cinnabar, [0,31,16,54,32])
    lot(marble,[21,0,56,54,31,-4],[24,4,53,36,66,-6],[30,7,48,26,82,-7])
  }
]

const basin = [
  (p,lot) => {
    lot(garnet, [0,0,22,24,30])
    lot(raisin, [0,28,22,54,17])
    lot(lilac,[27,0,56,38,43,3],[29,7,54,33,72,4])
    lot(maple, [27,42,56,54,38])
  },
  (p,lot) => {
    lot(claret, [0,0,16,22,22])
    lot(oyster, [16,0,30,22,19])
    lot(umber, [30,0,44,22,24])
    lot(sand, [44,0,56,22,18])
    lot(plum, [0,27,24,54,47])
    cistern(p,lot(wheat,[28,27,56,54,54]),46,46,5.8,0x7d5044)
  },
  (p,lot) => {
    observatory(p,lot(lapis,[0,0,56,30,47,4],[4,3,39,27,88,5],[6,5,31,25,129,4]),0xd29b68,'signal')
    lot(iron, [0,35,19,54,28])
    lot(cayenne, [19,35,39,54,37])
    lot(beech, [39,35,56,54,41])
  },
  (p,lot) => {
    const arm=lot(jasper,[0,0,25,54,39,-4],[2,3,23,34,73,-4])
    flues(p,arm,9,25,7.4,3,true)
    lot(fern, [30,0,56,25,52])
    lot(satin,[30,30,56,54,67,-7],[32,31,53,52,101,-9])
  },
  (p,lot) => {
    lot(maple, [0,0,29,22,42])
    hoist(p,lot(cinnabar,[0,27,29,54,26]),8,42)
    lot(garnet, [34,0,56,25,13])
    lot(alder, [34,29,56,54,33])
  },
  null, // fountain
  (p,lot) => {
    const curved=lot(copper, [0,0,31,54,30,-12], [2,4,29,45,100,-13])
    penthouse(p, curved, 0xb8765f)
    copperFlats(p,curved)
    const terrace=lot(linen, [35,0,56,24,60])
    lookout(p,terrace,46,15,9)
    lot(ocherBrick, [35,29,56,54,33])
  }
]

const studios = [
  (p,lot) => {
    flues(p,lot(beech,[0,0,24,26,51]),16,11,6.7,3,true)
    lot(garnet, [28,0,56,26,27])
    lot(raisin, [0,30,13,54,16])
    lot(umber, [13,30,26,54,21])
    lot(cherry, [26,30,39,54,23])
    lot(oyster, [39,30,56,54,19])
  },
  (p,lot) => {
    lookout(p,lot(ochre,[0,0,29,54,32,3],[3,11,26,50,79,3]),15,39,11.3)
    lot(cinnabar, [33,0,56,29,44])
    lot(oyster, [33,33,56,54,22])
  },
  (p,lot) => {
    flues(p,lot(iron,[0,0,22,54,31]),8,17,15.6,2,true)
    lot(cayenne, [27,0,56,21,24])
    lot(wheat, [27,26,56,54,49])
  },
  (p,lot) => {
    penthouse(p, lot(zinc, [0,0,37,54,30,2], [3,6,35,49,97,3], [5,8,33,37,168,5,jade]), 0xb3ccbb)
    lot(raisin, [42,0,56,28,20])
    lot(sand, [42,32,56,54,14])
  },
  (p,lot) => {
    lot(rose, [0,0,26,21,37,-4])
    lot(lilac, [30,0,56,21,48])
    flues(p,lot(found,[0,26,31,54,18]),11,47,10.1,3)
    lot(claret, [35,26,56,54,22])
  },
  (p,lot) => {
    lantern(p, lot(viridian, [0,0,56,29,36,2], [8,2,47,27,74,3], [23,4,45,25,99,4]), 0x776057, 9)
    lot(oyster, [0,34,16,54,21])
    lot(umber, [16,34,32,54,17])
    lot(garnet, [36,34,56,54,28])
  },
  (p,lot) => {
    confectionery(p,lot)
  }
]

const printworks = [
  (p,lot) => {
    cistern(p,lot(plum,[0,0,21,30,46]),8,9,6.4,0x6c6157)
    lot(cherry, [0,35,21,54,22])
    lot(found, [26,0,56,23,27])
    lot(alder, [26,28,56,54,15])
  },
  (p,lot) => {
    hoist(p,lot(iron,[0,0,30,54,24]),17,34,1)
    lot(rose, [34,0,56,27,51])
    lot(cayenne, [34,31,56,54,18])
  },
  market,
  (p,lot) => {
    lot(garnet, [0,0,17,22,21])
    lot(oyster, [17,0,31,22,16])
    lot(iron, [31,0,56,22,24])
    flues(p,lot(cinnabar,[0,27,27,54,12]),8.1,46,11.5)
    lot(maple, [31,27,56,54,38])
  },
  (p,lot) => {
    foundry(p, lot(found, [0,0,56,25,23], [5,4,50,24,32]))
    lot(ocherBrick, [0,30,31,54,15])
    lot(claret, [36,30,56,54,18])
  },
  (p,lot) => {
    const millHouse=lot(wheat, [0,0,22,54,51], [2,4,20,31,66])
    cistern(p,millHouse,11,21,6.1,0x567578)
    lot(cherry, [26,0,41,27,23])
    lot(sand, [41,0,56,27,17])
    lot(lilac,[26,32,56,54,27],[27,35,48,52,39])
  },
  (p,lot) => {
    lot(alder, [0,0,24,20,31])
    const dyeHouse=lot(cayenne, [28,0,56,20,34])
    cistern(p,dyeHouse,35,10,4.6,0x965f55)
    hoist(p,lot(cinnabar,[0,25,29,54,25]),10,37,3)
    const press=lot(iron, [33,25,56,54,37])
    greenhouse(p,press,44,43,13,8,true)
  }
]

const stalls = [
  (p,lot) => {
    lot(oyster, [0,0,13,30,22])
    lot(umber, [13,0,27,30,16])
    lot(garnet,[31,0,56,30,32],[34,4,53,27,43])
    flues(p,lot(maple,[0,35,39,54,39]),31,44,7.8)
    lot(claret, [39,35,56,54,18])
  },
  (p,lot) => {
    dormers(p, lot(marble, [0,0,34,54,28], [2,4,32,43,52], [3,7,30,36,64]))
    lot(raisin, [38,0,56,25,20])
    lot(cayenne, [38,30,56,54,16])
  },
  null, // farmers' market
  (p,lot) => {
    lot(cinnabar, [0,0,20,24,15])
    lot(cayenne, [0,28,20,54,26])
    lot(sand, [25,0,41,22,17])
    lot(raisin, [41,0,56,22,19])
    hoist(p,lot(iron,[25,27,56,54,30]),38,37,3)
  },
  (p,lot) => {
    lot(umber, [0,0,18,26,18])
    lot(claret, [0,30,18,54,16])
    lookout(p,lot(shale,[23,0,56,54,30,4],[26,3,53,34,64,5]),42,23,7.8,true)
  },
  (p,lot) => {
    lot(rose, [0,0,23,25,37])
    lot(garnet, [0,30,23,54,18])
    penthouse(p, lot(fern, [28,0,56,54,47], [30,5,54,43,108], [32,6,52,29,121]), 0xe3b26f)
    tension(p,p.masses.find(m=>m.top===108))
  },
  (p,lot) => {
    const bakery=lot(wheat, [0,0,24,30,40])
    cistern(p,bakery,8,9,5.2,0xb67753)
    lot(cherry, [0,34,24,54,15])
    lot(oyster, [28,0,42,22,17])
    lot(umber, [42,0,56,22,21])
    lot(maple, [28,27,56,54,32])
  }
]

const end = [
  (p,lot) => {
    foundry(p, lot(iron, [0,0,32,54,27]))
    lot(ocherBrick, [37,0,56,28,15])
    lot(umber, [37,32,56,54,14])
  },
  (p,lot) => {
    flues(p,lot(plum,[0,0,28,25,36]),15,18,5.8)
    lot(maple, [32,0,56,25,41])
    lot(sand, [0,30,17,54,18])
    lot(raisin, [17,30,31,54,20])
    lot(cherry, [31,30,44,54,16])
    lot(oyster, [44,30,56,54,13])
  },
  (p,lot) => {
    lot(alder, [0,0,18,29,25])
    lot(cayenne, [18,0,39,29,17])
    lot(claret, [39,0,56,29,16])
    lot(found, [0,34,31,54,22])
    greenhouse(p,lot(beech,[35,34,56,54,37]),44,45,12,10)
  },
  (p,lot) => {
    flutes(p, lot(chalk, [0,0,31,54,34,3], [3,8,28,49,71,3]), 0x7a7266)
    lot(raisin, [36,0,56,27,18])
    lot(ocherBrick, [36,31,56,54,25])
  },
  (p,lot) => {
    lot(linen, [0,0,22,21,42])
    lot(oyster, [0,26,22,54,16])
    lot(umber, [27,0,42,25,20])
    lot(sand, [42,0,56,25,15])
    flues(p,lot(iron,[27,29,56,54,19]),48,36,13.4,2,true)
  },
  (p,lot) => {
    lot(garnet, [0,0,25,24,19])
    lot(iron, [0,29,25,54,25])
    lot(wheat,[30,0,56,54,31],[32,14,54,46,46])
  },
  (p,lot) => {
    lot(umber, [0,0,14,25,21])
    lot(raisin, [14,0,28,25,14])
    flues(p,lot(cinnabar,[32,0,56,25,23]),41,10,11.6,3)
    lot(alder, [0,30,31,54,33])
    lot(claret, [35,30,56,54,16])
  }
]

const blocks = [clearing, square, galleries, courts, basin, studios, printworks, stalls, end]

export function mint(p) {
  const plan = blocks[p.n - 8][p.k + 2]
  if (plan) {
    plan(p, builder(p))
    if(plan!==vault) terraces(p)
  }
}
