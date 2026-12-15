import { CanvasTexture, RepeatWrapping } from 'three'
import { rng } from '../../batch.js'

// One intersection in street coordinates, tiled beneath the outlying blocks.
// Encode the ruby running lights and the cooler headlamps separately.
export function asphalt(small){
  const image=document.createElement('canvas')
  const s=small?256:512
  image.width=image.height=s
  const g=image.getContext('2d',{alpha:false,willReadFrequently:true})
  const roll=rng(82311)
  g.setTransform(s/82,0,0,s/74,s/2,s/2)
  const stroke=(x,z,w,d,c)=>{
    g.fillStyle=c
    g.fillRect(x-w*.5,z-d*.5,w,d)
  }
  stroke(0,0,82,74,'#431100')
  for(const s of [-1,1])for(const t of [-1,1]){
    stroke(25*s,21.5*t,32,31,'#862000')
    stroke(27*s,23.5*t,28,27,'#541203')
    stroke(9.26*s,21.5*t,.5,31,'#ba2700')
    stroke(25*s,6.26*t,32,.5,'#b51d00')
    stroke(13.74*s,23.5*t,1.5,27,'#3b0e00')
    stroke(27*s,10.74*t,28,1.5,'#410e00')
    for(let i=0;i<10;i++){
      stroke(s*(i*3+11),t*8,.09,3.9,'#541303')
      stroke(s*11,t*(i*3+8),3.9,.09,'#501103')
    }
  }
  for(const s of [-1,1]){
    stroke(27*s,.11,28,.11,'#d9aa00')
    stroke(27*s,-.11,28,.11,'#d9aa00')
    stroke(0,23*s,.15,28,'#c17700')
    stroke(0,9.66*s,18,.36,'#c52600')
    stroke(13.11*s,0,.34,12,'#d42700')
    for(let k=-8;k<=8;k++)stroke(k,7.81*s,.38,2.3,'#c11900')
    for(let k=-5;k<=5;k++)stroke(10.98*s,k,2.5,.38,'#d31f01')
    for(let k=0;k<6;k++)for(const t of [-1,1]){
      stroke(s*3.7,t*(12.4+k*4.4),.17,1.84,'#ac1800')
      stroke(s*(15.3+k*4.48),t*3.56,1.84,.14,'#a81c01')
    }
  }
  for(let i=0;i<190;i++){
    const x=roll()*82-41,z=roll()*74-37
    const h=roll()<.5
    stroke(x,z,h?.32:2.3,h?3.6:.4,roll()<.5?'#34120060':'#a2210026')
  }
  const map=new CanvasTexture(image)
  map.flipY=false
  map.wrapS=map.wrapT=RepeatWrapping
  map.anisotropy=2
  return map
}

export function streetGrid(batch,site,k,n){
  const {edge,bulb,needle}=site
  const x=12+82*k, z=n===-1?-82.5:74*n-2
  const roll=rng(31711+779*k+611*n)
  const pick=a=>a[Math.floor(roll()*a.length)]
  if(edge>511)return
  // Marker lights break up the junctions in the gaps between buildings.
  const corner=roll()<.5?-1:1
  if(roll()<.71){
    const a=30.9*corner,c=29.65, color=roll()<.37?0x43fac3:0xff3f55
    needle(a,c,-19.49,-13.27,.22,0x384661)
    needle(a,c,-14.48,-13.17,.65,0x4d3a53)
    bulb(a,c,-14.08,.55,.53,color,1.86)
  }
  if(edge>354 || roll()>.61)return
  for(const s of [-1,1]){
    const y=-19.64
    const avenue=Math.abs(x+41*s-12)>410||z>625
    const spot=s*(avenue?41:37)
    const cross=n<0?37.5:n===0?40:37
    if(!avenue && Math.abs(x-12)<432 && z<625)continue
    const line=avenue?spot:-cross
    const tail=roll()<.55
    batch.push(avenue?line-s*2.07:0,y,avenue?0:line-s*1.93,avenue?0:Math.PI/2)
    const start=-21+roll()*26, count=roll()<.6?2:1
    for(let j=0;j<count;j++){
      const q=start+j*7.3,w=.89,a=q-2.19,b=q+2.19
      const color=pick([0xa07e63,0xffae49,0x416483,0x65627f,0xd0adb7,0x954657])
      const hood=.85
      batch.quad([-w,0,b],[w,0,b],[w,hood,b],[-w,hood,b],color)
      batch.quad([w,0,a],[-w,0,a],[-w,hood,a],[w,hood,a],color)
      batch.quad([-w,hood,b],[w,hood,b],[w,hood,a],[-w,hood,a],color)
      batch.quad([-.76,1.52,q+1],[.76,1.52,q+1],[.76,1.52,q-1],[ -.76,1.52,q-1],color)
      for(const dir of [-1,1]){
        const light=tail===(dir>0)?0xff3247:0xffd49a
        const side=dir*w, end=dir>0?b:a
        const t=dir*.76
        batch.quad([side,0,q+dir*2.19],[side,0,q-dir*2.19],[side,hood,q-dir*2.19],[side,hood,q+dir*2.19],color)
        batch.quad([-side,hood,end],[side,hood,end],[t,1.52,q+dir],[-t,1.52,q+dir],0x343755)
        batch.quad([side,hood,end],[side,hood,q-dir*2.19],[t,1.52,q-dir],[t,1.52,q+dir],0x373659)
        const u=end+dir*.21
        batch.quad([-.76*dir,.39,u],[.76*dir,.39,u],[.76*dir,.73,u],[-.76*dir,.73,u],{color:light,kind:-1,ao:1.65})
      }
    }
    batch.pop()
    if(!avenue)break
  }
}
