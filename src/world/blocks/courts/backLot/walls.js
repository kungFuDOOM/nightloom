import {asphalt} from '../../../street/map.js'
import {mural} from './paint.js'
import {apron} from './paving.js'

const iron={kind:'iron',color:0x242038}
const zinc={kind:'zinc',color:0x88818b}
const clay={kind:'stone',color:0xa47262}
const lamp={color:0xffce85,glow:1.46}
const rim={color:0xffdfad,kind:'paint'}

function plate(b,x,y,z,w,h,style,uv) {
  const l=x-w/2,r=x+w/2
  b.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],style,uv)
}

// Return the four edges to the wall. Even close to a jamb one can see
// the reveal of the plate glass or the dark side of a roller housing.
function lip(b,x,y,w,h,d,c) {
  const a=x-w/2,e=x+w/2,t=y+h
  plate(b,x,y,d,w,h,c)
  b.quad([a,y,0],[a,y,d],[a,t,d],[a,t,0],iron)
  b.quad([e,y,d],[e,y,0],[e,t,0],[e,t,d],iron)
  b.quad([a,t,d],[e,t,d],[e,t,0],[a,t,0],c)
  b.quad([a,y,0],[e,y,0],[e,y,d],[a,y,d],iron)
}

function service({b,art,tiles,bright,accent,rand},x,w) {
  const u=x-.31
  lip(b,u,.63,.864,1.227,.167,zinc)
  plate(b,u,.691,.18,.768,1.096,iron)
  for(let i=0;i<2;i++) {
    const a=u+(i-.5)*.39
    plate(b,a,.73,.19,.35,1.03,i ? 0x656275 : 0x686e7a)
    for(let j=0;j<4;j++)plate(b,a,.836+.057*j,.198,.232,.028,iron)
    const t=i ? bright : accent
    plate(b,a,1.43,.203,.225,.117,t)
    plate(b,a+.029,1.467,.212,.11,.031,iron)
    const k=u+i*.21
    plate(b,k,0,.116,.077,.63,iron)
    plate(b,k-.015,0,.126,.022,.63,zinc)
  }
  const end=x+w*.39
  for(let j=0;j<2;j++) {
    const k=u+j*.14,h=2.67+j*.14
    b.rod([k,1.85,.11],[k,h,.11],.036,iron,4,.036,false)
    b.rod([k,h,.11],[end,h,.11],.041,j ? zinc : iron,4,.041,false)
  }
  lip(b,end,2.533,.237,.453,.159,iron)
  plate(b,end,2.743,.172,.134,.061,bright)
  plate(art,x+.653,.988,.093,.532,.964,{glow:.138},tiles.cards[rand()>.44 ? 2 : 3])
}

function sheets({b,art,tiles,rand,accent},x,w) {
  const n=Math.max(2,Math.min(5,Math.floor(w/.67)))
  const width=n*.56+.27
  lip(b,x,.678,width,1.72,.097,0x493040)
  plate(b,x,.73,.107,width-.09,1.62,0x89635e)
  for(let i=0;i<n;i++) {
    const a=x+(i-(n-1)/2)*.56,h=1.14+rand()*.26,y=.86+rand()*.13
    plate(art,a,y,.121+i*.009,.624,h,{glow:.21},tiles.cards[i===1 ? 1 : 3])
    if(i%2===0)plate(b,a+.093,y+.019,.18,.13,.047,accent)
  }
}

function door(q,f,x,w,i) {
  const {b,art,tiles,bright,enamel,rand}=q
  const home=f.r.use==='home', index=home ? 3+(i+f.i)%3 : (i+f.i)%2 ? 6 : 1
  const width=Math.min(w-.64,home ? 1.52 : 1.39)
  const h=home ? 2.74 : 2.58
  plate(b,x,0,.128,width+.283,h+.19,iron)
  plate(art,x,.042,.143,width,h,{glow:home ? .79 : .67},tiles.doors[index])
  for(const side of [-1,1]) {
    const u=x+side*(width*.5+.073)
    lip(b,u,0,.136,h+.11,.179,home ? clay : enamel)
    plate(b,u,.152,.192,.029,h-.114,home ? rim : bright)
  }
  lip(b,x,h+.104,width+.539,.19,.231,enamel)
  plate(b,x,h+.235,.244,width+.39,.028,bright)
  plate(b,x,h+.104,.238,width*.466,.069,lamp)
  lip(b,x,0,width+.344,.071,.224,zinc)
  if(w>2.62) {
    const a=x+width/2+.34
    lip(b,a,1.079,.246,.401,.153,iron)
    for(let j=0;j<4;j++)plate(b,a,1.115+j*.08,.164,.16,.038,j===3 ? lamp : zinc)
  }
  if(rand()<.6 && w>2.95)plate(art,x-width/2-.421,1.3,.042,.38,.676,{glow:.22},tiles.cards[3])
}

function windows(q,f,x,w,i) {
  const {b,art,tiles,rand,enamel}=q
  const housing=f.r.use==='home'
  const high=!housing && i%2===0
  const n=housing && w>3.45 ? 2 : 1
  for(let j=0;j<n;j++) {
    const a=x+(.5+j-n*.5)*w/n
    const width=Math.min(w/n-.493,housing ? 1.426 : 3.58)
    const y=high ? 1.66 : .874,h=high ? 1.163 : 1.966
    const light=rand()>.57
    plate(b,a,y,.078,width+.181,h+.107,iron)
    plate(art,a,y+.042,.081,width,h,{glow:light ? .815 : .255},tiles.sashes[housing ? (i+j)%3 : 3])
    lip(b,a,y-.115,width+.312,.16,.185,housing ? clay : enamel)
    plate(b,a,y+h,.114,width+.161,.075,zinc)
    if(!high&&j===0&&(q.name==='bloom'||housing&&(i+f.i)%3===0))
      tray(q,a,y,Math.min(1.834,width))
    if(high) {
      plate(b,a,.373,.089,width,.398,iron)
      for(let k=0;k<4;k++)plate(b,a,.402+k*.094,.102,width-.173,.051,zinc)
    }
  }
}

function shutter({b,art,tiles,enamel,bright,rand},x,w,freight) {
  const d=w-.49
  const id=freight ? (rand()<.41 ? 5 : 4) : (rand()<.5 ? 2 : 7)
  const h=freight ? 3.32 : 2.883
  plate(b,x,.012,.106,d+.23,h,iron)
  plate(art,x,.022,.114,d,h-.023,{glow:id===4 ? .55 : .21,color:freight ? 0xffe0d5 : 0xd7e6ff},tiles.grilles[id])
  lip(b,x,h,d+.378,.241,.219,enamel)
  plate(b,x,h+.039,.233,d+.366,.041,bright)
  for(const side of [-1,1]) {
    const a=x+side*(d/2+.057)
    lip(b,a,0,.112,h,.174,zinc)
    plate(b,a,.179,.189,.116,.791,iron)
    if(freight)for(let i=0;i<3;i++)plate(b,a,.223+.238*i,.197,.116,.115,bright)
  }
}

function shop(q,f,x,w) {
  const {b,art,tiles,enamel,bright,accent,display,sign,ctx}=q
  const width=Math.min(w-.317,5.86)
  lip(b,x,.11,width,3.55,.094,enamel)
  plate(art,x,.632,.107,width-.24,2.148,{glow:1.057},tiles.glass[display])
  lip(b,x,.5,width+.053,.138,.21,iron)
  plate(b,x,.594,.218,width+.051,.036,bright)
  plate(art,x,.154,.109,width-.169,.313,{glow:.27},tiles.bands[sign<0 ? 6 : 5])
  lip(b,x,2.792,width+.09,.863,.175,iron)
  let heading=sign<0 ? tiles.bands[0] : tiles.signs[sign]
  if(sign===4) {
    // Use just the flower shop's trade lettering on this back entrance.
    const [[l,v],[r],,[,t]]=heading,a=l+.511*(r-l),e=l+.856*(r-l)
    heading=[[a,v],[e,v],[e,t],[a,t]]
  }
  plate(art,x,2.841,.187,width-.026,.764,{glow:.775},heading)
  for(const a of [-1,1]) {
    const u=x+a*width*.49
    lip(b,u,.618,.121,2.169,.164,enamel)
    plate(b,u,.67,.175,.025,2.038,accent)
  }
  lip(b,x,3.652,width+.18,.081,.225,bright)
  lip(b,x,2.756,width*.81,.049,.203,lamp)
  ctx.light(f.x+x*f.side,asphalt+2.202,f.z+f.side*.83,5.73,0xffad64,1.48)
}

function leader({b,bright},x,h) {
  // Low straps and the bent toe of a rain leader, with a rust trail.
  plate(b,x+.046,.013,.079,.274,h-.174,0x4a313f)
  b.rod([x,.18,.137],[x,h,.137],.074,iron,6,.074,false)
  plate(b,x-.021,.205,.217,.03,h-.298,0xa97061)
  for(let y=.375;y<h-.22;y+=3.724) {
    plate(b,x,y,.224,.191,.095,zinc)
    plate(b,x,y+.072,.233,.169,.023,bright)
  }
  plate(b,x,h-.185,.224,.233,.194,zinc)
  b.rod([x,.205,.137],[x,.103,.195],.075,iron,5,.071)
}

export function frontage(q,f,score) {
  const {b,art,tiles,rand,bright,enamel,accent}=q
  const weight={F:5,G:4.63,S:5.65,D:3.32,M:5.87,U:2.941,W:4.21,V:5.87,N:5.87,P:2.62,'.':2.43}
  const bays=[...score]
  const pitch=(f.w-1.322)/bays.reduce((n,c)=>n+weight[c],0)
  const left=-f.w/2+.661
  const color=f.i%2 ? enamel : 0x544456
  const height=f.i%3===0 ? .898 : .554
  // Offset the rubbed dado past the shell's plain base strip.
  lip(b,0,0,f.w-.133,height,.076,color)
  plate(b,0,height-.103,.087,f.w-.15,.06,f.i%2 ? bright : zinc)
  for(let k=0;k<12;k++) {
    const x=(rand()-.5)*(f.w-.72),y=rand()*.161+.017
    b.tri([x,y,.092],[x+.08+rand()*.245,y,.092],[x-.017,y+.021+rand()*.126,.092],k%3 ? iron : clay)
  }
  let start=left
  for(const [i,c] of bays.entries()) {
    const w=pitch*weight[c],x=start+w/2
    if(c==='S')shop(q,f,x,w)
    if(c==='V')vent(q,x,w)
    if(c==='N')bay(q,x,w)
    if(c==='M')mural(q,x,1.993,w-.151)
    if(c==='U')service(q,x,w)
    if(c==='P')sheets(q,x,w)
    if(c==='G'||c==='F')shutter(q,x,w,c==='F')
    if(c==='W')windows(q,f,x,w,i)
    if(c==='D')door(q,f,x,w,i)
    start+=w
  }
  if(!f.r.tower||f.i%2)leader(q,left-.316,f.r.tower ? 4.244 : f.r.top-asphalt-.413)
  if(!f.r.tower) {
    lip(b,0,4.024,f.w-.416,.135,.186,iron)
    plate(b,0,4.129,.195,f.w-.423,.026,accent)
  }
  if(score.includes('F'))plate(art,-left+.281,1.413,.087,.427,.776,{glow:.31},tiles.cards[2])
  if(q.name!=='tug'||f.i%2)clips(q,f)
  apron(q,f,score)
}

export function returnWall(q,d,i,edge) {
  const {b,art,tiles,enamel,bright}=q
  const paint=(q.name==='tug'&&i===0)||q.name==='fruit'||(q.name==='loaf'&&i===2)
  if(paint&&d>3.6)mural(q,0,2.014,d-.75)
  else if(q.name==='wash'&&i===1)laundry(q,d,edge)
  else if(d>4.3)vent(q,0,d-.5)
  else if(d>2.91)bay(q,0,d-.5,true)
  else {
    lip(b,0,.582,d*.538,2.196,.132,enamel)
    plate(art,0,.723,.144,d*.47,1.846,{glow:.37},tiles.cards[3])
    plate(b,0,2.683,.148,d*.477,.062,bright)
  }
}

function laundry({b,accent,bright,rand},w,edge) {
  const a=(w-1.04)/2
  const sag=x=>3.275-.369*(1-x*x/(a*a))
  for(let j=0;j<8;j++) {
    const u=a*(j/4-1),v=u+a/4
    b.quad([u,sag(u),.109],[v,sag(v),.109],[v,sag(v)+.044,.109],[u,sag(u)+.044,.109],iron)
  }
  for(const u of [-a,a])lip(b,u,sag(u)-.163,.117,.286,.156,zinc)
  for(let j=-2;j<=2;j++) {
    const x=(j+edge*.11)*a*.341,h=.647+rand()*.571,w=a*.154
    const c=[rim,accent,zinc,bright,rim][j*edge+2]
    for(let k=0;k<4;k++) {
      const u=x-w+k*w/2,v=u+w/2,z=.12+k%2*.067,d=.187-k%2*.067
      const p=(t,y,f)=>[t+f*.062,sag(t)-f*h,y+.021*f]
      b.quad(p(u,z,1),p(v,d,1),p(v,d,0),p(u,z,0),c)
      if(j%2) b.quad(p(u,z+.009,.877),p(v,d+.009,.877),p(v,d+.009,.79),p(u,z+.009,.79),rim)
    }
    for(const a of [x-w*.817,x+w*.817])plate(b,a,sag(a)-.091,.204,.046,.162,clay)
  }
}

function vent({b,bright,enamel,art,tiles},x,w) {
  const a=x+w*.12,l=Math.min(3,w*.522)
  lip(b,a,1.277,l,1.347,.152,enamel)
  plate(b,a,1.357,.169,l-.131,1.176,iron)
  for(let k=0;k<8;k++) {
    const d=l*.461,h=1.372+.143*k
    b.quad([a-d,h,.204],[a+d,h,.204],[a+d,h+.078,.17],[a-d,h+.078,.17],zinc)
  }
  plate(b,a,1.323,.217,.079,1.204,enamel)
  lip(b,a,2.616,l+.248,.135,.219,zinc)
  const u=x-w*.291
  plate(art,u,.949,.107,.617,1.088,{glow:.168},tiles.cards[2])
  for(let i=0;i<2;i++)plate(b,u-.087+i*.167,2.307,.132,.114,.089,bright)
  for(let k=0;k<8;k++) {
    const u=a+(k%4-1.639)*.246,h=.215+(k%3)*.143
    b.tri([u,1.273-h,.109],[u+.064,1.269,.111],[u-.087,1.273,.114],0x493447)
  }
}

function bay({b,art,tiles,bright,accent},x,w,side=false) {
  // Brush-painted bay numbers and a short hazard band.
  const s=Math.min(1,w/3.59)
  for(let j=0;j<2;j++) {
    const u=x+.069-j*.069,v=1.216+j*.052,z=.098+.017*j,c=j ? rim : iron
    plate(b,u-s*.721,v,z,.321*s,1.572,c)
    plate(b,u-s*.985,v+1.288,z,.206*s,.284,c)
    for(let k=0;k<3;k++)plate(b,u+s*.301,v+.645*k,z,1.024*s,.282,c)
    for(let k=0;k<2;k++)plate(b,u+s*(k||side ? .646 : -.046),v+.282+.645*k,z,.334*s,.363,c)
  }
  plate(b,x,1.041,.108,2.604*s,.061,bright)
  plate(art,x,.623,.132,2.603*s,.372,{glow:.182},tiles.bands[6])
  for(let k=0;k<6;k++)plate(b,x+s*(.433+.048*(k%3)),1.394+k*.238,.124,.46*s,.021,accent)
}

// Leaf edges split into a dark and a sky-facing plane. One or two heads
// break the line of the glass, with tendrils drooping over the sill.
function tray({b,enamel,accent,bright,rand},x,y,w) {
  const n=Math.ceil(w/.163)
  lip(b,x,y-.015,w,.203,.217,enamel)
  plate(b,x,y+.129,.226,w+.054,.066,clay)
  for(let j=0;j<n;j++) {
    const u=x+w*((j+.5)/n-.5),h=y+.34+rand()*.258
    const t=u+rand()*.257-.128
    const a=[u,y+.198,.167],d=[t,h,.184],m=[(u+t)/2,h-.127,.228]
    const l=[u-.174,h-.096,.149],r=[u+.123,h-.073,.154]
    b.tri(a,m,l,0x2c6654).tri(l,m,d,0x569866)
    b.tri(a,r,m,0x244656).tri(m,r,d,0x6f9547)
    if(j%2) {
      const c=j%4===1 ? accent : bright
      b.tri([t-.115,h+.066,.196],[t,h-.061,.202],[t+.12,h+.023,.209],c)
      b.tri([t-.045,h-.024,.223],[t+.066,h-.02,.221],[t+.014,h+.122,.217],c)
    }
  }
  for(let i=0;i<7;i++) {
    const u=x+w*.314+.042*Math.sin(2*i),h=y+.176-i*.056
    b.tri([u-.108,h,.233],[u,h-.168,.241],[u+.078,h+.037,.235],i%2 ? 0x338766 : 0x628742)
  }
}

// Two different gauges of wire on a short run of old porcelain clips.
function wire({b,bright},l,r,h,sag) {
  for(let j=0;j<2;j++) {
    const d=.123+j*.041
    const pt=(t,k)=>[l+(r-l)*t,h+.043*j+k-(sag-j*.144)*4*t*(1-t),d]
    for(let i=0;i<9;i++) {
      const t=i/9,u=(i+1)/9,w=.046-.019*j
      b.quad(pt(t,0),pt(u,0),pt(u,w),pt(t,w),j ? 0x553446 : iron)
    }
  }
  for(const x of [l,r]) {
    lip(b,x,h-.123,.202,.309,.192,iron)
    plate(b,x,h+.006,.206,.118,.037,bright)
  }
}

function clips(q,f) {
  const left=-f.w/2+.917,end=-left
  const {b,rand,accent,bright}=q
  if(f.r.tower) {
    if(f.i!==1)wire(q,left,left+Math.min(8.45,f.w-2),3.938,.272)
    return
  }
  const h=f.r.top-asphalt-1.338
  // Hang the terminals on brick between the course and first sill.
  wire(q,left,Math.min(end,left+6+rand()*8),4.588,.311)
  // Cast iron service duct ending in a pencilled row of louvres.
  const x=end+.336
  lip(b,x,4.21,.254,h-4.21,.131,iron)
  plate(b,x,4.218,.139,.178,h-4.218,0x765464)
  for(let t=4.34;t<h-.36;t+=4.18)plate(b,x,t,.154,.315,.122,zinc)
  for(const t of [5.064,h-.62]) {
    lip(b,x,t,.754,.646,.198,zinc)
    plate(b,x,t+.064,.206,.623,.527,iron)
    for(let j=0;j<5;j++)plate(b,x,t+.116+j*.091,.216,.536,.042,j===3 ? accent : zinc)
    plate(b,x+.184,t+.014,.213,.117,.037,bright)
  }
}
