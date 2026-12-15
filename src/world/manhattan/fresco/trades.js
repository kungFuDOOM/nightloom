import {pens} from './pens.js'

const tar='#2d283b',ivory='#ffeac2',oat='#d8bb83',oxide='#b04935',red='#df6042',mint='#91ceae',
  green='#32595a',navy='#364261',grey='#9c7f6d',yellow='#f2ae50',chalk='#fff6df'

export function canvas(c) {
  const {type,path,line,turn}=pens(c)
  type(ivory,'A. BELL & SONS',3,2,141,12,1.92)
  path(green,'M3 19H145V91L7 113')
  turn(8,49,-.122)
  type(tar,'CANVAS',2,3,130,37,1.3)
  type(chalk,'CANVAS',0,0,130,37,1.3)
  type(oat,'DUCK   SAILS   BUNTING',0,42,131,12)
  c.restore()
  line(oxide,4,'M4 117L145 94')
  for(let i=0;i<8;i++){
    turn(10+i*18,22+3*Math.sin(i*.65),.32-i*.056)
    path(i%2?red:ivory,'M-7 0H7L2 11')
    c.restore()
  }
  type(oxide,'CUT TO',5,126,98,29)
  type(ivory,'CUT TO',3,124,98,29)
  type(ivory,'SIZE',107,123,37,30,1.42)
  line(ivory,1.8,'M3 159H143')
}

export function flour(c) {
  const {slab,ring,type,write,daub,arc,line,star,path}=pens(c)
  slab(oxide,1,1,146,162)
  ring(ivory,4,4,140,156,1.7)
  type(ivory,'PRAIRIE',11,11,126,20,3)
  daub(yellow,74,73,35)
  arc(ivory,74,73,38,1.35)
  path(tar,'M64 97L68 65L73 57L81 68L86 102M50 90Q75 79 99 90L96 99L71 108L52 100')
  line(tar,4,'M73 65L88 41M73 65L48 55M73 65L95 78M73 65L59 84')
  path(tar,'M81 55L90 41L96 46M86 71L98 75L92 82M64 79L56 85L51 82M60 55L47 53L49 46')
  path(chalk,'M68 85L70 68H74V87M65 99L84 93L76 98')
  for(const x of [21,126])star(ivory,x,73,13,.66)
  type(tar,'FLOUR',11,117,130,26,1.36)
  type(chalk,'FLOUR',9,115,130,26,1.36)
  write(ivory,'SPRING WHEAT',19,146,111,8,2,4)
}

export function eye(c) {
  const {path,line,daub,type,arc,write}=pens(c)
  type(green,'BIG EYE',6,4,137,40,1.4,.06)
  type(chalk,'BIG EYE',4,2,137,40,1.4,.06)
  path(navy,'M2 78Q35 33 108 66L137 47L131 72L144 90L111 81L74 111L77 100Q27 111 2 78')
  path(mint,'M8 75Q42 38 104 69L71 64L52 72L71 66L108 73L83 79L104 78L73 94L60 93L41 99L17 86L30 87L17 76')
  daub(ivory,43,73,22)
  arc(navy,43,73,22,2.3)
  daub(oxide,43,73,17)
  daub(tar,43,73,12)
  daub(chalk,47,68,4)
  line(green,3,'M8 111H141M7 144H140')
  type(chalk,'COD LIVER OIL',3,115,142,25,1)
  write(oat,'A SPOON A DAY',26,150,99,9,1.84)
}

export function lift(c) {
  const {path,ring,slab,type,write}=pens(c)
  slab('#f5dab1ad',2,1,143,161)
  ring(tar,4,4,139,155,2)
  type(tar,'TURNBULL',8,10,130,19,2.7)
  for(const [x,y] of [[43,42],[105,85]]){
    path(oxide,'M'+x+' '+y+'l-33 15v-9l33-15l33 15v9Z')
  }
  type(tar,'LIFT',10,62,126,42,1.45)
  slab(oxide,8,110,131,26)
  type(ivory,'FREIGHT CO.',11,115,126,16,1.8)
  write(tar,'BONDED STORAGE',11,140,125,12,1.96)
}

export function hose(c) {
  const {path,type,turn,line,daub}=pens(c)
  path(navy,'M8 8L142 1L145 136L1 159')
  path(oxide,'M6 8L141 1L142 42L4 45')
  type(ivory,'MELTON',11,11,123,26,2.18)
  turn(7,72,-.1)
  daub(ivory,57,9,34)
  path(red,'M34-17L53-22L61 12L41 28L32 25L45 11M63-21L80-18L85 15L63 31L54 25L70 10')
  path(tar,'M35-9L38-2L53-6L55-13M65-14L67-6L82-3L80-12')
  type(oat,'SILK',96,-6,35,15)
  type(oat,'RAYON',90,12,42,9)
  line(ivory,1.18,'M94-11H132M92 25H131')
  type(red,'HOSIERY',2,46,128,27)
  type(chalk,'HOSIERY',0,44,128,27)
  c.restore()
}

export function assay(c) {
  const {ring,type,path,write,line}=pens(c)
  ring(yellow,4,4,140,156,3)
  ring(ivory,8,8,132,148)
  write(chalk,'LISTER',15,15,119,16,1.53,7)
  type(oat,'ASSAYERS',13,37,122,23)
  path(yellow,'M75 65L82 84L106 81L77 88L76 108L89 112H56L70 108L71 88L42 81L66 84')
  path(ivory,'M24 99H51Q39 115 24 99M96 99H125Q111 115 96 99')
  line(oat,1.44,'M24 98L38 80L51 98M96 98L111 80L125 98M39 80H110')
  type(chalk,'GOLD',14,119,120,20,2.02)
  write(oat,'SILVER',18,144,112,8,1.67,8)
}

export function rent(c) {
  const {type,slab,write,ring}=pens(c)
  slab(ivory,4,3,139,156)
  slab(tar,5,4,136,34)
  type(chalk,'LOFTS',11,7,125,27,2.4)
  type(oxide,'TO',6,41,31,17)
  type(oxide,'LET',39,41,100,38,1)
  type(tar,'BY',7,60,29,17)
  slab(tar,10,83,127,2)
  type(tar,'MERRILL',11,89,126,17,2.2)
  write(oxide,'WO 4-2201',14,111,120,19,2.11)
  ring(tar,9,138,129,17,1.72)
  type(tar,'FREIGHT LIFT',14,142,118,9,2.6)
}

export function steps(c) {
  const {path,daub,turn,type,write,arc}=pens(c)
  daub(tar,75,83,70)
  arc(ivory,75,83,68,2)
  daub(oxide,75,83,57)
  path(ivory,'M26 8H47L76 71L95 72L103 66Q116 69 105 77Q89 84 65 88L59 79M108 8L99 43L109 57L124 61L121 65L93 65L83 51L80 11')
  path(tar,'M49 54L66 49L75 69L96 70L110 66L106 78L70 89L68 97L55 96L57 86M85 28L104 30L100 49L110 56L124 58L124 65L91 64L84 61L78 64L75 52')
  turn(6,97,-.125)
  type(tar,'DANCE',2,2,129,34,1.78,.1)
  type(chalk,'DANCE',0,0,129,34,1.78,.1)
  c.restore()
  write(chalk,'FIRST LESSON',18,138,112,9,2.2)
  type(oat,'FREE',45,150,56,12,4)
}

export function keys(c) {
  const {path,type,write,slab}=pens(c)
  type(ivory,'MARLOW',4,4,140,29,1.58)
  path(tar,'M8 39L139 37L145 77L11 91')
  c.save()
  c.transform(1,-.105,.047,1,10,50)
  for(let i=0;i<16;i++)slab(ivory,i*8,0,7.2,35)
  for(let i=0;i<16;i++)if(i%7!==2 && i%7!==6)slab(tar,i*8+5,0,5,22)
  c.restore()
  type(tar,'PIANOS',6,94,138,43,1.66)
  type(chalk,'PIANOS',3,91,138,43,1.66)
  write(oat,'TUNING   REPAIR',8,143,130,13,2.16)
}

export function wax(c) {
  const {path,daub,arc,star,type,write,turn}=pens(c)
  daub(tar,75,64,62)
  for(let i=0;i<6;i++)arc(i%2?navy:grey,75,64,33+i*5,1.24)
  daub(red,75,64,26)
  daub(tar,75,64,4)
  path('#ffddae69','M78 88L106 112L89 119M75 34L43 14L62 6M100 54L126 35L129 42')
  for(let j=0;j<3;j++)star(chalk,53+j*22,35+(j%2?-13:1),10.5)
  turn(5,88,-.09)
  type(red,'STAR',2,3,134,32,2.2,.12)
  type(ivory,'STAR',0,0,134,32,2.2,.12)
  type(chalk,'RECORDS',0,37,134,20,2.23,.15)
  c.restore()
  write(yellow,'SHELLAC TO WAX',10,149,127,10,2.44)
}

export function time(c) {
  const {arc,turn,slab,type,write,path}=pens(c)
  arc(oat,74,58,53.8,6)
  for(let i=0;i<12;i++){
    turn(74,58,i*Math.PI/6)
    slab(chalk,-2,-48,4,11)
    c.restore()
  }
  path(chalk,'M39 39L74 54L111 42L75 65')
  type(oxide,'ON TIME',5,105,141,30)
  type(chalk,'ON TIME',2,102,141,30)
  write(ivory,'WATCH REPAIRS',8,139,130,16,1.87)
}

export function cable(c) {
  const {write,type,slab,turn,path}=pens(c)
  slab(green,3,2,143,158)
  type(chalk,'DOWD',7,7,133,31,3)
  path(yellow,'M39 43H101L54 85L111 61L92 122L118 92L128 62L111 75L97 105L56 121L70 91L22 120')
  turn(9,56,-.08)
  type(tar,'CABLE',1,4,127,42,2.33)
  type(ivory,'CABLE',0,0,126,42,2.33)
  c.restore()
  type(chalk,'ELECTRIC',10,114,128,21,3)
  write(ivory,'POWER  AND  LIGHT',9,141,129,10,1.89)
}
