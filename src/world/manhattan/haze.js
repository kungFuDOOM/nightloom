import {fronts} from '../borough/fronts.js'
import {atlas} from '../borough/atlas.js'
import {opposite} from '../borough/fronts/opposite.js'
import {pigments,windowInk,inlandAir} from './glass.js'
import {aerial} from '../../render/aerial.js'

// The reflections come into focus as the player crosses the water.
// In the long view, the same sills and bays carry the bolder gouache
// treatment of the deep skyline. Never switch the geometry of a tower.
const elevations=/* glsl */`
vec3 acrossTheWater(){
  vec3 N=normalize(vForm);
  int kind=int(vStone.w)&15;
  bool crystal=kind==6 || kind==7;
  float seed=fract(vSash.w*.258321+.3761);
  float light=fract(vSash.w*.461713+.8231);
  float width=vBays.x, levels=vBays.y;
  float finish=-1.;
  if(kind==1)finish=seed<.6?0.:8.;
  if(kind==2)finish=seed<.5?2.:7.;
  if(kind==3)finish=seed<.36?6.:1.;
  if(kind==4)finish=8.;
  if(kind==5)finish=seed<.6?5.:1.;
  if(kind==6)finish=seed<.35?5.:4.;
  if(kind==7)finish=seed<.52?3.:11.;
  if(kind==8)finish=seed<.5?10.:2.;
  float side=clamp(N.x+.145*N.z,0.,1.);
  float facing=.014+pow(light,4.)*.173;
  facing=mix(facing,.16+.69*seed,smoothstep(.13,.89,side));
  if(light>.904)facing=max(facing,.21+.45*seed);
  vec3 pigment=crystal ? vec3(.158,.189,.339) : vec3(.192,.139,.251);
  pigment+=vTint*vec3(.192,.205,.265)+.118*(seed-.51);
  // The gilt shaft of the exchange and fluted silver metal on the
  // radio hall can catch the sky even on the cool riverward faces.
  float crown=smoothstep(154.,245.,vPoint.y);
  pigment+=vec3(.064,.058,.093)*crown;
  facing+=.092*crown;
  vec2 span=clamp(vCard/max(vec2(1.),vec2(width,levels)),0.,1.);
  vec4 ink=vec4(finish,facing,seed,1.);
  vec4 sheet=vec4(vCard/vec2(32.,64.),span);
  vec3 colour=windowInk(vPoint,pigment,ink,sheet);
  // Narrow tubes of light down the sides of a few stair halls and
  // signs at penthouse level give a different rhythm to each corner.
  float jambNear=min(span.x,1.-span.x)*width;
  float jamb=1.-smoothstep(.1,1.01,jambNear);
  float windowCount=smoothstep(3.,7.,width)*smoothstep(4.,8.,levels);
  float tag=windowCount*smoothstep(.702,.857,fract(seed*13.38));
  float run=smoothstep(.21,.65,span.y);
  float lightbox=1.-smoothstep(.34,1.03,abs((1.-span.y)*levels-1.));
  vec3 cornice=seed<.26 ? vec3(.191,.844,1.41) :
       (seed>.71 ? vec3(1.6,.338,.325) : vec3(1.66,.907,.479));
  float start=.02+.51*fract(seed*3.31);
  float end=start+.21+.27*fract(seed*11.34);
  float bar=lightbox*smoothstep(start,start+.083,span.x)*(1.-smoothstep(end,end+.067,span.x));
  colour+=cornice*tag*(.462*run*jamb+.483*bar)*(.41+night);
  return colour;
}
`

// At sunset the roof plant and the steelwork are sharp against the disc.
// They need the same falloff as the wall under them, or a little cornice
// a block in front of the light turns into a row of white dashes.
const fittings=/* glsl */`
vec3 acrossTheWater(){
  vec3 norm=normalize(vForm);
  float seed=fract(dot(vTint,vec3(2.161,1.913,.571)));
  float light=.022+.07*seed;
  light+=.34*max(.0,norm.x)+.27*max(.0,-norm.z)+.194*max(.0,norm.y);
  vec3 ink=vec3(.134,.105,.216)+vTint*vec3(.322,.308,.351);
  float fire=abs(vSurface.y);
  if(vSurface.x>14.5 && fire==0.)fire=1.;
  float coat=-1.;
  if(fire>0.){
    coat=-2.;
    ink=vTint;
    if(vSurface.y<0.)fire*=mix(.35,1.,night);
  }
  return windowInk(vPoint,ink,vec4(coat,light,seed,fire),vec4(.5));
}
`

const surfaces=/* glsl */`
uniform sampler2D skylineHeights;
uniform vec4 skylineBounds;

// Reuse the window-reflection plate as a plan of high roofs. Cast
// long, oblique shapes across several blocks of streets in one pass.
float shield(vec3 p,float travel){
  vec3 q=p+sun*travel;
  vec2 st=(q.xz+skylineBounds.xy)*skylineBounds.zw;
  if(min(st.x,st.y)<.0 || max(st.x,st.y)>1.)return 0.;
  float top=texture2D(skylineHeights,st).w*510.-22.;
  return smoothstep(1.1,7.,top-q.y);
}
float boulevardShade(vec3 p){
  float a=max(shield(p,19.),shield(p,52.));
  float b=max(shield(p,107.),shield(p,185.));
  return max(a,max(.85*b,.69*shield(p,281.)));
}
vec3 ribbons(vec2 xz){
  vec2 edge=mod(xz+vec2(932.,691.)+vec2(59.,48.),vec2(118.,96.))-vec2(59.,48.);
  bool alongX=abs(edge.y)<abs(edge.x);
  float u=alongX?xz.x:xz.y, crossway=alongX?edge.y:edge.x;
  float lane=abs(crossway);
  float turn=crossway>.0?1.:-1.;
  float phase=alongX?xz.y-edge.y:xz.x-edge.x;
  float random=fract(phase*.1587);
  float speed=(4.7+random*3.8)*turn;
  float t=(u+phase*4.-time*speed)/(11.+random*18.);
  vec4 bulb=textureLod(stipple,(vec2(floor(t),phase)+.5)/128.,0.);
  float bead=1.-smoothstep(.014,.146,abs(fract(t)-.5));
  float laneLine=1.-smoothstep(.56,2.1,abs(lane-2.1));
  vec3 gas=turn<.0 ? vec3(1.86,.185,.078) : vec3(1.64,1.154,.69);
  float shoulder=1.-smoothstep(.24,1.7,abs(lane-8.16));
  float gleam=1.-smoothstep(.01,.136,abs(fract(u/24.3+random)-.5));
  vec3 lanterns=vec3(1.61,.716,.325)*(.075+.71*gleam)*shoulder;
  float through=1.-smoothstep(2.,8.,lane);
  lanterns+=through*vec3(.168,.066,.037)*(.48+random);
  return (.503+night)*(gas*bead*laneLine*(.21+bulb.r)+lanterns);
}

vec3 acrossTheWater(){
  vec3 norm=normalize(vForm);
  bool street=vPoint.y< -18.5;
  float seed=fract(dot(vTint,vec3(2.161,1.913,.571)));
  float light=.02+.052*seed;
  light+=.37*max(.0,norm.x)+.39*max(.0,-norm.z);
  light+=.028*max(.0,norm.y);
  vec3 ink=vec3(.132,.105,.217)+vTint*vec3(.286,.268,.298);
  if(street){
    float tone=texture2D(stipple,vPoint.xz*vec2(.0018,.0033)).x;
    ink=vec3(.067,.057,.153)+vTint*.151+.06*tone;
    light=.004;
  }
  float coat=!street && norm.y>.96?-4.:-1.;
  vec3 colour=windowInk(vPoint,ink,vec4(coat,light,seed,1.),vec4(.5));
  if(norm.y>.82){
    float shade=boulevardShade(vPoint);
    if(street){
      colour*=.62+.085*night+.31*(1.-shade);
      colour+=ribbons(vPoint.xz);
      float block=smoothstep(.29,.68,scuff(vPoint.xz*vec2(.003,.018)).a);
      colour+=vec3(.161,.082,.079)*block*(.68+.562*night);
    }else{
      // The grain of the roof and a second, thinner tile of roof lights
      // are offset on successive terraces. Metal flashes catch the west.
      float id=fract(seed*13.594+vPoint.y*.16342);
      vec3 tone;
      if(id<.122)tone=vec3(.045,.228,.236);
      else if(id<.35)tone=vec3(.419,.155,.183);
      else if(id<.79)tone=vec3(.131,.121,.273);
      else tone=vec3(.541,.392,.316);
      float y=step(128.,vPoint.y);
      vec2 q=vPoint.xz+id*141.;
      vec4 brush=scuff(q*vec2(.056,.183));
      vec4 vents=textureLod(stipple,(floor(q*vec2(.137,.23))+.5)/128.,0.);
      float flash=smoothstep(.78,.95,vents.x);
      float cut=step(.84,vents.b);
      vec3 metal=mix(tone*.576,tone*(1.14+.53*brush.r),1.-shade);
      metal+=vec3(1.3,.75,.376)*flash*(.51+.37*y)*(1.-shade);
      metal*=1.-.512*cut;
      colour=mix(colour,metal,mix(.617,.43,y)*(1.-night));
      colour*=1.-night*.58;
      colour+=night*vec3(.652,.256,.102)*flash*step(.63,vents.g);
    }
  }
  return colour;
}
`

// At mast height the last few hundred metres of river are entirely
// clear of roofs. Keep colour on the dark pier faces even when the eye
// is looking straight into the sun, then soften again inland.
export const riverAir=/* glsl */`
#define air streetAir
${aerial}
#undef air
${inlandAir}
vec3 air(vec3 rgb,vec3 p){
  vec3 wash=streetAir(rgb,p);
  float river=smoothstep(-698.,-474.,cameraPosition.z);
  float nearPier=1.-smoothstep(695.,1000.,-p.z);
  float distanceToEye=length(p-cameraPosition);
  float depth=smoothstep(68.,209.,distanceToEye)*(1.-smoothstep(336.,630.,distanceToEye));
  float transparent=depth*nearPier*river;
  return inlandAir(mix(wash,rgb,.53*transparent),rgb,p);
}
`

const transition=/* glsl */`
void main(){
  float reach=length(vPoint.xz-cameraPosition.xz);
  float west=smoothstep(.085,.62,(cameraPosition.z-vPoint.z)/max(.1,reach));
  float openWater=smoothstep(-790.,-534.,cameraPosition.z);
  float glaze=smoothstep(235.,627.,reach)*west*mix(.35,1.,openWater);
  if(glaze<1.)nearElevation();
  if(glaze>0.){
    vec4 farView=vec4(acrossTheWater(),1.);
    gl_FragColor=glaze>=1.?farView:mix(gl_FragColor,farView,glaze);
  }
}
`

export function glaze(ctx,surface,finish){
  Object.assign(surface.uniforms,pigments(ctx))
  surface.defines.CROSS_RIVER=1
  surface.fragmentShader=surface.fragmentShader.replace(aerial,riverAir)
  surface.fragmentShader='#define main nearElevation\n'+surface.fragmentShader+
    '\n#undef main\n'+windowInk+finish+transition
}

export function ornaments(ctx){
  const surface=ctx.material({name:'Fittings along the river'})
  if(surface.uniforms.strokeSheet)glaze(ctx,surface,fittings)
  return surface
}

export function patina(ctx,surface){
  if(surface.uniforms.strokeSheet){
    const {map,grid}=atlas(ctx,opposite)
    surface.uniforms.skylineHeights={value:map}
    surface.uniforms.skylineBounds={value:grid}
    glaze(ctx,surface,surfaces)
  }
  return surface
}

export function riverfront(ctx){
  const result=fronts(ctx),surface=result.material
  if(surface.uniforms.avenueMap)glaze(ctx,surface,elevations)
  return result
}
