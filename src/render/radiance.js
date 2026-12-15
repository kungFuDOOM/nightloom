import {Data3DTexture,LinearFilter} from 'three'

// Spacing is about one floor near street level. Roof lights have a
// much longer throw. Keep the same mapping in the atmosphere pass.
function axis(n,range,origin) {
  const at=t=>origin+Math.sign(t)*(Math.abs(t)<70?Math.abs(t)*3.2:224+(Math.abs(t)-70)*10)
  return Float32Array.from({length:n},(_,i)=>at(((i+.5)/n-.5)*range))
}

function below(a,v){
  let l=0,r=a.length
  while(l<r){
    const m=l+r>>1
    if(a[m]<v)l=m+1
    else r=m
  }
  return l
}

// Accumulate shop fronts, platform lamps, and sign light in one volume.
// A trilinear sample gives a continuous pool even while the individual
// lamps are out of view, or have fallen under a pixel across the street.
export function radiance(ctx){
  const gl=ctx.renderer.getContext()
  const limit=gl.getParameter(gl.MAX_3D_TEXTURE_SIZE)
  const w=Math.min(limit,ctx.low?192:304)
  const h=Math.min(limit,ctx.low?240:384)
  const d=ctx.low?20:29
  const map=new Data3DTexture(new Uint8Array(4*w*h*d),w,h,d)
  map.name='Shop light'
  map.magFilter=map.minFilter=LinearFilter
  map.needsUpdate=true
  ctx.u.boroughLight={value:map}
  let X=axis(w,304,12),Z=axis(h,384,84)
  const Y=Float32Array.from({length:d},(_,i)=>17*Math.expm1((i+.5)*29/(8.25*d))-27)
  const sq=x=>x*x
  ctx.glow=(x,y,z,r,color,power=1)=>{
    const pixels=map.image.data
    if(!pixels||!Number.isFinite(x+y+z+r+power)||r<=0||power<=0)return
    const s=1/(r*r)
    const red=(color>>16&255)/255,green=(color>>8&255)/255,blue=(color&255)/255
    const a=red*red,b=green*green,c=blue*blue
    const x0=below(X,x-r),x1=below(X,x+r)
    const y0=below(Y,y-r),y1=below(Y,y+r)
    const z0=below(Z,z-r),z1=below(Z,z+r)
    for(let j=y0;j<y1;j++)for(let k=z0;k<z1;k++){
      const radial=s*(sq(y-Y[j])+sq(z-Z[k]))
      if(radial>=1)continue
      let i=(j*h+k)*w+x0<<2
      for(let l=x0;l<x1;l++,i+=4){
        const q=radial+s*sq(x-X[l])
        if(q>=1)continue
        const intensity=power*126*sq(1-q)/(1+5.4*q)
        pixels[i]=Math.min(255,pixels[i]+Math.round(a*intensity))
        pixels[i+1]=Math.min(255,pixels[i+1]+Math.round(b*intensity))
        pixels[i+2]=Math.min(255,pixels[i+2]+Math.round(c*intensity))
      }
    }
  }
  // A world larger than the volume can move it: the volume is emptied and
  // centred on (x, z), and the caller throws its glow again and sends it.
  // The world gives the atmosphere pass the centre (ctx.lightOrigin).
  ctx.glowCentre=(x,z)=>{
    X=axis(w,304,x)
    Z=axis(h,384,z)
    map.image.data?.fill(0)
  }
}
