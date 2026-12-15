import {asphalt} from '../../../street/map.js'

const tar={kind:'asphalt',color:0x393544}
const iron={kind:'iron',color:0x292335}
const tin={kind:'zinc',color:0x736a70}
const chalk={kind:'paint',color:0xe3c48e}
const rust={kind:'paint',color:0xb46c41}
const slab=[0x85737a,0x795f63,0x756a76,0x686372,0x76656e].map(color=>({kind:'stone',color}))

function patch(b,x,z,w,d,h,c) {
  const a=x-w/2,e=x+w/2,s=z+d/2,n=z-d/2
  b.quad([a,h,s],[e,h,s],[e,h,n],[a,h,n],c)
}

function stripe(b,x,z,u,v,w,h,c) {
  const k=w*.5/Math.hypot(u-x,v-z),j=(z-v)*k,l=(u-x)*k
  b.quad([x+j,h,z+l],[u+j,h,v+l],[u-j,h,v-l],[x-j,h,z-l],c)
}

// Broken ends on the old guide lines. Fragments of the first coat
// survive at the edges, with the asphalt showing through the middle.
function worn(q,x,z,u,v,c,w=.116) {
  const {b,rand}=q
  const n=Math.ceil(Math.hypot(x-u,z-v)/.788)
  for(let i=0;i<n;i++) {
    const t=i/n,r=(i+1-rand()**4*.59)/n
    const a=x+(u-x)*t,d=z+(v-z)*t,e=x+(u-x)*r,f=z+(v-z)*r
    stripe(b,a,d,e,f,w*(.77+.31*rand()),.029,i%7===6 ? rust : c)
    if(rand()<.34)stripe(b,a,d,a+(e-a)*.59,d+(f-d)*.59,w*.47,.034,tar)
  }
}

function drain(b,x,z) {
  patch(b,x,z,1.181,.523,.021,iron)
  patch(b,x,z,1.116,.459,.027,tin)
  patch(b,x,z,1.059,.401,.032,iron)
  for(let k=-5;k<=5;k++)patch(b,x+k*.094,z,.046,.421,.038,tin)
  patch(b,x,z,1.084,.038,.041,tin)
}

function seam({b,rand},x,z,length) {
  for(let i=0;i<8;i++) {
    const a=x+length*(.058+rand()*.14),d=z+rand()*.52-.245
    stripe(b,x,z,a,d,.024+rand()*.046,.024,iron)
    if(i%3===0)stripe(b,x+.019,z+.018,a-.057,d+.023,.019,.028,slab[0])
    if(i===3)stripe(b,x,z,x+.027,z-.39,.023,.025,iron)
    x=a
    z=d
  }
}

export function apron(q,f,score) {
  const {b,rand,bright}=q
  const count=Math.round(f.w/(f.i%2 ? 2.19 : 3.76)),w=f.w/count
  const wide=score.includes('F')
  const d=wide ? 2.626 : f.i%2 ? 1.594 : 1.274
  patch(b,0,d/2,f.w,d,.008,tar)
  for(let i=0;i<count;i++) {
    const x=(i+.5-count/2)*w
    patch(b,x,d/2,w-.056,d-.095,.014,slab[Math.floor(rand()*slab.length)])
    patch(b,x,d-.061,w-.113,.052,.017,slab[0])
    if(i%3===1)seam(q,x-w*.422,d*.56,w*.666)
    for(let k=0;k<3;k++) {
      const a=x-w*.418+rand()*w*.783,l=rand()*.71+.17
      b.tri([a,.019,l],[a+rand()*.263,.019,l],[a+.055,.019,l-rand()*.127],k ? tar : tin)
    }
  }
  patch(b,0,.126,f.w,.252,.02,iron)
  patch(b,0,d+.074,f.w,.144,.011,tar)
  if(f.i%2===0)drain(b,f.w*.5-1.125,d-.357)
  if(wide) {
    const paint={kind:'paint',color:bright}
    const a=-f.w*.5+.628
    worn(q,a,d-.205,a+f.w*.443,d-.205,paint)
    for(let i=0;i<5;i++) {
      const x=a+.168+i*.784
      stripe(b,x,d-.314,x+1.082,.426,.165,.027,i%2 ? paint : chalk)
    }
  }
}

function ironwork(b,x,z) {
  function disc(r,h,c) {
    const p=k=>[x+r*Math.cos(k*Math.PI/8),h,z-r*Math.sin(k*Math.PI/8)]
    for(let k=1;k<15;k++)b.tri(p(0),p(k),p(k+1),c)
  }
  disc(.772,.017,tar)
  disc(.584,.023,tin)
  disc(.529,.028,iron)
  for(let i=-4;i<=4;i++) {
    const l=Math.sqrt(.24-.01*i*i)
    patch(b,x,z+i*.102,2*l,.041,.032,tin)
    patch(b,x+i*.102,z,.034,2*l,.036,tin)
  }
  disc(.174,.039,iron)
}

function freight(q,m,w) {
  const {b,bright}=q
  const paint={kind:'paint',color:bright}
  for(const a of [-1,1]) {
    const x=m+a*6
    worn(q,x-3,-w,x+3,-w,paint)
    worn(q,x-3,-w,x-3,-w+2.49,paint)
    for(let j=0;j<3;j++) {
      const k=x+.723*j
      stripe(b,k,.324,k+.434,.811,.186,.021,chalk)
      stripe(b,k,.324,k+.434,-.163,.186,.021,chalk)
    }
  }
}

function hopscotch({b,bright,accent},x) {
  for(let j=0;j<8;j++) {
    const pair=j===2||j===5
    const u=x+j*.681
    for(const z of pair ? [-.34,.34] : [0]) {
      patch(b,u,z,.664,.664,.022,j%2 ? bright : chalk)
      patch(b,u,z,.589,.589,.027,slab[3])
      if(j<7)patch(b,u,z,.102,.102,.033,accent)
    }
  }
}

// Blown sheets from the press. The headline, columns and portrait still
// read in silhouette as the page folds away from the gutter.
function papers(q,x,z,n) {
  const {b,rand}=q
  for(let k=0;k<n;k++) {
    b.push(x+k*1.284+rand()*.684,.026,z+rand()*2.331-1.21,rand()*5)
    const e=.164
    patch(b,0,0,.328,.402,0,0xc2a999)
    patch(b,0,-.142,.302,.058,.004,iron)
    patch(b,.056,-.012,.137,.144,.005,rust)
    for(let i=0;i<6;i++)patch(b,-.076,i*.044-.061,.09,.015,.006,tar)
    b.tri([-e,.008,.109],[e,.008,.199],[-e,.038,.202],0xffdfb6)
    b.pop()
  }
}

function scatter(q,x,z,petal) {
  const {b,rand,bright,accent}=q
  for(let j=0;j<45;j++) {
    const a=x+rand()*5.7,d=z+rand()**2*2.11
    const c=petal ? [0x5b914c,bright,accent,0xfbd486] : [0xd99849,0x7d5843,0xa3604a,0xffce96]
    const r=rand()*.092+.026
    b.tri([a,.03,d],[a+r,.038,d+r*.463],[a+r*1.411,.035,d-r],c[j%4])
  }
}

export function lane(q,faces,parts) {
  const {b,name,rand}=q
  const north=Math.max(...faces.slice(0,3).map(f=>f.z))
  const south=Math.min(...faces.slice(3).map(f=>f.z))
  const half=(south-north)/2
  const mid=faces[0].x-faces[0].w/2+28
  b.push(mid,asphalt,(north+south)/2)
  // A trench has been dug and filled across the old expansion seams.
  const u=rand()*7+9
  for(const x of [-u,u+2.28]) {
    b.quad([x-2.71,.012,1.77],[x+2.01,.012,1.42],[x+2.26,.012,-1.188],[x-2.33,.012,-1.573],tar)
    if(q.display%2 ? x<0 : x>0)ironwork(b,x,rand()*1.023-.474)
    seam(q,x-5,-1.427,5)
    seam(q,x-.45,1.456,4)
  }
  for(let i=-3;i<=3;i++) {
    const x=i*7.914
    const z=.78+rand()*.283
    for(const a of [-1,1]) {
      if(rand()<.28||(name==='bloom'||name==='wash')&&a<0)continue
      const d=z*a
      const tone=i%2 ? tar : slab[3]
      stripe(b,x-1.23-rand()*2,d,x+1.69+rand()*1.55,d+.132,.141+rand()*.132,.016,tone)
      stripe(b,x-3.194,d-.22,x-.425,d-.164,.053,.018,tone)
    }
    seam(q,x-1.861,.163,2.92)
  }
  if(name==='tug'||name==='fruit')freight(q,name==='tug' ? 0 : 3,half-2.61)
  else if(name==='wash')hopscotch(q,-4)
  else if(name==='ink')papers(q,-4,-.54,7)
  else if(name==='radio') {
    for(let i=0;i<3;i++) {
      const x=i*2.26-1.86
      drain(b,x,0)
      worn(q,x-.761,-.68,x+.852,-.68,chalk)
      worn(q,x-.761,.68,x+.852,.68,chalk)
    }
  } else scatter(q,-4,-1.34,name==='bloom')
  papers(q,-24.12,-1.15,q.display%3)
  papers(q,21.36,.94,1+q.display%2)
  b.pop()
  parts.push(b.indexCount)
}
