import { panel, tile, fin, room, ink, verdigris, lamp, brass, chalk, gold } from './stone.js'
import { lancet } from './bevel.js'

const celadon={kind:'ceramic',color:0x63918d}
const deep={kind:'iron',color:0x204758}
const navy={kind:'stone',color:0x353753}
const shell={kind:'stone',color:0xd3bc9b}
const glass={kind:'glass',color:0x497587,glow:.32}
const fire={kind:'glass',color:0xe59052,glow:.91}
const wood={kind:'wood',color:0x9f4e47}

// The winter garden faces the broad avenue. Its end wall and the copper
// panes above it describe the same half ellipse, with a rolled edge around
// each pane. Ribs carry the sun pattern from the entrance to the roof.
function conservatory(t,x,y,z) {
  const {ctx,b,g}=t
  const w=19.8,d=5.77,h=12.38,rise=8.56,angle=-Math.PI/2
  ctx.solid(x-d*.5,y+h*.5,z,d,h,w)
  b.push(x,y,z,angle)
  g.push(x,y,z,angle)
  b.box(0,h/2,d*.5,w,h,d,navy)
  for(const a of [0,-Math.PI/2,Math.PI/2]) {
    const edge=a===0?w:d, count=a===0?6:2, step=(edge-.44)/count
    const cx=Math.sign(a)*w*.5, cz=a===0?d:d*.5
    b.push(cx,0,cz,a)
    g.push(cx,0,cz,a)
    for(let i=0;i<count;i++) {
      const x=(i-(count-1)*.5)*step
      panel(b,x,.43,.053,step-.3,h-1.2,deep)
      room(t,x,.69,.124,step-.49,3.48,i%3===0?'bright':'soft','steel')
      room(t,x,4.48,.124,step-.49,3.64,'soft','steel')
      panel(b,x,8.53,.137,step-.51,2.82,glass)
      for(const s of [-1,1]) b.beam([x,11.29,.25],[x+s*(step-.51)/2,8.55,.25],.076,.096,brass,[0,0,1])
      panel(b,x,8.53,.194,.11,2.82,gold)
    }
    for(let i=0;i<=count;i++) {
      const x=(i-count*.5)*step
      fin(b,x,.14,.43,.49,h-.54,.52,celadon,false)
      fin(b,x,.67,.55,.16,h-1.46,.29,brass,false)
      fin(b,x,9.32,.69,.26,1.94,.19,fire)
    }
    for(const k of [.35,4.14,8.2,11.53]) fin(b,0,k,.754,edge+.42,.19,.82,verdigris)
    b.pop()
    g.pop()
  }
  const point=(angle,k,v)=>[Math.cos(angle)*w*.5*k,h+Math.sin(angle)*rise*k,v]
  const n=20, theta=Math.PI/n
  for(let j=0;j<n;j++) {
    const a=j*theta,c=(j+1)*theta
    // Match the twenty flat copper panels exactly. The local horizontal
    // axis runs along world +Z, and each slab seats into the base below.
    const [u,high]=point(a,1,0), [v,low]=point(c,1,0)
    const depth=u-v, thickness=Math.max(high,low)-h
    ctx.solid(x-d*.5,y+(high+low-thickness)*.5,z+(u+v)*.5,d,thickness,depth,
      {slope:(high-low)/depth})
    b.quad(point(a,1,0),point(c,1,0),point(c,1,d),point(a,1,d),j%3===1?celadon:verdigris)
    b.beam(point(a,1.006,0),point(a,1.006,d+.51),.142,.176,brass)
    b.tri([0,h,d],point(a,1,d),point(c,1,d),j%2?deep:glass)
    b.quad(point(a,.22,d+.11),point(a+.012,.85,d+.11),point(c-.012,.85,d+.11),point(c,.22,d+.11),
      j%4===0?fire:j%2===0?brass:celadon)
    b.tri([0,h,d+.16],point(a,.24,d+.16),point(c,.24,d+.16),lamp)
    for(const k of [.32,.86,.97]) {
      b.quad(point(a,k,d+.21),point(a,k+.037,d+.21),point(c,k+.037,d+.21),point(c,k,d+.21),k>.8?gold:ink)
    }
    b.beam(point(a,.24,d+.31),point(a,1,d+.31),.105,.093,brass,[0,0,1])
    b.beam(point(a,1,d+.39),point(c,1,d+.39),.185,.18,gold,[0,0,1])
    if(j%2===1) b.beam(point(a,.87,d+.34),point(c,.87,d+.34),.138,.14,fire,[0,0,1])
  }
  b.box(0,h-.39,d*.5,w+1,.39,d+1.36,deep)
  b.box(0,h-.12,d*.5,w+.88,.27,d+1.21,brass)
  b.pop()
  g.pop()
}

// A little brass-framed door in place of the middle sash.
function door(b,x,lit,high) {
  // Splice the jambs into the existing sash. The remaining top light
  // carries through the lintel line of the adjoining rooms.
  for(const side of [-1,1]) fin(b,x+side*.67,.02,.34,.112,high,.37,deep)
  fin(b,x,high-.07,.36,1.5,.13,.38,brass)
  panel(b,x,2.68,.26,1.29,high-2.73,lit?fire:glass)
  panel(b,x,2.68,.32,.07,high-2.73,brass)
  fin(b,x,0,.26,1.29,2.73,.29,deep)
  panel(b,x,.1,.316,1.12,2.44,brass)
  panel(b,x,.16,.35,.96,2.29,verdigris)
  panel(b,x,.85,.38,.83,1.51,lit?fire:glass)
  for(const y of [1.28,1.8]) panel(b,x,y,.42,.93,.062,deep)
  fin(b,x+.41,1.05,.48,.23,.069,.17,gold)
  fin(b,x,2.58,.51,.66,.11,.31,lit?lamp:gold)
}

function flowers(b,x,z) {
  b.push(x,0,z)
  b.box(0,.59,0,2.17,.29,.43,wood)
  b.box(0,.72,0,2.25,.08,.49,brass)
  tile(b,0,.77,0,2.19,.43,ink)
  for(let i=-2;i<=2;i++) {
    b.sphere(i*.42,.84,.017,.32,.22,.24,i%2?0x497562:0x75844d,5,3)
    for(let j=0;j<10;j++) {
      const a=j*2.4+i, u=i*.42+.23*Math.sin(a), v=.19*Math.cos(a), h=.91+.13*Math.sin(3*a)
      b.tri([u-.061,h,v],[u+.092,h-.015,v],[u+.04,h+.19,v+.07],j%3?0xda5543:0xef9551)
    }
  }
  b.pop()
}

// Two cafe chairs face one another at the east end of a balcony.
function breakfast(b,x,z) {
  b.push(x,0,z)
  tile(b,0,.039,0,2.72,1.26,wood)
  for(const s of [-1,1]) {
    tile(b,s*1.24,.058,0,.084,1.23,gold)
    b.push(.85*s,0,0,s<0?Math.PI:0)
    b.box(0,.44,0,.54,.087,.56,wood)
    b.box(.23,.82,0,.071,.38,.55,wood)
    for(const q of [-1,1]) {
      b.box(-.21,.21,q*.18,.058,.42,.058,deep)
      b.box(.21,.46,q*.18,.058,.92,.058,deep)
    }
    b.pop()
  }
  b.rod([0,.68,0],[0,.77,0],.48,shell,10)
  b.rod([0,.042,0],[0,.69,0],.078,deep,5)
  b.rod([.23,.77,-.06],[.23,.93,-.06],.079,celadon,6)
  b.rod([.23,.928,-.06],[.23,.937,-.06],.065,ink,6)
  b.box(.23,.854,.04,.036,.093,.093,celadon)
  tile(b,-.11,.798,.054,.317,.4,chalk)
  for(let j=0;j<4;j++) tile(b,-.15,.817,j*.051,.17,.018,ink)
  b.pop()
}

// Chamfered balcony ends alternate between sunny and shaded apartments.
// Each slab, including the thin gold nose, is a usable landing ledge.
export function balcony(t,x,y,z,a,w,d,lit,head,offset=0) {
  const {b,ctx}=t
  const l=w/2, m=l-.63
  const dx=Math.sin(a), dz=Math.cos(a)
  ctx.solid(x+dx*d*.5,y-.112,z+dz*d*.5,w,.224,d,{yaw:a})
  b.push(x,y,z,a)
  door(b,-offset,lit,head)
  const path=[[-l,0],[-l,d-.62],[-m,d],[m,d],[l,d-.62],[l,0]]
  for(let j=0;j<5;j++) {
    const [u,v]=path[j], [s,q]=path[j+1]
    const p=h=>[u,h,v], e=h=>[s,h,q]
    b.quad(p(-.24),e(-.24),e(0),p(0),brass)
    b.quad(p(-.39),e(-.39),e(-.24),p(-.24),deep)
    b.tri([0,0,0],p(0),e(0),celadon)
    b.tri([0,-.39,0],e(-.39),p(-.39),navy)
    b.beam(p(.86),e(.86),.106,.084,lit?gold:chalk)
    b.beam(p(.24),e(.24),.067,.08,deep)
    const count=j===2?Math.ceil(w/1.22):1
    for(let k=0;k<count;k++) b.box(u+(s-u)*k/count,.42,v+(q-v)*k/count,.073,.88,.073,deep)
  }
  if(lit) {
    panel(b,0,-.155,d+.054,w-1.52,.057,{kind:'light',color:0xffc478,glow:-1.43})
    flowers(b,1.87,d-.02)
  }
  if(offset && lit) {
    breakfast(b,-2.75,1.28)
    ctx.box(x+1.28,y+.38,z+2.75,.78,.76,2.19)
  }
  b.pop()
}

function club(t,x,y,z) {
  const {ctx,b,g}=t
  const turn=Math.PI*.5, w=12.42, d=3.39, h=20.27
  ctx.solid(x+d/2,y+h/2,z,d,h,w)
  b.push(x,y,z,turn)
  g.push(x,y,z,turn)
  b.box(0,h/2,d*.5,w,h,d,deep)
  for(const side of [-1,1]) {
    b.push(side*w/2,0,d/2,turn*side)
    for(let i=-1;i<=1;i++) {
      const high=h-2.21-i*.62
      fin(b,i*.96,.43,.36,.77,high,.42,celadon)
      fin(b,i*.96,1.17,.54,.33,high-.39,.42,brass)
    }
    b.pop()
  }
  for(let j=0;j<5;j++) {
    const floor=4*j
    for(let i=-2;i<=2;i++) room(t,2.39*i,floor+.16,d+.071,2.25,3.19,(i+j)%3?'soft':'bright','steel')
    for(let i=0;i<=5;i++) fin(b,(i-2.5)*2.39,floor,d+.216,.14,4,.25,brass,false)
  }
  b.push(0,0,d)
  door(b,0,true,3.38)
  b.pop()
  b.box(0,h-.23,1.94,w+.52,.35,d+1.34,shell)
  for(let j=-3;j<=3;j++) {
    const high=4.83-.93*Math.abs(j)
    fin(b,-1.62+.85*j,h-.91,d+.5,.71,high-.95,.93,celadon)
    panel(b,-1.62+.85*j,h-.58,d+.56,.27,high-1.49,gold)
  }
  b.pop()
  g.pop()
  for(let j=1;j<5;j++) {
    const offset=j%2?1.09:-1.09
    balcony(t,x+d,y+4*j,z-offset,turn,9.89,2.38,j%2===1,3.38,offset)
  }
}

export function galleries(t,{access},x,z) {
  conservatory(t,x-16.21,access,z-3.48)
  t.cut()
  club(t,x+16.21,access,z+2.19)
}

// A double-height bank lobby with fluted stone jambs, warmed by the
// staggered amber transoms of the mezzanine and its suspended canopy.
export function foyer(t,x,z) {
  const {b,detail,ctx}=t
  b.push(x,0,z,Math.PI)
  t.matte?.push(x,0,z,Math.PI)
  detail.push(x,0,z,Math.PI)
  ctx.solid(x,-6.47,z-.45,13.57,13.21,.92)
  ctx.solid(x,2.19,z-.47,6.94,4.16,.97)
  for(const s of [-1,1]) {
    for(let i=0;i<3;i++) {
      const u=(7.29+i*.57)*s, h=20.81-i*2.84
      const depth=1.13-i*.16
      ctx.solid(x-u,-19.04+h*.5,z-depth*.5,.63,h,depth,
        {tag:'trim',grip:false,roof:false,player:false})
      fin(b,u,-19.04,1.05-i*.16,.63,h,1.13,shell)
      panel(b,u,-17.51,1.13-i*.16,.23,h-1.96,brass)
      fin(b,u,-19.09,1.33-i*.16,.64,1.1,1.44,navy)
    }
  }
  for(let k=-3;k<=3;k++) {
    const x=k*1.91, i=Math.abs(k)
    const h=19.13-i*2.26
    fin(b,x,-13.18,.6,1.97,h,.69,deep)
    panel(b,x,-12.94,.66,1.54,h-2.18,ink)
    for(let f=0;f<3;f++) {
      const u=x+(f-1)*.461, height=h-3.46-Math.abs(f-1)*.79
      for(let j=0;j<5;j++) {
        const pane=f===1?[2,7,3,7,2]:[0,4,2,4,0]
        lancet(t,u,-12.14+height*j/5,.74,.39,height/5,pane[j],f===1?.91:.71,f===0)
      }
      for(let j=1;j<5;j++) panel(detail,u,-12.14+height*j/5,.83,.419,.087,ink)
    }
    for(const side of [-1,1]) {
      const a=x+side*.862
      fin(b,a,-13.53,1.02,.14,h+.12,1.04,brass)
      b.beam([a,-16.39+h,.86],[x,-15.21+h,.86],.14,.16,gold,[0,0,1])
      if(k===0) continue
      b.beam([a,-10.45,.91],[x,-11.86,.91],.19,.21,celadon,[0,0,1])
    }
    fin(b,x,-14.19+h,1.16,1.94,.36,1.21,celadon)
    fin(b,x,-13.86+h,1.39,2.09,.23,1.44,gold)
  }
  for(const s of [-1,1]) {
    const x=s*5.47
    fin(b,x,-18.73,.61,2.71,5.33,.62,deep)
    fin(b,x,-18.27,.77,1.84,4.42,.32,brass)
    panel(b,x,-18.13,.85,1.62,4.12,ink)
    for(let j=-2;j<=2;j++) lancet(t,x+j*.3,-17.91,.96,.163,3.53-Math.abs(j)*.46,[3,2,7][Math.abs(j)],.91,j>0)
    b.box(x,-13.57,.81,3.03,.23,1.62,gold)
  }
  b.pop()
  detail.pop()
  t.matte?.pop()
}
