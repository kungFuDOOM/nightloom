const dark={kind:'iron',color:0x302e43},steel={kind:'iron',color:0x627680}
const wood={kind:'wood',color:0xb8693f},heart={kind:'wood',color:0x80432d}
const bone={kind:'paint',color:0xf8dfae},inset={kind:'cloth',color:0x1e4952}
const melon={kind:'paint',color:0xf5712d}, sail={kind:'cloth',color:0xdb4d3b}
const sides=[-1,1]

// Scraps of last week's autumn, caught in the hardware or blown
// halfway across the sideline. The crease catches a little skylight.
function leaf(b,x,z,size,yaw,color){
  const front={kind:'paint',color},back={...front,ao:.66}
  b.push(x,.006,z,yaw)
  const p=(i,j,y=0)=>[i*size,y*size,j*size]
  for(const s of sides){
    const pts=[p(0,-.93),p(.306*s,-.213),p(.49*s,-.38),p(.45*s,-.083),
      p(.997*s,0,.077),p(.754*s,.431),p(.267*s,.417),p(.353*s,.748),p(0,.64)]
    const centre=p(0,.09,.143)
    for(let i=1;i<pts.length;i++){
      if(s<0)b.tri(centre,pts[i-1],pts[i],front)
      else b.tri(centre,pts[i],pts[i-1],back)
    }
  }
  b.tri(p(0,.47,.097),p(-.093,1.25),p(-.037,1.25),front)
  b.pop()
}

function strap(b,p,q,r=.012,c=dark){
  b.rod(p,q,r,c,4,r,false)
}

function gymBag(b,hit,u,v) {
  b.push(u,.493,v)
  b.rod([-.376,.177,0],[.376,.177,0],.186,inset,9)
  hit(u,.672,v,.751,.357,.364)
  hit(u,.921,v,.372,.146,.119)
  b.box(0,.359,0,.591,.021,.037,dark)
  b.box(.16,.372,0,.062,.022,.039,bone)
  b.box(0,.153,.168,.407,.139,.071,sail)
  b.box(0,.218,.198,.414,.037,.018,bone)
  b.box(.125,.197,.211,.023,.071,.017,dark)
  b.box(.125,.176,.218,.024,.024,.006,melon)
  for(const k of sides){
    b.rod([k*.345,.177,0],[k*.389,.177,0],.172,dark,9)
    b.rod([k*.22,.177,0],[k*.272,.177,0],.196,melon,9,.196,false)
    for(const j of sides){
      const end=[j*.137,.47,k*.031]
      strap(b,[j*.246,.285,k*.15],end,.021)
      strap(b,end,[0,.494,k*.024],.021)
    }
  }
  b.pop()
}

function towel(b,hit,x) {
  // A team towel slung over the back slat, one end longer than the other.
  const point=(i,y,v)=>[x+(i-3)*.074,y,v+.018*Math.sin(i*2.41)]
  for(let k=0;k<6;k++){
    const height=i=>.644+.033*Math.sin(i*1.41)
    const shade=k%2?sail:{...sail,ao:.81}
    const p=i=>point(i,height(i),-.197)
    const top=i=>point(i,1.017,-.224),back=i=>point(i,1.017,-.356)
    const q=i=>point(i,.829,-.433)
    b.quad(p(k),p(k+1),top(k+1),top(k),shade)
    b.quad(top(k),top(k+1),back(k+1),back(k),shade)
    b.quad(back(k),back(k+1),q(k+1),q(k),shade)
    const hem=(i,h)=>point(i,height(i)+h,-.188)
    b.quad(hem(k,.056),hem(k+1,.056),hem(k+1,.093),hem(k,.093),bone)
  }
  hit(x,.907,-.397,.446,.202,.092)
  hit(x,.815,-.212,.444,.394,.048)
}

function shoes(b,hit,x,z){
  // High-tops, the right shoe kicked out a little. Each cutting pattern
  // narrows towards the heel, from the rubber soles up to the collars.
  const pattern=[[0,1],[.74,.915],[1,.62],[.91,-.67],[.65,-.94],
    [0,-1],[-.67,-.94],[-.91,-.63],[-1,.68],[-.68,.937]]
  const cut=(y,r,toe,heel)=>pattern.map(([i,k])=>[i*r,y,(toe+heel+k*(toe-heel))/2])
  for(const j of sides){
    const u=x+.096*j,v=z+.04*j,yaw=j===1?.308:-.073
    b.push(u,.003,v,yaw)
    let last=cut(0,.054,.133,-.135)
    const section=(next,c)=>{
      for(let i=0;i<pattern.length;i++){
        const k=(i+1)%pattern.length
        b.quad(last[i],last[k],next[k],next[i],c)
      }
      last=next
    }
    section(cut(.011,.058,.143,-.143),dark)
    section(cut(.037,.058,.143,-.143),bone)
    section(cut(.068,.056,.132,-.141),sail)
    section(cut(.085,.054,.088,-.14),bone)
    section(cut(.152,.053,.009,-.135),sail)
    section(cut(.172,.055,.004,-.132),inset)
    section(cut(.177,.043,-.014,-.117),bone)
    for(let i=0;i<pattern.length;i++){
      b.tri([0,.161,-.064],last[i],last[(i+1)%pattern.length],dark)
    }
    for(let k=0;k<4;k++){
      const h=.153-.016*k,w=.017+.019*k
      for(const s of sides)strap(b,[-.034*s,h,w],[.034*s,h-.011,w+.011],.005,bone)
    }
    b.pop()
    hit(u,.054,v,.117,.108,.285,yaw)
    hit(u-Math.sin(yaw)*.062,.145,v-Math.cos(yaw)*.062,.112,.074,.151,yaw)
  }
}

function ball(b,hit,x,z){
  const r=.126
  b.push(x,r,z,-.486)
  b.sphere(0,0,0,r,r,r,melon,14,8)
  const n=24
  const seam=(j,k,s)=>{
    const a=k*Math.PI*2/n
    const bend=j===1||j===2?(j===1?.813:-.813)+.239*Math.cos(2*a):0
    const u=Math.sin(bend+s),v=Math.cos(bend+s)
    const p=Math.cos(a)*v,q=Math.sin(a)*v
    const x=j===3?u:p,y=j===3?q:u,z=j===3?p:q
    return [(x*.89-y*.456)*.129,(x*.456+y*.89)*.129,z*.129]
  }
  for(let j=0;j<4;j++)for(let k=0;k<n;k++){
    const a=seam(j,k,-.048),c=seam(j,k+1,-.048),d=seam(j,k+1,.048),e=seam(j,k,.048)
    b.quad(a,e,d,c,dark)
  }
  b.pop()
  // Inset the horizontal corners of the contact box to follow the curve.
  hit(x,r,z,.202,.252,.202)
}

function bottle(b,hit,x,z){
  b.rod([x,.49,z],[x,.71,z],.05,bone,8,.049)
  b.rod([x,.542,z],[x,.668,z],.054,sail,8,.054,false)
  b.rod([x,.71,z],[x,.742,z],.05,bone,8,.032,false)
  b.rod([x,.742,z],[x,.78,z],.032,dark,8)
  hit(x,.635,z,.105,.29,.105)
}

function notches(b){
  // Tally marks scratched in the varnish, and exposed grain.
  const raw={kind:'wood',color:0xedaf65}
  for(const u of [-.676,-.465,-.271]){
    for(let j=0;j<(u<-.4?4:2);j++){
      const x=u+j*.032
      const y=.933+Math.sin(x*23)*.018
      b.tri([x,y-.047,-.223],[x+.014,y-.039,-.223],[x+.019,y+.041,-.223],raw)
    }
    if(u<-.4)b.tri([u-.012,.936,-.22],[u+.139,.959,-.22],[u,.951,-.22],raw)
  }
  for(const u of [-1.747,-.84,-.558,.314,.927,1.776]){
    const z=.211+.033*Math.sin(u*7)
    b.tri([u-.142,.496,z],[u+.081,.496,z],[u,.496,z-.016],raw)
    b.tri([u-.031,.496,z+.016],[u+.16,.496,z+.014],[u+.074,.496,z+.008],heart)
    b.tri([u-.107,.484,.289],[u,.474,.289],[u+.122,.489,.289],raw)
  }
  for(const u of [-1.691,0,1.691]){
    for(const z of [-.21,.223])b.rod([u,.492,z],[u,.5,z],.015,dark,5)
    for(const y of [.779,.937])b.rod([u,y,-.231],[u,y,-.221],.015,dark,5)
  }
}

export function bench(b,collide){
  // The bench runs north to south along the outer sideline. U follows
  // the planks and V points from the back boards towards the court.
  const x=-7.614,z=.686
  b.push(x,0,z,Math.PI/2)
  const hit=(u,y,v,w,h,d,yaw)=>collide(x+v,y,z-u,d,h,w,yaw)
  for(const u of [-1.691,0,1.691]){
    b.box(u,.058,0,.209,.116,.596,dark)
    b.box(u,.254,0,.132,.295,.498,steel)
    b.box(u,.39,0,.193,.067,.605,dark)
    b.box(u,.683,-.331,.092,.621,.088,dark)
    hit(u,.058,0,.209,.116,.596)
    hit(u,.259,0,.158,.305,.539)
    hit(u,.683,-.331,.092,.621,.088)
  }
  for(let j=0;j<4;j++)b.box(0,.453,(j-1.5)*.144,3.915,.079,.136,j===1?heart:wood)
  for(const k of sides){
    b.box(0,.867+k*.085,-.263,3.915,.142,.069,k>0?wood:heart)
    b.box(k*1.85,.952,-.221,.078,.141,.024,melon)
    b.box(k*1.744,.952,-.221,.057,.141,.024,bone)
  }
  hit(0,.454,0,3.915,.079,.568)
  hit(0,.867,-.263,3.915,.308,.071)
  notches(b)
  gymBag(b,hit,-1.307,.017)
  towel(b,hit,.606)
  shoes(b,hit,-.486,.331)
  ball(b,hit,2.347,.218)
  bottle(b,hit,1.331,.013)
  for(const [u,v,s,a,c] of [[-1.44,.34,.097,-1.12,0xd75f28],[-1.254,.224,.071,.6,0xf6a735],
    [-1.767,.473,.064,2.58,0xb85232],[-1.597,.392,.076,.744,0xfba443],
    [.22,.16,.062,-1.877,0xab462e],[.875,.649,.095,1.357,0xe4842f],
    [1.892,.132,.077,.443,0xc67229],[2.164,.423,.086,-.652,0xd2461d],
    [2.245,.467,.061,1.164,0xffad3c],[3.104,.257,.055,1.73,0xbe5438]]){
    leaf(b,u,v,s,a,c)
  }
  b.pop()
}
