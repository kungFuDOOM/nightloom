const ink={color:0x3b3449,kind:'iron'}
const copper={color:0x43877f,kind:'iron'}
const terra={color:0x9e4f3c,kind:'brick'}
const sand={color:0xdbaf80,kind:'stone'}
const brass={color:0xc7864f,kind:'zinc'}
const light={color:0xffb475,glow:1.2}
const leaf={color:0x64975e,kind:'leaf'}
const shadow={color:0x365455,kind:'leaf'}
const linen={color:0xf7d5a7,kind:'paint'}
const quilt={color:0xb84858,kind:'paint'}

// Herbs and laundry sit on the outer rail, leaving the open deck clear.
function railGarden(b,x,y,seed){
  const paint=seed%2?brass:terra
  b.box(x,y+.84,1.74,1.19,.29,.34,paint)
  b.box(x,y+.96,1.74,1.26,.076,.4,sand)
  b.box(x,y+1,1.74,1.16,.012,.31,ink)
  for(let j=-2;j<=2;j++){
    const u=x+j*.217, h=y+1.21+.104*Math.sin(j+seed)
    const l=[u-.14,y+.99,1.73],r=[u+.12,y+.99,1.73]
    const v=[u+.06,h,2.01],w=[u-.11,h+.16,1.61]
    const p=[u,h+.11,1.81]
    b.tri(l,v,p,shadow)
    b.tri(v,r,p,leaf)
    b.tri(l,p,w,leaf)
    b.tri(w,p,r,shadow)
    if((j+seed)%2===0){
      const a=[u-.08,h+.08,1.85],c=[u+.069,h+.13,1.85],t=[u,h+.24,1.87]
      b.tri(a,c,t,seed%3?quilt:linen)
      b.tri(a,t,c,seed%3?quilt:linen)
    }
  }
}

function airing(b,x,y,seed){
  const paint=seed%2?quilt:copper
  const width=seed%3?.9:1.42, l=x-width/2,r=x+width/2
  b.quad([l,y+.94,1.72],[r,y+.94,1.72],[r,y+.94,1.49],[l,y+.94,1.49],paint)
  b.quad([l,y+.94,1.49],[r,y+.94,1.49],[r,y+.49,1.46],[l,y+.36,1.46],paint)
  const edge=(i,dy=0)=>[l+width*i/7,y+.31+dy+.054*Math.cos(i+.52),1.72+.032*(i%2)]
  for(let j=0;j<7;j++){
    b.quad(edge(j),edge(j+1),[l+width*(j+1)/7,y+.94,1.72],
      [l+width*j/7,y+.94,1.72],j===1||j===5?linen:paint)
    b.quad(edge(j,-.035),edge(j+1,-.035),edge(j+1),edge(j),linen)
  }
}

// Paired galleries, with the length and placement determined by the bays
// behind them. Cup-shaped fronts wrap around the corner flats.
export function balconies({b,ctx,medium,close},r,i,x,z,n,step,base,rows,pitch){
  const mantle=r.id==='Mantle', elder=r.id==='Elder'
  if(!(mantle&&(i===0||i===1)||elder&&i===3))return
  const rail=mantle?copper:terra
  const nx=[0,1,0,-1][i],nz=[1,0,-1,0][i]
  const yaw=i*Math.PI/2
  const doors=[]
  for(let k=1;k<rows;k++){
    if(k%4===0||i===1&&k%2)continue
    const cols=k%4===3?Math.min(n,3):2
    const a=(mantle?(i===0?-1:1):k%2?1:-1)*step*(n-cols)/2
    doors[k]=a>0?n-cols:cols-1
    const width=step*cols-.35,y=base+k*pitch+.27
    const L=a-width/2,R=a+width/2
    ctx.solid(x+a*nz+nx*.78,y,z-a*nx+nz*.78,nx?1.53:width,.24,nx?width:1.53,{tag:'platform'})
    const outline=[[L,0],[L,1.05],[L+.54,1.61],[R-.54,1.61],[R,1.05],[R,0]]
    const at=(j,h)=>[outline[j][0],y+h,outline[j][1]]
    for(let j=0;j<5;j++){
      b.quad(at(j,-.12),at(j+1,-.12),at(j+1,.13),at(j,.13),sand)
      // The lowest part of the parapet is solid.
      b.quad(at(j,.13),at(j+1,.13),at(j+1,.38),at(j,.38),rail)
      b.quad(at(j,.13),at(j,.38),at(j+1,.38),at(j+1,.13),ink)
      if(j>0){
        b.tri(at(0,.13),at(j,.13),at(j+1,.13),brass)
        b.tri(at(0,-.12),at(j+1,-.12),at(j,-.12),ink)
      }
    }
    medium.push(()=>{
      b.push(x,0,z,yaw)
      for(let j=0;j<5;j++){
        const p=at(j,.87),q=at(j+1,.87)
        b.rod(p,q,.054,rail,4,.054,false)
        b.rod(at(j,.28),p,.043,ink,4,.043,false)
      }
      for(let k=1;k<6;k++){
        const u=L+.54+(width-1.08)*k/6
        b.rod([u,y+.35,1.61],[u,y+.87,1.61],.038,rail,3,.038,false)
      }
      b.pop()
    })
    const seed=k+Math.round(base)+i
    close.push(()=>{
      b.push(x,0,z,yaw)
      if(seed%4!==0)railGarden(b,seed%3===0?L+1.3:R-1.3,y,seed)
      if(seed%3===1||seed%4===0)airing(b,L+1.52,y,seed)
      b.pop()
    })
  }
  return doors
}

// The old covered goods passage was retained when the exchange expanded.
export function passage({b,sash,atlas,ctx,medium}){
  const x=179.9,z=130.9,y=36.6
  b.box(x,y+1.93,z,8.11,3.87,3.12,ink)
  b.box(x,y,z,8.18,.45,3.83,copper)
  b.box(x,y+3.98,z,8.17,.29,3.71,brass)
  ctx.solid(x,y+1.95,z,8,4.35,3.43,{tag:'platform'})
  for(const s of [-1,1]){
    const yaw=s===1?0:Math.PI
    sash.push(x,y,z,yaw)
    b.push(x,y,z,yaw)
    for(let j=0;j<3;j++){
      const v=(j-1)*2.61
      const {style,uv}=atlas.pane('steel',j?'bright':'soft',3571+j+s*7,false)
      sash.quad([v-1.25,.38,1.61],[v+1.25,.38,1.61],[v+1.25,3.69,1.61],[v-1.25,3.69,1.61],style,uv)
    }
    for(let j=0;j<4;j++){
      const a=j*2-4
      const v=j%2===0?3.87:.08
      b.beam([a,v,1.77],[a+2,3.94-v,1.77],.17,.18,copper,[0,0,1])
    }
    b.box(0,3.82,1.85,8,.067,.061,light)
    b.pop()
    sash.pop()
  }
  medium.push(()=>{
    for(const k of [-1,1]){
      const u=x+3.94*k
      for(const v of [-1.26,1.26]){
        b.beam([u,y-2,z+v],[u-1.84*k,y,z+v],.21,.22,ink)
      }
    }
    for(let i=0;i<6;i++)b.box(x-3.53+i*1.42,y+4.14,z,.08,.11,3.71,sand)
  })
}
