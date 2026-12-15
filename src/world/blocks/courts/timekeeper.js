import {FrontSide} from 'three'
import {Batch} from '../../batch.js'
import {poster} from './timekeeper/poster.js'
import {paving} from './timekeeper/paving.js'

const ink={color:0x211d34,kind:'iron'}
const brass={color:0xe5a552,kind:'zinc'}
const petrel={color:0x337171,kind:'paint'}
const plum={color:0x58334b,kind:'paint'}
const stone={color:0xc18c6a,kind:'stone'}
const iron={color:0x534254,kind:'iron'}
const lamp={color:0xffc067,kind:'glass',glow:1.52}
const neon={color:0x68f2e4,kind:'light',glow:1.26}
const coral={color:0xff5741,kind:'light',glow:1.28}
const both=[-1,1]

// Positive Z faces out of each shop. All fittings stay shallow at shoulder
// height so the old passages can keep their full width for the camera.
function panel(b,x,y,z,w,h,c,uv) {
  const l=x-w*.5,r=x+w*.5,a=y-h*.5,t=y+h*.5
  b.quad([l,a,z],[r,a,z],[r,t,z],[l,t,z],c,uv)
}

function lobby({b,art,tiles},x,n,trim=petrel) {
  panel(b,x,1.31,.076,1.68,2.62,ink)
  panel(art,x,1.29,.09,1.45,2.51,{kind:'paint',glow:n<5?.5:.16},tiles.doors[n])
  for(const s of both) {
    b.box(x+s*.793,1.31,.069,.139,2.62,.187,trim)
    panel(b,x+s*.746,1.41,.17,.023,2.33,brass)
    b.box(x+s*.733,.092,.119,.246,.184,.23,iron)
  }
  b.box(x,2.617,.091,1.89,.18,.23,trim)
  b.box(x,.046,.081,1.523,.067,.25,stone)
  b.box(x+.949,1.41,.079,.146,.314,.15,ink)
  panel(b,x+.949,1.46,.16,.111,.087,brass)
  panel(b,x+.949,1.37,.16,.044,.034,lamp)
}

function window(q,x,w,n,light=.65,y=.76,h=1.86) {
  const {b,art,tiles}=q
  panel(b,x,y+h/2,.077,w+.28,h+.25,ink)
  panel(art,x,y+h/2,.094,w,h,{kind:'glass',glow:light},tiles.glass[n])
  for(const side of both) {
    b.box(x+side*(w*.5+.062),y+h/2,.105,.106,h+.162,.129,iron)
    panel(b,x+side*(w*.5+.031),y+h/2,.173,.025,h,stone)
  }
  const count=Math.round(w/1.27)
  for(let j=1;j<count;j++)b.box(x+w*(j/count-.5),y+h/2,.118,.075,h,.08,ink)
  b.box(x,y+.82*h,.117,w,.079,.082,ink)
  b.box(x,y-.088,.107,w+.422,.167,.26,stone)
  panel(b,x,y-.152,.242,w+.368,.039,plum)
  b.box(x,y+h+.142,.056,w+.48,.19,.198,iron)
}

function shutter({b,art,tiles},x,w,n) {
  for(const s of both) {
    b.box(x+s*w*.5,1.62,.085,.165,3.24,.176,ink)
    panel(b,x+s*(w*.5-.045),1.59,.18,.047,3.14,stone)
    b.box(x+s*(w*.5+.11),.46,.081,.194,.92,.193,petrel)
    panel(b,x+s*(w*.5+.11),.81,.186,.19,.057,brass)
  }
  panel(art,x,1.64,.082,w-.155,3.28,{kind:'zinc',glow:n===4?.46:.13},tiles.grilles[n])
  b.box(x,3.325,.128,w+.49,.263,.294,petrel)
  panel(b,x,3.272,.283,w+.475,.049,stone)
  b.box(x,.09,.097,w-.2,.084,.11,iron)
}

function lampBox(b,x,y,width) {
  b.box(x,y+.07,.178,width+.122,.135,.396,iron)
  b.box(x,y-.019,.287,width,.074,.126,lamp)
  for(const s of both)b.box(x+s*.466*width,y-.02,.305,.042,.091,.142,ink)
}

function pipe(b,x,h) {
  b.rod([x,.095,.132],[x,h,.132],.068,petrel,6,.068,false)
  for(const y of [.375,2.205,h-.38]){
    b.box(x,y,.067,.265,.119,.166,ink)
    b.box(x,y,.158,.161,.089,.131,brass)
  }
  b.beam([x,.38,.132],[x,.14,.283],.155,.145,iron)
}

function papers({b,art,tiles},x,n) {
  panel(b,x,1.695,.072,1.64,1.765,plum)
  panel(art,x,1.744,.087,1.45,1.54,{kind:'paper',glow:.12},tiles.cards[3])
  panel(art,x-.269,1.844,.111,.705,1.134,{kind:'paper',glow:.28},tiles.cards[n])
  b.box(x,2.607,.078,1.82,.104,.226,iron)
  for(const s of both)b.box(x+s*.788,1.72,.054,.068,1.716,.14,brass)
}

function dial({b,print,uv},x,y,r,z,material) {
  b.rod([x,y,z-.133],[x,y,z],r,material,20,r,false)
  panel(print,x,y,z+.013,r*2,r*2,{kind:'paint',glow:.75},uv.dial)
}

// The old carriage works. Tonight's band has pasted over its street end.
// The performance entrance is round the corner, in line with the tower.
function marquee(q) {
  const {b,print,uv}=q
  panel(print,0,2.374,.064,8.82,3.779,{kind:'brick',glow:.39},uv.jazz)
  for(const s of both) {
    pipe(b,s*5.48,4.92)
    for(let k=0;k<3;k++)panel(b,s*(4.33+.105*k),2.315,.057,.055,2.51-.35*k,k===1?brass:petrel)
    lampBox(b,s*2.68,4.33,1.46)
    b.beam([s*2.68,4.645,.077],[s*2.68,4.376,.331],.068,.058,iron)
  }
  b.box(0,.357,.078,10.417,.157,.214,petrel)
  panel(b,0,.384,.191,10.27,.031,brass)
}

function club(q) {
  const {b,print,uv}=q
  lobby(q,2.59,1,plum)
  papers(q,4.924,1)
  b.box(2.59,3.057,.139,3.087,.647,.312,plum)
  panel(print,2.59,3.056,.308,2.611,.539,{kind:'paint',glow:1.13},uv.door)
  for(const y of [2.758,3.356])b.box(2.59,y,.305,3.09,.037,.081,coral)
  for(const x of [1.163,4.017])for(let i=0;i<4;i++)panel(b,x,2.832+.148*i,.323,.079,.078,lamp)
  for(let i=0;i<6;i++) {
    const x=6.5+i*.236
    panel(b,x,1.882,.074,.115,2.68-.2*i,petrel)
    panel(b,x,2.24,.087,.047,1.88-.21*i,i%3?brass:coral)
  }
  shutter(q,10.568,3.88,2)
  pipe(b,13.296,4.07)
  panel(print,17.48,2.475,.086,7.388,1.488,{kind:'brick',glow:.235},uv.ghost)
  for(const x of [15.516,19.455]) {
    panel(b,x,.815,.077,2.48,.839,ink)
    for(let j=0;j<7;j++)panel(b,x,.575+j*.094,.111,2.33,.039,iron)
    b.box(x,1.279,.067,2.674,.122,.246,stone)
  }
  for(const y of [3.653,3.761])b.box(14.572,y,.076,14.31,.042,.078,iron)
  for(const x of [7.65,13.411,19.4,21.41])b.box(x,3.716,.106,.091,.322,.115,brass)
}

function horologist(q) {
  const {b,print,uv}=q
  window(q,23.681,3.921,12,.84)
  lobby(q,27.046,3)
  window(q,30.572,4.13,10,.64)
  b.box(28.697,3.197,.151,8.932,.9,.333,petrel)
  b.box(28.697,3.165,.302,8.685,.714,.079,ink)
  panel(print,28.906,3.167,.355,6.505,.612,{kind:'paint',glow:1.12},uv.repairs)
  for(const y of [2.802,3.584])b.box(28.698,y,.347,8.961,.041,.066,neon)
  dial(q,23.68,3.293,.938,.369,brass)
  pipe(b,33.472,4.178)
  shutter(q,36.624,4.342,4)
  papers(q,40.024,2)
  lampBox(b,36.62,3.696,1.85)
  // A double-sided clock above the door catches both approaches.
  for(const s of both){
    print.push(26.998,3.512,.935,s*Math.PI*.5)
    panel(print,0,0,.099,.958,.958,{kind:'glass',glow:.99},uv.dial)
    print.pop()
  }
  b.rod([26.907,3.512,.935],[27.089,3.512,.935],.472,brass,16,.472,false)
  b.box(27,4.011,.697,.101,.075,1.468,ink)
  b.beam([27,4.21,.11],[27,4.041,.646],.067,.067,iron)
}

function keepTime(q) {
  const {b,art,tiles}=q
  pipe(b,-7.346,4.126)
  shutter(q,-4.264,4.582,5)
  lampBox(b,-4.27,3.7,1.27)
  lobby(q,-.372,6)
  window(q,3.542,4.578,10,.672)
  panel(art,3.542,3.342,.12,4.76,.75,{kind:'paint',glow:.62},tiles.signs[14])
  b.box(3.525,3.784,.094,5.077,.087,.219,brass)
  papers(q,6.959,1)
}

function planter(b,x) {
  b.box(x,.694,.188,1.61,.249,.292,plum)
  b.box(x,.812,.202,1.68,.047,.314,brass)
  const berry={kind:'leaf',color:0xff613c,glow:.26}
  for(let j=-5;j<=5;j++) {
    const u=x+j*.135,h=.98+Math.sin(13.45*j)*.131
    const leaf={kind:'leaf',color:j%2?0x519572:0x9baf58}
    b.tri([u-.021,.832,.276],[u+.155,h+.073,.145],[u-.086,h,.155],leaf)
    b.tri([u+.033,.833,.267],[u-.011,h,.32],[u-.142,h+.046,.216],leaf)
    if(j%3) {
      b.tri([u-.079,h,.331],[u+.095,h+.037,.308],[u-.034,h+.112,.289],berry)
      b.tri([u-.064,h+.093,.338],[u+.023,h-.015,.334],[u+.051,h+.128,.321],berry)
    }
  }
}

// The band books the old stage on Saturday nights. Strings of bunting
// pick out its entrance above the service trucks and the lit-up press.
function bunting({b}) {
  const flags=[0xe6ab56,0x389599,0xd45543,0xeec698]
  for(const [x,z,d,n] of [[-59.5,81.08,5.52,10],[-73.6,81.08,5.52,9],
      [-86.5,83.21,3.39,6],[-45.81,60.51,9.79,14]]) {
    const p=i=>[x-.24*i/n,4.69-.942*Math.sin(Math.PI*i/n),z+d*i/n]
    for(let i=0;i<n;i++) {
      const a=p(i),c=p(i+1)
      b.rod(a,c,.021,ink,4,.021,false)
      const [u,h,v]=p(i+.5)
      if(i%4===1){
        b.rod([u,h,v],[u,h-.129,v],.072,lamp,4,.052,false)
      }else{
        const k=[u-.09,h-.439-.13*Math.cos(i+1),v+.037]
        const cloth={kind:'cloth',color:flags[(i+n)%4],glow:.18}
        const l=p(i+.127),r=p(i+.874)
        b.tri(l,r,k,cloth)
        b.tri(r,l,k,cloth)
      }
    }
  }
}

// The cut between Small Hours and the Ledger is one metre wide.
// Set the cellar sashes and grilles flush with the two existing walls.
function cut({b,art,tiles},side) {
  for(let i=-2;i<=2;i++) {
    const x=i*3.19
    const high=side===1 ? i%2!==0 : i%2===0
    if(high) {
      panel(b,x,1.72,.034,1.34,1.75,ink)
      panel(art,x,1.72,.051,1.19,1.64,{kind:'glass',glow:i===-1?.67:.366},tiles.sashes[(3+i+side)%4])
      panel(b,x,.849,.062,1.479,.107,stone)
    } else {
      panel(b,x,1.17,.038,2.15,1.089,ink)
      for(let j=0;j<7;j++)panel(b,x,.76+j*.128,.048,2.02,.072,iron)
      panel(b,x,1.76,.051,2.27,.116,petrel)
    }
  }
  for(const y of [2.976,3.132])panel(b,0,y,.072,15.84,.061,brass)
}

function records(q) {
  const {b}=q
  for(const s of both)window(q,s*3.58,2.61,s===1?10:3,s===1?.65:.744)
  lobby(q,0,4,iron)
  planter(b,-3.58)
  planter(b,3.58)
  dial(q,0,3.372,.577,.184,petrel)
  for(const s of both) {
    b.box(s*1.066,3.34,.073,.849,.24,.199,brass)
    for(let j=0;j<3;j++)panel(b,s*(2.75+j*.21),3.34+.09*j,.034,2.27-.3*j,.045,petrel)
  }
}

function delivery(q) {
  const {b}=q
  papers(q,-3.634,2)
  lobby(q,0,7)
  lampBox(b,0,2.916,1.37)
  window(q,3.584,2.34,12,.543)
}

function cafe(q) {
  const {b}=q
  window(q,-3.213,3.658,5,.864)
  lobby(q,.077,0,plum)
  planter(b,-3.581)
  papers(q,1.987,0)
  pipe(b,4.57,4.011)
  for(let j=0;j<9;j++) {
    const x=(j-4)*.54-1.535
    const c=j%2?plum:stone
    const a=[x-.27,3.36,.065],d=[x+.27,3.36,.065]
    const e=[x+.27,2.957,.77],f=[x-.27,2.957,.77]
    b.quad(a,f,e,d,c)
    b.quad(d,e,f,a,c)
    panel(b,x,2.886,.77,.54,.144,c)
  }
}

export function timekeeper(b,list,parts,kit,ctx) {
  const print=new Batch(),uv=poster(ctx.low)
  const q={b,print,uv,art:kit.art,tiles:kit.storefronts.tiles}
  function group(x,z,yaw,draw) {
    for(const layer of [b,print,kit.art])layer.push(x,-19.2,z,yaw)
    draw(q)
    for(const layer of [b,print,kit.art])layer.pop()
    parts.push(b.indexCount)
  }
  const half=Math.PI/2
  const car=list.find(r=>r.id==='Horse car')
  const east=car.x+car.w/2,north=car.z-car.d/2
  group(east,car.z,half,marquee)
  group(east,north,Math.PI,club)
  group(east,north,Math.PI,horologist)
  group(car.x-car.w/2,car.z,-half,q=>{
    shutter(q,-2.278,4.948,1)
    window(q,3.646,3.092,8,.607)
    lampBox(b,3.646,3.04,1.27)
    papers(q,1.185,2)
  })
  group(-90,63,0,q=>cut(q,1))
  group(-90,64,Math.PI,q=>cut(q,-1))
  group(-90,83.2,0,keepTime)
  group(-82,73.6,half,q=>{
    window(q,-6.316,4.626,3,.677)
    lobby(q,-2.388,6)
    lampBox(b,-2.388,2.963,1.36)
    window(q,1.418,4.266,12,.67)
    pipe(b,4.31,4.126)
    shutter(q,6.92,3.641,3)
  })
  group(-47.5,87,0,records)
  group(-47.5,70.3,Math.PI,delivery)
  group(-47.5,60.5,0,cafe)
  group(-53,78.65,-half,q=>{
    for(let j=0;j<5;j++) {
      const x=(j-2)*3.34
      if(j===1)lobby(q,x,7)
      else if(j===3)papers(q,x,1)
      else window(q,x,2.187,j===0?3:j===4?4:10,j===4?.71:.43)
    }
  })
  group(0,0,0,paving)
  group(0,0,0,bunting)
  ctx.light(-54.67,-15.45,92.64,6.49,0xff935d,1.64)
  ctx.light(-80.64,-16.131,85.42,5.48,0x64d4df,1.307)
  ctx.light(-51.49,-16.727,61.45,4.58,0xff9a59,1.08)
  kit.watch(print.build(ctx,{name:'The Midnight Five',map:uv.map,side:FrontSide,shadow:false,alphaTest:.44}),[[122,0]])
}
