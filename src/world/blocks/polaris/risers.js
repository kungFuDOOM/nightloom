import { rng } from '../../batch.js'
import { balconies } from './gallery.js'

// Block profiles, ordered upwards from the original masonry roof.
// Each successive ledge is a valid landing and swing apex.
const profiles={
  Terrace:[
    [169,203,68,98,20.2,6],
    [170.8,202,69,95.8,46.6,8],
    [169.8,198,71,94.3,66.4,6]
  ],
  Exchange:[
    [149.6,176.5,123,167.8,21.9,7],
    [150.8,175.9,124.2,165.9,55.2,9],
    [152.1,175,125.8,164.3,77.4,6],
    [151,175.5,125.6,164.55,110.7,9]
  ],
  'The canary':[[149.2,161.9,46.3,59.4,25.9,7]],
  'The Lark':[[149.8,161.7,73.6,82.8,37.3,9]],
  Elder:[[148.6,162.3,84.7,98.4,32,9],[150,161,86,97,55.1,7]],
  Combs:[[168.7,181.6,45.9,60.3,11.8,4]],
  'Fulton linen':[[185.9,203.3,45.9,61,51,12],[188.5,202,47.6,59.6,77.4,7]],
  'Cold storage':[[183.9,203.2,120.1,140.6,48,8]],
  Mantle:[[185.8,203.3,147.4,171.8,31.2,7],[187.5,201.9,150.8,170.7,64.7,9]]
}

const brass={color:0xb98462,kind:'iron'}
const bronze={color:0x924343,kind:'iron'}
const cream={color:0xedc497,kind:'stone'}
const copper={color:0x488780,kind:'zinc'}
const tar={color:0x4e4258,kind:'tar'}
const dusk={color:0x493952,kind:'iron'}
const sun={color:0xffca89,glow:1.32}
const enamel={color:0x206777,kind:'zinc'}
const ochre={color:0xe19a4f,kind:'iron'}

// Extruded facade sections with mitred corners, no overlapping caps.
export function cornice(b,w,y,points){
  let z=0,v=y
  for(const [h,d,paint] of points){
    b.quad([-w/2-z,v,z],[w/2+z,v,z],[w/2+d,h+y,d],[-w/2-d,h+y,d],paint)
    v=h+y;z=d
  }
}

function flute(b,x,y,top,w,z,paint,shade=paint){
  const l=x-w/2,r=x+w/2
  b.quad([l,y,z],[r,y,z],[r,top,z],[l,top,z],paint)
  b.quad([l,y,0],[l,y,z],[l,top,z],[l,top,0],shade)
  b.quad([r,y,z],[r,y,0],[r,top,0],[r,top,z],shade)
}

// A folded copper screen wraps the river corner of the Exchange. Five
// chisel points repeat the steep slope of the crest above the trading room.
// Keep the ribs and edge lights inside the climber's .35m wall offset.
function screen(b,width,i,y,top){
  const offset=(i===2?1:-1)*(width/2-6.4)
  for(let j=-2;j<=2;j++){
    const x=offset+j*1.33, depth=.28-.02*Math.abs(j)
    const a=top-1.32-Math.abs(j)*1.8, foot=y+.36
    const l=[x-.64,foot,.065], r=[x+.64,foot,.065], m=[x,foot,depth]
    const u=[l[0],a-1.61,.065], v=[r[0],a-1.61,.065], p=[x,a,depth]
    b.quad(l,m,p,u,j===0?ochre:enamel)
    b.quad(m,r,v,p,j===0?brass:copper)
    b.tri(u,p,v,cream)
    b.tri(l,r,m,dusk)
    b.quad([x-.053,foot,depth],[x+.053,foot,depth],[x+.053,a,depth],[x-.053,a,depth],cream)
    b.beam(p,j<0?u:v,.089,.088,sun)
  }
}

// A lattice strengthening the outside of the freight elevator shaft.
function hoist(b,stride,n,y,top,rows){
  const x=(1.5-n/2)*stride, span=stride/2+.09
  const left=x-span,right=x+span,step=(top-y-.52)/rows
  for(const a of [left,right])flute(b,a,y,top-.41,.32,.3,ochre,dusk)
  for(let j=0;j<rows;j++){
    const h=y+j*step+.39, side=j%2?1:-1
    b.beam([x+side*span,h,.21],[x-side*span,h+step,.21],.26,.13,brass)
    b.beam([x+side*span,h,.287],[x-side*span,h+step,.287],.12,.035,ochre)
    if(j%2===0){
      b.box(x,h,.14,span*2+.45,.28,.33,dusk)
      b.box(x,h+.06,.315,span*2+.45,.09,.044,ochre)
    }
  }
}

// Broad bands of shadow under the cap and the alternating solid / glazed
// jambs of the garment workshops. Keep a different silhouette on each lot.
const stonework={
  'The canary':[0xffcf8b,'home'],
  'The Lark':[0x80a293,'arch'],
  Elder:[0xf1b277,'home'],
  Combs:[0xbe725c,'arch'],
  'Fulton linen':[0xe29054,'steel'],
  'Cold storage':[0xd8724d,'steel'],
  Mantle:[0xffdea9,'arch']
}

function bays(id,width){
  const mill=stonework[id][1]==='steel'
  return Math.max(3,Math.round((width-1)/(mill?3.7:2.77)))
}
const panels=width=>Math.min(22,2*Math.round(width/3.67))

// Continue the upper window spacing and load-bearing piers down to
// street level. The extra depth of the podium becomes solid masonry.
export function groundBays(r,i){
  if(!profiles[r.id])return null
  const [l,u,b,v]=profiles[r.id][0]
  const width=i%2?v-b:u-l
  const shift=[(l+u)/2-r.x,r.z-(b+v)/2,r.x-(l+u)/2,(b+v)/2-r.z][i]
  const n=r.base?panels(width)/2:bays(r.id,width)
  const pitch=(r.base?width:width-1)/n
  const [trim,pattern]=stonework[r.id]??[r.id==='Exchange'?0xf0c59b:0xc4745b]
  return {n,pitch,shift,trim,pattern}
}

function loft(kit,r,w,d,x,z,y,top,rows){
  const {b,sash,atlas,elevations,medium}=kit
  const [trim,shape]=stonework[r.id]
  const mill=shape==='steel', palazzo=shape==='arch'
  const body={kind:palazzo?'stone':'brick',color:r.color}
  const mould={kind:'ceramic',color:trim}
  const random=rng(r.seed+rows*131)
  const pitch=(top-y-.52)/rows
  b.box(x,(y+top)/2,z,w,top-y,d,body)
  elevations(b,sash,x,z,w,d,(width,i,px,pz)=>{
    const n=bays(r.id,width)
    const stride=(width-1)/n
    const ww=stride*(mill?.8:palazzo?.57:.53),wh=pitch*(mill?.72:.67)
    const header=mill?mould:palazzo?copper:brass
    if(r.id==='Fulton linen'&&i===3&&y<10)hoist(b,stride,n,y,top,rows)
    const doors=balconies(kit,r,i,px,pz,n,stride,y,rows,pitch)
    for(let k=0;k<rows;k++){
      const sill=y+k*pitch+.67
      let lights=random()<.09
      for(let j=0;j<n;j++){
        const X=(j-(n-1)/2)*stride, l=X-ww/2, right=X+ww/2
        const level=random(), state=lights||level<.065?'bright':level<.32?'soft':'dark'
        const {style,uv}=atlas.pane(shape,state,r.seed+i*127+k*n+j,i===2)
        lights=lights&&random()<.72||level<.036
        const door=doors?.[k]===j
        const foot=door?sill-.257:sill
        sash.quad([l,foot,.077],[right,foot,.077],[right,sill+wh,.077],[l,sill+wh,.077],style,uv)
        if(door){
          const h=sill+wh-foot
          b.box(X,foot+h*.5,.106,.08,h,.068,dusk)
          for(const dx of [-.084,.084]){
            const u=X+dx
            b.quad([u-.022,foot+.84,.15],[u+.022,foot+.84,.15],
              [u+.022,foot+1.2,.15],[u-.022,foot+1.2,.15],ochre)
          }
          b.quad([l,foot,.12],[right,foot,.12],[right,foot+.18,.12],[l,foot+.18,.12],brass)
        }else if(!mill) b.quad([l-.1,sill-.1,.2],[right+.1,sill-.1,.2],
          [right+.1,sill,.13],[l-.1,sill,.13],mould)
      }
      if(doors?.[k]===undefined&&(mill||k===1||k===rows-1)){
        cornice(b,width,sill-.31,[[.04,.14,dusk],[.21,.19,header],[.25,0,body]])
      }
    }
    for(let k=0;k<=n;k++){
      const end=k===0||k===n, X=(k-n*.5)*stride
      if(!end&&!mill&&!palazzo)continue
      flute(b,X,y,top-.48,end?.54:.29,end?.26:.21,end?mould:body)
      if(palazzo)flute(b,X,y,top-.48,.12,.32,cream,brass)
    }
    cornice(b,width,top-.63,[[.23,.32,dusk],[.32,.44,header],[.51,.44,mould],
      [.57,.16,brass],[.64,.31,header],[.83,.31,header],[.84,-.17,cream],[.6,-.17,dusk]])
    medium.push(()=>{
      b.push(px,0,pz,i*Math.PI/2)
      if(palazzo){
        for(let j=0;j<n;j++) {
          const x=(j-(n-1)/2)*stride
          const span=stride*.42
          b.tri([x-span,top-.23,.51],[x+span,top-.23,.51],[x,top+.65,.18],mould)
          b.tri([x-span*.68,top-.17,.56],[x+span*.68,top-.17,.56],[x,top+.33,.4],copper)
        }
      }else{
        for(let j=0;j<n;j++){
          const x=(j-(n-1)/2)*stride
          b.box(x,top-.37,.29,.45,.51,.52,mould)
        }
      }
      b.pop()
    })
  })
  b.box(x,top-.009,z,w-.18,.084,d-.18,tar)
}

// Warm, copper-clad cantilevers over the old warehouse. The west elevation
// carries the load on a repeating truss. The trading floor on the larger
// block is ribbed with blue-green metal instead.
function office(kit,r,w,d,x,z,y,top,rows){
  const {b,glass,reflection,elevations,medium}=kit
  const exchange=r.id==='Exchange'
  const h=top-y,metal=exchange?copper:bronze
  const trim=exchange?cream:brass
  const origin=Math.max(0,Math.floor((y+4)/4.2))
  b.box(x,top-.17,z,w+.35,.34,d+.35,tar)
  b.box(x,y+.18,z,w+.18,.36,d+.18,metal)
  elevations(b,glass,x,z,w,d,(width,i,px,pz)=>{
    const cols=panels(width),half=width/2
    const start=Math.min(origin,24-rows)
    const uv=reflection.pane(true,i,(22-cols)/2,start,cols,rows)
    const mirror=exchange?y>70:y>19
    glass.quad([-half,y,0],[half,y,0],[half,top,0],[-half,top,0],{
      color:exchange?0x97ecf0:0xffb39a,kind:'glass',glow:i===2?.82:.45
    },mirror?[uv[1],uv[0],uv[3],uv[2]]:uv)
    for(let k=0;k<=cols;k+=2){
      const a=width*(k/cols-.5)
      const edge=k===0||k===cols
      const wide=edge||exchange&&k%4===0
      flute(b,a,y,top-.5,wide?.56:.22,wide?.16:.093,wide?trim:metal,metal)
      if(wide)flute(b,a,y,top-.5,.19,.198,metal,dusk)
    }
    if(exchange&&i>=2)screen(b,width,i,y,top)
    if(!exchange&&(i===0||i===2)){
      const side=i===0?1:-1
      const z=.211
      for(let k=0;k<4;k++){
        const s=-half+k*width/4,t=s+width/4
        const dy=k%2===0?1:0
        const a=[s,y+h*dy,z], c=[t,y+h*(1-dy),z]
        b.beam(a,c,.41,.144,trim,[0,0,1])
        b.beam([s,a[1],z+.09],[t,c[1],z+.09],.21,.048,side===1?bronze:cream,[0,0,1])
      }
    }
    cornice(b,width,top-1.11,[[.15,.22,dusk],[.24,.24,sun],[.49,.29,metal],
      [.59,.34,trim],[.81,.34,trim],[.84,.26,metal],[1.24,.26,metal],[1.26,-.12,trim],[1.11,-.12,dusk]])
    medium.push(()=>{
      b.push(px,0,pz,i*Math.PI/2)
      for(let j=1;j<rows;j+=exchange?3:1){
        cornice(b,width,y+j*h/rows,[[.15,.11,dusk],[.28,.15,metal],[.35,0,trim]])
      }
      b.pop()
    })
  })
}

export function risers(kit,r){
  let roof=r
  for(const [left,right,back,front,top,rows] of profiles[r.id]??[]){
    const w=right-left,d=front-back,x=left+w/2,z=back+d/2
    const y=roof.top
    kit.ctx.solid(x,(y+top)/2,z,w,top-y,d)
    const draw=r.base?office:loft
    draw(kit,r,w,d,x,z,y,top,rows)
    roof={...r,x,z,w,d,top}
  }
  return roof
}
