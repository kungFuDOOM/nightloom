import {brass,bronze,ink,milk,pearl,ruby,velvet,sides,panel,frame,marque,pin,fan,handles,bill} from './joinery.js'

// Folds of red velvet behind the factory glass. Each curtain has its
// own gathering line, cinched above the edge of the original sash.
function curtain(b,x,side,y,w,h) {
  const folds=[velvet,ruby,{kind:'cloth',color:0xca2342,glow:.54},velvet]
  const point=(i,j)=>{
    const f=i/8,s=[1.02,.56,1.67][j]
    return [x+side*w*s*f,y+h*[0,.33,1][j],.103+(i%2===0?.022:0)]
  }
  for(let j=0;j<2;j++)for(let i=0;i<8;i++) {
    const a=point(i,j),c=point(i+1,j),d=point(i+1,j+1),e=point(i,j+1)
    if(side>0)b.quad(a,c,d,e,folds[i%4])
    else b.quad(c,a,e,d,folds[i%4])
  }
  b.rod(point(0,1),point(8,1),.026,brass,5)
}

function door(b,label,x) {
  frame(b,x,0,1.94,2.68,[[0,0],[0,.241,ink],[.029,.26,bronze],[.049,.26,brass],
    [.129,.26,ruby],[.153,.235,brass],[.18,.124,bronze]])
  panel(b,x,.15,1.61,2.36,.127,ruby)
  for(const s of sides) {
    const u=x+s*.398
    frame(b,u,.657,.679,1.484,[[0,.125],[.022,.145,brass],[.042,.126,bronze]])
    panel(b,u,.693,.604,1.42,.129,{kind:'glass',color:0xe77548,glow:.78})
    // Back-painted rays and a solid kick plate on each mahogany leaf.
    fan(b,u,.726,.14,.286,1.11,3,bronze)
    panel(b,u,.097,.753,.139,.13,bronze)
    frame(b,u,.29,.658,.283,[[0,.128],[.016,.143,bronze],[.027,.127,brass]])
    panel(b,u,.304,.618,.232,.129,ink)
    panel(b,x+s*.023,.083,.021,2.075,.133,brass)
    b.box(x+s*1.023,1.916,.108,.117,.717,.216,bronze)
    b.rod([x+s*1.023,1.654,.202],[x+s*1.023,2.186,.202],.061,pearl,7)
    for(const y of [1.611,2.227])pin(b,x+s*1.023,y,.218,.065,brass)
  }
  marque(b,x,2.159,1.578,.362,.183,label,'hours',.91)
  handles(b,x,1.035,.145,.114)
  marque(b,x,2.87,3.25,.602,.133,label,'club',1.12)
  for(let j=-6;j<=6;j++)pin(b,x+.164*j,3.504,.13,.029,j===-4?bronze:pearl)
  b.box(x,3.499,.064,2.1,.061,.128,bronze)
}

function window(b,x,wide=false) {
  const w=3.567
  frame(b,x,1.213,w,1.651,[[0,.052],[.043,.126,ruby],[.059,.128,bronze],[.071,.091,brass]])
  // One wider pair of lights on the stage side of the room. Only
  // the transom keeps the original four narrow panes.
  for(const j of [-1,0,1]){
    const half=wide && j!==0
    b.box(x+j*.861,half?2.666:2.039,.118,.052,half?.277:1.535,.071,ink)
  }
  b.box(x,wide?2.527:2.23,.121,3.42,.048,.068,bronze)
  if(wide)b.box(x,2.495,.13,3.42,.012,.039,brass)
  for(const s of sides)curtain(b,x+s*1.713,-s,1.28,.36,1.51)
}

export function rose(b,label) {
  // Five original mill bays, from the corner nearest the hotel. A shutter
  // still separates the musicians' door from the upstairs supper club.
  const pitch=(26-.75)/5
  const left=-2*pitch
  label('piano',left,1.275,3.44,1.53,.092,.94)
  window(b,left,true)
  bill(b,label,-7.49,.58,1.372,1.893,'ruby')
  door(b,label,-pitch)
  // A shaded pendant over three bottles on the bar.
  const x=pitch,u=x+.41
  panel(b,x,1.275,3.44,1.53,.092,{kind:'glass',color:0xd6554a,glow:.47})
  panel(b,u,2,.02,.796,.103,ink)
  b.tri([u-.312,2,.113],[u+.317,2,.113],[u,2.211,.113],ruby)
  panel(b,u,1.985,.58,.032,.125,milk)
  for(let i=-1;i<=1;i++) {
    const h=1.461+i*.037
    b.rod([u+i*.22,1.274,.121],[u+i*.22,h,.121],.044,ink,5,.03)
    panel(b,u+i*.22,h-.106,.076,.063,.166,brass)
    b.rod([u+i*.22,h,.121],[u+i*.22,h+.063,.121],.019,ink,5)
  }
  window(b,x)
  // The radio cabinet and record sleeves beside an old horn speaker.
  const right=2*pitch,v=right-.46
  panel(b,right,1.275,3.44,1.53,.092,{kind:'glass',color:0xc77b66,glow:.69})
  panel(b,v,1.271,.742,.198,.108,ink)
  panel(b,v,1.446,.809,.027,.121,bronze)
  panel(b,v,1.363,.254,.038,.115,brass)
  b.rod([v-.23,1.45,.128],[v-.24,1.772,.128],.026,ink,5,.051,false)
  b.quad([v-.271,1.712,.132],[v-.172,1.753,.132],[v-.046,1.829,.132],[v-.109,1.937,.132],bronze)
  b.quad([v-.046,1.829,.134],[v+.359,1.777,.134],[v+.101,2.148,.134],[v-.109,1.937,.134],ink)
  b.quad([v+.346,1.754,.135],[v+.389,1.782,.135],[v+.118,2.172,.135],[v+.072,2.143,.135],brass)
  for(let i=0;i<9;i++) {
    const l=right+.116+i*.071,h=1.62+(i%3)*.052
    b.quad([l,1.278,.109],[l+.065,1.278,.109],[l+.185,h,.109],[l+.12,h,.109],i%3?ruby:bronze)
  }
  window(b,right)
}
