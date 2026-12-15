import * as T from 'three'
import {rng} from '../world/batch.js'

// Four independent sets of scale marks in one sample. Every family has
// a different direction, width distribution, drag and bristle count.
export function paper(){
  const size=512,rand=rng(76128)
  const c=document.createElement('canvas')
  c.width=c.height=size
  const g=c.getContext('2d',{willReadFrequently:true})
  const cells=new Uint8Array(size*size*4)
  for(let chan=0;chan<4;chan++){
    g.fillStyle='#808080';g.fillRect(0,0,size,size)
    const number=[2048,4360,5200,3900][chan],dy=[-.26,1.45,-.88,.065][chan]
    for(let j=0;j<number;j++){
      const x=rand()*size,y=rand()*size
      const l=(1+rand()**2*43)*[1.3,.72,.68,1][chan]
      const breadth=1+rand()**1.8*l*[.43,.23,.095,.18][chan]
      const tilt=dy+(rand()-.5)*.39,lum=(rand()-.5)*219+127
      g.fillStyle='rgba('+lum+','+lum+','+lum+','+(.22+rand()*.66)+')'
      for(let oy=y-l<0?1:0;oy>=(y+l>size?-1:0);oy--){
        for(let ox=x-l<0?1:0;ox>=(x+l>size?-1:0);ox--){
          g.setTransform(Math.cos(tilt),Math.sin(tilt),-Math.sin(tilt),Math.cos(tilt),x+size*ox,y+size*oy)
          g.beginPath()
          g.moveTo(-l*.76,breadth*.18)
          g.lineTo(-l*.48,-breadth*.43)
          g.lineTo(l*.64,-breadth*.52)
          g.lineTo(l*.47,breadth*.09)
          g.lineTo(l*.83,breadth*.1)
          g.lineTo(l*.2,breadth*.45)
          g.lineTo(-l*.49,breadth*.63)
          g.fill()
        }
      }
    }
    g.resetTransform()
    const pixels=g.getImageData(0,0,size,size).data
    for(let i=0;i<cells.length;i+=4)cells[i+chan]=pixels[i]
  }
  const map=new T.DataTexture(cells,size,size)
  map.generateMipmaps=true
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipMapLinearFilter
  map.wrapT=map.wrapS=T.RepeatWrapping
  map.anisotropy=4;map.needsUpdate=true
  return map
}
