import { course, panel, pilaster } from './relief.js'
import { carmine, cupola, trellis, sail } from './spires.js'

const alloy=(color,glow=0)=>({kind:'zinc',color,glow})
const garnet=alloy(0x803e47), iron=alloy(0x342d42), navy=alloy(0x314359)
const umber=alloy(0x6c4142), copper=alloy(0xaf6750), brass=alloy(0xdb9759)
const tin=alloy(0x827b7d), blue=alloy(0x556781), steel=alloy(0x928b96)
const pearl=alloy(0xc9b9b4), verdigris=alloy(0x577975), jade=alloy(0x306165)
const opal=alloy(0x84d1d2,-1.24), amber=alloy(0xffb95f,-1.07), led=alloy(0xff5033,1.53)
const tint=(color,glow)=>({kind:'glass',color,glow})
const pair=[-1,1]

// The same roof plan produces the climbable geometry and the decoration.
// All distances in these drawings start at the centre of a finished roof.
function roof(r,kit,ctx) {
  function draw(range,fn){
    if(kit)kit.draw(range,b=>{
      b.push(r.x,r.top,r.z)
      fn(b)
      b.pop()
    })
  }
  function block(x,z,base,y,w,d,style) {
    const h=y-base
    draw(Infinity,b=>b.box(x,base+h*.5,z,w,h,d,style))
    ctx?.solid(r.x+x,r.top+base+h*.5,r.z+z,w,h,d)
  }
  function rod(x,z,base,y,a,c,style,grip=false,segments=8) {
    const h=y-base, radius=(a+c)*.5
    draw(Infinity,b=>b.rod([x,base,z],[x,y,z],a,style,segments,c))
    ctx?.solid(r.x+x,r.top+base+h*.5,r.z+z,radius*2,h,radius*2,
      {grip,r:radius,roof:grip,tag:grip?'building':'prop'})
  }
  function around(b,w,d,fn) {
    for(let j=0;j<4;j++){
      const yaw=j*Math.PI*.5, offset=(j%2?w:d)*.5
      b.push(Math.sin(yaw)*offset,0,Math.cos(yaw)*offset,yaw)
      fn(j%2?d:w,j)
      b.pop()
    }
  }
  return {r,draw,block,rod,around,extent:r.w*.5}
}

const warm=[garnet,copper,brass,amber],green=[jade,verdigris,pearl,opal]
const pink=[umber,copper,pearl,amber], cool=[navy,blue,steel,opal]

// A utility storey, clad right up to the flashing. Louvre pitches, the size
// of a night watchman's door and the glazed transoms stay at human scale.
function pavilion(q,x,z,w,d,base,top,palette,front=0,plant=false) {
  const {draw,block,around}=q
  const [body,rim,trim,light]=palette
  const h=top-base
  block(x,z,base,top,w,d,body)
  draw(405,b=>{
    b.push(x,base,z)
    b.box(0,h-.146,0,w+.37,.39,d+.37,trim)
    b.box(0,.153,0,w+.238,.306,d+.238,iron)
    around(b,w,d,width=>{
      const n=Math.max(3,Math.round(width/4.21)*2+1),pitch=width/n
      panel(b,0,h-.718,.062,width-.083,.325,rim)
      for(let j=0;j<n;j++) {
        const u=(j-(n-1)*.5)*pitch
        const office=plant?iron:tint((j+n)%3?0x4c5167:0xae775e,(j+n)%3?-.3:-.71)
        panel(b,u,.424,.037,pitch-.233,h-1.27,office)
        if(j>0)pilaster(b,u-pitch*.5,.32,h-.393,.163,.106,rim,body,.056)
      }
      panel(b,0,h-.58,.107,width-.204,.111,light)
    })
    b.pop()
  })
  draw(176,b=>{
    b.push(x,base,z)
    around(b,w,d,(width,side)=>{
      const n=Math.max(3,Math.round(width/4.21)*2+1),pitch=width/n
      for(let j=0;j<n;j++){
        if(j===(n-1)*.5&&side===front)continue
        const u=(j-(n-1)*.5)*pitch
        if(plant) {
          const count=Math.max(5,Math.ceil((h-1.61)/.425))
          for(let i=0;i<count;i++)panel(b,u,.54+i*(h-1.47)/count,.098,pitch-.28,.14,rim)
        } else {
          panel(b,u,.422,.082,.058,h-1.279,trim)
          for(let i=0;i<Math.floor(h/2.32);i++)panel(b,u,h-1.425-i*2.09,.116,pitch-.22,.081,rim)
          if((side+j*3)%4===1)panel(b,u-.117,h-1.14,.121,pitch*.54,.08,light)
        }
      }
      if(side!==front)return
      // Double-egress door, enamel number plate and a hood over the bulb.
      panel(b,0,.042,.17,1.75,2.66,iron)
      panel(b,0,.07,.179,1.593,2.511,rim)
      panel(b,0,1.197,.193,1.29,1.036,body)
      panel(b,0,1.228,.204,1.218,.935,plant?iron:light)
      panel(b,0,.077,.216,.083,2.487,body)
      panel(b,0,.11,.206,1.57,.207,trim)
      panel(b,0,2.237,.22,.32,.134,light)
      for(const s of pair)panel(b,s*.17,.773,.221,.065,.395,trim)
      course(b,0,1.97,2.63,.116,.296,body,trim)
      panel(b,0,2.524,.24,.457,.102,light)
    })
    b.pop()
  })
}

// Flashing around the ductwork, inspection plates and a shadowed drum
// inside each fan rim. All four rubber mounts are bolted into the slab.
function fan(q,x,z,r,base=0) {
  const {draw,block}=q
  block(x,z,base,base+.544,r*2.212,r*2.212,blue)
  draw(231,b=>{
    b.push(x,base,z)
    b.box(0,.483,0,r*2.32,.18,r*2.32,tin)
    const ring=(y,h,a,p)=>b.rod([0,y,0],[0,y+h,0],r*a,p,12)
    ring(.523,.107,1,steel)
    ring(.625,.021,.884,iron)
    for(let j=0;j<7;j++) {
      b.push(0,0,0,j*Math.PI*2/7)
      b.quad([r*.084,.665,0],[.746*r,.672,r*.134],[.842*r,.658,-r*.113],[r*.126,.672,-r*.04],blue)
      b.pop()
    }
    ring(.643,.063,.202,tin)
    for(let i=-2;i<=2;i++){
      const a=i*.345
      b.box(r*a,.744,0,.042,.055,2*r*Math.sqrt(.84-a*a),steel)
    }
    for(const a of pair)for(const c of pair)b.box(a*r,.564,c*r,.102,.082,.102,navy)
    b.pop()
  })
}

// A crest assembled from individually glazed terra cotta piers. Narrow
// vertical pipes echo the organ in the old theatre beneath this hotel.
function organ(q) {
  const {block,draw}=q
  pavilion(q,0,1,14.14,13.84,0,4.23,warm,2)
  pavilion(q,0,1,11.04,10.24,4.23,8.11,pink,1,true)
  for(let j=-4;j<=4;j++) {
    const x=j*1.113, y=9.887+Math.sqrt(1-j*j/18)*7.43
    const d=3.5+.639*(4-Math.abs(j))
    const h=y+(j===0?3.41:0)
    block(x,1,8.11,h,1.113,d,umber)
    draw(Infinity,b=>{
      b.box(x,h-.169,1,1.113,.43,d+.217,brass)
      for(const s of pair) {
        b.push(x,0,1+s*d*.5,s>0?0:Math.PI)
        panel(b,0,8.143,.055,1.061,h-8.64,copper)
        pilaster(b,0,8.141,h-.435,.6,.192,brass,garnet,.158)
        panel(b,0,8.141,.214,.156,h-8.86,j%2?copper:amber)
        b.tri([-.428,h-.54,.246],[0,h-1.445,.258],[.428,h-.54,.246],garnet)
        b.pop()
      }
    })
  }
  draw(167,b=>{
    for(const s of pair){
      b.push(0,0,s*7.285+1,s>0?0:Math.PI)
      for(let j=-5;j<=5;j++) b.box(j*1.092,.081,.044,.795,.162,.373,tin)
      b.pop()
    }
  })
  for(const s of pair)fan(q,s*4.14,-8.392,1.097)
}

// Terracotta flues, now carrying the heat from a roof restaurant. A rack
// of bronze ducts and the broad tiled outdoor strip face the bridge.
function supper(q) {
  const {draw,rod}=q
  pavilion(q,-1.2,0,16.42,8.56,0,4.181,pink,0)
  pavilion(q,-3.47,-.83,8.985,4.63,4.181,7.442,warm,2,true)
  for(const s of pair) {
    const x=s*11.177
    rod(x,-.771,0,2.145,1.55,1.294,umber,true,12)
    rod(x,-.771,2.145,10.733,1.272,.866,copper,true,12)
    rod(x,-.771,10.733,11.72,1.071,1.111,umber,true,12)
    draw(Infinity,b=>{
      b.rod([x,11.688,-.771],[x,11.748,-.771],.915,iron,12)
      for(let i=0;i<4;i++) {
        const y=2.28+i*2.561, r=1.351-i*.121
        b.rod([x,y,-.771],[x,y+.225,-.771],r,brass,12)
      }
    })
    fan(q,s*13.374,3.137,1.357)
  }
  draw(153,b=>{
    for(let i=0;i<17;i++){
      b.box(-9.138+i*.99,.014,5.74,.943,.028,2.69,i%2?copper:tin)
      if(i%5===0)b.box(-9.13+i*.99,.04,7.116,.39,.052,.166,amber)
    }
    for(const s of pair) {
      b.box(12*s,.09,1.292,.512,.18,1.494,navy)
      for(let j=0;j<3;j++)b.box(12*s,.174,.63+.6*j,.586,.085,.107,tin)
    }
  })
}

// North-light studio with a hammered green hood and lines of skylights.
// A staircase of brass courses turns into the long ridge at the top.
function ateliers(q) {
  const {draw,block}=q
  const palette=[verdigris,copper,brass,amber]
  pavilion(q,0,-2,15.42,20.61,0,5.23,palette)
  for(let j=0;j<7;j++){
    const w=14.86-j*1.78, d=20.02-j*1.99
    const y=5.23+(j+1)*.919
    block(0,-2,y-.919,y,w,d,j%2?jade:verdigris)
    draw(Infinity,b=>{
      b.box(0,y-.082,-2,w+.235,.262,d+.237,j===6?brass:verdigris)
      for(const s of pair) {
        b.push(s*w*.5,0,-2,s*Math.PI*.5)
        panel(b,0,y-.265,.141,d-.183,.069,brass)
        for(let i=-1;i<=1;i++) {
          panel(b,i*d*.331,y-.808,.083,.94,.481,j%4===1?amber:jade)
          panel(b,i*d*.331,y-.808,.109,.079,.482,copper)
        }
        b.pop()
      }
    })
  }
  for(const s of pair)fan(q,s*4.456,11.381,1.618)
  draw(146,b=>{
    for(let j=-2;j<=2;j++){
      b.box(j*.518,.097,12.108,.361,.194,4.208,tin)
      b.box(j*.518,.203,12.119,.275,.026,3.969,navy)
    }
  })
}

// This building's own mechanical equipment is behind the glazed gallery.
// Above it a landing platform and offset antenna look down into the canyon.
function halo(q) {
  const {draw,rod}=q
  pavilion(q,0,-3.1,17.114,14.63,0,5.18,green,0,true)
  rod(0,-3.1,5.18,9.853,3.42,3.42,jade,true,20)
  rod(0,-3.1,9.853,11.186,8.914,8.914,pearl,true,24)
  rod(-2.1,-2.463,11.186,14.448,1.228,.976,navy,true,10)
  rod(-2.1,-2.463,14.448,23.44,.177,.094,steel)
  draw(Infinity,b=>{
    b.push(0,0,-3.1)
    b.rod([0,10.14,0],[0,10.772,0],8.96,navy,24)
    b.rod([0,10.353,0],[0,10.519,0],8.986,opal,24)
    b.rod([0,11.179,0],[0,11.21,0],8.474,verdigris,24)
    b.rod([-2.1,22.875,.637],[-2.1,23.46,.637],.134,led,7)
    b.pop()
  })
  draw(232,b=>{
    b.push(0,0,-3.1)
    for(let j=0;j<20;j++){
      b.push(0,0,0,(j+.5)*Math.PI/10)
      panel(b,0,5.629,3.393,.88,3.628,j%3?navy:opal)
      panel(b,0,6.17,3.451,.073,2.845,pearl)
      b.box(0,10.48,8.957,.127,1.141,.202,steel)
      b.box(0,11.249,7.475,.27,.071,.651,j%5?pearl:amber)
      b.pop()
    }
    b.pop()
  })
  for(const s of pair)fan(q,s*6.751,10.568,2.327)
}

// Terraced restaurant and summer belvedere. Open corners and a very long
// narrow table let the player cross the terrace or step out on either side.
function garden(q) {
  const {draw,block}=q
  pavilion(q,0,-6.42,12.76,18.47,0,4.44,pink,0)
  pavilion(q,1.74,-9.542,8.114,9.984,4.44,8.24,warm,3,true)
  for(const x of [-5,5])for(const z of [5.77,14.32])block(x,z,0,3.448,.336,.336,umber)
  block(0,10.045,3.448,3.842,11.795,10.434,copper)
  block(0,10,0,.789,1.287,6.478,navy)
  for(const x of [-1.484,1.484])block(x,10,0,.487,.421,6,umber)
  draw(335,b=>{
    for(const s of pair) {
      b.box(0,3.556,10.045+5.259*s,11.843,.473,.158,brass)
      b.box(s*5.909,3.543,10.045,.153,.457,10.396,brass)
      b.box(1.484*s,.449,10,.46,.083,6.039,copper)
      for(const j of [5.77,14.32]){
        b.box(5*s,.226,j,.492,.452,.492,copper)
        b.box(5*s,3.163,j,.581,.58,.581,brass)
      }
    }
    b.box(0,.767,10,1.354,.124,6.529,tin)
    for(let j=0;j<11;j++)b.box(0,3.879,5.208+j*.967,11.747,.105,.119,brass)
    for(let i=-6;i<=6;i++)b.box(i*.88,.018,10.026,.846,.036,9.99,i%3?steel:tin)
  })
  draw(129,b=>{
    for(let j=-2;j<=2;j++)for(const s of pair){
      const x=s*.427,z=10+1.176*j
      b.rod([x,.823,z],[x,.868,z],.194,pearl,8)
      b.rod([x+.135,.839,z+.361],[x+.135,.996,z+.361],.076,verdigris,6)
      b.box(s*.157,.873,z-.294,.168,.111,.14,j%2?amber:brass)
    }
    for(let i=-2;i<=2;i++){
      b.box(i*1.945,3.142,10.042,.053,.627,.068,iron)
      b.rod([i*1.945,2.561,10.042],[i*1.945,2.879,10.042],.176,amber,6,.23)
      b.rod([i*1.945,2.806,10.042],[i*1.945,2.924,10.042],.245,garnet,6,.125)
    }
    // Two low jars of flowers between the place settings.
    for(const z of [8.224,11.77]){
      b.rod([0,.814,z],[0,1.146,z],.113,jade,7,.082)
      for(let i=0;i<5;i++){
        const a=i*2.515,x=Math.cos(a)*.196,depth=z+Math.sin(a)*.146
        const h=1.43+.129*Math.sin(2*a)
        b.beam([0,1.126,z],[x,h,depth],.021,.019,verdigris)
        b.rod([x,h-.08,depth],[x,h+.046,depth],.038,i%2?garnet:brass,5,.091)
      }
    }
  })
  fan(q,-3.113,-8.244,1.15,4.44)
}

// Two different heights, one long translucent band, and almost no mast.
// The split in the centre is an exposed, traversable mechanical alley.
function service(q) {
  const {draw,block}=q
  pavilion(q,-4.45,-.75,5.882,21.45,0,8.58,cool,1,true)
  pavilion(q,4.45,-3.93,5.889,15.16,0,12.23,green,3,true)
  block(0,-9.632,5.8,8.58,3.112,3.641,navy)
  draw(Infinity,b=>{
    b.box(0,7.308,-7.744,3.229,.371,.153,opal)
    for(const s of pair) {
      const y=s>0?12.259:8.577
      b.box(4.45*s,y-.23,-9.931,6.113,.325,3.402,pearl)
    }
  })
  draw(167,b=>{
    for(let j=0;j<21;j++){
      b.box(0,.014,j-10,2.582,.028,.919,j%3?tin:steel)
      for(const s of pair)b.box(s*1.286,.049,j-10,.078,.063,.351,j%7?blue:opal)
    }
  })
  fan(q,4.096,8.592,1.984)
  fan(q,-4.43,3.015,1.724,8.58)
}

// Pink-glass chamber with two tuning forks. The machined housings are
// stepped in just enough to leave a running track round the balustrade.
function receiver(q) {
  const {draw,rod,block}=q
  const rose=[alloy(0x814f61),alloy(0xa9686e),pearl,amber]
  pavilion(q,0,-1,17.64,13.43,0,4.423,rose,0)
  pavilion(q,0,-1,12.119,9.316,4.423,7.721,rose,3,true)
  for(const s of pair) {
    const x=s*4.312
    block(x,-1,7.721,14.363,2.486,5.119,garnet)
    rod(x,-1,14.363,20.885,.48,.29,copper,true)
    rod(x,-1,20.885,27.658,.176,.081,pearl)
    draw(Infinity,b=>{
      for(const a of pair) {
        b.push(x,0,a*2.563-1,a>0?0:Math.PI)
        pilaster(b,0,7.711,14.383,1.491,.208,steel,tin,.311)
        panel(b,0,7.741,.241,.481,6.488,amber)
        b.pop()
      }
      b.box(x,14.185,-1,2.842,.451,5.558,pearl)
      b.rod([x,27.127,-1],[x,27.719,-1],.128,led,6)
    })
  }
  fan(q,-4.127,8.729,1.125)
  fan(q,4.176,8.729,1.125)
}

// Saw-cut flank on the plaza offices. The deep restaurant windows sweep
// across three stepped roof heights to a glazed elevator shaft at the side.
function lanterns(q) {
  const {draw}=q
  for(let j=0;j<3;j++){
    const x=7.328*j-7.328,y=4.681+j*3.31,d=10.82-j*.479
    pavilion(q,x,0,7.328,d,0,y,cool,0,j===2)
    draw(Infinity,b=>{
      for(const s of pair){
        b.push(x,0,s*d*.5,s<0?Math.PI:0)
        b.quad([-3.67,y-4.439,.132],[-3.66,y-4.77,.132],[3.66,y-1.46,.132],[3.66,y-1.124,.132],steel)
        b.quad([-3.67,y-4.339,.156],[-3.66,y-4.459,.156],[3.66,y-1.15,.156],[3.66,y-1.02,.156],opal)
        b.pop()
      }
    })
  }
  fan(q,-6.791,0,1.553,4.681)
  fan(q,.356,0,1.553,7.991)
}

function spring(q) {
  const {rod,draw}=q
  pavilion(q,1.681,1.696,16.69,13.712,0,4.973,green,2,true)
  rod(1.681,1.696,4.973,10.617,5.159,5.159,jade,true,16)
  rod(1.681,1.696,10.617,13.053,3.838,3.568,verdigris,true,16)
  draw(Infinity,b=>{
    b.push(1.681,0,1.696)
    b.rod([0,10.29,0],[0,10.659,0],5.336,pearl,16)
    b.rod([0,12.811,0],[0,13.097,0],3.738,pearl,16)
    for(let j=0;j<16;j++){
      b.push(0,0,0,(j+.5)*Math.PI/8)
      panel(b,0,5.531,5.087,1.636,4.29,j%5?navy:amber)
      b.box(-.998,7.652,5.126,.167,5.28,.239,steel)
      panel(b,0,9.936,5.098,1.99,.245,opal)
      b.pop()
    }
    b.pop()
  })
  draw(179,b=>{
    b.push(1.681,0,1.696)
    for(let j=0;j<16;j++){
      b.push(0,0,0,(j+.5)*Math.PI/8)
      for(const k of [5.774,8.888])panel(b,0,k,5.129,1.93,.038,green[2])
      for(let i=0;i<5;i++)panel(b,0,11.147+i*.265,3.719,1.32,.119,jade)
      b.pop()
    }
    b.pop()
  })
  for(const s of pair)fan(q,-9.224,3*s,1.694)
}

// A radio head and two big folded acoustic baffles face the rail cut.
function relay(q) {
  const {draw,rod}=q
  pavilion(q,0,-1.8,13.54,11.942,0,5.467,cool,1,true)
  rod(-3.381,-1.784,5.467,8.953,1.167,.826,steel,true)
  rod(-3.381,-1.784,8.953,19.266,.34,.078,copper)
  draw(Infinity,b=>{
    for(const s of pair){
      b.push(0,0,-1.8+s*5.971,s===1?0:Math.PI)
      for(let i=0;i<6;i++) {
        const x=i*2.129-5.327
        b.quad([x-.921,.45,.107],[x,.45,.26],[x,4.523,.26],[x-.921,4.523,.107],blue)
        b.quad([x,.45,.26],[x+.92,.45,.107],[x+.92,4.523,.107],[x,4.523,.26],steel)
      }
      b.pop()
    }
    b.rod([-3.381,18.814,-1.784],[-3.381,19.296,-1.784],.154,led,6)
    for(let i=0;i<3;i++)b.box(-3.381,11+i*1.678,-1.784,3.867-i*.851,.135,.136,steel)
  })
  fan(q,2.43,-2.56,1.968,5.467)
  for(const s of pair)fan(q,s*3.464,7.784,1.789)
}

const profiles=new Map([
  ['-1/4',organ],['-1/5',supper],['0/5',cupola],['0/6',ateliers],
  ['1/5',garden],['1/6',receiver],['2/4',service],['2/5',lanterns],
  ['2/6',sail],['3/3',spring],['3/4',halo],['3/6',relay]
])

export function highRoofs(sites,kit,ctx) {
  for(const r of sites) {
    if(r.free&&r.top>180)profiles.get(r.k+'/'+r.n)(roof(r,kit,ctx))
    if(!kit)continue
    if(r.k===0&&r.n===5)carmine(kit,r)
    if(r.k===2&&r.n===6)trellis(kit,r)
  }
}
