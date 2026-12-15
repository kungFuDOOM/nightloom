// Each palette starts with the enamel, paint and shop trim. The last two
// entries describe the projecting hood and the brightness of the lettering.
export const signs = [
  ['#203651','#f3d593','#30777c','box',.32],
  ['#e8c880','#b13f37','#426655','fold',.05],
  ['#f5d9aa','#57324b','#80374d','marquee',.91],
  ['#903741','#fbdea9','#652f42','fold',.1],
  ['#404568','#f9caaa','#45686c','fold',.08],
  ['#334d6a','#f87c6e','#b0b4b6','box',.66],
  ['#ecd9ba','#267066','#30766a','box',.42],
  ['#a95843','#fbdfa8','#633a42','fold',.08],
  ['#a34139','#ffd479','#714249','box',.45,'RADIO  &  TV'],
  ['#55314c','#ef977a','#533744','flat',.24,'H O T E L'],
  ['#364962','#9cdbd9','#376270','flat',.25,'BATH   HOUSE'],
  ['#d1cdc1','#395c70','#4e6c7d','fold',0,'FISH  MARKET'],
  ['#964b3a','#ffe5b7','#3c5059','fold',.06,'DELI • GROCERY'],
  ['#376457','#efceb0','#474b4b','fold',0,'PANADERÍA'],
  ['#443448','#efbd80','#6c5351','flat',.08,'WATCH REPAIR'],
  ['#d8d1bf','#457398','#46647a','box',.39,'WASH & FOLD'],
  ['#935142','#eed8b7','#4d4552','flat',0,'QUICK  PRINT'],
  ['#ded4b5','#a23a39','#7c3c43','box',.15,'PRIME  MEATS'],
  ['#4c495a','#e6bc87','#514456','flat',0,'SHOE REPAIR'],
  ['#2d4758','#ee9971','#673848','fold',.06,'RECORDS'],
  ['#22494f','#ffefbd','#3e7469','flat',.73],
  ['#304768','#ffedbe','#2c5474','fold',.34]
]

function nightOwl(c) {
  const tubing=new Path2D(
    'M173 49C174 24 203 17 207 21L184 77M207 21C210 37 210 70 226 76Q234 19 262 13'+
    'M261 44C240 86 259 83 279 55M267 30L268 28'+
    'M304 50C282 26 260 89 289 72Q298 66 306 48C299 69 298 101 270 99Q257 92 288 83Q308 76 321 59'+
    'M320 75Q327 55 337 33Q350 9 353 24Q355 34 327 52Q348 38 347 52C337 87 357 76 370 55'+
    'M381 29C373 46 344 97 388 63M357 47L399 41'+
    'M449 23C426 12 394 70 418 75C449 83 476 14 445 24Q433 30 438 39'+
    'M473 42C447 91 474 84 487 43C471 99 506 72 507 41Q499 50 511 58L516 55'+
    'M516 55C538 38 549 0 535 16C520 29 491 101 545 65')
  c.save()
  c.lineCap=c.lineJoin='round'
  c.lineWidth=7.4
  c.translate(2,4)
  c.strokeStyle='#291c37'
  c.stroke(tubing)
  c.translate(-2,-4)
  c.strokeStyle='#ffebb5'
  c.stroke(tubing)
  c.restore()
}

export function lettering(d, i) {
  const {rect,poly,disc,line,text,path,fade,random} = d
  const [base,ink,trim,,,name] = signs[i]
  const cream='#ffebb5', dark='#291c37'
  const rule=(x,y,w,h=2,col=ink)=>rect(col,x,y,w,h)
  function mark(str,x,y,w,h,style='900',color=ink) {
    text(dark+'8e',str,x+3,y+4,w,h,style,1)
    text(color,str,x,y,w,h,style,1)
  }
  rect(base,0,0,1000,112)
  switch (i) {
    case 0: // two leaning cues and the lucky eight
      for(const x of [47,953]) {
        disc(trim,x,56,38)
        disc('#14192a',x-1,54,34)
        disc('#f1dbc3',x+4,49,20)
        text(dark,'8',x+4,49,22,25)
      }
      for(const x of [105,629]){
        poly(ink,x,35,x+265,80,x+265,84,x,44)
        poly(trim,x,76,x+265,30,x+265,39,x,80)
      }
      mark('POOL',500,55,263,73,'900',cream)
      for(const [x,s] of [[226,'BILLIARDS'],[776,'SNOOKER']]){
        rect(base,x-95,37,190,41)
        text('#8dd0bf',s,x,57,172,29,'bold serif')
      }
      break
    case 1:
      for(const x of [53,785]){
        for(const y of [20,90]) rule(x,y,164,4,trim)
        text(trim,x===53?'HEROES':'HOT FOOD',x+82,57,163,30,'bold')
      }
      mark('JANUARY',410,53,321,60,'italic 900')
      mark('DELI',677,53,168,61,'900',trim)
      break
    case 2:
      for(const y of [9,97]){
        rule(0,y,1000,6,trim)
        for(let x=6;x<1000;x+=16) disc('#fff8d0',x,y+3,3)
      }
      for(const x of [19,660]){
        for(let y=28;y<90;y+=14) rule(x,y,321,1,'#ac7e75')
        text(ink,x===19?'THE  LAST  LANTERN':'MATINEE   2   4   6   8',x+160,55,284,26)
      }
      // Art deco marquee, crescent and cut-away A.
      rect(ink,354,0,292,112)
      for(const x of [352,643]) rule(x,0,5,112,'#e49158')
      disc(cream,397,56,32)
      disc(ink,410,49,30)
      path(cream,'M438 24H452V75H472V87H438Z M476 24H490V56Q490 68 501 68T512 56V24H526V57Q526 81 501 81T476 57Z M533 87V24H542L563 56V24H577V87H570L547 55V87Z M582 87L601 24H614L634 87H619L607 43L596 87Z M602 71H612V81H602Z')
      break
    case 3:
      for (const y of [10,101]) rule(20,y,960)
      text(ink,'NEW',121,57,126,29,'bold serif')
      text(ink,'USED',895,57,117,29,'bold serif')
      mark('PAGE',340,56,232,59,'bold serif')
      mark('BOOKS',666,56,225,59,'bold serif')
      path(ink,'M470 34L489 39L499 48L510 39L529 34V71L512 72L499 81L486 72L470 71Z')
      rule(498,49,2,32,base)
      break
    case 4:
      for(const x of [100,900]) for(let j=0;j<12;j++){
        const a=j*Math.PI/6
        disc(j%2?'#d77872':ink,x+Math.cos(a)*25,56+Math.sin(a)*25,14,6,a)
      }
      mark('Marisol',341,51,313,60,'italic bold serif')
      text('#b1cdb9','F L O W E R S',688,61,285,37)
      break
    case 5:
      for(let j=0;j<3;j++) for(const x of [0,847]) rule(x,43+11*j,153,4,'#b4d3d7')
      // Tubes with a hot inner stroke and a shifted paint shadow.
      nightOwl(d.c)
      text(ink,'D I N E R',695,56,259,52,'900',5)
      text('#fff2bc','D I N E R',695,56,259,52)
      break
    case 6:
      for(const x of [96,904]) {
        rule(x-9,16,18,80,trim)
        rule(x-23,41,46,30,trim)
      }
      text(ink,'T U R N E R',318,55,288,63)
      text(ink,'PHARMACY',673,55,317,63)
      break
    case 7:
      for(const x of [61,939]){
        disc(ink,x,56,39)
        disc(base,x,56,34)
        line(ink,5,x-8,72,x,56,x-14,32)
        for(let j=0;j<12;j++) disc(ink,x+28*Math.cos(j*.524),56+28*Math.sin(j*.524),1.8)
      }
      mark('Five to Seven',366,55,425,61,'italic bold serif')
      text(cream,'C O F F E E',760,62,223,31)
      break
    case 20:
      for(const y of [7,103])rule(16,y,968,2,'#e9a95d')
      for(const x of [58,942]){
        disc('#318971',x+16,42,34,12,-.73)
        disc('#79bc8a',x-17,32,25,9,.64)
        disc('#e8b548',x,62,30,34,.72)
        disc(cream,x,62,26,29,.72)
        disc('#f4655e',x,62,22,25,.72)
        for(let j=0;j<8;j++)disc('#ffc968',x+11*Math.cos(.785*j),62+13*Math.sin(.785*j),2.3)
      }
      mark('Guayaba',311,58,387,68,'italic bold serif')
      mark('y',551,62,38,46,'italic bold serif','#ffd367')
      mark('Queso',749,55,286,63,'italic bold serif','#ff9883')
      break
    case 21:
      for(const x of [65,935]){
        disc('#ce6943',x,61,43,34)
        disc('#ea994d',x,53,43,32)
        for(let j=0;j<21;j++){
          const a=j*2.41
          disc(j%3===0?dark:ink,x+Math.cos(a)*31,53+Math.sin(a)*23,4,2,a)
        }
        disc('#8b4942',x,54,16,13)
        disc(base,x,57,14,11)
      }
      for(const x of [135,694]){
        for(const y of [26,85])rule(x,y,166,4,'#cb5544')
        text(cream,x<200?'HAND ROLLED':'FRESH LOX',x+83,57,164,25,'bold serif')
      }
      mark('BAGELS',500,55,346,71)
      break
    default:
      if(i%2){
        for(const x of [0,901])for(let j=0;j<3;j++) rule(x+j*35,0,23,112,ink)
      }else for(const y of [11,98]) rule(31,y,938,3)
      text(ink,name,500,55,Math.min(733,66*name.length),60,
        i%3===1?'bold serif':i%4===0?'italic 900':'900',2)
  }
  // Bleached fabric, fold lines and a fine seam of accumulated dirt.
  rect(fade(0,0,4,112,'#1e193444','#f4d09809','#ffedbc19','#27132b24'),0,0,1000,112)
  for(let x=181;x<1000;x+=209){
    rule(x,0,1.5,112,'#1e163c33')
    rule(x+2,0,1,112,'#ffe2cc55')
  }
  for(let j=0;j<140;j++){
    const x=1000*random(), y=random()<.5?8*random():112-15*random()
    rule(x,y,random()*12,.5+random()*2,random()<.4?'#f4dcc85a':'#2e213639')
  }
  for(let j=0;j<23;j++){
    const x=1000*random(),y=random()<.64?112:0
    const h=(y?-1:1)*(12+random()*48)
    for(let k=0;k<6;k++){
      const u=x+30*random()
      poly(k%3?'#3821330f':'#ffecb918',u,y,u+random()*11,y,u-3,y+h*random())
    }
  }
}
