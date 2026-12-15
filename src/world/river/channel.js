import { Mesh, PlaneGeometry, ShaderMaterial } from 'three'
import { aerial } from '../../render/aerial.js'
import { perspective } from '../blocks/distance/perspective.js'
import { shadowCode } from '../../render/shadows.js'
import { motion, trail } from './currents.js'
import { reflection } from './reflection.js'
import { harbor } from './harbor.js'
import { cutwater, quay, ripples, strokes } from './water.js'

const vertexShader = /*glsl*/`
varying vec3 water;
varying vec4 lens;
void main() {
  water = (modelMatrix * vec4(position,1.)).xyz;
  lens = projectionMatrix * viewMatrix * vec4(water,1.);
  gl_Position = lens;
}
`

const fragmentShader = /*glsl*/`
varying vec3 water;
varying vec4 lens;
uniform float night, time, paint;
uniform vec3 sun;
uniform sampler2D mirror, tide, harbor, chart;
uniform vec4 boats[ROUTES];
uniform vec3 buoys[MARKERS];
${aerial}
${perspective}
${cutwater}
${motion}

#ifdef SOLAR_WATER
${shadowCode}
#endif

void main() {
  vec2 eye = cameraPosition.xz;
  float h = max(.08,cameraPosition.y - water.y);
  vec2 p = water.xz, ray = p - eye;
  float dist = max(.05,length(ray)), slope = h/dist;
  vec2 sight = ray/dist;
  ${strokes}
  // Overlapping fields of progressively finer bristles carry the eye
  // down from the skyline to water level. The current stays in place
  // when the camera turns around or looks straight down.
  float mid=1.-smoothstep(21.,145.,dist);
  float near=1.-smoothstep(3.,36.,dist);
  vec2 fine=p+.095*eddy-.084*crests;
  vec2 bias=.707*(fine+vec2(1.,-1.)*fine.yx*sign(-sight.x*sight.y));
  float across=smoothstep(.33,.67,sight.x*sight.x);
  float corner=smoothstep(.13,.49,abs(sight.x*sight.y));
  vec2 r=texture2D(tide,fine*vec2(.037,.079)-drift*2.5).rg;
  r=mix(r,texture2D(tide,fine.yx*vec2(.037,-.079)-drift*2.).rg,across);
  r=mix(r,texture2D(tide,bias*vec2(.037,.079)-drift*2.5).rg,corner)-.5;
  vec2 vein=texture2D(tide,fine*vec2(.095,.157)+drift*5.).rg;
  vein=mix(vein,texture2D(tide,fine.yx*vec2(-.095,.157)+drift*4.5).rg,across);
  vein=mix(vein,texture2D(tide,bias*vec2(.095,.157)+drift*5.).rg,corner)-.5;
  vec2 quill=texture2D(tide,fine*vec2(.244,.295)-drift*8.).rg-.5;
  float nib=dot(r,vec2(1.18,-.77))+.71*vein.x-.48*vein.y;
  nib+=near*dot(quill,vec2(.38,-.43));
  stroke=mix(stroke,stroke*.52+nib*.89,mid);
  chop=mix(chop,chop*.53+.81*nib+vein.y,mid);
  float brush=mix(.33,1.,paint);

  float angle=dot(sight,normalize(vec2(-sun.z,sun.x)));
  float path=(1.-smoothstep(.25,1.,slope))*smoothstep(.15,.82,dot(sight,normalize(sun.xz)));
  float facing=soft(angle*2.61)*path;
  vec4 banks=texture2D(chart,vec2(.5+p.x/16384.,.5));
  vec2 coast=vec2(-135.,662.)+vec2(-p.y,p.y)-510.*banks.rg;
  float edge=min(coast.x,coast.y);
  float nearSide=1.-smoothstep(0.,85.,edge);
  float view=smoothstep(17.,235.,dist)*(1.-.54*smoothstep(.6,1.75,slope));
  float quayEdge=smoothstep(385.,652.,-p.y);
  vec3 evening=mix(vec3(.194,.249,.448),vec3(.503,.478,.673),view);
  vec3 twilight=mix(vec3(.041,.098,.227),vec3(.096,.144,.298),view);
  vec3 c=mix(evening,twilight,night);
  float day=1.-night;
  float light=1.;
#ifdef SOLAR_WATER
  if (day>.01) light=sunlit(water+vec3(.19*chop,.034*nib,.26*stroke),vec3(0.,1.,0.));
#endif
  vec3 milk=mix(vec3(.348,.43,.64),vec3(1.21,.993,.879),day*(.43+.57*light));
  c+=vec3(.454,.127,-.062)*day*facing;
  c+=vec3(.135,.143,.141)*(1.-.57*night)*stroke*brush;
  float dash=stroke+.41*mix(thin.x,comb.y,flight)+nib*.23*mid;
  c+=vec3(.139,.129,.113)*smoothstep(.28,.54,dash)*(1.-.62*night)*brush;
  c-=vec3(.058,.037,.04)*mid*brush*(1.-smoothstep(-.67,-.38,dash));

  // Project the bank ahead of this pixel, on either side of the river.
  float bank=sight.y<0.?-662.+510.*banks.g:-135.-510.*banks.r;
  float lengthToBank=(bank-p.y)/(sight.y<0.?min(-.0001,sight.y):max(.0001,sight.y));
  float up=lengthToBank*slope;
  float col=p.x+sight.x*lengthToBank+(1.8+min(19.,.45*up))*chop;
  vec4 lights=texture2D(harbor,vec2(.5+col/4096.,.5));
  float nearBank=(1.-smoothstep(6.,64.,up))*(1.-smoothstep(12.,390.,lengthToBank));
  float room=1.-smoothstep(1750.,2040.,abs(col));
  c*=1.-(.155+.29*mix(.29,lights.a,room))*nearBank;
  c+=lights.rgb*nearBank*(.25+.79*night)*max(.08,.87+1.83*stroke)*room;
  // Look up the taller, more distant window lights. Building reflections
  // reach into the deeper channel in broken slivers of copper and glass.
  if(night>.001 && up>0. && up<286.){
    float reach=smoothstep(0.,34.,up)*(1.-smoothstep(107.,286.,up));
    float split=1.-smoothstep(213.,435.,lengthToBank);
    float coord=col+sight.x*68.+dash*(8.+.062*up);
    vec4 pane=texture2D(harbor,vec2(.5+coord/4096.,.5));
    vec3 reflected=pane.rgb*vec3(1.48,.96,.68);
    float glint=smoothstep(.123,.591,dash+.29*b.y);
    reflected*=.14+glint*.91;
    c+=night*room*split*reach*reflected;
    c*=1.-.22*split*reach*night*pane.a;
  }

  // The long deck and pointed stone piers continue beyond the range
  // of the smaller, individually reflected boats.
  float along=ray.x+ray.y;
  float deck=(-252.-eye.x-eye.y)*sign(along)/max(.1,abs(along));
  float truss=stripe((deck-1.)*h-34.+chop*7.,5.3,3.7)*smoothstep(.9,1.04,deck);
  float stone=max(tower(vec2(-70.,-182.),.72,sight,slope,chop),
                  tower(vec2(273.,-525.),0.,sight,slope,chop));
  float shade=(1.-.19*truss)*(1.-.44*stone)*(1.-.18*day*(1.-light));
  c*=shade;
  vec2 landing=eye+ray*deck;
  float lamps=fract(((landing.x-landing.y-112.)*.707+568.)/31.25+chop*.29);
  c+=vec3(.58,.289,.063)*truss*stripe(lamps-.5,.11,.08)*smoothstep(.06,.49,stroke)*(.216+1.22*night);

  // A broad rose and gold underpainting, then flecks of pale, broken gold.
  float shine=day*path*shade*(.42+.58*light)*(1.-.37*nearSide)*(1.-.51*quayEdge);
  float flare=angle+(.063+.036*mid)*chop;
  c+=vec3(.34,.22,.028)*shine*soft(7.6*angle);
  c+=vec3(.47,.45,.23)*shine*soft(21.*flare)*smoothstep(-.13,.24,stroke-.1*b.y)*brush;
  c+=vec3(.94,.73,.52)*shine*soft(12.*flare)*smoothstep(.27,.51,dash+.58*b.y)*brush;
  float crest=vein.x+quill.y+.79*r.y;
  c+=milk*shine*near*soft(2.81*angle)*smoothstep(.46,.71,crest)*.49;

  // Sample the same projected point on the reflected silhouettes. Break
  // their edges into short strokes that remain anchored on the surface.
  vec2 screen=.5+.5*lens.xy/lens.w;
  vec2 wave=vec2(chop*.017,(stroke+.46*nib)*.048)*(.47+.53*mid)*brush;
  vec4 ink=texture2D(mirror,screen+wave);
  float strength=(.73+.118*chop)*(1.-.43*smoothstep(.47,2.7,slope));
  strength*=1.-smoothstep(1460.,1590.,dist);
  // A mast or a crane leg mirrored from water level would run the
  // whole width of the river. Toward the viewer it breaks into
  // separate dabs and thins out.
  float nearby=1.-smoothstep(14.,150.,dist);
  strength*=mix(1.,.16+.84*smoothstep(.3,.56,stroke+.5*nib),nearby)*(1.-.5*nearby*nearby);
  c=c*(1.-ink.a*strength)+ink.rgb*2.*strength;
  for (int i=0;i<MARKERS;i++) {
    vec3 post=buoys[i];
    vec2 d=p-post.xy;
    if (dot(d,d)<17.) {
      float rim=length(d)+.23*chop;
      c*=.62+.38*smoothstep(1.28,2.41,rim);
      c+=.29*milk*stripe(rim-1.58,.24,.22)*smoothstep(.12,.48,nib);
    }
  }
  c=froth(c,p,milk,chop,stroke,nib,510.*banks.rg);
  float bubbles=ripple(p,chop,stroke);
  c=mix(c,milk,clamp(bubbles,0.,.94));
  // Broad sweeps of peach sky, warm reeled-out dock lamps and the
  // greens and violets of deep channels gather between the headlands.
  float outer=smoothstep(865.,1670.,abs(p.x));
  if (dist>180. || outer>0.) {
    vec2 broad=p.yx*vec2(.0015,.0037)-drift*.11;
    vec2 sweep=texture2D(tide,broad).rg-.5;
    vec2 ripple=texture2D(tide,broad*vec2(2.13,2.57)+drift*.03).rg-.5;
    float stroke=dot(sweep,vec2(1.04,-.82))+.97*ripple.y;
    float high=smoothstep(41.,240.,h)*smoothstep(180.,330.,dist);
    float remote=smoothstep(335.,1700.,dist);
    float current=outer+high*.62*(1.-outer);
    float skyBand=soft((p.y+397.+72.*sin(p.x*.004)-203.*(banks.g-banks.r))*.007);
    vec3 tideColor=mix(vec3(.247,.478,.641),vec3(.69,.461,.634),smoothstep(-800.,1220.,p.x));
    tideColor=mix(tideColor,vec3(.133,.14,.34),night);
    float salt=smoothstep(-.47,.49,stroke+.64*sweep.y);
    vec3 flash=mix(vec3(.42,.231,.085),vec3(.07,.083,.163),night);
    c=mix(c,tideColor,.36*outer);
    c+=current*flash*skyBand*(.13+.72*salt);
    c+=current*day*(.121*stroke+.153*max(0.,stroke-.32));
    c*=1.-.23*outer*(1.-smoothstep(-3.,74.,edge+14.*stroke));
    vec3 sky=air(c,water);
    float haze=(.41+.51*smoothstep(1320.,4920.,dist))*remote;
    c=mix(c,sky,haze);
    if (dist>950.) c=mix(c,dissolve(c,water),smoothstep(950.,2640.,dist));
    float land=smoothstep(33.,268.,h)*smoothstep(675.,1710.,dist)*(1.-smoothstep(2680.,4570.,dist));
    float skyStrip=soft((p.y+397.+97.*sin(p.x*.004)-203.*(banks.g-banks.r))*.012);
    float silver=.326*land*smoothstep(-7.,32.,edge)*(.64+.36*skyStrip);
    vec3 tideLight=mix(vec3(.89,.588,.563),vec3(.216,.333,.576),night);
    c+=silver*(tideLight*(.12+.15*salt)+vec3(.203,.173,.148)*stroke)*(.35+.65*day);
    float glimmer=banks.b*soft(coast.x*.021)+banks.a*soft(coast.y*.021);
    c+=vec3(.964,.491,.15)*glimmer*max(.04,.37+stroke)*(.75+.63*night)*(1.-haze);
  }
  gl_FragColor=vec4(max(c,vec3(.002)),1.);
}
`

export function channel(ctx,fleet,buoys,quays) {
  const chart=harbor(ctx,quays)
  for (const o of ctx.scene.children) if(o.userData.bridgeReflection) quays.push(o)
  const mirror=reflection(ctx,fleet,quays)
  const material=new ShaderMaterial({
    vertexShader,fragmentShader,
    defines:{ROUTES:fleet.length,MARKERS:buoys.length,...(ctx.u.solar_active ? {SOLAR_WATER:1} : {})},
    uniforms:{
      ...ctx.u,...trail(ctx),
      chart:{value:chart}, mirror:{value:mirror}, boats:{value:fleet.map(r=>r.course)}, buoys:{value:buoys},
      tide:{value:ripples()}, harbor:{value:quay()}
    }
  })
  // Modest subdivisions keep near-plane depth stable along a swimmer's back.
  const surface=new Mesh(new PlaneGeometry(13120,570,84,9),material)
  surface.name='East River'
  surface.rotation.x=-Math.PI/2
  surface.position.set(0,-22.2,-400)
  ctx.scene.add(surface)
}
