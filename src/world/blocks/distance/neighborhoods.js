import { HOME,MILL,FLUTE,PIER,GLASS,LEDGE,BALCONY,PANEL,LOUVRE,SHOP } from './panes.js'

const street=-19.56

// The first few avenues beyond the tram line are still seen from
// overhead. Preserve the party walls, utility yards, rooftop houses and
// the small streets between blocks as they turn away from the river.
export function neighborhood(site,k,n,colors,h,high){
  const {roll,pick,step,block,box,drum,cistern,brickStack,mast,edge,seed}=site
  const {walls,metal,coping,cap,office}=colors
  const south=k< -2 && n<9
  const north=k>4 && n<10
  const near=edge<327
  const houses=near && n>=10 && h<48 && seed>.32 && seed<.74
  // Face the nearest pairs of rows across the side streets. From the
  // playable avenue the end houses would otherwise hide the entire row.
  const crossStreet=houses && edge<150
  const inward=n<17?-Math.sign(k):-1
  const facing=n<17?(n%2?-1:1):(k%2?1:-1)
  const dir=crossStreet?facing:houses?inward:roll()<.5?-1:1
  const across=crossStreet?n>=17:n<17 && (houses || roll()<.66)
  const roof=(x,z,b,t,w,d,dye,kind=0,u=1,v=u)=>{
    if(across)[x,z,w,d,u,v]=[dir*z,x,d,w,v,u]
    else z*=dir
    // A strip of sky shows through the underside of an overhanging
    // cornice when looking up a side street. Close the nearest ones.
    if(edge<150 && !kind && u===1 && v===1 && t-b<1.2)box(x,(b+t)*.5,z,w,t-b,d,dye)
    else block(x,z,b,t,w,d,dye,kind,w*u,d*v)
  }
  const stack=(x,z,y,e=0)=>{
    if(across)[x,z]=[dir*z,x]
    else z*=dir
    if(e>0)brickStack(x,z,y,e)
    else if(e===0)cistern(x,z,y)
    else mast(x,z,y,-e,y>96)
  }
  function loft(x,z,w,d,t,dye,kind){
    const cornice=near && roll()<.69
    const trim=cornice && roll()>.5?coping:metal
    const y=t+(cornice?.69:0)
    const side=roll()>.5?1:-1
    const size=Math.min(w,d)
    const form=roll()
    // The deep lofts have an older street wall. The upper storeys step
    // back from it in two directions, leaving a terrace along the corner.
    const broad=edge<411 && t>25 && size>17 && Math.max(w,d)>27
    const shoulder=broad && t>35 && kind!==MILL
    if(shoulder){
      const sill=t-(t>54?16.9:10.14)
      roof(x,z,street,sill,w,d,dye,kind)
      roof(x,z,sill,sill+.94,w+.86,d+.86,coping)
      x+=side*w*.073
      z-=d*.062
      w*=.77
      d*=.82
      roof(x,z,sill+.94,t,w,d,dye,kind)
    }else roof(x,z,street,t,w,d,dye,kind)
    if(cornice)roof(x,z,t,t+.69,w+.44,d+.55,trim)
    const pavilion=broad && near && kind===HOME && t>64
    const press=broad && kind===MILL && t>48 && size>27
    const occupied=broad && form>=.18 && form<=.8
    // Sample even the lift rooms replaced by a taller roof to keep the
    // other frontages and water towers on this parcel in place.
    if(size>16 && form<.74){
      const dx=x+w*.19*side, dz=z+d*step(-.16,.16)
      const height=step(2.1,5.6), width=w*step(.22,.45), depth=d*step(.27,.57)
      const iron=pick([metal,cap,dye,coping])
      if(!occupied && !pavilion && !press)roof(dx,dz,y,y+height,width,depth,iron,LOUVRE)
    }
    if(pavilion){
      // An octagonal reading room on the taller apartment hotels.
      const a=x+side*w*.2, r=Math.min(w,d)*.51
      const [u,v]=across?[dir*z,a]:[a,dir*z]
      roof(a,z,y,y+9,r,r,dye,FLUTE)
      drum(u,v,y+9,y+16,r*1.08,r*1.08,coping,GLASS,1,8)
      drum(u,v,y+16,y+26,r*1.08,r*1.08,cap,0,.19,8)
      roof(a,z,y+26,y+29,2.6,2.6,coping,0,.57)
    }else if(press){
      // The tall press halls have a glazed stair tower and a separate
      // ridge light spanning the machines. Keep the tank end clear.
      const a=x+w*.27*side
      roof(a,z,t-25,y+9,w*.26,d+1.24,dye,PIER)
      roof(a,z,y+9,y+10,w*.29,d+1.8,coping)
      roof(a,z,y+10,y+17,w*.26,d*.69,metal,GLASS)
      roof(a,z,y+17,y+22,w*.26,d*.69,metal,0,.16,.9)
      roof(x-w*.06*side,z,y,y+5,w*.25,d*.86,metal,GLASS,.18,.91)
    }else if(occupied){
      if(kind===MILL){
        // Parallel glass monitors along the long axis of the works.
        const count=size>30?3:2
        for(let i=0;i<count;i++){
          const r=((i+.5)/count-.5)*.87
          if(w<d)roof(x+w*r,z,y,y+6.2,w*.81/count,d*.84,metal,GLASS,.12,.89)
          else roof(x,z+d*r,y,y+6.2,w*.84,d*.81/count,metal,GLASS,.89,.12)
        }
      }else if(kind===HOME){
        // Zinc mansard with a pair of end pavilions.
        roof(x,z,y,y+7,w*.98,d*.98,cap,0,w>d?.78:.37,w>d?.37:.78)
        for(const s of [-1,1]){
          const a=x+(w>d?s*w*.32:0), b=z+(w>d?0:s*d*.32)
          const u=w*(w>d?.23:.83), v=d*(w>d?.83:.23)
          roof(a,b,y,y+7.8,u,v,dye,PIER)
          roof(a,b,y+7.8,y+13,u,v,metal,0,.35)
        }
      }else if(kind===PIER || kind===FLUTE){
        roof(x,z,y,y+5.6,w*.8,d*.72,coping,FLUTE)
        roof(x,z,y+5.6,y+13,w*.8,d*.72,cap,0,.42,.2)
        if(shoulder)for(const s of [-1,1]){
          roof(x+s*w*.34,z,t-19,y+6.6,w*.14,d+1.4,dye,PIER)
        }
      }else{
        roof(x-w*.1*side,z,y,y+10,w*.69,d*.79,metal,GLASS,.91,.43)
        roof(x+w*.31*side,z,t-16,y+13,w*.14,d+1.3,cap,FLUTE)
      }
      return
    }
    // Vent stacks and a sunlit stair rising through the roof of the loft.
    if(!press && edge>208 && t>53 && size>21 && (!near || form>=.18 && form<=.8)){
      if(kind===MILL || kind===HOME){
        for(const end of [-1,1])roof(x-side*w*.32,z+end*d*.19,y,y+9+5*form,3.3,3.3,metal,0,.69)
      }else{
        roof(x-side*w*.32,z,t-27,y+6,w*.14,d+1.9,metal,FLUTE)
        roof(x-side*w*.32,z,y+6,y+8,w*.14+.4,d+2.4,coping)
      }
    }
    if(size<13 || !near || t<4)return
    if(form>.8 && !north)stack(x-w*(press?.32:.22)*side,z,y)
    else if(form<.18)stack(x-w*.27*side,z,y,step(-16,-8))
  }

  if(south && (n<=0 || seed<.43) && h<88){
    // Deep mill sheds, brick returns and a lantern with a pitched cap.
    const height=Math.min(h,n<1?21:37)
    const side=step(14,22), col=pick(walls)
    loft((side-56)*.5,-1,side,48,height,col,PIER)
    roof(side*.5,9,street,height*.69,55-side,32,col,MILL)
    const bins=seed<.4?3:2
    const pitch=(54-side)/bins
    for(let i=0;i<bins;i++){
      const x=side-27+pitch*(i+.5)
      roof(x,8,height*.69,height*.69+5.74,pitch*.96,26,metal,GLASS,.14,.94)
    }
    roof(12,-14,street,height*.41,27,12,pick(walls),MILL)
    if(near || seed>.7)stack(20,-13,height*.41,step(14,23))
    if(seed<.19)stack(8,-13,height*.41,step(11,17))
    return
  }
  if(high && h>72 || north && seed>.33 || h>39 && seed<.24){
    // A tower and its neighbour share a low podium. Service wings
    // usually face away from the avenue.
    const v=h*step(.17,.34)
    roof(0,0,street,v,55,51,pick(walls),pick([MILL,PIER,LEDGE]))
    const w=step(24,35),d=step(29,41),x=(w-53)*.5,z=step(-2,4)
    const paint=pick(office),faces=pick(north?[GLASS,LEDGE,PANEL]:[FLUTE,PIER,BALCONY,LEDGE])
    const tier=h*step(.51,.78)
    const back=w*.5, span=52-w, depth=step(24,36)
    const brick=pick(walls), wing=pick([BALCONY,PIER,PANEL])
    if(edge<411 && tier-v>14){
      // The second address has its own roof. A long ridge over the
      // masonry, recessed terraces on flats, a folded end to the glass.
      const shoulder=tier-10.14
      roof(back,-5,v,shoulder,span,depth,brick,wing)
      if(wing===PIER){
        roof(back,-5,shoulder,shoulder+1,span+.72,depth+.72,coping)
        roof(back,-5,shoulder+1,tier,span*.82,depth*.76,brick,FLUTE)
        roof(back,-5,tier,tier+9,span*.82,depth*.76,cap,0,.19,.68)
      }else if(wing===PANEL){
        roof(back,-5,shoulder,tier+4,span,depth,brick,GLASS,.91,.46)
        roof(back+span*.27,-5,shoulder-8,tier+7,span*.17,depth+1,metal,PIER,.87,.92)
      }else{
        roof(back-1,-2,shoulder,tier,span*.76,depth-7,brick,BALCONY)
        roof(back-1,-2,tier,tier+1,span*.76+1,depth-6,coping)
        roof(back-1,0,tier+1,tier+5,span*.56,depth*.39,metal,GLASS)
      }
    }else{
      roof(back,-5,v,tier,span,depth,brick,wing)
      if(seed>.42 && near)roof(back,-4,tier,tier+5,span*.61,14,metal,LOUVRE)
    }
    if(seed>.51 || !north && seed<.22){
      roof(x,z,v,tier,w,d,paint,faces)
      roof(x-2,z,tier,h,w*.72,d*.78,pick(colors.stone),FLUTE)
      if(near){
        roof(x,z,tier-.56,tier+.57,w+.66,d+.61,coping)
        roof(x-2,z,h,h+.91,w*.72+1,d*.78+1,coping)
      }
      roof(x-3,z,h,h+6,w*.49,d*.55,cap,PIER,.83)
      if(seed>.74)stack(x-4,z,h+6,step(-17,-9))
      // Deep ribs climb from the setback. Leave the hipped roof off
      // buildings with an aerial over the lift room.
      if(edge<=208 && h>50 && seed<.74){
        // Fold the stone ribs over a narrow glazed penthouse.
        for(const s of [-1,1])roof(x-2+s*w*.28,z,tier,h+7,w*.1,d*.87,coping,PIER)
        roof(x-3,z,h+6,h+12,w*.4,d*.46,metal,GLASS)
        roof(x-3,z,h+12,h+21,w*.4,d*.46,cap,0,.72,.12)
      }else if(edge>208 && h>69){
        if(faces===PIER || faces===FLUTE){
          for(const s of [-1,1]){
            roof(x-2+s*w*.26,z,tier,h+4.5,w*.093,d*.87,coping,PIER)
          }
          if(h>115 && seed<.74){
            roof(x-3,z,h+6,h+14,w*.41,d*.46,cap,0,.43)
            roof(x-3,z,h+14,h+18,w*.18,d*.2,coping,GLASS)
            roof(x-3,z,h+18,h+25,w*.19,d*.21,metal,0,.22)
          }
        }else if(faces===BALCONY){
          roof(x-2+w*.12,z,tier,h+7,w*.16,d*.92,metal,PIER)
          roof(x-2+w*.12,z,h+7,h+12,w*.16,d*.92,coping,0,.48)
        }else if(seed<.74){
          roof(x-3,z,h+6,h+16,w*.41,d*.46,metal,0,.31)
          roof(x-3,z,h+16,h+18,w*.14,d*.15,coping)
        }
      }
    }else{
      roof(x,z,v,h,w,d,paint,faces)
      roof(x+w*.31,z,v,h+3.4,w*.17,d+1,metal,FLUTE)
      const top=h+step(4,8)
      roof(x-w*.14,z-3,h,top,w*.39,d*.47,cap,LOUVRE)
      if(edge>208 && h>69){
        if(faces===BALCONY){
          roof(x-w*.14,z-3,top,top+6,w*.4,d*.48,metal,0,.54)
          roof(x+w*.31,z,h+3.4,h+5,w*.2,d+2,coping)
        }else if(faces===PIER){
          roof(x+w*.31,z,h+3.4,top+6,w*.17,d+1,metal,0,.77)
          roof(x-w*.14,z-3,top,top+1.6,w*.44,d*.51,coping)
        }else{
          roof(x-w*.37,z,tier,h+4,w*.086,d+2,metal,PIER)
          if(h>108)roof(x,z,h-17,h-15,w+1.5,d+1.5,coping)
        }
      }
      if(near)roof(x,z,h-.2,h+.61,w+.74,d+.84,coping)
    }
    return
  }
  if(seed>.32 && seed<.74){
    // Long stretches of narrow apartments facing a shared courtyard.
    const count=seed<.53?3:2
    let at=-28
    const familypaint=pick(walls)
    if(houses){
      // Four attached brownstones. The pairs share party
      // walls and a cornice line. A taller corner house ends the row.
      const span=step(8.2,9.7), end=28-4*span
      const hand=crossStreet?inward:1
      const bay=end+27.3, corner=hand*(end-28)*.5
      roof(corner,14,street,h,bay,24,familypaint,PIER)
      roof(corner,14,h,h+.82,bay+.61,25,coping)
      if(seed<.53){
        roof(corner,14,h+.82,h+7,bay,24.3,metal,0,.62,.76)
        roof(corner,23,h-14,h+7.6,bay*.53,8,familypaint,FLUTE)
        roof(corner,23,h+7.6,h+13,bay*.53,8,cap,0,.28)
      }else{
        roof(corner,11,h+.82,h+7,bay*.78,16,familypaint,HOME)
        roof(corner,11,h+7,h+8,bay*.78+.8,16.8,metal)
      }
      for(let pair=0;pair<2;pair++){
        const tint=pick(walls), trim=pair?coping:metal
        const depth=step(16,21), top=street+3.38*(5+pair+(seed>.55?1:0))
        for(let i=0;i<2;i++){
          const x=hand*(end+span*(pair*2+i+.5)), z=26-depth*.5-.6*i
          roof(x,z,street,top,span-.17,depth,i?tint:familypaint,HOME)
          roof(x,z,top,top+.8,span-.04,depth+1,trim)
          if(i===pair)roof(x+span*.29,z-5,top+.8,top+3.7,2.1,3.3,tint)
          else roof(x,z+depth*.5-3.3,top+.8,top+3.8,span-.24,7.3,metal,0,.93,.16)
          if(crossStreet){
            const f=z+depth*.5
            roof(x,f,street,-15.1,span-.3,1.2,metal,SHOP)
            roof(x,f+.35,-15.1,-14.48,span-.2,1.93,trim)
          }
        }
      }
    }else for(let i=0;i<count;i++){
      const span=i===count-1?28-at:step(56/count-3,56/count+3)
      const d=step(17,24),top=i?h*step(.38,1.07):h
      loft(at+span*.5,26-d*.5,span-.83,d,top,i===1?familypaint:pick(walls),pick([HOME,HOME,PIER]))
      at+=span
    }
    const w=step(30,44)
    loft((56-w)*.5,-14,w,step(17,23),h*step(.48,.91),pick(walls),pick(colors.panes))
    if(near && seed>.56)roof(-w*.5,-16,street,4,54-w,17,metal,PIER)
    return
  }
  const w=step(26,38)
  loft((w-56)*.5,0,w,step(35,50),h,pick(walls),pick(colors.panes))
  loft(w*.5,-10,54-w,step(23,32),step(.56,1.06)*h,pick(walls),pick([MILL,PIER,HOME]))
  if(roll()<.75)roof(w*.5,16,street,step(.17,.59)*h,54-w,18,pick(walls),HOME)
}
