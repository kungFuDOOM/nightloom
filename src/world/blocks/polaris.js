import { FrontSide } from 'three'
import { crests } from './polaris/crests.js'
import { passage } from './polaris/gallery.js'
import { Batch, rng } from '../batch.js'
import { glazing } from './polaris/glaze.js'
import { avenue } from './polaris/avenue.js'
import { decks } from './polaris/decks.js'
import { lark } from './polaris/lark.js'

const alloy={color:0x7d7f94,kind:'zinc'}
const slate={color:0x444054,kind:'iron'}
const bronze={color:0x9b6360,kind:'iron'}
const tile={color:0xd3af9e,kind:'stone'}
const ivory={color:0xe5c0a3,kind:'ceramic'}
const glow={color:0xffae86,glow:1.36}
const aviation={color:0xff3347,glow:2.5}

// +Z, +X, -Z, -X. Facade space always looks out onto +Z.
function elevations(b,ink,x,z,w,d,draw) {
  const faces=[[x,z+d/2,w],[x+w/2,z,d],[x,z-d/2,w],[x-w/2,z,d]]
  for(let i=0;i<4;i++){
    const [px,pz,width]=faces[i]
    b.push(px,0,pz,i*Math.PI/2)
    ink?.push(px,0,pz,i*Math.PI/2)
    draw(width,i,px,pz)
    b.pop()
    ink?.pop()
  }
}

function terraces({b,glass,reflection,ctx,solid,tall,medium}){
  const pitch=tall?1.7:1.8, step=tall?3.7:3.3
  const bottom=tall?110.7:66.4
  function wing(col,row,nx,nz,level,floors){
    const w=nx*pitch, d=nz*pitch
    const x=(tall?151:169.8)+col*pitch+w/2
    const z=(tall?126.5:66.6)+row*pitch+d/2
    const y=bottom+level*step, h=floors*step, top=y+h
    const right=tall?22:18
    const offsets=[col,right-row-nz,right-col-nx,row]
    ctx.solid(x,y+h/2,z,w,h,d)
    // Let the actual glass panels enclose the building. Slightly inset
    // slabs leave the printed texture crisp from right across the city.
    b.box(x,top-.23,z,w+.55,.34,d+.55,tall?slate:tile)
    b.box(x,top-.1,z,w+.24,.15,d+.24,slate)
    // Paving stops where each successive tower comes through the deck.
    const stone=rng(179+col*100+row)
    for(let j=0;j<nz;j++){
      for(let k=0;k<nx;k++){
        const u=col+k, v=row+j
        if(!tall){
          if(level===0 && u>=3 && v<13) continue
          if(level===4 && u<16 && v>=4) continue
          if(level===8 && u>=5 && v<13) continue
        }
        const l=x-w/2+k*pitch+.02, a=z-d/2+j*pitch+.02
        const r=l+pitch-.04,c=a+pitch-.04,t=top+.042
        b.quad([l,t,c],[r,t,c],[r,t,a],[l,t,a],{
          color:tall?0x7c7584:0x94808a,kind:'stone',ao:.89+stone()*.16
        })
      }
    }
    if(!tall){
      b.box(x,y+.13,z,w+.34,.27,d+.34,slate)
      b.box(x,y+.31,z,w+.4,.11,d+.4,bronze)
    }
    elevations(b,glass,x,z,w,d,(width,dir,px0,pz0)=>{
      const half=width/2, cols=dir%2?nz:nx
      const uv=reflection.pane(tall,dir,offsets[dir],level,cols,floors)
      const pane={color:tall&&dir!==2?0xd8f6ff:0xffffff,kind:'glass',glow:dir===2?.86:.56}
      glass.quad([-half,y,0],[half,y,0],[half,top,0],[-half,top,0],pane,uv)

      if(tall){
        // Fluted fins split into copper ribs where the shafts terminate.
        for(let k=0;k<=cols;k++){
          const major=k===0||k===cols
          const px=k*pitch-half
          const light=major||k%4===0
          const depth=major?.5:light?.37:.17
          if(light)b.box(px,y+h/2,depth*.32,major?.45:.22,h+.38,depth,major?tile:bronze)
          if(major){
            b.box(px,top-.25,.28,.26,1.5,.41,ivory)
            b.box(px,top-.3,.52,.07,1,.05,glow)
          }
          if(light){
            b.box(px,top-1.5,.18,.32,2.96,.34,bronze)
            b.box(px,top-.48,.18,.51,.68,.47,tile)
          }
        }
        medium.push(()=>{
          b.push(px0,0,pz0,dir*Math.PI/2)
          for(let k=1;k<cols;k++){
            if(k%4===0)continue
            const u=k*pitch-half
            b.quad([u-.08,y,0],[u+.04,y,.16],[u+.04,top,.16],[u-.08,top,0],alloy)
            b.quad([u+.04,y,.16],[u+.08,y,0],[u+.08,top,0],[u+.04,top,.16],slate)
          }
          for(let k=4;k<floors;k+=4){
            const a=y+k*step+.18
            b.quad([-half,a,.2],[half,a,.2],[half,a+.16,.2],[-half,a+.16,.2],alloy)
            b.quad([-half,a+.16,.2],[half,a+.16,.2],[half,a+.31,.03],[-half,a+.31,.03],slate)
          }
          b.pop()
        })
        b.box(0,top-.66,.13,width,.4,.39,bronze)
        b.box(0,top-.54,.34,width,.09,.1,glow)
      }else{
        for(let k=1;k<floors;k++){
          const py=y+k*step
          b.box(0,py+.24,.14,width+.51,.43,.45,bronze)
          b.box(0,py+.49,.17,width+.63,.12,.57,ivory)
        }
        medium.push(()=>{
          b.push(px0,0,pz0,dir*Math.PI/2)
          for(let k=2;k<cols;k+=2){
            const a=k*pitch-half
            b.quad([a-.06,y,0],[a,y,.16],[a,top,.16],[a-.06,top,0],slate)
            b.quad([a,y,.16],[a+.06,y,0],[a+.06,top,0],[a,top,.16],bronze)
          }
          b.pop()
        })
        b.box(0,top-.72,.17,width+.38,.57,.38,bronze)
        b.box(0,top-.92,.4,width,.1,.12,glow)
        b.box(0,top-.21,.26,width+.86,.39,.39,ivory)
        for(const end of [-1,1]){
          const x=end*(half-.23)
          b.box(x,y+h/2,.21,.56,h,.38,tile)
          b.box(x+end*.24,y+h/2,.24,.12,h,.41,ivory)
        }
      }
    })
  }

  function crown(x,z,y,w,d,h) {
    solid(x,y+h/2,z,w,h,d,slate)
    b.box(x,y+h-.12,z,w+.54,.31,d+.54,alloy)
    elevations(b,null,x,z,w,d,(a,dir)=>{
      for(let k=.43;k<h-.39;k+=.35){
        b.quad([-a/2,y+k,0],[a/2,y+k,0],[a/2,y+k-.08,.22],[-a/2,y+k-.08,.22],slate)
        b.quad([-a/2,y+k-.08,.22],[a/2,y+k-.08,.22],[a/2,y+k+.12,0],[-a/2,y+k+.12,0],alloy)
      }
      for(let k=-a/2;k<=a/2;k+=1.5)
        b.box(k,y+h/2,.11,.19,h+.25,.41,tile)
      b.box(0,y+h-.29,.18,a,.1,.16,glow)
      if(dir===2){
        b.box(.5,y+1.21,.27,1.46,2.42,.2,slate)
        b.box(.5,y+1.18,.38,1.18,2.32,.08,alloy)
        b.box(.5,y+1.75,.45,.68,.55,.08,slate)
        b.box(.09,y+1,.48,.17,.045,.11,bronze)
        b.box(.5,y+2.42,.37,1.01,.05,.41,glow)
      }
    })
    for(const dx of [-w/2,w/2]){
      b.rod([x+dx,y+h,z],[x+dx,y+h+1.2,z],.054,alloy,5)
      b.box(x+dx,y+h+1.27,z,.18,.19,.18,aviation)
    }
  }

  if(tall){
    // The three setbacks read as one pleated volume from the river.
    wing(4,0,10,5,0,16)
    wing(2,5,10,10,0,25)
    wing(1,15,12,7,0,20)
    crown(162.9,144,203.2,9,10.5,5.45)
    const x=166,z=146
    b.rod([x,208.65,z],[x,218.3,z],.24,slate,8,.065)
    for(let i=0;i<3;i++){
      b.box(x,210.7+i*1.2,z,.78,.24,.78,alloy)
      b.rod([x+.34,210.7+i*1.2,z-.44],[x+.34,210.7+i*1.2+1,z-.44],.09,alloy,5)
    }
    b.box(x,218.42,z,.18,.38,.18,aviation)
    ctx.disc(x,213.4,z,.23,9.5)
  }else{
    // The corner of each coffer oversails the one below.
    wing(1,2,14,12,0,4)
    wing(3,1,14,12,4,4)
    wing(2,4,14,12,8,4)
    wing(5,2,11,11,12,4)
    crown(191.8,82.5,119.2,7.5,6,2.9)
  }
}

export function polaris(ctx,atlas,storefronts,watch){
  const glass=new Batch(), sash=new Batch(), art=new Batch()
  const signs=new Batch()
  let lettering
  const reflection=glazing(ctx.low)
  for(const tall of [false,true]){
    const b=new Batch()
    const solid=(...args)=>{
      b.box(...args)
      ctx.solid(...args.slice(0,6))
    }
    const kit={medium:[],close:[],b,glass,sash,ctx,atlas,art,signs,storefronts,reflection,tall,solid,elevations,random:rng(tall?874:184)}
    terraces(kit)
    crests(kit)
    decks(kit)
    avenue(kit)
    if(tall) passage(kit)
    else lettering=lark(ctx,b,signs)
    const mass=b.indexCount
    for(const draw of kit.medium) draw()
    const trim=b.indexCount
    for(const draw of kit.close) draw()
    const mesh=b.build(ctx,{name:tall?'Exchange':'Terrace house',side:FrontSide})
    watch?.(mesh,[[174,trim],[267,mass]])
  }
  signs.build(ctx,{map:lettering,side:FrontSide,name:'The Lark and Exchange',shadow:false})
  glass.build(ctx,{map:reflection.map,side:FrontSide,name:'Curtain walls'})
  const rooms=sash.build(ctx,{map:atlas.map,side:FrontSide,name:'South arcade windows',shadow:false})
  watch?.(rooms)
  if(storefronts) art.build(ctx,{map:storefronts.map,side:FrontSide,name:'Arcade shops',shadow:false})
}
