// Small relief lettering for enamel, theatre bills and the gallery's
// limited edition prints. The letters are drawn on a four by six grid.
import {panel, line, arc} from './workshop.js'
const strokes={
  A:'002640 1333', B:'00063645443303 3342413000', C:'4536160501103041',
  D:'00062645412000', E:'46060040 0333', F:'000646 0333', G:'451605011030414323',
  H:'0006 0333 4640', I:'0636 1610 0030', J:'0646413001', K:'0006 0346 1340',
  L:'060040', M:'0006234640', N:'00064046', O:'103041453616050110',
  P:'00063645443303', Q:'103041453616050110 2240', R:'00063645443303 2340',
  S:'451605042343413001', T:'0646 2620', U:'060110304146', V:'062046',
  W:'0610233046', X:'0640 0046', Y:'062346 2320', Z:'06460040'
}

export function caption(b,title,x,y,z,h,style) {
  const step=h/6
  const start=x-(title.length*6-2)*step*.5
  for(let i=0;i<title.length;i++) {
    const paths=strokes[title[i]]
    if (!paths) continue
    const u=start+i*step*6
    for(const path of paths.split(' ')) {
      for(let j=2;j<path.length;j+=2){
        line(b,u+path[j-2]*step,y+path[j-1]*step,u+path[j]*step,y+path[j+1]*step,z,step*.81,style)
      }
    }
  }
}

const pigment=(color,glow=-.64)=>({color,kind:'paper',glow})
const pool=pigment(0x4eada7), blue=pigment(0x34496a), ink=pigment(0x282039)
const rose=pigment(0xec725a), plum=pigment(0x772c47), peach=pigment(0xffac77)
const gold=pigment(0xe5a849), card=pigment(0xffddaa,-1.07), vellum=pigment(0xffe6cb,-1.12)

function disc(b,x,y,z,r,color,n=16) {
  const step=Math.PI*2/n
  let a=[x+r,y,z]
  for(let j=1;j<=n;j++) {
    const c=[x+Math.cos(step*j)*r,y+Math.sin(step*j)*r,z]
    b.tri([x,y,z],a,c,color)
    a=c
  }
}

function vespers(b) {
  disc(b,-.16,.47,.023,.61,rose)
  disc(b,-.16,.47,.032,.47,peach)
  b.tri([-.74,-.55,.041],[.68,-.41,.041],[-.09,.31,.041],ink)
  b.tri([-.29,-.55,.05],[.38,-.45,.05],[-.07,.31,.05],plum)
  line(b,-.08,.23,.17,.56,.046,.24,ink)
  line(b,.16,.5,.41,.75,.052,.094,ink)
  line(b,.39,.73,.79,.94,.053,.062,ink)
  line(b,.14,.56,-.47,.25,.062,.077,ink)
  line(b,-.46,.26,-.77,.43,.062,.043,ink)
  disc(b,.16,.72,.068,.122,ink,10)
  disc(b,.21,.75,.077,.05,gold,8)
  arc(b,-.06,.25,.079,.82,.31,.036,gold,Math.PI,2*Math.PI,14)
  line(b,-.85,-.25,.84,.06,.09,.028,card)
}

function brassBand(b) {
  disc(b,.18,.54,.023,.54,pool)
  for (let i=0;i<4;i++) {
    const x=-.78+i*.45
    line(b,x,-.47,x+.21,-.33,.039,.026,card)
  }
  // Bell, tuning slides and three piston keys.
  b.tri([-.66,-.15,.043],[.75,.94,.043],[.73,.17,.043],gold)
  b.tri([.18,.31,.055],[.73,.17,.055],[.31,.24,.055],peach)
  line(b,-.76,-.12,.22,.36,.057,.12,gold)
  line(b,-.72,-.075,.29,.42,.063,.024,card)
  line(b,.74,.1,.77,1.01,.057,.077,peach)
  arc(b,-.12,-.012,.072,.47,.31,.085,gold,Math.PI,Math.PI*2,12)
  for(let j=0;j<3;j++){
    const x=-.38+j*.17, y=.0+j*.05
    line(b,x+.04,-.21,x-.04,y+.46,.077,.062,card)
    line(b,x-.1,y+.46,x+.016,y+.48,.078,.051,gold)
  }
  for (let j=0;j<3;j++) {
    const x=-.78+j*.185
    disc(b,x,.47+.14*j,.048,.05,rose,6)
    line(b,x+.04,.47+.14*j,x+.04,.72+.14*j,.058,.023,rose)
  }
}

function harbour(b) {
  disc(b,.29,.43,.023,.54,card)
  panel(b,0,-.23,.036,1.84,.74,blue)
  for (let i=0;i<16;i++) {
    const x=i*.115-.865,h=.14+((i*i+8)%7)*.063
    panel(b,x,.1+h*.5,.043,.12,h,i%2 ? plum : ink)
  }
  line(b,-.84,.45,.81,.25,.059,.081,ink)
  for(const s of [-1,1]) {
    const x=.47*s
    panel(b,x,.54-.06*s,.064,.12,.83,ink)
    line(b,x,.94-.06*s,.01,.4,.072,.021,ink)
    line(b,x,.89-.06*s,.89*s,.43-.07*s,.072,.023,ink)
  }
  for(let i=0;i<7;i++)
    panel(b,.24+.12*Math.sin(i*4),.053-i*.085,.071,.27+.21*Math.cos(i*.94),.017,peach)
}

function leaves(b) {
  for(let i=0;i<3;i++) {
    const x=(i-1)*.41,y=.59-.31*Math.abs(i-1)
    line(b,x,y,.06,-.49,.031,.04,blue)
    const shade=i===1 ? rose : gold
    disc(b,x,y,.035,.21,shade,10)
    for(const a of [-1,1]){
      b.tri([x,y-.2,.043],[x-.205*a,y+.25,.043],[x+.066*a,y+.092,.043],a===1 ? plum : rose)
      const u=(x+.06)*.5
      b.tri([u,-.32,.056],[u+.35*a,-.04,.056],[u+.13*a,-.27,.056],a===1 ? blue : pool)
    }
  }
  b.quad([-.24,-.56,.067],[.28,-.56,.067],[.18,-.24,.067],[-.17,-.24,.067],blue)
  panel(b,.013,-.36,.081,.38,.048,pool)
}

function water(b) {
  disc(b,-.32,.59,.023,.44,peach)
  for(let i=0;i<4;i++){
    const y=.21-i*.18
    const v=i*.021+.045
    b.tri([-.91,y-.18,v],[.91,y-.18,v],[.91*(-1)**i,y+.29,v],i%2 ? ink : blue)
  }
  b.tri([-.04,.12,.118],[.43,.12,.118],[-.04,.76,.118],vellum)
  b.tri([-.49,.12,.118],[-.1,.12,.118],[-.1,.61,.118],gold)
  b.quad([-.41,-.105,.121],[.33,-.105,.121],[.49,.051,.121],[-.53,.051,.121],rose)
  for(let i=0;i<4;i++) panel(b,Math.sin(i*4.2)*.15,-.17-i*.088,.121,.52-i*.056,.019,pool)
}

function lithograph(b) {
  disc(b,.2,.56,.025,.48,rose)
  for(let j=0;j<8;j++) {
    const x=-.74+j*.19
    line(b,x,-.46,x+.13,.17+j*.118,.034,.064,j%2 ? pool : ink)
    line(b,x,-.46,x+.37,.36+j*.043,.05,.025,blue)
  }
  line(b,-.83,.15,.81,-.04,.065,.144,plum)
  arc(b,.06,.04,.086,.76,.38,.09,gold,0,Math.PI,16)
}

const editions=[
  ['VESPERS',plum,vellum,vespers],
  ['BLUE SIX',blue,card,brassBand],
  ['FIRST LIGHT',rose,vellum,harbour],
  ['BLOOM',vellum,plum,leaves],
  ['UPRIVER',pool,vellum,water],
  ['LINES',card,ink,lithograph]
]

// The same bill is supplied to both wings of each venue. Compose a
// triptych of three entirely different pieces, with one common imprint.
export function print(b,x,y,z,id) {
  const [title,back,tint,art]=editions[id]
  b.push(x,y,z)
  panel(b,0,0,0,1.88,2.52,back)
  art(b)
  caption(b,title,0,-.87,.063,Math.min(.18,1.69/title.length),tint)
  panel(b,0,-.95,.034,1.55,.017,tint)
  panel(b,0,-1.06,.03,.87,.039,tint)
  panel(b,0,-1.14,.03,.54,.019,tint)
  b.pop()
}
