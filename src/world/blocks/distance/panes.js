import { DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three'
import { rng } from '../../batch.js'

export const HOME=1, MILL=2, PIER=3, FLUTE=4, LEDGE=5, GLASS=6, PANEL=7, BALCONY=8, BRACE=9, LOUVRE=10, SHOP=11
export const pitch=[0,2.65,3.9,3.1,2.45,2.9,2.25,3.8,3.35,3.5,2,3.7]

// Each bay stores the masonry, reflected skylight, and two independent sets of
// lit rooms. Keep them separate through the mip chain for the long raking views.
export function panes(low){
  const roll=rng(71537), w=384, h=512
  const data=new Uint8ClampedArray(w*h*4*(low?1:SHOP))
  const pixels=low?new Uint8Array(w*h*SHOP):new Uint8Array(data.buffer)
  let offset
  function mark(x,y,width,height,masonry,reflection=0,warm=0,cool=0){
    let p=offset+(y*w+x)*4
    for(let j=0;j<height;j++,p+=4*(w-width)){
      for(let i=0;i<width;i++){
        data[p++]=masonry
        data[p++]=reflection
        data[p++]=warm
        data[p++]=cool
      }
    }
  }
  for(let f=HOME;f<=SHOP;f++){
    offset=low?0:(f-1)*w*h*4
    const glass=f>=LEDGE && f!==BALCONY && f!==LOUVRE
    const column=Array.from({length:24},()=>roll()-.5)
    const narrow=f===HOME || f===FLUTE
    const wide=f===MILL || f===BALCONY
    for(let j=0;j<32;j++){
      const y=j*16, floor=roll()-.5
      const overtime=glass && roll()<.12
      let lit, color, stagger
      for(let i=0;i<24;i++){
        const x=i*16, shade=column[i]
        const value=154+17*shade+floor*14+roll()*6
        mark(x,y,16,16,value)
        if(f===LOUVRE){
          for(let k=0;k<16;k+=4){
            mark(x,y+k,16,2,69)
            mark(x,y+k+2,16,1,194)
          }
          mark(x,y,2,16,182)
          continue
        }
        // Rooms light up by tenancy rather than by pane.
        if(i===0 || !stagger){
          stagger=Math.floor(roll()*(glass?6:3))
          lit=roll()<(overtime?.76:f===SHOP?.53:.089)
          color=roll()<(glass?.46:.83)
        }else stagger--
        const occupancy=lit || roll()<.032
        const emission=occupancy ? 103+152*roll() : roll()<.22 ? 21+54*roll() : 0
        const warm=color?emission:0, cool=color?0:emission
        const pane=27+roll()*27
        const reflection=32+roll()*37+floor*16+shade*13+(glass?28:0)
        const left=narrow?4:f===PIER?3:wide?2:0
        const base=f===LEDGE?5:f===GLASS?2:f===SHOP?0:3
        const upper=f===GLASS || f===FLUTE?16:f===LEDGE?13:14
        const l=x+left,b=y+base,width=16-2*left,height=upper-base
        if(!glass)mark(l-1,b-1,width+2,height+1,66)
        mark(l,b,width,height,pane,reflection,warm,cool)
        if(f!==PANEL && roll()<.49){
          const drop=Math.floor(height*(.14+.58*roll()))
          mark(l,b+height-drop,width,drop,49+40*roll(),38,warm*.26,cool*.31)
        }
        // A lamp reflected in the lower sash, a strip of fluorescent ceiling.
        if(emission>80){
          const k=glass?height-3:2+Math.floor(roll()*(height-3))
          mark(l,b+k,width-1,1,93,62,warm*1.5,cool*1.7)
          if(roll()<.42)mark(l+2,b,2,2,45,21,warm*.3,cool*.3)
        }
        if(f===HOME || f===MILL || f===PIER){
          mark(l,b+5,width,1,45)
          mark(l-2,b-2,width+4,1,108)
          mark(l-2,b-1,width+4,1,193)
          mark(l-1,b+height,width+2,1,value+25)
          if(f===MILL){
            for(let k=3;k<width;k+=4)mark(l+k,b,1,height,53)
            mark(l,b+8,width,1,52)
          }else if(f===HOME && roll()<.12){
            mark(l,b,6,3,48)
            mark(l,b+1,5,2,176)
          }else if(f===PIER){
            mark(x,y,1,16,198)
            mark(x+1,y,1,16,121)
          }
        }
        if(f===BALCONY){
          mark(x,y,16,2,187)
          mark(x,y+5,16,1,62)
          mark(x,y+13,16,3,73)
          mark(x,y,2,16,120)
          for(let k=3;k<16;k+=3)mark(x+k,y+2,1,3,92)
        }
        if(f===FLUTE){
          mark(l-1,y,1,16,80)
          mark(l-2,y,1,16,216)
          mark(x+14,y,2,16,124)
          mark(l,y,width,3,71,27)
        }
        if(glass){
          mark(x,y,1,16,f===PANEL?104:156)
          mark(x,y+base,16,1,71,30)
          if(f===PANEL || f===BRACE){
            mark(x+8,b,1,height,106)
            mark(x,y+15,16,1,174)
          }else if(f===GLASS)mark(x,y,16,1,64,81)
          else if(f===LEDGE)mark(x,y+15,16,1,208)
          else if(f===SHOP){
            mark(x,y+7,16,1,89)
            mark(x+7,y,1,14,67)
            mark(x,y+13,16,3,98,42,warm*.8,cool*.8)
          }
        }
      }
    }
    if(f===BRACE){
      for(let y=0;y<h;y++){
        for(let x=0;x<w;x+=64){
          const dx=(y>>1)%64
          for(const i of [x+dx,x+63-dx]){
            mark(i,y,1,1,203)
            mark(Math.min(i+1,w-1),y,1,1,163)
            mark(Math.max(i-1,0),y,1,1,64)
          }
        }
      }
    }
    // The small atlas reuses a single working plate across the layers.
    // Match the full room distribution and brightness through the mips.
    if(low){
      let dest=(f-1)*w*h
      for(let j=0;j<h;j+=2)for(let i=0;i<w;i+=2){
        const p=(j*w+i)*4, q=p+4*w
        for(let d=0;d<4;d++)
          pixels[dest++]=(2+data[p+d]+data[p+4+d]+data[q+d]+data[q+4+d])>>2
      }
    }
  }
  const tex=new DataArrayTexture(pixels,low?w/2:w,low?h/2:h,SHOP)
  tex.wrapS=tex.wrapT=RepeatWrapping
  tex.magFilter=LinearFilter
  tex.minFilter=LinearMipmapLinearFilter
  tex.generateMipmaps=true
  tex.needsUpdate=true
  return tex
}
