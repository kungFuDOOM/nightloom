import { brass, bronze, deep, glaze, lamp, mix, panel, parcel, sides, terraces } from './parcel.js'
import { marquee, ribs } from './relief.js'

const green={kind:'iron',color:0x366e70}
const gold={kind:'zinc',color:0xe4ad60}
const umber={kind:'zinc',color:0x8b5850}
const pale={kind:'zinc',color:0xf6ce90}
const opal={kind:'glass',color:0x839da3,glow:-.37}
const lit={kind:'glass',color:0xf5a058,glow:-1.07}
const tau=Math.PI*2
const x=28, z=29.5

function radial(angle,r,h) {
  return [x+r*Math.sin(angle),h,z+r*Math.cos(angle)]
}

// A pressed copper shell over the dining rooms. Each peak resolves into
// a pair of uprights below it. The shorter valleys expose the inner glass
// cylinder so the lantern still reads through the copper in the evening.
function crownSection(angle) {
  const fin=(1+Math.cos(6*angle))*.5
  const high=214+fin*(18.6+1.6*Math.cos(3*angle))
  const r=13.21-4.38*fin
  return [
    radial(angle,17.78,191.5-fin*9.6),
    radial(angle,18.15+.2*fin,200.72+.35*fin),
    radial(angle,16.2-.38*fin,206.8+.6*fin),
    radial(angle,r+1.16,high-3.4),
    radial(angle,r,high)
  ]
}

function lift(v,d,y=0) {
  const t=d/Math.hypot(v[0]-x,v[2]-z)
  return [v[0]+(v[0]-x)*t,v[1]+y,v[2]+(v[2]-z)*t]
}

function midway(a,b,f) {
  return a.map((u,j)=>u*(1-f)+b[j]*f)
}

function lanternSolids(p,sections) {
  // Seats around the closed shoulder give way to six narrow flutes
  // above the valleys. Intersect each flute's actual folded outline
  // at the middle of every landing to account for the alternating peaks.
  // The copper folds begin below the first landing, widening from
  // the toe at 181.9 to the band just under the windows.
  const rings=[[181.9,17.78],[190,18.04],[196,18.17],[200.8,17.94],[202.6,17.31],[204.6,16.56],
    [206.6,15.87],[208.4,15.11],[210.2,14.59],[212.2,13.99],[214,0]]
  for(let i=0;i<rings.length-1;i++){
    const [a,r]=rings[i],c=rings[i+1][0]
    p.solid(x,(a+c)/2,z,r*2,c-a,r*2,{r})
  }
  for(let i=0;i<6;i++){
    const theta=i*tau/6, ridge=sections[8*i], height=ridge[4][1]-214
    // Shorter steps follow the fast change of width near the valleys.
    const count=9, level=j=>214+height*(j/count)**1.1
    for(let j=0;j<count;j++){
      const y=(level(j)+level(j+1))*.5, h=level(j+1)-level(j)
      const k=y<=ridge[3][1]?2:3
      const a=ridge[k], c=ridge[k+1]
      const tip=midway(a,c,(y-a[1])/(c[1]-a[1]))
      let prev=ridge[4], width=0
      for(let l=1;l<=4;l++){
        const next=sections[8*i+l][4]
        if(next[1]<=y){
          const edge=midway(prev,next,(y-prev[1])/(next[1]-prev[1]))
          width=(edge[0]-x)*Math.cos(theta)-(edge[2]-z)*Math.sin(theta)
          break
        }
        prev=next
      }
      const radius=Math.hypot(tip[0]-x,tip[2]-z)
      const inner=y<227.6?7.79:8.46
      const seat=(a,b,offset,w)=>{
        const [u,,v]=radial(theta,(a+b)*.5,y)
        p.solid(u+offset*Math.cos(theta),y,v-offset*Math.sin(theta),w,h,b-a,{yaw:theta})
      }
      if(j<4){
        // A flute is wider at the outward fold than at the glass. Two
        // short side pieces support its flared cheeks. Keeping them off
        // the inner wall leaves the six V-shaped valleys open to climb.
        const half=.7*width, shoulder=.81*half, wing=.89*width
        const outer=radius-.005*width*width
        const start=inner+.38*(outer-inner), end=outer-.053*width*width
        seat(inner,outer,0,2*half)
        for(const s of sides)seat(start,end,s*(wing+shoulder)*.5,wing-shoulder)
      }else{
        seat(inner,radius-.017*width*width,0,Math.max(.39,1.58*width))
      }
    }
  }
  p.solid(x,236.2,z,10,2,10,{r:5})
  p.solid(x,238.2,z,7.2,2,7.2,{r:3.6})
  p.solid(x,240,z,4.6,1.6,4.6,{r:2.3})
  p.solid(x,241.35,z,2.66,1.1,2.66,{r:1.33})
  p.solid(x,247.55,z,.89,11.3,.89,{r:.445})
}

function lantern(p) {
  const count=48
  const sections=Array.from({length:count},(_,i)=>crownSection(tau*i/count))
  const globe=parcel(p,'bronzed',19.5,z-8.5,36.5,z+8.5,227.6,
    {base:196,round:8.5,roof:false,trim:false,mural:false})
  globe.rows=7
  const neck=parcel(p,'fern',22.375,z-5.625,33.625,z+5.625,235.2,
    {base:227.6,round:5.625,roof:false,trim:false,mural:false})
  neck.rows=2
  lanternSolids(p,sections)

  p.draw(Infinity,b=>{
    for(let i=0;i<count;i++) {
      const a=sections[i],c=sections[(i+1)%count]
      const rib=i%8===0||i%8===7
      const cladding={kind:'zinc',color:mix(0x245564,0x5b9784,(i%8)/8)}
      for(let j=0;j<4;j++){
        const tint= j===3 ? (rib?pale:gold) : rib ? (j===2?brass:umber) :
          j===2&&i%4===1 ? opal : cladding
        b.quad(a[j],c[j],c[j+1],a[j+1],tint)
      }
      // Weathered inner fold of the upper coping.
      b.quad(a[4],c[4],lift(c[4],-.74,-.61),lift(a[4],-.74,-.61),green)
      b.quad(lift(a[4],-.74,-.61),lift(c[4],-.74,-.61),
        radial(tau*(i+1)/count,8.28,Math.min(c[4][1]-1.2,227.37)),
        radial(tau*i/count,8.28,Math.min(a[4][1]-1.2,227.37)),umber)
    }
    b.rod([x,235.2,z],[x,241.8,z],5.68,green,18,1.04)
    b.rod([x,241.8,z],[x,252.73,z],.65,brass,8,.186)
    b.rod([x,252.6,z],[x,253.5,z],.37,lamp,6,.074)
  })
  p.draw(240,b=>{
    for(let i=0;i<count;i++){
      const a=sections[i], c=sections[(i+1)%count]
      b.quad(lift(a[4],.19),lift(c[4],.19),lift(c[4],.19,-.47),lift(a[4],.19,-.47),pale)
      if(i%8===0) {
        for(let j=0;j<4;j++)b.beam(lift(a[j],.29),lift(a[j+1],.29),.68,.77,gold)
      }
    }
    for (const h of [235.6,236.21,237.14]){
      const r=5.95-(h-235.6)*.68
      b.rod([x,h,z],[x,h+.21,z],r,brass,16,r-.13,false)
    }
  })
  p.draw(125,b=>{
    for(let i=0;i<count;i++){
      const a=sections[i], c=sections[(i+1)%count]
      const tint=i%2?brass:bronze
      for(let j=0;j<4;j++) {
        const u=lift(a[j],.103), v=lift(c[j],.103)
        const s=lift(a[j+1],.108), t=lift(c[j+1],.108)
        // Channels follow the fold itself, including on warped panels.
        b.quad(u,s,midway(s,t,.078),midway(u,v,.078),tint)
        if(j===3||j===1){
          b.quad(u,v,midway(v,t,.117),midway(u,s,.117),j===1?bronze:lit)
        }
        if(j===2 && i%8!==0 && i%8!==7) {
          const foot=lift(midway(a[j],c[j],.5),.27)
          const tip=lift(midway(a[j+1],c[j+1],.5),.27)
          b.beam(foot,tip,.058,.091,gold)
          const under=lift(midway(a[1],c[1],.5),.21)
          const toe=midway(foot,under,.52)
          const left=lift(midway(a[2],c[2],.226),.31)
          const right=lift(midway(a[2],c[2],.774),.31)
          b.quad(left,midway(foot,tip,.093),right,toe,bronze)
          b.tri(lift(left,.047),lift(right,.047),lift(midway(foot,toe,.73),.069),gold)
        }
        if(j===2 && (i%8===0||i%8===7)) {
          // A pair of scales under every shoulder pins its gilded band
          // into the patinated copper below.
          const low=lift(midway(a[1],c[1],.5),.136)
          b.tri(u,v,midway(low,midway(u,v,.5),.12),gold)
        }
      }
      if(i%8===0) {
        for(let j=0;j<4;j++) b.beam(lift(a[j],.747),lift(a[j+1],.747),.15,.174,pale)
        const tip=lift(a[4],.16)
        b.rod(tip,[tip[0],tip[1]+1.21,tip[2]],.274,brass,8,.041)
      }
    }
    for(let i=0;i<12;i++) {
      const t=i*tau/12
      b.beam(radial(t,5.74,235.4),radial(t,1.09,241.9),.133,.166,brass)
      b.beam(radial(t,5.76,227.73),radial(t,5.76,235.3),.228,.324,bronze)
      b.beam(radial(t,5.92,228.13),radial(t,5.92,234.77),.078,.068,lamp)
    }
    for(const [base,r] of [[242,1.25],[242.68,.88],[246.3,.61],[249.6,.45]]) {
      b.rod([x,base,z],[x,base+.42,z],r,green,8,r*.86)
    }
  })
  p.draw(70,b=>{
    for(let i=0;i<count;i++) {
      const a=sections[i],c=sections[(i+1)%count]
      const point=(u,v)=>lift(midway(midway(a[3],a[4],v),midway(c[3],c[4],v),u),.149)
      // Pressed sunburst panels on the rolled top edge of the lantern.
      for(const s of sides){
        b.quad(point(.51,.185),point(.51+s*.38,.35),point(.51+s*.37,.748),
          point(.51+s*.15,.526),i%8===0||i%8===7?bronze:green)
      }
      b.quad(point(.51,.211),point(.51-.111,.49),point(.51,.807),point(.51+.111,.49),pale)
    }
    for(let i=0;i<6;i++) {
      const t=i*tau/6
      b.beam(radial(t,4.89,236.91),radial(t,.46,245.54),.057,.072,deep)
      b.beam(radial(t,4.64,235.33),radial(t,4.64,237.86),.133,.188,green)
    }
  })
}

function stems(p,shaft,base) {
  // Set out the bronze piers on radial lines through the lower chambers,
  // then carry them up into the six folds of the crown. The short returns
  // at the setback are laid flat into the stone as drainage channels.
  const ribs=[]
  const tint={kind:'zinc',color:0xabb9aa}
  for(let j=0;j<18;j++) {
    const t=j*tau/18, nx=Math.sin(t), nz=Math.cos(t)
    let reach=Infinity
    for(const f of base.faces) {
      const incidence=f.nx*nx+f.nz*nz
      if(incidence>.01)reach=Math.min(reach,((f.x-x)*f.nx+(f.z-z)*f.nz)/incidence)
    }
    ribs.push({t,reach,wide:j%3===0})
  }
  p.draw(Infinity,b=>{
    for(const q of ribs){
      const {t,reach,wide}=q
      b.push(x,0,z,t)
      const w=wide?1.29:.36
      panel(b,0,135.16,17.735,w,118.32,wide?bronze:tint)
      for(const s of sides) {
        const a=s*w*.5
        b.quad([a,76,17.32],[a,76,17.735],[a,194.2,17.735],[a,194.2,17.32],green)
      }
      if(wide){
        for(const s of sides){
          // The broader copper spandrels converge over the crest of
          // each pier. Each one is a tapered continuation of the shaft.
          b.quad([s*.59,147,17.73],[s*2.47,183,17.55],
            [s*2.47,196,17.77],[s*.59,196,18.02],umber)
          b.quad([s*.56,144,17.76],[s*.43,144,17.78],[s*2.32,184.6,17.67],
            [s*2.53,184.6,17.64],gold)
        }
        panel(b,0,130,17.82,.29,108,gold)
        b.quad([-.16,183.7,17.82],[.16,183.7,17.82],[.32,201,18.62],[-.32,201,18.62],brass)
        panel(b,0,46,reach+.17,.92,60,bronze)
      }
      b.pop()
    }
  })
  p.draw(125,b=>{
    for(const q of ribs) {
      const {t,reach,wide}=q
      b.push(x,0,z,t)
      if(wide) {
        panel(b,0,46,reach+.23,.26,60,gold)
        for(const s of sides){
          const u=s*.48
          b.quad([u,16,reach-.42],[u,16,reach+.18],[u,76,reach+.18],[u,76,reach-.42],green)
        }
        for(let k=0;k<3;k++){
          const y=shaft.base+5+k*1.16
          for(const s of sides)b.beam([0,y,17.85],[s*2.5,y+3,17.58],.16,.25,gold)
        }
      }
      const len=reach-17.5
      b.box(0,76.079,17.5+len*.5,wide?.91:.39,.118,len,green)
      b.box(0,76.155,17.5+len*.5,.11,.056,len,brass)
      b.pop()
    }
    for(let j=1;j<4;j++){
      const h=shaft.base+j*(shaft.top-shaft.base)*.25
      b.rod([x,h-.25,z],[x,h+.185,z],17.61,green,36,17.61,false)
      b.rod([x,h+.11,z],[x,h+.25,z],17.7,gold,36,17.7,false)
    }
  })
}

// Seen past the lower rail of the bridge, late staff head out past the
// brighter windows. The far wall's amber light catches only a shoulder.
function passer(b,u,direction,coat,caseInHand) {
  const ink={kind:'paint',color:0x352f43,glow:-.17}
  const hem={kind:'paint',color:coat?0x4a3747:0x433948,glow:-.22}
  b.push(u,1.036,0)
  const stride=caseInHand?.287:.174, scale=!coat?1.046:caseInHand?.996:.918
  const pt=(x,y,z=.109)=>[x*direction,y*scale,z]
  for(const s of sides) {
    const knee=s*.129+.081, foot=s*stride
    b.quad(pt(-.068,.924),pt(.114,.9),pt(knee+.074,.434),pt(knee-.067,.414),ink)
    b.quad(pt(knee-.072,.49),pt(knee+.063,.49),pt(foot+.064,.078),pt(foot-.041,.069),ink)
    b.tri(pt(foot-.047,.125),pt(foot+.218,.071),pt(foot-.045,.074),ink)
  }
  const base=coat?.65:.87
  b.quad(pt(-.105,1.523),pt(.158,1.487),pt(.138,base),pt(coat?-.287:-.143,base),hem)
  // Neck and a narrow profile with a hat brim.
  b.quad(pt(-.077,1.422),pt(.095,1.447),pt(.112,1.649),pt(-.097,1.686),ink)
  b.quad(pt(-.087,1.559),pt(.119,1.541),pt(.13,1.707),pt(-.095,1.74),ink)
  b.tri(pt(.084,1.607),pt(.167,1.61),pt(.122,1.687),ink)
  b.tri(pt(-.116,1.643),pt(.026,1.788),pt(.128,1.659),ink)
  if(coat&&caseInHand)b.quad(pt(-.167,1.65),pt(.236,1.644),pt(.124,1.703),pt(-.173,1.699),ink)
  if(!caseInHand) {
    b.quad(pt(-.14,1.478),pt(-.053,1.57),pt(-.03,1.76),pt(-.149,1.694),ink)
    b.tri(pt(-.107,1.43),pt(-.256,1.448),pt(-.117,1.684),ink)
    b.quad(pt(.123,1.383),pt(.166,1.177),pt(.311,1.08),pt(.224,1.273),hem)
  }
  b.quad(pt(.027,1.464,.129),pt(.151,1.41,.129),pt(-.217,1.079,.129),pt(-.262,1.121,.129),ink)
  if(caseInHand){
    panel(b,-direction*.246,.981*scale,.13,.291,.231,ink)
    panel(b,-direction*.246,1.085*scale,.146,.287,.019,bronze)
  }
  b.pop()
}

function corridor(b,side) {
  const copper={kind:'glass',color:0xb87359,glow:-.77}
  const plum={kind:'glass',color:0x72536a,glow:-.58}
  const steel={kind:'glass',color:0x365667,glow:-.29}
  const sunset={kind:'glass',color:0xdd8c56,glow:-.83}
  const rooms=[steel,plum,copper,copper,plum,steel,steel,copper,sunset,copper,plum,steel]
  for(let j=0;j<12;j++){
    const u=(j-5.5)*2
    const tint=rooms[side>0?j:11-j]
    panel(b,u,2.86,.064,1.815,3.41,tint)
    b.quad([u-.886,4.594,.083],[u+.885,4.594,.083],[u+.517,4.01,.083],[u-.78,4.01,.083],
      tint===steel?green:plum)
    panel(b,u,4.157,.101,1.009,.078,j%3?lit:opal)
    panel(b,u,1.819,.092,1.808,.052,green)
    if(j%2===1)panel(b,u,1.5,.091,.049,.616,green)
    if(j===0||j===6||j===10) {
      for(let i=0;i<8;i++){
        const x=(i-4)*.163, h=1.622-.473*Math.abs(x)+.241*Math.sin(i*3)
        b.quad([u,1.493,.112],[u+x*.53-.087,1.38+h*.6,.112],
          [u+x,1.49+h,.112],[u+x*.72+.072,1.31+h*.6,.112],i%2?deep:green)
      }
      panel(b,u,1.336,.129,.551,.42,umber)
    }
  }
  passer(b,-6.65*side,side,true,true)
  passer(b,4.96*side,-side,true,false)
  passer(b,6.43*side,-side,false,true)
}

function highBridge(p) {
  // A bowstring truss between the two mechanical floors. One continuous
  // walkable roof, one pair of glazed sides and a warm underside.
  const first=52, last=76, centre=(first+last)/2, span=last-first
  const base=62.3, h=6.08, w=6.12
  p.solid(x,base+h/2,centre,w,h,span)
  p.draw(Infinity,b=>{
    b.box(x,base+h*.5,centre,w,h,span,{kind:'glass',color:0x446776,glow:-.33})
    b.box(x,base+.19,centre,w+.8,.67,span,deep)
    b.box(x,base+h-.13,centre,w+.49,.46,span,green)
    for(const s of sides) {
      b.push(x+s*w*.5,base,centre,s*Math.PI/2)
      for(let j=0;j<8;j++){
        const a=span*(j/8-.5), c=a+span/8
        const crown=u=>1.07+4.53*(1-(u*2/span)**2)
        b.quad([a,crown(a)-.23,.35],[c,crown(c)-.23,.35],
          [c,crown(c)+.22,.35],[a,crown(a)+.22,.35],brass)
      }
      b.pop()
    }
  })
  p.draw(240,b=>{
    for(const s of sides) {
      b.push(x+s*w*.5,base,centre,s*Math.PI/2)
      for(let j=0;j<12;j++){
        const a=span*(j/12-.5)
        panel(b,a,h*.5,.177,.167,h-.59,green)
      }
      b.pop()
    }
  })
  p.draw(125,b=>{
    for(const s of sides){
      b.push(x+s*w*.5,base,centre,s*Math.PI/2)
      corridor(b,s)
      b.box(0,1,.153,span,.29,.445,bronze)
      b.box(0,h-1.45,.168,span,.119,.268,green)
      for(let j=0;j<12;j++) {
        const a=span*(j/12-.5)
        b.box(a+.023,h*.5,.084,.168,h-.21,.168,green)
        panel(b,a+1,h-1.012,.104,1.83,.82,j%5===2?opal:lit)
        const k=j<6?1:-1
        b.beam([a+1-k*.929,.86,.211],[a+1+k*.929,h-.35,.211],.107,.144,bronze)
      }
      for(const t of sides){
        b.quad([0,4.36,.376],[t*.682,5.164,.376],[t*.729,5.772,.376],[0,5.91,.376],green)
        b.quad([0,4.48,.407],[t*.502,5.176,.407],[t*.57,5.684,.407],[0,5.779,.407],gold)
        b.tri([0,4.66,.429],[t*.37,5.54,.429],[0,5.244,.429],lit)
      }
      b.pop()
    }
    for(let j=0;j<12;j++){
      const a=first+j*span/12+.94
      b.box(x,base-.234,a,w+.57,.213,.23,bronze)
      b.box(x,base-.381,a,w*.71,.074,.14,lamp)
    }
  })
  p.draw(70,b=>{
    for(let j=0;j<12;j++) {
      const a=first+(j+.48)*span/12
      b.box(x,base+h+.153,a,w+.41,.116,.106,green)
      for(const s of sides){
        b.box(x+s*w*.391,base+h+.14,a,.22,.17,.37,bronze)
        b.box(x+s*w*.493,base+h+.371,a,.064,.594,.064,green)
      }
    }
    for(const s of sides) {
      b.box(x+s*w*.493,base+h+.673,centre,.081,.073,span,brass)
      b.push(x+s*w*.5,base,centre,s*Math.PI/2)
      b.box(0,.715,.169,span,.057,.267,gold)
      for(let j=1;j<12;j++) {
        const u=-12+j*2
        b.box(u,.987,.362,.237,.254,.087,green)
        b.rod([u,.992,.409],[u,.992,.443],.062,gold,6)
        b.box(u,5.133,.191,.188,.713,.092,green)
      }
      b.pop()
    }
  })
}

export function dayflower(p) {
  const tower=terraces(p,
    ['ivory',0,4,56,54,16,{round:8}],
    ['fern',5,7,51,52,76,{round:14}],
    ['malachite',10.5,12,45.5,47,196,{round:17.5,trim:false,roof:false,ledge:false}])
  const shaft=tower[2]
  shaft.rows=32
  for(const f of shaft.faces)f.cols=36
  ribs(p,tower.slice(0,2),'flame')
  marquee(p,tower[0],0,-1,17.6,4.72,0x1f686b)
  stems(p,shaft,tower[1])
  lantern(p)
  highBridge(p)
}
