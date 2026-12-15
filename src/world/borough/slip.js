import {mutual, registry} from './slip/bank.js'
import {courses,loggias,steps} from './slip/heritage.js'
import {brass, cream, iron, ochre, passage, patina, rust, teal, zinc} from './slip/iron.js'
import {finial,monitor,promenade} from './slip/lanterns.js'
import {bell, sail} from './slip/peaks.js'
import {davit,ropeMill,switchHouse,vault} from './slip/shops.js'
import {bonnet, crest, exchange, frame, reeds, setback} from './slip/town.js'
import {elevators, flue, lights, steamMain} from './slip/works.js'

// Every entry is a parcel between two avenues, in order from the outer
// pier to the bridge. Near the water the alleys still follow the old
// freight doors. Inland, office courts and walk-ups close around them.
const brick = {kind:'brick'}
const shed = {roof:false}
const copper = {color:0x935c40,kind:'zinc'}

// A single corner cut by a diagonal right-of-way. The two straight wings
// and the 45 degree rectangle together cover the whole pentagon.
function corner(p,l,n,r,f,c,top,type,color,options={},sx=1,sz=1){
  const at=([x,z])=>[sx===1?x:l+r-x,sz===1?z:n+f-z]
  return p.poly([[l,n],[l,f],[r-c,f],[r,f-c],[r,n]].map(at),top,type,color,{
    ...options,proxies:[
      [...at([(l+r)/2,(n+f-c)/2]),r-l,f-n-c],
      [...at([(l+r-c)/2,f-c/2]),r-l-c,c],
      [...at([r-c*.75,f-c*.75]),c*Math.SQRT2,c*Math.SQRT1_2,sx*sz*Math.PI*.25]
    ]
  })
}

const quay = [
  p=>{
    const lint=p.mass(0,0,27,21,14,'mill',0x984c3a,shed)
    flue(p,lint,8,11,58,1.83)
    p.mass(27,0,41,21,17,'home',0xc1875c)
    p.mass(41,0,56,21,23,'arc',0xa85a40,brick)
    p.mass(0,28,18,55,25,'stack',0x885050)
    const cargo=p.mass(23,28,56,55,36,'mill',0x875044)
    davit(p,cargo,39,44,.25)
    passage(p,18,43,23,43,5.84,'walk')
  },
  elevators,
  null,  // Dock beer garden
  p=>{
    const a=p.mass(0,0,24,34,12.1,'arc',0x9a4834,{...shed,...brick})
    const b=p.mass(31,0,56,34,15.6,'arc',0xac5c42,{...shed,...brick})
    lights(p,a,1,false,true,iron)
    lights(p,b,1,false,true,teal)
    p.mass(0,34,14,55,24,'mill',0x793c39)
    p.mass(14,34,24,55,14,'home',0xb57a50)
    const loft=p.mass(31,34,56,55,27,'mill',0x9b5445)
    davit(p,loft,45,45,2.63,teal)
    passage(p,24,17,31,17,4.46,'belt',rust)
  },
  p=>{
    p.mass(0,0,17,17,15,'suite',0xc98e68)
    p.mass(17,0,31,17,11,'home',0xa06254)
    const imports=p.mass(31,0,56,17,24,'deco',0x964b36,brick)
    crest(p,imports,'river')
    p.mass(0,23,19,55,24.5,'mill',0x814141)
    const rail=p.mass(24,23,56,55,13.1,'mill',0x9d5343,{roof:false,accent:0x397677})
    lights(p,rail,2,true,true,ochre)
  },
  p=>{
    p.mass(0,0,20,19,22.6,'arc',0x854746,brick)
    const cool=p.mass(20,0,56,19,5.5,'mill',0x937d6e,shed)
    lights(p,cool,4,false,false,zinc)
    p.mass(0,24,25,55,43,'mill',0x9e5440)
    const turret=exchange(p,30,24,56,55,68,0xb68158,teal,2)
    bonnet(p,turret,5.25)
  },
  p=>{
    p.mass(0,0,18,28,15,'home',0xa5634e)
    p.mass(18,0,34,28,22,'home',0xc48d67)
    p.mass(39,0,56,28,20,'arc',0x934738,brick)
    const store=p.mass(0,34,34,55,35,'mill',0x814240)
    crest(p,store,'inland',teal)
    vault(p,store,14,43.5,9.2,17,3.8,iron,true)
    p.mass(34,34,56,55,42,'deco',0xae7153,brick)
  }
]

const transfer = [
  p=>{
    p.mass(0,0,16,24,24.2,'home',0x9a5045)
    p.mass(0,24,16,40,12,'home',0xc48c6b)
    p.mass(0,40,16,54,16,'home',0xb86244)
    const flats=p.mass(21,0,56,22,37.8,'suite',0xc5a381,{round:5.2,accent:0x38706d})
    steps(p,flats,'river')
    p.mass(21,27,39,54,13,'mill',0x954f41)
    p.mass(39,27,56,54,21,'arc',0xa46c5d,brick)
  },
  p=>{
    const brewery=p.mass(0,0,23,31,53,'mill',0x9d4d36,{roof:false,accent:0x37696a})
    flue(p,brewery,6,21,83,1.64,teal)
    const barge=p.mass(23,0,56,25,34,'mill',0x8d493e,{trim:false})
    davit(p,barge,38,14,-.51)
    p.mass(0,36,29,54,15,'arc',0x8a4739,brick)
    const back=p.mass(34,30,56,54,24,'mill',0xba7752,shed)
    lights(p,back,2,true)
    passage(p,56,14,82,14,17.3,'belt',rust)
  },
  p=>{
    ropeMill(p,p.mass(0,0,29,25,45.7,'mill',0x934736,{trim:false,mural:false}))
    const arcade=p.mass(34,0,56,25,18.2,'arc',0xb08d67,{mural:false})
    crest(p,arcade,'river',teal)
    const bath=p.mass(0,30,30,54,42,'deco',0xc58b64,{cut:3.2,...brick})
    const capital=setback(p,bath,3.1,2.5,61,{cut:2.6})
    reeds(p,capital,teal)
    bell(p,capital)
    p.mass(30,30,44,54,15.2,'home',0x9a5143)
    p.mass(44,30,56,54,24,'home',0xb97357)
  },
  p=>{
    p.mass(0,0,18,22,24.8,'mill',0x854444)
    p.mass(0,22,18,54,32,'stack',0xaa654e)
    const shop=p.mass(23,0,56,31,6.4,'mill',0x9a4939,{round:2.2,roof:false,accent:teal.color})
    lights(p,shop,4,false,false,ochre)
    const stoke=p.mass(25,31,56,54,21,'mill',0x954636,shed)
    flue(p,stoke,33.5,39,57,1.67,ochre)
    flue(p,stoke,46.5,39,65,1.75,ochre)
    steamMain(p,stoke,33.5,39,46.5,39,teal)
    switchHouse(p,stoke,34.5,48.4,38.45,39,teal)
  },
  null,  // El dispatch and transfer yard
  p=>{
    const office=p.mass(0,0,30,27,59,'arc',0xad6649,brick)
    crest(p,office,'left')
    vault(p,office,14,14,11.1,18,4.2,teal)
    p.mass(30,0,56,27,17,'mill',0x764449)
    p.mass(0,32,19,54,23,'home',0x955049)
    p.mass(19,32,39,54,18,'home',0xb86346)
    p.mass(39,32,56,54,27,'arc',0xbe8662)
  },
  p=>{
    const base=p.mass(0,0,30,54,35,'deco',0xaa6e55,{cut:4.5})
    const crown=setback(p,base,2.5,8,83,{cut:3})
    reeds(p,crown,iron,cream,2,true)
    steps(p,crown,'right',brass)
    p.mass(36,0,56,16,23,'mill',0x876064)
    p.mass(36,16,56,36,25,'arc',0xa16c53)
    p.mass(36,36,56,54,31,'stack',0xb47752)
  }
]

const kilns = [
  p=>{
    p.mass(0,0,13,23,13,'home',0xa15d45)
    const club=p.mass(13,0,28,23,15,'home',0x774347)
    steps(p,club,'river',iron)
    p.mass(28,0,40,23,13.5,'home',0xc28b67)
    p.mass(40,0,56,23,18,'home',0xb06245)
    p.mass(0,30,19,54,22,'home',0xb5866b)
    p.mass(19,30,35,54,17.7,'home',0x94524c)
    const school=p.mass(40,30,56,54,29,'arc',0xb6815c,brick)
    crest(p,school,'right',rust)
  },
  p=>{
    const press=p.mass(1.45,1.33,32.55,30.7,12,'mill',0xc3875d,{roof:false,yaw:-.08})
    lights(p,press,3)
    p.mass(37,0,56,31,24,'arc',0xb8866b)
    const ovens=p.mass(0,36,25,54,16.5,'mill',0x9f503a,{...shed,trim:false})
    flue(p,ovens,15,46,73,2.31,rust)
    p.mass(31,36,56,54,36,'mill',0xb87056)
    passage(p,25,41,31,41,4.18,'belt',teal)
  },
  p=>{
    const ironworks=p.mass(0,0,32,33,102,'glass',0x526471,{cut:3.55,accent:rust.color})
    frame(p,ironworks,rust,brass)
    p.mass(6,4,21,16,110,'glass',ironworks.color,{base:102,cut:2.2,trim:false,accent:rust.color})
    p.mass(37,0,56,33,34,'stack',0xa9644c)
    const loft=p.mass(0,38,30,54,13,'mill',0x9a5040)
    crest(p,loft,'inland')
    p.mass(30,38,56,54,25.2,'mill',0x743e3f)
  },
  p=>{
    const can=p.mass(0,0,19,54,35,'mill',0x9e6650)
    crest(p,can,'river',teal)
    davit(p,can,8,27,1.42,iron)
    p.mass(25,0,56,20,56,'stack',0xc29067,{round:4.5})
    p.mass(25,25,39,54,17,'home',0xc79164)
    p.mass(39,25,56,54,31,'home',0x9c5a48)
    passage(p,19,11,25,11,13.31)
  },
  p=>{
    const office=exchange(p,0,0,33,38,103,0x8a4440,teal,3.1)
    bonnet(p,office,9,teal)
    p.mass(0,38,33,54,24,'mill',0xa66152)
    p.mass(39,0,56,23,42,'arc',0xaf8169)
    const shed2=p.mass(39,28,56,54,6,'mill',0x914c39,shed)
    lights(p,shed2,1,false,true,rust)
  },
  p=>{
    const slab=p.mass(0,0,56,27,36.8,'office',0xa26958,{cut:2,trim:false})
    const sun=setback(p,slab,5,4.5,118,{cut:5})
    reeds(p,sun,teal,zinc,2,true)
    p.mass(0,33,22,54,26,'mill',0xa95439)
    p.mass(22,33,37,54,34,'home',0x945150)
    p.mass(37,33,56,54,57,'suite',0xc58d6c)
    monitor(p,sun,28,13.5,11.5,35.1,Math.PI*.5,6.5,teal)
  },
  p=>{
    // The cut face follows the bridge approach across the last corner.
    p.mass(0,0,26,31,47,'mill',0x8c4a45)
    p.mass(0,31,26,54,22.5,'stack',0xb56c51)
    p.mass(32,0,56,19,27,'arc',0xb88062,brick)
    const bend=corner(p,32,24,56,54,14,69,'deco',0xc19374)
    reeds(p,bend,teal)
    vault(p,bend,42,36,10,16,3.6,copper)
  }
]

const annealing = [
  p=>{
    const yard=p.mass(0,0,33,24,12,'mill',0x94483b,shed)
    lights(p,yard,2,false,true,iron)
    p.mass(38,0,56,24,23,'home',0xa6664d)
    p.mass(0,30,20,54,28,'arc',0xac7d58)
    const ice=p.mass(20,30,56,54,36,'mill',0x78454d,{trim:false})
    davit(p,ice,35,42,.2,ochre)
    passage(p,56,41,82,41,12.53,'belt',ochre)
  },
  p=>{
    p.mass(0,0,26,21,17,'mill',0x914e40)
    p.mass(0,27,26,54,42,'mill',0x985040,{trim:false})
    const hall=p.mass(32,0,56,54,25,'deco',0xa66a4b,{...brick,round:4})
    const office=setback(p,hall,2.5,3.5,65,{round:3.5})
    reeds(p,office,patina,cream,2)
    steps(p,office,'right',teal)
  },
  p=>{
    p.mass(0,0,17,18,35,'stack',0x997364)
    p.mass(0,18,17,35,17,'home',0xba7751)
    p.mass(0,35,17,54,22,'home',0x894343)
    const terrace=corner(p,23,0,56,54,21,82,'suite',0xa56649,{kind:'brick'},1,-1)
    reeds(p,terrace,iron)
    const pent=p.mass(27,23,52,50,96,'suite',0xab684e,{base:82,kind:'brick',cut:4})
    terrace.roof=false
    reeds(p,pent,iron)
  },
  p=>{
    const bank=p.mass(0,0,36,36,117,'arc',0xa86b52,{cut:6.1,...brick})
    reeds(p,bank,teal,cream,2,true)
    courses(p,bank,[5,18,27],teal,cream)
    loggias(p,bank,'left',[5,8,11,14,16,19,22,25,28])
    steps(p,bank,'left')
    steps(p,bank,'right')
    vault(p,bank,18,18,13.7,22.1,4.37,teal)
    p.mass(42,0,56,36,24,'stack',0xa3755b)
    p.mass(0,41,26,54,9,'mill',0xa85b43)
    p.mass(26,41,56,54,31,'mill',0x864a41)
  },
  p=>{
    const work=p.mass(0,0,56,24,23,'mill',0x994934,{roof:false,accent:ochre.color})
    flue(p,work,11,11,89,2.35,cream)
    flue(p,work,40,11,97,2.5,cream)
    steamMain(p,work,11,11,40,11,rust)
    const tools=p.mass(0,31,23,54,11.5,'mill',0xa8573b,shed)
    lights(p,tools,2,false,true,ochre)
    p.mass(28,31,56,54,30,'arc',0x794344,brick)
    switchHouse(p,work,26.5,18.82,29.36,11,rust)
  },
  p=>{
    const common={kind:'brick',accent:teal.color}
    p.mass(0,0,21,23,48,'suite',0xbe8b61,common)
    p.mass(0,28,21,54,23,'arc',0xae694f,brick)
    const long=p.mass(27,0,56,54,59,'suite',0xb67a5d,{round:7,...common})
    const red=setback(p,long,2.2,6.4,136,{round:6.53})
    reeds(p,red,teal,cream,3)
    const fin=setback(p,red,2.16,8,154,{round:4})
    reeds(p,fin,teal,brass,1)
    finial(p,fin,7.43)
  },
  null   // Bridge approach
]

const boiler = [
  p=>{
    const flats=p.mass(0,0,27,31,42,'stack',0x904b46,{cut:2.5})
    steps(p,flats,'left',rust)
    const power=p.mass(34,1.5,54,29.5,11,'mill',0xb36a4b,{roof:false,yaw:.115})
    flue(p,power,45,20,52,2.28,copper)
    p.mass(0,36,21,54,15,'arc',0xb38362)
    p.mass(21,36,56,54,25,'mill',0x874a4a)
  },
  p=>{
    const hotel=p.mass(0,0,35,54,27,'office',0xbb8a68,{round:8})
    const tower=setback(p,hotel,4,9,75,{round:9})
    reeds(p,tower,rust,zinc,2)
    p.mass(40,0,56,19,22,'home',0xad6046)
    p.mass(40,19,56,36,27,'home',0x8d4944)
    p.mass(40,36,56,54,21,'home',0xbe875e)
  },
  p=>{
    const crane=p.mass(0,0,56,20,29,'mill',0x704550,{mural:false,trim:false})
    davit(p,crane,37,9,.41)
    const plan=p.mass(0,26,24,54,55,'arc',0xa15b46,brick)
    crest(p,plan,'inland')
    p.mass(31,26,56,54,73,'deco',0xad714b,brick)
    passage(p,24,42,31,42,29.6,'walk')
    passage(p,13,20,13,26,11.4,'belt',teal)
  },
  p=>{
    p.mass(0,0,17,19,27,'home',0x944d42)
    p.mass(0,19,17,54,51,'arc',0xb78150,brick)
    const office=p.mass(22,0,56,32,100,'deco',0x894644,{kind:'brick',cut:4.6,accent:iron.color})
    reeds(p,office,iron,cream,2,true)
    courses(p,office,[5,15,21],teal,brass)
    const exchangeTop=setback(p,office,2,2,119,{cut:4.6})
    reeds(p,exchangeTop,iron,cream,1)
    steps(p,exchangeTop,'river',patina)
    p.mass(22,37,56,54,28,'mill',0xae654e)
  },
  p=>{
    // A low notch intended for a fast run down the avenue to the lantern.
    const sheds=p.mass(0,0,21,54,15,'mill',0xa55b44,shed)
    lights(p,sheds,5,true,false,ochre)
    const boiler=p.mass(29,0,56,28,8,'mill',0x9b5143,shed)
    lights(p,boiler,1,false,true,rust)
    p.mass(29,34,56,54,34,'arc',0x854238,brick)
    passage(p,21,12,29,12,3.28,'walk')
  },
  p=>{
    const press=p.mass(0,0,56,28,37,'mill',0x975445,{cut:2.9})
    const top=setback(p,press,5.5,3,80,{cut:4.5})
    reeds(p,top,teal,cream,2,true)
    vault(p,top,22,14,10.5,22.5,3.85,iron,true)
    p.mass(0,34,28,54,42,'arc',0xae745c,brick)
    p.mass(33,34,56,54,16,'mill',0xbc8461)
  },
  p=>{
    const store=p.mass(0,0,56,34,31,'deco',0xc59378,{cut:5.5})
    const mast=setback(p,store,10.5,2.6,126,{cut:3})
    reeds(p,mast,iron,cream,2,true)
    const cap=setback(p,mast,5,4,153,{cut:2.25})
    reeds(p,cap,iron,brass,1)
    steps(p,cap,'river',copper)
    p.mass(0,39,22,54,38,'suite',0x9f604b)
    p.mass(22,39,36,54,23,'home',0xb87054)
    p.mass(36,39,56,54,49,'stack',0x975257)
    finial(p,cap,7.67,true)
  }
]

const ledger = [
  p=>{
    p.mass(0,0,21,28,17,'home',0xb96f54)
    p.mass(0,28,21,54,26,'home',0x8f4f4c)
    const post=p.mass(27,0,56,34,53,'deco',0x96503e,{...brick,cut:3})
    crest(p,post,'river',patina)
    p.mass(27,39,56,54,18,'mill',0xb27456)
  },
  p=>{
    const pumps=p.mass(0,0,25,54,11.2,'mill',0x954c3d,shed)
    lights(p,pumps,4,true,false,teal)
    const steam=p.mass(31,0,56,27,25,'mill',0xab5b3e,shed)
    flue(p,steam,37,11,74,2.06,teal)
    flue(p,steam,49,17,82,2.17,teal)
    steamMain(p,steam,37,11,49,17,patina)
    p.mass(31,32,56,54,39,'stack',0xa36755)
    switchHouse(p,steam,38.1,21.95,41.2,13.1,patina)
  },
  p=>{
    const lease=p.mass(0,0,35,34,121,'glass',0x596371,{cut:6.2})
    frame(p,lease,iron,patina)
    p.mass(6,9,21,27,136,'glass',lease.color,{base:121,round:6.14,trim:false})
    p.mass(40,0,56,34,21,'home',0x93493a)
    p.mass(0,39,27,54,35,'arc',0xac714d,brick)
    p.mass(27,39,56,54,46,'mill',0xb16d56)
  },
  p=>{
    const union=corner(p,0,0,35,54,19,104,'deco',0xb98963,brick)
    reeds(p,union,iron,cream,2,true)
    const cents=p.mass(3,15,21,49,114,'deco',union.color,{...brick,base:104,cut:2.5})
    reeds(p,cents,iron,cream,2)
    p.mass(40,0,56,26,21,'mill',0x98534b)
    p.mass(40,31,56,54,56,'suite',0xcc9e82)
  },
  mutual,
  null,  // Handball and pickup courts
  p=>{
    const east=p.mass(0,0,56,24,68,'suite',0xbc835e,{round:6.77,...brick})
    const crown=setback(p,east,7.25,2.1,128,{round:8})
    reeds(p,crown,rust,cream,2)
    steps(p,crown,'river',iron)
    p.mass(0,30,17,54,27,'home',0x8e4a44)
    p.mass(17,30,32,54,32,'home',0xb67557)
    p.mass(37,30,56,54,55,'arc',0xa7624c,brick)
    promenade(p,crown)
  }
]

const garden = [
  p=>{
    const roof=p.mass(0,0,56,25,45,'mill',0x99594c,{round:5})
    vault(p,roof,37,13,10.1,21.2,3.87,patina,true)
    p.mass(0,31,19,54,18,'home',0xb97e61)
    p.mass(19,31,35,54,22,'home',0x864442)
    const arcade=p.mass(41,31,56,54,28,'arc',0xb78a6b)
    crest(p,arcade,'right')
  },
  p=>{
    const mill=p.mass(0,0,25,32,23,'mill',0xb27e55,{...shed,accent:teal.color})
    flue(p,mill,11,12,53,1.73,patina)
    p.mass(31,0,56,32,18,'arc',0xbe936d)
    const glass=p.mass(0,38,31,54,10,'mill',0xb57857,shed)
    lights(p,glass,2,false,true,patina)
    p.mass(36,38,56,54,17,'home',0xc88e65)
  },
  p=>{
    const flats=p.mass(0,0,30,54,37,'stack',0xac6045,{cut:3})
    const high=setback(p,flats,3,7,87,{cut:2})
    loggias(p,high,'left',[2,4,7,10,13],false)
    p.mass(36,0,56,24,24,'arc',0xac6f50,brick)
    p.mass(36,29,56,54,38,'mill',0x985045)
    passage(p,30,16,36,16,9.6)
  },
  p=>{
    p.mass(0,0,21,19,21,'home',0xb3735f)
    p.mass(0,19,21,36,24,'home',0x8a4942)
    p.mass(0,36,21,54,34,'stack',0xaa583c)
    const hotel=p.mass(27,0,56,54,48,'suite',0xa55e45,{cut:4,...brick})
    const high=setback(p,hotel,1.9,8.25,135,{cut:5.8})
    reeds(p,high,iron,brass,3,true)
    loggias(p,high,'right',[4,7,10,15,18,21],false)
  },
  registry,
  p=>{
    const office=corner(p,0,0,37,54,23,160,'office',0x826660,{},-1)
    reeds(p,office,copper,zinc,2,true)
    const second=corner(p,4,4,33,50,19,173,'office',office.color,{base:160},-1)
    reeds(p,second,teal,zinc,2)
    p.mass(42,0,56,27,26,'mill',0xa4563c)
    p.mass(42,32,56,54,52,'deco',0xbe8a68)
    monitor(p,second,20,21.5,16.4,28,0,13.7,patina)
  },
  p=>{
    const pink=p.mass(0,0,30,29,143,'suite',0xb77466,{cut:4.3})
    reeds(p,pink,iron,cream,2,true)
    steps(p,pink,'river',copper)
    p.mass(35,0,56,29,47,'stack',0x9c5244)
    const old=p.mass(0,35,37,54,34,'mill',0x8b4344)
    crest(p,old,'inland')
    p.mass(37,35,56,54,26,'home',0xab6c55)
    monitor(p,pink,15,14.5,12.3,22.51,Math.PI*.25,7.7,copper)
  }
]

const cooperage = [
  p=>{
    p.mass(0,0,14,26,16,'home',0xb97259)
    p.mass(14,0,31,26,21,'home',0xc38560)
    p.mass(36,0,56,26,28,'arc',0x975a48,brick)
    p.mass(0,32,29,54,35,'stack',0x9b5544)
    const store=p.mass(29,32,56,54,11,'mill',0xb16c50)
    crest(p,store,'right',patina)
  },
  null,  // Allotments
  p=>{
    p.mass(0,0,19,26,27,'home',0xb5765a)
    const tele=p.mass(24,0,56,26,73,'deco',0xc48161,{...brick,round:5})
    reeds(p,tele,teal,cream,3)
    loggias(p,tele,'river',[4,6,11,17,21])
    p.mass(0,32,33,54,41,'arc',0x8e4a40,brick)
    p.mass(33,32,56,54,24,'home',0xa76147)
  },
  p=>{
    const office=exchange(p,0,0,31,54,99,0xa76349,iron,3.8)
    p.mass(37,0,56,24,26,'home',0xb5745e)
    const goods=p.mass(37,29,56,54,49,'mill',0x92453b,{trim:false})
    davit(p,goods,44,37,-.81,patina)
    passage(p,56,40,82,40,25.72,'gallery',iron)
    crest(p,office,'left',teal)
  },
  p=>{
    p.mass(0,0,26,23,29,'mill',0xa75c4c)
    const va=p.mass(0,28,26,54,63,'arc',0x914435,{...brick,trim:false})
    crest(p,va,'inland')
    const tall=p.mass(31,0,56,54,114,'suite',0xbe8967,{round:6.75})
    reeds(p,tall,teal,cream,2,true)
  },
  p=>{
    const co=p.mass(0,0,56,33,42,'deco',0xc49872,{cut:5})
    const top=setback(p,co,8,3.4,122,{cut:4})
    reeds(p,top,teal,cream,2,true)
    const cup=setback(p,top,7,3.12,134)
    bonnet(p,cup,6.7,teal)
    p.mass(0,39,28,54,28,'arc',0x9a5044,brick)
    p.mass(28,39,56,54,38,'stack',0xa45d4b)
  },
  p=>{
    const steel=p.mass(0,0,37,54,164,'glass',0x4b5966,{cut:7.2})
    frame(p,steel,iron,brass)
    sail(p,steel)
    p.mass(42,0,56,21,36,'stack',0xa66a56)
    p.mass(42,21,56,54,41,'mill',0xb67951)
  }
]

const bindery = [
  p=>{
    p.mass(0,0,22,24,25,'home',0x9c5347)
    p.mass(0,24,22,39,14,'home',0xb87758)
    p.mass(0,39,22,54,19,'home',0x87433c)
    p.mass(28,0,56,24,32,'stack',0xb56e50)
    p.mass(28,29,44,54,22,'arc',0xbe8f73,brick)
    p.mass(44,29,56,54,19,'home',0x884342)
  },
  p=>{
    const flats=p.mass(0,0,56,24,33,'suite',0xba8d67,{round:3.6,...brick})
    const top=setback(p,flats,6,2.75,68,{round:5})
    loggias(p,top,'inland',[2,4,6,8],false)
    p.mass(0,30,17,54,25,'home',0xa2634b)
    p.mass(17,30,38,54,18,'home',0xbc775e)
    p.mass(38,30,56,54,28,'home',0x97504a)
  },
  p=>{
    const linen=p.mass(0,0,25,54,21.6,'mill',0xb6724c,shed)
    lights(p,linen,4,true)
    p.mass(31,0,56,24,25,'arc',0x874941,brick)
    p.mass(31,30,43,54,18,'home',0xb2684a)
    p.mass(43,30,56,54,21,'home',0xc18c6b)
  },
  p=>{
    const paper=p.mass(0,0,56,26,104,'office',0x95695a,{cut:5.2})
    reeds(p,paper,teal,zinc,3,true)
    p.mass(6,5,22,20,117,'office',paper.color,{base:104,cut:2,trim:false})
    p.mass(26,5,50,20,112,'office',paper.color,{base:104,cut:3,trim:false})
    p.mass(0,31,22,54,29,'stack',0xb87555)
    p.mass(22,31,38,54,26,'home',0x9c5147)
    p.mass(38,31,56,54,32,'home',0xc38f6c)
  },
  p=>{
    const lo=corner(p,0,0,37,54,23,112,'arc',0xa15c45,brick,-1,-1)
    reeds(p,lo,teal,cream,2,true)
    vault(p,lo,18,40,14,17.8,4.33,copper,true)
    p.mass(42,0,56,31,32,'mill',0xa9614b)
    p.mass(42,36,56,54,26,'home',0xbd855e)
  },
  p=>{
    const high=exchange(p,0,0,30,36,151,0xb67650,copper,3.3)
    p.mass(35,0,56,36,59,'suite',0xb28167)
    p.mass(0,42,30,54,28,'arc',0x934b3f,brick)
    p.mass(30,42,56,54,41,'mill',0xb0654b)
    crest(p,high,'inland',teal)
  },
  p=>{
    const cote=p.mass(0,0,56,34,52,'deco',0x985142,{...brick,cut:4.5})
    const top=setback(p,cote,6.5,2.78,128,{cut:4.25})
    reeds(p,top,iron,cream,3,true)
    const head=setback(p,top,6.2,2.7,172,{cut:5.2})
    reeds(p,head,iron,brass,2,true)
    steps(p,head,'river',brass)
    p.mass(0,40,18,54,26,'home',0xb77956)
    p.mass(18,40,39,54,32,'stack',0xae624a)
    p.mass(39,40,56,54,44,'arc',0xc2895b,brick)
  }
]

const streets=[quay,transfer,kilns,annealing,boiler,ledger,garden,cooperage,bindery]

export function slip(p) {
  streets[p.n+1]?.[p.k+11]?.(p)
}
