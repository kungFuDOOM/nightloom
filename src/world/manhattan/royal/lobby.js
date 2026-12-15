import { place, point, panel, flute, both, bone, copper, brass, tin, ink, seal, honey, flame, coral, blue } from './metal.js'
import { tile } from './signs.js'

const curb=-19.05
const tones=[
  {
    trim:copper,edge:brass,lit:flame,stone:bone,
    dark:{color:0x31514f,kind:'iron'},wall:{color:0xb18773,kind:'stone'},
    canvas:{color:0x85414a,kind:'cloth'}
  },{
    trim:seal,edge:tin,lit:coral,stone:{color:0xb7acb8,kind:'zinc'},
    dark:{color:0x583249,kind:'iron'},wall:{color:0x736575,kind:'stone'},
    canvas:{color:0x593d50,kind:'cloth'}
  },{
    trim:{color:0x537880,kind:'iron'},edge:tin,lit:blue,stone:copper,
    dark:{color:0x24384b,kind:'iron'},wall:{color:0x505267,kind:'stone'},
    canvas:{color:0xb85e42,kind:'iron'}
  }
]

function street(p,f,range,draw,layer) {
  p.face(f,range,b=>{
    b.push(0,curb,0)
    draw(b)
    b.pop()
  },layer)
}

function clock(b,x,y,z) {
  b.rod([x,y,z],[x,y,z+.21],1.56,ink,22)
  b.rod([x,y,z+.21],[x,y,z+.31],1.49,brass,22)
  b.rod([x,y,z+.31],[x,y,z+.39],1.36,{color:0xffcb91,glow:-1.36},22)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6, dx=Math.cos(a), dy=Math.sin(a)
    const r=i%3?1.13:1.03
    b.beam([x+dx*r,y+dy*r,z+.417],[x+dx*1.26,y+dy*1.26,z+.417],.075,.044,ink,[0,0,1])
  }
  b.beam([x,y,z+.434],[x-.74,y+.57,z+.434],.069,.043,ink,[0,0,1])
  b.beam([x,y,z+.452],[x+.15,y-.68,z+.452],.106,.055,ink,[0,0,1])
  b.rod([x,y,z+.432],[x,y,z+.515],.133,copper,8)
}

// The ornament over the doors repeats a detail from the crown at eye level.
function tympanum(b,id,w,h,t) {
  if(!id){
    for(const s of both){
      for(let j=0;j<4;j++){
        const y=h-1.03-.52*j
        b.beam([s*1.03,7+.28*(3-j),.41],[s*(w*.45-.34*j),y,.41],.18,.19,t.edge,[0,0,1])
      }
      b.box(s*1.84,h-2.35,.29,.22,3.74,.31,brass)
    }
    clock(b,0,h-2.29,.42)
  } else if(id===1){
    const r=w*.445
    for(let i=0;i<9;i++){
      const a=i*Math.PI/9,c=(i+1)*Math.PI/9
      const pt=(u,s,z)=>[-Math.cos(u)*s*r,6.17+(h-6.83)*Math.sin(u)*s,z]
      b.tri(pt(a,1,.32),pt(a,0,.32),pt(c,1,.32),i%2?t.stone:t.trim)
      b.tri(pt(a+.025,.87,.43),pt(a+.16,.18,.43),pt(c-.025,.87,.43),ink)
      b.beam(pt(a,1,.39),pt(c,1,.39),.12,.15,t.lit,[0,0,1])
      b.beam(pt(a,.09,.375),pt(a,.92,.375),.08,.09,brass,[0,0,1])
    }
    b.rod([0,6.1,.26],[0,6.1,.67],.82,t.edge,12)
    b.rod([0,6.1,.67],[0,6.1,.75],.53,coral,12)
  } else {
    for(let i=-3;i<=3;i++){
      const x=i*1.8
      b.tri([x-1.42,5.67,.32],[x+.43,6.26,.32],[x+1.45,h-.62,.32],i%2?t.trim:t.stone)
      b.tri([x-1.42,5.67,.32],[x+1.45,h-.62,.32],[x+.71,h-2.05,.65],t.edge)
      b.beam([x-1.42,5.67,.32],[x+1.45,h-.62,.32],.052,.06,t.lit)
    }
  }
}

// Each pair shares a centre stile. The outside face of a push bar must
// stay inside the jambs so that the pedestrian line is clear.
function door(b,x,w,t,s) {
  const u=x+s*(w*.5-.032),v=x+s*w*.34
  b.box(u,1.364,.144,.064,2.73,.18,t.trim)
  b.box(v,1.14,.216,.054,.63,.071,t.edge)
  b.box(v,1.4,.157,.062,.073,.106,t.edge)
  b.box(v,.88,.157,.062,.073,.106,t.edge)
  panel(b,v,1.14,.136,.117,.72,t.dark)
  b.box(x,.135,.117,w,.247,.16,t.trim)
  panel(b,x,2.79,.201,w,.175,t.trim)
  panel(b,x,.217,.211,w-.06,.024,t.edge)
  panel(b,x,2.83,.247,w-.06,.033,t.edge)
}

// The radio theatre's canopy wraps around the two outside vestibules.
// The two discs and the central span cover exactly the shape on plan.
function marquee(p,f,id,t,main,w,y,h,d) {
  const round=main&&id===1, r=round?d/2:0
  const span=w+1.23-2*r
  place(p,f,0,curb+y,d*.5,span,h,d)
  if(round) for (const s of both) place(p,f,s*span/2,curb+y,r,2*r,h,2*r,{r})
  street(p,f,Infinity,b=>{
    b.box(0,y,d*.5,span,h,d,t.dark)
    if(round) for(const s of both) b.rod([s*span/2,y-h*.5,r],[s*span/2,y+h*.5,r],r,t.dark,14)
  })
  street(p,f,155,b=>{
    b.box(0,4.074,d*.5,span+.07,.18,d+.16,t.trim)
    b.box(0,4.118+h,d*.5,span+.13,.14,d+.23,t.edge)
    b.box(0,4.116,d+.098,span+.1,.067,.111,t.lit)
    if(!main) return
    if(id===0) {
      // The horizontal steps over the name repeat the setbacks above.
      for(let j=0;j<3;j++){
        const w=10.92-j*2.68
        b.box(0,4.18+h+j*.113,d*.6,w,.14,d*.86,j%2?brass:t.trim)
        panel(b,0,4.228+h+j*.113,d*1.03+.028,w-.14,.04,flame)
      }
      for(const s of both) for(let i=0;i<3;i++) {
        const x=s*(6.67-.217*i)
        b.box(x,y+.22-i*.18,d+.054,3.01-.48*i,.123,.112,t.edge)
      }
    }else if(id===1){
      for(const s of both){
        for(let i=0;i<7;i++){
          const at=(j,y,radius)=>[s*(span*.5+radius*Math.sin(j*Math.PI/7)),y,r+radius*Math.cos(j*Math.PI/7)]
          for(const a of [4.12,y+.426]){
            b.quad(at(i,a-.069,r+.049),at(i+1,a-.069,r+.049),
              at(i+1,a+.056,r+.049),at(i,a+.056,r+.049),t.lit)
          }
        }
        panel(b,s*(span*.25+2.17),y+.045,d+.057,3.046,.17,t.lit)
      }
    }else{
      for(const s of both){
        // Small folded sun shades on either side of the suspended sign.
        for(let j=0;j<4;j++){
          const a=s*(4.04+j),u=a+.82*s
          b.tri([a,y-.38,d+.082],[u,y-.38,d+.082],[u,y+.37,d+.082],t.stone)
          b.tri([a,y-.38,d+.082],[u,y+.37,d+.082],[a,y+.37,d+.216],t.trim)
        }
        b.beam([s*8.14,y+.51,d-.2],[s*7.33,7.13,.097],.113,.163,t.stone)
      }
    }
  })
  if(round)street(p,f,65,b=>{
    for(const s of both){
      for(let i=0;i<13;i++){
        const a=i*Math.PI/13
        b.box(s*(span*.5+Math.sin(a)*r*.76),3.994,r+Math.cos(a)*r*.76,.119,.127,.119,flame)
      }
      for(let i=0;i<8;i++)b.box(s*(4.53+.347*i),y-.29,d+.041,.107,.107,.096,flame)
    }
  })
  return span
}

function hall(p,f,id,t,w,h,main) {
  const n=main?[6,8,4][id]:4,step=id===2?1.24:1.14
  const glass=(w-2.01-n*step)*.5
  const pane=(glass+n*step)*.5
  const depth=main?2.82:2.06
  const rise=id===1?1.24:.97
  const height=4.12+rise*.5
  const span=marquee(p,f,id,t,main,w,height,rise,depth)
  for(const s of both) place(p,f,s*(w/2-.43),curb+h*.5,.362,1.08,h,.724)
  if(main){
    const [x,z]=point(f,0,2.23)
    p.light(x,curb+3.85,z,6.3,0xff9e64,.8)
  }
  street(p,f,Infinity,b=>{
    for(const s of both){
      flute(b,s*(w/2-.43),0,h,-.07,1.08,.794,t.wall,t.stone)
    }
  })
  street(p,f,153,b=>{
    panel(b,0,2.07,.051,w,4.14,ink)
    panel(b,0,(h+5.13)*.5,.124,w-1.91,h-5.13,t.dark)
    for(let i=0;i<=n;i++){
      const x=step*(i-n*.5)
      b.box(x,2.03,.117,i%2?.084:.16,4.06,.24,t.trim)
      panel(b,x,3.44,.246,.085,1.11,t.edge)
    }
    for(const s of both){
      b.box(s*(w*.5-.42),.45,.401,1.26,.9,.88,t.wall)
      b.box(s*(w*.5-.43),2.45,.776,.32,2.23,.231,t.edge)
      b.box(s*(w*.5-.43),2.51,.891,.163,1.65,.163,flame)
      if(!main)b.box(s*(w*.5-.43),height,depth+.018,.92,.27,.145,t.edge)
      b.box(s*pane,.33,.113,glass,.66,.209,t.wall)
      b.box(s*pane,.676,.134,glass,.095,.262,t.edge)
      b.box(s*pane,3.54,.134,glass,.078,.261,t.edge)
      if(s<0 || id===1) b.box(s*pane,2.036,.159,1.358,2.038,.174,t.trim)
      else for(const i of both) panel(b,pane+glass*.197*i,2.13,.175,.048,2.86,t.edge)
    }
    if(main) tympanum(b,id,w,h,t)
    else for(let i=-4;i<=4;i++){
      const x=i*(w-1.41)/10, e=Math.abs(i)
      flute(b,x,5.3+.145*e,h-.5,.15,.38,.33,t.trim,t.edge)
    }
  })
  street(p,f,162,b=>{
    const a=main?[9.57,8.27,7.69][id]:6.41
    tile(b,id,main?0:2,0,height,depth+.031,a,rise*.9,1.23)
    if(main) tile(b,id,1,0,3.501,.287,3.8,.593,1.04)
    for(const s of both) {
      tile(b,id,s<0?9:8,s*pane,2.31,.087,glass-.09,3.287,.633,s<0)
      if(s<0 || id===1) tile(b,id,11,s*pane,2.036,.267,1.229,1.904,.91)
    }
    for(let i=0;i<n;i++){
      const x=step*(i+.5-n*.5)
      tile(b,id,10,x,1.4,.094,step-.074,2.72,.53,i%2===0)
      tile(b,id,12,x,3.402,.104,step-.091,1.196,.62)
    }
  },'royal')
  street(p,f,52,b=>{
    for(let i=0;i<n;i++) door(b,step*(i+.5-n*.5),step,t,i%2?-1:1)
    for(const s of both) {
      const x=s*pane
      if(s<0 || id===1) {
        for(const a of both) {
          panel(b,x+a*.648,2.035,.264,.029,1.97,t.edge)
          panel(b,x,2.035+a*.986,.264,1.27,.038,t.edge)
        }
        b.box(x,3.121,.178,1.393,.126,.228,t.edge)
        panel(b,x,3.1,.307,1.124,.035,flame)
      }
      for(const a of both) panel(b,s*(w*.5-.43)+a*.291,2.507,.741,.043,2.72,t.trim)
    }
    if(main)b.box(0,3.501,.233,3.935,.656,.068,t.trim)
    for(let i=0;i<16;i++){
      const x=(span-.24)*((i+.5)/16-.5)
      b.box(x,3.965,depth*.5,.086,.064,depth-.15,t.edge)
      if(i%2===0) b.box(x,3.923,depth*.74,.41,.065,.172,flame)
    }
    b.box(0,.036,.62,w-1.1,.072,1.12,t.wall)
    for(let i=0;i<6;i++) b.box(0,.077,.196+.17*i,w-2.38,.024,.042,t.trim)
    for(const s of both){
      b.box(s*(span*.5-.4),4.025,depth-.08,.04,.12,.08,t.lit)
      b.beam([s*w*.38,4.97,depth-.19],[s*w*.38,7.18,.083],.077,.069,t.edge)
      for(let i=0;i<4;i++) b.box(s*(w*.5-.43),.96+.16*i,.748,.84,.053,.093,t.trim)
    }
  })
}

function loading(p,f,t,w,h) {
  street(p,f,136,b=>{
    b.box(0,2.36,.093,w-.36,4.72,.16,t.dark)
    for (let i=1;i<27;i++){
      panel(b,0,.23+i*.164,.204,w-.64,.124,i%7===0?seal:t.trim)
    }
    for (const s of both) {
      flute(b,s*(w/2-.23),0,h,-.035,.61,.32,t.wall)
      b.box(s*w*.346,4.68,.25,.53,.18,.47,flame)
    }
    b.box(0,5.07,.185,w,.6,.39,t.edge)
    for(let i=1;i<12;i++) b.box(w*(i/12-.5),7.3,.145,.17,3.34,.18,t.trim)
  })
  street(p,f,53,b=>{
    for(let i=0;i<8;i++){
      const x=(w-1)*(i/7-.5)
      b.box(x,3.37,.239,.59,.47,.104,ink)
      panel(b,x,3.38,.315,.48,.35,seal)
    }
    for (const s of both) {
      b.box(s*w*.42,1.24,.257,.27,.74,.143,t.dark)
      panel(b,s*w*.42,1.38,.341,.146,.122,coral)
      panel(b,s*w*.42,1.19,.341,.146,.122,ink)
    }
  })
}

function canopy(p,f,t,l,r) {
  const x=(l+r)/2,w=r-l
  place(p,f,x,curb+3.51,.71,w,.42,1.42)
  street(p,f,125,b=>{
    b.quad([l,3.58,1.42],[r,3.58,1.42],[r,3.97,.21],[l,3.97,.21],t.canvas)
    b.quad([l,3.27,1.42],[r,3.27,1.42],[r,3.58,1.42],[l,3.58,1.42],t.canvas)
    for(const u of [l,r]) b.tri([u,3.27,1.42],[u,3.58,1.42],[u,3.97,.21],t.canvas)
    b.box(x,3.29,1.41,w,.05,.079,t.edge)
  })
  street(p,f,48,b=>{
    for(let i=0;i<=4;i++){
      const u=l+i*w*.25
      b.beam([u,3.24,.21],[u,3.35,1.38],.044,.056,t.trim)
      b.beam([u,3.95,.21],[u,3.49,1.38],.049,.052,t.trim)
    }
  })
}

// Alternate quiet galleries with small tenants. A shop occupies several
// openings, with one door tucked into the first or last of them.
function display(p,f,id,t,h,x,w,tenant,flip,shade) {
  const nx=Math.max(1,Math.round(w/3.87)), hasName=tenant>2
  const shop=tenant!==0
  const step=w/nx, l=x-w/2, r=x+w/2
  const doorIndex=shop&&nx>1?(flip?0:nx-1):-1
  const primary=tenant===0?9:tenant===5?7:8
  if(shade) canopy(p,f,t,l+.36,r-.36)
  street(p,f,146,b=>{
    panel(b,x,2.48,.057,w-.26,4.91,t.dark)
    b.box(x,.221,.09,w,.44,.153,t.trim)
    b.box(x,3.51,.106,w,.19,.23,t.trim)
    b.box(x,4.86,.132,w,.43,.21,t.wall)
    b.box(x,5.13,.152,w,.17,.31,t.edge)
    if(hasName) b.box(x,4.126,.249,Math.min(5.46,w-.58),.936,.172,t.trim)
    for(let j=0;j<nx;j++){
      const u=l+(j+.5)*step
      const isDoor=j===doorIndex
      if(!isDoor) b.box(u,.41,.172,step-.37,.09,.18,t.edge)
      if(isDoor){
        b.box(u,1.479,.065,step-.35,2.96,.096,t.dark)
        b.box(u,2.865,.167,2.37,.14,.09,t.edge)
      }
      panel(b,u,h-.756,.278,step-.38,.21,t.edge)
      if(j) flute(b,u-step*.5,0,h-.391,-.094,.437,.353,t.wall,t.stone)
      if(tenant===1 && j===Math.floor(nx*.5))b.box(u,1.945,.179,1.71,2.648,.145,t.trim)
    }
  })
  street(p,f,135,b=>{
    if(hasName) tile(b,id,tenant,x,4.126,.359,Math.min(5.29,w-.75),.8,.87)
    for(let j=0;j<nx;j++){
      const u=l+(j+.5)*step
      if(j===doorIndex) {
        for(const s of both) tile(b,id,10,u+s*.551,1.44,.128,1.092,2.69,.64,s<0)
      } else {
        const k=(j%2?primary:primary===8?7:9)
        tile(b,id,k,u,1.95,.121,step-.404,2.937,shop?.725:.46,flip!==!!(j%2))
        if(tenant===1 && j===Math.floor(nx*.5)) tile(b,id,11,u,1.945,.26,1.58,2.511,.93)
      }
      const top=h-.93
      tile(b,id,12,u,(top+5.22)*.5,.117,step-.442,top-5.22,.31+((j+id)%3)*.119,j%2===1)
    }
  },'royal')
  street(p,f,56,b=>{
    for(let j=0;j<nx;j++){
      const u=l+(j+.5)*step
      const top=h-.94
      panel(b,u,(top+5.22)*.5,.174,.083,top-5.22,t.trim)
      panel(b,u,top-.32,.194,step-.37,.12,t.edge)
      if(j===doorIndex) {
        b.push(0,0,.018)
        for(const s of both) door(b,u+s*.551,1.089,t,-s)
        b.pop()
      }else{
        panel(b,u,2.9,.179,step-.37,.076,t.trim)
        for(const s of both){
          const a=u+s*step*.296
          b.box(a,1.932,.165,.056,2.96,.079,t.trim)
          panel(b,a,1.932,.217,.021,2.85,t.edge)
        }
      }
    }
  })
}

function bay(p,f,id,t,h,side,inner,outer,index) {
  const n=Math.max(1,Math.round((outer-inner)/13.7))
  const step=(outer-inner)/n
  for(let j=0;j<n;j++){
    const x=side*(inner+(j+.5)*step)
    const shop=(j===n-1&&index!==2)||(index===1&&side===1)
    const code=shop?3+(id+index+(side>0?1:3)+j)%4:(j===0&&index===0?1:0)
    display(p,f,id,t,h,x,step,code,side<0,shop&&(index+j+id)%3===1)
  }
  for(let i=1;i<=n;i++){
    const x=side*(inner+i*step)
    place(p,f,x,curb+h*.5,.271,.91,h,.542)
    street(p,f,148,b=>{
      flute(b,x,0,h-.35,-.045,.91,.587,t.wall,t.stone)
      b.box(x,.28,.289,1.12,.56,.623,t.wall)
      b.box(x,h-.89,.302,.97,.62,.65,t.edge)
      if(i<n) b.box(x,2.73,.62,.21,.97,.246,flame)
    })
  }
}

export function entrance(p,m,id) {
  const t=tones[id],h=m.top-curb
  for (const f of m.faces) {
    const index=f.nz>.92?0:f.nx>.92?1:f.nz<-.92?2:3
    const half=f.width*.5
    if(f.width<20){
      display(p,f,id,t,h,0,f.width-.27,0,f.nx>0,false)
    }else{
      const w=index===0?16.4:index===2?9.8:12.8
      if(index===2) loading(p,f,t,w,h)
      else hall(p,f,id,t,w,h,index===0)
      for(const side of both) bay(p,f,id,t,h,side,w/2+.15,half-.58,index)
    }
    street(p,f,168,b=>{
      b.box(0,h-.542,.193,f.width,.252,.396,t.trim)
      b.box(0,h-.746,.279,f.width,.136,.318,t.wall)
    })
  }
}
