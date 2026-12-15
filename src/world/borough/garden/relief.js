import { rng } from '../../batch.js'
import { bays } from '../fronts.js'
import { around, bone, brass, bronze, curb, deep, face, glaze, lamp, mix, panel, paving, sides } from './parcel.js'
import { lobby } from './lobby.js'

const ivory = {kind:'ceramic',color:0xffdbab}
const red = {kind:'ceramic',color:0x943d40}
const gold = {kind:'zinc',color:0xe59d50}
const rail = {kind:'iron',color:0x3b3846}

function kite(b,x,y,z,w,h,style) {
  b.quad([x-w,y,z],[x,y-h,z],[x+w,y,z],[x,y+h,z],style)
}

function frond(b,x,y,z,w,h,style) {
  for(const sign of sides) {
    b.quad([x,y,z],[x+sign*w*.59,y+h*.2,z],[x+sign*w,y+h*.84,z],
      [x+sign*w*.48,y+h*.66,z],style)
  }
  kite(b,x,y+h*.56,z+.017,w*.26,h*.56,style)
}

// One frieze along the principal frontage of a tile house. A stepped
// breast wall lifts the ceramic pattern clear of the uppermost windows.
export function frieze(p,m,nx,nz,motif) {
  const f=face(m,nx,nz), y=m.top
  const n=Math.max(3,2*Math.floor((f.width-1)/4.1)+1)
  const w=(f.width-.85)/n
  const field=motif==='iris' ? glaze : {kind:'ceramic',color:mix(m.accent,0x203848,.48)}
  const half=Math.floor(n*.5), span=f.width-.64
  p.solid(f.x+nx*.15,y+.38,f.z+nz*.15,span,.76,.28,{yaw:f.yaw,grip:false,roof:false,tag:'parapet'})
  p.face(f,125,b=>{
    b.box(0,y+.36,.15,span,.82,.28,field)
    b.box(0,y+.81,.15,span+.09,.15,.43,bone)
    b.box(0,y+.13,.27,span,.085,.2,bronze)
    for (let i=-half; i<=half; i++) {
      const x=i*w
      if(i===0||Math.abs(i)===half){
        const h=i===0?1.43:1.11
        b.box(x,y+h*.5,.24,w*.82,h,.42,ivory)
        b.box(x,y+h,.25,w*.91,.17,.55,bronze)
        panel(b,x,y+h*.54,.51,w*.66,h*.68,field)
        frond(b,x,y+h*.26,.59,w*.23,h*.46,brass)
      }else{
        if(motif==='iris') {
          frond(b,x,y+.21,.37,w*.39,.46,ivory)
          kite(b,x,y+.4,.42,.081,.19,red)
        }else{
          for (const s of sides) {
            const a=x+s*w*.47
            b.quad([x,y+.19,.37],[a,y+.52,.37],[a,y+.68,.37],[x,y+.36,.37],brass)
          }
          kite(b,x,y+.59,.37,w*.135,.128,ivory)
        }
      }
    }
  })
  p.face(f,70,b=>{
    for (let i=-half+.5; i<half; i++) {
      b.box(i*w,y+.46,.33,.077,.52,.13,bronze)
      kite(b,i*w,y+.46,.418,.108,.147,ivory)
    }
    // Sun-bleached edge on the cap. Broken joints in the long course.
    panel(b,0,y+.847,.39,span,.041,ivory)
    for(let i=-half+.5; i<half; i++) panel(b,i*w,y+.79,.405,.037,.133,bronze)
  })
}

function pilasters(f,mode,fn) {
  const {cols,x0,w,ww,y0,h,rows}=bays(f)
  if(!rows)return
  const slide=f.width/2
  const stride=mode==='rail' ? 4 : mode==='shade' ? 2 : 3
  const start=Math.max(1,Math.ceil((-slide-x0)/w+.5))
  for(let i=start; i<cols; i++) {
    const x=x0+(i-.5)*w
    if(x>=slide-.015)break
    const edge=!f.arcWidth && (i===1||i===cols-1)
    if(!edge && i%stride) continue
    const section=Math.min(.67, Math.max(mode==='flame'?.34:.16,(w-ww)*.79))
    fn(x,y0,f.top,section,edge,h,rows)
  }
}

function blade(b,x,start,end,width,out,front,flank) {
  const l=x-width*.5, r=x+width*.5
  panel(b,x,(end+start)*.5,out,width,end-start,front)
  for (const a of [l,r]) b.quad([a,start,-.018],[a,start,out],[a,end,out],[a,end,-.018],flank)
  paving(b,x,end,out*.49,width,out*1.02,front)
}

// Relief follows the actual horizontal module, including around a round
// corner. No ornamental line runs through the middle of an opening.
export function ribs(p,tiers,mode) {
  const clay=mode==='flame', belt=mode==='rail'
  for (const m of tiers) m.trim=false
  const skin={color:mix(tiers[0].color,clay?0xf6bf8c:0xb9d3cd,clay?.57:.49),
    kind:clay?'ceramic':'zinc'}
  const side={color:mix(tiers[0].color,clay?0x59303a:0x14384b,.56),
    kind:clay?'brick':'iron'}
  const tip=clay?ivory:brass
  const dist=belt?.22:clay?.275:.242
  p.draw(240,b=>{
    for (const m of tiers) around(b,m,f=>{
      if(f.arcWidth||f.width<10)return
      pilasters(f,mode,(x,y,t,w,edge)=>{
        if(edge) panel(b,x,(y+t)*.5,dist,w,t-y,skin)
      })
    })
  })
  p.draw(125,b=>{
    for(const m of tiers) around(b,m,f=>{
      const {h,rows,y0}=bays(f)
      if(!rows)return
      const span=f.width
      pilasters(f,mode,(x,y,t,w,edge)=>{
        if(edge && span>=10){
          for(const s of sides){
            const v=x+s*w*.5
            b.quad([v,y,0],[v,y,dist],[v,t,dist],[v,t,0],side)
          }
        }else{
          blade(b,x,y,t,w,dist,skin,side)
        }
        if(clay){
          panel(b,x,y+(t-y)*.5,dist+.083,w*.25,t-y,bronze)
          b.box(x,t-.97,dist*.8,w*1.22,1.65,dist*.82,side)
          frond(b,x,t-1.65,dist*1.21+.08,w*.58,1.2,tip)
          panel(b,x,y+.59,dist+.105,w*.96,1.16,glaze)
        }else if(!belt){
          panel(b,x,y+(t-y)*.5,dist+.078,w*.33,t-y,tip)
        }
      })
      if(belt) {
        for(let j=1;j<rows;j+=3) {
          const y=y0+h*j
          b.quad([-span*.5,y,0],[span*.5,y,0],[span*.5,y,.32],[-span*.5,y,.32],side)
          panel(b,0,y+.05,.32,span,.23,skin)
        }
      }else {
        const step = clay ? 10 : 6
        for(let j=step; j<rows-1; j+=step) {
          const y=y0+h*j
          panel(b,0,y,.085,span,clay?.34:.29,side)
          panel(b,0,y+.055,.17,span,.083,tip)
        }
      }
    })
  })
  p.draw(70,b=>{
    for(const m of tiers)around(b,m,f=>{
      if(f.arcWidth && !clay)return
      pilasters(f,mode,(x,y,t,w,edge,h,count)=>{
        if(clay){
          for(let j=0; j<count; j+=2) {
            const a=y+j*h
            panel(b,x,a+.059,dist+.124,w+.04,.066,tip)
          }
          kite(b,x,t-.98,dist+.253,w*.16,.29,red)
        }else if(!belt&&edge){
          for(let j=1;j<count;j++) {
            const a=y+j*h
            b.quad([x-.21,a,.09],[x+.21,a,.09],[x+.21,a,.28],[x-.21,a,.28],deep)
          }
        }
      })
    })
  })
}

// Hand-set fanlights and a brass vestibule at the principal entrances.
// Plate-glass panels on either side carry dark, broken reflections of
// the opposite street. Warm light shows through the transoms.
function vestibule(b,w,y,edge,pier,palette,seed,atlas) {
  const random=rng(seed), top=y-curb
  b.push(0,curb,0)
  panel(b,0,top*.5,.065,w,top,deep)
  b.box(0,top-.18,.127,w,.36,.27,pier)
  b.box(0,top-.43,.19,w,.116,.397,bronze)
  const door=3.35, run=(w-door)*.5, bays=Math.max(1,Math.round(run/3.16)), pitch=run/bays
  const hi=top-.5
  for(const s of sides) {
    for(let j=0;j<bays;j++){
      const x=s*(door/2+pitch*(.5+j)), broad=pitch*.5-.165
      const tint=random()<.42 ? palette : 0x525369
      panel(b,x,hi/2+.23,.151,pitch-.25,hi-.52,{kind:'glass',color:tint,glow:-.23})
      panel(b,x,hi-.41,.216,pitch-.12,.52,{kind:'glass',color:0xefad75,glow:-.76})
      panel(b,x,hi-.69,.282,pitch,.105,bronze)
      const k=x+s*pitch*.5
      b.box(k-s*.093,hi*.5,.186,.238,hi,.386,pier)
      b.box(k-s*.093,.341,.229,.369,.682,.451,edge)
      b.box(x,.25,.22,pitch-.1,.5,.42,edge)
      panel(b,x,hi*.5-.1,.228,.07,hi-1.13,brass)
      if(!atlas){
        const l=x-broad, r=x+broad
        b.quad([l,.58,.218],[l+(r-l)*.29,.58,.218],[r,hi-.85,.218],[l+(r-l)*.8,hi-.85,.218],
          {kind:'glass',color:mix(tint,0xeda677,.28),glow:-.31})
      }
    }
    b.box(s*1.6,hi*.5,.241,.24,hi,.48,edge)
    b.box(s*1.6,hi-.15,.256,.347,.28,.61,brass)
    panel(b,s*.69,1.27,.202,1.34,2.54,bronze)
    panel(b,s*.69,1.36,.261,1.13,2.01,{kind:'glass',color:0x644b51,glow:-.3})
    panel(b,s*.69,1.14,.326,1.15,.115,gold)
    panel(b,s*.69,.24,.33,1.15,.19,brass)
    b.box(s*.22,1.31,.363,.069,.61,.15,brass)
    b.box(s*1.61,1.96,.536,.233,.88,.16,lamp)
  }
  panel(b,0,2.78,.214,2.94,.36,lamp)
  for(let j=-3;j<=3;j++) panel(b,j*.4,2.78,.256,.057,.36,bronze)
  paving(b,0,.028,.62,3.21,1.18,{kind:'cloth',color:palette})
  for (const s of sides) paving(b,1.49*s,.049,.62,.059,1.18,gold)
  b.pop()
}

export function marquee(p,m,nx,nz,w,out,colour,kind='deco') {
  const f=face(m,nx,nz)
  f.shop=false
  out=Math.min(out,1.14+Math.min(nx>0?56-f.x:nx<0?f.x:56,nz>0?p.depth-f.z:nz<0?f.z:p.depth))
  const {y0}=bays(f), y=curb+3.25
  w=Math.min(w,f.width-.62)
  const palette=colour??[0x287572,0x762e3e,0x364958,0x75455b][m.seed%4]
  const enamel={kind:'ceramic',color:palette}
  const pier={kind:'stone',color:mix(m.color,0xf0cea5,.49)}
  const bevel=Math.min(.82,out*.43), h=.49
  p.solid(f.x+nx*out/2,y,f.z+nz*out/2,w,h,out,{yaw:f.yaw,grip:false})
  p.face(f,Infinity,b=>{
    const c=w*.5, a=c-bevel, d=out-bevel
    const corners=[[-c,0],[-c,d],[-a,out],[a,out],[c,d],[c,0]]
    for(let i=0;i<corners.length;i++){
      const [u,v]=corners[i], [r,t]=corners[(i+1)%corners.length]
      b.quad([u,y-h/2,v],[r,y-h/2,t],[r,y+h/2,t],[u,y+h/2,v],enamel)
      for(const q of [y-h/2,y+h/2])b.tri([0,q,d*.5],[r,q,t],[u,q,v],enamel)
    }
  })
  p.face(f,240,b=>{
    const h=y0-curb
    panel(b,0,curb+h*.5,.033,f.width,h,deep)
    panel(b,0,curb+h-.917,.054,f.width-.23,.56,{kind:'glass',color:0xa37b67,glow:-.54})
  })
  p.face(f,125,b=>{
    for(const s of sides) {
      const a=s*(w*.5-bevel),c=s*w*.5
      b.beam([a,y+.246,out],[c,y+.246,out-bevel],.089,.11,brass)
      b.beam([a,y-.2,out],[c,y-.2,out-bevel],.089,.081,gold)
    }
    b.box(0,y+.25,out,w-2*bevel,.11,.136,brass)
    b.box(0,y-.211,out,w-2*bevel,.065,.107,gold)
    b.box(0,y-.258,out*.52,w-2*bevel-.25,.034,out*.75,0x765357)
    for(const s of sides) {
      const a=s*w*.319
      b.beam([a,y+.24,out-.05],[a,y0+.22,.035],.055,.063,deep)
    }
    // Small enamel sunflower above the centre doors.
    for(let i=-3;i<=3;i++){
      const q=i*.36
      const r=.86-Math.abs(i)*.068
      b.tri([0,y-.12,out+.084], [Math.sin(q-.148)*r,y+Math.cos(q-.148)*r,out+.084],
        [Math.sin(q+.148)*r,y+Math.cos(q+.148)*r,out+.084],Math.abs(i)%2?bronze:brass)
    }
    panel(b,0,y-.023,out+.129,.42,.32,lamp)
  })
  // The shop windows, centre doors and their lamps stand proud of
  // the masonry. Keep the camera in front of each glazed face.
  const trim={yaw:f.yaw,tag:'trim',player:false,roof:false,grip:false}
  p.solid(f.x+nx*.14,(curb+y0)/2,f.z+nz*.14,f.width,y0-curb,.28,trim)
  for(const s of sides){
    p.solid(f.x+s*nz*1.6+nx*.24,(curb+y0-.5)/2,f.z-s*nx*1.6+nz*.24,
      .24,y0-curb-.5,.48,trim)
    p.solid(f.x+s*nz*1.61+nx*.56,curb+1.96,f.z-s*nx*1.61+nz*.56,
      .36,1.05,.26,trim)
  }
  p.face(f,105,b=>vestibule(b,f.width,y0,enamel,pier,palette,m.seed,p.letterAtlas))
  lobby(p,f,y0,out,kind)
  p.face(f,42,b=>{
    const n=Math.floor((w-2*bevel)/.24)
    for(let j=0;j<n;j++) {
      const x=(j-(n-1)*.5)*.239
      if(Math.abs(x)<.62)continue
      kite(b,x,y-.01,out+.035,.052,.051,j%19===3?gold:lamp)
    }
    for(const s of sides){
      for(let j=1;j<=3;j++) {
        const x=s*j*(w-.82)/8
        b.box(x,y-.29,out*.7,.24,.032,.15,lamp)
      }
      // Brass door pulls and hinges.
      for(const t of [.43,2.06]) b.box(s*1.291,curb+t,.326,.052,.21,.068,brass)
      b.box(s*1.61,curb+1.96,.639,.059,.88,.077,rail)
      b.box(s*1.61,curb+1.49,.56,.36,.108,.26,gold)
      b.box(s*1.61,curb+2.43,.56,.36,.108,.26,gold)
      b.box(s*w*.319,y0+.19,.136,.237,.258,.23,bronze)
    }
  })
}
