import { rng } from '../../batch.js'
import { drain, circular } from './traces.js'
import { ground, pi, tau, turn, coal, iron, brass, patina, steel, timber, stone, warm,
  arc, oval, pole, flat, wall, clump, pave, lawn, understory, bed } from './site.js'
import { bench, board, lamp, bin, sign } from './furniture.js'

const sea = {kind:'glass',color:0x54858d,glow:.064}
const foam = {kind:'glass',color:0xb6d7bf,glow:.12}
const ochre = steel(0xd79b53)
const blue = steel(0x407476)
const wood = timber(0x865536)
const weathered = timber(0x9a7552)
const pitch = timber(0x56413d)

function ripples(b,x,y,z,d,style) {
  for(let i=0;i<3;i++) {
    const u=x+Math.sin(i*2.6)*d*.287,v=z+i*.207
    const w=(1-.24*i)*d
    b.quad([u-w,y,v-.055],[u+w*.14,y,v+.039],[u+w*.653,y,v+.051],[u-w*.34,y,v+.082],style)
  }
}

// Hull, keel and a paper pennant. Keep each wake in its own local frame.
function sailboat(s,x,z,yaw,color) {
  s.view(125,b=>{
    b.push(x,0,z,yaw)
    b.box(0,.337,0,1.466,.171,.48,timber(0x775344))
    for (const d of [-.232,.232]) {
      b.tri([.731,.27,d],[1.051,.45,0],[.728,.45,d],color)
      b.tri([-.731,.27,d],[-1.051,.45,0],[-.728,.45,d],color)
      wall(b,0,.393,d*1.046,1.474,.072,color)
    }
    for(const u of [-1,1]) b.tri([u*.728,.443,-.234],[u*.728,.443,.234],[u*1.048,.443,0],timber(0xab7446))
    b.box(-.093,.54,0,.566,.236,.371,0xeeddb2)
    pole(b,0,0,.573,1.338,.028,pitch,5)
    b.tri([-.044,.681,0],[-.833,.671,.111],[-.049,1.836,.024],{kind:'cloth',color})
    b.tri([.08,.676,0],[.808,.66,-.066],[.074,1.612,.026],{kind:'cloth',color:0xf5d69e})
    b.tri([0,1.76,0],[0,1.93,0],[.396,1.891,.037],0xb64435)
    for(const side of [-1,1]) {
      for (let i=0;i<4;i++) {
        const u=-.418-i*.344,v=side*(.243+i*.11)
        const w=.376-i*.041
        b.quad([u,.271,v],[u-w*.49,.272,v+side*.113],[u-w,.27,v+side*.131],[u-w*.41,.268,v+side*.069],foam)
      }
    }
    arc(b,0,.264,0,1.292,.042,foam,13,.661,2.57)
    b.pop()
  })
  s.view(85,b=>{
    b.push(x,0,z,yaw)
    for (const side of [-1,1]) {
      b.rod([0,1.812,0],[side*.947,.451,0],.011,timber(0x795342),3,.011,false)
      for(const u of [-.238,-.082,.074]) wall(b,u,.559,side*.192,.103,.086,steel(0x3f5764))
    }
    b.box(-.093,.682,0,.62,.056,.417,steel(color))
    b.rod([-.87,.678,.106],[0,.66,0],.019,pitch,4)
    b.pop()
  })
}

function shadeHouse(s,side) {
  const x=28+side*19.871,z=26.757
  // Folded tension sails hang between two copper spars. Each narrowing
  // panel follows a shallow catenary across the diagonal ridge.
  function at(j,i) {
    const u=i/8,v=j/2
    const high=u+v-2*u*v
    return [x+side*(u-.5)*10.548,4.41+5.56*high-2.16*u*(1-u)-.57*v*(1-v),z+(v-.5)*17.251]
  }
  for(const [i,j] of [[0,0],[8,0],[0,2],[8,2]]) {
    const [u,h,v]=at(j,i)
    s.solid(u,h*.5,v,.286,h,.286)
    s.view(Infinity,b=>pole(b,u,v,.03,h+.46,.223,blue,6,.088,false))
    s.view(125,b=>{
      pole(b,u,v,.058,.411,.482,stone(0xc49874),8,.391)
      pole(b,u,v,.45,.735,.267,blue,7,.218)
      pole(b,u,v,1.177,.077,.241,ochre,8)
      pole(b,u,v,h+.195,.564,.126,ochre,6,.018)
      b.sphere(u,h+.391,v,.166,.166,.166,warm,6,3)
    })
  }
  // The saddle reverses its gradient through the center. Cross-sections
  // meet at the low spar and rise by less than .4 m between narrow strips.
  const sections=15
  for(let j=0;j<sections;j++) for(let i=0;i<2;i++) {
    const row=(j+.5)*2/sections
    const [u,,v]=at(row,i*4+2)
    const start=at(row,i*4)[1], end=at(row,i*4+4)[1]
    const slope=side*(end-start)/5.274
    s.p.solid(u,ground+(start+end)*.5-.158,v,17.251/sections,.184,5.274,{yaw:turn,slope,tag:'skylight'})
  }
  s.view(Infinity,b=>{
    for(let j=0;j<2;j++) for(let i=0;i<8;i++) {
      const color=[0xe3be87,0xebd6a8,0xf1d89f,0xf6dfae][(i+j)%4]
      const a=at(j,i), c=at(j+1,i+1)
      b.tri(a,at(j+1,i),c,{kind:'cloth',color})
      b.tri(a,c,at(j,i+1),{kind:'cloth',color})
    }
  })
  s.view(125,b=>{
    for(let j=0;j<2;j++) for(let i=0;i<=8;i++) {
      const a=at(j,i),c=at(j+1,i)
      b.rod(a,c,i===0||i===8?.113:.047,blue,5,.077,false)
    }
    for(let j=0;j<=2;j++) for(let i=0;i<8;i++) b.rod(at(j,i),at(j,i+1),.101,ochre,5,.102,false)
    for(let i=1;i<8;i+=2) {
      const [u,h,v]=at(1,i)
      pole(b,u,v,h-.791,.757,.035,steel(iron),4)
      pole(b,u,v,h-1.069,.31,.311,blue,7,.101)
      b.sphere(u,h-1.07,v,.218,.167,.218,warm,7,3)
    }
  })
  bench(s,x+side*2.144,z-3.116,-side*turn,side===1,0x45817c)
  bench(s,x+side*2.144,z+3.116,-side*turn,side===-1,0x45817c)
  board(s,x-side*1.717,z+2.738,-side*turn,side===1?'tide':'plaque')
  bin(s,x-side*2.211,z-5.966)
}

export function tide(s) {
  pave(s,0xbda087)
  understory(s,'grate')
  for(const side of [-1,1]) {
    shadeHouse(s,side)
    for(const z of [8.28,26.724,45.168]) lamp(s,28+side*11.788,z,'deco')
  }
  // Shallow, stepped sailing pond. A loose end of the regatta is heading
  // west, out toward the real river beyond the stand of plane trees.
  s.p.solid(28,ground+.041,26.724,16.472,.251,37.031,{tag:'paving',grip:false})
  s.view(Infinity,b=>{
    b.box(28,.125,26.724,16.628,.227,37.156,blue)
    flat(b,28,.258,26.724,16.167,36.658,sea)
    for(const x of [19.632,36.368]) b.box(x,.246,26.724,.625,.469,37.662,stone(0xd8ad85))
    for(const z of [8.189,45.259]) b.box(28,.246,z,16.143,.469,.599,stone(0xd8ad85))
  })
  s.view(125,b=>{
    for(const x of [19.632,36.368]) {
      b.box(x,.482,26.724,.641,.092,37.692,stone(0xead09f))
      for(let j=0;j<20;j++) flat(b,x,.537,8.46+j*1.921,.646,.056,0x946d51)
    }
    for(const z of [8.189,45.259]) b.box(28,.482,z,16.064,.09,.623,stone(0xead09f))
    const r=rng(5514)
    for(let j=0;j<47;j++) {
      const x=22.222+r()*11.814,z=9.172+r()*34.763
      ripples(b,x,.272,z,.56+r()*1.727,j%3===0?0x78b4ae:0x69939c)
    }
    for (const x of [17.725,38.275]) flat(b,x,.056,26.724,.193,41.731,0x746353)
    for (const z of [6.036,47.412]) flat(b,28,.068,z,20.663,.193,0x746353)
  })
  for (const [x,z,t,c] of [[25.01,16.19,1.14,0xb44a36],[30.94,25.56,1.873,0x49878d],[24.81,36.53,.34,0xdf864c],[31.05,39.11,.843,0x99535a]]) sailboat(s,x,z,t,c)
  for (const x of [8.83,47.17]) for(const z of [8.57,45.13]) bed(s,x,z,3.548,2.633,0x70956b,'sedge',.88,0x967962)
  s.walk([[14.81,6.32],[41.19,6.32],[41.19,47.56],[14.81,47.56]],3)
  s.talk(33.91,3.65,.24)
  s.person(37.816,33.54,-turn)
  drain(s,23.64,6.882)
  drain(s,31.36,46.567)
  circular(s,9.423,31.251,.917)
  s.view(85,b=>{
    // Brass station marks cast into the pond coping, a faded start line
    // and the little orange floats used for the model yacht races.
    for(let i=0;i<19;i++) {
      const z=9.417+i*1.921
      for(const x of [19.632,36.368]) {
        flat(b,x,.548,z,.187,.175,steel(0x9b704b))
        flat(b,x,.559,z,.103,.082,steel(0xd8a65f))
      }
    }
    for(const z of [12.729,33.845]) for(const x of [22.51,33.49]) {
      pole(b,x,z,.269,.145,.154,0xb54c33,7,.191)
      pole(b,x,z,.407,.124,.193,0xe69443,7,.048)
      arc(b,x,.279,z,.368,.032,foam,11,1.37,5.17)
    }
    for(let i=-5;i<=5;i++) flat(b,28+i*.948,.549,8.174,.481,.379,i%2===0?0xf8e2b4:0x637476)
  })
}

function heron(s,x,z,yaw,size) {
  s.view(70,b=>{
    b.push(x,.192,z,yaw)
    const plumage={color:0xe7d7b8,kind:'cloth'}
    for (const side of [-1,1]) {
      const v=side*.052
      const stride=side*.114
      b.rod([v,0,stride],[v,.348*size,stride-.06],.015,steel(0x644638),4)
      b.rod([v,.348*size,stride-.06],[v,.684*size,.019],.018,steel(0x644638),4)
    }
    b.sphere(0,.765*size,0,.17*size,.186*size,.379*size,plumage,8,4)
    for(const side of [-1,1]) {
      const u=side*.126*size
      b.sphere(u,.81*size,-.067,.071,.122,.292,0xa8b7b9,7,3)
      for(let j=0;j<3;j++) {
        const y=(.722+j*.059)*size
        b.tri([u*1.05,y,-.47+j*.048],[u*1.566,y+.079,-.084],[u*1.38,y,-.031],j%2?0x8e96a0:0xa1a6af)
      }
    }
    const neck=[[.763,.129,.117],[.876,.281,.084],[.953,.288,.065],[1.037,.185,.059],
      [1.119,.161,.054],[1.226,.18,.052],[1.352,.257,.045]]
    // Adjacent sections share a ring at the average tangent, so the bend
    // in the neck stays closed in profile and from the deck above.
    let previous
    for(let i=0;i<neck.length;i++) {
      const [h,v,r]=neck[i]
      const left=neck[Math.max(0,i-1)], right=neck[Math.min(neck.length-1,i+1)]
      const up=(right[0]-left[0])*size, forward=right[1]-left[1]
      const length=Math.hypot(up,forward)
      const ring=Array.from({length:7},(_,j)=>{
        const a=j*tau/7,t=r*Math.cos(a)/length
        return [r*Math.sin(a),h*size-t*forward,v+t*up]
      })
      if(previous) for(let j=0;j<7;j++) b.quad(previous[j],previous[(j+1)%7],ring[(j+1)%7],ring[j],plumage)
      previous=ring
    }
    b.sphere(0,1.379*size,.315,.067,.067,.142,plumage,7,4)
    b.tri([-.04,1.409*size,.386],[0,1.442*size,.316],[0,1.365*size,.063],0x565663)
    b.tri([.04,1.409*size,.386],[0,1.442*size,.316],[0,1.365*size,.063],0x565663)
    b.rod([0,1.377*size,.414],[0,1.353*size,.681],.035,0xdf9545,5,.003)
    for (const u of [-.063,.063]) b.sphere(u,1.399*size,.363,.011,.017,.021,coal,5,2)
    for (let i=0;i<2;i++) arc(b,0,.032,0,.392+i*.31,.04,foam,13,i,.932*tau)
    b.pop()
  })
}

function bank(s) {
  const n=36
  const at=(i,dr=0,y=.2)=>{
    const a=i*tau/n
    const bend=1+.112*Math.cos(3*a+.47)+.068*Math.sin(5*a)
    return [28+(18.76*bend+dr)*Math.sin(a),y,26.42+(18.16*bend+dr)*Math.cos(a)]
  }
  s.view(Infinity,b=>{
    for(let j=0;j<n;j++) {
      b.tri([28,.19,26.42],at(j),at(j+1),{kind:'glass',color:0x506f6b})
      b.quad(at(j),at(j,1.12,.059),at(j+1,1.12,.059),at(j+1),0x716445)
    }
    for(const [x,z,r] of [[16.52,27.03,4.59],[36.37,36.11,3.478]]) oval(b,x,.226,z,r*1.16,r,r>4?0x757541:0x787c48,12)
  })
  s.p.solid(28,ground+.005,26.46,37.97,.217,37.97,{r:18.985,tag:'paving',grip:false})
  s.view(70,b=>{
    const random=rng(98013)
    for(let j=0;j<n;j++) {
      const [x,,z]=at(j)
      if (Math.abs(x-28)<3.28 || (x>28 && Math.abs(z-21.44)<3.96)) continue
      b.sphere(x,.228,z,1.076+random(),.276+.373*random(),.764+random(),stone(j%3===0?0x786c5a:0x87775e),6,3)
      b.sphere(x+.611,.238,z+.837,.57,.317,.653,stone(0x605758),5,2)
    }
    for(let i=0;i<62;i++) {
      const a=random()*tau,r=14.614*Math.sqrt(random())
      const x=28+r*Math.cos(a),z=26+r*Math.sin(a)
      ripples(b,x,.224,z,random()+.479,i%2===0?0x839f88:0x64877b)
    }
  })
  s.paint(125,b=>{
    const r=rng(28851)
    for(let i=0;i<n*4;i++) {
      const [x,,z]=at(i/4,(r()-.5)*3.42)
      if(Math.abs(x-28)<2.81 || (x>28 && Math.abs(z-21.44)<3.53)) continue
      const tall=i%3!==1
      clump(b,x,.115,z,.93+r()*.824,(tall?1.27:.716)+r()*.749,i%3===0?0xb0a14d:0x78894e,tall?'reed':'sedge',r()*tau)
    }
    for(const [x,z] of [[13,28],[17,26],[19,29],[36,37],[32.2,35.4],[21.82,16.22],[32,13.96],[22,37.63]]) {
      for(let i=0;i<6;i++) clump(b,x+(r()-.5)*2.89,.182,z+(r()-.5)*2.94,.8+r(),.68+r(),0x889956,i%2?'wild':'reed',r()*tau)
    }
  })
  s.view(85,b=>{
    const r=rng(6517)
    for(const [x,z,rad] of [[16.52,27.03,4.59],[36.37,36.11,3.478]]) {
      for(let j=0;j<38;j++) {
        const a=(j+r())*tau/38,d=rad*(.947+r()*.137)
        const u=x+1.15*d*Math.sin(a), v=z+d*Math.cos(a)
        const h=.231+r()*.051
        const left=[u-.36,h,v-.161], right=[u+.369,h-.037,v+.217]
        b.tri(left,right,[u+.48*Math.cos(a),h+.147*r(),v-.116],stone(j%2?0x695343:0x826c47))
        if (j%7===0) b.sphere(u,h,v,.534,.266,.383,stone(0x776255),5,3)
        else b.tri(left,[u,h,v+.04],[u+.173,h+.232+r()*.392,v+.091],0x869243)
      }
    }
  })
  s.view(70,b=>{
    const r=rng(291)
    for(const [x,z] of [[21.97,27.41],[36.44,31.6],[22.36,17.84],[33.82,12.48]]) {
      for(let i=0;i<14;i++) {
        const u=x+(r()-.5)*3.46,v=z+(r()-.5)*2.91
        const a=r()*tau,w=.11+r()*.344
        b.push(u,.235+r()*.01,v,a)
        for(let j=1;j<9;j++) b.tri([0,0,0],[w*Math.sin(j*tau/9),.018,w*Math.cos(j*tau/9)],[w*Math.sin((j+1)*tau/9),.009,w*Math.cos((j+1)*tau/9)],j%3===1?0x789354:0x829853)
        if(i%5===0) b.sphere(0,.048,0,.094,.084,.093,0xf4bf90,5,3)
        b.pop()
      }
    }
  })
}

function walkRail(s,x,z,yaw,length) {
  const h=.469
  s.block(x,1.013,z,length,1.074,.17,yaw)
  s.view(125,b=>{
    b.push(x,h,z,yaw)
    b.box(0,1.024,0,length+.13,.112,.161,weathered)
    b.box(0,.294,0,length,.084,.077,pitch)
    const n=Math.ceil(length/2.531)
    for(let i=0;i<=n;i++) {
      const u=(i/n-.5)*length
      b.box(u,.305,0,.159,1.572,.153,wood)
      b.box(u,1.104,0,.185,.043,.181,timber(0xbc9f71))
    }
    b.pop()
  })
}

function walk(s) {
  s.solid(28,.23,27,4.298,.461,49.24)
  s.solid(41.747,.231,21.44,23.16,.46,4.238)
  for(const z of [1.92,52.08]) s.block(28,.127,z,4.369,.208,.935)
  s.block(53.789,.127,21.44,.935,.208,4.266)
  s.view(Infinity,b=>{
    b.box(28,.23,27,4.298,.461,49.24,wood)
    b.box(41.747,.231,21.44,23.16,.46,4.238,wood)
    for (const z of [1.92,52.08]) b.box(28,.127,z,4.369,.208,.935,weathered)
    b.box(53.789,.127,21.44,.935,.208,4.266,weathered)
  })
  s.view(125,b=>{
    const r=rng(72512)
    for(let j=0;j<127;j++) {
      const z=2.588+j*49.24/127
      flat(b,28,.48,z,4.28,.356,{kind:'wood',color:0xb68358,ao:.747+r()*.319})
    }
    for(let j=0;j<60;j++) {
      const x=30.37+j*23.16/60
      flat(b,x,.48,21.44,.356,4.23,{kind:'wood',color:0xb9845e,ao:.789+r()*.282})
    }
    for(const x of [26.092,29.908]) {
      for(let j=0;j<62;j++) flat(b,x,.49,2.954+j*49.24/62,.072,.072,iron)
    }
  })
  walkRail(s,25.898,26.94,turn,39.47)
  walkRail(s,30.102,13.26,turn,12.11)
  walkRail(s,30.102,35.09,turn,23.024)
  for(const z of [19.381,23.499]) walkRail(s,39.597,z,0,18.881)
}

function hide(s) {
  const x=42.1,z=21.44
  for(const u of [-3.42,3.42]) for(const v of [-3.39,3.39]) {
    s.solid(x+u,6.79,z+v,.42,13.54,.418)
    s.view(Infinity,b=>b.box(x+u,6.79,z+v,.42,13.54,.418,pitch))
    s.view(125,b=>{
      for(const y of [.492,3.557,6.45,9.69,13.02]) b.box(x+u,y,z+v,.51,.281,.51,steel(0x53545a))
      b.box(x+u,1.14,z+v,.651,1.883,.683,timber(0x735648))
    })
  }
  for(const y of [6.447,12.484]) {
    s.solid(x,y,z,8.608,.461,8.339)
    s.view(Infinity,b=>b.box(x,y,z,8.608,.461,8.339,weathered))
    s.view(125,b=>{
      for(const v of [-3.595,3.595]) {
        b.box(x,y-.268,z+v,8.867,.391,.338,wood)
        for(const u of [-1,1]) b.beam([x+u*3.424,y-2.31,z+v],[x+u*1.029,y-.285,z+v],.199,.165,pitch)
      }
      for(let j=-9;j<=9;j++) flat(b,x+j*.447,y+.244,z,.407,8.12,timber(j%2===0?0x976846:0xb38454))
    })
    for(let i=0;i<4;i++) {
      s.view(125,b=>{
        b.push(x,y,z,i*turn)
        const spans=i===1?[[-4.08,-1.96],[-.864,4.08]]:[[-4.08,4.08]]
        for(const [l,r] of spans) {
          b.box((l+r)*.5,1.38,4.01,r-l,.119,.174,wood)
          b.box((l+r)*.5,.682,4.01,r-l,.069,.075,steel(iron))
        }
        for(let j=-3;j<=3;j++) if(i!==1||j!==-1) b.box(j*1.333,.827,4.01,.098,1.162,.093,pitch)
        b.pop()
      })
    }
  }
  s.solid(x,14.43,z,5.45,3.592,5.42)
  s.solid(x,16.789,z,8.328,.648,7.647)
  s.view(Infinity,b=>{
    b.box(x,14.43,z,5.45,3.592,5.42,wood)
    b.box(x,16.789,z,8.328,.648,7.647,steel(0x446d62))
  })
  s.view(125,b=>{
    for(let i=0;i<4;i++) {
      b.push(x,14.43,z,i*turn)
      b.box(0,.32,2.763,5.081,1.072,.124,{kind:'glass',color:0x577986})
      b.box(0,-.257,2.833,5.35,.103,.351,weathered)
      b.box(0,1.204,3.359,5.502,.136,1.77,steel(patina))
      for(const u of [-2.5,-1.266,0,1.266,2.5]) b.box(u,.32,2.855,.129,1.066,.101,pitch)
      b.pop()
    }
    b.box(x,16.32,z,5.426,.632,5.396,wood)
    for(const y of [6.96,13.024]) {
      pole(b,x-3.238,z-.763,y-.35,1.19,.112,steel(iron),7)
      b.rod([x-3.088,y+.812,z-.764],[x-3.772,y+.981,z-.762],.101,steel(brass),7,.144)
      b.rod([x-3.707,y+.973,z-.763],[x-3.821,y+1.011,z-.763],.152,steel(coal),7,.168)
    }
    pole(b,x+2.562,z+1.486,17.014,3.58,.046,steel(iron),5)
    b.tri([x+2.561,19.45,z+1.486],[x+2.562,20.489,z+1.486],[x+5.48,19.401,z+2.25],0xe6b65b)
  })
  // A service ladder on the dry side passes through the gaps in both rails.
  s.view(85,b=>{
    b.push(x,0,z,turn)
    for(const u of [-1.868,-.951]) {
      b.box(u,7.251,4.506,.074,13.586,.094,steel(0x426264))
      for(const h of [6.431,7.81,12.477,13.846]) b.box(u,h,4.266,.086,.088,.492,steel(0x845e48))
    }
    for(let j=0;j<35;j++) b.box(-1.41,.84+j*.347,4.529,.901,.043,.079,steel(0xb3895a))
    b.pop()
    b.push(x-3.472,6.689,z+1.167,-turn)
    b.box(0,.478,0,.102,.963,.128,pitch)
    b.box(0,.966,0,1.09,.086,.762,wood)
    b.box(-.348,1.046,.191,.255,.064,.287,0xbba073,.181)
    flat(b,-.017,1.037,-.042,.886,.534,0xe4caa3)
    for(let j=0;j<7;j++) flat(b,.232,1.049,.131-.05*j,.24+j%3*.033,.021,0x64524a)
    for(const a of [-.55,.61,1.79]) b.box(-.14,1.049,-.093,.057,.021,.18,0x45605d,a)
    b.pop()
  })
  sign(s,x-4.373,6.259,z,-turn,5.106,1.496,'reserve')
}

export function rookery(s) {
  pave(s,0x7d8148,'lawn')
  s.zone('water')
  bank(s)
  s.zone()
  understory(s,'wild')
  walk(s)
  s.zone('tower')
  hide(s)
  s.zone('water')
  heron(s,22.411,24.324,-.93,1.072)
  heron(s,34.519,29.067,.84,.911)
  heron(s,33.348,30.216,.45,1.116)
  s.zone()
  board(s,24.429,3.386,pi,'reserve')
  board(s,31.719,51.32,0)
  for(const x of [25.39,30.61]) for(const z of [4.591,49.409]) lamp(s,x,z)
  s.person(27.022,25.83,-turn,'wait',.478)
  s.person(29.14,30.13,turn,'wait',.478)
  s.person(31.119,21.37,1.641,'talk',.478)
  s.person(32.483,21.23,-1.49,'talk',.478)
  s.person(39.614,20.671,-turn,'wait',6.715)
}
