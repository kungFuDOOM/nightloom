import {FrontSide} from 'three'
import {Batch,rng} from '../../batch.js'
import {asphalt} from '../../street/map.js'
import {prints} from './indigoYard/prints.js'
import {yard} from './indigoYard/paving.js'

const iron={kind:'iron',color:0x21223a}
const pine={kind:'wood',color:0x285364}
const jade={kind:'paint',color:0x528d86}
const rust={kind:'iron',color:0xb54a35}
const bronze={kind:'iron',color:0xc88545}
const zinc={kind:'zinc',color:0x887980}
const glow={kind:'glass',color:0xffba68,glow:1.42}
const amber={kind:'glass',color:0xff8b43,glow:.83}

function face(b,x,y,z,w,h,color,uv) {
  const l=x-w/2,r=l+w
  b.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],color,uv)
}

function lamp(b,x,y) {
  b.box(x,y,.065,.58,.24,.13,iron)
  b.box(x,y+.1,.148,.69,.064,.176,jade)
  face(b,x,y-.044,.132,.476,.102,glow)
  b.box(x,y-.085,.14,.47,.034,.056,amber)
  for(const s of [-1,1])face(b,x+s*.182,y-.055,.137,.026,.146,iron)
}

function drainpipe(b,x,h) {
  b.rod([x,.094,.127],[x,h,.127],.064,iron,7)
  b.box(x,.15,.1,.184,.30,.2,pine)
  b.box(x,h-.069,.11,.262,.224,.208,iron)
  b.box(x,h+.031,.129,.316,.063,.226,zinc)
  for(let y=.437;y<h-.13;y+=2.89) {
    b.box(x,y,.108,.212,.107,.22,zinc)
    face(b,x,y-.026,.221,.203,.061,iron)
    face(b,x,y-.019,.224,.077,.031,bronze)
  }
}

// The cloth passes over a brass rail. A short return hangs behind it.
// The joining vertices are shared along each crease, down to the uneven hem.
function bolt({b,paint,uv},x,top,w,h,i,id) {
  const [[a,v],[d],[,t]]=uv.silk[id]
  const depth=.156
  const p=(j,k)=>{
    const u=j/10,f=k/3
    const crease=Math.sin(j*2.2+i*.94)
    return [x+(u-.5)*w+.038*f*Math.sin(i),
      top-h*f+f*f*(.119*(u-.4)**2+.041*crease+.088*u*Math.cos(i)),
      depth+.034+f*(.029*crease+.014*Math.sin(i+k*3+u))]
  }
  for(let j=0;j<10;j++){
    const u=a+(d-a)*j/10,r=a+(d-a)*(j+1)/10
    const start=p(j,0),end=p(j+1,0)
    const back=q=>[q[0],top+.007,depth-.029]
    const lighter=.98+.11*Math.cos(j*2.2+i*.94)
    const color={kind:'cloth',ao:lighter,glow:.115}
    b.quad(start,end,back(end),back(start),jade)
    b.quad(back(start),back(end),[end[0],top-.49,depth-.029],[start[0],top-.49,depth-.029],pine)
    for(let k=0;k<3;k++){
      const y=t+(v-t)*k/3,z=t+(v-t)*(k+1)/3
      const A=p(j,k+1),B=p(j+1,k+1),C=p(j+1,k),D=p(j,k)
      paint.quad(A,B,C,D,color,[[u,z],[r,z],[r,y],[u,y]])
      b.quad(D,C,B,A,pine)
    }
  }
  for(const s of [-1,1]) {
    const at=x+s*(w*.5-.136)
    b.box(at,top+.012,depth+.044,.043,.141,.044,bronze)
  }
}

function rack(o,x,w,top,cloth) {
  const {b}=o
  for(const s of [-1,1]){
    const a=x+s*(w/2-.064)
    b.box(a,top-.084,.064,.139,.382,.131,iron)
    b.box(a,top-.062,.142,.086,.102,.142,rust)
  }
  b.rod([x-w/2,top-.039,.156],[x+w/2,top-.039,.156],.038,bronze,6)
  for(const [i,[u,width,h,id]] of cloth.entries())bolt(o,x+u,top,width,h,i,id)
}

function flyers({b,paint,uv},x,y) {
  b.box(x,y,.081,1.54,1.017,.167,pine)
  face(b,x,y-.44,.168,1.416,.893,0x835145)
  for(const s of [-1,1])b.box(x,y+s*.47,.183,1.613,.089,.08,bronze)
  for(let i=0;i<5;i++) {
    const u=x-.666+i*.247,v=y-.401+(i%2)*.414
    face(paint,u+.216,v,.174+.004*i,.451,.37,{kind:'paper',glow:.096},uv.notices[i%3])
    b.box(u+.213,v+.358,.184,.041,.033,.041,iron)
  }
}

function workshop(o) {
  const {b,uv,paint}=o
  b.box(0,2.36,.058,20.57,3.378,.116,pine)
  b.box(0,4.13,.082,20.62,.199,.188,jade)
  b.box(0,4.227,.133,20.78,.062,.193,bronze)
  for(const s of [-1,1])b.box(5.58*s,.479,.096,9.47,.16,.195,jade)
  b.box(0,3.866,.096,20.6,.109,.19,iron)
  for(const x of [-10.207,-5.441,-2.64,-.888,.888,2.64,6.32,10.207]) {
    const h=Math.abs(x)<1?2.707:4.084
    b.box(x,h*.5,.107,.17,h,.217,iron)
    face(b,x,.11,.219,.061,h-.192,jade)
  }
  // Narrow strip of wire glass above each old dye bath.
  for(let i=0;i<32;i++) {
    const x=(i-15.5)*.627
    if(Math.abs(x)<2.6)continue
    face(b,x,3.366,.128,.558,.428,i%6===0?amber:i%5===0?0x584d59:0x599198)
    face(b,x-.06,3.377,.135,.028,.42,pine)
  }
  b.box(0,1.374,.079,5.146,2.749,.161,iron)
  for(const s of [-1,1])b.box(3.995*s,1.986,.132,2.501,2.531,.061,iron)
  for(const s of [-1,1]){
    for(const x of [.41,1.712,3.995]){
      const door=x===.41,y=door?.072:.72,w=door?.746:x>3?2.501:1.497
      const top=x>3?3.251:2.682
      face(b,x*s,y,.166,w,top-y,door?rust:iron)
      const [l,h]=[y+.158,top-.157]
      face(b,x*s,l,.17,w-.163,h-l,door?pine:0x62424a)
      face(b,x*s,h-.537,.172,w-.163,.537,door?amber:glow)
      if(door){
        b.box(.139*s,1.13,.191,.033,.32,.055,bronze)
        face(b,.421*s,.978,.178,.561,.927,{kind:'glass',color:0x3b4158})
        face(b,.421*s,1.078,.181,.501,.036,jade)
        if(s===1)face(paint,.458,1.319,.187,.327,.281,{kind:'paper',glow:.19},uv.notices[2])
        face(b,.4*s,.302,.18,.578,.466,rust)
      } else {
        const n=x>3?12:7
        // Ends of the upright fabric rolls just inside the lit window.
        for(let j=0;j<n;j++) {
          const u=x*s+(j+.5-n/2)*(w-.238)/n,k=.51+o.r()*(h-l-.71)
          const color=[0xd48154,0xad3444,0xffc076,0x447d75,0x6b5854][j%5]
          face(b,u,l,.177,.151,k,{kind:'cloth',color,glow:.43})
          face(b,u,l+k-.222,.18,.147,.063,amber)
          face(b,u-.053,l,.179,.016,k,{color:0xf9c097,glow:.325})
        }
        for(const p of [-1,0,1])face(b,x*s+p*w*.25,l,.185,.057,h-l,pine)
        face(b,x*s,h-.534,.187,w,.072,iron)
        face(b,x*s,l+.736,.187,w,.07,pine)
      }
      b.box(x*s,y,.114,w,.095,.239,bronze)
    }
  }
  b.box(0,3.409,.145,5.146,1.379,.119,iron)
  face(paint,0,2.783,.209,5.043,1.258,{kind:'paint',glow:.45},uv.sign)
  rack(o,-7.82,4.486,3.218,[[-1.38,1.151,2.442,0],[0,1.392,2.519,1],[1.418,1.22,2.272,2]])
  rack(o,7.973,4.15,3.231,[[-1.269,1.232,2.522,3],[.012,1.094,2.151,2],[1.213,1.024,1.919,0]])
  for(const x of [-4,4])lamp(b,x,4.407)
}

function dyewall(o) {
  const {b,paint,uv}=o
  face(paint,0,.713,.009,14.039,3.863,{kind:'brick',glow:.134},uv.mural)
  for(const x of [-6.63,.631,6.162])lamp(b,x,4.571)
  drainpipe(b,-7.171,4.424)
  drainpipe(b,7.194,4.424)
}

function annex(o) {
  const {b}=o
  b.box(0,.474,.094,8.608,.15,.192,pine)
  b.box(0,4.176,.097,8.785,.224,.195,pine)
  b.box(0,4.251,.176,8.853,.073,.112,jade)
  rack(o,1.301,5.711,3.87,[[-2.001,1.314,2.914,1],[-.492,1.474,2.367,3],[1.378,1.693,3.084,0]])
  flyers(o,-3.05,1.47)
  lamp(b,-3.05,2.36)
  drainpipe(b,-4.08,4.26)
}

function wayfinding(o) {
  const {b,paint,uv}=o
  drainpipe(b,.512,4.487)
  b.box(2.938,2.513,.078,4.038,1.232,.171,pine)
  face(paint,2.938,1.983,.168,3.84,1.077,{kind:'paint',glow:.132},uv.arrow)
  lamp(b,2.933,3.373)
  flyers(o,2.013,1.258)
  b.box(4.064,1.002,.106,.722,1.293,.218,zinc)
  face(b,4.064,1.014,.221,.568,.427,iron)
  for(let i=0;i<6;i++)face(b,4.064,1.044+.064*i,.225,.544,.028,jade)
  for(const s of [-1,1])b.box(4.07+s*.176,.202,.071,.069,.404,.146,iron)
}

// At the narrow cut between the houses, the children have tried out
// the same blocks as the master print. Only paint in the first two metres.
function cut(o,side) {
  const {b,paint,uv,r}=o
  const color=side?pine:iron
  face(b,0,.684,.012,9.572,.77,color)
  face(b,0,1.453,.014,9.571,.043,bronze)
  face(b,0,1.572,.014,9.571,.028,jade)
  face(b,0,3.674,.012,9.571,.093,color)
  face(b,0,3.766,.016,9.571,.064,jade)
  for(let i=-12;i<=12;i++) {
    const x=i*.377
    const y=.95+r()*.126
    if(i%7!==0)b.quad([x-.168,y,.019],[x,y-.229,.019],[x+.168,y,.019],[x,y+.229,.019],
      {kind:'brick',color:[0xdbac78,0xaa594d,0x518a90][Math.abs(i)%3]})
    for(let j=0;j<3;j++){
      const p=x+r()*.243-.125
      face(b,p,y-.212,.024,.011+r()*.045,.18+r()*.247,color)
    }
  }
  for(let i=-3;i<=3;i+=2) {
    const x=i*1.086
    if(side&&i===1){
      face(paint,x,2.087,.015,2.883,.793,{kind:'brick',glow:.17},uv.arrow)
    } else if(i===(side?-3:3)||!side&&i===-1) {
      for(let j=0;j<4;j++){
        const u=x+(j-2)*.46,v=1.667+r()*.622
        face(paint,u,v,.016+j*.005,.662,.574,{kind:'paper'},uv.notices[(j+Math.abs(i))%3])
      }
    } else {
      const u=x+.543
      face(b,u,1.66,.011,.296,2.01,iron)
      for(let j=0;j<5;j++)face(b,u,1.704+j*.389,.015,.228,.33,0x474250)
    }
  }
  if(side)for(const x of [-2.47,2.16]){
    b.box(x,3.346,.013,.73,.264,.03,iron)
    face(b,x,3.264,.034,.63,.171,glow)
    b.box(x,3.49,.055,.825,.062,.11,jade)
  }
}

function passage(o) {
  const {b,paint,uv}=o
  for(const x of [-4.178,3.968])drainpipe(b,x,4.592)
  face(b,-.082,.72,.014,7.748,2.973,pine)
  face(b,-.082,3.416,.017,7.748,.164,jade)
  for(let i=-2;i<=2;i++){
    const x=i*1.462
    const w=1.331
    b.box(x,2.113,.064,w,2.044,.133,iron)
    face(b,x,1.19,.134,w-.162,1.85,i===-1?amber:0x384866)
    if(i===-1) {
      for(let k=-3;k<4;k++){
        const h=.442+o.r()*.665
        face(b,x+k*.14,1.19,.137,.114,h,{color:k%2?0x5f3945:0x714c55,glow:.18})
      }
    }
    for(const j of [-1,1])face(b,x+.181*j,1.19,.14,.059,1.85,pine)
    face(b,x,2.501,.151,w-.146,.055,pine)
    b.box(x,1.109,.089,w+.021,.09,.187,jade)
    if(i===2||i===0)face(paint,x+.23,1.298,.149,.47,.411,{kind:'paper'},uv.notices[i])
  }
  lamp(b,-1.462,3.403)
  lamp(b,2.924,3.403)
}

// A straight walk from the service alley through the old dye yard.
// Keep the relief within the wall trim so wall climbs and landings stay clear.
export function indigoYard(b,list,parts,kit,ctx) {
  const paint=new Batch(),uv=prints(ctx.low)
  const o={b,paint,uv,r:rng(9837)},cuts=[]
  function draw(x,z,yaw,fn) {
    for(const layer of [b,paint])layer.push(x,asphalt,z,yaw)
    fn(o)
    b.pop()
    paint.pop()
    parts.push(b.indexCount)
    cuts.push(paint.indexCount)
  }
  draw(84,-2.8,Math.PI/2,dyewall)
  draw(82.2,9.75,Math.PI/2,annex)
  draw(95.6,15.4,Math.PI,workshop)
  draw(106,-7.2,0,wayfinding)
  draw(83.7,20.2,Math.PI/2,o=>cut(o,false))
  draw(85,20.2,-Math.PI/2,o=>cut(o,true))
  draw(106.2,20.2,Math.PI/2,passage)
  draw(0,0,0,yard)
  ctx.light(84.72,asphalt+4.138,-3.431,6.63,0xffb071,1.58)
  ctx.light(95.6,asphalt+2.51,14.57,6.01,0xff9949,1.33)
  ctx.light(91.031,asphalt+4.52,-8.967,8.21,0xff9753,1.65)
  ctx.light(84.813,asphalt+3.27,22.36,4.21,0xffa667,.994)
  const mesh=paint.build(ctx,{name:'Open Looms',map:uv.map,side:FrontSide,shadow:false})
  kit.watch(mesh,[[74,0]],cuts)
}
