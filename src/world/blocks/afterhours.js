import {FrontSide} from 'three'
import {registerPanel} from '../../player/signs.js'
import {Batch} from '../batch.js'
import {posters} from './afterhours/posters.js'
import {clipper,apartments,lark,exchange,waterfront} from './afterhours/avenue.js'

// Light travels up the doors, crosses the house and draws a shape above the
// proscenium. The chase is continuous across the corner of the Clipper.
// The sill and the sides of each opening still occlude the image.
const illumination=`
  vec3 ink=vTint*mark.rgb;
  float outlight=vSurface.y;
  float path=p.x-p.z*.61;
  float cue=.38*p.y-.138*path;
  if(k==1){
    float line=sin(1.94*time-cue);
    outlight*=.69+.35*smoothstep(-.5,.95,line);
    ink.gb*=.88+.24*line;
  } else if(k==2){
    float cue1=floor(p.y*2.7+.07)+floor(path*1.2);
    outlight*=.63+.4*smoothstep(-.51,.78,cos(cue1*.72-time*4.5));
  } else if(k==3 || k==4){
    float sheet=p.y*.34+p.x*.165-.63*time;
    float crest=smoothstep(.1,.99,sin(sheet+.83*sin(1.27*sheet)));
    float tooth=1.-smoothstep(.03,.16,fwidth(p.y));
    float luminous=.89+.26*crest+.034*sin(39.*p.y)*tooth;
    float shine=smoothstep(.925,.999,sin(sheet+.3*path));
    ink*=k==3?vec3(1.,.86+.17*crest,.93+.18*crest):vec3(1.14,.76+.39*crest,1.);
    outlight*=luminous;
    ink+=ink*shine*.17;
  } else if(k==5) {
    vec2 radial=(vCard-vec2(967./1024.,1.-365./512.))*vec2(20.48,10.24);
    vec2 axis=vec2(cos(time*1.63),sin(time*1.63));
    float flash=1.-smoothstep(.01,.25,abs(dot(radial,axis)));
    ink+=vec3(.14,.42,.59)*flash*smoothstep(.4,.64,length(radial));
  } else if(k==6) {
    float level=.55+.18*sin(5.*time+p.x*1.4)+.26*sin(3.3*time+p.x*.8);
    float height=(vCard.y-(1.-505./512.))*512./24.;
    outlight*=.19+.84*step(height,level);
    alpha*=.26+.74*step(.19,fract(height*7.));
  }
  float paper=.967+.23*(b.r-.45)+.054*(s.g-.49);
  lit=ink*outlight*paper*mix(.81,1.,night);
  alpha*=vSurface.z;
`

export function afterhours(ctx,watch) {
  const {map,uv}=posters(ctx.low)
  const lamps=new Batch(),parts=[]
  function wall(x,z,turn=0) {
    lamps.push(x,0,z,turn*Math.PI/2)
    // Each new lamp is a tint or a film on existing glass, fascia, rails,
    // and balcony edges. They introduce no new wall or landing surfaces.
    function plate(u,y,w,h,d,key,color=0xffffff,glow=1.5,ao=1,kind=0,cut) {
      if(ao>.9&&key!=='stripe'&&key!=='emitter'){
        const cast=key==='vinyl'||key==='tide'?[.047,.67,1.]:[1,.135,.24]
        registerPanel(ctx,x,z,turn*Math.PI/2,u,y-h/2,w,h,d,cast)
      }
      const l=u-w/2,r=u+w/2,a=y-h/2,b=y+h/2
      lamps.quad([l,a,d],[r,a,d],[r,b,d],[l,b,d],{kind,color,glow,ao},cut?uv(key,...cut):uv(key))
    }
    function rail(a,b,y,d,color,power=1.84,width=.14,kind=1) {
      plate((a+b)/2,y,b-a,width*15,d,'stripe',color,power,1,kind)
      plate((a+b)/2,y,b-a,width*.66,d+.002,'emitter',color,power,1,kind)
    }
    function upright(x,a,b,d,color,power=1.84,width=.14,kind=1) {
      const points=uv('stripe')
      const style={kind,color,glow:power},r=width*7
      lamps.quad([x-r,a,d],[x+r,a,d],[x+r,b,d],[x-r,b,d],style,[points[1],points[2],points[3],points[0]])
      plate(x,(a+b)/2,.67*width,b-a,d+.002,'emitter',color,power,1,kind)
    }
    function radiance(u,y,w,h,d,color,alpha=.42) {
      plate(u,y,w,h,d,'light',color,1.57,alpha,1)
    }
    function end() { lamps.pop();parts.push(lamps.indexCount) }
    return {plate,rail,upright,radiance,end}
  }

  for(const make of [clipper,apartments,lark,exchange,waterfront])make(ctx,wall)
  const name='After hours'
  const material=ctx.material({map,side:FrontSide,transparent:true,alphaTest:.014,finish:illumination,name})
  const mesh=lamps.build(ctx,{material,name,shadow:false})
  watch(mesh,[],parts)
}
