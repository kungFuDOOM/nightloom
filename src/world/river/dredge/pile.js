import { ink, belt, slate, wire, zinc, yellow, chalk, sand, clay, orange, verdigris, aqua,
  iron, paint, lamp, white, sides, cable, sag, rail, bars, panel, stencil,
  mix, annulus, ladder, mark, girder, flakes, flood, lineCoil } from './kit.js'
import { beacon, streamer, PRESS } from './machinery.js'
import { hand, wheelhouse, workshop, serviceChest } from './shift.js'

const blue=paint(0x305974), deep=paint(0x365457), mint=paint(0x84b6ab),
  steel=iron(0x776660), leadHose=iron(0x814435)

function head({b,n,move,solid,rand}) {
  // The upper machinery room is the walkway linking the vertical leader
  // to its two raking legs. This is the high, wide attachment surface.
  b.box(-22.62,53.89,0,13.52,2.02,4.45,verdigris)
  b.box(-22.67,53.08,0,13.7,.58,4.59,deep)
  b.box(-22.61,54.8,0,14,.21,5.02,sand)
  solid(-22.62,53.89,0,13.52,2.02,4.45,true)
  b.rod([-29.69,53.98,-1.68],[-29.69,53.98,1.68],1.09,belt,12)
  n.rod([-29.69,53.98,-1.78],[-29.69,53.98,1.78],.65,yellow,12)
  for(const s of sides) {
    const z=s*2.27
    n.box(-22.62,54.06,z,13.34,1.23,.219,mint)
    n.box(-22.62,54.6,z,13.44,.16,.258,slate)
    for(let j=0;j<=8;j++) if(j!==4&&j!==5) n.box(-28.74+j*1.52,53.93,z+s*.109,.14,1.79,.156,deep)
    stencil(n,'TERN 27',-21.72,54.04,z+s*.19,.679,s,sand)
    bars(n,-27.87,54.03,z+s*.218,1.29,.75,3,blue)
    for(const [start,end] of [[-29.31,-21.41],[-19.14,-15.95]]) {
      rail(n,[start,54.92,z],[end,54.92,z],.97,sand,2.26)
      solid((start+end)*.5,55.396,z,end-start,.958,.096,false,0,'rail')
    }
    flakes(n,-22.52,54.48,z+s*.188,11.88,deep,rand,37)
    flakes(n,-22.67,53.41,z+s*.183,10.35,steel,rand,25)
    n.box(-27.57,52.69,z,1.37,.39,.47,deep)
    b.box(-27.61,52.65,z+s*.263,1.11,.251,.11,lamp)
    n.box(-16.57,53.11,z,.56,.86,.52,blue)
    b.box(-16.57,53.11,z+s*.28,.38,.65,.16,white)
  }
  n.box(-23.81,54.957,0,4.33,.112,2.79,belt)
  n.box(-23.81,55.049,0,4.03,.093,2.54,aqua)
  solid(-23.81,54.998,0,4.19,.196,2.65)
  for(const s of sides) {
    mark(n,-23.81,55.105,s*1.05,3.61,.107,sand)
    n.box(-23.81+s*1.31,55.124,0,.174,.079,.69,deep)
    n.box(-23.81+s*1.31,55.162,0,.09,.042,.47,zinc)
    for(let j=0;j<8;j++) n.box(-25.508+j*.483,55.039,s*1.287,.119,.13,.136,slate)
  }
  for(let j=0;j<15;j++) mark(n,-26.68+j*.691,54.917,-1.861,.456,.081,steel)
  n.box(-28.91,55.009,-1.47,.791,.242,.461,deep)
  n.box(-28.91,55.481,-1.47,.71,.81,.399,verdigris)
  n.box(-28.91,55.925,-1.47,.883,.121,.521,slate)
  solid(-28.91,55.445,-1.47,.711,1.08,.414)
  panel(n,-28.91,55.52,-1.248,.409,.334,sand)
  bars(n,-28.931,55.527,-1.222,.304,.196,3,ink)
  beacon(b,move,-29.29,54.9,1.51)
  streamer(b,move,-18.9,54.9,1.48,yellow)
}

function leaders({b,n,solid,foot}) {
  for(const s of sides) {
    const v=s*1.63
    b.box(-27.49,26.53,v,1.29,53.06,.852,blue)
    b.box(-28.08,26.53,v,.42,53.06,1.02,verdigris)
    b.box(-27.49,1.42,v,1.87,2.84,1.32,deep)
    solid(-27.49,26.55,v,1.25,53.1,.859,true)
    foot(-27,0,v,2.78,2.14)
    n.box(-26.81,26.53,v,.27,53.06,.96,mint)
    n.box(-28.27,26.53,v-s*.28,.218,53.06,.24,zinc)
    for(let j=0;j<8;j++) {
      const h=1+j*6.53
      n.box(-27.49,h,v,1.56,.44,1.2,deep)
      n.box(-27.49,h+.13,v,1.67,.155,1.24,j%3===0?orange:sand)
      if(j<7) {
        n.beam([-27.98,h+.21,v+s*.46],[-27.04,h+3.22,v+s*.46],.142,.12,verdigris,[0,0,1])
        n.beam([-27.04,h+3.2,v+s*.46],[-27.98,h+6.31,v+s*.46],.142,.12,verdigris,[0,0,1])
      }
    }
    const start=[6.48,.74,s*6.21],end=[-17.41,53.27,s*1.69]
    b.beam(start,end,1.38,1.04,verdigris,[0,0,1])
    girder(solid,start,end,1.05,.94,30)
    b.box(6.48,.88,s*6.21,3.27,1.76,2.29,deep)
    solid(6.48,.88,s*6.21,3.27,1.76,2.29)
    foot(6.48,0,s*6.21,3.62,2.56)
    n.rod([6.48,1.04,s*4.97],[6.48,1.04,s*7.44],.447,yellow,10)
    const p=(t,offset=0,depth=.51)=>{
      const v=mix(start,end,t)
      return [v[0]+offset,v[1]+offset*.455,v[2]+s*depth]
    }
    for(const dx of [-.67,.67]) {
      b.beam(p(0,dx),p(1,dx),.218,.197,mint,[0,0,1])
      n.beam(p(0,dx,-.49),p(1,dx,-.49),.24,.155,deep,[0,0,1])
    }
    for(let j=0;j<14;j++) {
      const t=j/14,u=(j+1)/14
      n.beam(p(t,-.61),p(t,.61),.141,.154,deep,[0,0,1])
      n.beam(p(t,-.61),p(u,.61),.114,.1,aqua,[0,0,1])
      if(j%3===1) {
        const [x,y,z]=p(t,0,0)
        n.box(x,y,z,1.69,.447,1.32,sand)
        n.box(x,y-.26,z,1.57,.23,1.23,blue)
      }
    }
    for(const [t,other] of [[.62,42.66],[.84,41.14],[.99,50.22]]) {
      b.beam(p(t,0,0),[-27.26,other,v],.38,.34,deep)
    }
    b.beam([-27.38,.72,v],[-20.21,0,s*3.59],.42,.48,deep)
    sag(b,[-16.12,54.24,s*1.85],[16.59,2.79,.81+s*1.229],.36,.091,wire,5)
    sag(n,[-16.21,54.16,s*1.54],[15.94,2.78,.81+s*1.067],.65,.061,slate,6)
    sag(n,[-19.8,53.01,s*1.26],[-8.78,1.193,-.847+s*.72],.49,.077,belt,5)
  }
  for(let j=0;j<8;j++) b.box(-27.45,2.47+j*6.46,0,.56,.43,3.98,blue)
  for(const h of [12.28,31.7,45.17]) {
    const x=6.48-(h-.74)/52.53*23.89,d=12.42-(h-.74)/52.53*9.04
    b.box(x,h,0,1.19,.49,d,deep)
    solid(x,h,0,1.19,.49,d,true)
  }
  ladder(n,-27.49,2.09,2.39,51.15,.51,sand)
  for(let i=0;i<17;i++) n.box(-27.49,2.22+i*3.158,2.217,.733,.097,.441,slate)
  b.box(-8.78,.223,-.847,2.14,.446,2.317,blue)
  b.rod([-8.78,1.055,-1.68],[-8.78,1.055,.071],.713,belt,12)
  for(const s of sides) {
    const z=-.847+s*.94
    n.rod([-8.78,1.055,z-.061],[-8.78,1.055,z+.061],.859,clay,12)
    n.rod([-8.78,1.055,z-.16],[-8.78,1.055,z+.16],.32,yellow,9)
    n.beam([-9.61,.377,z+s*.129],[-8.78,1.057,z+s*.129],.18,.088,verdigris)
    n.beam([-7.93,.377,z+s*.129],[-8.78,1.057,z+s*.129],.18,.088,verdigris)
  }
  solid(-8.78,.223,-.847,2.14,.446,2.317)
  solid(-8.78,1.049,-.847,1.27,1.23,1.973)
  foot(-8.78,0,-.847,2.29,2.33)
}

function hammer({b,n,move,solid}) {
  const x=-29.88
  b.rod([x,-4,0],[x,16.16,0],.82,steel,14)
  solid(x,6.08,0,1.64,20.16,1.64,false,.82)
  for(let j=0;j<5;j++) {
    const y=1.54+j*3.26
    n.rod([x,y,0],[x,y+.094,0],.842,wire,12)
    for(let k=0;k<4;k++) n.box(x,y+.24+.19*k,.82,k===0?.31:.149,.044,.037,sand)
  }
  for(const s of sides) {
    b.box(-29.37,.53,s*1.24,4.33,1.06,.57,blue)
    n.box(-29.58,1.11,s*1.24,3.77,.17,.58,sand)
    n.beam([-28.06,4.47,s*1.56],[-31.01,1.16,s*1.24],.247,.251,blue)
    solid(-29.37,.53,s*1.24,4.23,1.06,.53)
    n.box(-30.73,1.31,s*1.24,.48,.34,.65,orange)
    b.box(-29.66,15.24,s*1.22,3.82,1.06,.71,deep)
    b.box(-29.66,25.02,s*1.22,3.82,1.06,.71,deep)
    n.box(-29.66,25.06,s*1.63,3.59,.49,.12,aqua)
    n.box(-29.66,15.27,s*1.63,3.59,.49,.12,aqua)
    n.box(-31.2,20.12,s*1.22,.23,9.43,.36,steel)
    solid(-29.66,25.02,s*1.22,3.82,1.06,.71,true)
    solid(-29.66,15.24,s*1.22,3.82,1.06,.71)
  }
  move(PRESS,m=>{
    for(const s of sides) {
      cable(m,[x,53.55,s*1.04],[x,22.9,s*.74],.097,ink)
      m.box(x,20.11,s*.864,1.84,4.49,.251,orange)
      m.box(x,20.13,s*.993,1.46,2.63,.081,yellow)
      bars(m,x-.071,20.44,s*1.063,1.19,.576,3,ink)
    }
    m.rod([x,16.16,0],[x,17.28,0],.893,belt,10)
    m.rod([x,17.27,0],[x,18.28,0],.62,zinc,10)
    m.rod([x,18.1,0],[x,22.47,0],.954,clay,10)
    m.box(x,22.63,0,1.32,.58,1.58,slate)
  })
}

function pipes({b,n,foot,solid}) {
  const r=.848
  for(const [y,z] of [[1.28,-5.29],[1.28,-3.46],[2.811,-4.375]]) {
    b.rod([9.16,y,z],[23.81,y,z],r,steel,14,r,false)
    n.rod([9.16,y,z],[23.81,y,z],.777,ink,14,.777,false)
    for(const x of [9.16,23.81]) {
      n.push(x,y,z,Math.PI/2)
      annulus(n,0,0,0,r,.77,.094,clay,14,sand,steel)
      n.pop()
    }
    for(const x of [11.22,15.44,21.27]) {
      n.rod([x,y,z],[x+.18,y,z],r+.037,x===15.44?belt:clay,14,r+.037,false)
    }
  }
  for(const x of [11.29,15.51,21.34]) {
    n.box(x,.215,-4.39,.8,.43,4.83,ink)
    for(const s of sides) n.box(x,.66,-4.39+s*1.92,.54,1.27,.36,yellow)
    foot(x,0,-4.39,1.67,4.51)
  }
  solid(16.48,1.19,-4.39,14.59,1.29,3.33)
  for(const z of [-5.29,-3.46]) solid(16.48,1.966,z,14.59,.267,1.09)
  solid(16.48,2.69,-4.39,14.59,1.32,1.51)
  solid(16.48,3.479,-4.39,14.59,.27,.93)
}

function deck(rig) {
  const {b,n,solid,foot}=rig
  b.box(16.44,.41,1.29,5.28,.82,4.62,blue)
  b.rod([16.45,1.92,-.67],[16.45,1.92,2.29],1.19,belt,14)
  solid(16.44,.41,1.29,5.28,.82,4.62)
  solid(16.45,1.89,.81,2.32,1.48,2.96)
  solid(16.45,2.85,.81,1.26,.45,2.96)
  for(const z of [-.6,2.12]) {
    solid(16.45,3.08,z+.105,1.27,.31,.207)
    n.rod([16.45,1.92,z],[16.45,1.92,z+.21],1.35,orange,12)
    n.rod([16.45,1.92,z-.18],[16.45,1.92,z+.48],.48,zinc,8)
  }
  foot(16.44,0,1.29,4.26,3.77)
  b.box(-3.11,1.35,2.46,7.51,2.7,6.16,deep)
  b.box(-3.11,2.81,2.46,8.03,.29,6.73,slate)
  solid(-3.11,1.48,2.46,7.53,2.96,6.17)
  for(const s of sides) {
    const z=2.46+3.09*s
    n.box(-4.29,1.67,z,3.28,1.62,.26,belt)
    for(let j=0;j<9;j++) n.box(-4.29,1.09+j*.138,z+s*.167,2.99,.064,.086,aqua)
    n.box(-.78,1.32,z,1.71,2.64,.156,verdigris)
    stencil(n,'27',-.79,1.77,z+s*.14,.64,s,chalk)
    n.box(-.34,1.11,z+s*.17,.27,.064,.126,zinc)
    rail(n,[-6.86,2.96,z+s*.06],[.66,2.96,z+s*.06],.98,sand)
  }
  wheelhouse(rig,-3.88,2.96,2.72,5.81,3.27,3.79)
  ladder(n,-1.87,.1,5.79,3.82,.59,yellow)
  workshop(rig,21.11,5.63,7.11,4.01)
  serviceChest(rig,-11.73,5.91,yellow)
  serviceChest(rig,-16.21,-4.12,aqua)
  pipes(rig)
  hand(rig,-15.17,.032,6.29,-2.07,1)
  hand(rig,-17.17,.032,5.28,1.05,3)
}

export function pileRig(rig) {
  head(rig)
  leaders(rig)
  hammer(rig)
  deck(rig)
  pumpHouse(rig)
  staging(rig)
}
function pumpHouse({b,n,solid,light,rand,foot}) {
  // Hydraulic service locker, twin hose runs and a louvred hatch.
  n.push(-6.892,0,2.46,-Math.PI*.5)
  n.box(0,1.14,.062,5.96,1.89,.106,blue)
  n.box(0,.27,.106,6.09,.364,.171,slate)
  n.box(-.56,2.23,.081,4.67,.12,.15,mint)
  n.box(-1.86,1.32,.181,1.93,1.56,.171,ink)
  for(let i=0;i<9;i++) {
    n.box(-1.86,.691+i*.153,.289,1.81,.078,.137,slate)
    n.box(-1.86,.726+i*.153,.341,1.79,.027,.073,verdigris)
  }
  n.box(.651,1.317,.168,2.61,1.692,.134,deep)
  n.box(.651,1.327,.259,2.451,1.542,.127,mint)
  for(const s of sides) {
    n.box(.651+s*.583,1.31,.347,1.094,1.401,.091,verdigris)
    n.box(.651+s*.19,1.21,.412,.063,.319,.067,zinc)
    n.box(.651+s*.581,1.69,.399,.643,.36,.069,deep)
    n.box(.651+s*.581,1.695,.437,.519,.245,.041,sand)
    n.box(.651+s*.581,1.736,.466,.421,.037,.029,clay)
    for(let j=0;j<2;j++) n.box(.651+s*1.13,.76+j*.967,.397,.096,.216,.081,wire)
  }
  flakes(n,.32,2.011,.409,2.06,deep,rand,18)
  for(let j=0;j<3;j++) {
    const x=2.141+j*.256
    n.rod([x,.01,.359],[x,2.71,.359],.081,wire,6)
    for(let i=0;i<=2;i++) n.rod([x,.51+i*.731,.359],[x,.62+i*.731,.359],.108,i===1?orange:slate,6)
  }
  n.box(-.471,2.482,.139,4.78,.136,.237,deep)
  flood(n,-1.866,2.388,.233,slate,lamp)
  flood(n,1.646,2.388,.233,slate,lamp)
  n.pop()
  n.push(.677,0,2.46,Math.PI*.5)
  n.box(0,1.31,.101,5.87,1.96,.197,blue)
  n.box(0,1.39,.213,3.47,1.02,.141,mint)
  stencil(n,'TERN 27',0,1.4,.316,.52,1,deep)
  for(const s of sides) {
    n.box(s*2.46,1.21,.221,.695,1.637,.121,belt)
    for(let i=0;i<6;i++) n.box(s*2.46,.621+i*.228,.311,.59,.116,.097,slate)
  }
  n.pop()
  solid(-7.069,1.247,2.46,.38,2.397,5.889)
  foot(-4.96,.028,2.47,5.482,5.199,.68)
  light(-7.48,2.289,3.882,7.91,0xffb972)
  for(const s of sides) {
    b.box(-7.04,2.387,2.46+s*1.72,.177,.293,.48,lamp)
    n.box(-2.67,3.377,2.451+s*3.182,.297,.913,.151,slate)
  }
}

function staging({b,n,solid,foot,rand}) {
  // The hammer's power pack sits on the clear side of the leader.
  const x=-21.71,z=-4.44
  b.box(x,.354,z,4.04,.708,2.89,deep)
  b.box(x,1.262,z,3.77,1.126,2.68,yellow)
  solid(x,.907,z,3.917,1.816,2.741)
  foot(x,.019,z,4.81,3.92,.67)
  n.box(x,1.838,z,4.077,.163,2.934,slate)
  for(let j=0;j<6;j++) n.box(x-1.51+j*.6,1.934,z,.231,.061,2.63,belt)
  for(const s of sides) {
    const v=z+s*1.397
    n.box(x-.56,1.214,v,2.077,.816,.186,clay)
    n.box(x-.561,1.274,v+s*.098,1.94,.539,.069,blue)
    n.box(x+1.153,1.182,v,.927,.987,.184,belt)
    for(let j=0;j<3;j++) n.box(x+.887+j*.266,1.328,v+s*.128,.09,.359,.104,j===1?orange:sand)
    for(let j=0;j<5;j++) n.box(x-1.29+j*.347,1.253,v+s*.141,.166,.377,.12,slate)
    n.box(x,.557,v,4.24,.202,.187,ink)
    const path=[[x-1.41,.52,z+s*.677],[-24.87,.153,z+s*.868],[-25.88,.158,-2.67+s*.822],
      [-26.12,.839,-1.765+s*.379],[-26.37,2.098,-1.42+s*.267]]
    for(let j=1;j<path.length;j++) n.rod(path[j-1],path[j],.119,s>0?belt:leadHose,6,.119,false)
  }
  // Flaking keep-clear outline and chock stops for aligning each new pile.
  for(const s of sides) {
    mark(n,-16.18,.037,.39+s*2.71,14.39,.126,sand)
    for(let j=0;j<17;j++) {
      const u=-22.88+j*.799,v=.39+s*2.373
      n.quad([u,.044,v-.216],[u+.309,.044,v-.216],
        [u+.566,.044,v+.216],[u+.262,.044,v+.216],j%5===0?iron(0x776355):paint(0xb78959))
    }
    for(let j=0;j<5;j++) {
      const u=-21.66+j*2.76,v=.391+s*1.481
      mark(n,u,.053,v,1.551,.341,ink)
      n.box(u,.096,v,1.236,.124,.184,steel)
      n.box(u+.48,.142,v,.137,.106,.231,clay)
    }
    mark(n,-16.78,.059,.31+s*.87,11.26,.087,wire)
  }
  for(let i=0;i<44;i++) {
    const x=-22+rand()*12,z=rand()*3.97-1.62
    n.tri([x,.062,z],[x+.69,.062,z-.057],[x+1.02,.062,z+.138],i%2?steel:wire)
  }
  // Heaving line, lunch pail and flasks beside the two engineers.
  lineCoil(n,-19.07,.061,4.759,.779,iron(0xa68061))
  n.box(-13.258,.19,5.89,.459,.384,.847,clay)
  n.box(-13.258,.369,5.89,.483,.098,.891,ink)
  for(const s of sides) {
    const z=5.89+s*.169
    n.rod([-13.26,.417,z],[-13.26,.717,z],.081,s>0?sand:verdigris,7)
    n.rod([-13.26,.699,z],[-13.26,.759,z],.088,ink,7)
  }
}
