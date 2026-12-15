import { face, iron, pick } from './hall.js'
import { region } from './lettering.js'

const oxide={color:0x894e49,kind:'iron'}
const patina={color:0x477079,kind:'iron'}
const black={color:0x2a2736,kind:'iron'}
const galvanized={color:0xa28781,kind:'zinc'}

// Small paired-angle strings make a legible zigzag even from above. All the
// square-section pickets are thin blades, with solid rails and end posts.
function stairs(b,x,y,dy,sgn,finish) {
  const x0=x-sgn*.98,y0=y-dy
  for(const z of [.25,.878]){
    b.beam([x0,y0,z],[x+sgn*.98,y,z],.079,.087,finish)
    b.beam([x0,y0+.83,z],[x+sgn*.98,y+.83,z],.031,.033,finish)
  }
  for(let i=0;i<13;i++){
    const u=(i+.5)/13,px=x0+sgn*1.96*u,py=y0+u*dy
    b.quad([px-.104,py,.9],[px+.104,py,.9],[px+.104,py,.24],[px-.104,py,.24],i%4?iron:oxide)
    if(i%2) face(b,px,py,.021,.82,.877,finish)
  }
}

function landing(job,x,y,sgn,finish) {
  const {ironwork:b}=job
  const wide=2.88
  const z=1.02
  b.box(x,y-.063,z,wide+.085,.133,.074,finish)
  b.box(x,y-.064,.135,wide,.12,.077,iron)
  b.box(x,y+.924,z,wide+.114,.046,.064,finish)
  face(b,x,y+.733,wide,.025,z,finish)
  for(let i=0;i<21;i++){
    const u=(i/20-.5)*wide+x
    if(i%10===0) b.box(u,y+.46,z,.05,.93,.047,finish)
    else face(b,u,y,.021,.92,z,i===11?oxide:finish)
    if((u-x)*sgn<-.16) continue
    b.quad([u-.051,y,z],[u+.051,y,z],[u+.051,y,.1],[u-.051,y,.1],iron)
  }
  for(const side of [-1,1]){
    const u=x+side*wide/2
    b.box(u,y-.064,z/2,.054,.115,z,iron)
    b.box(u,y+.92,z/2,.046,.055,z,finish)
    for(let i=0;i<7;i++){
      const v=.11+.13*i
      b.quad([u,y,v],[u,y,v+.018],[u,y+.92,v+.018],[u,y+.92,v],finish)
    }
    b.beam([u,y-.094,.939],[u,y-.818,.01],.057,.072,iron)
    b.beam([u,y-.094,.423],[u,y-.385,.63],.055,.066,iron)
  }
}

function escape(job,spec,x,dy) {
  const {ironwork:b,rnd}=job
  const finish=pick(rnd,[iron,iron,oxide,patina])
  for(let k=0;k<spec.floors;k++){
    const y=-.47-(k+.91)*dy
    const s=k%2===0?1:-1
    landing(job,x,y,s,finish)
    if(k<spec.floors-1) stairs(b,x,y,dy,s,finish)
    else {
      const u=x-s*1.099
      // Stow the drop ladder in guides on the lower beam and rail.
      // Leave room for a kick away from the brick below the landing.
      for(let i=0;i<9;i++) face(b,u,y+1.38-.2*i,.53,.03,1.09,finish)
      for(const side of [-1,1]){
        const post=u+side*.27
        b.box(post,y+.63,1.09,.033,2.01,.041,finish)
        for(const v of [-.064,.924]) b.box(post,y+v,1.073,.068,.052,.106,iron)
      }
    }
    job.solid(x,y-.07,.57,3,.14,1,'landing')
  }
  // Fixed access ladder against the wall, stopping short of the coping.
  const u=x+.97
  for(let i=0;i<2;i++) b.box(u+.457*i,(-.71-.91*dy)*.5,.24,.045,.23+.91*dy,.039,finish)
  for(let i=1;i<4*dy;i++) face(b,u+.23,-.26-i*.246,.457,.029,.239,finish)
  for(const v of [u,u+.457]) b.box(v,-.311,.13,.047,.054,.237,finish)
}

function downspout(job,x,grade,dy,finish) {
  const {ironwork:b}=job
  // A camera tracking the brick at a glancing angle can slip straight
  // behind the pipe. Include its brackets in the optical profile.
  job.profile(x,(grade-.18)*.5,.195,-grade-.66,.235)
  b.box(x,-.53,.191,.27,.264,.22,finish)
  b.rod([x,-.85,.199],[x,-.652,.199],.077,finish,7,.12,false)
  b.rod([x,grade+.37,.199],[x,-.846,.199],.076,finish,7,.076,false)
  for(let i=0;i<6;i++){
    const y=-.881-i*dy
    if(y<grade+1) break
    b.box(x,y,.129,.21,.076,.236,iron)
    b.rod([x,y-.054,.199],[x,y+.023,.199],.087,i===2?oxide:finish,7,.088,false)
  }
  b.rod([x,grade+.39,.199],[x,grade+.175,.367],.08,finish,6,.081,false)
}

function tube(job,x,y,width,warm) {
  const {ironwork:b}=job
  // A shallow housing against the lintel leaves the wall lane clear.
  job.profile(x,y+.04,width+.16,.156,.247)
  const glow=warm?0xffbc7f:0x72dee5
  b.box(x,y+.05,.155,width+.16,.16,.12,iron)
  b.box(x,y,.217,width,.072,.05,{color:glow,glow:1.64})
  face(b,x,y-.043,width-.16,.047,.247,{color:0xffe9d3,glow:1.66})
  for(const s of [-1,1]) b.box(x+s*width*.39,y+.025,.089,.059,.207,.183,black)
}

function conduit(job,x1,x2,y,stairs) {
  const {ironwork:b}=job
  job.profile((x1+x2)*.5,y,x2-x1,.044,.155)
  // Recess the run behind the brick at each escape. The final bend
  // returns to the surface clear of the rails and both end braces.
  let start=x1
  for(const x of stairs){
    const end=x-2.78
    b.box((start+end)*.5,y,.191,end-start,.036,.042,iron)
    start=x+2.78
    for(const u of [end,start]) b.box(u,y,.094,.04,.04,.212,iron)
  }
  b.box((start+x2)*.5,y,.191,x2-start,.036,.042,iron)
  b.box(x1,y-.39,.192,.039,.78,.044,iron)
  b.box(x2,y-.36,.192,.039,.72,.044,iron)
  for(const x of [x1,x2]){
    job.profile(x,y-.57,.25,.4,.188)
    b.box(x,y-.57,.12,.271,.39,.215,iron)
    b.box(x,y-.572,.223,.224,.32,.035,patina)
  }
}

export function ironwork(job,spec,side,{n,span,grade,floorHeight,alley}) {
  const {aged,rnd}=job
  const bay=i=>.31+(i+.5)*span
  const ladders=spec.ladders[side]??[]
  for(const at of ladders) escape(job,spec,bay(at),floorHeight)
  const outlet=pick(rnd,[iron,oxide,patina,galvanized])
  for(let i=1;i<n;i+=4) {
    const [first,last]=spec.signs[side]??[]
    if(i>first && i<=last)continue
    // Leave the end braces of a fire escape clear. In loading alleys
    // the next jamb carries the rubber fender and shutter controls.
    const stair = ladders.find(at => at===i || at===i-1)
    const pier = stair==null ? i : i+(stair===i ? -1 : 1)*(alley ? 2 : 1)
    downspout(job,.31+pier*span,grade,floorHeight,outlet)
  }
  if(alley) conduit(job,.62,bay(n-1),grade+4.46,ladders.map(bay))
  for(let i=alley?1:2;i<n;i+=alley?3:5) {
    const adjacent=ladders.some(at=>Math.abs(at-i)===1)
    const width=adjacent ? Math.min(span*.43,Math.max(.6,2*(span-2.84))) : span*.43
    tube(job,bay(i),grade+3.98,width,i%3!==0 && !(spec.name==='D'&&i===7))
  }
  const sign=alley?'doors':'labels'
  const at=bay(alley?1:2)
  if((spec.name==='A' && (side===3||side===2))||(spec.name==='D' && side===1)){
    const y=grade+3.31
    job.ironwork.box(at,y+.244,.201,1.92,.489,.151,iron)
    face(aged,at,y,1.92,.49,.289,{color:0xe9d1bc,kind:'paint'},region(sign))
  }
}
