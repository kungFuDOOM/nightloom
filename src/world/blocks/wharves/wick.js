import {brass,coat,deck,door,drum,iron,lamp,lead,ledges,mould,orient,pane,patina,pier,plane,rails,shade,sides,solid,wall} from './craft.js'

const clay=coat(0x885244,'brick'), ox=coat(0x693d43,'brick')
const pierBrick=coat(0xac6751,'brick'), sand=coat(0xc68c65,'stone')
const soot=coat(0x473444,'stone'), ochre=coat(0xd48639,'paint')
const enamel=coat(0x3c5762,'paint'), zinc=coat(0x767f84,'zinc')
const low=-14.76,row=4.04,shoulder=low+14*row,loft=low+16*row
const liftW=9.128,liftX=(23-liftW)/2

// The old goods doors on the quay form one cut up the mill. They keep
// their paired covers, roller tracks and the projecting wooden bumper.
function loading(d,x,y,w,j,near) {
  const {b}=d
  const a=w*.77
  plane(b,x,y+.15,a,3.52,.059,iron)
  for(const s of [-1,1]) {
    const u=x+s*(a*.25+.026)
    plane(b,u,y+.199,a*.46,3.314,.108,j%4===0?patina:enamel)
    pane(d,u,y+2.408,a*.42,.908,'steel',.15)
  }
  b.box(x,y+3.624,.153,a+.373,.148,.29,iron)
  b.box(x,y+.127,.258,a+.103,.189,.553,sand)
  near(b=>{
    for(const s of [-1,1]) {
      const u=x+s*a*.465
      const v=x+s*.112
      b.quad([u-.047,y+.34,.154],[u+.047,y+.34,.154],
        [v+.047,y+2.123,.154],[v-.047,y+2.123,.154],patina)
      plane(b,x+s*.151,y+1.207,.055,.381,.192,brass)
    }
    if(j===10 || j===6)rails(b,x,y+.228,.473,a,.96,iron,.88)
  })
}

function bay(d,i,w,near,block) {
  const {b}=d,side=i%2,upper=i===1,n=5,step=(w-.36)/n
  const band=ledges(b,near)
  const high=upper?loft:shoulder
  wall(d,w,-19.27,high,clay)
  const topAt=j=>upper||i===0&&j>2||i===2&&j<2?loft:shoulder
  if(!side) {
    const x=i===0?liftX:-liftX
    wall(d,liftW,shoulder,loft,clay,2,x)
  }

  for(let j=0;j<n;j++) {
    const x=(j+.5-n*.5)*step
    const master=topAt(j),count=master===loft?16:14,first=upper?7:0
    const freight=i===2 && j===1
    if(!freight)plane(b,x,low+row*first+.12,step-.46,master-low-row*first-.27,.029,ox)
    for(let k=first;k<count;k++) {
      const y=low+row*k
      if(freight) {
        loading(d,x,y,step,k,near)
        continue
      }
      const rise=k===count-1?.16:0
      const state=k===8&&j!==2?'bright':k===4?'soft':undefined
      pane(d,x,y+.596,step-.977,2.774+rise,'steel',.085,state)
      band(x,y+.586,step-.733,.23,k%4===1?sand:soot,sand,.17)
      if(k===count-1 || k===6) {
        const key=y+3.629,v=step*.416
        b.quad([x-v,key-.083,.139],[x+v,key-.083,.139],[x+v,key+.158,.139],[x-v,key+.158,.139],pierBrick)
        b.quad([x-.133,key-.113,.201],[x+.133,key-.113,.201],[x+.227,key+.276,.201],[x-.227,key+.276,.201],sand)
      }
    }
  }
  for(let j=0;j<=n;j++) {
    const x=(j-n*.5)*step
    const crown=topAt(Math.max(0,j-1))===loft||topAt(Math.min(n-1,j))===loft?loft:shoulder
    const end=!j||j===n,y=upper&&!end?low+row*7:low
    const w=end?.348:.547
    pier(b,x,y,w,crown-y-.119,.36,pierBrick,clay)
    plane(b,x,y+.411,w*.475,crown-y-.92,.386,clay)
    b.box(x,crown-.579,.185,.631,.396,.542,sand)
    b.box(x,crown-.394,.212,.775,.143,.612,soot)
    b.box(x,crown+.234,.214,.763,.168,.61,sand)
  }
  mould(b,w,low,[[-.105,0],[-.094,.32,soot],[.058,.425,sand],[.116,0,shade]])
  mould(b,w,low+row*7,[[-.169,0],[-.161,.183,soot],[.15,.198,pierBrick],[.181,0,sand]])
  if(i===2) {
    const x=-step
    // The falls must clear the sill all the way to the bottom doors.
    b.box(x,loft-.33,.506,3.89,.258,1.103,ochre)
    block(x,loft-.46,.506,3.89,.285,1.103)
    for(const s of [-1,1])b.beam([x+1.66*s,loft-1.758,.088],[x+1.66*s,loft-.353,.983],.122,.106,iron)
  }
  if(i===1) {
    // Strapped iron downpipes bracket the painted ship chandler's mark.
    for(const k of [-1,1]) {
      const x=k*(w/2-.911)
      b.rod([x,low,0.125],[x,loft,.125],.106,lead,7,.106,false)
      near(b=>{
        for(let j=0;j<16;j++)b.box(x,low+j*row+.721,.121,.288,.126,.27,iron)
      })
    }
  }
}

function edge(b,w,y) {
  mould(b,w,y,[[-.391,0],[-.373,.267,soot],[-.167,.313,sand],[-.142,.169,clay],
    [.361,.169,pierBrick],[.391,.291,soot],[.506,.291,sand],[.521,-.273,zinc],
    [.399,-.273,soot],[.384,-.214,clay],[-.016,-.214,ox]])
}

function caps(d) {
  const {b,r}=d
  const split=liftX-liftW*.5
  const rem=r.w-liftW
  // The line of piers continues above the lower north-light shedding.
  orient(d,split,0,-Math.PI*.5,()=>{
    wall(d,r.d,shoulder,loft,clay)
    const step=(r.d-.36)/5
    for(let j=-2;j<=2;j++) {
      const x=j*step
      if(j===-1)door(b,x,shoulder)
      else pane(d,x,shoulder+.71,step-.96,2.687)
      pane(d,x,shoulder+row+.71,step-.96,2.687)
      if(j<2)pier(b,x+step*.5,shoulder,.548,loft-shoulder,.26,pierBrick)
    }
  })
  for(const [w,x,y] of [[rem,-liftW*.5,shoulder],[liftW,liftX,loft]]) {
    deck(d,y,w,r.d,x)
    sides(d,(i,span,near,block)=>{
      if(y===shoulder&&i===1)return
      edge(b,span,y)
      block(0,y,-.071,span,.492,.318,{grip:false,tag:'parapet'})
    },w,r.d,x)
  }
  const x=liftX,z=1.769,a=x-3.117,c=x+3.117,y=loft+3.097,t=y+1.836
  // Ventilated rope room beneath a double-pitched folded-zinc hood.
  b.box(x,loft+1.548,z,6.234,3.096,9.362,pierBrick)
  solid(d,x,loft,z,c-a,y-loft,9.362)
  // The slope axis is local Z. Turn it across the two zinc pitches.
  const rise=t-y
  for(const side of [-1,1]) {
    const run=c-x
    solid(d,x+side*run/2,y-rise/2,z,9.362,rise,run,
      {yaw:Math.PI/2,slope:-side*rise/run})
  }
  for(const s of [-1,1]) {
    const p=z+s*4.681
    orient(d,x,p,s===1?0:Math.PI,()=>{
      b.tri([-3.117,y,0],[3.117,y,0],[0,t,0],pierBrick)
      pane(d,-1.295,loft+.581,2.454,2.256)
      if(s===1)door(b,1.08,loft,ochre)
      else pane(d,1.295,loft+.581,2.454,2.256)
      plane(b,0,y+.051,1.418,.881,.054,iron)
      for(let i=0;i<5;i++)plane(b,0,y+.185*i+.12,1.456,.063,.146,lead)
    })
    orient(d,x+s*3.117,z,Math.PI*s*.5,()=>{
      for(let j=-1;j<=1;j++)pane(d,j*2.936,loft+.739,2.611,1.905)
    })
  }
  b.quad([a,y,z+4.689],[x,t,z+4.689],[x,t,z-4.689],[a,y,z-4.689],patina)
  b.quad([x,t,z+4.689],[c,y,z+4.689],[c,y,z-4.689],[x,t,z-4.689],enamel)
  for(const u of [a,c,x])b.box(u,u===x?t:y,z,.22,.163,9.81,zinc)
  for(const v of [-4.712,4.712])for(const u of [a,c])
    b.beam([u,y,z+v],[x,t,z+v],.11,.121,zinc)
}

function saws(d) {
  const {b}=d
  // A service path between the glass sheds and the mill door.
  const l=-10.206,r=-.39,y=shoulder,t=y+2.449
  for(let i=0;i<4;i++) {
    const z=9.772-4.912*i,a=z-1.099,c=z-4.872
    b.quad([l,t,a],[r,t,a],[r,y,c],[l,y,c],i===2?enamel:patina)
    b.box((r+l)/2,t,a,r-l+.271,.14,.205,zinc)
    b.box((r+l)/2,y+.063,z,r-l+.116,.133,.25,iron)
    b.tri([l,y,c],[l,y,z],[l,t,a],clay)
    b.tri([r,y,z],[r,y,c],[r,t,a],pierBrick)
    for(let j=0;j<4;j++) {
      const x=l+(r-l)*j/4,u=x+(r-l)/4
      const {style,uv}=d.kit.atlas.pane('steel',i===1?'bright':j===2||i===2?'soft':'dark',d.seed++,false)
      d.kit.glass.quad([x,y,z],[u,y,z],[u,t,a],[x,t,a],style,uv)
      b.beam([x,y,z],[x,t,a],.062,.091,lead)
    }
    b.beam([r,y,z],[r,t,a],.082,.111,zinc)
    // Both sloping solids fill down to the deck at the shared ridge.
    const rise=t-y
    for(const end of [c,z])
      solid(d,(l+r)/2,y-rise/2,(a+end)/2,r-l,rise,Math.abs(a-end),{slope:rise/(a-end)})
  }
}

function stack(d) {
  const {b}=d,x=8.221,z=-6.143
  const rings=[[loft,2.464],[loft+.41,2.491,soot],[loft+.51,2.301,sand],
    [loft+3.91,2.03,ox],[loft+4.075,2.138,soot],[loft+4.24,2.094,sand],
    [59.221,1.735,clay],[59.551,1.726,sand],[61.811,1.577,clay],
    [62.229,1.555,sand],[63.819,1.472,clay],[63.836,1.621,sand],
    [64.15,1.663,soot],[64.32,1.831,pierBrick],[64.86,1.832,ox],[65,1.911,soot]]
  for(let i=1;i<rings.length;i++) {
    const [y,a]=rings[i-1],[t,c,p]=rings[i]
    b.rod([x,y,z],[x,t,z],a,p,14,c,false)
  }
  b.rod([x,64.971,z],[x,65,z],1.91,soot,14)
  b.rod([x,64.98,z],[x,65.012,z],1.412,iron,14)
  drum(d,x,z,loft,loft+4.21,2.16)
  drum(d,x,z,loft+4.21,59.24,1.842)
  drum(d,x,z,59.24,63.83,1.573)
  drum(d,x,z,63.83,65,1.794)
  d.kit.detail(b=>{
    const p=(h,a)=>[x+a,h,z+(65-h)*.059+1.739]
    for(const s of [-1,1])b.beam(p(loft,.295*s),p(64.056,.295*s),.058,.071,iron)
    for(let i=0;i<38;i++) {
      const y=loft+.257+i*.391
      b.rod(p(y,-.31),p(y,.31),.032,lead,3,.032,false)
    }
    for(const t of [loft+1.844,loft+7.894,loft+12.649])
      b.beam([x,t,z+.734],p(t,0),.632,.074,iron)
    b.box(x,64.52,z+1.834,.593,.146,.161,lamp)
  })
}

function winch(d) {
  const {b,r}=d,x=(r.w-.36)/5,y=loft,z=-r.d*.5
  for(const s of [-1,1]) {
    const foot=x+s*1.829
    b.box(foot,y+.159,z+2.514,.611,.318,3.519,iron)
    b.beam([foot,y+.243,z+.839],[x+s*.106,y+4.881,z+.879],.207,.237,ochre)
    b.beam([foot,y+.219,z+4.18],[x+s*.106,y+4.746,z+.977],.164,.183,ochre)
    solid(d,foot,y,z+2.514,.565,.434,3.519)
    // The two stays are open between their feet. Use short colliders at
    // the actual supports so the rigger can walk between them.
    for(const t of [.226,.694]) {
      const u=foot*(1-t)+(x+s*.106)*t,h=y+.205+t*4.5-1.053
      solid(d,u,h,z+.817,.447,2.107,.239,{grip:false,tag:'brace'})
      solid(d,u,h,z+4.18-t*3.19,.416,2.107,.664,{grip:false,tag:'brace'})
    }
  }
  b.box(x,y+4.84,z+1.534,.429,.368,5.96,ochre)
  b.box(x,y+4.994,z+1.534,.514,.103,5.996,iron)
  b.box(x,y+.401,z+3.715,1.47,.81,1.19,patina)
  b.rod([x-.889,y+1.079,z+3.715],[x+.889,y+1.079,z+3.715],.476,iron,9)
  b.rod([x-.194,y+4.619,z-1.158],[x+.194,y+4.619,z-1.158],.323,iron,9)
  for(const s of [-1,1])b.beam([x+.113*s,y+4.602,z-1.331],[x+.113*s,y-.984,z-1.331],.029,.039,iron)
  b.box(x,y-.971,z-1.331,.397,.398,.297,ochre)
  d.kit.detail(b=>{
    b.rod([x,y+1.129,z+4.173],[x,y+4.683,z+4.156],.043,iron,4,.043,false)
    b.rod([x-.228,y-.987,z-1.331],[x+.228,y-.987,z-1.331],.101,iron,7)
    b.line([[x,y-1.146,z-1.331],[x,y-1.285,z-1.331],[x+.054,y-1.428,z-1.331],
      [x+.17,y-1.477,z-1.331],[x+.241,y-1.38,z-1.331]],.044,iron,4)
    for(const s of [-1,1]) {
      const u=x+s*.642
      b.rod([u,y+1.079,z+3.715],[u+s*.123,y+1.079,z+3.715],.533,ochre,8)
      b.box(x+s*.218,y+4.829,z+.956,.067,.433,.71,iron)
      b.box(x+s*.264,y+4.797,z+.92,.055,.153,.225,zinc)
      for(const v of [1.061,3.971])b.box(x+s*1.829,y+.354,z+v,.439,.113,.397,ochre)
    }
    for(let i=-3;i<=3;i++) {
      const u=x+.148*i
      b.rod([u,y+1.079,z+3.715],[u+.079,y+1.079,z+3.715],.491,lead,9,.491,false)
    }
  })
  solid(d,x,y+4.657,z+1.534,.514,.392,5.996)
  solid(d,x,y,z+3.711,1.688,1.592,1.211)
}

export function wick(d) {
  const {r}=d
  solid(d,0,-19.27,0,r.w,shoulder+19.27,r.d)
  solid(d,liftX,shoulder,0,liftW,loft-shoulder,r.d)
  sides(d,(...args)=>bay(d,...args))
  caps(d)
  saws(d)
  stack(d)
  winch(d)
}
