import {rng} from '../../batch.js'
import {face,shelf,paint,mix,card,brass,shadow,HAND,PAPER} from './joinery.js'

const twine=paint(0xd7b66b,'cloth')
const kraft=paint(0xc08c56,'paper')
const paper=paint(0xf3e1bd,'paper',1,.127)
const leaf=paint(0x526441,'leaf')
const tip=paint(0xb6ad4f,'leaf')
const ochre=paint(0xdb733d,'ceramic')
const petals=paint(0xe9b94e,'leaf',1,.155)

// A delivery tied with cord. Some bundles have been pulled out of alignment.
function bundle(b,q,pass) {
  if(pass===HAND) {
    b.box(0,.067,0,.224,.128,.241,paint(0xc6b69f,'paper'))
    for(let j=0;j<3;j++) face(b,0,.021+j*.041,.123,.215,.019,paper)
    b.box(.005,.131,.005,.213,.026,.243,paper)
    face(b,-.027,.006,.137,.012,.158,twine)
    shelf(b,-.027,.163,.136,.014,-.116,twine)
  } else {
    shelf(b,.005,.152,.122,.209,-.113,card(.052,0xf7dec4),q.front.news)
  }
}

function parcel(b,q) {
  b.box(0,.087,0,.241,.174,.216,kraft)
  face(b,0,.111,.119,.242,.057,paint(0x9d6e52,'paper'))
  face(b,-.052,.064,.13,.099,.067,paper)
  face(b,.038,0,.129,.016,.175,twine)
  shelf(b,.038,.185,.119,.016,-.115,twine)
  shelf(b,0,.184,.014,.244,.002,twine)
  shelf(b,-.036,.188,.085,.087,.036,q.palette.pale)
  face(b,-.06,.094,.143,.067,.011,q.palette.rail)
}

// A few houses keep out the last of the summer's flowers. Short, dark
// chive leaves and drooping clusters of warm marigolds.
function marigolds(b,q) {
  const r=rng(q.seed^0x65e7)
  const pottery=(q.seed&16) ? ochre : q.palette.accent
  b.rod([0,.005,0],[0,.191,0],.082,pottery,7,.115,false)
  b.rod([0,.171,0],[0,.214,0],.119,pottery,7,.12,false)
  b.rod([0,.202,0],[0,.21,0],.108,shadow,7)
  for(let i=0;i<18;i++) {
    const a=i*2.39996, u=Math.sin(a),v=Math.cos(a)
    const x=.141*u, z=.141*v, y=.245+r()*.163
    b.tri([x*.28,.195,z*.28],[x,y,z],[x*.73+v*.046,y-.074,z*.73-u*.041],i%4 ? leaf : tip)
    if(i%3!==0) continue
    const h=y+.049, d=.027
    b.tri([x*.35,.201,z*.35],[x*.62,h,z*.62],[x*.48,.201+.011,z*.48+.011],leaf)
    b.tri([x*.62-d,h,z*.62],[x*.62,h-d,z*.62],[x*.62+d,h+.007,z*.62],ochre)
    b.tri([x*.62-d,h,z*.62],[x*.62+d,h+.007,z*.62],[x*.62,h+d,z*.62-.01],petals)
    b.tri([x*.62,h,z*.62-d],[x*.62,h,z*.62+d],[x*.62+.016,h+d,z*.62],petals)
  }
}

function bread(b) {
  // The open paper bag folds in at the sides. Baguettes show above its rim.
  for(const s of [-1,1]) {
    b.quad([-.093,0,s*.073],[.093,0,s*.073],[.113,.312,s*.068],[-.106,.337,s*.068],kraft)
    b.quad([s*.093,0,-.073],[s*.093,0,.073],[s*.107,.309,.072],[s*.107,.344,-.072],twine)
    b.rod([s*.029,.195,0],[s*.057,.49+s*.045,.019],.035,twine,5,.029)
  }
  face(b,0,.131,.087,.119,.088,ochre)
  face(b,0,.168,.098,.078,.016,paper)
  b.tri([.055,.242,.006],[.058,.379,.021],[.102,.417,-.006],tip)
  b.tri([.055,.242,.006],[.147,.369,.011],[.117,.389,.005],leaf)
  b.tri([-.038,.222,-.021],[-.024,.38,-.096],[.043,.289,-.012],leaf)
}

export function landing(b,q,pass,dw) {
  const {step,seed}=q
  const lip=step.landing-.079
  if(pass===HAND) {
    const rug=paint(mix(q.f.m.accent,0x48303b,.55),'cloth',.616)
    shelf(b,0,step.h+.014,lip,dw*.78,.169,rug)
    shelf(b,0,step.h+.025,lip-.027,dw*.721,lip-.048,q.palette.pale)
    if((seed&3)===1&&step.n>=2) {
      // A letter left partly tucked under the mat.
      b.push(-q.hand*.335,step.h+.032,lip-.038,q.hand*.41)
      shelf(b,0,0,.064,.147,-.042,paper)
      shelf(b,.042,.008,.047,.033,.017,ochre)
      shelf(b,-.024,.009,.002,.058,-.006,brass)
      b.pop()
    }
  }
  if(pass!==HAND&&pass!==PAPER) return
  if(step.landing<.546 || step.w<1.641) return
  const item=Math.abs(seed)%9
  if(item>6) return
  b.push(q.hand*(step.w*.5-.266),step.h+.003,step.landing-.147,q.hand*.07)
  if(item<=1) bundle(b,q,pass)
  else if(pass===HAND) {
    if(item<=3) {
      const shade=paint(0x51363d,'stone',.87)
      const v=[0,.007,0]
      for(let j=0;j<6;j++) {
        const a=j*Math.PI/3, end=a+Math.PI/3
        b.tri(v,[.117*Math.cos(a),.007,.098*Math.sin(a)],
          [.117*Math.cos(end),.007,.098*Math.sin(end)],shade)
      }
      marigolds(b,q)
    } else if(item===4) {
      shelf(b,0,.007,.086,.213,-.076,shadow)
      bread(b)
    } else {
      shelf(b,0,.007,.121,.245,-.116,shadow)
      parcel(b,q)
    }
  }
  b.pop()
}
