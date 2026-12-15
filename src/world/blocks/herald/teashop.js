import {ground,sides,pi,face,brass,gilt,ink,iron,lamp,label} from './stone.js'

const mahogany={kind:'wood',color:0x613541}
const green=iron(0x254850)
const ivory=lamp(0xffdfa2,.58), lacquer=lamp(0xd74443,.33)
const mint=lamp(0x78bfac,.34), honey=lamp(0xff9855,.52)
const pool=lamp(0xffcf78,1.26)
const cream=lamp(0xffeac5,.9), script=lamp(0xffe291,.84)

// Spin a stack of shallow cups on a saucer, leaving the handles toward
// the counter. A ladle of gold glaze at each lip catches the window light.
function teaSet(g,x,z,body) {
  g.push(x,.834,z)
  const disc=(x,y,r,h,p,r2=r)=>g.rod([x,y,0],[x,y+h,0],r,p,10,r2)
  disc(0,0,.095,.033,ink,.12)
  g.sphere(0,.131,0,.136,.123,.122,body,10,6)
  disc(0,.172,.133,.011,gilt)
  disc(0,.222,.1,.031,body,.05)
  g.sphere(0,.263,0,.025,.028,.024,brass,8,4)
  g.rod([-.105,.129,0],[-.217,.224,0],.065,body,8,.029)
  g.rod([-.227,.229,0],[-.205,.22,0],.028,gilt,8,.026)
  for(let j=0;j<5;j++){
    const p=j=>[.112+.093*Math.sin(pi*j/5),.141+.08*Math.cos(pi*j/5),0]
    g.rod(p(j),p(j+1),.015,body,5)
  }
  for(const u of [-.399,.351]){
    disc(u,0,.065,.021,cream,.098)
    for(let i=0;i<(u<0?2:1);i++){
      const y=.017+i*.068
      disc(u,y,.04,.079,ivory,.072)
      disc(u,y+.074,.072,.007,gilt)
      disc(u,y+.078,.061,.003,mahogany)
      g.sphere(u+.069,y+.045,0,.027,.022,.016,ivory,6,3)
    }
  }
  g.pop()
}

function tier(g,x,z,n){
  g.push(x,.834,z)
  const short=n===4, height=short?.386:.552
  g.rod([0,0,0],[0,height,0],.014,gilt,8)
  for(let i=0;i<(short?2:3);i++){
    const y=.035+i*.174,r=.236-i*.047
    g.rod([0,y-.026,0],[0,y,0],r*.76,ivory,12,r)
    g.rod([0,y,0],[0,y+.008,0],r,gilt,12)
    const count=7-i*2
    for(let j=0;j<count;j++){
      if(j===n)continue
      const t=(j+i*.3)*2*pi/count
      const u=(r-.07)*Math.cos(t),v=(r-.07)*Math.sin(t)
      if(short){
        // Pistachio shells with a pale ribbon of filling.
        const shell=(j+i)%2?mint:lamp(0xcd6690,.42)
        g.rod([u,y+.018,v],[u,y+.072,v],.048,cream,8)
        for(const h of [.026,.068])
          g.sphere(u,y+h,v,.056,.023,.056,shell,8,4)
        continue
      }
      const icing=i===2?cream:(j%3?lacquer:honey)
      g.rod([u,y+.008,v],[u,y+.059,v],.043,honey,7,.062)
      g.sphere(u,y+.066,v,.059,.026,.059,icing,7,3)
      g.sphere(u,y+.096,v,.018,.016,.017,i===2?lacquer:cream,5,3)
    }
  }
  g.sphere(0,height,0,.031,.033,.031,gilt,7,3)
  g.pop()
}

function caddies(g,x,z,flip) {
  for(let i=0;i<4;i++){
    const u=x+(i-1.5)*.174
    for(let j=0;j<(i===(flip?1:2)?2:1);j++) {
      const y=.834+.198*j
      const enamel=[green,lacquer,mint,mahogany,green][i+j]
      g.box(u,y+.094,z,.157,.188,.151,enamel)
      g.box(u,y+.184,z,.168,.027,.155,brass)
      face(g,u,y+.07,z+.079,.129,.064,ivory)
      face(g,u,y+.087,z+.082,.061,.02,enamel)
      face(g,u,y+.021,z+.079,.131,.008,gilt)
    }
  }
}

function shade(g,x){
  g.push(x,0,-.372)
  g.rod([0,2.26,0],[0,2.993,0],.009,ink,5)
  g.rod([0,2.241,0],[0,2.375,0],.057,brass,8,.033)
  g.rod([0,2.029,0],[0,2.278,0],.207,honey,12,.046)
  g.rod([0,2.017,0],[0,2.038,0],.221,brass,12)
  g.rod([0,2.009,0],[0,2.017,0],.19,pool,12)
  g.sphere(0,2.014,0,.081,.057,.081,cream,8,4)
  g.pop()
}

// The tea room uses the same open curl on its little paper tickets
// and on the reverse-painted saucer in the window.
function saucer(g,x,y,z,size,p){
  const stroke=(path,w)=>{
    for(let j=1;j<path.length;j++){
      const [a,b]=path[j-1],[c,d]=path[j]
      const half=w/Math.hypot(d-b,c-a),u=(b-d)*half,v=(c-a)*half
      const point=(a,b)=>[x+size*a,y+size*b,z]
      g.quad(point(a-u,b-v),point(c-u,d-v),point(c+u,d+v),point(a+u,b+v),p)
    }
  }
  stroke([[-.96,-.49],[-.63,-.58],[.47,-.58],[.82,-.47]],.041)
  stroke([[-.39,-.44],[-.61,-.28],[-.73,-.04],[-.76,.15],[.56,.15],[.52,-.1],[.44,-.26],[.19,-.44]],.056)
  stroke([[.56,.049],[.76,.112],[.86,.051],[.83,-.12],[.65,-.22],[.44,-.26]],.045)
  stroke([[-.16,.33],[-.21,.45],[-.12,.56],[.07,.69],[.106,.82],[.05,.96]],.041)
  stroke([[.14,.33],[.19,.45],[.35,.57],[.39,.71]],.026)
}

function ticket(g,x,tone){
  g.push(x,.835,-.066,x<0?.16:-.11)
  g.box(0,.063,0,.207,.119,.02,brass)
  face(g,0,.012,.012,.191,.102,tone)
  saucer(g,-.059,.058,.014,.029,cream)
  for(let j=0;j<3;j++)face(g,j===2?.014:.028,.085-.018*j,.014,j===2?.068:.093,.006,ivory)
  g.pop()
}

// A second layer between the glass and the warmly lit back room. The
// service is seen edge-on first, then broadside on the walk to the club.
export function teaWindow(s,x,w,reader){
  const {art,b,tiles,detail}=s
  const span=w/2
  const z=-.846
  face(art,x,ground+.41,z,w,2.622,lamp(0xffe2c2,.82),tiles.glass[reader?5:7])
  b.push(x,ground,0)
  for(const a of sides){
    b.box(a*(span-.013),1.74,-.394,.052,2.691,.94,green)
    b.box(a*(span-.048),1.754,.063,.075,2.663,.091,brass)
    b.box(a*span*.51,1.47,.065,.028,2.121,.032,green)
  }
  b.box(0,.583,-.416,w,.42,.933,mahogany)
  b.box(0,.803,-.426,w,.062,.97,green)
  b.box(0,2.993,-.409,w,.129,.928,green)
  b.box(0,2.49,.044,w,.046,.104,green)
  b.box(0,1.63,.054,.086,2.525,.129,green)
  face(b,0,.78,.064,w,.021,gilt)
  face(b,0,2.474,.111,w,.015,gilt)
  b.pop()
  detail(g=>{
    g.push(x,ground,0)
    for(const a of sides){
      shade(g,a*span*.222)
      const u=a*span*.756
      const left=a<0
      if(left===reader)teaSet(g,u,-.362,mint)
      else caddies(g,u,-.346,reader)
      tier(g,a*span*.273,-.272,left?3:4)
      ticket(g,a*span*.38,left?green:mahogany)
      for(let i=1;i<=3;i++)
        face(g,a*(span-.08*i),1.87,.068,.011,.389,i===2?brass:gilt)
      face(g,u,.538,.065,.384,.112,brass)
      face(g,u,.552,.069,.356,.084,green)
      label(g,left?'MINT':'ASSAM',u,.565,.072,left?.218:.262,.054,ivory)
    }
    // Hand-laid gold leaf on the street side of the glass.
    const u=(reader?-1:1)*span*.754
    saucer(g,-u,1.753,.1,.225,mahogany)
    saucer(g,-u-.012,1.769,.106,.225,script)
    label(g,'TEA',u,1.667,.103,.61,.205,ink)
    label(g,'TEA',u-.011,1.682,.109,.61,.205,script)
    for(const a of sides){
      face(g,u,1.784+.166*a,.096,.827,.008,ink)
      face(g,u,1.784+.163*a,.103,.769,.012,ivory)
      for(const d of sides){
        const q=u+d*.409,y=1.784+.127*a
        g.quad([q-.024,y,.11],[q,y-.044,.11],[q+.024,y,.11],[q,y+.044,.11],script)
      }
    }
    g.pop()
  })
}

// Opposite pairs of waxy leaves. Fold each blade around a raised
// midrib and turn a few tips back into the window and doorway light.
export function boxwood(g,facing,random){
  const jade=[0x145850,0x158977,0x38bd88,0x91db91]
  const gold=[0x608146,0x9eae48,0xe4ba53,0xffce79]
  const blue=[0x1a475a,0x1b717c,0x379ca0,0x72cbd2]
  const twig={kind:'wood',color:0xa56343,glow:.17}
  const count=72
  for(let i=0;i<count;i++){
    const h=(i+.5)/count, t=2.4*i+random()*.52
    const dx=Math.sin(t),dz=Math.cos(t)
    const r=.162+.048*Math.sin(pi*h)-.047*h-.109*h**6+.034*random()
    const y=.793+.75*h+.046*random()
    const branch=(d,a)=>[dx*d,y+a,dz*d]
    const edge=-dx*facing
    const light=(edge>.61||dz<-.42)&&random()<.86?gold:random()<.63?jade:blue
    const lift=.34*edge+.68*h+.68*random()
    const turn=(random()-.5)*1.55
    // The rear sprigs are pressed into the stone reveal.
    const pairs=dz<-.41?1:3
    g.rod(i<9?[0,.688,0]:branch(r-.073,-.088),branch(r+.04,.068),.006,twig,3,.002,false)
    for(let j=0;j<=2*pairs;j++){
      const q=3-pairs+Math.floor(j*.5)
      const angle=turn+(q===3?0:(j%2?1:-1)*(1.63-q*.364+random()*.6-.58*h))
      const u=Math.sin(angle),v=Math.cos(angle)
      const length=.077+.041*random(),width=length*(.332+.118*random())
      const roll=(random()-.5)*.79
      const at=(along,across,depth)=>{
        const a=length*along,b=width*across
        const l=a*u+b*v,d=r-.022+.02*q+depth+roll*b
        return [dx*d+dz*l,y-.034+.035*q+a*v-b*u,dz*d-dx*l]
      }
      const step=Math.max(0,Math.min(3,Math.floor(lift+q*.417+random())))
      const glow=.147+.081*step
      const dark={kind:'leaf',color:light[Math.max(0,step-1)],glow:glow*.72,ao:.85}
      const face={kind:'leaf',color:light[step],glow}
      const rightSide=facing<0?dark:face,leftSide=facing<0?face:dark
      const root=at(0,0,0),rib=at(.82,0,.058)
      const left=at(.78,-.87,.041),right=at(.78,.87,.04)
      const tip=at(1,0,.047+.018*random())
      g.quad(root,at(.382,1,.017),right,rib,rightSide)
      g.quad(root,rib,left,at(.364,-1,.019),leftSide)
      const gleam=step>=2&&random()>.58
      const lip=gleam?{...face,color:light[3],glow:.51}:face
      g.tri(rib,right,tip,facing>0?lip:dark)
      g.tri(rib,tip,left,facing<0?lip:dark)
      // Outside tips turn far enough to show their undersides.
      if(dz<.72)g.quad(root,left,tip,right,dark)
    }
  }
}
