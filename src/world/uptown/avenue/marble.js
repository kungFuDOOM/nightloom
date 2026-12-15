import { bill } from './press.js'
import { strip, fascia, tube, brass, metal, ox, rose, pink, honey, cherry, pearl } from './signs.js'

function beacon(front) {
  const f=front(120.215,171.215,Math.PI/4)
  // Hotel letters hang over the chamfer. The stone belts between the
  // suites pass in front like the retaining bands on a porcelain sign.
  f.art(0,-8.82,4.16,36.11,.278,bill.marble,1.48)
  f.draw(428,b=>{
    for(const s of [-1,1]){
      b.box(s*2.124,9.28,.177,.192,36.44,.26,metal)
      strip(b,s*2.124,-8.9,.119,36.36,.323,cherry)
      strip(b,s*2.325,-8.89,.079,36.35,.338,pearl)
      const x=s*2.153
      // Swept ruby tracers terminate in a seven-point fan.
      strip(b,x,26,.143,100.5,.346,cherry)
      strip(b,x+s*.214,27,.072,74.5,.357,honey)
      tube(b,x,27.29,0,34.76,.091,.348,rose)
      tube(b,x+s*.196,28.1,0,36.63,.087,.337,cherry)
      for(let i=0;i<3;i++){
        const w=1.93-.52*i,top=130.6+1.37*i
        tube(b,s*.07,121,s*w,top,.194,.316,i?rose:cherry)
        tube(b,s*w,top,0,134.3,.089,.312,honey)
      }
    }
    strip(b,0,93.6,.109,40.7,.271,rose)
    for(const y of [5.07,41.37,77.67,113.97]){
      strip(b,0,y-.284,4.48,.123,.622,honey)
    }
    for(let j=-4;j<=4;j++){
      const y=26.65-.325*Math.abs(j)
      strip(b,j*.465,y,.173,.383,.318,pearl)
    }
  })
  f.draw(106,b=>{
    for(let i=-1;i<=1;i+=2)for(let j=0;j<35;j++){
      const x=i*1.91,y=-8.2+j*.977
      strip(b,x,y,.146,.125,.314,j%7?pearl:pink)
    }
  })
}

function tea(front) {
  const east=front(122,160.5,Math.PI/2)
  east.draw(280,b=>{
    // Existing French doors and bedroom balconies sit between the ribs.
    for(const x of [-8.61,-5.358,5.358,8.61]){
      strip(b,x,-7.75,.143,141.5,.331,Math.abs(x)<6?rose:cherry)
      strip(b,x+.121,-7.75,.048,97,.324,honey)
    }
    for(const y of [-9.8,8.7,59.52,117.6]){
      strip(b,0,y-.17,17.9,.114,y<0?.679:.371,cherry)
      strip(b,0,y,17.9,.057,y<0?.666:.37,honey)
    }
    for(const j of [3,11,17,25,29,37]){
      const y=-9.45+3.63*j
      strip(b,0,y+.813,9.964,.066,1.317,honey)
    }
    fascia(b,0,-14.58,10.8,3.41,.344,ox,rose)
    for(const x of [-8.71,8.71]){
      strip(b,x,-18.63,.09,7.84,.298,cherry)
    }
  })
  east.art(0,-14.391,10.49,3.05,.361,bill.tea,1.27)
  const south=front(107.5,173)
  south.draw(329,b=>{
    for(const x of [4.68,10.62]){
      strip(b,x,-7.79,.143,140.35,.338,cherry)
      strip(b,x-.186,-7.69,.073,99.3,.33,honey)
    }
    strip(b,3.2,-10.05,15.6,.14,.667,cherry)
    strip(b,3.2,-9.74,15.6,.085,.668,pearl)
    strip(b,0,-15.417,20.5,.095,.273,cherry)
    for(let j=0;j<4;j++){
      strip(b,4.38+j*.218,-14.86,.109,3.92-j*.208,.37,j%2?honey:rose)
    }
  })
  // The opposite corner is the small entrance to the supper club.
  const club=front(120.215,149.785,Math.PI*.75)
  club.draw(220,b=>{
    fascia(b,0,-14.95,4.767,2.47,.346,ox,cherry)
    for(const s of [-1,1]){
      strip(b,s*2.15,-8.74,.15,35.5,.331,cherry)
      tube(b,s*2.15,25.12,0,30.41,.127,.307,rose)
    }
  })
  club.art(0,-14.811,4.467,2.18,.36,bill.rose,1.37)
}

function club(front) {
  const east=front(122,132,Math.PI/2)
  // The long vacant mill wall carries the bill for tonight's late sets.
  east.draw(292,b=>{
    fascia(b,.34,-12.47,17.82,18.53,.278,metal,cherry)
    for(const y of [-12.69,6.16]){
      b.box(.34,y,.163,18.85,.248,.314,brass)
      strip(b,.34,y+.01,18.85,.081,.334,honey)
    }
    strip(b,.34,-13,18.77,.144,.317,pink)
    for(const side of [-1,1]){
      const x=.34+side*9.3
      b.box(x,-3.18,.176,.46,19.98,.225,ox)
      strip(b,x,-13.12,.147,20.1,.304,rose)
      strip(b,x+side*.146,-10.87,.056,18.43,.307,honey)
      tube(b,x,7.05,.34,10.34,.234,.248,cherry)
      tube(b,x,7.63,.34,11.21,.063,.253,pearl)
    }
    for(let j=-3;j<=3;j++){
      const h=6-.63*Math.abs(j)
      strip(b,.34+j*.66,6.75,.302,h,.244,j%2?rose:cherry)
      strip(b,.34+j*.66,6.86,.126,h*.89,.251,honey)
    }
    strip(b,0,-14.66,25.57,.171,.32,cherry)
    strip(b,0,-14.365,25.57,.097,.316,honey)
    for(const x of [-12.45,12.45]){
      strip(b,x,-14.66,.207,12.13,.329,cherry)
      strip(b,x*.982,-14.35,.101,9.34,.342,pink)
    }
  })
  east.art(.34,-12.27,17.48,18.12,.303,bill.record,1.22)
  east.draw(125,b=>{
    for(let i=-19;i<20;i++) {
      const x=.34+i*.459
      strip(b,x,-12.969,.104,.104,.323,i%5?pearl:pink)
      strip(b,x,6.627,.14,.151,.296,i%4?honey:cherry)
    }
  })
  const f=front(122,145)
  f.draw(193,b=>{
    strip(b,-7.9,-14.66,16,.17,.315,cherry)
    strip(b,-7.9,-14.36,16,.098,.323,honey)
    for(let j=1;j<4;j++){
      tube(b,-3.3*j,-13.11,-3.3*j+1.85,-11.82,.18,.275,cherry)
      tube(b,-3.3*j,-10.53,-3.3*j+1.85,-11.82,.18,.275,cherry)
    }
  })
  // The supper club prints a small run on the same plates as the sign.
  // Old handbills overlap on the service wall beside the tea room door.
  const gum={kind:'paper',color:0xddba85}
  for(const [x,y,w] of [[-1.13,-17.86,.89],[-2.34,-17.95,1.06],[-3.62,-17.52,.73]]){
    f.draw(56,b=>{
      strip(b,x-.063,y-.11,w+.127,w+.276,.029,gum)
      strip(b,x,y-.068,w+.035,w+.141,.041,ox)
      tube(b,x-w*.55,y+w-.094,x-w*.31,y+w+.104,.069,.084,gum)
      tube(b,x+w*.31,y-.083,x+w*.551,y+.107,.069,.086,gum)
      for(let j=0;j<5;j++)strip(b,x-.39*w+j*w*.165,y-.135,w*.053,.073,.043,metal)
    })
    f.art(x,y,w,w*1.041,.063,bill.record,.43,56)
  }
}

export function marble(front,ctx){
  beacon(front)
  tea(front)
  club(front)
  for(const [x,y,z,r,c,p] of [
    [122,-11,132,20,0xff1a29,1.31],[123,-1,132,21,0xff3445,1.19],
    [121,8,140,16,0xfc2161,.85],[122,-13,153,19,0xff9232,.94],
    [120,-9,171,23,0xff173a,1.29],[121,8,170,21,0xff3c2c,1.01],
    [121,25,168,22,0xff1559,1.21],[119,47,169,21,0xe72553,.84],
    [119,72,170,23,0xe22c59,.78],[119,101,170,21,0xff1741,.63],
    [118,129,169,23,0xff6533,.69]
  ])ctx.glow?.(x,y,z,r,c,p)
  ctx.light?.(124,-10.7,132,13,0xff144e,1.1)
  ctx.light?.(123,-13.8,149,9,0xff5234,.94)
  ctx.light?.(122,-13.7,170.5,11,0xff1845,.96)
}
