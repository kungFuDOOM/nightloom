import { passages } from './plan.js'
import { panel as pane, course, pilaster } from './relief.js'

const iron=(color,glow=0)=>({color,kind:'iron',glow})
const zinc=(color,glow=0)=>({color,kind:'zinc',glow})
const tungsten=iron(0xffb867,-1.42), dark=iron(0x30253c), teal=iron(0x354b55)
const deck={kind:'tar',color:0x594c5a}
const stock=[
  {type:'mill',frame:iron(0x823f39),rim:zinc(0xb28165),glass:0x482e47,bays:5},
  {type:'glass',frame:iron(0x406969),rim:zinc(0x86aa9f),glass:0x304558,bays:10},
  {type:'deco',frame:iron(0x965159),rim:zinc(0xca9466),glass:0x745260,bays:11},
  {frame:zinc(0x4f697f),rim:zinc(0xc19f84),bays:10}
]

function walkway(kit,p,i) {
  const {x,z,base,top,open}=p, yaw=p.d>p.w?-Math.PI*.5:0
  const {type,frame,rim,glass,bays}=stock[i]
  const span=Math.max(p.w,p.d), width=Math.min(p.w,p.d)
  const l=span*.5,w=width*.5,h=top-base,step=span/bays
  function draw(range,fn){
    kit.draw(range,b=>{
      b.push(x,base,z,yaw)
      fn(b)
      b.pop()
    })
  }
  const faces=fn=>{
    for(let j=0;j<2;j++)fn(j*Math.PI,j)
  }

  if(!open)faces((angle,j)=>{
    const a=yaw+angle
    kit.wall({x:x+w*Math.sin(a),z:z+w*Math.cos(a),yaw:a,width:span,
      base:base+.54,top:top-.4,type,color:glass,cols:bays,rows:1,seed:i*718+56+j*173,
      xFill:i===2?.76:.923,yFill:i===2?.82:.9})
  })
  draw(Infinity,b=>{
    b.quad([-l,h,w],[l,h,w],[l,h,-w],[-l,h,-w],deck)
    b.quad([-l,0,-w],[l,0,-w],[l,0,w],[-l,0,w],teal)
    faces(angle=>{
      b.push(0,0,0,angle)
      b.box(0,h+.149,w-.061,span,.458,.286,frame)
      b.box(0,.281,w-.112,span,.562,.346,dark)
      b.box(0,.438,w+.058,span,.177,.166,rim)
      pane(b,0,open?.53:h-.45,w,span,open?h-.5:.47,frame)
      for(let n=0;n<=bays;n++) {
        const u=.137+(span-.274)*n/bays-l
        if(!open) {
          b.box(u,h*.5,w+.017,i===1?.098:.22,h,.226,frame)
          if(n!==bays && !i) {
            const d=n%2?-.5:.5
            b.beam([u,h*.5+d*(h-.9),w+.123],[u+step,h*.5-d*(h-.9),w+.123],.195,.155,frame)
          }
        }
        if(open && (n===1||n===3||n===4||n===6||n===7||n===9)) {
          // Sky galleries hang from the two adjacent office towers.
          const end=n<bays*.5?-l:l
          const high=27.29-Math.abs(u)*.083
          b.beam([u,.61,w+.15],[end,high,w+.04],.179,.245,rim)
          b.box(u,.543,w+.117,.81,.82,.42,teal)
          b.box(u,.86,w+.121,.744,.135,.461,rim)
        }
      }
      for(const s of [-1,1]){
        const u=s*(l-.29)
        b.box(u,h*.5,w+.026,.51,h,.45,frame)
        b.beam([s*l,-1.91,w-.43],[s*(l-2.71),.1,w-.43],.295,.34,teal)
      }
      b.pop()
    })
  })
  draw(216,b=>{
    faces(angle=>{
      b.push(0,0,0,angle)
      b.box(0,h+.36,w-.048,span,.077,.33,rim)
      b.box(0,h-.118,w+.093,span,.112,.274,teal)
      for(let j=0;j<bays;j++){
        const u=step*(j+.5)-l
        if(i===2){
          pane(b,u,h-.52,w+.02,step*.92,.21,dark)
          const x0=u-.45*step, x1=u+.45*step
          b.tri([x0,h-.31,w+.134],[x1,h-.31,w+.134],[u,h-.75,w+.134],rim)
          pane(b,u,h-.38,w+.142,step*.7,.061,tungsten)
        }
        if(i===1||i===3)pane(b,u,h-.23,w+.103,step*.76,.085,iron(0x8beadd,-.91))
        if(i===0){
          pane(b,u,.17,w+.077,step-.42,.146,frame)
          pane(b,u,h-.38,w+.068,step*.83,.097,tungsten)
        }
      }
      b.pop()
    })
    for(let j=0;j<bays;j++){
      const u=step*(j+.5)-l
      b.box(u,-.09,0,.21,.198,width,dark)
      if(j%3===0)b.box(u,-.2,0,.17,.053,width*.66,tungsten)
      if(open) {
        for(const s of [-1,1]){
          b.box(u,h+.097,s*(w-.254),.394,.199,.099,teal)
          b.box(u,h+.152,s*(w-.316),.231,.078,.052,tungsten)
        }
      }
    }
  })
  draw(96,b=>{
    for(let n=0;n<bays;n++) {
      const u=(n+.5)*step-l
      b.quad([u-.052,h+.012,w],[u+.043,h+.012,w],[u+.043,h+.012,-w],[u-.052,h+.012,-w],teal)
      for(const s of [-1,1]){
        b.box(u,h+.029,s*(w-.349),step-.139,.055,.11,dark)
        if(i===3) b.box(u,h+.019,s*(w-.63),step-.07,.034,.045,rim)
      }
    }
    faces(angle=>{
      b.push(0,0,0,angle)
      for(let j=0;j<bays;j++){
        const u=step*(j+.5)-l
        if(i===0||i===2) {
          for(const s of [-1,1]){
            const k=u+s*(step*.5-.25)
            pane(b,k,.315,w+.153,.071,.073,teal)
            pane(b,k,h-.148,w+.262,.064,.071,rim)
          }
        }
        if(i===1)pane(b,u,1.28,w+.163,step,.063,rim)
      }
      b.pop()
    })
  })
}

// A vestibule takes out whole bays of the adjoining front. The outer
// mullions and the transom land on the frame of the surrounding windows.
function vestibule(kit,f) {
  const {id,x,w,base,top,open}=f.portal
  const {frame,rim}=stock[id], {base:foot,pitch,rise}=f.grid
  const half=f.width*.5, gable=w*.5+.369
  const l=Math.floor((x-gable+half)/pitch)*pitch-half
  const r=Math.ceil((x+gable+half)/pitch)*pitch-half
  const width=r-l,mid=(l+r)*.5
  const lo=Math.max(foot+.024,foot+rise*Math.floor((base-.743-foot)/rise))
  const hi=foot+rise*Math.ceil((top+3.472-foot)/rise)
  const warm=!open&&id!==1
  const lamp=warm?tungsten:zinc(0x94dadd,-1.034)
  const inside=iron(warm?0x6f4147:0x315065)
  const paneColor={kind:'glass',color:warm?0xea9466:0x60a7b1,glow:-.74}
  const jamb=top+2.787
  kit.face(f,357,b=>{
    pane(b,mid,lo,.05,width,hi-lo,dark)
    pane(b,mid,lo+.162,.069,width-.372,hi-lo-.34,inside)
    course(b,mid,width,hi-.212,.212,.153,frame,rim)
    course(b,mid,width,lo,.214,.159,frame,rim)
    // Paired stanchions carry the bridge and frame the side lights.
    for(const s of [-1,1]){
      const u=x+gable*s
      pilaster(b,u,lo+.151,hi-.186,.453,.211,rim,frame,.092)
      const edge=s<0?l:r
      const a=(edge+u)*.5,span=Math.abs(u-edge)
      if(span>.81)pane(b,a,top+.52,.112,span-.44,hi-top-.98,frame)
      if(span>1.54)pane(b,a,top+.846,.142,span-.979,hi-top-1.624,paneColor)
      const wing=(x+u)*.5+s*.55
      pane(b,wing,top+.25,.111,gable-1.687,2.396,frame)
      pane(b,wing,top+.43,.132,gable-1.932,2.062,dark)
      pane(b,wing,top+.523,.148,gable-2.048,1.874,paneColor)
      if(open){
        // Socket plates for the three stays on this side.
        const hub=base+26.36,z=x+s*(w*.5+.08)
        pilaster(b,z,hi-.2,hub+.969,.445,.205,rim,inside,.094)
        pane(b,z,hub-1.262,.189,1.074,2.34,teal)
        pane(b,z,hub-1.088,.227,.792,2.056,frame)
        pane(b,z,hub+.686,.25,.64,.135,lamp)
      }
    }
    pane(b,x,top,.12,2.42,2.885,frame)
    pane(b,x,top+.017,.149,2.135,2.691,dark)
    for(const s of [-1,1]){
      pane(b,x+s*.495,top+.074,.171,.96,2.526,inside)
      pane(b,x+s*.495,top+1.055,.194,.751,1.34,paneColor)
    }
    course(b,x,2*gable-.105,jamb,.153,.234,frame,rim)
    pane(b,x,jamb+.206,.172,2*gable-.417,.116,lamp)
    if(hi-jamb>1.25)pane(b,x,jamb+.537,.097,2*gable-.571,hi-jamb-1.05,dark)
    if(base-lo>1.24)pane(b,x,lo+.57,.105,2*gable-.627,base-lo-.927,frame)
  })
  kit.face(f,139,b=>{
    for(const s of [-1,1]){
      const u=x+s*gable
      const wing=(x+u)*.5+s*.55
      pane(b,wing,top+.841,.166,gable-2.039,.068,teal)
      pane(b,wing,top+1.993,.169,gable-2.033,.072,inside)
      pane(b,u,lo+.31,.226,.071,hi-lo-.548,frame)
      for(let i=0;i<3;i++)pane(b,u,top+1.73+i*.243,.239,.352,.101,lamp)
      const edge=s<0?l:r, a=(edge+u)*.5, span=Math.abs(u-edge)
      if(span>1.54){
        for(let h=top+1.716;h<hi-.89;h+=1.031)pane(b,a,h,.162,span-.882,.092,inside)
      }
      if(span>1.)for(let j=lo+.59;j<top-.34;j+=.493)pane(b,a,j,.132,span-.494,.235,frame)
      // Door shoe, glazed leaf, crash bar, key plate and barrel hinges.
      const pole=x+s*.495
      pane(b,pole,top+.079,.19,.951,.267,rim)
      pane(b,pole,top+.921,.219,.764,.102,rim)
      pane(b,pole,top+1.845,.216,.78,.065,inside)
      pane(b,pole,top+1.091,.215,.046,1.297,rim)
      pane(b,x+s*.136,top+.917,.227,.091,.432,dark)
      b.box(x+s*.138,top+1.127,.245,.036,.316,.073,rim)
      for(let j=0;j<3;j++)pane(b,x+s*.983,top+.175+j,.207,.074,.169,rim)
      if(open){
        const z=x+s*(w*.5+.08)
        for(let j=0;j<3;j++)for(const sign of [-1,1])pane(b,z+sign*.28,base+25.53+j*.576,.26,.079,.067,rim)
      }
    }
    course(b,x,2.34,top+.002,.046,.305,teal,rim)
    pane(b,x,jamb-.132,.221,.742,.111,lamp)
    for(let y=jamb+.648;y<hi-.45;y+=.264)pane(b,x,y,.149,2*gable-.618,.118,frame)
    // Narrow wall-mounted signal and grille.
    const key=x+1.12
    pane(b,key,top+1.06,.191,.192,.375,dark)
    pane(b,key,top+1.223,.204,.117,.117,rim)
    pane(b,key,top+1.372,.213,.116,.041,tungsten)
    for(let y=lo+.716;y<base-.41;y+=.268)pane(b,x,y,.123,w-.426,.094,dark)
  })
}

export function galleries(kit) {
  passages.forEach((p,i)=>walkway(kit,p,i))
  for(const r of kit.lots)for(const f of r.faces)if(f.portal)vestibule(kit,f)
}
