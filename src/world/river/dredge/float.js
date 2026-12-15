import { paint, iron, glow, ink, belt, slate, zinc, sand, aqua, verdigris, clay, orange,
  wire, yellow, rubber, sides, cable, sag, annulus, stencil, panel, mark, bars, rail, ladder } from './kit.js'

const pitch=iron(0x313b49), lap=iron(0x585052), salt=paint(0xc09570)
const rust=[paint(0x743d39),paint(0x8f5542),iron(0x704843),iron(0x523941)]

function plates({b,n,l,w,rand,bow}) {
  const trim=bow>0?yellow:aqua
  b.box(0,-.19,0,l*2,.38,w*2,iron(bow>0?0x74635c:0x5b6063))
  b.box(0,-1.03,0,2*l-.06,1.36,2*w-.06,bow>0?pitch:iron(0x3f565d))
  b.box(0,-2.41,0,2*l-.2,1.48,2*w-.2,clay)
  b.box(0,-3.47,0,2*l-.4,.7,2*w-.4,belt)
  b.box(0,-.25,0,2*l+.12,.15,2*w+.12,trim)
  b.box(0,-1.55,0,2*l+.15,.23,2*w+.15,ink)
  const length=2*l/9, breadth=(2*w-1.8)/5
  for(let i=0;i<9;i++) for(let j=0;j<5;j++) {
    const x=-l+(i+.5)*length,z=(j-2)*breadth
    const t=rand()
    mark(n,x,.012,z,length-.072,breadth-.041,iron(bow>0?
      t<.3?0x756359:t<.8?0x6d6060:0x806861 : t<.3?0x54565a:t<.8?0x5b6264:0x636561))
    // Short and long scratches where chains have pulled across the plates.
    for(let k=0;k<3;k++) {
      const u=x+rand()*length*.75-length*.46,v=z+(rand()-.5)*breadth*.85
      const dist=.18+rand()**2*1.8
      n.tri([u,.023,v],[u,.023,v+.014+rand()*.071],[u+dist,.023,v+rand()*.22],
        k===0?lap:rand()>.6?iron(0x956f60):iron(0x564e50))
    }
  }
  for(const s of sides) {
    // Broad rub strake, pale freeboard scale, old repairs and rust tears.
    n.box(0,-.95,w*s,l*2-.3,.074,.12,belt)
    for(let j=0;j<15;j++) {
      const x=(j-7)*l/7.6
      panel(n,x,-.94,s*(w+.014),.068,1.1,iron(0x615254))
      for(let k=0;k<3;k++) {
        const a=x+(rand()-.5)*3.1, z=(w+.024)*s
        const h=.12+rand()**2*.93, d=.02+rand()**2*.21
        const col=rust[Math.floor(rand()*rust.length)]
        n.quad([a,-.35,z],[a+d,-.35,z],[a+d*.4,-.35-h,z],[a+.031,-.32-h*.82,z],col)
        if(k===0) panel(n,a,-.38,z,.63,.06,col)
      }
    }
    for(const sign of sides) {
      const x=sign*(l-1.38)
      for(let j=0;j<8;j++) panel(n,x,-.46-j*.135,(w+.077)*s,j%2?.16:.29,.042,salt)
      for(let j=0;j<3;j++) panel(n,x,-1.81-j*.135,(w-.05)*s,j%2?.16:.29,.042,salt)
      n.box(x,-.11,s*(w-.085),1.65,.22,.26,sand)
    }
    const label=bow===1?'LUNA 41':'TERN 27'
    stencil(n,label,bow*(l-5.8),-.64,s*(w+.058),.49,s,sand)
    // Painted edge of the open working area, oil-dark skid trail and plate covers.
    mark(n,0,.034,s*(w-1.26),2*l-3.2,.102,trim)
    for(let j=0;j<16;j++) {
      const x=(j-7.5)*(l-1.5)/8
      mark(n,x,.036,s*(w-1.49),1.13,.065,rand()<.18?lap:salt)
    }
    for(let j=-2;j<=2;j++) {
      const x=j*(l-4)/2,z=s*(w-2.18)
      mark(n,x,.032,z,1.98,.89,ink)
      mark(n,x,.053,z,1.89,.8,lap)
      for(const q of sides) mark(n,x+q*.75,.072,z,.11,.058,sand)
    }
    n.box((l-.125)*s,-.19,0,.32,.3,2*w,ink)
    n.box((l-.12)*s,-1.21,0,.33,.26,2*w-.09,belt)
    for(let j=-2;j<=2;j++) n.box((l+.055)*s,-.9,j*3,.32,1.62,.35,belt)
  }
}

function fenders({b,n,l,w,rand,bow}) {
  for(const s of sides) {
    for(let j=0;j<6;j++) {
      const x=bow*((j-2.5)*(l-2.4)/2.86+rand()*.6-.58)
      if(j===5) continue
      const y=-1.2-rand()*.38, z=(w+.28)*s
      annulus(b,x,y,z,.74,.33,.35,rubber,10,iron(0x413c42),ink)
      annulus(n,x,y,z+.173*s,.58,.45,.041,ink,10)
      for(const q of sides) cable(b,[x+q*.55,0,w*s],[x+q*.27,y+.4,z+.2*s],.044,wire)
    }
    const x=(l-3.04)*bow
    ladder(n,x,-3,s*(w+.34),3.52,.58,yellow)
    for(const q of sides) {
      n.box(x+q*.29,.38,s*(w+.06),.083,.09,.65,yellow)
      n.box(x+q*.29,.15,s*(w-.24),.083,.47,.083,yellow)
    }
  }
}

function moorings({b,n,l,w,bow,solid,foot}) {
  for(const s of sides) {
    // Retractable square spuds, open pin slots and hydraulic locks.
    const x=-(l-2.4)*bow, z=(w-2.2)*s
    const h=(bow===1?9.33:11.54)+(s===1?0:1.18)
    b.box(x,h/2,z,.96,h,.96,wire)
    b.box(x,1.18,z,1.66,2.36,1.66,slate)
    b.box(x,h-.19,z,1.07,.38,1.07,bow>0?orange:sand)
    n.box(x,2.32,z,1.88,.23,1.88,ink)
    n.box(x,1.76,z,1.74,.18,1.77,clay)
    n.box(x,.16,z,1.94,.32,1.96,ink)
    for(let j=2.79;j<h-.5;j+=.59) {
      panel(n,x,j,z+s*.504,.28,.144,ink)
      panel(n,x,j-.071,z+s*.512,.31,.032,zinc)
    }
    for(const q of sides) {
      n.box(x+q*.51,h/2+1,z,.11,h-2,1.07,iron(0x71534b))
      n.beam([x+q*1.42,0,z],[x+q*.57,1.89,z],.23,.24,belt)
    }
    solid(x,h/2,z,1,h,1,true)
    solid(x,1.2,z,1.76,2.4,1.76)
    foot(x,0,z,2.34,2.17)
    for (const dir of sides) {
      const u=(l-6.5)*dir,v=s*(w-.59)
      n.box(u,.069,v,1.83,.138,.83,ink)
      for(const t of sides) {
        const a=u+.49*t
        n.rod([a,.12,v],[a,.79,v],.198,belt,6)
        n.rod([a,.75,v],[a,.84,v],.269,clay,6)
      }
      foot(u,0,v,1.61,.75)
      solid(u,.41,v,1.35,.82,.42)
    }
    const rx=bow*(l-1.23),rz=s*(w-1.44)
    b.box(rx,.52,rz,1.34,1.04,1.44,belt)
    n.rod([rx-.83,.93,rz],[rx+.83,.93,rz],.33,zinc,7)
    n.box(rx,.22,rz,1.7,.4,1.63,slate)
    solid(rx,.58,rz,1.43,1.16,1.45)
    sag(n,[rx,.96,rz],[rx+bow*2.15,-3.7,rz+s*1.74],.36,.09,belt)
    const lampX=-bow*(l-1.2)
    n.box(lampX,1.24,s*(w-.66),.083,2.48,.083,sand)
    b.box(lampX,2.58,s*(w-.66),.28,.36,.28,glow(s===bow?0xff452c:0x70e6c6,1.43))
  }
}

function liferings({n,solid,w,l,bow}) {
  for(const s of sides) {
    for(const [x1,x2] of [[-l+8,-2.25],[2.4,l-9.3]]) {
      const z=s*(w-.23)
      rail(n,[x1,0,z],[x2,0,z],1.05,slate,2.15)
      solid((x1+x2)*.5,.51,z,x2-x1,1.02,.092)
      if((x1<0)===(bow>0)) {
        const x=x1*.64+x2*.36
        n.box(x,.72,z,.54,1.44,.125,clay)
        annulus(n,x,.96,z+s*.17,.47,.27,.159,orange,12,sand,orange)
        n.box(x,.72,z-s*.17,.38,.46,.22,sand)
        n.box(x,1.17,z-s*.17,.39,.12,.28,orange)
      }
    }
    const x1=-bow*(l-3.5), x2=-bow*(l-1.11)
    n.box(x2,.65,s*3.5,.95,1.3,1.48,belt)
    n.box(x2,1.34,s*3.5,1.04,.1,1.57,bow>0?yellow:verdigris)
    bars(n,x2,.69,s*4.27,.82,.24,3)
    solid(x2,.695,s*3.5,.96,1.39,1.48)
    n.box(x1,.22,s*2.77,.58,.44,.61,clay)
  }
}

// The low landing sits just above the water. A swimmer can mantle it,
// then use the same short, steep treads as on a fixed harbor pier.
function boarding({b,n,y,w,solid,bow}) {
  const low=-21.93-y, count=bow===1?7:8, tread=.261
  const end=count*tread, lip=end+.98
  for(const s of sides) {
    const edge=d=>s*(w+d)
    b.box(0,low-.26,edge(end+.49),2.32,.52,.98,belt)
    b.box(0,low-.087,edge(end+.49),2.38,.16,1.02,yellow)
    solid(0,low-.26,edge(end+.49),2.32,.52,.98,false,0,'pier')
    for(let i=0;i<count;i++) {
      const top=low*i/count, at=(i+.5)*tread
      n.box(0,top-.161,edge(at),1.927,.322,tread+.004,slate)
      n.box(0,top-.024,edge(at+.109),1.85,.048,.076,i%2?sand:yellow)
      solid(0,top-.161,edge(at),1.91,.322,tread,false,0,'pier')
    }
    for(const q of sides) {
      const x=q*1.02
      b.beam([x,-.147,edge(-.05)],[x,low-.06,edge(end+.12)],.162,.217,clay)
      b.box(x,low-.04,edge(end+.49),.194,.26,.99,slate)
      n.beam([x,.99,edge(.028)],[x,low+.97,edge(end)],.107,.091,yellow)
      for(const f of [0,.5,1]) n.box(x,low*f+.47,edge(end*f),.082,1.09,.085,yellow)
      n.box(x,.99,edge(-.312),.114,.1,.74,yellow)
      n.box(x,.5,edge(-.656),.106,1,.101,yellow)
      n.box(x,low+.971,edge(end+.39),.102,.104,.827,yellow)
      n.box(x,low+.48,edge(lip-.16),.103,.96,.104,yellow)
      n.box(x,.75,edge(-.656),.127,.193,.126,glow(0xffd78b,-1.61))
      for(let i=0;i<4;i++) {
        const f=(i+.5)/4
        solid(x,low*f+.45,edge(end*f),.112,1.08,end/4)
      }
      solid(x,low+.5,edge(end+.39),.106,1,.804)
    }
    for(let j=0;j<7;j++) mark(n,(j-3)*.26,low+.007,edge(end+.49),.126,.82,ink)
  }
}

export function workFloat(rig) {
  const {solid,l,w}=rig
  plates(rig)
  fenders(rig)
  moorings(rig)
  liferings(rig)
  boarding(rig)
  solid(0,-1.89,0,l*2,3.78,w*2)
}
