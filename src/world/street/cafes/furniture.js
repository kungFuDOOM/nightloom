import { canopy, corners, menu, table } from './prints.js'

const pi=Math.PI
const chalk=0xffe4b3, ink=0x222035, plum=0x3b243a, silver=0xb1a4a0
const brass={kind:'zinc',color:0xd39855}
const iron={kind:'iron',color:0x303347}
const seatPaint=[0x408486,0xcf503f,0xb67248,0xb74f60]
const trim=[0xffb863,0xffe9c6,0xc39247,0xff8f67]
const canvas=[0xcd4938,0x43598a,0x398477,0x8c2b4b]
const ring=(a,r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r]
const glow=(color,strength)=>({kind:'paper',color,glow:-strength})
const paint=color=>({kind:'paint',color})

// A turned base supports an off-the-shelf top. Keep the feet narrow so
// the seated figures have room for their shoes under the near edge.
export function pedestal(b,i,detail) {
  const post=i===2?{kind:'wood',color:0x824738}:iron
  if(detail){
    b.rod([0,.013,0],[0,.068,0],.25,post,9,.227,false)
    b.rod([0,.068,0],[0,.126,0],.228,post,9,.067,false)
    b.rod([0,.12,0],[0,.638,0],.066,post,7,.052,false)
    b.rod([0,.628,0],[0,.718,0],.054,iron,7,.165,false)
    b.rod([0,.137,0],[0,.161,0],.077,brass,7,.069,false)
    b.rod([0,.623,0],[0,.645,0],.059,brass,7,.069,false)
  }else{
    b.rod([0,.012,0],[0,.11,0],.247,post,5,.069,false)
    b.rod([0,.086,0],[0,.726,0],.065,post,4,.058,false)
  }
  const n=i===1?4:detail?16:8, rim=i===1?.41*Math.SQRT2:.41
  const edge=(j,y,r=rim)=>ring(2*pi*j/n+(i===1?pi/4:0),r,y)
  const uv=table(i)
  const print=p=>uv(.5+p[0]/.82,.5-p[2]/.82)
  const band=i===2 ? {kind:'wood',color:0x8a4e3c} : {kind:'iron',color:i===1?silver:0xbe8058}
  for(let j=0;j<n;j++){
    const a=edge(j,.755),d=edge(j+1,.755)
    const q=edge(j,.702),r=edge(j+1,.702)
    b.tri([0,.755,0],a,d,{kind:i===1?'cloth':i===2?'wood':'ceramic'},[uv(.5,.5),print(a),print(d)])
    if(detail){
      b.tri([0,.702,0],r,q,plum)
      const u=edge(j,.718,rim+.004),v=edge(j+1,.718,rim+.004)
      b.quad(u,v,d,a,band)
      b.quad(q,r,v,u,iron)
      if(j%4===0){
        const from=edge(j,.741,rim+.007),to=edge(j+1,.749,rim+.006)
        b.tri(from,to,[from[0],.752,from[2]],chalk)
      }
    }else b.quad(q,r,d,a,band)
  }
}

function back(b,i,frame,detail) {
  // Local +Z points toward the plate. Bend the top rail around the sitter.
  const woven=i===0, timber=i===2
  const n=detail?4:2
  const p=(j,y,z=0)=>[(j/n-.5)*.425,y,-.245+(j/n-.5)**2*.249+z]
  const h=i===1?.846:i===0?.907:.876
  const color=timber?{kind:'wood',color:0xb67149}:paint(seatPaint[i])
  for(let j=0;j<n;j++){
    const a=p(j,h),d=p(j+1,h)
    if(!detail){
      b.quad(p(j,h-.145),p(j+1,h-.145),d,a,color)
      continue
    }
    if(woven){
      // Two little coloured splints of cane cross each dark aperture.
      for(let k=0;k<3;k++){
        const y=h-.181+.052*k
        b.quad(p(j,y,.007),p(j+1,y,.007),p(j+1,y+.038,.007),p(j,y+.038,.007),color)
        const depth=(j+k)%2?.019:-.003
        b.quad(p(j+.3,y-.006,depth),p(j+.57,y-.006,depth),p(j+.74,y+.044,depth),p(j+.45,y+.044,depth),0xedac56)
      }
    }else if(timber){
      b.rod(p(j+.48,.444,.046),p(j+.48,h-.063),.014,frame,4,.016,false)
    }else{
      const y=h-.127
      b.quad(p(j,y),p(j+1,y),d,a,color)
      b.quad(p(j,y-.021),p(j+1,y-.021),p(j+1,y),p(j,y),frame)
      if(j===1)b.tri(p(j-.24,h-.025,-.007),p(j+.81,h-.026,-.007),p(j+.1,h-.035,-.007),chalk)
      if(j===0 || j===3){
        const x=j===0?j+.41:j+.59
        b.tri(p(x,h-.104,-.007),p(x-.28,h-.1,-.007),p(x+.121,h-.076,-.007),0xa46758)
      }
    }
    // A flat spot on the high edge catches the sky.
    b.rod(a,d,timber?.036:.019,frame,5,timber?.036:.019,false)
  }
}

function kerchief(b) {
  // A friend's scarf left looped over the chair.
  const ends=[[-.141,.718,-.189],[.001,.68,-.202],[.027,.928,-.221],[-.095,.921,-.205]]
  const silk={kind:'cloth',color:0xe86f46}
  b.quad(...ends,silk)
  b.quad(ends[3],ends[2],[.067,.933,-.288],[-.108,.912,-.266],0xee8d47)
  b.quad([-.108,.912,-.266],[.067,.933,-.288],[.013,.512,-.272],[-.124,.566,-.29],silk)
  b.quad([-.124,.566,-.29],[.013,.512,-.272],[.023,.473,-.24],[-.111,.525,-.272],0xffcf74)
  for(let j=0;j<8;j++)b.tri([j*.016-.111,.525-j*.0065,-.272+j*.004],
    [j*.016-.101,.521-j*.0065,-.272+j*.004],[j*.016-.116,.473-j*.005,-.278+j*.004],0xd4513a)
}

function marketBag(b) {
  // Neither handle is quite centred on the chair. A bunch of scallions
  // and the end of a loaf protrude from the open canvas tote.
  const cloth={kind:'cloth',color:0xe6c79b}
  const strap={kind:'cloth',color:0xb54a3a}
  const a=[-.135,.267,-.308], d=[.16,.294,-.304]
  const l=[-.17,.51,-.31], r=[.131,.558,-.36]
  const q=[-.126,.529,-.211], s=[.119,.575,-.242]
  b.quad(a,d,r,l,cloth)
  b.quad(a,l,q,[-.084,.251,-.234],0xc4936f)
  b.quad(r,d,[.156,.282,-.211],s,0xb77a56)
  b.quad([-.084,.251,-.234],q,s,[.156,.282,-.211],0xdabc86)
  b.quad([-.084,.251,-.234],a,d,[.156,.282,-.211],0x966853)
  b.quad(l,r,s,q,plum)
  b.quad(a,d,[.159,.343,-.321],[-.134,.308,-.314],strap)
  b.tri(l,[-.031,.427,-.349],[-.077,.533,-.328],0xf4e0af)
  const top=[-.145,.876,-.221]
  b.rod([-.125,.514,-.318],top,.012,strap,4,.012,false)
  b.rod(top,[.093,.557,-.365],.012,strap,4,.012,false)
  b.rod([-.138,.875,-.212],[.098,.575,-.242],.01,strap,4,.01,false)
  b.rod([.065,.548,-.306],[.175,.739,-.302],.041,0xe09642,6,.037)
  b.rod([.168,.722,-.302],[.188,.755,-.302],.036,0xf6b658,6,.017)
  for(let i=0;i<3;i++) {
    const x=.054+i*.031,y=.576+.053*i
    b.tri([x,y,-.323],[x+.046,y+.017,-.345],[x+.033,y+.027,-.342],0xffdb85)
  }
  for(let i=0;i<8;i++){
    const x=-.097-.013*i
    b.tri([-.072,.517,-.276],[-.03,.521,-.244],[x,.637+.023*(i%4),-.285+Math.sin(i)*.083],i%2?0xa4c05b:0x439365)
  }
}

export function chair(b,i,style,detail) {
  const stool=style==='stool', folding=i===1
  const frame=i===2?{kind:'wood',color:0x804337}:i===0?paint(0xce874b):
    {kind:'iron',color:folding?0x94a7ad:0x465763}
  const body=paint(seatPaint[i])
  if(folding){
    if(detail)b.box(0,.439,0,.428,.044,.401,body)
    else b.quad([-.217,.46,.20],[.217,.46,.20],[.217,.46,-.20],[-.217,.46,-.20],body)
  }else{
    const n=detail?10:6
    if(detail)b.rod([0,.395,0],[0,.439,0],.19,frame,n,.222,false)
    b.rod([0,detail?.432:.408,0],[0,.461,0],.219,body,n,.215)
  }
  for(const s of [-1,1]){
    const x=s*.183, foot=s*.209
    if(!detail){
      for(const z of [-1,1]){
        // A crossing pair of planes keeps the feet visible even from
        // directly across the avenue. On the diner seats the legs fold.
        const g=z*.19, f=folding?-z*.137:z*.137
        b.quad([foot-.022,0,g],[foot+.022,0,g],[x+.022,.45,f],[x-.022,.45,f],frame)
        b.quad([foot,0,g-.023],[foot,0,g+.023],[x,.45,f+.023],[x,.45,f-.023],frame)
      }
      if(!stool)b.quad([x-.019,.45,-.114],[x+.019,.45,-.169],[x+.019,.863,-.219],[x-.019,.863,-.157],frame)
      continue
    }
    const fore=[x*.9,.432,.111], aft=[x*.9,.432,-.111]
    const side=[x*.98,.441,-.157], rail=[s*.212,i===1?.846:i===0?.907:.876,-.183]
    const r=i===2?.024:.017
    b.rod([foot,0,.194],folding?side:fore,r,frame,5,r+.003,false)
    b.rod([foot,0,-.173],folding?fore:aft,r,frame,5,r+.003,false)
    // Pressed rubber feet and a little wear where a boot lands.
    if(!folding){
      for(const z of [.194,-.173])b.rod([foot,0,z],[foot-.004*s,.033,z*.967],r+.006,ink,5,r+.004,false)
    }
    if(stool){
      b.rod([x,.169,-.146],[x,.169,.161],.016,frame,4,.016,false)
      b.rod([-.183,.169,s*.155],[.183,.169,s*.155],.016,brass,4,.016,false)
    }else{
      b.rod([x*.913,.401,-.125],rail,r,frame,5,r+.004,false)
      b.rod([rail[0]-.014,rail[1],rail[2]],[rail[0]+.014,rail[1],rail[2]],.02,brass,5)
    }
    if(folding){
      b.rod([x,.219,0],[s*.215,.219,0],.025,iron,5)
      b.tri([s*.217,.458,-.163],[s*.217,.445,-.147],[s*.217,.456,.06],0xf0afa1)
    }
  }
  if(detail&&!folding) {
    const p=(j,r,y)=>ring(j*.6283185,r,y)
    for(const j of [1,4,6,8]){
      b.tri(p(j,.218,.45),p(j+1,.218,.458),p(j,.218,.459),0xf6cca3)
    }
  }
  if(!stool)back(b,i,frame,detail)
  if(detail && style==='scarf')kerchief(b)
  if(detail && style==='tote')marketBag(b)
}

function lantern(b,x,y,z) {
  const light=glow(0xff9864,1.49)
  b.rod([x,y-.042,z],[x,y+.438,z],.007,iron,3,.007,false)
  b.rod([x,y-.037,z],[x,y+.027,z],.063,light,7,.104,false)
  b.rod([x,y+.027,z],[x,y+.154,z],.104,light,7,.101,false)
  b.rod([x,y+.154,z],[x,y+.185,z],.101,light,7,.062,false)
  b.rod([x,y-.06,z],[x,y-.034,z],.063,iron,6,.063)
  b.rod([x,y+.085,z],[x,y+.094,z],.109,0xdb5d3a,7,.109,false)
  b.rod([x,y-.103,z],[x,y-.06,z],.009,brass,5,.013,false)
  b.rod([x+.016,y-.184,z],[x,y-.098,z],.023,0xd64936,6,.013,false)
  b.tri([x-.009,y-.099,z+.008],[x+.002,y-.108,z+.016],[x-.003,y-.195,z+.02],0xee673a)
}

export function parasol(b,i,detail) {
  const n=i===2?10:8
  const radius=i===1?1.155:1.251
  const apex=[0,i===2?2.973:2.881,0]
  const pole=i===3?iron:{kind:'wood',color:0xb2653d}
  const sail={kind:'cloth',glow:i===1?-.118:-.154}
  const skirt={...sail,color:canvas[i]}
  const seam=trim[i], uv=canopy(i)
  function edge(j,y,r=1) {
    const a=2*pi*(j+.5)/n+.074
    return [Math.sin(a)*radius*r,y,.877*Math.cos(a)*radius*r]
  }
  b.rod([0,.751,0],apex,.032,pole,detail?7:4,.025,false)
  if(detail){
    b.rod([0,.757,0],[0,.78,0],.081,brass,10,.059)
    b.rod([0,1.638,0],[0,1.728,0],.039,brass,6,.039,false)
    b.rod([0,2.115,0],[0,2.243,0],.045,pole,7,.074,false)
    b.rod([0,apex[1]-.058,0],[0,apex[1]+.076,0],.107,pole,8,.043)
    b.rod([0,apex[1]+.078,0],[0,apex[1]+.145,0],.069,brass,8,.023)
  }
  for(let j=0;j<n;j++){
    const y=2.397
    const a=edge(j,y), d=edge(j+1,y)
    const m=edge(j+.5,y+.062,.91)
    const tint=i===1&&j%2 ? {kind:'cloth',color:0xf3dabc}:
      {...sail,ao:1-.054*(j%3)}
    const tag=i===1&&j%2 ? {...skirt,color:0xceae85} : skirt
    if(!detail){
      b.tri(apex,a,d,tint,i===1&&j%2?undefined:[uv(.5,1),uv(0,0),uv(1,0)])
      b.quad(a,edge(j,2.239),edge(j+1,2.239),d,tag)
      if(i!==2){
        b.tri(edge(j,2.184,.879),edge(j-.058,2.277,.875),edge(j+.058,2.277,.875),glow(0xffbd78,1.86))
      }else if(j===2||j===7){
        const [x,,z]=edge(j,0,.765)
        b.rod([x,2.077,z],[x,2.257,z],.099,glow(0xff9864,1.49),4,.093,false)
      }
      continue
    }
    const solid=i===1&&j%2
    const crown=edge(j+.5,apex[1]-.121,.392)
    const tip=uv(.5,1), point=uv(.5,.576), l=uv(0,0), mid=uv(.5,0), r=uv(1,0)
    b.tri(apex,a,crown,tint,solid?undefined:[tip,l,point])
    b.tri(apex,crown,d,tint,solid?undefined:[tip,point,r])
    b.tri(crown,a,m,tint,solid?undefined:[point,l,mid])
    b.tri(crown,m,d,{...tint,ao:.91},solid?undefined:[point,mid,r])
    // Dark taper of the rib through the canvas. Its stay actually runs
    // back to the slider below the crown.
    b.tri([0,apex[1]-.046,0],a,edge(j,y-.035,.975),iron)
    const brace=edge(j,y+(apex[1]-y)*.46-.01,.54)
    b.rod([0,2.193,0],brace,.011,pole,4,.01,false)
    const bottom=i===2?2.287:i===1?2.221:2.253
    const p=edge(j+.02,bottom+.046)
    const q=edge(j+.98,bottom+.046)
    const dip=edge(j+.5,bottom-.03,.923)
    const left=edge(j+.019,bottom+.075)
    const right=edge(j+.981,bottom+.075)
    const middle=edge(j+.5,bottom,.924)
    b.quad(a,left,middle,m,tag)
    b.quad(m,middle,right,d,tag)
    b.quad(left,p,dip,middle,seam)
    b.quad(middle,dip,q,right,seam)
    b.tri(a,edge(j+.161,y-.062,.965),left,{...tag,ao:.71})
    if(i===2 && (j===2 || j===7)) {
      const [x,,z]=edge(j,0,.765)
      lantern(b,x,2.094,z)
    }else if(i!==2){
      const [x,,z]=edge(j,0,.854)
      b.rod([x,2.268,z],[x,2.469,z],.009,iron,3,.009,false)
      const bulb=glow(0xffbd78,2.19)
      b.rod([x,2.224,z],[x,2.274,z],.039,bulb,5,.018,false)
      b.rod([x,2.189,z],[x,2.225,z],.011,bulb,5,.039,false)
    }
  }
}

export function board(b,i,detail) {
  const rail={kind:'wood',color:[0xc47b43,0x933e37,0x805548,0x9b684e][i]}
  const print=corners(menu(i))
  for(const yaw of [0,pi]){
    b.push(0,0,0,yaw)
    b.quad([-.297,.178,.239],[.297,.178,.239],[.297,1.044,.076],[-.297,1.044,.076],
      {kind:'paint',glow:-.318},print)
    if(detail){
      // Unpainted inside of each panel is visible from the ends.
      b.quad([-.299,.166,.217],[.299,.166,.217],[.299,1.05,.052],[-.299,1.05,.052],plum)
      for(const s of [-1,1]){
        const x=.317*s
        b.beam([x,0,.25],[x,1.097,.041],.048,.072,rail,[0,0,1])
        b.rod([x,1.052,.066],[x,1.052,.094],.015,brass,5)
        b.beam([x,.417,-.175],[x,.391,0],.018,.018,iron)
      }
      b.box(0,.155,.221,.643,.063,.078,rail)
      b.box(0,1.067,.042,.643,.055,.076,rail)
      b.box(.116,.194,.262,.106,.015,.015,i===2?0x669f9e:chalk,.03)
      b.tri([-.26,.182,.264],[-.171,.174,.264],[-.129,.183,.264],0xe8b773)
    }else{
      for(const s of [-1,1])b.quad([s*.286,0,.25],[s*.339,0,.25],[s*.339,1.087,.04],[s*.286,1.087,.04],rail)
    }
    b.pop()
  }
  if(detail)b.rod([-.338,1.083,0],[.338,1.083,0],.041,iron,5)
}

export function waterBowl(b) {
  const bowl={kind:'ceramic',color:0x279294}
  b.rod([0,.006,0],[0,.094,0],.147,bowl,12,.115,false)
  b.rod([0,.077,0],[0,.094,0],.127,0xf5d7ac,12,.126,false)
  b.rod([0,.068,0],[0,.081,0],.117,{kind:'glass',color:0x79a3b3},12)
  b.tri([-.091,.084,.008],[.029,.084,.085],[.005,.084,.049],0xd5fafa)
  b.tri([-.031,.084,-.082],[.091,.084,-.016],[.064,.084,-.042],0xb8ced2)
  // A pair of clumsy paw prints in pavement chalk.
  for(const [x,z,r] of [[.185,.123,-.4],[.268,.027,-1.1]]){
    b.push(x,.009,z,r)
    b.rod([0,0,0],[0,.002,0],.024,0xfad2aa,5)
    for(let j=-1;j<=1;j++){
      const w=j*.023, d=Math.abs(j)*.013-.045
      b.tri([w-.011,.002,d],[w+.012,.002,d+.006],[w,.002,d-.018],chalk)
    }
    b.pop()
  }
}

export function planter(b,i,detail,random) {
  const clay={kind:'ceramic',color:[0xbb563e,0x367284,0xdd9653,0x784e63][i]}
  b.rod([0,0,0],[0,.439,0],.176,clay,detail?10:6,.267,false)
  if(!detail){
    b.rod([0,.415,0],[0,.737,0],.287,0x43776c,5,.151)
    for(let j=0;j<6;j++){
      const a=j*2.4
      b.tri(ring(a-.8,.22,.479),ring(a+.8,.25,.566),ring(a,.356,.772),0x79ac74)
      const [x,,z]=ring(a,.187,.82)
      b.tri([x-.09,.84,z],[x+.068,.89,z+.04],[x,.766,z-.055],i===2?0xffd594:0xf98843)
    }
    return
  }
  b.rod([0,.346,0],[0,.42,0],.269,clay,10,.277,false)
  b.rod([0,.394,0],[0,.414,0],.28,trim[i],10,.283,false)
  b.rod([0,.413,0],[0,.431,0],.259,0x3d272e,10)
  for(let j=0;j<10;j++) {
    const p=(k,y)=>ring((k+j)*.6283,.178+y*.207,y)
    b.tri(p(0,.318),p(.17,.318),p(0,.116),0xe59a6a)
    b.tri(p(.98,.063),p(.69,.077),p(.978,.141),0x805053)
  }
  for(let j=0;j<28;j++){
    const a=j*2.4
    const h=.093+.227*random()
    const root=ring(a,.058+random()*.101,.426)
    const mid=ring(a,.201,h+.433)
    const tip=ring(a,.279+random()*.087,h+(j%3===0?.189:.477))
    const wing=ring(a+.298,.224,h+.391)
    const color=[0x43786a,0x639a5a,0x81bf75,0x488a6e][j%4]
    b.tri(root,mid,wing,{kind:'leaf',color})
    b.tri(wing,mid,tip,{kind:'leaf',color,ao:1.1})
    b.quad(root,ring(a-.273,.212,h+.39),tip,mid,{kind:'leaf',color,ao:.73})
    if(j%2)b.tri(mid,ring(a+.061,.207,h+.427),tip,0xa2c16d)
  }
  for(let j=0;j<7;j++){
    const a=j*2.414
    const stem=ring(a,.12+random()*.141,.712+random()*.187)
    const [x,y,z]=stem
    b.rod(ring(a,.108,.439),stem,.009,0x86a55b,3,.006,false)
    b.tri(ring(a,.141,.578),ring(a+.063,.187,.566),ring(a+.274,.281,.693),0x91b965)
    const bloom=i===2?0xf7eabe:j%2?0xffb550:0xff654c
    for(let p=0;p<5;p++){
      const v=p*1.257+a
      const petal=(w,r,h)=>[x+r*Math.sin(v+w),y+h,z+r*Math.cos(v+w)]
      b.quad(stem,petal(0,.058,.029),petal(.56,.073,.055),petal(1.12,.056,.029),
        {kind:'leaf',color:bloom,glow:-.184})
    }
    b.rod([x,y+.006,z],[x,y+.035,z],.029,j%2?0xe86838:chalk,4,.019)
  }
}
