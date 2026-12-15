import {rng} from '../../batch.js'
import {ink,sides,flat,panel,wire,disc,iron,brass,glint,pitch,rust} from '../../borough/attic/common.js'

const oak=ink(0x704546,'wood')
const chip=ink(0xe0c5a3,'stone')
const paper=ink(0xe1d5bf,'paper')
const black=ink(0x312e41)

// A cup of tea and the sports page on the sunny end of the seat.
function tea(b,j) {
  const mug=ink(j.seed&32?0xa74b36:0x4f9190,'ceramic')
  b.push(0,.004,0,.172)
  b.box(0,.013,0,.374,.023,.286,paper)
  flat(b,0,.027,-.097,.316,.047,iron)
  flat(b,-.076,.029,.025,.166,.126,ink(0x82747b,'paper'))
  b.tri([-.143,.035,.061],[-.116,.035,-.021],[-.081,.035,.072],paper)
  for (let i=0;i<7;i++) flat(b,.081,.033,-.039+i*.02,i===6?.071:.122,.008,iron)
  b.tri([.136,.027,.143],[.187,.027,.091],[.169,.065,.112],paper)
  b.pop()
  b.push(.347,0,-.046,-.69)
  disc(b,0,.01,0,.147,chip,9)
  disc(b,0,.018,0,.112,brass)
  b.rod([0,.018,0],[0,.164,0],.064,mug,8,.088,false)
  disc(b,0,.164,0,.089,glint)
  disc(b,0,.169,0,.077,oak)
  for (const s of sides) wire(b,[.07,.094+s*.049,0],[.139,.094+s*.037,0],.021,mug)
  wire(b,[.139,.057,0],[.139,.131,0],.019,mug)
  b.pop()
}

function wateringCan(b) {
  // Small brass watering can with a ribbed rose and worn wooden handle.
  const green=ink(0x40857c,'paint')
  b.push(0,.004,0,-.15)
  b.rod([0,0,0],[0,.32,0],.16,green,10,.139)
  b.rod([0,.302,0],[0,.327,0],.146,brass,10,.141)
  disc(b,0,.332,0,.104,pitch)
  b.rod([.117,.065,0],[.485,.38,0],.073,green,6,.029)
  b.rod([.47,.363,0],[.538,.421,0],.029,brass,8,.089)
  for (const s of sides) {
    wire(b,[s*.129,.308,0],[s*.087,.497,0],.024,brass)
    wire(b,[-.116,.162+s*.103,0],[-.273,.17+s*.059,0],.032,green)
  }
  b.rod([-.114,.497,0],[.114,.497,0],.028,oak,6)
  wire(b,[-.273,.109,0],[-.273,.23,0],.031,green)
  b.pop()
}

// A half-finished view of these towers from the riverside.
function watercolor(b,j) {
  const paints=[0xa43a39,0xe07e39,0xffc354,0x4c8b79,0x49889f,0x464a74]
  const random=rng(j.seed^0x83f)
  b.push(0,0,.012,-.1)
  b.box(0,.012,0,.406,.026,.333,oak)
  flat(b,0,.029,0,.388,.308,paper)
  flat(b,0,.036,-.024,.313,.189,ink(0xefad78,'paper'))
  flat(b,0,.039,.063,.317,.073,ink(0x638392,'paper'))
  disc(b,.074,.04,-.064,.038,glint)
  for (let i=0;i<12;i++) {
    const x=(i-5.5)*.024,h=.033+random()**2*.104
    flat(b,x,.042,.032-h*.5,.023,h,ink(i%2?0x5f4860:0x9a615b,'paper'))
    flat(b,x,.044,.043+h*.091,.021,h*.18,ink(0x4f6579,'paper'))
  }
  b.box(0,.035,-.141,.094,.02,.037,brass)
  b.pop()
  b.push(.348,0,.061,.133)
  b.box(0,.021,0,.194,.04,.146,iron)
  flat(b,0,.045,0,.182,.123,paper)
  for (let k=0;k<6;k++) {
    disc(b,(k%3-1)*.056,.049,k>2?.031:-.031,.024,ink(paints[k],'paint'),6)
  }
  b.pop()
  b.push(-.321,0,-.057)
  b.rod([0,0,0],[0,.172,0],.088,ink(0x537b7e,'ceramic'),7,.078,false)
  disc(b,0,.173,0,.079,glint)
  disc(b,0,.179,0,.069,pitch)
  for (const s of sides) {
    const pt=v=>[s*v*.135,.167+v*.239,s*v*.051]
    wire(b,pt(0),pt(1),.018,brass)
    b.rod(pt(.971),pt(1.237),.024,s<0?rust:iron,5,.006,false)
  }
  b.pop()
}

function radio(b,j) {
  const trim=ink(j.seed&8?0x9a4638:0x467e78,'paint')
  b.push(0,0,0,-.227)
  b.box(0,.151,0,.526,.307,.182,trim)
  panel(b,0,.15,.098,.489,.269,chip)
  panel(b,-.091,.135,.103,.259,.171,pitch)
  for (let i=0;i<7;i++) panel(b,-.091,.069+.022*i,.109,.26,.009,brass)
  panel(b,0,.25,.107,.439,.036,black)
  for (let i=-6;i<=6;i++) panel(b,i*.032,.25,.114,.005,i%3?.013:.025,glint)
  panel(b,.054,.251,.12,.009,.037,rust)
  for (const s of sides) {
    b.rod([.136,.134+s*.049,.102],[.136,.134+s*.049,.142],.04,black,6,.035)
    panel(b,.137,.144+s*.049,.146,.008,.026,glint)
    b.box(s*.222,.351,0,.026,.141,.051,brass)
  }
  b.box(0,.422,0,.47,.041,.057,oak)
  wire(b,[-.18,.297,-.059],[-.428,.766,-.059],.017,glint)
  b.box(-.428,.766,-.059,.028,.037,.03,trim)
  b.pop()
}

const stories=[watercolor,wateringCan,tea,radio,tea,wateringCan,watercolor,radio]

export function stillLife(b,j) {
  stories[j.seed&7](b,j)
}
