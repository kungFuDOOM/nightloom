import {rng} from '../../batch.js'

const iron=color=>({kind:'iron',color})
const dark=iron(0x312e41), tin=iron(0x59656c), oxide=iron(0x5d3b40)
const copper=iron(0xa16a49), brass={kind:'zinc',color:0xf0bc71}
const pine={kind:'wood',color:0x31515b}, blue={kind:'wood',color:0x447275}
const cream={kind:'cloth',color:0xffdfaa}, red={kind:'cloth',color:0xcd3f37}
const denim={kind:'cloth',color:0x35567b}
const stone={kind:'stone',color:0xc19c78}
const clay={kind:'ceramic',color:0xb4503d}
const leaves=[0x245552,0x3e7959,0x568452,0x8a9c52].map(color=>({kind:'leaf',color}))

// The lower apartment looks out over the court. Its sill clears the
// neighbouring coping by a handspan.
export function skySills(f) {
  const gap=f.r.id==='Copley' && f.dir==='+x' ? .6 : .8
  return f.sills.filter(y=>y>f.chimney+gap)
}

export function courtWall(f) {
  if (!f.shared || f.letter || f.r.top<=f.chimney+5.8) return false
  return f.r.id==='Copley' || f.r.id==='Night owl' ||
    f.r.id==='Upstairs' || f.r.id==='The sparrows'
}

function strip(b,x,y,z,w,h,paint) {
  const a=x-w/2,c=x+w/2
  b.quad([a,y,z],[c,y,z],[c,y+h,z],[a,y+h,z],paint)
}

function head(b,x,y,w,p) {
  const l=x-w/2, r=x+w/2
  const a=[l,y,.132], c=[r,y,.132], d=[r+.054,y+.167,.162], e=[l-.054,y+.167,.162]
  b.quad([l,y,0],[r,y,0],c,a,p.shade)
  b.quad(a,c,d,e,p.mould)
  b.quad(e,d,[r+.054,y+.167,0],[l-.054,y+.167,0],p.lip)
  b.quad([l,y,0],a,e,[l-.054,y+.167,0],p.sand)
  b.quad(c,[r,y,0],[r+.054,y+.167,0],d,p.sand)
  b.quad([x-.084,y-.016,.164],[x+.084,y-.016,.164],
    [x+.136,y+.196,.171],[x-.136,y+.196,.171],stone)
}

function sill(b,x,y,w,p,rand) {
  const a=x-w/2,c=x+w/2
  b.quad([a,y-.151,.145],[c,y-.151,.145],[c,y,.213],[a,y,.213],p.sand)
  b.quad([a,y,.213],[c,y,.213],[c,y,0],[a,y,0],p.lip)
  b.quad([a,y-.151,0],[a,y-.151,.145],[a,y,.213],[a,y,0],p.sand)
  b.quad([c,y-.151,.145],[c,y-.151,0],[c,y,0],[c,y,.213],p.sand)
  b.quad([a,y-.151,0],[c,y-.151,0],[c,y-.151,.145],[a,y-.151,.145],p.shade)
  // Rain takes the old colour down the wall below one or two joints.
  strip(b,x,y-.219,.023,w*.972,.085,p.shade)
  if (rand()>.68) return
  const k=x+(rand()-.5)*w*.85, h=.12+rand()*.309
  const stain={...p.sand,ao:.89}
  b.quad([k-.018,y-.19-h,.026],[k+.016,y-.205-h,.026],
    [k+.078,y-.229,.026],[k-.048,y-.219,.026],stain)
  b.tri([k+.104,y-.22-h*.714,.026],[k+.142,y-.219,.026],[k+.098,y-.219,.026],stain)
}

// Faded wooden louvres, folded back against the brick. Allow enough
// room between the slats for the near-black backing to show through.
function shutter(b,x,y,w,h,side) {
  const u=x+side*(w*.5+.291), a=u-.217,c=u+.217
  b.box(u,y+h*.5,.06,.478,h-.025,.108,pine)
  strip(b,u,y+.082,.122,.419,h-.164,dark)
  for(const edge of [a,c]) b.box(edge,y+h*.5,.137,.044,h-.03,.077,pine)
  for(let i=0;i<11;i++) {
    const v=y+.106+i*(h-.20)/11
    const d=.133+(i===3 ? .023 : 0)
    b.quad([a,v,d+.03],[c,v,d+.03],[c,v+.098,d],[a,v+.098,d],i%5===3 ? pine : blue)
  }
  for (const t of [.13,h*.5,h-.13]) strip(b,u,y+t,.191,.478,.065,blue)
  for (const t of [.272,h-.271]) strip(b,u-side*.217,y+t,.186,.133,.062,oxide)
}

function guard(b,x,y,w,cloth) {
  for (const t of [.091,.316,.541,.766])
    b.rod([x-w*.5,y+t,.136],[x+w*.5,y+t,.136],.021,dark,3,.021,false)
  for (const side of [-1,1]) b.box(x+side*(w*.5-.033),y+.406,.117,.061,.817,.103,tin)
  if (!cloth) return
  // A towel doubled over the top rail, with a slightly crooked dry hem.
  const point=(i,t)=>[x-.405+i*.113+.058*t,y+.785-.666*t-.009*i,
    .176+.024*Math.cos(i*2.6+t)+.009*t]
  const rows=[0,.612,.668,.705,.736,1]
  for (let i=0;i<5;i++) {
    for (let k=1;k<rows.length;k++) {
      const a=rows[k-1], c=rows[k]
      b.quad(point(i,c),point(i+1,c),point(i+1,a),point(i,a),k%2 ? cloth : cream)
    }
  }
  for (const u of [-.316,.055]) b.box(x+u,y+.772,.176,.034,.133,.076,stone)
}

// Keep the projecting leaves against the brick. Their fold catches the
// low light, and each blossom gets its own small, uneven silhouette.
function boxGarden(b,x,y,w,seed,paint,bloom) {
  const rand=rng(seed)
  b.box(x,y+.085,.128,w,.178,.146,paint)
  b.box(x,y+.165,.132,w+.063,.055,.165,paint===clay ? copper : blue)
  strip(b,x,y+.028,.208,w-.11,.023,dark)
  const n=Math.floor(w/.074)
  for (let i=0;i<n;i++) {
    const u=x+w*((i+.5)/n-.5), t=y+.244+rand()*.207
    const d=(i%2 ? 1 : -1)*(.062+rand()*.113)
    const a=[u,y+.17,.141], c=[u+d*.44-.082,t-.044,.127]
    const e=[u+d*.44+.082,t-.044,.142], v=[u+d,t+.083,.188]
    const m=[u+d*.31,t-.082,.214]
    b.tri(a,m,c,leaves[i%3]).tri(c,m,v,leaves[(i+1)%4])
    b.tri(a,e,m,leaves[1+i%3]).tri(m,e,v,leaves[i%3])
    if (i%4!==2) continue
    const height=t+.104, core=[u,height,.211]
    b.tri([u-.022,y+.166,.105],[u+.023,y+.166,.105],core,leaves[2])
    const petal=(k,r,z)=>[u+Math.sin(i+k)*r,height+Math.cos(i+k)*r,z]
    const step=Math.PI*.4
    for (let j=0;j<5;j++) {
      const angle=j*step, tip=petal(angle,.065+.018*rand(),.184)
      b.tri(core,petal(angle+.5*step,.042,.169),tip,bloom)
      b.tri(core,tip,petal(angle-.5*step,.042,.169),bloom)
      b.tri([u,height,.218],petal(angle+step,.026,.207),petal(angle,.026,.207),brass)
    }
  }
  // Ivy drapes across the lower lip, growing towards the damp corner.
  const sign=seed%2 ? 1 : -1
  for (let i=0;i<8;i++) {
    const k=i%2 ? .086 : -.092
    const u=x+sign*w*.376+.041*Math.sin(i*.745), v=y+.216-i*.056
    const a=[u,v,.216], d=[u+k,v-.023,.217], c=[u+k*.572,v-.101,.215]
    const next=u+.041*(Math.sin((i+1)*.745)-Math.sin(i*.745))
    b.quad([next-.009,v-.06,.217],[next+.009,v-.06,.217],
      [u+.009,v,.217],[u-.009,v,.217],leaves[0])
    if (k>0) b.tri(a,c,d,leaves[i%4])
    else b.tri(a,d,c,leaves[i%4])
  }
}

// Seams and slip joints stand proud of the rain leader. The little wire
// beside it runs from a switch box to a second clamp on this same wall.
function rain(b,x,low,top,sills,side) {
  b.rod([x,low,.122],[x,top,.122],.061,oxide,6,.061,false)
  b.rod([x,top-.275,.122],[x,top,.122],.065,copper,6,.089,false)
  for(const y of sills) {
    b.box(x,y+.206,.078,.234,.069,.131,dark)
    b.rod([x,y+.177,.122],[x,y+.303,.122],.078,tin,6,.067,false)
  }
  const u=x+side*.31,v=top-2.674
  b.box(u,v,.093,.308,.395,.166,tin)
  strip(b,u,v-.068,.189,.23,.174,dark)
  for (let i=0;i<3;i++) strip(b,u,v-.048+i*.049,.203,.195,.021,tin)
  const cable=t=>[x+side*(.304-t*.211),v+.184+t*(top-v-.184),
    .106+.091*Math.sin(Math.PI*t)]
  for(let i=0;i<5;i++) b.rod(cable(i/5),cable((i+1)/5),.017,dark,3,.017,false)
}

function tie(b,x,y) {
  for(let i=0;i<5;i++) {
    const t=i*Math.PI*.4
    const tip=(u,r)=>[x+r*Math.sin(t+u),y+r*Math.cos(t+u),.066]
    b.tri(tip(.93,.113),tip(0,.232),tip(-.93,.113),oxide)
  }
  b.rod([x,y,.025],[x,y,.101],.083,oxide,5)
  b.rod([x,y,.095],[x,y,.154],.05,copper,5,0,false)
}

// A transistor radio tuned to the ball game, and a chipped enamel mug.
function kitchen(b,x,y) {
  b.push(x-.166,y-.001,.127)
  const mustard={kind:'paint',color:0xed9343}
  b.box(0,.124,0,.419,.248,.121,mustard)
  b.box(-.077,.123,.057,.232,.206,.03,dark)
  for(let i=0;i<7;i++) strip(b,-.076,.036+.026*i,.078,.218,.014,copper)
  strip(b,.12,.129,.072,.106,.057,dark)
  strip(b,.132,.136,.078,.011,.042,cream)
  for(const t of [.086,.153])
    b.rod([t,.073,.055],[t,.073,.087],.028,stone,7)
  for(const t of [-.137,.137]) b.box(t,.292,0,.021,.105,.026,dark)
  b.box(0,.345,0,.294,.022,.025,oxide)
  b.rod([.167,.23,0],[.348,.616,0],.009,tin,4,.006,false)
  b.rod([.167,.232,0],[.167,.267,0],.026,dark,6)
  b.rod([.431,0,0],[.431,.141,0],.062,pine,9,.074)
  b.rod([.431,.121,0],[.431,.146,0],.076,stone,9,.076,false)
  b.rod([.431,.139,0],[.431,.148,0],.066,oxide,9)
  for (const v of [.045,.119]) b.box(.523,v,0,.078,.018,.022,pine)
  b.box(.562,.082,0,.016,.093,.022,pine)
  strip(b,.422,.086,.075,.023,.032,stone)
  b.pop()
}

function shared(b,f) {
  const {r,pitch,cols,ww,wh}=f, sills=skySills(f)
  const rand=rng(f.seed+497), p=r.paint
  const full=r.id==='Copley' && sills.length>=2
  const center=j=>(j-(cols-1)*.5)*pitch
  for(const y of sills) {
    for(let j=0;j<cols;j++) {
      const x=center(j)
      sill(b,x,y,ww+.243,p,rand)
      if(full) head(b,x,y+wh+.013,ww+.16,p)
    }
  }
  const ties=full ? sills.at(-1)-.569 : r.top-1.615
  for(let j=full?1:0;j<cols-1;j+=2) tie(b,center(j+.5),ties)
  if (full) {
    // Kitchen windows beside the water tank, facing the basketball court.
    const [low,high]=sills.slice(-2)
    rain(b,center(4.5),f.chimney+.058,r.top-.379,sills,-1)
    rain(b,center(.5),f.chimney+.058,r.top-.379,sills,1)
    for(const j of [2,6,8]) {
      for(const side of [-1,1]) shutter(b,center(j),high,ww,wh,side)
    }
    for(const j of [0,3,4,7]) guard(b,center(j),low,ww+.144,j===4 ? red : j===0 ? denim : null)
    boxGarden(b,center(1),high,1.083,17,clay,cream)
    boxGarden(b,center(3),high,1.206,132,pine,red)
    boxGarden(b,center(6),high,1.25,55,clay,red)
    boxGarden(b,center(5),low,1.041,82,pine,cream)
    kitchen(b,center(4),high)
  } else if(r.id==='Night owl' && sills.length>=2) {
    const y=sills.at(-1)
    rain(b,center(1.5),f.chimney+.051,r.top-.396,sills,1)
    for(const j of [1,3,5]) guard(b,center(j),sills.at(-2),ww+.134,j===3 ? denim : null)
    for(const side of [-1,1]) shutter(b,center(4),y,ww,wh,side)
    boxGarden(b,center(2),y,1.185,35,clay,red)
  } else {
    boxGarden(b,center(1),sills.at(-1),1.067,f.seed,pine,red)
  }
}

export function court(b,f) {
  if (f.r.use!=='home') return
  if (courtWall(f)) return shared(b,f)
  const {r,dir,cols,pitch,sills,ww}=f
  const center=j=>(j-(cols-1)*.5)*pitch
  const y=sills.at(-1)
  if (r.id==='Night owl' && dir==='+z') {
    boxGarden(b,center(1),y,1.213,145,pine,red)
    guard(b,center(3),sills.at(-2),ww+.108,red)
  } else if (r.id==='The copper bay') {
    if(dir==='-z') boxGarden(b,center(0),y,1.236,154,clay,cream)
    if(dir==='+z') {
      guard(b,center(1),sills.at(-2),ww+.123,denim)
      boxGarden(b,center(2),y,1.082,91,clay,red)
    }
  }
}
