import {floor,mid,signs,patina,ink,blue,brass,flash,verdigris,material,panel} from './drawing.js'

const milk=material(0x7d968e,'glass',.84), dusk=material(0x5c7780,'glass',.81)
const amber={color:0xe4a974,kind:'glass',glow:-1.22}
const grey=material(0x627476,'zinc'), zinc=material(0x73918b,'zinc')

function wedge(b,sign,p,q,r,m) {
  if(sign>0)b.tri(p,q,r,m)
  else b.tri(p,r,q,m)
}

// The vaulted pressroom is lit by wired glass between standing copper seams.
// A flat smoke vent runs along the crown. A pair of fanlights fit under it.
export function barrel(site) {
  const {X,Z,ctx,r,b}=site
  const u=X(1),v=Z(1),rx=X(2)-u+.175, ry=3.096, w=Z(2)-v+.226
  const y=floor(17)
  b.push(u,y,v)
  const count=12
  const at=(i,z,lift=0)=>[-(rx+lift)*Math.cos(i*Math.PI/count),(ry+lift)*Math.sin(i*Math.PI/count),z]
  for(let i=0;i<count;i++){
    const a=at(i,w),c=at(i+1,w),e=at(i+1,-w),g=at(i,-w)
    const paint=i===1||i===10||i===0||i===11?verdigris:i%3===0?grey:zinc
    b.quad(a,c,e,g,paint)
    if(i===2||i===3||i===8||i===9) {
      for(let j=-2;j<=2;j++){
        const z=j*w*.332
        b.quad(at(i+.04,z+.78,.027),at(i+.96,z+.78,.027),at(i+.96,z-.78,.027),at(i+.04,z-.78,.027),
          j===0||j===-2&&i>=8?amber:dusk)
      }
    }
    for(let j=-3;j<=3;j++) {
      const z=j*w*.331, depth=Math.abs(j)===3?.177:.087
      const hi=z+depth*.5,lo=z-depth*.5
      b.quad(at(i,hi,.115),at(i+1,hi,.115),at(i+1,lo,.115),at(i,lo,.115),j%2?patina:verdigris)
      b.quad(at(i,hi),at(i+1,hi),at(i+1,hi,.115),at(i,hi,.115),patina)
      b.quad(at(i+1,lo),at(i,lo),at(i,lo,.115),at(i+1,lo,.115),patina)
    }
    for(const sign of signs){
      const face=sign*w, fwd=sign*(w+.08)
      wedge(b,sign,[0,0,face],at(i+1,face),at(i,face),i===1||i===10?dusk:i%4?milk:amber)
      if(i>0)b.beam([0,.03,fwd],at(i,fwd),.093,.094,patina,[0,0,1])
      b.beam(at(i,fwd),at(i+1,fwd),.222,.165,verdigris,[0,0,1])
      if(i===0) {
        b.box(0,.085,fwd,rx*2,.164,.135,patina)
        b.box(0,.83,fwd,rx*1.92,.079,.083,patina)
        b.box(0,1.67,fwd,rx*1.669,.071,.082,patina)
        b.rod([0,.03,face],[0,.03,sign*(w+.209)],.566,patina,12)
        b.rod([0,.03,face],[0,.03,sign*(w+.218)],.456,brass,12)
      }
    }
    const h=(a[1]+c[1])*.5+.09
    ctx.solid(r.x+u+mid(a[0],c[0]),y+h/2,r.z+v,c[0]-a[0],h,w*2+.19)
  }
  b.box(0,3.202,0,1.77,.527,w*1.61,ink)
  for(const s of signs)for(let j=0;j<3;j++)b.box(.907*s,3.154+j*.139,0,.105,.041,w*1.596,verdigris)
  b.box(0,3.573,0,2.065,.214,w*1.675,verdigris)
  b.box(0,3.704,0,2.137,.068,w*1.697,flash)
  ctx.solid(r.x+u,y+3.209,r.z+v,2.11,1.056,w*1.697)
  b.pop()
}

// Three north lights over the annealing floor. Solid seams turn down into
// the front gables. Every glazed face points toward the same patch of sky.
export function northLights(site) {
  const {X,Z,ctx,r,b}=site
  const y=floor(22),z=Z(2), depth=Z(3)-z,d=depth+.18
  b.push(0,y,z)
  for(let i=0;i<3;i++){
    const start=X(i), end=X(i+1), peak=end-.881, h=i===1?3.92:3.34
    const low=i===0?-.104:0
    const a=start+low
    const paint=i===1?grey:verdigris
    b.quad([a,0,d],[peak,h,d],[peak,h,-d],[a,0,-d],paint)
    b.quad([peak,h,d],[end,0,d],[end,0,-d],[peak,h,-d],ink)
    const n=6, dz=d*2/n
    for(let j=0;j<=n;j++){
      const w=d-j*dz
      b.beam([a,.015,w],[peak,h+.015,w],.077,.118,patina)
      if(j===n) continue
      const point=(t,z,offset=.027)=>[end+(peak-end)*t+offset,h*t,z]
      b.quad(point(.96,w-.037),point(.036,w-.037),point(.036,w-dz+.037),point(.96,w-dz+.037),
        (i+j)%5===0?amber:(i+j)%2?milk:dusk)
      for(const k of [1,2]) {
        const v=k/3
        b.quad(point(v+.009,w,.049),point(v-.009,w,.049),point(v-.009,w-dz,.049),point(v+.009,w-dz,.049),patina)
      }
    }
    b.box(peak,h,0,.373,.162,d*2+.286,patina)
    b.box(peak,h+.108,0,.409,.071,d*2+.313,brass)
    for(const s of signs) {
      const start=[a,0,d*s], endPt=[end,0,d*s], top=[peak,h,d*s]
      wedge(b,s,start,endPt,top,site.tone.pier)
      b.beam(start,top,.182,.26,grey,[0,0,1])
      b.beam(top,endPt,.132,.22,grey,[0,0,1])
      b.push(peak-.76,0,d*s,s>0?0:Math.PI)
      for(let j=0;j<7;j++)panel(b,0,.486+j*.184,.036,1.51-j*.097,.104,patina)
      b.pop()
    }
    // Keep the full pitched core inside the walls. Only the thin skin
    // overhangs the terrace, leaving the space under the eaves clear.
    for(const edge of [a,end]) {
      const pitch={yaw:Math.PI*.5,slope:h/(peak-edge),tag:'skylight'}
      const inside=Math.max(edge,start)
      ctx.solid(r.x+mid(edge,peak),y+.021+h*.5,r.z+z,2*d+.14,.12,Math.abs(peak-edge),pitch)
      ctx.solid(r.x+mid(inside,peak),y+.041+(inside-edge)*pitch.slope*.5,r.z+z,
        2*depth,h-.08,Math.abs(peak-inside),pitch)
    }
  }
  b.pop()
}

export function rim(site,i,j,k,l,row,gap=null) {
  const {X,Z,ctx,r,b,tone}=site
  const y=floor(row)
  function run(x,z,w,d) {
    const along=w>d, alongX=along?1:0, alongZ=along?0:1
    const face=(height,inset,h,style)=>b.box(x,y+height,z,w+alongZ*inset,h,d+alongX*inset,style)
    face(.195,0,.39,tone.pier)
    face(.413,.062,.063,tone.lip)
    face(.476,.115,.069,flash)
    const posts=Math.max(2,Math.round(Math.max(w,d)/1.78))
    const rail=row===11||row===15||row===16||row===21
    if(rail) {
      face(.987,-.186,.069,blue)
      face(.718,-.201,.057,tone.sash)
      for(let n=0;n<=posts;n++) {
        const t=n/posts-.5
        b.rod([x+alongX*w*t,y+.502,z+alongZ*d*t],[x+alongX*w*t,y+.994,z+alongZ*d*t],.037,blue,4,.037,false)
      }
    }
    ctx.box(r.x+x,y+(rail?.5:.25),r.z+z,w,rail?1:.5,d)
  }
  const x=X(i)+.028,u=X(j)-.028,z=Z(k)+.028,v=Z(l)-.028
  const span=.263
  // Stop the two returns at the fanlight loft. The lower terrace
  // leaves a metre of the west edge open at the head of the fire stair.
  const start=row===16?X(2)+.15:x
  const left=row===16?Z(2)+.15:row===11?5.89:z+span/2
  if(gap!=='-z')run(mid(start,u),z,u-start+span,span)
  if(gap!=='+z')run(mid(x,u),v,u-x+span,span)
  if(gap!=='-x')run(x,mid(left,v-span/2),span,v-span/2-left)
  run(u,mid(z,v),span,v-z-span)
}
