import {rng} from '../../batch.js'
import {pair,iron,tin,brass,solid,door,section,pane} from './mason.js'

const timber={kind:'wood',color:0xad6646}
const oak={kind:'wood',color:0x784c45}
const rose={kind:'cloth',color:0xb34149}
const linen={kind:'cloth',color:0xebbd88}
const mint={kind:'iron',color:0x548585}
const tea={kind:'ceramic',color:0xffd69d}
const garden=[[0x60495a,0x475348,0x5d7556,0x909654,0xbec658],
  [0x633941,0x954734,0xc96136,0xe89839,0xfcbe4e],
  [0x333547,0x324e4b,0x446258,0x569475,0x95ad66]]

function shadow({r,ctx},x,y,z,w,d) {
  ctx.contact(r.x+x,y,r.z+z,w,d,.58)
}

// The brassica leaves are held out on short petioles. Inner leaves bunch
// near the stem and the wider outer leaves hang out over the rim.
function foliage(s,random,x,y,z,rx,h,rz,palette) {
  const phase=random()*Math.PI
  const foot=[x,y,z]
  const inner=[]
  for(let j=0;j<10;j++) {
    const a=j*2.397+phase
    const u=Math.sin(a),v=Math.cos(a)
    const f=j/9
    const radius=1.147-f*.856+random()*.339
    const level=.217+.561*f+.284*random()
    const p=(t,dy,offset)=>[x+rx*(t*u*radius+v*offset),y+h*(level+dy),z+rz*(t*v*radius-u*offset)]
    const bend=p(.539,.122,0),l=p(.619,.006,-.264),r=p(.627,-.097,.322)
    const tip=p(1,f*.16-.17,.121)
    const color={kind:'leaf',color:palette[1+j%4]}
    const shade={kind:'leaf',color:palette[j%4]}
    const leaf=b=>{
      b.tri(foot,l,bend,color).tri(bend,l,tip,color)
      b.tri(bend,r,foot,shade).tri(bend,tip,r,shade)
      b.tri(foot,tip,l,shade).tri(foot,r,tip,color)
    }
    if(j%3===0)leaf(s.b)
    else inner.push(leaf)
  }
  s.kit.detail(g=>{for(const leaf of inner)leaf(g)})
}

function trough(s,x,y,z,w,d,seed,palette=0) {
  const {b,kit}=s
  const random=rng(seed),n=Math.ceil(Math.max(w,d)*1.287)
  b.box(x,y+.262,z,w,.463,d,palette===1?timber:mint)
  b.box(x,y+.481,z,w+.093,.065,d+.085,palette===1?oak:iron)
  solid(s,x,z,w,d,y,y+.68,{grip:false,tag:'planter'})
  shadow(s,x,y,z,w+.69,d+.55)
  for(let j=0;j<n;j++) {
    const f=(j+.5)/n-.5
    const color=palette===1&&j===1?garden[0]:garden[palette]
    foliage(s,random,x+(w>d?w*f:0),y+.476,z+(d>w?d*f:0),Math.min(.487,w*.5),.365+random()*.403,Math.min(.453,d*.52),color)
  }
  kit.detail(g=>{
    g.box(x,y+.511,z,w-.11,.027,d-.087,oak)
    for(const k of pair) {
      const a=x+k*(w*.5-.118)
      g.box(a,y+.233,z,.062,.467,d+.047,iron)
    }
    for(let j=0;j<4;j++) {
      const a=x+(random()-.5)*w*.87,c=z+(random()-.5)*d*.706,t=y+random()*.213+.893
      const color=palette===1?0xf9c148:j%3?0xe95658:0xffac71
      const base=[a-.037,y+.49,c-.032]
      g.rod(base,[a,t,c],.012,0x4c7041,3,undefined,false)
      g.sphere(a,t,c,.076,.063,.087,{kind:'leaf',color},4,2)
    }
  })
}

function bench(s,x,y,z,w,turn) {
  const {b,kit}=s
  b.push(x,y,z,turn)
  b.box(0,.454,0,w,.106,.601,timber)
  b.box(0,.777,-.302,w,.218,.078,oak)
  for(const j of pair) {
    const u=j*(w/2-.217)
    b.box(u,.216,0,.103,.425,.469,iron)
    b.beam([u,.24,-.132],[u,1.013,-.395],.085,.1,iron)
  }
  b.pop()
  kit.detail(g=>{
    g.push(x,y,z,turn)
    g.box(0,.96,-.334,w,.103,.092,timber)
    for(const j of pair)g.box(0,.51,j*.106,w,.017,.014,oak)
    g.pop()
  })
  if(turn===0)solid(s,x,z,w,.654,y,y+.643,{grip:false,tag:'seat'})
  else solid(s,x,z,.654,w,y,y+.643,{grip:false,tag:'seat'})
  shadow(s,x,y,z,turn===0?w+.69:1.3,turn===0?1.33:w+.674)
}

function chair(g,x,y,z,angle) {
  g.push(x,y,z,angle)
  g.box(0,.45,0,.462,.068,.438,oak)
  g.box(0,.801,-.257,.449,.166,.062,rose)
  for(const j of pair) {
    g.beam([j*.196,.011,.235],[j*.196,.918,-.311],.045,.047,iron)
    g.beam([j*.196,.011,-.212],[j*.196,.475,.198],.044,.045,iron)
  }
  g.pop()
}

function parasol(s,x,y,z) {
  const {b}=s
  const a=(i,rise,span)=>[x+Math.sin(i*Math.PI/5)*span,y+rise,z+Math.cos(i*Math.PI/5)*span]
  const peak=[x,y+2.692,z]
  b.box(x,y+1.399,z,.064,2.707,.064,brass)
  for(let i=0;i<10;i++) {
    const p=a(i,2.254,1.058),q=a(i+1,2.254,1.058)
    const r=a(i,2.107,1.069),t=a(i+1,2.107,1.069)
    const cloth=i%2?rose:linen
    b.tri(p,q,peak,cloth).tri(q,p,peak,i%2?oak:timber)
    b.quad(r,t,q,p,cloth).quad(t,r,p,q,cloth)
  }
  b.rod([x,y+2.656,z],[x,y+2.784,z],.074,brass,5,.061)
  solid(s,x,z,1.887,1.887,y+2.117,y+2.52,{grip:false,tag:'awning'})
  s.kit.detail(g=>{
    for(let j=0;j<10;j++)g.beam([x,y+2.341,z],a(j,2.25,.975),.031,.037,brass)
  })
}

function cafe(s,x,z,umbrella) {
  const {b}=s
  const y=34.6
  b.rod([x,y+.68,z],[x,y+.759,z],.421,tea,9)
  b.rod([x,y,z],[x,y+.697,z],.173,iron,6,.049,false)
  if(umbrella)parasol(s,x,y,z)
  const dir=umbrella?1:-1
  shadow(s,x,y,z,1.271,2.923)
  solid(s,x,z,.823,1.998,y,y+.75,{tag:'seat',grip:false})
  s.kit.detail(g=>{
    chair(g,x+.148,y,z-.757,.227*dir)
    chair(g,x-.221,y,z+.911,Math.PI+.249*dir)
    if(umbrella) {
      for(const k of pair) {
        g.rod([x+.073*k,y+.752,z+.216*k],[x+.073*k,y+.783,z+.216*k],.137,mint,7,.149)
        g.rod([x+.073*k,y+.78,z+.216*k],[x+.073*k,y+.81,z+.216*k],.112,tea,6)
      }
    } else {
      g.rod([x+.142,y+.752,z-.179],[x+.142,y+.863,z-.179],.051,mint,6,.071)
      g.rod([x+.142,y+.865,z-.179],[x+.142,y+.879,z-.179],.053,oak,6)
      g.box(x+.226,y+.807,z-.179,.062,.052,.031,mint)
      g.box(x-.143,y+.793,z+.064,.171,.064,.27,rose,-.275)
      g.box(x-.134,y+.793,z+.066,.172,.043,.252,tea,-.275)
      g.box(x-.148,y+.829,z+.079,.104,.013,.036,brass,-.275)
    }
  })
}

// Supper between the early and late shows. One sunshade is still up.
export function supper(s) {
  cafe(s,-8.394,-3.71,true)
  cafe(s,-8.561,3.373,false)
  trough(s,-8.454,34.6,7.713,1.718,.637,3441,1)
  trough(s,-8.742,34.6,-6.913,.545,1.987,391)
  trough(s,-5.879,44.8,5.513,1.612,.608,2334,2)
  trough(s,4.847,44.8,-5.695,2.801,.594,3681,1)
  bench(s,-3.442,44.8,5.652,1.923,0)
  bench(s,5.867,44.8,-1.526,2.084,-Math.PI/2)
  const {b}=s
  const end=5.431
  for(const k of pair) {
    b.box(-6.583,45.985,k*end,.078,2.432,.081,iron)
    b.box(-6.583,47.219,k*end,.111,.103,.116,brass)
  }
  const line=t=>[-6.583,46.584+.536*t*t,end*t]
  for(let j=-6;j<6;j++) {
    const p=line(j/6),q=line((j+1)/6)
    const [x,y,z]=line((j+.5)/6)
    s.kit.detail(g=>{
      g.beam(p,q,.022,.024,iron)
      g.rod([x,y-.152,z],[x,y-.027,z],.071,{kind:'glass',glow:-1.8,color:0xffc272},6,.043)
      g.box(x,y-.016,z,.062,.066,.071,iron)
    })
  }
}


// Colour runs back up the cloth as the dye baths are diluted.
const baths=[
  [0x413555,0x634974,0x946983,0xe6ad94],
  [0x25496a,0x41628a,0x6290a1,0xdab595],
  [0x8b3246,0xc54747,0xdc6c48,0xf8c47e],
  [0x33465a,0x3e6b70,0x539282,0xc9c695]
]
function yardage({b,kit},path,h,dye) {
  const point=(i,j)=>{
    const u=i/6,ratio=[0,.26,.57,.875,1][j]
    const t=j&&j<4?ratio+.071*Math.sin(dye*3.16+u*3+j*.79)+.027*Math.sin(i+j):ratio
    const [x,y,z]=path(u)
    const fold=.102*Math.sin(11*u+dye)+.04*(i%2)
    return [x+t*t*(.141+.087*dye),y-h*t+.062*Math.sin(i+dye)*t,z+fold*t+.197*t]
  }
  for(let i=0;i<6;i++)for(let j=0;j<4;j++) {
    const style={kind:'cloth',color:baths[dye][3-j],ao:i%2?.802:1}
    const a=point(i,j),c=point(i,j+1),d=point(i+1,j+1),e=point(i+1,j)
    b.quad(a,c,d,e,style).quad(e,d,c,a,style)
  }
  kit.detail(g=>{
    for(const t of [.085,.902]) {
      const [u,y,z]=path(t)
      g.box(u,y+.01,z,.048,.166,.066,oak)
    }
  })
  if(dye===2)for(let i=0;i<6;i++) {
    const a=point(i,4),c=point(i+1,4),d=[a[0]+.049,a[1]-.076,a[2]+.038]
    b.tri(a,c,d,timber).tri(c,a,d,timber)
  }
}

function line(s,x,z,h,layout) {
  const {b}=s
  const end=x+7.992
  const curve=u=>[u,60+h-.246*(1-((u-x)*2/(end-x)-1)**2),z]
  for(const u of [x,end]) {
    b.box(u,60+h/2,z,.091,h+.154,.088,iron)
    b.box(u,60.169,z,.467,.353,.585,tin)
    b.box(u,60+h,z,.2,.167,.201,timber)
    s.ctx.box(s.r.x+u,60+h/2,s.r.z+z,.139,h,.139)
    shadow(s,u,60,z,1.089,1.136)
  }
  for(let i=0;i<6;i++)b.beam(curve(x+1.332*i),curve(x+1.332*(i+1)),.024,.024,iron)
  for(const [p,width,length,dye] of layout) {
    const path=u=>curve(x+p+u*width)
    yardage(s,path,length,dye)
  }
}

// Galvanised dye vats with vent pipes, wheel valves and drain runnels.
function vats(s) {
  const {b}=s
  for(const x of [-6.979,-4.692]) {
    const z=-6.513,y=60
    b.rod([x,y,z],[x,y+1.406,z],.783,mint,12,.853)
    b.rod([x,y+1.385,z],[x,y+1.503,z],.884,tin,12)
    b.rod([x,y+1.503,z],[x,y+1.71,z],.837,iron,12,.194,false)
    b.rod([x,y+1.67,z],[x,y+2.873,z],.134,tin,7,.128)
    b.rod([x,y+2.857,z],[x,y+3.015,z],.29,iron,7,.134)
    solid(s,x,z,1.668,1.668,y,y+1.58,{r:.834})
    s.ctx.disc(s.r.x+x,y+2.23,s.r.z+z,.159,1.444)
    shadow(s,x,y,z,2.535,2.61)
    s.kit.detail(g=>{
      for(const t of [y+.151,y+.947])g.rod([x,t,z],[x,t+.048,z],.861,iron,12,undefined,false)
      g.rod([x,y+.462,z+.719],[x,y+.462,z+1.113],.076,brass,6)
      g.rod([x,y+.462,z+1.113],[x,y+.462,z+1.152],.169,rose,6)
      g.rod([x,y+.462,z+1.143],[x,y+.462,z+1.181],.064,brass,6)
    })
  }
  b.box(-4.356,60.321,-6.621,7.047,.201,.227,iron)
  b.box(-1.118,60.417,-6.607,.513,.748,.629,tin)
  b.box(-4.996,60.04,-4.995,5.74,.086,.314,iron)
}

export function drying(s) {
  line(s,-8.348,6.75,2.752,[[.208,1.679,1.955,1],[2.153,.674,1.358,1],[3.016,1.074,1.553,3],[5.134,1.705,2.114,2]])
  line(s,-8.348,3.826,2.314,[[.482,.859,1.437,0],[1.604,1.342,1.693,2],[5.073,1.107,1.674,0],[6.415,1.021,1.312,1]])
  vats(s)
  bench(s,6.281,60,2.163,2.194,0)
  trough(s,8.812,60,2.772,.551,2.397,147,2)
  const {b}=s
  // The trestle table is loaded from one end. The colours on each bolt
  // match the yardage held on the two drying lines.
  b.box(6.119,60.795,3.428,2.943,.141,1.063,timber)
  for(const x of [5,7.212])for(const k of pair) {
    b.beam([x,60.008,3.428+k*.493],[x,60.793,3.428-k*.357],.126,.104,oak)
  }
  solid(s,6.119,3.428,2.943,1.063,60,60.969,{tag:'bench',grip:false})
  shadow(s,6.119,60,3.428,3.54,2.18)
  s.kit.detail(g=>{
    for(let i=0;i<4;i++) {
      const x=6.982+.046*(i%2)
      g.box(x,60.89+.064*i,3.443,.685,.067,.793,{kind:'cloth',color:baths[i][2]},.041*i)
    }
    for(let i=0;i<2;i++) {
      const z=3.351+.27*i
      g.rod([4.722,60.989,z],[6.36,60.989,z],.121,{kind:'cloth',color:baths[i][1]},7)
    }
    g.box(5.525,60.876,3.067,1.572,.027,.087,tea)
  })
}

// A little propagation house made from salvaged shop windows. Its ridge
// follows the long side of the terrace and repeats the blue zinc above.
function greenhouse(s,y) {
  const {b}=s
  const x=-3.481,z=10.447,w=3.241,d=4.926
  const eave=y+2.356,ridge=eave+.986
  section(s,{x,z,w,d},y,eave,mint,side=>{
    const {f,width}=side
    const n=f.nx?3:2
    const pitch=(width-.091)/n
    if(f.nz===1) {
      door(b,0,y,1.32,mint)
      for(const k of pair)pane(side,k*1.148,y+.22,.643,1.972,'home',237+k,'soft')
    }
    else for(let j=0;j<n;j++) {
      const u=(j-(n-1)*.5)*pitch
      pane(side,u,y+.218,pitch-.044,2.041,'steel',265+j,f.nx<0&&j===0?'bright':'soft')
    }
    b.box(0,y+.206,0,width,.156,.187,iron)
    for(let j=0;j<=n;j++) {
      if(f.nz===1&&j===1)continue
      b.box((j-n/2)*pitch,y+1.215,0,.093,2.428,.207,mint)
    }
    if(f.nz!==0) {
      b.tri([-width*.5,eave,0],[width*.5,eave,0],[0,ridge,0],iron)
      b.tri([-width*.43,eave+.11,.047],[width*.43,eave+.11,.047],[0,ridge-.064,.047],tin)
      b.box(0,eave+.506,.075,.121,.904,.076,mint)
    }
    b.box(0,eave,.026,width+.246,.141,.176,mint)
  })
  b.box(x,ridge,z,.173,.162,d+.398,tin)
  for(const k of pair) {
    const side=x+w*.5*k
    for(let i=0;i<=8;i++) {
      const front=z+d/2-i*d/8
      b.beam([side,eave,front],[x,ridge,front],.088,.105,mint)
      if(i===8)continue
      const a=[side,eave,front],p=[x,ridge,front],c=[side,eave,front-d/8],q=[x,ridge,front-d/8]
      const color={kind:'glass',color:i%3?0x69818b:0x4c6878,glow:.39}
      if(k>0)b.quad(p,a,c,q,color)
      else b.quad(a,p,q,c,color)
    }
  }
  solid(s,x,z,w*.7,d,eave,ridge-.246)
  shadow(s,x,y,z,w+.91,d+1.06)
}

function vines(s,x,y,z) {
  const {b}=s
  const rand=rng(735)
  for(const u of pair) {
    b.box(x+u*1.239,y+1.125,z,.081,2.25,.081,timber)
    b.box(x+u*1.239,y+1.165,z,.121,.056,.144,mint)
  }
  for(let j=0;j<3;j++)b.box(x,y+1.149+.459*j,z,2.678,.069,.087,oak)
  for(let i=0;i<4;i++) {
    const u=x+(i-1.5)*.713
    b.beam([u-.084,y+.68,z],[u+.079,y+2.131,z],.036,.037,oak)
    for(let j=0;j<(i%2?1:2);j++)foliage(s,rand,u,y+.889+j*.477,z,.402,.694,.303,garden[i===2?1:2])
    s.kit.detail(g=>{
      for(let j=0;j<3;j++)g.sphere(u-.185+j*.149,y+1.188+(j%2)*.163,z+.242,.077,.09,.083,rose,4,2)
    })
  }
}

export function allotment(s) {
  const y=43.95
  greenhouse(s,y)
  trough(s,3.346,y,13.586,3.301,.777,52,2)
  vines(s,3.341,y,13.666)
  trough(s,3.722,y,11.65,2.543,.762,321,0)
  trough(s,3.311,y,8.326,3.316,.73,360,1)
  bench(s,4.924,y,9.976,1.673,-Math.PI*.5)
  // Spare pots and a long-spouted watering can beside the door.
  for(let j=0;j<3;j++) {
    const x=-1.269,z=8.368+.491*j
    s.kit.detail(g=>{
      g.rod([x,y,z],[x,y+.453,z],.149,timber,6,.204)
      g.rod([x,y+.391,z],[x,y+.46,z],.233,oak,6)
      g.rod([x,y+.457,z],[x,y+.472,z],.187,iron,6)
    })
    shadow(s,x,y,z,.826,.711)
  }
  s.kit.detail(g=>{
    const x=1.517,z=9.223
    g.rod([x,y,z],[x,y+.341,z],.189,mint,8)
    g.beam([x,y+.073,z+.083],[x+.096,y+.392,z+.51],.087,.057,tin)
    g.line([[x,y+.34,z-.12],[x,y+.509,z-.136],[x,y+.509,z+.178],[x,y+.328,z+.154]],.02,iron,4)
  })
}
