import {
  CanvasTexture,DataArrayTexture,LinearFilter,LinearMipmapLinearFilter,
  Mesh,PlaneGeometry,RepeatWrapping,ShaderMaterial
} from 'three'
import { rng } from '../../batch.js'
import { perspective } from './perspective.js'

// Four profiles of the city, each unrolled over half a circle. A column
// stores the highest roof, daylight, lamp colour and density. Paler, more
// widely spaced silhouettes take over from the last modelled streets.
function profiles(){
  const width=4096, data=new Uint8Array(width*4*4)
  const roll=rng(46139)
  for(let i=0;i<4;i++){
    let x=0
    while(x<width){
      const hill=.42+.34*Math.sin(x*.013+i*1.8)+.18*Math.sin(.046*x+i)+.24*Math.sin(x*.0061)
      const wide=Math.floor(4+roll()*(11-1.7*i))
      const high=12+48*hill+(16+132*hill)*roll()
      const tint=roll(), rooms=roll()
      const crown=roll()<.46?6+roll()*17:0
      const finial=roll()<.11?7+roll()*36:0
      const tip=.23+roll()*.5
      for(let j=0;j<wide && x<width;j++,x++){
        const p=(j+.5)/wide
        const at=4*(width*i+x)
        const top=high+(Math.abs(p-tip)<.23?crown:0)+(Math.abs(p-tip)<.05?finial:0)
        data[at]=Math.max(12,Math.min(255,top))
        data[at+1]=Math.floor((p<tip?.15:.51)*104+176*tint)
        data[at+2]=Math.floor(rooms*255)
        data[at+3]=Math.floor(79*tint+156*roll())
      }
    }
  }
  const map=new DataArrayTexture(data,width,1,4)
  map.magFilter=LinearFilter
  map.minFilter=LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.wrapS=RepeatWrapping
  map.needsUpdate=true
  return map
}

// Tiny roof and street marks receding toward the horizon. The same
// field is projected onto the ground for every camera height.
function fabric(low){
  const roll=rng(447512)
  const image=document.createElement('canvas')
  image.width=image.height=low?192:384
  const g=image.getContext('2d',{alpha:false,willReadFrequently:true})
  if(low)g.scale(.5,.5)
  function rect(x,y,w,d,r,b=0){
    g.fillStyle='rgb('+Math.floor(r)+','+Math.floor(b)+',0)'
    g.fillRect(x,y,w,d)
  }
  rect(0,0,384,384,37)
  for(let x=0;x<384;x+=12)for(let z=0;z<384;z+=12){
    const v=80+86*roll()
    rect(x+roll()*2,z+roll()*2,9+3*roll(),9+3*roll(),v)
    for(let i=0;i<3;i++){
      const s=x+1+roll()*4,t=z+1+roll()*5,l=2+4*roll(),h=2+3*roll()
      const tint=86+149*roll()
      rect(s,t,l,h,tint)
      rect(s,t+h-.95,l,.95,tint*.62)
      rect(s,t,.88,h,212)
      if(roll()<.43)rect(s+1,t+h-.83,1+roll()*2,1,182,248)
    }
  }
  const map=new CanvasTexture(image)
  map.wrapS=map.wrapT=RepeatWrapping
  map.anisotropy=2
  return map
}

const vertex=/* glsl */`
  varying vec3 sight;
  void main(){
    vec2 focal=vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
    sight=vec3(position.xy/focal,-1.)*mat3(viewMatrix);
    gl_Position=vec4(position.xy,1.,1.);
    #ifdef USE_REVERSED_DEPTH_BUFFER
    gl_Position.z=0.;
    #endif
  }
`
const fragment=/* glsl */`
  uniform highp sampler2DArray plates;
  uniform sampler2D fabric;
  uniform float night;
  uniform vec3 sun;
  varying vec3 sight;
  ${perspective}
  void main(){
    float len=max(.001,length(sight.xz));
    float slope=sight.y/len;
    if(slope>.063 || slope<-.16)discard;
    vec2 dir=sight.xz/len, eye=cameraPosition.xz;
    float radial=dot(eye,dir), off=dot(eye,eye)-radial*radial;
    float footprint=max(.00016,fwidth(slope));
    float angular=max(.00008,length(fwidth(dir))*.159155);
    float ground=max(cameraPosition.y+19.9,1.)/max(.0015,-slope);
    ground=clamp(ground,5800.,62000.);
    vec2 farPoint=eye+dir*ground;
    vec2 warp=mat2(.985,.174,-.174,.985)*farPoint;
    vec2 pattern=texture2D(fabric,warp/2340.).rg;
    vec3 light=afterglow(dir,smoothstep(1100.,8300.,ground));
    vec3 blocks=light+vec3(.16,.108,.14)*(pattern.r-.53);
    blocks+=pattern.g*vec3(.98,.47,.219)*(.21+.61*night);
    float land=(1.-smoothstep(7900.,24300.,ground))*(1.-smoothstep(-.004,.0001,slope));
    vec4 mist=vec4(blocks,1.)*land;
    for(int i=3;i>=0;i--){
      float n=float(i);
      float radius=i==0?6870.:i==1?9170.:i==2?13380.:20200.;
      // Intersect the camera ray with increasingly distant cylinders.
      // The shift of each layer stays continuous even high above town.
      float d=sqrt(radius*radius-off)-radial;
      vec2 hit=eye+dir*d;
      float u=.5+atan(hit.x,hit.y)*.159155;
      vec4 profile=textureLod(plates,vec3(u*(2.+n),.5,n),log2(max(1.,angular*(2.+n)*2430.)));
      float y=cameraPosition.y+slope*d, soft=d*footprint*1.04;
      float hill=sin(u*69.115+n*.9)+.64*sin(u*119.381-n*1.51);
      float height=profile.r*(211.+44.*n)+23.*hill;
      float mask=1.-smoothstep(height-soft,height+soft,y);
      float a=mask*(.71-.109*n)*smoothstep(-54.,47.,y);
      vec3 facets=vec3(.097,.076,.112)*(profile.g-.61)+vec3(.051,.03,.087)*(profile.a-.48);
      vec3 tone=light+facets*(1.-.64*night);
      tone+=vec3(-.094,-.038,.026)*(1.-night)*(1.-.23*n);
      float floorY=y*.077;
      float aperture=1.-smoothstep(.03,.218,abs(fract(floorY+profile.b)-.5));
      aperture=mix(aperture,.27,smoothstep(.18,.98,soft*.077));
      float spill=aperture*smoothstep(.51,.81,profile.a)*(.35+.69*profile.b)*(1.-n*.21);
      tone+=spill*mix(vec3(.14,.098,.082),vec3(.417,.293,.256),night);
      mist=vec4(tone,1.)*a+mist*(1.-a);
    }
    if(mist.a<.006)discard;
    gl_FragColor=vec4(mist.rgb/mist.a,mist.a);
  }
`

export function distantAir(ctx){
  const {sun,night}=ctx.u
  const material=new ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{sun,night,plates:{value:profiles()},fabric:{value:fabric(ctx.low)}},
    vertexShader:vertex,fragmentShader:fragment
  })
  const mesh=new Mesh(new PlaneGeometry(2,2),material)
  mesh.frustumCulled=false
  mesh.name='Out beyond the city'
  mesh.renderOrder=-40
  ctx.scene.add(mesh)
  return mesh
}
