import { uv } from './paint.js'
import { region } from './lettering.js'

const pitch = {color:0x393142,kind:'tar'}
const mortar = {color:0x65505a,kind:'stone',ao:.72}

// Local X runs left to right looking at the building. The outer edge is Z=0.
function course(b,l,r,y,z,Y,Z,style,tex) {
  b.quad([l,y,z],[r,y,z],[r,Y,Z],[l,Y,Z],style,tex)
}

function block(job,l,r,cap) {
  const {trim,painted,rnd}=job
  const id=Math.floor(18*rnd()), tex=uv('cap',id,rnd()<.5)
  const h=.359+.012*(rnd()-.5), f=-.004+.003*rnd(), b=-.336-.004*rnd()
  const tone=.93+rnd()*.13
  const slab={color:cap.map(v=>v*tone), kind:'stone'}
  const edge={color:cap.map(v=>v*(tone+.05)),kind:'stone'}
  const sides={color:cap.map(v=>v*(tone-.02)),kind:'stone'}
  course(painted,l,r,h,f-.013,h,b+.013,slab,tex)
  for (const sign of [1,-1]) {
    const L=sign>0?l:r, R=sign>0?r:l, z=sign>0?f:b, top=z-sign*.013
    // When a corner fractures, the bevel opens out into the exposed aggregate.
    const cut= rnd()<.38
    const run = cut ? [0,.02+.62*rnd(),1] : [0,1]
    if(cut) run.splice(2,0,run[1]+.026,run[1]+.035,run[1]+.09)
    let prev, x0
    for(let j=0;j<run.length;j++){
      const x = L+(R-L)*run[j]
      const y = h-(cut && (j===2||j===3) ? .024+.031*rnd() : .011+.003*rnd())
      if(j>0){
        const u=t=>tex[0][0]+t*(tex[1][0]-tex[0][0])
        const v=tex[0][1], left=u(run[j-1]), right=u(run[j])
        painted.quad([x0,.263,z],[x,.263,z],[x,y,z],[x0,prev,z],sides,
          [[left,v],[right,v],[right,v+(y-.263)*.31],[left,v+(prev-.263)*.31]])
        trim.quad([x0,prev,z],[x,y,z],[x,h,top],[x0,h,top],cut&&j===3?mortar:edge)
      }
      prev=y
      x0=x
    }
    const a=sign>0?b:f, c=sign>0?f:b
    trim.quad([L,.263,a],[L,.263,c],[L,h-.012,c],[L,h-.012,a],sides)
    trim.quad([L,h-.012,a],[L,h-.012,c],[L,h,c-sign*.013],[L,h,a+sign*.013],sides)
    if(rnd()<.53){
      const x=L+.11*(R-L)+.5*(R-L)*rnd(), len=sign*(.024+.23*rnd()**2)
      // Broken glints stay anchored to the sloping arris.
      trim.tri([x,h+.001,top],[x+len*.21,h-.004,top+sign*.007],[x+len,h+.001,top],
        {color:0xffdabb,kind:'zinc',glow:.23+rnd()*.24})
    }
  }
  if(rnd()<.043 && r-l>.87){
    const x=(l+r)*.5, z=-.17
    paintedTag(job.aged,x,z,h+.002,.76,.197,'script')
  }
}

function paintedTag(b,x,z,y,w,d,id){
  b.quad([x+w/2,y,z-d/2],[x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],
    {color:0xdebab2,kind:'paint'},region(id))
}

function splice({trim:b,rnd},x){
  const patch={color:rnd()<.67?0x677077:0x7a5951,kind:'zinc'}
  const w=.048+rnd()*.037,l=x-w,r=x+w
  course(b,l,r,.235,.005,.357,.005,patch)
  course(b,l,r,.357,.005,.369,-.019,patch)
  course(b,l,r,.369,-.019,.369,-.317,patch)
  course(b,l,r,.369,-.317,.355,-.347,patch)
  course(b,l,r,.355,-.347,.239,-.347,patch)
  for(const z of [-.071,-.269]){
    b.rod([x,.369,z],[x,.377,z],.016,mortar,6,.011)
  }
  for(const x of [l+.005,r-.005]){
    course(b,x-.002,x+.002,.37,-.018,.37,-.319,{color:0xc2a393,kind:'zinc'})
  }
}

export function coping(job,l,r,cap,tint) {
  const {trim,painted,rnd,aged}=job
  // A continuous bed behind the open joints, three courses of face brick, and a
  // folded bitumen flashing welded down to the deck.
  trim.box((l+r)/2,.093,-.152,r-l,.33,.304,mortar)
  trim.box((l+r)/2,.28,-.17,r-l-.004,.084,.312,mortar)
  trim.box((l+r)/2,.246,-.168,r-l,.023,.308,pitch)
  course(trim,l,r,.056,-.308,.008,-.389,pitch)
  course(trim,l,r,.008,-.389,.002,-.42,{color:0x272032,kind:'tar'})
  course(trim,l,r,.072,-.308,.056,-.308,{color:0x514352,kind:'zinc',ao:.76})
  course(trim,l,r,.241,-.31,.204,-.31,pitch)
  const count = Math.max(1,Math.round((r-l)/2))
  for(let i=0;i<count;i++){
    const u=l+(r-l)*i/count,v=l+(r-l)*(i+1)/count
    const tx=uv('base',Math.floor(6*rnd()),rnd()<.5)
    course(painted,v,u,.053,-.306,.224,-.306,{color:tint,kind:'stone',ao:.84},tx)
    course(painted,u,v,-.01,.002,.242,.002,{color:tint,kind:'stone'},tx)
    if(rnd()<.14) {
      const x=(u+v)*.5
      course(aged,x+.36,x-.36,.064,-.314,.211,-.314,{color:0xe3b2a8,kind:'paint'},
        region(rnd()<.56?'ink':'seed'))
    } else if(rnd()<.35){
      const x=u+.22+(v-u-.48)*rnd(), w=.056+rnd()*.095
      course(trim,x-w,x+w,.217,-.313,.059,-.313,pitch)
      course(trim,x-w,x+w,.059,-.313,.013,-.401,pitch)
      course(trim,x-w,x+w,.013,-.401,.005,-.441,pitch)
      trim.tri([x+w,.043,-.356],[x+w,.006,-.44],[x+w+.15,.006,-.396],pitch)
    }
  }
  const n=Math.max(1,Math.round((r-l)/1.21))
  let start=l
  for(let i=1;i<=n;i++) {
    const end=i===n ? r : l+(r-l)*i/n+.24*(rnd()-.5)
    block(job,start+.006,end-.006,cap)
    if(i<n && rnd()<.11) splice(job,end)
    start=end
  }
}
