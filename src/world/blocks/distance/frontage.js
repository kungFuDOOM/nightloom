import { Box3, FrontSide, Vector3 } from 'three'
import { Batch,rng } from '../../batch.js'
import { HOME,MILL } from './panes.js'

const cornice=0x674957, dark=0x4a3953, steel=0x425067
const red=0x954152, gold=0xb98457, jade=0x27605b

// A single sweep around the playable boundary. The towers and their more
// detailed street facades have different heights and separate sight lines.
export function frontageIndex(k,n){
  return n===8?14+k:k<0?1+n:27-n
}

export function crop(meshes,offsets,width,top){
  const bounds=Array.from({length:29},(_,i)=>{
    const k=Math.max(-5,Math.min(5,i-14))
    const n=Math.min(i-1,27-i,8)
    const x=12+k*82,z=n<0?-82.5:n*74-2
    return new Box3(new Vector3(x-width,-21,z-width),new Vector3(x+width,top,z+width))
  })
  return frustum=>{
    let first=bounds.length,last=0
    for(let i=0;i<bounds.length;i++)if(frustum.intersectsBox(bounds[i])){
      first=Math.min(first,i)
      last=i+1
    }
    for(let i=0;i<meshes.length;i++){
      const mesh=meshes[i]
      mesh.visible=last>0
      if(last>0)mesh.geometry.setDrawRange(offsets[first][i],offsets[last][i]-offsets[first][i])
    }
  }
}

// Continue the same windows and masonry on the first row across the avenues.
// Everything further back uses the smaller, prefiltered tower material.
export function frontage(atlas,washes){
  const masonry=new Batch(), glass=new Batch()
  // Index the western ends first and last. A street-level view can
  // trim the ordered index buffer to a handful of the nearest lots.
  const strips=Array.from({length:29},()=>[])
  const strip=(x,z)=>{
    const k=Math.round((x-12)/82), n=Math.round((z+2)/74)
    return strips[frontageIndex(k,n)]
  }
  const tile=i=>washes?.tiles[i]
  const plain=washes ? Array(4).fill([.127,.763]) : undefined
  const wall=(left,bottom,right,top,z,c,uv=plain)=>
    masonry.quad([left,bottom,z],[right,bottom,z],[right,top,z],[left,top,z],c,uv)
  const ledge=(l,h,r,z,depth,c)=>
    masonry.quad([l,h,z],[r,h,z],[r,h,z-depth],[l,h,z-depth],c,plain)

  function street(width,columns,pitch,mill,random,pick){
    const base=-19.27, upper=-14.85
    const shade=pick([jade,cornice,gold,red,steel])
    const stone={color:pick([0x906f69,0x81575e,0x87717a]),kind:'stone'}
    wall(-width/2,base,width/2,upper,.025,stone)
    const left=-(columns-1)*pitch/2
    const door=Math.floor(random()*columns)
    for(let i=0;i<columns;i++){
      const x=left+pitch*i, w=pitch*(mill?.43:.39)
      const y=i===door?base:-18.67
      if(mill&&i!==door&&random()<.67){
        wall(x-w,y,x+w,-15.91,.06,{color:steel,kind:'iron'})
        for(let step=0;step<4;step++)wall(x-w,y+.61*step+.16,x+w,y+.61*step+.22,.1,dark)
      }else{
        const state=i===door?'dark':random()<.29?'bright':'soft'
        const pane=atlas.pane('steel',state,Math.floor(random()*65536),false)
        glass.quad([x-w,y,.064],[x+w,y,.064],[x+w,-15.9,.064],[x-w,-15.9,.064],pane.style,pane.uv)
      }
    }
    if(mill)return
    const l=-width*.375,r=width*.43,z=.92
    masonry.quad([l,-15.98,z],[r,-15.98,z],[r,-15.23,.06],[l,-15.23,.06],{color:shade,kind:'cloth'},plain)
    wall(l,-16.19,r,-15.98,z,shade)
    wall(l,-16.07,r,-16.01,z+.02,0xd5ac8b)
    if(random()<.47){
      const x=l-.42
      masonry.box(x,-13.7,.93,.34,4.65,1.36,steel)
      const light={color:pick([0xdd5159,0x70efcb,0xff974e]),glow:1.48,kind:'light'}
      wall(x-.09,-15.91,x+.09,-11.52,1.66,light)
    }
  }

  function draw(foot,edge,axis,span,y,dye,kind,normal,seed){
    const roll=rng(seed),pick=a=>a[Math.floor(roll()*a.length)]
    const mill=kind===MILL, home=kind===HOME
    const shape=mill?'steel':home?'home':'arch'
    const sky=-14.85
    const w=span/2
    const rows=Math.max(1,Math.round((y-sky)/(mill?4:home?3.21:3.55)))
    const h=(y-sky)/rows
    const cols=Math.max(2,Math.round((span-1)/(mill?4.16:home?2.59:2.86)))
    const pitch=(span-.8)/cols, cw=Math.min(mill?1.69:.78,pitch*(mill?.34:.279))
    const trim=pick([0xb28879,0x995860,0xb69780,0xcba38d,0x866268])
    const material={color:dye,kind:mill||home?'brick':'stone'}
    const a=axis?edge:foot, c=axis?foot:edge
    const yaw=axis?normal*Math.PI/2:normal>0?0:Math.PI
    for(const b of [masonry,glass])b.push(a,0,c,yaw)
    wall(-w,-19.7,w,y,0,material,tile(home||mill?Math.floor(roll()*5):5))
    street(span,cols,pitch,mill,roll,pick)
    wall(-w,sky-.25,w,sky+.1,.26,cornice)
    ledge(-w,sky+.1,w,.26,.29,trim)
    const header=roll()<.43
    for(let j=0;j<cols;j++){
      const x=(j-(cols-1)*.5)*pitch
      if(mill||(!home&&j%2===0)){
        const x0=x-pitch*.5-.16
        wall(x0,sky+.1,x0+.3,y,.12,dye)
        wall(x0+.29,sky+.1,x0+.39,y,.09,dark)
      }
      for(let i=0;i<rows;i++){
        const p=roll(), state=p<.073?'bright':p<.329?'soft':'dark'
        const pane=atlas.pane(shape,state,Math.floor(roll()*410772),roll()<.5)
        const b=sky+h*(i+.177), t=b+.646*h
        const l=x-cw,r=x+cw
        glass.quad([l,b,.082],[r,b,.082],[r,t,.082],[l,t,.082],pane.style,pane.uv)
        if(mill)continue
        wall(l-.13,b-.17,r+.13,b,.158,trim)
        if(header||i===rows-1)wall(l-.16,t,r+.16,t+.21,.141,trim)
        if(p>.953&&i>0){
          const frame={kind:'zinc',color:0xa3a6b4}
          wall(l-.01,b,r-.47,b+.53,.48,frame)
          wall(l+.06,b+.11,r-.54,b+.42,.524,0x46425c)
          ledge(l-.01,b+.53,r-.47,.48,.44,0x938589)
        }
      }
    }
    if(mill)for(let i=1;i<rows;i++){
      const base=sky+i*h
      wall(-w,base-.21,w,base+.05,.19,dye)
      ledge(-w,base+.05,w,.19,.21,trim)
    }
    wall(-w,y-.43,w,y-.08,.21,cornice)
    wall(-w,y-.08,w,y,.28,trim)
    for(const b of [masonry,glass])b.pop()
  }

  function dress(x,z,w,d,y,dye,kind){
    if(!atlas)return 0
    const seed=Math.floor((x+483)*1097+(z+198)*17711)
    let mask=0
    const X=Math.abs(x-12)-356, Z=z-543
    if(X<47 && Z<46){
      const plan=strip(x,z)
      const face=(...args)=>plan.push(()=>draw(...args))
      const dir=x<12?1:-1
      if(X>0){
        face(z,x+dir*w*.5,true,d,y,dye,kind,dir,seed)
        mask|=dir>0?2:8
      }
      if(Z>0){
        face(x,z-d*.5,false,w,y,dye,kind,-1,seed+127)
        mask|=4
      }
      // The two exposed side walls where a cross street opens.
      if(X>0 && Z<=0){
        const center=z< -40?-82.5:Math.round((z+2)/74)*74-2
        const side=z>center?1:-1
        face(x,z+side*d*.5,false,w,y,dye,kind,side,seed+73)
        mask|=side>0?1:4
      }else if(Z>0 && X<=0){
        const center=12+82*Math.round((x-12)/82)
        const side=x>center?1:-1
        face(z,x+side*w*.5,true,d,y,dye,kind,side,seed+73)
        mask|=side>0?2:8
      }
      if(mask){
        const l=x-w*.5+.29,r=x+w*.5-.29,f=z+d*.5-.29,b=z-d*.5+.29
        plan.push(()=>masonry.quad([l,y+.61,f],[r,y+.61,f],[r,y+.61,b],[l,y+.61,b],
          {color:0x5b5361,kind:'tar'},tile(6+(seed&1))))
      }
    }
    return mask
  }

  function sidewalk(x,z,quay){
    if(atlas)strip(x,z).push(()=>pave(x,z,quay))
  }
  function pave(x,z,quay){
    masonry.push(x,-19.05,z)
    const half=quay?31.5:31
    const top={kind:'stone',color:0x8c8080}
    masonry.quad([-32,0,half],[32,0,half],[32,0,-half],[-32,0,-half],top,tile(5))
    for(let i=0;i<4;i++){
      masonry.push(0,0,0,i*Math.PI*.5)
      const w=i%2?half:32, d=i%2?32:half
      wall(-w,-.62,w,.02,d,{kind:'stone',color:0x65617a})
      ledge(-w,.035,w,d,.26,0xc1a091)
      for(let k=-w+3;k<w-1;k+=3)ledge(k,.025,k+.058,d-.28,3.82,0x726977)
      if(i%2){
        for(const t of [-1,1]){
          const x=t*18
          wall(x-.105,0,x+.105,7.8,d-.83,steel)
          wall(x-.91,7.63,x+.91,7.91,d-.78,steel)
          wall(x-.82,7.58,x+.82,7.69,d-.73,{color:0xffc18b,glow:1.67})
        }
      }
      masonry.pop()
    }
    masonry.pop()
  }

  function build(ctx){
    if(!atlas)return ()=>{}
    // Order the three edges as a U. Keep a single span per material and
    // trim one or both ends as they fall out of view during the swing.
    const offsets=[[0,0]]
    for(const edge of strips){
      for(const draw of edge)draw()
      offsets.push([masonry.indexCount,glass.indexCount])
      edge.length=0
    }
    const options={side:FrontSide,shadow:false}
    const meshes=[
      masonry.build(ctx,{...options,map:washes?.map,name:'Outlying lofts'}),
      glass.build(ctx,{...options,map:atlas.map,name:'Outlying windows'})
    ]
    return crop(meshes,offsets,33,49)
  }
  return {dress,sidewalk,build}
}
