import { ink, belt, grease, slate, zinc, orange, yellow, chalk, sand, clay, wire,
  iron, paint, glow, lamp, white, sides, cable, sag, rail, bars, panel, stencil,
  mix, tau, annulus, ladder, mark, girder, flood, flakes, lineCoil } from './kit.js'
import { beacon, streamer, HOIST, REEL, drum } from './machinery.js'
import { workshop, wheelhouse, hand, serviceChest } from './shift.js'

const faded=paint(0xd5522c), vermilion=paint(0xe3572e), lead=iron(0x715249)

function feed(rig) {
  const {b,n,move,foot,solid}=rig
  const [x,y]=drum
  // A continuous run of armored cable from the crown, over the levelwind
  // fairlead, down the stern chute and into the channel.
  b.rod([x,y,-2.18],[x,y,2.18],3.73,grease,24)
  b.rod([x,y,-3.43],[x,y,3.43],.71,belt,12)
  for(let j=0;j<=26;j++) {
    const z=-2.13+j*.159
    n.rod([x,y,z],[x,y,z+.062],3.756,j%8===0?lead:wire,24,3.756,false)
  }
  for(const s of sides) {
    const z=2.24*s
    b.rod([x,y,z-.106],[x,y,z+.106],4.19,clay,22)
    n.rod([x,y,z+.069*s],[x,y,z+.14*s],3.96,belt,22)
    n.rod([x,y,z+.13*s],[x,y,z+.23*s],.93,yellow,12)
    annulus(n,x,y,z+.154*s,4.19,4,.158,orange,24,sand,clay)
    move(REEL,m=>{
      for(let j=0;j<10;j++) {
        const angle=j*tau/10
        const p=(r,a=0)=>[x+r*Math.cos(angle+a),y+r*Math.sin(angle+a),z+s*.201]
        m.beam(p(.81),p(4.02,.18),j===0?.38:.196,.16,j===0?chalk:orange,[0,0,1])
        if(j%2===0) cable(m,p(1.37),p(3.93,-.412),.056,clay)
      }
    })
    for(const side of sides) {
      const a=x+side*3.57,v=s*2.94
      b.beam([a,.16,v],[x,y,v],.49,.5,yellow,[0,0,1])
      n.beam([a,.16,v+s*.226],[x,y,v+s*.226],.609,.094,orange,[0,0,1])
      n.box(a,.174,v,1.35,.348,1.14,belt)
      n.box(a,.289,v,1.06,.269,.77,lead)
      foot(a,0,v,1.76,1.52)
      girder(solid,[a,.16,v],[x,y,v],.38,.48,5)
    }
    n.box(x,4.47,s*3.47,1.36,.6,.3,belt)
    n.box(x,y,3.71*s,.47,.45,.28,zinc)
    n.box(x,.16,s*2.94,9.1,.29,1.2,belt)
  }
  // Chords of the drum's circular cross section, without a box over its low corners.
  for(let i=-4;i<=4;i++) {
    const h=.82*i, extent=Math.sqrt(3.73**2-(Math.abs(h)+.26)**2)
    solid(x,y+h,0,2*extent,.82,4.36,i===4)
    for(const s of sides) {
      const edge=.93*i, flange=Math.sqrt(4.19**2-(Math.abs(edge)+.28)**2)
      solid(x,y+edge,s*2.3,2*flange,.93,.241,i===4)
    }
  }
  foot(x,0,0,8.35,6.49,.73)
  b.box(-22.8,.42,0,8.29,.84,2.36,slate)
  b.box(-21.8,1.13,0,2.71,1.42,2,belt)
  solid(-22.8,.42,0,8.29,.84,2.36)
  solid(-21.8,1.13,0,2.71,1.42,2)
  for(const s of sides) {
    const v=s*.93
    b.beam([-18.7,.46,v],[-21.84,5.71,v],.23,.28,orange)
    b.beam([-25.2,.46,v],[-21.84,5.71,v],.23,.28,clay)
    n.box(-21.84,5.53,v,.92,1.19,.27,yellow)
    n.rod([-21.84,5.57,s*1.06],[-21.84,5.57,s*1.21],.25,belt,8)
    n.box(-23.44,.86,v,7.67,.26,.26,yellow)
    n.beam([-26.88,.86,v],[-28.68,-.88,v],.22,.28,orange)
    n.box(-21.84,5.53,s*.972,.066,.91,.25,lead)
  }
  b.rod([-21.84,5.51,-.85],[-21.84,5.51,.85],.71,wire,12)
  n.rod([-27.31,.55,-1.12],[-27.31,.55,1.12],.92,belt,13)
  const path=[[x-1.11,8.21,0],[-21.93,6.32,0],[-22.47,6.109,0],[-27.86,1.44,0],
    [-28.34,.72,0],[-28.56,-.03,0],[-29.17,-4.13,0]]
  for(let j=1;j<path.length;j++) b.rod(path[j-1],path[j],.145,ink,6,.145,false)
  for(let j=0;j<3;j++) {
    const p=path[[0,2,5][j]],q=path[[1,3,6][j]]
    for(let k=1;k<=4;k++) n.rod(mix(p,q,.21*k),mix(p,q,.21*k+.019),.155,clay,6,.155,false)
  }
}

function pedestal(rig) {
  const {b,n,solid,foot,rand,light}=rig
  const u=2.42
  b.box(u,.39,0,14.48,.78,9.82,belt)
  b.rod([u,.71,0],[u,2.79,0],4.36,slate,20)
  b.rod([u,2.13,0],[u,2.43,0],4.51,orange,20)
  b.box(u,3.26,0,14.92,1.11,9.54,yellow)
  b.box(u,3.73,0,15.29,.34,9.99,belt)
  b.box(1.19,5.16,-.37,9.94,2.54,5.22,orange)
  b.box(.55,6.45,-.37,9.36,.29,5.48,clay)
  solid(u,.39,0,14.48,.78,9.82)
  solid(u,1.75,0,8.68,2.08,8.68,false,4.34)
  solid(u,3.31,0,14.92,1.18,9.55)
  solid(1.19,5.23,-.37,9.94,2.66,5.24,true)
  foot(u,0,0,11.8,9.8,.78)
  // Grease-black turntable, inspection teeth and walking surface.
  n.rod([u,.79,0],[u,.984,0],4.48,ink,27)
  n.rod([u,1.86,0],[u,2.02,0],4.52,lead,27)
  for(let j=0;j<38;j++) {
    const angle=j*tau/38, x=u+Math.sin(angle)*4.352,z=Math.cos(angle)*4.352
    n.box(x,2.51,z,.244,.24,.187,iron(j%5?0x504146:0x81594a),angle)
    if(j%2===0) n.box(x,1.39,z,.119,.68,.167,iron(0x50434a),angle)
  }
  n.push(9.684,0,0,Math.PI*.5)
  for(const s of sides) {
    n.box(s*3.57,.381,0,1.82,.391,.096,belt)
    n.box(s*3.57,.381,.066,1.66,.227,.083,yellow)
    n.box(2.6*s,.661,.081,.118,.15,.118,zinc)
    n.box(s*3,3.27,.237,2.77,.781,.081,clay)
    bars(n,s*3,3.26,.301,2.52,.641,6,sand)
    n.box(s*1.424,3.198,.32,.179,.772,.22,lead)
    n.box(s*4.52,3.27,.319,.175,.772,.218,lead)
    flood(n,3.94*s,2.613,.148,belt,lamp)
    b.box(s*3.94,2.59,.341,.441,.171,.09,glow(0xffb667,-2.21))
  }
  n.box(0,3.251,.257,2.33,.886,.111,lead)
  stencil(n,'LUNA',0,3.27,.339,.54,1,sand)
  flakes(n,0,3.583,.357,8.72,clay,rand,37)
  n.pop()
  light(10.29,2.55,-3.73,8.47,0xffac69)
  rail(n,[9.72,3.89,-4.74],[9.72,3.89,4.71],.91,sand,2.31)
  for(let j=0;j<14;j++) {
    n.box(-2.96+j*.637,6.615,-.38,.314,.097,4.76,lead)
  }
  for(const s of sides) {
    const z=s*4.79
    n.box(u,.63,s*4.91,14.49,.19,.093,lead)
    n.box(u,2.86,z,14.93,.16,.108,clay)
    n.box(u,3.287,z,14.68,.28,.08,vermilion)
    bars(n,7.73,3.25,z+s*.066,3.09,.63,6,ink)
    const v=s*2.63-.37
    n.box(-.233,5.25,v,4.11,1.56,.106,ink)
    for(let j=0;j<8;j++) n.box(-.233,4.717+j*.161,v+s*.068,3.91,.065,.11,wire)
    n.box(3.19,5.09,v,1.68,2.29,.19,faded)
    n.box(3.34,4.89,v+s*.145,.33,.084,.104,zinc)
    stencil(n,'41',-3.158,5.32,v+s*.136,.82,s,chalk)
    flakes(n,1.441,6.202,v+s*.136,8.9,clay,rand)
    for(let j=0;j<6;j++) n.box(-4.55,3.94+j*.319,z*.56,1.34,.296,3.29,lead)
    rail(n,[-5,3.89,z],[s>0?3.29:8.99,3.89,z],1.04,sand,2.36)
    n.box(-3.55,s>0?3.72:.418,5.08,.884,.134,.38,lead)
  }
  ladder(n,-3.55,.2,5.19,4.59,.59,sand)
  wheelhouse(rig,6.34,3.903,3.278,4.52,3.21,2.559)
  // Raised mast for the pendant lines, tied to the counterweight.
  for(const s of sides) {
    const p=[-.82,19.41,s*1.68]
    b.beam([5.3,5,s*1.49],p,.45,.42,clay)
    b.beam([-4.27,5.5,s*2.02],p,.32,.29,sand)
    n.beam([5.26,5,s*1.69],[p[0],p[1],s*1.91],.55,.088,orange)
    for(let j=1;j<=4;j++) {
      const t=j/5
      n.beam(mix([5.3,5,s*1.49],p,t),mix([-4.27,5.5,s*2.02],p,t+.11),.13,.16,belt)
    }
    sag(b,p,[29.77,59.1,.91*s],.39,.091,wire,4)
    sag(n,[-.79,19.48,s*1.4],[29.77,59.1,.65*s],.3,.064,wire,5)
    sag(n,p,[-4.5,4.64,s*2.77],.13,.067,belt,3)
  }
  b.box(-.83,19.26,0,1.41,1.11,4.11,yellow)
  n.box(-.83,19.73,0,1.473,.16,4.16,clay)
  for(const s of sides) n.box(-.83,19.27,s*2.096,1.26,.956,.114,belt)
  for(const s of sides) b.box(-.83,18.699,s*1.91,.47,.17,.27,lamp)
  n.rod([-.83,19.27,-2.3],[-.83,19.27,2.3],.36,belt,8)
  solid(-.83,19.26,0,1.41,1.11,4.11,true)
}

// Four tapering chords and alternating web diagonals. The cream interrupt in
// the vermilion makes the change of boom section legible across the water.
function lattice({b,n,solid}) {
  const a=[7.45,5.21,0], h=[30.49,58.81,0], bays=16
  const pos=(i,s,q)=>{
    const t=i/bays,p=mix(a,h,t)
    const half=i===0?.52:i===bays?.77:1.62-.49*t
    return [p[0]+s*half*.92,p[1]-s*half*.39,q*(1.66-.68*t)]
  }
  const tint=j=>j<3?faded:j<8?orange:j<11?sand:j<15?vermilion:yellow
  for(let j=0;j<bays;j++) {
    const start=j%2?-1:1
    for(const s of sides) {
      cable(b,pos(j,start,s),pos(j+1,-start,s),.128,tint(j))
      cable(b,pos(j,s,-start),pos(j+1,s,start),.102,j%4===0?clay:tint(j))
      for(const q of sides) {
        const p=pos(j,s,q),t=pos(j+1,s,q)
        b.beam(p,t,.26,.274,tint(j),[0,0,1])
        n.beam([p[0]+s*.14,p[1]-s*.06,p[2]+q*.096],
          [t[0]+s*.14,t[1]-s*.06,t[2]+q*.096],.068,.195,j>=8&&j<11?chalk:clay,[0,0,1])
        n.box(p[0],p[1],p[2],.394,.449,.41,j%4===0?lead:tint(j))
        if(j%4===0) n.rod([p[0],p[1],p[2]+q*.18],[p[0],p[1],p[2]+q*.27],.118,zinc,6)
      }
    }
    if(j%4===0||j===11||j===15) {
      const p=mix(a,h,j/bays),d=1.66-.68*j/bays
      for(const s of sides) {
        b.beam(pos(j,s,-1),pos(j,s,1),.34,.32,clay)
        b.beam(pos(j,1,s),pos(j,-1,s),.32,.41,tint(j))
      }
      if (j>0) {
        n.box(p[0],p[1],0,1.46,.22,2*d+.36,lead)
        solid(p[0],p[1],0,1.46,.22,2*d+.36,true)
      }
    }
  }
  // A narrow access spine inside the lattice and a service ladder share
  // the same pitch, leaving both sides of the boom open.
  b.beam(a,h,.67,.56,iron(0x914839),[0,0,1])
  girder(solid,a,h,.52,.53,41)
  for(const s of sides) {
    const path=t=>{
      const p=mix(a,h,t)
      return [p[0]+s*.228,p[1]-s*.096,.395]
    }
    cable(n,path(0),path(1),.038,sand)
    if(s>0) {
      for(let j=0;j<146;j++) {
        const p=path(j/146)
        cable(n,p,[p[0]-.46,p[1]+.196,p[2]],.027,zinc)
      }
    }
  }
  b.rod([a[0],a[1],-2.1],[a[0],a[1],2.1],.64,belt,10)
}

function sheaves({b,n,solid,move,rand}) {
  b.box(31,59.43,0,3.75,1.34,2.96,orange)
  b.box(31,58.76,0,3.84,.25,3.28,clay)
  solid(31,59.43,0,3.76,1.34,2.96,true)
  b.rod([32.37,59.48,-1.39],[32.37,59.48,1.39],.81,belt,12)
  for(const s of sides) {
    const z=s*1.49
    n.box(31,59.48,z,3.69,.91,.13,yellow)
    n.rod([32.3,59.41,z],[32.3,59.41,z+s*.26],.46,lead,9)
    n.rod([32.3,59.41,z+s*.26],[32.3,59.41,z+s*.341],.26,sand,8)
    bars(n,30.35,59.48,z+s*.09,1.89,.63,4,ink)
    n.box(31,58.46,s*1.51,1.23,.36,.24,ink)
    b.box(31,58.43,s*1.68,1.01,.227,.17,white)
    n.beam([29,58.91,z],[27.96,56.91,z],.34,.16,clay)
    rail(n,[29.21,60.13,z],[31.89,60.13,z],.84,belt,1.45)
    solid(30.55,60.546,z,2.66,.843,.094,false,0,'rail')
    flakes(n,31,59.89,z+s*.107,3.57,clay,rand,17)
    flakes(n,30.41,59.167,z+s*.099,2.55,sand,rand,12)
    for(let j=0;j<5;j++) {
      const a=29.41+j*.469
      n.rod([a,59,z+s*.07],[a,59,z+s*.139],.066,zinc,5)
    }
    mark(n,30.441,60.113,s*.931,2.41,.11,sand)
    n.box(30.74,58.46,z-s*.44,2.93,.241,.25,lead)
  }
  mark(n,30.54,60.123,0,1.691,1.46,lead)
  for(let j=0;j<9;j++) mark(n,29.817+j*.171,60.131,0,.076,1.239,slate)
  n.box(32.628,60.184,1.117,.484,.197,.44,lead)
  streamer(b,move,32.63,60.158,1.12,orange)
  beacon(b,move,32.09,60.1,-1.21)
  // Travelling hook block, ready for the next lift. The crown ends of
  // the four falls stay pinned when the winch draws in.
  move(HOIST,m=>{
    for(const z of [-.72,.72]) {
      for(const x of [32.04,33.01]) m.rod([x,59.67,z],[x,16.11,z*.73],.071,wire,4,.071,false)
      m.box(32.52,15.94,z,1.74,1.94,.21,yellow)
      bars(m,32.47,15.93,z*1.18,1.39,.82,3,ink)
      m.box(32.52,15.13,z,1.74,.34,.235,clay)
    }
    m.rod([32.52,16.22,-.97],[32.52,16.22,.97],.63,belt,8)
    m.rod([32.52,15.57,0],[32.52,14.33,0],.38,ink,7)
    const shape=[[32.52,14.42,0],[32.52,13.99,0],[32.12,13.53,0],
      [32.28,13.14,0],[32.71,13.07,0],[33,13.3,0],[33.03,13.69,0]]
    for(let i=1;i<shape.length;i++) m.rod(shape[i-1],shape[i],.174,zinc,5,i===6?.061:.174,false)
  })
}

export function cableLayer(rig) {
  feed(rig)
  pedestal(rig)
  lattice(rig)
  sheaves(rig)
  foredeck(rig)
  workshop(rig,-19,4.83,6.79,3.53)
  serviceChest(rig,-18.29,-4.74,orange)
  hand(rig,17.63,.03,5.89,2.08,0)
  hand(rig,-9.46,.03,4.94,-2.54,2)
}
function foredeck({b,n,solid,rand,foot,light}) {
  // Removable service plate in front of the pedestal. A pale scar where
  // the sheaves are set down, slots for the four lifting dogs.
  const worn=paint(0xbd8958)
  mark(n,16.72,.039,0,8.21,7.36,belt)
  mark(n,16.72,.048,0,8.11,7.26,iron(0x605356))
  for(const s of sides) {
    mark(n,16.72,.063,3.16*s,7.05,.11,worn)
    for(let j=0;j<11;j++) {
      const x=13.91+j*.536,z=s*3.441
      n.quad([x,.061,z-.111],[x+.32,.061,z-.111],[x+.43,.061,z+.111],[x+.11,.061,z+.111],j===4?lead:worn)
    }
    for(const q of sides) {
      mark(n,16.72+q*3.27,.064,s*2.54,1.07,.474,ink)
      n.box(16.72+q*3.27,.083,s*2.54,.61,.069,.09,zinc)
    }
  }
  const ring=(t,r)=>[16.79+Math.sin(t)*r,.069,Math.cos(t)*r]
  for(let j=0;j<23;j++) {
    const a=j*tau/23
    n.quad(ring(a,1.96),ring(a,2.087),ring(a+.211,2.087),ring(a+.218,1.96),j%6===0?lead:worn)
    n.tri(ring(a,1.79),ring(a+.034,1.65),ring(a+.112,2.04),iron(0x745850))
  }
  for(let j=0;j<26;j++) {
    const x=13.74+5.65*rand(),z=(rand()-.5)*5.79
    n.tri([x,.073,z],[x+1.11,.073,z-.426],[x+.229,.073,z-.136],j%4?lead:iron(0x847069))
  }
  // A spare cable shoe lashed down beside the repair panel.
  b.box(16.74,.208,-5.53,5.17,.416,2.037,slate)
  solid(16.74,.208,-5.53,5.17,.416,2.037)
  b.rod([14.64,1.03,-5.53],[18.85,1.03,-5.53],.593,orange,12)
  solid(16.74,1.034,-5.53,4.191,1.092,1.023)
  foot(16.74,0,-5.53,5,2.11)
  for(const s of sides) {
    const x=16.74+s*1.69
    n.rod([x-.081,1.03,-5.53],[x+.083,1.03,-5.53],.673,belt,12)
    n.rod([x+.41*s,1.03,-5.53],[x+.45*s,1.03,-5.53],.368,ink,10)
    n.rod([x+.45*s,1.03,-5.53],[x+.51*s,1.03,-5.53],.221,zinc,10)
    n.box(x,.421,-5.53,.55,.377,1.721,lead)
    for(const q of sides) n.beam([x-.13,.41,-5.53+q*.87],[x+.021,1.55,-5.53+q*.26],.116,.129,sand)
    n.box(x+.017,1.584,-5.53,.127,.117,.57,sand)
  }
  lineCoil(n,21.29,.07,-5.86,.89,wire)
  sag(n,[21.94,.113,-5.84],[20.96,.15,-8.34],.07,.046,wire,4)
  // Triangular brackets beneath the fairleads and a small work lamp.
  for(const s of sides) {
    n.box(25.79,1.09,s*7.581,1.5,.17,1.42,ink)
    n.box(25.81,.631,s*8.317,.851,.53,.161,lead)
    n.box(25.81,.619,s*8.398,.691,.257,.141,lamp)
    n.box(25.84,1.21,s*7.572,1.21,.061,1.31,orange)
  }
  light(25.41,1.211,7.667,6.11,0xffa753)
}
