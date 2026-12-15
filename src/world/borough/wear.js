import {DataTexture,LinearFilter,LinearMipmapLinearFilter,RepeatWrapping} from 'three'
import {rng} from '../batch.js'
import {atlas} from './atlas.js'

// Four little printing plates. Rubbed asphalt, water, stray dry strokes
// from the ends of the brush, and the broken seal around an old repair.
function patches(n){
  const c=document.createElement('canvas')
  c.width=c.height=n
  const ink=new Uint8Array(n*n*4)
  const g=c.getContext('2d',{willReadFrequently:true}),r=rng(0x132b5)
  const shade=(v,a=1)=>g.fillStyle='rgba('+v+','+v+','+v+','+a+')'
  function stroke(x,z,w,d){
    g.beginPath()
    g.moveTo(x-w*.59,z-d*.36)
    g.lineTo(x-w*.14,z-d*.67)
    g.lineTo(x+w*.54,z-d*.53)
    g.lineTo(x+w*.74,z-d*.2)
    g.lineTo(x+w*.33,z+d*.2)
    g.lineTo(x+w*.53,z+d*.3)
    g.lineTo(x-w*.52,z+d*.47)
    g.fill()
  }
  g.scale(n/32,n/32)
  for(let k=0;k<4;k++){
    shade(k===2?120:0)
    g.fillRect(0,0,32,32)
    if(k===0 || k===3){
      for(const [x,y,w,h] of [
        [2,3,2,1],[13,2,1.2,6],[16,1,6,1.5],[24,5,5,3],[4,7,6,1.5],[5,8,2,2],
        [11,14,9,2],[10,13,3,4],[20,11,1.5,4],[3,23,8,1.2],[11,22,4,2.4],[12,24,1,5],
        [18,19,5,1],[21,20,2,3],[24,19,6,1],[17,26,8,3],[26,27,3,1.5],[3,15,4,3]
      ]){
        shade(k===3?148:207)
        g.fillRect(x-.11,y-.09,w+.22,h+.18)
        shade(k===3?0:132+r()*108)
        g.fillRect(x,y,w,h)
        for(let j=0;j<23;j++){
          shade(k===3?162:204,.56)
          if(j<15)stroke(x+w*r(),y+(j%2?h:0),r()*.82,r()*.34)
          else stroke(x+(j%2?w:0),y+h*r(),r()*.41,r()*.58)
        }
      }
      // Peeling stripes across an old tar cut, slabs cracked along the
      // joint, chips rising off the surface in the direction of travel.
      if(k===3){
        for(let i=0;i<16;i++){
          let x=4+24*r(), y=4+24*r()
          const ux=r()-.5,uy=r()-.5
          g.beginPath()
          g.moveTo(x,y)
          for(let j=0;j<7;j++){
            x+=ux+r()*.53-.26
            y+=uy+r()*.53-.26
            g.lineTo(x,y)
          }
          g.lineWidth=.055
          g.strokeStyle='#aaaaaa'
          g.stroke()
        }
        for(const [x,y,a] of [[2,5,.23],[25,25,.72],[15,8,-.52],[23,15,.09],[8,25,1.72]]){
          g.save()
          g.translate(x,y)
          g.rotate(a)
          for(let j=0;j<5;j++){
            shade(254)
            g.fillRect(-.79+j*.35,-.52,.16,.92)
          }
          for(let j=0;j<22;j++){
            shade(0,.72)
            stroke(r()*1.6-.8,r()-.5,.073+r()*.16,.09)
          }
          g.restore()
        }
      }
    }else if(k===1){
      for(let i=0;i<82;i++){
        const x=3+r()*26,y=3+r()*26, w=.5+r()*3.4,h=.36+r()*1.56
        for(let j=0;j<22;j++){
          shade(100+155*r(),.72)
          stroke(x+(r()-.5)*w,y+(r()-.5)*h,.38+w*r()*.75,.08+r()**2*h)
        }
      }
    }else{
      for(let i=0;i<2400;i++){
        shade(255*r(),.78)
        stroke(.3+r()*31.4,r()*32,.23+r()**3*1.7,.045+r()**2*.31)
      }
    }
    const pixels=g.getImageData(0,0,n,n).data
    for(let i=0;i<pixels.length;i+=4)ink[i+k]=pixels[i]
  }
  const paint=new DataTexture(ink,n,n)
  paint.generateMipmaps=true
  paint.wrapS=paint.wrapT=RepeatWrapping
  paint.minFilter=LinearMipmapLinearFilter
  paint.magFilter=LinearFilter
  paint.anisotropy=4
  paint.needsUpdate=true
  return paint
}

// Both banks use the same set of impressions. Release the CPU copy
// after its first upload as we do for the roof and paving survey.
function press(ctx) {
  const plate=patches(ctx.low?256:512)
  plate.onUpdate=()=>{
    plate.image.data=null
    plate.onUpdate=null
  }
  return plate
}

export function wear(ctx) {
  return atlas(ctx,press)
}
