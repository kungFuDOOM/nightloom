import {
  bronze, buff, cream, flame, gilt, gold, honey, ink,
  oxide, slate, wine, facing, lozenge, mould, pier, rect, tile
} from './relief.js'

// Cast letters let the title follow the narrow edge of the marquee.
const letters = {
  C:[[.95,.86,.72,1,.24,1,.04,.79,.04,.22,.24,.025,.72,.025,.97,.19]],
  O:[[.74,1,.23,1,.03,.8,.03,.22,.23,.02,.74,.02,.95,.22,.95,.8,.74,1]],
  R:[[.08,0,.08,1,.69,1,.9,.82,.9,.69,.69,.5,.09,.5],[.51,.5,.97,0]],
  N:[[.06,0,.06,1,.94,0,.94,1]],
  E:[[.91,1,.06,1,.06,.01,.94,.01],[.11,.45,.67,.45]],
  T:[[.04,1,.96,1],[.5,.98,.5,0]]
}

function title(b) {
  const c={color:0xffdc8b,kind:'light',glow:1.54}
  for (const [i,g] of [...'CORONET'].entries()) {
    const x=(i-3)*1.12-.277
    for (const points of letters[g]) {
      for (let j=2; j<points.length; j+=2) {
        const a=x+points[j-2]*.554, d=4.88+points[j-1]*.53
        const u=x+points[j]*.554, v=4.88+points[j+1]*.53
        const r=.033/Math.hypot(u-a,v-d), k=r*(u-a), h=r*(v-d)
        b.quad([a+h-k*.58,d-k-h*.58,3.647],[u+h+k*.58,v-k+h*.58,3.647],
          [u-h+k*.58,v+k+h*.58,3.647],[a-h-k*.58,d+k-h*.58,3.647],c)
      }
    }
  }
}

// The enamel is inset with graduated brass sun rays. At each end they
// turn the corner to catch the visitors coming from the side streets.
function marquee(b) {
  rect(b,0,4.8,3.61,17.94,.72,{color:0x4c243b,kind:'paint',ao:.76})
  for (const y of [4.78,5.47]) rect(b,0,y,3.64,17.98,.059,gilt)
  for (const s of [-1,1]) {
    b.push(s*9,0,1.75,Math.PI/2*s)
    rect(b,0,4.81,.06,3.56,.62,bronze)
    for (const y of [4.87,5.13,5.37]) rect(b,0,y,.13,3.45,.05,gilt)
    b.pop()
    for (let j=-1;j<=1;j++) {
      const w=j===0 ? 3.51 : 2.89
      rect(b,s*(8.69-w/2),5.11+j*.135,3.67,w,.061,gilt)
    }
    lozenge(b,s*4.74,5.15,3.69,.65,.53,flame)
    lozenge(b,s*4.74,5.15,3.725,.36,.32,bronze)
  }
  title(b)
}

function ceiling(b) {
  // Downward faces.
  function inset(x,y,z,w,d,c) {
    const a=x-w/2, u=x+w/2, f=z-d/2, r=z+d/2
    b.quad([a,y,f],[u,y,f],[u,y,r],[a,y,r],c)
  }
  for (let j=-2;j<=2;j++) {
    const x=j*3.42
    inset(x,4.69,1.79,3.08,2.89,bronze)
    inset(x,4.66,1.79,2.94,2.73,ink)
    inset(x,4.62,1.79,2.74,2.55,oxide)
    inset(x,4.59,1.79,2.37,2.12,honey)
    for (let k=-1;k<=1;k++) {
      inset(x+.55*k,4.55,1.79,.06,2.42,ink)
      inset(x,4.54,1.79+.49*k,2.67,.05,bronze)
    }
  }
  for (let j=-19;j<=19;j++) inset(j*.452,4.67,3.37,.15,.15,flame)
  tile(b,0,5.59,1.81,17.72,3.17,slate)
  for (let j=-7;j<=7;j++) tile(b,j*1.17,5.612,1.81,.053,3.12,oxide)
}

// The first weekend concert is a string recital. A matching pair of
// screen prints hangs either side of the doors in old gilt cases.
function print(b,x,reverse) {
  pier(b,x,.025,4.54,2.84,.05,ink,oxide)
  rect(b,x,.19,.077,2.57,3.2,oxide)
  rect(b,x,.32,.096,2.35,2.82,slate)
  rect(b,x,3.49,.095,2.57,.84,bronze)
  rect(b,x,3.61,.13,2.32,.64,honey)
  for (const j of [-2,-1,0,1,2]) rect(b,x+j*.44,3.52,.15,.067,.76,oxide)
  b.box(x,2.914,.12,2.08,.17,.48,bronze)
  rect(b,x,2.846,.38,1.88,.048,flame)
  b.box(x,.606,.09,2.1,.126,.49,bronze)
  b.push(x,1.74,-.102)
  const paper=reverse ? {color:0xb65457,kind:'paper'} : {color:0x426771,kind:'paper'}
  b.box(0,0,.22,1.63,2.06,.22,ink)
  rect(b,0,-.97,.355,1.48,1.91,bronze)
  rect(b,0,-.91,.38,1.36,1.81,paper)
  b.tri([-.68,-.91,.402],[.66,-.91,.402],[.63,.81,.402],wine)
  for (const [u,y,r,c] of [[-.27,.31,.34,gilt],[.05,-.28,.41,ink],[-.05,.09,.29,ink]]) {
    for (let j=0;j<10;j++) {
      const p=k=>[u+Math.cos(k*Math.PI/5)*r,y+Math.sin(k*Math.PI/5)*r,y>.2 ? .415 : .432]
      b.tri([u,y,y>.2 ? .415 : .432],p(j),p(j+1),c)
    }
  }
  b.quad([-.13,-.03,.444],[.07,-.03,.444],[.48,.75,.444],[.36,.75,.444],ink)
  for (let j=0;j<3;j++) {
    const u=j*.039
    b.quad([u-.18,-.46,.46],[u-.166,-.46,.46],[u+.427,.77,.46],[u+.412,.77,.46],buff)
  }
  rect(b,0,-.79,.46,.93,.053,cream)
  rect(b,0,-.862,.46,.54,.03,cream)
  rect(b,-.58,-.9,.48,.021,1.76,gold)
  for (let j=0;j<5;j++) rect(b,-.417,.56+j*.052,.455,.29,.015,buff)
  lozenge(b,.346,-.44,.458,.094,.17,cream)
  b.pop()
}

function lampDetail(b,x) {
  b.push(x,0,5.8)
  mould(b,1,1,[[.54,0],[.62,.115,bronze],[.69,-.05,gold]])
  mould(b,1,1,[[2.58,-.12],[2.66,.023,slate],[2.72,-.05,gilt]])
  facing(b,1,1,()=>{
    rect(b,0,1.07,-.119,.16,1.26,bronze)
    for (const a of [-1,1]) rect(b,.349*a,2.7,.015,.067,1.51,bronze)
    lozenge(b,0,3.42,.015,.46,1.23,oxide)
    lozenge(b,0,3.42,.04,.31,.94,flame)
  })
  b.pop()
}

// The fan in the glass continues in the terrazzo below it.
function plaza(b,lamps) {
  const blue={color:0x485365,kind:'stone'}
  const plum={color:0x6f4456,kind:'stone'}
  const sun={color:0xd7ad75,kind:'stone'}
  const sage={color:0x5a8680,kind:'stone'}
  tile(b,0,.013,5.36,14.02,7.25,blue)
  tile(b,0,.027,5.36,13.56,7.25,{color:0xb6988b,kind:'stone'})
  for (const s of [-1,1]) {
    tile(b,s*6.48,.037,5.36,.136,7.23,sun)
    tile(b,s*17.54,.015,5.8,16.48,1.85,plum)
    tile(b,s*17.54,.023,5.8,16.33,1.43,blue)
    for (const z of [5.21,6.39]) tile(b,s*17.54,.034,z,16.33,.059,sun)
    for (let j=0;j<11;j++) {
      const x=13.12+j*.88, u=5.8
      b.quad([x*s,.04,u+.32],[x*s+.34,.04,u],[x*s,.04,u-.32],[x*s-.34,.04,u],j%2 ? sage : sun)
    }
  }
  for (const x of lamps) {
    tile(b,x,.033,5.8,2.28,2.28,blue)
    tile(b,x,.041,5.8,1.85,1.85,sage)
    tile(b,x,.054,5.8,1.55,1.55,slate)
  }
  function arc(j,r) {
    const t=j*Math.PI/19
    return [r*Math.cos(t),.044,2.28+r*Math.sin(t)]
  }
  for (let j=0;j<19;j++) {
    function band(r,k,c) {
      b.quad(arc(j,r),arc(j,k),arc(j+1,k),arc(j+1,r),c)
    }
    band(5.81,5.48,blue)
    band(5.46,5.3,sun)
    band(5.28,4.77,j%2 ? sage : plum)
    band(4.75,4.51,blue)
    band(1.42,1.21,sun)
    b.tri(arc(j+.91,1.47),arc(j+.5,j%2 ? 3.55 : 4.46),arc(j+.09,1.47),j%2 ? plum : sage)
    b.tri(arc(j+.75,4.35),arc(j+.25,4.35),arc(j+.5,3.85),sun)
    b.tri([0,.044,2.28],arc(j+1,1.19),arc(j,1.19),plum)
  }
}

export function promenade(entry,lamps) {
  entry(194,marquee)
  entry(71,ceiling)
  entry(37,b=>sweepings(b,lamps))
  entry(136,b=>plaza(b,lamps))
  entry(79,b=>{
    for (const x of lamps) lampDetail(b,x)
    for (const x of [-6,6]) print(b,x,x>0)
  })
}

// Spots where wind-blown leaves lodge behind a lamp or a brass grille.
function sweepings(b,lamps) {
  const ochre={color:0xb77a43,kind:'leaf'}
  const scarlet={color:0xad4c35,kind:'leaf'}
  const rust={color:0x81524a,kind:'leaf'}
  function leaf(x,z,t,r,c) {
    b.push(x,.052,z,t)
    const back=[0,0,-r], tip=[.26*r,.007,r], mid=[.03*r,.03,.03*r]
    b.tri(back,[-.51*r,.014,.23*r],mid,c)
    b.tri([-.51*r,.014,.23*r],tip,mid,c)
    b.tri(back,mid,[.53*r,.006,-.25*r],rust)
    b.tri(mid,tip,[.53*r,.006,-.25*r],rust)
    b.pop()
  }
  for (const [i,x] of lamps.entries()) {
    const n=3+((i*3+2)%7)
    for (let j=0;j<n;j++) {
      const t=(29*i+17*j)*3.53, a=i%2 ? .78+.063*j : -.85-.077*j
      const z=5.38+.69*Math.sin(t)+j*.11
      leaf(x+a,z,t,.074+.015*Math.cos(t),j%3 ? scarlet : ochre)
    }
  }
  for (const u of [-13.2,-9.6,-7.71,-7.4,11.6,13.9,15.35,16.22,21.1]) {
    leaf(u,.61+.28*Math.sin(u*6),u*19,.071,u>0 ? rust : ochre)
  }
  // A spare admission stub, folded back on itself.
  b.push(-8.12,.03,2.19,.36)
  tile(b,0,0,0,.212,.11,cream)
  tile(b,.037,.005,0,.033,.105,bronze)
  tile(b,-.031,.007,.017,.08,.019,slate)
  b.quad([-.187,.039,.055],[-.105,0,.055],[-.105,0,-.055],[-.167,.039,-.055],wine)
  b.pop()
}
