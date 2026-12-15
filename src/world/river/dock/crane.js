import {Batch,rng} from '../../batch.js'
import {
  deck,edge,flare,frame,gold,hatch,iron,line,paint,rail,salt,sides,soda,steel,stencil,tar
} from './shop.js'

const ochre = paint(0xd47a37), orange = paint(0xcd5b38), brick = iron(0x894336)
const umber = iron(0x5b3b43), zinc = iron(0x939698), safety = paint(0xf1bc55)
const window = {kind:'glass',color:0x78b6c0}
const x = -15.5, z = -150
const yaw = Math.atan2(9.5,21), reach = Math.hypot(9.5,21)
const tip = -reach, sheave = tip-.63
const drumHeight=5.42, drumZ=2.93

function wear(n,a,c,s,random) {
  // On the wide seaward and shore-side flanges, a red primer shows through
  // the paint. Carry the marks along the local incline of the steel.
  const p=(u,t,d=.733)=>[
    a[0]+u+(c[0]-a[0])*t,
    a[1]+(c[1]-a[1])*t,
    a[2]+(c[2]-a[2])*t+s*d
  ]
  for(const t of [.034,.36,.762]) {
    n.quad(p(-.53,t),p(.53,t),p(.53,t+.022),p(-.53,t+.022),0xc3793a)
    for(const k of [-.44,-.21,.23,.44]) {
      const h=t+.011
      n.quad(p(k-.046,h-.0037,.759),p(k+.046,h-.0037,.759),p(k+.046,h+.0037,.759),p(k-.046,h+.0037,.759),brick)
    }
  }
  for(let j=0;j<18;++j) {
    const t=.06+random()*.74,k=(random()-.5)*.86
    n.tri(p(k,t,.744),p(k+.138*random(),t+.001,.744),p(k+.04,t-.037*random(),.744),j%3 ? 0xac6939 : brick)
  }
  n.tri(p(-.37,.116),p(.37,.116),p(0,.169),tar)
  n.tri(p(-.27,.121,.752),p(.27,.121,.752),p(0,.161,.752),safety)
  n.tri(p(-.057,.149,.766),p(.057,.149,.766),p(0,.128,.766),tar)
  n.quad(p(-.03,.124,.766),p(.03,.124,.766),p(.03,.129,.766),p(-.03,.129,.766),tar)
}

// A travelling portal on a pair of recessed rails. Trucks and stevedores
// can pass through the arch beneath the slewing ring.
function portal(ctx,b,n) {
  const {solid,shaft,contact} = frame(ctx,x,z)
  const random=rng(74421)
  b.push(x,0,z)
  n.push(x,0,z)
  for (const s of sides) {
    n.box(0,deck+.04,s*4.65,28,.075,.26,tar)
    n.box(0,deck+.09,s*4.65,28,.06,.13,zinc)
    for (let i=-13; i<=13; i+=1.45) {
      n.box(i,deck+.035,s*4.65,.25,.065,.48,0x685453)
    }
    b.beam([-5.65,deck+1.59,s*4.65],[5.65,deck+1.59,s*4.65],1.05,1.04,ochre)
    solid(0,deck+1.59,s*4.65,11.3,1.04,1.05)
    n.box(0,deck+1.94,s*4.65,11.4,.09,1.12,gold)
    n.box(0,deck+1.16,s*4.65,11.4,.12,1.12,brick)
    n.push(0,deck+1.54,s*5.21,s>0?0:Math.PI)
    n.box(0,0,0,5.92,.55,.062,brick)
    n.box(0,0,.04,5.53,.37,.053,tar)
    hatch(n,0,0,.087,5.42,.35,12,-1,gold)
    for(const q of sides) {
      n.box(q*4.72,0,.088,.46,.29,.21,tar)
      n.box(q*4.72,0,.201,.32,.19,.067,flare)
    }
    n.pop()
    rail(n,-5.55,s*4.19,5.55,s*4.19,deck+2.11,gold,6)
    for (const q of sides) {
      const u=4.65*q,v=4.65*s
      b.box(u,deck+.76,v,3.55,1.05,1.46,umber)
      n.box(u,deck+1.24,v,3.83,.14,1.6,orange)
      solid(u,deck+.65,v,3.55,1.3,1.46)
      contact(u,deck,v,2.75,1.32,.62)
      for (const f of sides) {
        const p=u+f*1.14
        n.rod([p,deck+.54,v-.75],[p,deck+.54,v+.75],.47,tar,8)
        n.rod([p,deck+.54,v-.82],[p,deck+.54,v+.82],.235,steel,6)
        n.box(p,deck+.8,v+s*.83,.14,.66,.16,ochre)
      }
      // Flanged, battered legs set back to leave a clear passage at grade.
      const a=[u,deck+1.9,v],c=[2.89*q,-4.01,2.89*s]
      wear(n,a,c,s,random)
      b.beam(a,c,1.08,1.29,ochre,[0,0,1])
      shaft(a,c,1.08,1.29)
      for (const f of sides) {
        const d=f*.65
        n.beam([u,a[1],v+d],[c[0],c[1],c[2]+d],1.21,.092,f*s>0 ? gold : brick,[0,0,1])
      }
      n.beam([u-.49*q,a[1],v],[c[0]-.49*q,c[1],c[2]],.15,.6,umber,[0,0,1])
      n.box(u,deck+2.2,v,1.34,.26,1.64,safety)
      for (const t of [.22,.69,.89]) {
        n.box(u+(c[0]-u)*t,a[1]+(c[1]-a[1])*t,v+(c[2]-v)*t,1.31,.15,1.53,brick)
      }
      b.beam([q*3.7,-10.45,s*3.7],[q*.4,-4.41,s*3.04],.38,.57,orange)
      b.beam([q*3.62,-10.1,s*3.62],[q*3,-4.42,s*.47],.38,.57,orange)
      n.box(3.67*q,-10.31,3.67*s,1.27,.57,1.46,ochre)
      n.box(3.12*q,-5.43,3.1*s,.86,.28,1.47,tar)
      n.box(3.12*q,-5.5,3.83*s,.66,.2,.08,soda)
    }
    n.box(0,-5.13,3.43*s,7.97,.5,.82,brick)
    n.box(3.43*s,-5.13,0,.82,.5,7.97,brick)
    rail(n,-4.2,4.2*s,4.2,4.2*s,-3.51,gold,4)
    rail(n,4.2*s,-4.18,4.2*s,4.18,-3.51,gold,4)
  }

  // Ladder on the inner face of the shore-side leg.
  for (const q of sides) {
    line(n,[-3.88+q*.3,deck+.45,3.77],[-2.3+q*.3,-3.1,2.02],.055,zinc)
  }
  for (let i=0; i<41; ++i) {
    const t=i/41, y=deck+.5+15.35*t, u=-3.88+1.58*t,v=3.77-1.75*t
    line(n,[u-.31,y,v],[u+.31,y,v],.035,edge)
  }
  for (let i=0; i<7; ++i) {
    const t=i/7, y=deck+.5+15.35*t
    n.beam([-3.86+1.58*t,y,3.77-1.75*t],[-4.62+1.68*t,y,4.42-1.77*t],.08,.07,steel)
  }

  b.box(0,-4.15,0,8.36,1.28,8.36,ochre)
  solid(0,-4.15,0,8.36,1.28,8.36)
  n.box(0,-3.64,0,8.72,.22,8.72,steel)
  b.rod([0,-3.51,0],[0,-1.57,0],3.07,brick,20,2.82)
  solid(0,-2.54,0,6,1.94,6,{r:3})
  for (const y of [-3.32,-2.84,-1.86]) {
    n.rod([0,y-.09,0],[0,y+.09,0],3.27,y===-2.84 ? tar : orange,20)
  }
  n.pop()
  b.pop()
}

function cab(b,n,rig) {
  const u=-3.13,v=-2.98
  b.box(u,1.42,v,2.08,4.28,3.45,ochre)
  rig.solid(u,1.42,v,2.08,4.28,3.45)
  b.box(u,2.17,v,2.15,2.45,3.54,tar)
  n.box(u,3.54,v,2.44,.19,3.88,salt)
  n.box(u,1.02,v,2.29,.2,3.72,gold)
  for (const s of sides) {
    const glass = s===1 ? window : {kind:'glass',color:0x497288}
    n.box(u,2.26,v+s*1.78,1.88,1.85,.07,glass)
    n.box(u+.27,2.23,v+s*1.83,.067,2.07,.064,tar)
    for (let i=0;i<3;i++) {
      n.box(u+s*1.084,2.26,v+(i-1)*1.06,.08,1.85,.97,i===0 ? window : glass)
    }
  }
  n.quad([u-1.14,1.4,v-.46],[u-1.14,3.16,v+.58],[u-1.14,3.16,v+1.41],[u-1.14,1.4,v+.25],
    {color:0xfeb68e,kind:'glass',glow:-.62})
  n.beam([u-.61,1.35,v-1.85],[u+.06,2.92,v-1.85],.045,.064,tar)
  n.box(u-.17,.49,v-1.77,1.19,.28,.16,steel)
  n.box(u-.17,.49,v-1.86,1,.21,.05,soda)
  n.rod([u-.48,3.55,v+1.35],[u-.54,4.83,v+1.35],.035,tar,4)
}

function house(b,n,rig) {
  // The drum house sits opposite the jib, with removable cast-iron weights
  // hung off the stern. There is a walkway down either side.
  b.box(0,-1.12,2.16,8.4,1.02,14.42,brick)
  rig.solid(0,-1.12,2.16,8.4,1.02,14.42)
  n.box(0,-.73,2.16,8.54,.23,14.58,steel)
  n.box(0,-1.5,2.16,8.58,.14,14.52,ochre)
  b.box(0,1.77,2.34,5.64,4.76,6.82,orange)
  rig.solid(0,1.77,2.34,5.64,4.76,6.82)
  b.box(0,4.17,2.35,6,.26,7.19,salt)
  rig.solid(0,4.17,2.35,6,.26,7.19)
  n.box(0,.32,2.34,5.77,1.49,7.01,ochre)
  for (const s of sides) {
    n.box(2.81*s,2.52,2.97,.16,2.47,4.9,umber)
    for (let i=0;i<9;++i) {
      n.box(2.93*s,1.58+i*.234,2.97,.19,.109,4.55,i===8 ? safety : brick)
    }
    n.box(3.01*s,2.5,3.32,.14,2.42,.089,ochre)
    n.box(2.89*s,1.13,-.32,.09,3.24,1.05,brick)
    n.box(2.94*s,1.68,-.32,.044,1.64,.84,window)
    n.box(2.96*s,.58,-.01,.08,.13,.32,zinc)
    rail(n,4.12*s,-1.01,4.12*s,9.21,-.61,safety,6)
    rail(n,4.1*s,9.23,3.14*s,9.23,-.61,safety)
    rail(n,2.91*s,-1.13,2.91*s,5.85,4.3,edge,4)
    for (let i=0;i<5;++i) {
      const f=-.39+i*2.06
      n.beam([s*3.36,-1.97,f],[s*4.11,-1.34,f],.19,.22,umber)
    }
  }
  for (const y of [.08,1.39,2.7]) {
    b.box(0,y,7.82,6.4,1.23,3.09,y===2.7 ? ochre : umber)
    n.box(0,y-.44,7.86,6.53,.12,3.2,y===2.7 ? gold : steel)
  }
  rig.solid(0,1.37,7.82,6.4,3.89,3.09)
  b.box(0,1.64,9.44,6.53,3.57,.29,ochre)
  rig.solid(0,1.64,9.44,6.53,3.57,.29)
  n.box(0,.42,9.61,6.54,.72,.15,tar)
  hatch(n,0,.42,9.723,6.39,.67,7,1,safety)
  stencil(n,'07',0,2.14,9.64,1.64,salt)
  for (const s of sides) {
    n.box(1.56*s,3.31,7.83,.13,.19,2.97,brick)
    n.box(1.56*s,3.45,8.69,.59,.19,.49,tar)
    line(n,[s*1.56,3.44,8.69],[s*1.56,3.83,8.69],.08,edge)
    n.box(s*1.56,3.86,8.69,.41,.087,.37,zinc)
    n.box(2.8*s,1.84,9.62,.18,3,.24,brick)
    n.box(2.81*s,2.7,9.77,.22,.23,.09,flare)
    // Paired capstans and drum rims on the roof.
    n.box(1.65*s,4.42,drumZ,1.97,.27,3.04,brick)
    b.rod([s*.85,drumHeight,drumZ],[s*2.39,drumHeight,drumZ],.84,steel,10)
    for (const dx of [.9,1.24,1.47,1.7,1.93,2.38]) {
      const flange=dx===.9||dx===2.38
      n.rod([s*(dx-.06),drumHeight,drumZ],[s*(dx+.06),drumHeight,drumZ],flange ? 1.01 : .87,flange ? orange : tar,10)
    }
    for(const u of [.68,2.57]) n.box(u*s,4.93,drumZ,.122,1.07,.39,steel)
    n.rod([.54*s,drumHeight,drumZ],[2.69*s,drumHeight,drumZ],.179,zinc,8)
    rig.solid(1.62*s,drumHeight-.14,drumZ,1.78,2.01,1.61,{grip:false})
    line(b,[s*1.62,5.59,3.41],[s*1.46,28.36,7.3],.066,tar)
  }
  cab(b,n,rig)
  n.box(3.29,.93,-2.93,1.27,3,2.82,steel)
  rig.solid(3.29,.93,-2.93,1.27,3,2.82)
  n.box(3.29,2.47,-2.93,1.42,.17,2.95,orange)
  n.box(3.94,.95,-2.9,.063,2.26,2.35,umber)
  n.box(4.01,1.5,-2.88,.07,.91,1.9,0xe1c38b)
  n.box(4.03,1.49,-2.88,.084,.32,1.67,tar)
}

function mast(b,n,rig) {
  const peak = 28.75
  for (const s of sides) {
    const aft=[s*1.52,peak,7], heel=[s*2.54,3.09,8.82], knee=[s*2.32,4.25,-.44]
    b.beam(heel,aft,.53,.73,orange,[0,0,1])
    b.beam(knee,aft,.59,.85,ochre,[0,0,1])
    rig.shaft(heel,aft,.54,.72)
    rig.shaft(knee,aft,.59,.83)
    for (let j=1; j<8; ++j) {
      const strut = i=>{
        const base = i%2 ? knee : heel
        return base.map((v,k)=>v+(aft[k]-v)*i/9)
      }
      n.beam(strut(j),strut(j+1),.23,.23,j%2 ? brick : orange)
    }
    n.beam([2.28*s,6.96,.36],[2.39*s,6.96,8.55],.23,.24,orange)
    n.beam([s*2.76,3.41,8.82],[s*1.75,peak,7],.14,.84,gold,[0,0,1])
    line(b,[s*1.62,peak+.64,6.68],[s*.89,48.55,tip],.106,tar)
    line(n,[s*1.33,peak+.24,6.66],[s*.61,48.26,tip],.058,zinc)
    line(b,[s*1.52,peak-.08,6.72],[s*.87,32.6,-16.46],.065,umber)
    for (const j of [5,17,22]) {
      const t=j/25
      n.box(s*(2.53-.98*t),3.44+j,8.8-1.78*t,.71,.37,1.03,gold)
    }
  }
  for (const j of [5,11,17]) {
    const y=3.09+j, x=2.54-j*.04, z=8.82-j*.07
    b.beam([-x,y,z],[x,y,z],.39,.33,ochre)
    for (const s of sides) line(n,[s*x,y,z],[-s*(x-.24),y+6,z-.42],.088,umber)
  }
  b.box(0,peak-.74,7,4.68,.48,2.86,brick)
  rig.solid(0,peak-.74,7,4.68,.48,2.86)
  b.rod([-2.16,peak,7],[2.16,peak,7],.44,tar,10)
  rig.solid(0,peak,7,4.32,.88,.88)
  rail(n,-2.3,8.33,2.3,8.33,peak-.5,gold,3)
  for (const s of sides) {
    n.rod([s*1.06,peak,7],[s*1.91,peak,7],.78,orange,12)
    n.rod([s*1.92,peak,7],[s*2.1,peak,7],.61,gold,12)
    n.box(s*2.11,peak+.63,8.29,.2,.27,.21,flare)
  }
}

function jib(b,n,rig) {
  const a=[0,1.8,-3.28], c=[0,48,tip]
  const dy=c[1]-a[1],dz=c[2]-a[2],length=Math.hypot(dy,dz)
  // The inner and outer chords both taper towards the head. A narrow
  // maintenance walkway runs up the middle of the upper face.
  const count=18
  function knot(i,s,q) {
    const t=i/count
    const bevel=Math.min(1,i/2,(count-i)/3)
    const h=(.47+.52*bevel)*q
    return [s*(1.12-.37*t),a[1]+dy*t-dz*h/length,a[2]+dz*t+dy*h/length]
  }
  for (let j=0; j<count; ++j) {
    const color=j<2 || j===14 || j===17 ? orange : j>13 ? salt : ochre
    const cross=j%2 ? 1 : -1
    const w=knot(j,1,0)[0]
    const d=knot(j,0,1)[2]-knot(j,0,-1)[2]
    for (const s of sides) {
      for (const q of sides) {
        b.beam(knot(j,s,q),knot(j+1,s,q),.235,.24,color,[0,0,1])
      }
      b.beam(knot(j,s,cross),knot(j+1,s,-cross),.145,.16,color,[0,0,1])
      n.beam(knot(j,cross,s),knot(j+1,-cross,s),.126,.15,j<14 ? brick : color,[0,0,1])
      n.beam(knot(j,s,1),knot(j,s,-1),.17,.19,j%3 ? color : safety)
      n.beam(knot(j,-1,s),knot(j,1,s),.176,.18,j%3 ? color : safety)
      line(n,knot(j,s*.32,1.07),knot(j+1,s*.32,1.07),.04,edge)
    }
    if (j%3===0) {
      for (const s of sides) {
        n.beam(knot(j,s,1),knot(j,s,-1),.293,.38,safety)
      }
      const [,y,z]=knot(j,0,0)
      b.box(0,y,z,w*2+.28,.31,d+.18,brick)
      rig.solid(0,y,z,w*2+.28,.31,d+.18)
    }
    for (let k=0; k<7; ++k) {
      const i=j+k/7
      line(n,knot(i,-.33,1.08),knot(i,.33,1.08),.031,zinc)
    }
    rig.shaft(knot(j,0,0),knot(j+1,0,0),w*2+.12,d+.12)
  }
  b.rod([-1.69,1.8,-3.28],[1.69,1.8,-3.28],1.15,brick,12)
  rig.solid(0,1.8,-3.28,3.38,2.3,2.3)
  for (const s of sides) {
    n.rod([s*1.58,1.8,-3.28],[s*1.88,1.8,-3.28],.76,zinc,10)
    b.beam([s*1.31,-.53,-3.54],[s*1.31,1.8,-3.28],.58,1.67,ochre,[0,0,1])
    rig.solid(s*1.31,.52,-3.48,.57,2.2,1.61)
  }

  // Sheave nest and service platform. Top of the platform is a real
  // landing and can also be caught from underneath, in either direction.
  b.box(0,47.55,tip,2.34,2.48,2.21,brick)
  rig.solid(0,47.55,tip,2.34,2.48,2.21)
  b.box(0,49.2,tip,2.76,1,2.9,orange)
  rig.solid(0,49.2,tip,2.76,1,2.9)
  n.box(0,49.69,tip+.11,1.93,.067,2.12,steel)
  for(let i=-4;i<=4;++i) {
    const v=tip+.11+i*.22
    n.quad([-.84,49.746,v],[.84,49.746,v],[.84,49.746,v-.062],[-.84,49.746,v-.062],zinc)
  }
  for(const s of sides) n.box(s*.911,49.753,tip+.49,.098,.084,.36,tar)
  n.box(0,49.52,tip,2.81,.3,3.06,steel)
  n.box(0,49.33,tip,2.86,.09,3.11,gold)
  n.box(0,49,tip+1.49,2.55,.46,.12,tar)
  hatch(n,0,49,tip+1.58,2.52,.42,5)
  for (const s of sides) {
    b.rod([s*.51,48,sheave],[s*1.24,48,sheave],1.01,orange,12)
    n.rod([s*1.18,48,sheave],[s*1.31,48,sheave],.8,gold,14)
    n.rod([s*1.29,48,sheave],[s*1.42,48,sheave],.42,brick,10)
    n.rod([s*1.33,48,sheave],[s*1.49,48,sheave],.17,zinc,8)
    rail(n,s*1.33,tip+1.4,s*1.33,tip-1.4,49.7,safety,2,.82)
    n.box(s*1.32,50.48,tip-1.39,.28,.27,.29,tar)
    b.box(s*1.32,50.64,tip-1.39,.24,.16,.24,brick)
    n.box(s*1.19,47.16,tip+.8,.54,.38,.53,steel)
    n.box(s*1.19,46.93,tip+.8,.4,.13,.4,soda)
  }
}

function tackle(ctx) {
  const h=new Batch()
  h.push(x,0,z,yaw)
  // Wire ends follow the travelling block. A second line returns over the
  // head to the drum. The block is small enough to pass like other rigging.
  for (const s of sides) {
    h.box(s*1.32,50.8,tip-1.39,.24,.16,.24,flare)
    // Registration bars on the exposed cheeks of the powered drums.
    for(let i=0;i<3;++i) {
      const a=i*Math.PI/3,dy=Math.cos(a)*.83,dz=Math.sin(a)*.83
      h.quad([s*2.48,drumHeight+dy+.09*dz,drumZ+dz-.09*dy],
        [s*2.48,drumHeight+dy-.09*dz,drumZ+dz+.09*dy],
        [s*2.48,drumHeight-dy-.09*dz,drumZ-dz+.09*dy],
        [s*2.48,drumHeight-dy+.09*dz,drumZ-dz-.09*dy],safety)
    }
    line(h,[s*.27,47.6,sheave-.56],[s*.18,7.26,sheave-.56],.047,tar)
    h.rod([s*.18,7,sheave-.56],[s*.32,7,sheave-.56],.32,orange,9)
    h.rod([s*.25,7,sheave-.56],[s*.35,7,sheave-.56],.15,zinc,8)
  }
  h.box(0,7,sheave-.56,.61,.61,.59,tar)
  h.box(0,6.84,sheave-.56,.67,.18,.64,safety)
  h.rod([0,6.84,sheave-.56],[0,6.54,sheave-.56],.11,steel,8)
  h.line([[0,6.58,sheave-.56],[-.15,6.4,sheave-.56],[-.1,6.22,sheave-.56],[.1,6.19,sheave-.56],
    [.2,6.38,sheave-.56]],.071,edge,5)
  h.pop()
  const mesh=h.build(ctx,{name:'Hoist • reeving',dynamic:true,bend:`
    float lift=.5-.5*cos(time*.186);
    float payout=23.*smoothstep(.025,.965,lift);
    if(wp.y>50.) {
      pigment*=.48+.84*smoothstep(.54,.99,sin(time*3.9));
    } else if(wp.z>-150.) {
      vec3 axle=vec3(${Math.cos(yaw).toFixed(7)},0.,${-Math.sin(yaw).toFixed(7)});
      vec3 center=vec3(${(x+Math.sin(yaw)*drumZ).toFixed(7)},${drumHeight.toFixed(2)},${(z+Math.cos(yaw)*drumZ).toFixed(7)});
      vec3 arm=wp-center;
      float a=payout/.84;
      wp=center+arm*cos(a)+cross(axle,arm)*sin(a)+axle*dot(axle,arm)*(1.-cos(a));
    } else if (wp.y<20.) {
      wp.y+=1.05+payout;
      float sw=sin(time*.81+.45*sin(.52*time))*(1.-.6*lift);
      wp.x+=.31*sw;
      wp.z+=.16*cos(.56*time);
    }
  `})
  mesh.geometry.computeBoundingSphere()
  mesh.geometry.boundingSphere.radius+=1
  mesh.userData.noReflect=true
  ctx.tick((t,dt,camera)=>{
    const p=camera.position
    mesh.visible=(p.x+25)**2+(p.z+171)**2+(p.y-23)**2<305**2
  })
}

export function crane(ctx,b,n) {
  portal(ctx,b,n)
  const rig=frame(ctx,x,z,yaw)
  b.push(x,0,z,yaw)
  n.push(x,0,z,yaw)
  house(b,n,rig)
  mast(b,n,rig)
  jib(b,n,rig)
  n.pop()
  b.pop()
  tackle(ctx)
}
