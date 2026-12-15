import { Matrix4 } from 'three'
import { risers, cornice, groundBays } from './risers.js'
import { crowns } from './roofs.js'
import { lobby } from './lark.js'
import { fire } from '../fire.js'
import { tanks } from '../tanks.js'

const ledge={color:0xc09581,kind:'stone'}
const iron={color:0x44475d,kind:'iron'}
const roof={color:0x66596c,kind:'tar'}
const lime={color:0xd6b698,kind:'stone'}
const lip={color:0xa67770,kind:'stone'}
const lamp={color:0xffbb8a,glow:1.6}
const shallow=new Matrix4().makeScale(1,1,.6)

export function avenue(kit){
  const {b,sash,ctx,atlas,art,storefronts,tall,solid,elevations,random,close,medium}=kit
  const seed=()=>Math.floor(random()*16384)
  function window(x,y,z,w,h,type,state){
    const {uv,style}=atlas.pane(type,state,seed(),random()<.48)
    const l=x-w/2, r=x+w/2
    sash.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],style,uv)
  }

  function storefront(f,n,entry,shop,exchange){
    const {width,x,z,nx,nz}=f
    const pitch=(width-.9)/n
    const cladding=entry?lime:ledge
    for(let k=0;k<n;k++){
      const door=k===(n>>1)
      const x=(k-(n-1)/2)*pitch
      if(door){
        b.box(x,-17.54,.079,pitch-.41,3.24,.12,iron)
        window(x,-18.58,.17,pitch-.69,2.53,'steel','soft')
        b.box(x,-17.43,.24,.1,3.08,.1,iron)
        b.box(x,-17.91,.27,pitch-.42,.08,.09,lime)
      }else window(x,-18.6,.075,pitch-.38,2.73,'steel',entry||random()<.35?'bright':'soft')
      if(k) b.box(x-pitch/2,-17.19,.11,.32,3.94,.35,cladding)
    }
    b.box(0,-15.42,.21,width,.49,.42,cladding)
    if(entry){
      b.box(0,-15.76,.59,width-.42,.14,1.25,iron)
      b.box(0,-15.73,1.15,width-.42,.19,.17,shop)
      for(let j=1;j<n;j++) b.box((j-n/2)*pitch,-15.82,.7,.09,.06,.82,lamp)
      ctx.solid(x+nx*.61,-15.76,z+nz*.61,nx?1.22:width-.42,.18,nx?width-.42:1.22,
        {tag:'platform',grip:false})
      if(exchange)lobby(kit,f,pitch,n)
    }
  }

  const uses={r:'retail',e:'entry',s:'shutter',d:'dock',p:'stoop'}
  function lot(id,left,right,back,front,top,levels,brick,type,faces,props={}){
    const w=right-left,d=front-back,x=left+w/2,z=back+d/2
    const home=type==='home', steel=type==='steel'
    const body={color:brick,kind:type==='arch'?'stone':'brick'}
    const r={id,x,z,w,d,top,near:false,seed:seed(),color:brick,
      use:home?'home':steel?'mill':'deco',...props}
    solid(x,(top-19.2)/2,z,w,19.2+top,d,body)
    b.box(x,top-.38,z,w+.56,.24,d+.56,ledge)
    b.box(x,top-.17,z,w+.44,.3,d+.44,lip)
    b.box(x,top,z,w-.13,.08,d-.13,roof)
    const upper=risers(kit,r)
    if(crowns[id]) crowns[id](kit,upper)
    else if(!props.base){
      const parts=[]
      b.push(upper.x,0,upper.z)
      tanks(b,upper,ctx,parts)
      b.pop()
      close.push(()=>{
        b.push(upper.x,0,upper.z)
        for(const detail of parts)detail()
        b.pop()
      })
    }
    elevations(b,sash,x,z,w,d,(width,i,px,pz)=>{
      cornice(b,width,top,[[.29,.035,body],[.34,.18,lip],[.46,.18,ledge],
        [.46,-.26,ledge],[0,-.26,body]])
      const front=faces[i]
      if(front==='-')return
      const street='relp'.includes(front)
      const arch=type==='arch'
      const grid=groundBays(r,i)
      const n=grid?.n??Math.max(2,Math.round((width-1)/2.8))
      const pitch=grid?.pitch??(width-1)/n, step=(top+14.88)/levels
      const shift=grid?.shift??0
      const pattern=grid?.pattern??type
      const stone=grid?{kind:'stone',color:grid.trim}:ledge
      const ww=pitch*(steel?.77:arch?.56:.54), wh=step*(steel?.67:.64)
      const yaw=i*Math.PI/2, nx=[0,1,0,-1][i], nz=[1,0,-1,0][i]
      const f={r,seed:seed(),width,yaw,x:px,z:pz,nx,nz,cols:n,pitch,ww,wh,
        sills:Array.from({length:levels},(_,k)=>k*step-14.4),
        escape:props.escape===i,store:uses[front]}
      if(f.store&&storefronts){
        art.push(px,0,pz,yaw)
        // Shallow lintels over the theater's service door and the
        // Mantle shop keep the running line clear of their fascias.
        const flush=(id==='Mantle'&&front==='r')||(id==='The Lark'&&front==='e')
        if(flush){b.push(shallow);art.push(shallow)}
        storefronts.front(b,art,f,ctx,flush ? .6 : 1)
        if(flush){art.pop();b.pop()}
        art.pop()
      }else storefront(f,Math.max(3,Math.round(width/3.38)),street,iron,id==='Exchange')
      if(f.escape||home&&street)medium.push(()=>{
        const x=px+nz*shift,z=pz-nx*shift
        b.push(x,0,z,yaw)
        if(!f.escape)b.push(shallow)
        fire(b,{...f,x,z},ctx)
        if(!f.escape)b.pop()
        b.pop()
      })
      for(let k=0;k<levels;k++){
        const y=k*step-14.81
        for(let col=0;col<n;col++){
          const x=shift+(col-(n-1)/2)*pitch
          const v=random()
          window(x,y+.41,.07,ww,wh,pattern,v<.081?'bright':v<.35?'soft':'dark')
        }
      }
      medium.push(()=>{
        b.push(px,0,pz,yaw)
        for(let k=0;k<levels;k++){
          const y=k*step-14.81
          if(!steel){
            for(let col=0;col<n;col++){
              const x=shift+(col-(n-1)/2)*pitch
              const l=x-ww/2-.15, h=x+ww/2+.15, a=y+.38
              b.quad([l,a-.09,.02],[h,a-.09,.02],[h,a-.06,.23],[l,a-.06,.23],lip)
              b.quad([l,a-.06,.23],[h,a-.06,.23],[h,a+.06,.23],[l,a+.06,.23],ledge)
              b.quad([l,a+.06,.23],[h,a+.06,.23],[h,a+.09,.02],[l,a+.09,.02],ledge)
              if(home&&street)b.box(x,y+.53+wh,.082,ww+.26,.2,.22,lip)
            }
          }
          if(steel||k===levels-1)
            cornice(b,width,y+.24,[[0,.19,iron],[.19,.21,steel?lip:ledge],[.23,0,ledge]])
        }
        for(let k=0;k<=n;k+=steel?1:n){
          const x=shift+(k-n/2)*pitch
          b.box(x,(top-15.05)/2,.076,.53,top+15.05,.22,body)
          b.box(x,top-.83,.145,.69,.52,.31,stone)
        }
        if(grid)for(let k=0;k<=n;k++){
          const end=k===0||k===n,x=shift+(k-n/2)*pitch
          if(!end&&pattern!=='arch')continue
          const w=end?.18:.083
          b.quad([x-w,-15.16,.25],[x+w,-15.16,.25],[x+w,top-.53,.25],[x-w,top-.53,.25],stone)
          b.quad([x-w,-15.16,.25],[x-w,top-.53,.25],[x-w-.09,top-.53,0],[x-w-.09,-15.16,0],lip)
          b.quad([x+w,-15.16,.25],[x+w+.09,-15.16,0],[x+w+.09,top-.53,0],[x+w,top-.53,.25],lip)
        }
        b.pop()
      })
    })
  }
  // The former warehouse and exchange buildings now carry the towers.
  if(tall){
    lot('Exchange',148,178,121,170,-4,3,0xb18e80,'arch','ldll',{base:true})
    lot('Cold storage',183,204,119,141.5,18.3,9,0x973e37,'steel','dsrs',{tank:true,awning:11})
    lot('Mantle',185,204,146,173,5.3,6,0xb88f68,'arch','resd',{awning:15})
  }else{
    lot('Terrace',168,204,67,99,.4,4,0x8b5057,'steel','leds',{base:true})
    lot('The canary',148,162.8,45,60.8,2.3,5,0xcb8041,'home','-ser',{awning:13,escape:2})
    lot('Glue pot',148,164,61,72.2,-1.8,4,0xb18164,'home','-s-p')
    lot('The Lark',148,162.4,72.4,83.6,6.4,6,0x556277,'home','-e-t')
    lot('Elder',148,163,83.8,99,-.4,4,0x9d4b36,'arch','rs-e',{awning:19})
    lot('Combs',168,185,45,61.5,-3.8,3,0xd4ad7a,'arch','d-rr',{awning:18})
    lot('Fulton linen',185.2,204,45,62,8.6,6,0x734556,'steel','dsr-',{awning:16,stack:true})
  }
}
