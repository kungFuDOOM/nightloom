import {
  bronze, buff, chalk, cream, gilt, gold, ink,
  jade, mint, oxide, shade, slate, wine, facing, lozenge, mould, pier, rect, tile
} from './relief.js'

const lead = {color:0x6f6873,kind:'iron'}
const copper = {color:0x446a6d,kind:'iron'}
const dark = {color:0x333343,kind:'stone',ao:.66}
const worn = {color:0xbc9176,kind:'stone'}

function rim(b,r,upper) {
  const {w,d,top} = r
  mould(b,w,d,[
    [top,.09],[top+.212,.09,upper ? jade : chalk],
    [top+.26,.047,upper ? gold : cream],[top+.26,-.23,upper ? mint : buff],
    [top,-.23,shade]
  ])
}

function roof(b,r,next,i) {
  const {w,d,top} = r
  const green=i>=3
  const cap=green ? bronze : slate
  facing(b,w,d,(width,j)=>{
    // Flashed inner face and drip groove. The scuppers are paired on
    // each short edge and run into the outside corner piers.
    tile(b,0,top+.014,-.43,width-.76,.42,shade)
    tile(b,0,top+.023,-.39,width-.82,.26,cap)
    if (next) {
      const inner=(j%2 ? w-next.w : d-next.d)/2, span=j%2 ? next.d : next.w
      tile(b,0,top+.021,-inner+.19,span+.45,.45,dark)
    }
    b.push(0,0,-.246,Math.PI)
    rect(b,0,top+.063,0,width-.49,.067,cap)
    b.pop()
    const count=Math.round(width/3.8)
    for (let k=1;k<count;k++) {
      const x=width*(k/count-.5)
      tile(b,x,top+.272,-.082,.037,.277,cap)
    }
    if (j%2 && next) {
      for (const s of [-1,1]) {
        const x=s*(width/2-1.96)
        tile(b,x,top+.019,-.98,.86,.61,lead)
        tile(b,x,top+.034,-.98,.76,.54,dark)
        for (let k=-2;k<=2;k++) tile(b,x+k*.128,top+.054,-.98,.046,.54,copper)
      }
    }
  })
}

// Flush bronze-framed stairs access on the landings, with a fluted
// transom and the split fan repeated in the narrow sidelights.
function doorWidth(i) {
  return i===5 ? 2.76 : i===4 ? 2.1 : 2.27
}

// Stop the projecting water table at the recessed stair doors. Its cut
// ends meet the solid stone jambs on both sides of the opening.
export function waterTable(b,{w,d},i,foot) {
  const t=[
    [foot-.46,-.06],[foot-.315,.225,shade],[foot-.055,.225,i>=4 ? jade : chalk],
    [foot+.064,-.10,i>=4 ? mint : buff]
  ]
  facing(b,w,d,(width,side)=>{
    const span=width/2
    const jamb=doorWidth(i)-.12
    for (let j=1;j<t.length;j++) {
      const [y,a]=t[j-1], [u,r,c]=t[j]
      if (i<6 && side===(i%2 ? 2 : 1)) {
        b.quad([-span-a,y,a],[-jamb,y,a],[-jamb,u,r],[-span-r,u,r],c)
        b.quad([jamb,y,a],[span+a,y,a],[span+r,u,r],[jamb,u,r],c)
      } else b.quad([-span-a,y,a],[span+a,y,a],[span+r,u,r],[-span-r,u,r],c)
    }
  })
}

function terraceDoor(b,{w,d,base},i) {
  const front=i%2
  const reach=(front ? d : w)/2
  b.push(0,base,0,front ? Math.PI : Math.PI*.5)
  b.push(0,0,reach-.218)
  const r=doorWidth(i)
  const h=i===5 ? 4.86 : 4.15
  rect(b,0,.03,.271,2*r,h-.01,oxide)
  for (const s of [-1,1]) {
    const x=s*.54
    rect(b,x,.096,.309,1.02,3,ink)
    rect(b,x,.24,.334,.889,2.76,bronze)
    rect(b,x,.32,.362,.77,2.49,copper)
    rect(b,x,.93,.397,.77,1.88,i%2 ? wine : {color:0x9e7167,kind:'glass',glow:-.67})
    rect(b,x,2.45,.411,.76,.078,gold)
    b.box(.211*s,1.26,.446,.054,.62,.106,gold)
    pier(b,s*(r-.12),.03,h,.36,.449,i%2 ? mint : buff,chalk,oxide,.1,.12)
    const u=s*(r*.5+.485)
    rect(b,u,.12,.324,r-1.51,3.22,dark)
    lozenge(b,u,2.26,.362,(r-1.51)*.7,1.55,bronze)
    lozenge(b,u,2.26,.384,(r-1.51)*.46,1.19,gilt)
  }
  rect(b,0,3.26,.32,2*r-.88,h-3.64,lead)
  for (let k=-4;k<=4;k++)
    rect(b,k*(r-.47)*.20,3.29,.39,.059,h-3.68,ink)
  b.box(0,h-.09,.147,2*r+.52,.24,.632,i>3 ? copper : buff)
  rect(b,0,h-.15,.478,2*r+.48,.086,gold)
  b.pop()
  b.pop()
}

// A mounting plate for the lightning conductor. The copper spokes
// continue across the pavement, following the compass points.
function brasswork(b,y) {
  b.push(1.92,y,0)
  function point(k,r,h) {
    const t=k*Math.PI/12
    return [Math.sin(t)*r,h,Math.cos(t)*r]
  }
  for (let k=0;k<24;k++) {
    const p=(u,r)=>point(k+u,r,.046)
    const a=p(0,.88), d=p(1,.88), f=p(0,1.19), g=p(1,1.19)
    b.tri([0,.046,0],a,d,k%2 ? lead : slate)
    b.quad(a,f,g,d,k%2 ? bronze : gold)
    b.quad(f,p(0,1.31),p(1,1.31),g,dark)
    if(k%3===0) {
      const distance=k%6 ? 1.88 : 2.32
      b.tri(p(-.66,1.41),p(0,distance),p(0,1.41),gold)
      b.tri(p(0,1.41),p(0,distance),p(.66,1.41),bronze)
    } else {
      b.tri(p(-.23,1.41),p(0,1.57),p(.23,1.41),mint)
    }
    b.quad(p(0,2.43),p(0,2.51),p(1,2.51),p(1,2.43),copper)
  }
  // Brass quadrants lock the mast to the foot. Glazed insulating
  // collars and a little cage protect the bulb above the glass.
  mould(b,1.12,1.12,[[.05,.04],[.21,.04,dark],[.28,-.094,bronze]])
  for (const a of [-1,1]) for (const c of [-1,1]) {
    b.box(.489*a,.246,.489*c,.13,.14,.13,worn)
    b.box(.237*a,3.57,.237*c,.054,.79,.054,bronze)
  }
  for (const t of [1.07,1.39,2.69]) {
    mould(b,.41,.41,[[t,-.09],[t+.036,.06,copper],[t+.094,.06,gold],[t+.122,-.099,oxide]])
  }
  b.pop()
}

export function terraces(draw,tiers) {
  for (const [i,r] of tiers.entries()) {
    const {w,d,top}=r
    draw(Infinity,b=>tile(b,0,top,0,w+.18,d+.18,
      {color:i>=4 ? 0x847080 : 0x86717b,kind:'tar'}),'decks')
    draw(316,b=>rim(b,r,i>=4))
    draw(86,b=>roof(b,r,tiers[i+1],i))
    if (i && i<6) {
      draw(145,b=>terraceDoor(b,r,i))
      draw(48,b=>hardware(b,r,i))
    }
  }
  draw(116,b=>brasswork(b,tiers.at(-1).top))
  draw(76,b=>hatch(b,tiers.at(-1).top))
}

// The top room has a low weather hatch, with a raised seam running
// through the roof membrane to the foot of the lightning conductor.
function hatch(b,y) {
  b.push(-2.12,y,-.22)
  tile(b,0,.011,0,1.95,2.45,dark)
  mould(b,1.68,2.12,[
    [.016,0],[.094,0,copper],[.129,-.089,lead]
  ])
  tile(b,0,.129,0,1.502,1.942,slate)
  tile(b,0,.142,0,1.435,1.88,copper)
  tile(b,0,.153,0,1.271,1.73,lead)
  for (const s of [-1,1]) {
    b.box(-.76,.154,.61*s,.198,.063,.243,bronze)
    b.box(-.734,.186,.61*s,.066,.058,.241,copper)
    b.box(.427,.177,.18*s,.083,.067,.057,dark)
    b.box(.625,.164,.693*s,.22,.046,.127,slate)
    tile(b,.592,.19,.693*s,.059,.061,mint)
  }
  b.box(.428,.201,0,.04,.032,.41,bronze)
  for (let j=-2;j<=2;j++) {
    const z=.29*j, d=.816+.035*Math.sin(j*3)
    tile(b,-.13,.163,z,d,.08,slate)
    tile(b,-.106,.171,z+.035,d-.08,.035,copper)
  }
  b.pop()
  // Copper tape passes under four clamps and folds over the coping.
  tile(b,3.84,y+.061,0,2.39,.09,bronze)
  for (const u of [2.76,3.58,4.33,4.65]) b.box(u,y+.079,0,.087,.057,.156,lead)
  b.push(5,y,0,Math.PI*.5)
  b.push(0,0,-.257,Math.PI)
  rect(b,0,.068,0,.092,.204,bronze)
  b.pop()
  tile(b,0,.286,-.07,.092,.359,bronze)
  rect(b,0,-.36,.121,.092,.651,bronze)
  b.pop()
}

// Hinges, rain hoods, peened fixings and worn brass push plates.
function hardware(b,{w,d,base},i) {
  const front=i%2
  b.push(0,base,0,front ? Math.PI : Math.PI*.5)
  b.push(0,0,(front ? d : w)/2-.115)
  for (const s of [-1,1]) {
    const x=.54*s
    rect(b,x,.23,.285,.81,.37,worn)
    rect(b,x,.39,.301,.64,.051,bronze)
    rect(b,.211*s,.88,.31,.131,.769,bronze)
    rect(b,x,1.37,.319,.72,.064,bronze)
    for (const t of [.37,1.585,2.87]) b.box(.994*s,t,.199,.051,.139,.092,slate)
  }
  rect(b,0,2.96,.239,2.22,.041,gilt)
  b.box(.644,2.859,.231,.334,.112,.132,oxide)
  b.box(0,.082,.153,2.23,.095,.498,lead)
  tile(b,0,.024,.81,2.68,.77,slate)
  for (let j=0;j<8;j++) tile(b,0,.041,.5+.087*j,2.55,.036,lead)
  b.pop()
  b.pop()
}
