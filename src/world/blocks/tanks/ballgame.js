// The last seat in the bleachers, on top of the Night owl.
import { rng } from '../../batch.js'

const sides=[-1,1]
const ink={kind:'paint',color:0x19192c}
const brass={kind:'iron',color:0xe9aa59}
const chrome={kind:'zinc',color:0xeadac2}
const shell={kind:'paint',color:0xffe3ae}
const cherry={kind:'wood',color:0x9e5032}
const stain={kind:'wood',color:0x562e32}
const wool={kind:'cloth',color:0xf6dfaf}
const honey={kind:'cloth',color:0xf9b142}
const red={kind:'cloth',color:0xe63d2c}
const blue={kind:'cloth',color:0x173358}

function panel(b,x,y,z,w,h,c) {
  const l=x-w/2,r=x+w/2
  b.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],c)
}

function flat(b,x,y,z,w,d,c) {
  const l=x-w/2,r=x+w/2,f=z+d/2,t=z-d/2
  b.quad([l,y,f],[r,y,f],[r,y,t],[l,y,t],c)
}

function rug(b) {
  const u=rng(811)
  const warp={kind:'cloth',color:0xb44836}, wine={kind:'cloth',color:0x682339}
  const contact={kind:'cloth',color:0x451f32,ao:.58}
  flat(b,.31,.019,0,3.074,2.82,ink)
  flat(b,.31,.032,0,3.074,2.82,warp)
  for(const s of sides) {
    // Staggered, hand-knotted tassels. A couple are missing.
    for(let i=0;i<34;i++) {
      if(i===9+s || i===26)continue
      const edge=i===0||i===33,x=-1.098+.166*17*i/33,y=.032,z=1.41*s
      const t=(edge?1.57:1.47+.095*u())*s,d=edge?x:x+.049*u()-.012
      const a=[x-.027,y,z],p=[x+.027,y,z],q=[d+(edge?.029:.013),y,t],r=[d-(edge?.029:.021),y,t]
      if(s>0)b.quad(r,q,p,a,i%4?honey:wool)
      else b.quad(a,p,q,r,i%4?honey:wool)
    }
    flat(b,.31,.036,s*1.196,3.074,.344,wine)
    for(const [z,d,c] of [[.98,.025,wine],[1.052,.026,honey],[1.327,.047,wool],[1.391,.038,blue]])
      flat(b,.31,.04,s*z,3.074,d,c)
    for(let j=-6;j<=6;j++) {
      const x=.31+j*.23,z=s*1.182
      b.quad([x-.11,.04,z],[x,.04,z+.095],[x+.11,.04,z],[x,.04,z-.095],j%2?honey:wool)
      b.quad([x-.058,.044,z],[x,.044,z+.053],[x+.058,.044,z],[x,.044,z-.053],j%2?blue:warp)
    }
    flat(b,.31+1.481*s,.037,0,.042,2.036,wine)
    for(const z of [-.372,.372]){
      flat(b,s*.436,.035,z,.146,.14,{...warp,ao:.68})
      flat(b,s*.436,.039,z,.101,.106,contact)
    }
  }
  flat(b,1.181,.036,-.15,.783,.716,{...warp,ao:.68})
  flat(b,1.181,.039,-.15,.755,.691,contact)
}

function sling(b) {
  // The canvas sags between the rails, fading at the worn centre.
  const rows=[[.474,.414,0],[.426,.075,.038],[.438,-.356,.036],[.871,-.598,.046],[1.314,-.849,0]]
  const slingPoint=(x,j)=>{
    const [y,z,sag]=rows[j],w=sag*(1-x*x/.16)
    return [x,y-w,z-(j>1?w:0)]
  }
  for(let i=0;i<9;i++) {
    const cloth=i%2?wool:{kind:'cloth',color:i===4?0x29a196:0x0b7a78}
    const x=(i-4)*.089
    const at=(j,p)=>slingPoint(x+p*.089,j)
    for(let j=0;j<4;j++) {
      const a=at(j,-.5),p=at(j,.5),q=at(j+1,.5),r=at(j+1,-.5)
      b.quad(a,p,q,r,cloth)
      b.quad(r,q,p,a,cloth)
    }
  }
  // A scrap of denim on the back, tacked down by hand.
  const repair=(x,t,offset=.007)=>{
    const [,y,z]=slingPoint(x,2),[,v,w]=slingPoint(x,3)
    return [x,y+t*(v-y),z+t*(w-z)-offset]
  }
  b.quad(repair(.174,.324),repair(.184,.532),repair(.33,.56),repair(.321,.346),blue)
  for(let j=0;j<5;j++) for(const k of [.326,.53]){
    const x=.185+.029*j,t=k+.005*j
    b.quad(repair(x,t-.023,.013),repair(x,t+.017,.013),repair(x+.008,t+.027,.013),repair(x+.008,t-.014,.013),honey)
  }
  for(const s of sides) {
    const x=.436*s
    // Each pair of scissor legs sits on opposite sides of a brass pivot.
    for(const t of sides) {
      const foot=[x+.021*t,.036,t*.387],hip=[foot[0],t<0?.476:.478,-t*.381]
      b.beam(foot,hip,.049,t<0?.073:.074,cherry)
      b.box(foot[0],.061,t*.369,.074,.057,.097,ink)
      b.box(foot[0],.094,t*.347,.07,.021,.091,brass)
    }
    b.beam([x,.421,-.36],[x,1.343,-.87],.068,.076,cherry)
    b.beam([x,.47,-.422],[x,1.32,-.893],.036,.012,stain)
    b.beam([x,.968,-.663],[x,1.082,-.726],.076,.086,brass)
    b.rod([x-.061,.243,0],[x+.061,.243,0],.052,ink,8)
    for(const [y,z] of [[.243,0],[.434,-.369],[1.315,-.849]])
      b.rod([x+s*.029,y,z],[x+s*(z?.051:.07),y,z],.032,brass,6)
    b.box(s*.355,.451,.421,.029,.07,.08,brass)
  }
  for(const [z,y] of [[.421,.451],[-.372,.442],[-.861,1.321]]) {
    b.box(0,y,z,.95,.064,.072,cherry)
    b.box(0,y-.024,z,.946,.021,.076,stain)
  }
  // Head roll lashed to the chair with canvas straps.
  b.rod([-.361,1.209,-.684],[.361,1.209,-.684],.092,honey,9)
  for (const s of sides) {
    b.rod([s*.249,1.209,-.684],[s*.286,1.209,-.684],.097,wool,9,.097,false)
    b.beam([s*.267,1.224,-.686],[s*.267,1.321,-.858],.038,.022,wool)
  }
}

function scarf(b) {
  // A folded team scarf over the high rail. One end hangs free behind it.
  b.push(-.15,1.36,-.864,Math.PI)
  const path=[[.6,.021,.028],[.513,.014,.044],[.476,.026,.054],[.421,.011,.048],
    [.393,.005,.041],[.203,-.012,.024],[.045,0,.056],[-.023,.015,.028],[-.026,.021,-.045],
    [.045,.024,-.244],[.113,.035,-.306],[.184,.041,-.301],[.239,.048,-.247],[.321,.061,-.214]]
  const at=(j,t)=>{
    const [h,x,z]=path[j]
    return [x+t*.126,-h+.012*t,z+(.013*Math.abs(t)-.006*t)]
  }
  const bands=[red,wool,blue,honey,red,red,red,red,red,red,blue,wool,red]
  for(const [j,c] of bands.entries()) {
    for(const t of [-1,0]) {
      const a=at(j,t),p=at(j,t+1),q=at(j+1,t+1),r=at(j+1,t)
      b.quad(a,p,q,r,c)
      b.quad(r,q,p,a,c)
    }
  }
  for(const j of [0,13])for(let i=0;i<10;i++){
    const a=at(j,i*.2-1),p=at(j,i*.2-.845),end=([x,y,z])=>[x+.017,y-.049-.009*(i%3),z+(j===0?.009:-.018)]
    b.quad(end(a),end(p),p,a,wool)
    b.quad(a,p,end(p),end(a),wool)
  }
  // Retired number 27, in cream felt.
  const felt=(x,y)=>{
    const z=y<-.203?.024-(.041-.024)*(y+.203)/.19:.024+(.056-.024)*(y+.203)/.158
    return [x,y,z+.009+.105*Math.abs(x)-.048*x]
  }
  for(const [x,y,w,h] of [[-.058,-.171,.088,.029],[-.029,-.24,.03,.074],
    [-.058,-.251,.088,.03],[-.087,-.328,.03,.078],[-.058,-.335,.088,.029],[.052,-.171,.088,.029]])
    b.quad(felt(x-w/2,y),felt(x+w/2,y),felt(x+w/2,y+h),felt(x-w/2,y+h),wool)
  b.quad(felt(.015,-.335),felt(.049,-.335),felt(.096,-.171),felt(.061,-.171),wool)
  b.pop()
}

// A weathered orange grower's label, with a pair of leaves cutting
// through the border. The short name still reads on the street side.
function label(b) {
  panel(b,0,.157,.329,.515,.303,shell)
  panel(b,0,.172,.332,.487,.273,blue)
  panel(b,.088,.196,.335,.26,.024,red)
  b.rod([-.127,.298,.334],[-.127,.298,.34],.095,honey,11)
  b.rod([-.127,.298,.34],[-.127,.298,.344],.083,red,11)
  const leaf={kind:'paint',color:0x71bd69}
  b.quad([-.128,.375,.348],[-.055,.392,.348],[-.012,.439,.348],[-.094,.424,.348],leaf)
  b.quad([-.129,.375,.349],[-.162,.427,.349],[-.236,.451,.349],[-.2,.392,.349],leaf)
  b.tri([-.204,.316,.351],[-.177,.329,.351],[-.158,.36,.351],shell)
  for (const [x,y,w,h] of [[0,0,.064,.024],[0,.062,.064,.022],[0,.12,.064,.024],
    [-.022,.074,.021,.049],[.022,.023,.021,.045],[.088,0,.065,.024],
    [.088,.12,.065,.024],[.066,.022,.021,.1],[.11,.022,.021,.1],[.152,0,.021,.144],[.184,0,.047,.024]])
    panel(b,x+.01,y+.245,.343,w,h,shell)
  b.tri([.182,.462,.35],[.259,.398,.35],[.26,.46,.35],cherry)
}

function crate(b) {
  b.push(1.181,0,-.15)
  const plank={kind:'wood',color:0xd09256},rail={kind:'paint',color:0x287477}
  const u=rng(1821)
  // The slats stop at the corner posts, revealing dark gaps.
  b.box(0,.324,0,.635,.546,.55,ink)
  for(const s of sides) {
    b.push(0,0,0,s===1?0:Math.PI)
    for(const [yaw,z,w] of [[0,.306,.703],[Math.PI/2,.342,.574]]) {
      b.push(0,0,0,yaw)
      for(let i=0;i<5;i++) {
        const y=.104+i*.111
        b.box(0,y,z,w,.098,.034,{...plank,ao:.72+.37*u()})
        for(let j=0;j<4;j++) {
          const l=(u()-.5)*(w-.18),v=y+.079*u()-.04,h=z+.02
          b.tri([l-.064,v,h],[l+.073,v-.007,h],[l-.021,v+.005,h],u()<.57?cherry:shell)
        }
      }
      for(const t of sides) {
        const x=t*(w/2-.034)
        b.box(x,.321,z+.018,.061,.562,.022,rail)
        for(const y of [.105,.547]) panel(b,x,y,z+.034,.021,.02,chrome)
        panel(b,x-.009,.349,z+.034,.027,.018,plank)
      }
      b.pop()
    }
    if(s===-1)label(b)
    else {
      panel(b,0,.452,.327,.209,.067,stain)
      panel(b,0,.454,.33,.178,.046,ink)
      panel(b,.074,.164,.33,.243,.141,shell)
      for(let i=0;i<5;i++)panel(b,.066,.185+i*.022,.333,i===2?.133:.193,.011,i===4?red:ink)
      for(let j=0;j<2;j++) {
        const x=-.195+j*.093
        panel(b,x,.222,.33,.023,.146,rail)
        b.tri([x-.046,.337,.332],[x+.046,.337,.332],[x,.393,.332],rail)
      }
    }
    b.pop()
  }
  for(let j=-2;j<=2;j++) b.box(j*.143,.605,0,.14,.035,.645,j%2?plank:{...plank,ao:.84})
  b.pop()
}

function radio(b) {
  const enamel={kind:'paint',color:0xe7472b},rubber={kind:'iron',color:0x332337}
  b.push(1.176,.623,-.211)
  flat(b,0,.004,0,.541,.295,stain)
  for(const x of [-.18,.18]) b.box(x,.018,0,.087,.036,.23,rubber)
  b.box(0,.169,0,.524,.265,.27,enamel)
  for(const s of sides){
    b.box(0,.169,s*.114,.534,.276,.014,shell)
    b.box(0,.169,s*.133,.497,.241,.016,rubber)
    b.box(s*.184,.327,-.008,.032,.089,.054,brass)
    b.box(s*.264,.173,.018,.012,.146,.044,rubber)
    for(let j=0;j<3;j++) b.box(s*.253,.209,-.075+j*.026,.022,.097,.009,ink)
  }
  b.box(0,.375,-.008,.4,.046,.064,rubber)
  b.box(0,.39,-.008,.411,.013,.063,shell)
  // Reverse. The perforated cover slides up to reveal the batteries.
  b.push(0,0,0,Math.PI)
  panel(b,0,.061,.143,.465,.112,ink)
  panel(b,0,.066,.146,.449,.101,{kind:'paint',color:0x59404a})
  panel(b,-.114,.081,.15,.167,.061,shell)
  for(let i=0;i<3;i++)panel(b,-.116,.093+i*.015,.153,i?.086:.124,.009,stain)
  for(let j=0;j<3;j++)panel(b,.1,.093+j*.019,.151,.081,.011,ink)
  panel(b,0,.177,.145,.411,.101,enamel)
  for(let j=-7;j<=7;j++)panel(b,j*.026,.189,.148,.014,.078,ink)
  for(const s of sides)for(const h of [.072,.255])panel(b,s*.218,h,.15,.014,.014,chrome)
  b.pop()
  // Station scale and ribbed speaker surround.
  panel(b,-.06,.062,.144,.346,.216,shell)
  panel(b,-.06,.071,.147,.322,.132,ink)
  for(let j=0;j<7;j++)panel(b,-.06,.077+j*.018,.15,.313,.01,brass)
  panel(b,-.06,.215,.148,.322,.056,{kind:'glass',color:0xf9a234,glow:.69})
  for(let j=0;j<19;j++)panel(b,-.209+.016*j,.219,.151,.006,j%3?.014:.025,ink)
  panel(b,-.108,.213,.154,.007,.054,red)
  for(const h of [.112,.223]) {
    b.rod([.177,h,.142],[.177,h,.151],.053,brass,11)
    b.rod([.177,h,.151],[.177,h,.179],.043,rubber,11,.038)
    panel(b,.17,h+.009,.181,.009,.024,shell)
  }
  b.pop()
  // Telescopic aerial with crimped joints.
  const p=t=>[1.369+.233*t,.961+.598*t,-.311-.116*t]
  b.rod([1.369,.917,-.311],p(.019),.027,rubber,7)
  b.rod(p(.015),p(.5),.013,chrome,6,.011,false)
  b.rod(p(.49),p(1),.009,chrome,5,.006)
  for(const t of [.5,.972]) b.rod(p(t),p(t+.021),.015,brass,6)
}

function scorecard(b) {
  // An old ticket holding the page, and a half-used pencil laid across
  // the innings yet to play. The card faces the seat on the left.
  b.push(1.032,.623,.065,-1.48)
  const paper={kind:'paper',color:0xffedca}
  flat(b,0,.002,0,.205,.279,stain)
  flat(b,0,.007,0,.194,.271,paper)
  flat(b,0,.009,-.113,.179,.031,red)
  flat(b,-.036,.011,-.112,.087,.01,shell)
  for(let i=0;i<10;i++){
    flat(b,-.036+i*.013,.01,.014,.002,.195,ink)
    flat(b,-.063,.01,-.073+i*.0195,.032,.005,blue)
  }
  for(let j=0;j<=10;j++)flat(b,0,.011,-.083+j*.0195,.175,.002,j===5?red:blue)
  for(const [i,j] of [[0,0],[0,1],[1,2],[2,2],[2,3],[3,4],[0,5],[1,6],[1,7],[2,8],[3,9],[4,9]])
    flat(b,-.029+i*.013,.013,-.074+j*.0195,.007,.009,j%3?ink:red)
  b.push(-.024,.006,.138,-.23)
  flat(b,0,0,0,.112,.044,honey)
  flat(b,-.033,.006,0,.008,.041,red)
  flat(b,0,.006,0,.043,.009,ink)
  b.pop()
  b.push(.042,.021,.023,-.22)
  b.box(0,0,0,.012,.012,.151,honey)
  b.box(0,0,.068,.013,.013,.016,chrome)
  b.box(0,0,.081,.012,.012,.01,red)
  b.rod([0,0,-.075],[0,0,-.098],.008,stain,5,.001,false)
  b.pop()
  b.pop()
}

function mitt(b) {
  b.push(1.339,.623,.059,1.64)
  const hide={kind:'wood',color:0xbe602d},lace={kind:'wood',color:0x6c2f25}
  // Raised fingers cup the ball, with a leather web across to the thumb.
  b.rod([0,.002,0],[0,.008,0],.102,stain,9,.091)
  b.rod([0,.007,0],[0,.043,0],.079,lace,10,.092)
  b.rod([0,.043,0],[0,.052,0],.091,hide,10,.064)
  for(let j=-1;j<4;j++) {
    const thumb=j===-1
    const p=thumb?[-.055,.033,.038]:[.058-j*.027,.03,.012]
    const q=thumb?[-.101,.063,-.004]:[.084-j*.038,.048,-.044-j*.006]
    const r=thumb?[-.098,.114,-.056]:[.08-j*.038,.103+j*.005,-.081-j*.004]
    b.rod(p,q,.025,hide,5,.029,false)
    b.rod(q,r,.029,hide,6,.019)
    b.beam([r[0]-.011,r[1]-.009,r[2]],[r[0]+.016,r[1]-.006,r[2]+.004],.011,.011,lace)
  }
  b.beam([-.1,.099,-.048],[-.024,.114,-.087],.013,.026,lace)
  b.beam([-.1,.075,-.039],[-.024,.087,-.077],.019,.028,hide)
  b.rod([-.073,.035,.066],[.073,.035,.066],.031,lace,7)
  b.rod([-.033,.035,.066],[.026,.035,.066],.033,red,7,.033,false)
  panel(b,-.003,.027,.101,.024,.013,shell)
  // The ball has two curved red seams.
  const R=.046
  const sphere=(a,h,r=R)=>[Math.sin(a)*Math.cos(h)*r,.096+Math.sin(h)*r,.004+Math.cos(a)*Math.cos(h)*r]
  for(let i=0;i<10;i++) {
    const a=Math.PI*i/5,c=Math.PI*(i+1)/5
    for(let j=-2;j<2;j++) {
      const t=j*Math.PI/6,d=t+Math.PI/6
      b.quad(sphere(a,t),sphere(c,t),sphere(c,d),sphere(a,d),shell)
    }
    b.tri(sphere(a,Math.PI/3),sphere(c,Math.PI/3),sphere(a,Math.PI/2),shell)
    b.tri(sphere(c,-Math.PI/3),sphere(a,-Math.PI/3),sphere(a,-Math.PI/2),shell)
  }
  for(const s of sides) {
    const stitch=(j,t)=>sphere(s*(.445+.045*j*j)+t,.204*j+.53,.048)
    for(let j=-4;j<4;j++)b.quad(stitch(j,-.051),stitch(j,.051),stitch(j+1,.051),stitch(j+1,-.051),red)
  }
  b.pop()
}

export function ballgame(b) {
  rug(b)
  sling(b)
  scarf(b)
  crate(b)
  radio(b)
  scorecard(b)
  mitt(b)
}
