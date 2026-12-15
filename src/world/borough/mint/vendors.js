import {caption} from './prints.js'
import {
  pair, street, brass, gilt, blue, steel, shadow, ivory, green, amber, opal,
  floor, line, panel, jewel, arc
} from './workshop.js'

const berry={kind:'cloth',color:0xad3447}
const red={kind:'ceramic',color:0x903743}
const mint={kind:'cloth',color:0x35847e}
const cobalt={kind:'cloth',color:0x42568a}
const print={kind:'paper',color:0xf5dbb0,glow:-1.06}
const ink={kind:'iron',color:0x302d3f}
const pine={kind:'wood',color:0xc37d4c}
const fir={kind:'wood',color:0x955543}
const wine={kind:'wood',color:0x623747}
const light={kind:'light',color:0xffac6c,glow:-1.56}
const cool={kind:'light',color:0x94dabe,glow:-1.37}
const white={kind:'cloth',color:0xffe8b1}
const stalls=[
  [-1,-1,'ORCHARD',mint],
  [-1, 0,'DAILY',cobalt],
  [-1, 1,'',steel],
  [-1, 2,'CANDLES',red],
  [ 1,-1,'TEAS',blue],
  [ 1, 0,'SPICES',berry],
  [ 1, 1,'',steel],
  [ 1, 2,'CAFE',red]
]

// Framed by the two brass arches. Twin chains hold the enamel sign
// below the tie beam, high enough to see along the length of the arcade.
function marquee(b) {
  b.push(28,street,54.03)
  for(const s of pair) {
    b.box(1.51*s,7.31,-.24,.078,.94,.076,brass)
    b.box(1.51*s,7.04,-.18,.14,.16,.42,brass)
    b.box(0,6.46+s*.58,0,6.78,.104,.292,brass)
    b.push(0,6.46,s*.119,s===1 ? 0 : Math.PI)
    caption(b,'MARKET',0,-.31,.053,.64,opal)
    for(const c of pair) {
      line(b,2.26*c,0,3.05*c,0,.08,.042,gilt)
      jewel(b,2.66*c,0,.123,.42,.51,gilt,amber)
      for(let j=0;j<3;j++) {
        panel(b,2.14*c,.087*(j-1),.08,.058,.045,amber)
      }
    }
    b.pop()
  }
  b.pop()
}

function shutter(b) {
  panel(b,0,2.27,.17,4.62,3.69,steel)
  for(let j=0;j<20;j++) {
    const h=.45+j*.179
    panel(b,0,h,.205,4.54,.089,blue)
    panel(b,0,h+.053,.232,4.54,.029,green)
  }
  b.box(0,.284,.25,4.66,.48,.13,steel)
  b.box(0,4.12,.25,4.67,.33,.31,green)
  for(const s of pair) {
    b.box(s*2.29,2.21,.227,.158,4.28,.28,green)
    b.box(s*.17,.27,.355,.055,.16,.17,brass)
  }
  b.box(0,.27,.437,.37,.048,.04,brass)
}

function booth(b,title,c,open) {
  const emission=title==='DAILY'||title==='TEAS' ? cool : light
  panel(b,0,2.19,.18,4.69,4.13,ink)
  panel(b,0,2.29,.215,4.29,3.51,wine)
  panel(b,0,2.66,.267,4.11,2.24,emission)
  for(let i=-2;i<=2;i++) {
    const u=i*.79
    panel(b,u,2.11,.285,.737,1.2,i%2 ? 0x845253 : 0xa6674b)
    panel(b,u,2.66,.321,.058,2.24,c)
    panel(b,u,2.17,.335,.76,.075,ink)
  }
  for(const s of pair) {
    b.box(s*2.17,2.26,.269,.135,3.67,.23,c)
    b.box(0,2.66+s*1.09,.29,4.37,.12,.23,c)
  }
  b.box(0,4.27,.24,4.68,.85,.36,c)
  caption(b,title,0,4.07,.473,.43,print)
  for(const s of pair) jewel(b,s*1.94,4.27,.485,.31,.48,brass,gilt)
  if(!open) {
    b.box(0,.77,.218,4.46,1.53,.33,c)
    b.box(0,1.47,.238,4.52,.173,.48,brass)
    return
  }
  b.box(0,.13,.928,4.19,.21,1.34,ink)
  for(const s of pair) {
    b.box(1.92*s,.537,1.565,.079,.72,.073,brass)
    b.beam([2.12*s,2.98,.36],[2.12*s,3.43,1.71],.07,.07,brass)
  }
}

function stand(b,c) {
  b.box(0,.49,.92,4.08,.98,1.29,c)
  b.box(0,.956,.974,4.21,.14,1.37,pine)
  // Stitched valance and the stripes over the sloping awning.
  for(let j=-6;j<=6;j++) {
    const u=j*.35, color=j%2 ? white : c
    b.quad([u-.175,3.81,.27],[u-.175,3.46,1.78],[u+.175,3.46,1.78],[u+.175,3.81,.27],color)
    panel(b,u,3.36,1.78,.35,.2,color)
    b.tri([u-.174,3.26,1.78],[u,3.12,1.78],[u+.174,3.26,1.78],color)
  }
  b.box(0,3.48,1.38,3.92,.068,.081,opal)
}

function shelves(b,title,c,open) {
  floor(b,0,.032,1.08,4.41,1.82,shadow)
  for(let j=0;j<2;j++) {
    const base=1.57+j*.64
    const count=title==='DAILY' ? 7 : title==='CANDLES' ? 18 : 13
    const pitch=3.9/count
    for(let i=0;i<count;i++) {
      const x=(i-(count-1)*.5)*pitch
      if(Math.abs(x)<1.06 && (title==='ORCHARD'||title==='CAFE')) continue
      if(title==='CANDLES' && (i+j*3)%7===0) continue
      const h=.24+((i*7+j*3)%5)*.054
      const tint=[red,blue,green,berry,pine,wine][(i+5*j+title.length)%6]
      if (title==='DAILY'){
        panel(b,x,base+.25,.38,.394,.51,tint)
        panel(b,x,base+.43,.412,.331,.091,print)
        for(let k=0;k<3;k++)
          panel(b,x,base+.096+k*.046,.424,.31-k*.021,.023,ivory)
        jewel(b,x,base+.29,.43,.249,.132,gilt,pine)
      } else if(title==='CANDLES') {
        const wax=[ivory,red,berry,green,ivory][(i+2*j)%5]
        panel(b,x,base+h*.5,.38,.15,h,wax)
        panel(b,x,base+h*.32,.41,.145,.046,brass)
        panel(b,x,base+h+.02,.41,.013,.055,ink)
        if((i+3*j)%3===0)
          jewel(b,x,base+h+.064,.434,.061,.132,opal,amber)
      } else {
        panel(b,x,base+h*.5,.38,.247,h,tint)
        panel(b,x,base+h-.014,.401,.188,.068,gilt)
        if(title==='TEAS') {
          jewel(b,x,base+h*.5,.416,.16,.164,print,ivory)
          line(b,x-.056,base+.074,x+.063,base+h-.095,.435,.028,green)
        } else {
          panel(b,x,base+h*.53,.418,.16,h*.31,ivory)
          panel(b,x,base+h*.54,.432,.086,.033,tint)
        }
      }
    }
    b.box(0,base-.03,.402,4.17,.071,.17,fir)
  }
  if(title==='CAFE') {
    panel(b,0,2.223,.513,2.036,1.41,pine)
    panel(b,0,2.22,.534,1.923,1.29,ink)
    caption(b,'HOT',-.456,2.58,.559,.132,print)
    caption(b,'ICED',.458,2.58,.559,.132,print)
    for(let j=0;j<5;j++) for(const a of pair) {
      const x=a*.448
      panel(b,x-.076,2.411-j*.164,.56,.442-((j+a+2)%4)*.042,.044,ivory)
      panel(b,x+.243,2.411-j*.164,.56,.096,.044,gilt)
    }
    panel(b,0,2.22,.561,.022,1.131,brass)
  } else if(title==='ORCHARD') {
    panel(b,0,2.26,.513,2.019,1.473,mint)
    panel(b,0,2.26,.533,1.91,1.357,print)
    panel(b,0,2.4,.552,1.722,.891,berry)
    for(const a of pair){
      const u=.339*a
      b.rod([u,2.338,.553],[u,2.338,.583],.316,a===1 ? pine : gilt,13)
      line(b,u,2.56,u-a*.19,2.78,.602,.065,ink)
      jewel(b,u+a*.14,2.704,.621,.42,.18,mint,green)
    }
    caption(b,'CIDER',0,1.699,.574,.173,ink)
  }
  const hanging=open ? 1.24 : .61
  for(const s of pair) {
    b.box(1.58*s,3.21,hanging,.021,.57,.018,ink)
    b.rod([1.58*s,2.91,hanging],[1.58*s,3.13,hanging],.226,c,8,.094)
    b.rod([1.58*s,2.84,hanging],[1.58*s,2.927,hanging],.098,opal,8,.17)
  }
  if(open) {
    for(let i=-4;i<=4;i++) panel(b,i*.4,.56,1.583,.045,.61,ink)
    for(const s of pair) panel(b,0,.55+s*.265,1.601,3.76,.049,brass)
  } else {
    for(let j=-1;j<=1;j++) {
      panel(b,j*1.38,.82,.41,1.14,.95,ink)
      panel(b,j*1.38,.82,.434,.97,.81,c)
      jewel(b,j*1.38,.82,.461,.65,.61,gilt,brass)
    }
  }
}

// A battered shop scale with a brass fruit pan and a painted dial.
function scale(b) {
  b.push(1.44,1.019,1.14)
  b.box(0,.077,0,.6,.142,.47,mint)
  b.box(0,.251,0,.43,.34,.34,green)
  b.rod([0,.371,-.18],[0,.371,.221],.293,mint,15)
  b.rod([0,.371,.22],[0,.371,.243],.245,print,15)
  arc(b,0,.37,.258,.2,.2,.018,blue,-.45,Math.PI+.45,16)
  for(let j=0;j<11;j++) {
    const t=(j/10-.5)*4.03
    line(b,.147*Math.sin(t),.37+.147*Math.cos(t),.184*Math.sin(t),.37+.184*Math.cos(t),.266,.013,blue)
  }
  line(b,0,.367,-.118,.48,.275,.026,red)
  b.rod([0,.609,0],[0,.7,0],.061,brass,7)
  b.rod([0,.69,0],[0,.775,0],.132,steel,10,.331)
  b.rod([0,.77,0],[0,.791,0],.33,brass,10)
  b.pop()
}

function label(b,x,name,color) {
  panel(b,x,1.161,1.663,.804,.246,color)
  caption(b,name,x,1.118,1.686,.092,print)
}

function orchard(b) {
  const tints=[0xe6712a,0xd52727,0x8b9e39]
  for(let j=0;j<3;j++) {
    const x=j*.99-1.49
    b.box(x,1.106,1.12,.948,.19,.97,fir)
    for(const s of pair) {
      b.box(x,1.194,1.12+s*.455,.96,.094,.056,pine)
      b.box(x+.445*s,1.169,1.12,.075,.16,.879,pine)
    }
    for(let a=0;a<4;a++) for(let c=0;c<4;c++) {
      const u=x+(a-1.5)*.21+Math.cos(c*5+a)*.03,v=1.12+(c-1.5)*.21
      const y=1.29+.029*Math.sin(a*3+c+j)
      b.sphere(u,y,v,.111,j===2 ? .142 : .108,.109,{color:tints[j],glow:-.71},7,4)
      if((a+c+j)%3===0){
        const dx=(c%2 ? 1 : -1)*.104
        b.tri([u,y+.101,v],[u+dx,y+.171,v-.014],[u+.047,y+.113,v+.041],green)
      }
    }
    label(b,x,['CITRUS','APPLES','PEARS'][j],ink)
  }
  scale(b)
}

function morningPaper(b) {
  for(let j=0;j<4;j++){
    const x=(j-1.5)*.945, h=.093+j%3*.08
    b.box(x,1.028+h*.5,1.19,.764,h,.781,ivory)
    for(let k=1;k<5;k++) panel(b,x,1.039+h*k/5,1.592,.723,.015,fir)
    b.push(x,1.106+h,.947,.056*(j-1))
    b.box(0,.27,0,.65,.75,.09,print)
    panel(b,0,.486,.064,.56,.146,[red,green,cobalt,ink][j])
    caption(b,['SUN','DAILY','POST','LATE'][j],0,.452,.082,.069,print)
    panel(b,-.08,.206,.075,.35,.319,j%2 ? berry : blue)
    jewel(b,-.09,.204,.096,.25,.271,ivory,gilt)
    for(let k=0;k<8;k++) panel(b,.219,.057+k*.041,.071,.114,.019,ink)
    b.pop()
  }
}

function spices(b) {
  for(let i=0;i<6;i++) {
    const x=(i-2.5)*.58, tin=i%2 ? pine : fir
    const meal=[0xfb9944,0x8e4144,0xcf532e,0xacb45e,0xfacb6c,0xad6043][i]
    b.rod([x,1.013,1.29],[x,1.31,1.29],.213,tin,8,.264)
    b.rod([x,1.301,1.29],[x,1.344,1.29],.28,brass,8)
    b.rod([x,1.335,1.29],[x,1.51+(i%3)*.062,1.29],.256,{color:meal,glow:-.65},8,.048)
    b.beam([x,1.421,1.16],[x+.13,1.73,.97],.051,.043,ivory)
  }
  label(b,-1.41,'SPICE',berry)
  label(b,.82,'HERBS',green)
}

function cafe(b) {
  for(const s of pair) {
    const x=-1.22+s*.33
    b.rod([x,1.03,.96],[x,1.98,.96],.262,brass,12)
    b.rod([x,1.97,.96],[x,2.16,.96],.327,cobalt,12,.062)
    b.rod([x,1.365,.96],[x,1.751,.96],.275,red,12)
    b.box(x,1.434,1.294,.09,.087,.29,ink)
    b.box(x,1.366,1.437,.055,.142,.09,brass)
  }
  for(let j=0;j<5;j++) {
    const x=.04+j*.38
    for(let i=0;i<2+j%3;i++)
      b.rod([x,1.032+i*.094,1.17],[x,1.248+i*.094,1.17],.105,ivory,7,.153)
    b.rod([x,1.072,1.17],[x,1.15,1.17],.128,red,7,.146)
  }
  b.box(.87,1.32,.65,1.89,.58,.38,ink)
  panel(b,.87,1.51,.855,1.71,.075,steel)
  label(b,1.23,'FRESH',red)
}

const stock={ORCHARD:orchard, DAILY:morningPaper, CAFE:cafe, SPICES:spices}
const pitch=5.957

export function vendors(p) {
  p.solid(28,street+6.46,54.03,6.61,1.18,.23)
  for(const [a,j,title] of stalls) if(stock[title]) {
    const z=41.5+a*(j-.5)*pitch
    p.solid(28+a*6.08,street+.562,z,1.29,1.124,4.17)
    p.solid(28+a*5.98,street+3.56,z,1.49,.31,4.53)
  }
  p.draw(137,marquee)
  p.draw(73,pavement)
  for(const range of [Infinity,120,65,39]) p.draw(range,b=>{
    if(range===Infinity) b.box(28,street+6.46,54.03,6.61,1.18,.23,red)
    b.push(28,street,41.5)
    for(const [a,j,title,c] of stalls) {
      b.push(a*7,0,a*(j-.5)*pitch,-a*Math.PI*.5)
      const draw=stock[title]
      if(range===Infinity && draw) stand(b,c)
      if(range===120) {
        if(title) booth(b,title,c,!!draw)
        else shutter(b)
      }
      if(range===65 && title) shelves(b,title,c,!!draw)
      if(range===39 && draw) draw(b)
      b.pop()
    }
    b.pop()
  })
}

// The same floor continues out to both entrances. Two courses of warm
// unglazed tile frame each hand-set lapis compass rose.
function pavement(b) {
  b.push(28,street,41.5)
  const terracotta={kind:'ceramic',color:0xb06647}
  const tile={kind:'stone',color:0xb19279}
  for(const a of pair) {
    floor(b,a*4.51,.015,0,.26,24.63,terracotta)
    floor(b,a*4.26,.016,0,.061,24.39,tile)
    floor(b,0,.014,12.22*a,8.763,.19,terracotta)
    floor(b,0,.015,11.987*a,8.423,.055,tile)
    for(let j=-11;j<=11;j++)
      floor(b,a*4.51,.035,j*1.017,.186,.42,tile)
  }
  for(let j=-1;j<=1;j++) {
    b.push(0,0,j*7.57)
    const r=j ? 1.23 : 1.86
    for(let i=0;i<16;i++) {
      const t=i*Math.PI/8, u=t+Math.PI/8
      const point=(angle,size)=>[Math.cos(angle)*size,.022,Math.sin(angle)*size]
      const a=point(t,r), c=point(u,r)
      const mid=point((u+t)*.5,r*(i%2 ? .48 : .76))
      const center=point(t,0)
      b.quad(a,c,point(u,r-.17),point(t,r-.17),i%2 ? tile : terracotta)
      if(i%2===0) {
        b.tri(center,point(t,r*.36),mid,terracotta)
        b.tri(center,mid,point(u,r*.36),tile)
      }
    }
    b.pop()
  }
  b.pop()
}
