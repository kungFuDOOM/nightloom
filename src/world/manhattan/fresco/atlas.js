import {surfaceOffset} from '../../../render/offset.js'
import {CanvasTexture,FrontSide} from 'three'
import {rng} from '../../batch.js'
import {aerial} from '../../../render/aerial.js'
import {plates,width} from './plates.js'
import * as art from './art.js'

// Old coats show the raked-out joints and the broad scuffs of a
// whitewash brush. Age is tied to the address by the wall shader.
function tooth(c,w,h,seed,old) {
  const r=rng(seed), sign=r()<.5?-1:1
  c.globalCompositeOperation='destination-out'
  for(let pass=0;pass<3;pass++){
    c.beginPath()
    c.fillStyle=old?['#0005','#0003','#0007'][pass]:'#0002'
    for(let i=0;i<(old?88:36);i++){
      const x=r()*w,y=r()*h,d=r()**2
      const a=d*w*(pass===1?.31:.072)+.52
      const t=pass===1?r()*8:.46+r()**3*3, v=a*(r()-.34)*sign*.46
      c.moveTo(x,y)
      c.lineTo(x-a*.8,y-v*.72+t*.28)
      c.lineTo(x-a,y-v)
      c.lineTo(x-a*.6,y-v*.66-t*.29)
      c.lineTo(x-a*.67,y-v*.68-t)
      c.closePath()
      if(old&&pass===2)c.rect(x-a*.81,y+t*2,1.6,1.16)
    }
    c.fill()
  }
}

export function printer() {
  const sheet=document.createElement('canvas')
  sheet.width=width*7/8
  sheet.height=896
  const c=sheet.getContext('2d',{willReadFrequently:true})
  c.scale(sheet.width/width,sheet.height/1024)
  for(const [key,{x,y,w,h,turn}] of Object.entries(plates)){
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    if(turn){
      c.translate(0,h)
      c.rotate(-Math.PI/2)
    }
    const a=turn?h:w,b=turn?w:h
    c.save()
    art[key](c,a,b)
    c.restore()
    if(a>60)tooth(c,a,b,x*613+y*103,!turn&&a<180)
    c.restore()
  }
  c.fillStyle='#fff'
  c.fillRect(0,0,5,5)
  return sheet
}

// The old radio letters are just visible from the piers across the
// river. Keep a little of the colour of the luminous gas in the mist.
const section='varying float tubeWidth;'
const sky=/* glsl */`
${section}
#define air plateAtmosphere
${aerial}
#undef air
vec3 air(vec3 rgb, vec3 p){
  vec3 colour=plateAtmosphere(rgb,p);
  float d=length(p-cameraPosition);
  if(vSurface.x>14.5) {
    float shine=smoothstep(103.,442.,d)*(1.-smoothstep(1140.,1950.,d));
    vec3 emitted=vTint*(.83+.26*night);
    colour=mix(colour,emitted,.647*shine);
  }
  return colour;
}`

const finish=/* glsl */`
if(k==15) {
  // Smooth ink keyline down each return. At distance the broad strip
  // becomes a single light, stable even when only one pixel across.
  float radius=abs(tubeWidth-.5)*2.;
  float soft=clamp(1.25*fwidth(radius),.008,.24);
  float stripe=smoothstep(.401-soft,.401+soft,radius)-smoothstep(.648-soft,.648+soft,radius);
  float core=1.-smoothstep(.109-soft,.109+soft,radius);
  float near=1.-smoothstep(48.,145.,dist);
  vec3 channel=mix(lit,vec3(.071,.123,.222),stripe*.87);
  lit=mix(lit,channel+core*vec3(.48,.32,.23),near);
} else if(k!=8) {
  float mortar=(w.r-.512)*.51+(w.b-.45)*.21+(b.a-.512)*.58;
  float rollers=(b.r-.46)*.53+(s.g-.51)*.54;
  float rake=texture2D(strokeSheet,page*vec2(.076,.286)).b;
  float flake=smoothstep(.062,.315,mortar+rollers+(rake-.52)*.41);
  bool faded=vCard.y<.5 && vCard.y>.15625;
  float patina=clamp(4.7*(1.-grip),0.,1.);
  alpha*=faded?(.894-.23*patina)*(1.-.97*flake):(.972-.353*flake);
  lit*=.877+.25*rake;
  alpha*=1.-smoothstep(241.,501.,dist);
} else if(k==8) {
  float tube=max(mark.r,max(mark.g,mark.b));
  lit=mix(lit,mark.rgb*(1.17+.35*night),smoothstep(.28,.72,tube));
}
`

export function frescoMaterial(ctx) {
  const map=new CanvasTexture(printer())
  const bend='tubeWidth=vUv.x; if(surface.x>14.5) vUv=vec2(.002,.998);'
  const material=ctx.material({bend,bendDecl:section,name:'Signwriters and neon',map,aerial:sky,finish,
    side:FrontSide,transparent:true,depthWrite:false,alphaTest:.035})
  Object.assign(material,surfaceOffset(ctx,.53,1))
  return material
}
