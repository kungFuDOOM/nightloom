import * as T from 'three'
import {features} from './features.js'
import {drape} from './tailor.js'
import {shadowCode} from '../render/shadows.js'

// A person other than Rook brings their own painted face (features.js).
// `accent`, for a person other than Rook, recolours the turquoise of the
// back print as their own colour, keeping its light and dark.
export function layers(uniforms, portrait = features, accent = null) {
  const defines = {}
  if(uniforms.lightCount) defines.CITY_LIGHTS=1
  if(uniforms.panelCast) defines.PANELS=1
  if(uniforms.solar_low?.value) defines.SINGLE_SAMPLE=1
  return new T.ShaderMaterial({
    name:'Silk & ink', uniforms, side:T.DoubleSide, defines,
    vertexShader:vertex,
    fragmentShader:(portrait === features ? fragment : fragment.replace(features,()=>portrait)).replace(printed,()=>accent ? recolour(accent) : printed).replace('/* key shadow */',uniforms.solar_active ? shadowCode :
       'float sunlit(vec3 p,vec3 n,out float sky) {sky=1.;return 1.;}')
  })
}

const printed = 'dye=mix(dye,design.rgb,pigment);'
const recolour = hex => {
  const c = [hex>>16,hex>>8&255,hex&255].map(v=>(v/255).toFixed(3)).join(',')
  return `{vec3 own=vec3(${c})*(.3+1.15*dot(design.rgb,vec3(.3,.59,.11)));
      dye=mix(dye,mix(design.rgb,own,smoothstep(.12,.4,min(design.g,design.b)-design.r)),pigment);}`
}

// Use the same moving curls, hem, cords and hood for both passes.
export function depth(uniforms) {
  return new T.ShaderMaterial({
    name:'Rook silhouette', side:T.DoubleSide, uniforms, colorWrite:false,
    vertexShader:vertex, fragmentShader:'void main(){ gl_FragColor=vec4(1.); }'
  })
}

const common = /* glsl */`
uniform float wind, time, paint, lit, night, loom;
varying float pocket;
uniform vec3 sun, flow, curlLag, recognition;
uniform vec4 motion, look;
varying vec4 swatch;
varying vec2 mark, tex, polish;
varying vec3 rest, toEye, surface;
const int CLOTH = 0, INK = 1, METAL = 2, RIB = 3, COIL = 4, STROKE = 5;
const int FACE = 6, HAND = 7, DENIM = 8, JACKET = 9, HOOD = 10, PRINT = 11, LEATHER = 12, GLOW = 13, SILK = 14;
`

const vertex = common + /* glsl */`
attribute vec4 pigment;
attribute vec4 brush;
attribute float occlusion;
#include <skinning_pars_vertex>
void main(){
  swatch=pigment;
  pocket=occlusion;
  rest=position*1000.;
  mark=brush.xy;
  polish=brush.zw;
  tex=uv;
  int kind=int(pigment.w+.5);
  vec3 objectNormal=normal;
  vec3 transformed=position;
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <skinning_vertex>
  ${drape}
  // The high roofs catch more of the crosswind. Build pressure along
  // the actual flight path and introduce smaller, faster folds as it rises.
  float roof=smoothstep(135.,422.,modelMatrix[3].y);
  float speed2=dot(flow,flow);
  float gust=smoothstep(361.,9900.,speed2);
  vec3 breeze=transpose(mat3(modelMatrix))*vec3(1.,.116*roof,.35)*wind*
    (1.+roof*(.95+.44*sin(time*3.1)+.37*cos(time*1.7)));
  vec3 stream=flow*inversesqrt(1.+.0012*speed2)*(1.+.69*gust);
  if(kind==COIL){
    float wave=position.x*16.+position.z*11.;
    float flutter=sin(4.6*time+wave)*wind*(1.+roof)+
      (1.4*gust+.48*roof)*sin(16.7*time-wave+position.y*28.);
    vec3 loose=curlLag+vec3(.009*motion.x+.002*flutter+.006*gust*sin(21.7*time+wave),
       .005*motion.y+.003*flutter,-.009*motion.z-.002*flutter+.005*gust*cos(time*25.3+wave));
    // Let the little coil at the temple float a beat behind the wind.
    float forelock=smoothstep(52.,100.,rest.z)*recognition.x;
    loose+=mat3(skinMatrix)*vec3(-.023,.01*sin(8.1*time+wave),.013)*forelock;
    transformed+=brush.x*(loose+.008*breeze-.00079*stream);
  } else if(kind==JACKET && brush.z>0.){
    mat3 chest=mat3(skinMatrix);
    vec3 pull=transpose(chest)*(.17*breeze-vec3(0.,.95,0.)-.061*stream);
    pull.x+=motion.x*.22+wind*.072*sin(4.*time+brush.y)+
      (.46*gust+.065*roof)*sin(19.*time+3.1*brush.y-1.7*brush.w);
    // Constrain the arc to the outside of her jacket.
    pull.y=min(-.32,pull.y-.33+.18*motion.y);
    pull.z=max(.03,pull.z+.34*gust*brush.w*cos(24.*time+brush.y));
    transformed+=.001*brush.z*chest*(normalize(pull)+vec3(0.,1.,0.));
  } else if(kind==JACKET||kind==HOOD||kind==PRINT){
    vec3 drift=vec3(motion.x*.72,.68*motion.y+.22*wind*sin(time*5.+brush.y),-motion.z);
    float wave=brush.y*2.+position.y*23.;
    vec3 wake=vec3(.51*sin(19.3*time+wave),.54*cos(14.7*time-wave),.47*sin(24.4*time+wave));
    drift+=wake*(gust+.24*roof);
    transformed+=.001*brush.x*(drift+breeze*(.52+.33*sin(time*4.+brush.y))-.039*stream);
  } else if(kind==SILK){
    // A cheap trail: the free end lags opposite the flight and wags in the
    // wind. One sine, no extra bones, the same cost as the hood's hem.
    float along=brush.x;
    float span=brush.y-.5;
    float wag=sin(time*(1.4+along*1.8)+along*7.5)+.35*sin(time*3.1+span*5.);
    vec3 trail=-stream*along*along*.035;
    trail+=vec3(wag*.04*along+wind*sin(time*1.7+along*5.)*.028*along,
      -along*along*.07+.01*wag*along, -along*.1);
    transformed+=trail;
  }
  surface=mat3(modelMatrix)*objectNormal;
  vec4 p=modelMatrix*vec4(transformed,1.);
  toEye=cameraPosition-p.xyz;
  gl_Position=projectionMatrix*viewMatrix*p;
}
`

const fragment = common + /* glsl */`
uniform sampler2D scan, art, twill;
uniform vec2 damp;
#ifdef CITY_LIGHTS
uniform int lightCount;
uniform vec4 lantern[6], flare[6];
#endif
#ifdef PANELS
uniform vec4 panelCast[3];
#endif
/* key shadow */
float sat(float a){return clamp(a,0.,1.);}
float sq(float v){return v*v;}
float ss(float a,float b,float v){
  float w=sat((v-a)/(b-a));
  return w*w*(3.-2.*w);
}
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
float hash(vec2 p){
  vec3 p3 = fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3 += dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 q){
  vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
    mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
}

` + features + /* glsl */`

// Lines are locked to the garment in millimetres. Fade the line screen
// when the weave approaches a pixel to keep it still through a stride.
float ruling(float along){
  float freq=fwidth(along);
  float cut=abs(fract(along)-.5);
  return (ss(.215+.35*freq,.105-.35*freq,cut)-.305)*ss(.55,.19,freq);
}
void main(){
  int kind=int(swatch.w+.5);
  vec3 N=normalize(surface);
  vec3 V=normalize(toEye);
  if(kind!=COIL && dot(V,N)<0.) N=-N;
  vec3 dye=swatch.rgb;
  bool skin=kind==FACE||kind==HAND;
  bool hair=kind==COIL;
  bool metal=kind==METAL;
  bool cloth=kind==PRINT||kind==JACKET||kind==DENIM;
  bool ink=kind==INK||kind==STROKE;
  float pigment=0., ao=1.;
  if(kind==PRINT && gl_FrontFacing && loom<.5){
    vec4 design=texture2D(art,tex);
    if(min(min(tex.x,tex.y),min(1.-tex.x,1.-tex.y))>0.){
      pigment=design.a;
      dye=mix(dye,design.rgb,pigment);
    }
  }else if(kind==DENIM){
    float shade=luma(texture2D(scan,tex).rgb);
    float z=rest.z-(mix(-27.,23.,ss(229.,756.,rest.y))+sign(rest.x)*5.);
    vec2 map=(vec2(rest.x,1000.-rest.y)+vec2(200.,0.))/800.;
    vec3 front=texture2D(twill,map).rgb;
    vec3 back=texture2D(twill,map+vec2(.5,0.)).rgb;
    dye=mix(back,front,ss(-23.,18.,z))*(.92+.31*shade);
    // Nightloom: the suit's trousers read charcoal with a deep-indigo cast,
    // not blue denim. Keep the painted marks; pull their hue to the suit.
    dye=mix(dye,luma(dye)*vec3(.9,.86,1.1),.8)*.84;
    float aa=clamp(.45*fwidth(z),.07,4.);
    float seam=z+9.+8.*ss(831.,471.,rest.y)+3.4*sin(.017*rest.y);
    float outer=ss(10.,26.,mark.x);
    dye*=1.-outer*ss(11.,3.,abs(seam))*.37;
    dye*=1.-outer*lineAA(seam-2.,1.4,aa)*.58;
    float thread=lineAA(seam+2.5,.98,aa)+lineAA(seam-7.,.75,aa);
    dye+=vec3(.28,.19,.19)*outer*thread*(.5+.5*ss(-.5,.5,sin(.91*rest.y)));
    ao=1.-.37*ss(745.,908.,rest.y)-.17*ss(59.,5.,abs(rest.x));
  }else if(kind==HAND){
    // Nightloom's gloves: the hands take the suit's charcoal.
    if(loom>.5) dye=mix(dye,vec3(.11,.105,.15),.9);
    float shade=luma(texture2D(scan,tex).rgb);
    dye*=.86+.7*shade;
    ao=.52+.48*ss(1040.,993.,rest.y);
  }else if(kind==FACE){
    // The mask covers the face. Anything that still peeks stays in shadow.
    if(loom>.5) dye=vec3(.04,.035,.06);
    ao=(.48+.52*ss(1500.,1545.,mark.y))*(1.-.29*ss(51.,73.,abs(mark.x)));
  }else if(hair){
    ao=.53+.47*sat(mark.y);
  }

  float ndv=sat(dot(N,V));
  float diffuse=dot(sun,N);
  float edge=1.-ndv;
  vec3 worldPoint=cameraPosition-toEye;
  float visibility=1.;
  float shadow=night<.999?sunlit(worldPoint,N,visibility):1.;
  float available=lit*(1.-night)*(1.-.83*pocket);
  float sunRim=available*mix(shadow,visibility,hair?.65:.19);
  float hot=available*shadow;
  float facing=dot(sun,V);
  float light=hot*sat(.04+.96*diffuse);
  float spec=dot(N,normalize(sun+V+.001));
  float sky=ss(-.63,.85,N.y);
  float cool=sat(dot(N,vec3(-.834,.503,.212)));
  float ground=ss(-.23,-.81,N.y);
  vec3 base=dye*(.49+.36*sky+light*.49);

  // Group the broad planes first. Grain is strongest on transitions, and
  // the warm key only gets its upper register on the actual silhouette.
  vec2 paper=vec2(rest.x+.59*rest.z,rest.y-.43*rest.z);
  vec2 warp=vec2(paper.x+.27*paper.y,paper.y-.42*paper.x);
  float scuff=noise(warp*vec2(.034,.12))-.5;
  float bristle=noise(warp*vec2(.084,.36))-.5;
  float tooth=.69*scuff+.31*bristle;
  float grainAxis=skin?rest.x-.78*rest.y:paper.x-.81*paper.y;
  float fibre=ruling(.198*grainAxis+.06*scuff);
  float key=diffuse+.061*tooth;
  float turn=ss(-.065,.14,key);
  float lamp=(.47*sat(key)+.28*turn+.25*ss(.57,.76,key))*hot;
  float soft=ss(-.42,.71,N.y)+.1*ss(.45,.78,cool);
  float block=ss(.24,.31,cool+.29*N.y+.074*tooth);
  float backlight=ss(.22,-.71,facing);
  vec3 bounce=vec3(.048,.063,.159)*(.28*block+.72*cool)*(.54+.38*sky);
  vec3 dusk=vec3(.006,.001,.02)+.028*soft+ground*vec3(.009,.019,.052);
  vec3 low=vec3(.42,.39,.58)+vec3(.17,.14,.15)*soft;
  vec3 beam=vec3(.43,.327,.14)*lamp;
  vec3 c=dye*(low+beam)+dusk+bounce;

  if(cloth){
    // A dark textile stays blue even when a broad face turns into the sun.
    vec3 indigo=vec3(.32,.29,.415)+vec3(.12,.115,.162)*soft;
    vec3 warm=vec3(.64,.39,.214)*lamp;
    vec3 reflected=dusk*.68+bounce*.77+vec3(.051,.005,.018)*lamp;
    vec3 nylon=dye*(indigo+warm)+reflected;
    float fold=ss(.46,.51,N.y+.19*cool+.057*tooth);
    nylon+=vec3(.036,.037,.081)*fold*ss(-.56,.41,diffuse+.4*sky);
    c=mix(nylon,c,max(pigment,ss(.2,.42,luma(dye))));
  }else if(kind==HOOD){
    float ridge=ss(.145,.22,N.y+.37*cool+.09*tooth);
    if(loom>.5){
      // Indigo cloth, not the crimson lining filter.
      c=dye*(vec3(.24,.22,.4)+vec3(.08,.08,.12)*ridge+vec3(.14,.12,.08)*lamp);
      c+=vec3(.012,.01,.028)+bounce*.45;
    }else{
      // A crimson dye with magenta in the folds and hot coral ridges.
      c=dye*(vec3(.57,.31,.58)+vec3(.19,.19,.15)*ridge+vec3(.34,.41,.18)*lamp);
      c+=vec3(.028,.004,.075)+bounce*.61+vec3(.108,.034,.026)*lamp;
    }
  }else if(skin){
    vec3 cinnamon=vec3(.275,.23,.43)+vec3(.181,.128,.151)*soft;
    c=dye*(cinnamon+vec3(.458,.377,.23)*lamp);
    c+=vec3(.039,.009,.062)+bounce*.98;
    c+=vec3(.098,.019,.012)*turn*(1.-.6*lamp)*hot;
    c+=vec3(.035,.018,.061)*ss(.35,.52,cool+.115*tooth)*soft;
  }else if(hair){
    c=dye*(.52+.18*sky+.55*lamp)+bounce*.175;
    c+=lamp*vec3(.069,.014,.007)*(.83+.39*tooth);
  }else if(ink){
    c=dye*(.81+.27*lamp)+.15*bounce;
  }
  if(metal){
    c+=vec3(1.,.68,.31)*(ss(.79,.86,spec)*.19+ss(.96,.98,spec)*.69)*hot;
    c+=.21*vec3(.64,.82,1.)*ss(.74,.83,edge);
  }
  // A low, grazing sun draws a blade of light and one wider pink plane.
  float keySide=dot(N,sun-V*facing);
  float halo=ss(-.87,-.998,facing);
  float rimSide=ss(-.012-halo*.16,.24-halo*.16,keySide);
  float rimGate=ss(-.53,.21,diffuse+.57*keySide);
  float faceOn=ndv+.062*tooth;
  float reach=ss(.3,4.,length(toEye));
  float exposure=ss(.93,.2,pocket);
  float rim=ss(.57+.084*reach,.13,faceOn);
  float seam=ss(.26+.095*reach,.092,faceOn);
  float energy=(.215+.81*backlight)*rimSide*rimGate*sunRim*exposure;
  if(hair) energy*=sat(.18+.91*mark.y);
  if(ink) energy*=.07;
  if(skin) energy*=.52;
  if(kind==DENIM)energy*=.52*ss(0.,79.,abs(rest.x))*ss(890.,827.,rest.y);
  if(kind==PRINT)energy*=.49*ss(881.,957.,rest.y);
  if(kind==JACKET) energy*=mix(1.,.34,ss(225.,394.,abs(rest.x)));
  if(kind==HOOD) energy*=.83;
  if(rest.y<284.) energy*=.57;
  vec3 glint=vec3(1.,.325,.113)*rim*.61+vec3(1.,.746,.42)*seam*.85;
  #ifdef SINGLE_SAMPLE
  // Without multisampling, a single flyaway can take over an entire pixel.
  if(hair){
    float wisp=ss(.49,.81,mark.y)*reach;
    glint=mix(glint,vec3(.58,.279,.119)*ss(.85,.24,faceOn),wisp);
  }
  #endif
  if(!skin&&!ink&&!hair){
    float streak=ss(.934,.948,spec+.023*tooth);
    c+=vec3(.14,.081,.085)*hot*streak*ss(.30,.85,edge);
    c+=vec3(.038,.054,.16)*ss(.67,.75,cool+.044*tooth)*ss(.32,.71,edge);
  }
  c*=ao*(1.-pocket*(hair?.32:skin?.36:.49));
  c+=glint*energy*ao;
  // Warm scatter through the silhouette, with a cooler reflected edge on
  // the shaded side. The ear cup and crest carry the same blade of light.
  if(hair){
    float scatter=ss(.22,.8,edge)*ss(-.13,.3,keySide)*sunRim*backlight;
    c+=vec3(.30,.081,.021)*scatter*sat(mark.y);
    float facet=ss(.36,.49,N.y+.24*cool+.13*tooth);
    float crest=sat(.08+.96*mark.y)*(.59+.83*exposure);
    float curl=(.31*sky+.77*facet+.39*rim)*crest;
    vec3 reflected=mix(vec3(.164,.058,.12),vec3(.065,.108,.23),night);
    c+=reflected*curl*(.71+.49*tooth);
    c+=vec3(.063,.046,.147)*ss(.44,.88,cool)*crest*(.59+.73*tooth);
  }
  if(metal && rest.y>1520.){
    c+=dye*(.16+.11*sky)+vec3(.039,.015,0.);
  }
  if(cloth || kind==HOOD){
    float ridge=ss(.40,.64,edge)*ss(.42,.8,cool)*ss(.08,.73,N.y);
    c+=vec3(.031,.046,.115)*ridge*ao;
    float shoulder=ss(.38,.81,edge+.34*sky)*ss(-.17,.64,N.y+.16*tooth);
    c+=vec3(.082,.046,.125)*shoulder*ao*exposure*(1.-.73*lamp);
  }
  c+=pigment*dye*.129*(1.-lamp);
  // In blue hour the broad fill goes violet and the narrow rim cools.
  vec3 blue=vec3(.128,.255,.556)*ss(.1,.8,dot(N,vec3(.69,.625,-.356)));
  c*=mix(vec3(1.),vec3(.63,.71,1.08),night);
  c+=blue*night*(.116*sky+.73*rim+.11*seam)*ao*exposure;
  // The city occupies the same value range as the coat. On a wide shot,
  // carry a side light into the planes behind the narrow contour. A passing
  // patch of sky can reflect off the fabric even in a street canyon.
  float distanceFade=ss(3.,9.,length(toEye));
  float rush=ss(3.8,21.,length(flow));
  float signal=sat(.22+.43*distanceFade+.58*rush);
  float reflectedSide=keySide+.57*N.y;
  float sunward=ss(-.24,.34,reflectedSide);
  float openness=ss(.86,.05,pocket);
  float facingUp=ss(-.33,.58,N.y+.14*tooth);
  float lightWrap=ss(.84,.39,faceOn)*(.33+.72*facingUp);
  float broken=ss(.48,.61,edge+.08*tooth)*(.25+.75*facingUp);
  float specular=.64*lightWrap+.36*broken;
  vec3 rose=mix(vec3(.63,.155,.14),vec3(.77,.33,.125),lit*visibility);
  vec3 duskRim=mix(vec3(.09,.28,.68),rose,sunward);
  vec3 nightRim=mix(vec3(.34,.10,.53),vec3(.12,.38,.88),sunward);
  float stroke=signal*openness*(.26+.74*ao)*(1.-.4*lamp);
  if(hair) stroke*=sat(.38+mark.y);
  if(ink) stroke*=.29;
  c+=mix(duskRim,nightRim,night)*specular*stroke;

  // A second pass in spot colours. Group the bent sleeve, folds and knee
  // into large planes. Follow the light with a stippled band just beyond
  // each plane. Dots live in the cloth and resolve into tone at distance.
  vec2 press=warp*.054;
  vec2 pitch=fwidth(press);
  float halfStep=max(pitch.x,pitch.y);
  float dotScreen=length(fract(press)-.5);
  float dotTone=mix(.19,ss(.32+.34*halfStep,.16-.34*halfStep,dotScreen),
                    ss(.53,.14,halfStep));
  float bend=.76*N.y+.42*keySide+.34*edge+.103*tooth;
  float plane=ss(.57,.68,bend);
  float sunScreen=dotTone*ss(.29,.45,bend)*(1.-.82*plane);
  float tip=ss(.91,1.,bend+.18*spec)*ss(.49,.86,edge);
  float skipped=ss(.21,.66,edge+.21*tooth);
  float opposing=ss(.41,.54,-.59*keySide+.28*N.y+.55*cool+.063*tooth);
  float inked=(.27+.82*signal)*exposure*ao;
  if(hair) inked*=.81*sat(.28+mark.y);
  if(ink) inked*=.1;
  if(skin) inked*=.62;
  if(metal) inked*=.55;
  vec3 accent=mix(vec3(.87,.22,.094),vec3(1.,.45,.117),lit*visibility);
  float red=.19*plane+.37*sunScreen+.31*tip;
  vec3 fill=mix(vec3(.09,.23,.52),vec3(.45,.15,.46),night);
  vec3 warm=mix(accent,vec3(.164,.445,.906),night);
  c+=inked*(warm*red+fill*(.12+.38*skipped)*opposing*(1.-.84*plane));
  if(kind==DENIM){
    // Pull a broad, angular reflection up each leg. The crease below
    // the knee interrupts it and the side seam catches the last colour.
    float calf=ss(471.,374.,rest.y);
    float thigh=ss(509.,602.,rest.y);
    float bias=abs(rest.y-476.)*.043;
    float outside=ss(7.,39.,mark.x+.09*(rest.y-479.)+11.*tooth);
    float hem=ss(237.,308.,rest.y)*ss(841.,719.,rest.y);
    float strand=ss(.20,.40,edge+.08*tooth+.087*outside);
    float scrape=ss(.105,.41,dot(N,vec3(-.81,.13,.57))+.09*tooth);
    float denimLight=(.36+signal*.55)*hem*(.43+.55*max(thigh,calf))*ao;
    vec3 dyeLight=mix(vec3(.17,.155,.27),vec3(.15,.15,.29),night);
    float chalk=ss(.05,.47,sin(bias*.94+.04*mark.x)+.34*tooth);
    c+=dyeLight*denimLight*(.28+.52*strand)*(.32+.39*scrape+.27*outside)*
       (.82+.18*chalk)*(1.-.72*lamp);
    c+=warm*denimLight*.14*strand*outside*sunward*(.51+.49*chalk);
  }
  if(kind==HOOD && loom<.5) c+=vec3(.22,.033,.048)*signal*(.51+.56*openness);
  if(skin && loom<.5) c+=vec3(.25,.107,.089)*signal*ao*(.57+.48*facingUp+.22*sky);
  if(kind==PRINT && loom<.5) c+=dye*pigment*(.29+.13*night)*signal;
  c=mix(base,c,paint);
  if(kind==FACE && rest.z>53. && loom<.5) c=portrait(c,mark,lamp,sky);

  if(kind==HAND){
    float a=clamp(.45*max(fwidth(mark.x),fwidth(mark.y)),.005,2.);
    vec2 q=abs(mark);
    float shape=pow(pow(q.x,3.1)+pow(q.y,3.1),1./3.1);
    float nail=ss(1.+a,1.-a,shape)*ss(-.9,.9,polish.x)*ss(.38,.8,polish.y);
    vec3 lacquer=polish.y>2.5 ? vec3(.19,.81,.76) :
      polish.y>1.5 ? vec3(.84,.16,.085) : vec3(.12,.10,.21);
    c=mix(c,lacquer*(.43+.23*sky+.37*lamp)+vec3(.24,.17,.19)*ss(.78,.97,spec),nail);
    vec2 p=vec2(abs(rest.x)-541.,rest.z-152.);
    float fleck=lineAA(length(p-vec2(3.,9.)),1.54,1.1*a);
    fleck+=lineAA(length(p-vec2(8.,6.)),.75,a)+lineAA(length(p-vec2(9.,9.)),.88,a);
    fleck+=flick(p,vec2(1.,11.),vec2(11.,15.),1.21,a);
    c=mix(c,vec3(.14,.72,.71)*(.63+.46*lamp),sat(fleck)*ss(996.,1009.,rest.y));
  }
  #ifdef CITY_LIGHTS
  if(lightCount>0&&!ink){
    vec3 pool=vec3(0.);
    for(int i=0;i<6;i++){
      if(i>=lightCount) break;
      vec3 delta=lantern[i].xyz-worldPoint;
      float d2=dot(delta,delta);
      float range=1.-d2*lantern[i].w;
      if(range<=0.) continue;
      vec3 L=delta*inversesqrt(d2+.001);
      vec3 lightColour=flare[i].rgb*flare[i].w*range*range;
      float sheen=sat(dot(N,normalize(V+L+.001)));
      float hit=ss(.897,.971,sheen+.01*tooth);
      float diffuseLamp=sat(.12+.88*dot(N,L));
      vec3 diffuseTint=mix(dye,c,.47);
      vec3 fabricLamp=.62*diffuseTint+(hair?.033:.057);
      pool+=lightColour*(diffuseLamp*fabricLamp
        +hit*(metal?.57:skin?.05:.082)*(.43+.57*edge));
    }
    c+=pool*(.54+.58*night)*ao*(1.-.72*pocket);
  }
  #endif
  #ifdef PANELS
  if(!ink && panelCast[0].w+panelCast[2].w>.001){
    vec3 reflection=vec3(0.);
    for(int j=0;j<3;j++){
      vec4 m=panelCast[j];
      float faceLight=sat(dot(m.xyz,N)+.16*m.w);
      float line=ss(.28,.57,faceLight+.10*tooth)*ss(.17,.79,edge);
      reflection[j]=faceLight*(.172+.56*dye[j])+.315*line;
    }
    c+=reflection*(.41+.69*night)*(.3+.7*ao)*(1.-.64*pocket)*paint;
  }
  #endif
  if(damp.y>0.){
    float height=worldPoint.y-damp.x;
    // Very low camera angles magnify small depth errors on the large
    // water plane. Keep the cut on the animated figure at the actual tide.
    if(height<-.0015) discard;
    float wet=ss(-.28,.91,damp.y+.16*scuff)*ss(0.,.33,damp.y);
    float glaze=ss(.48,.59,N.y+.33*edge+.17*cool+.094*tooth);
    float shine=ss(.86,.93,N.y+.3*rim+.14*tooth);
    float slick=ss(.904,.973,spec+.032*tooth)*hot;
    float varnish=wet*(hair?.33:skin?.21:ink?.12:.68)*exposure;
    vec3 sheen=mix(vec3(.46,.57,.85),vec3(.19,.38,.81),night);
    c*=1.-.17*varnish;
    c+=varnish*(sheen*(.13*glaze+.24*shine)+.66*slick*vec3(1.13,.75,.36));
    float meniscus=ss(.032,.003,height+.016*tooth);
    vec3 waterlight=mix(vec3(.77,.74,.89),vec3(.31,.46,.76),night);
    c=mix(c,waterlight,.63*meniscus);
  }
  float pressure=hair?.44:skin?.42:metal?.28:.65;
  float grain=1.+.114*tooth+.10*fibre*(1.-.63*ss(.11,.82,lamp));
  c*=mix(1.,grain,pressure*paint);
  // Amber stitching woven into the suit, from each panel's own UV: a spine
  // line, the selvedges, and a few weft bands. Skip it once the panel is
  // only a few pixels wide, or the seams fill the whole figure and bloom.
  if(loom>.5 && (kind==JACKET || kind==HOOD)){
    float ax=fwidth(tex.x), ay=fwidth(tex.y);
    if(ax<.03 && ay<.05){
      float spine=1.-smoothstep(.006,.006+ax,abs(tex.x-.5));
      float selvedge=max(1.-smoothstep(.004,.004+ax,tex.x),1.-smoothstep(.004,.004+ax,1.-tex.x));
      float stitch=max(spine,selvedge*.65);
      c=mix(c,vec3(1.05,.58,.16),stitch*.55);
      c+=vec3(.22,.08,.02)*stitch*(.6+.4*night);
    }
  }
  if(kind==SILK){
    float sheen=pow(sat(dot(N,normalize(V+vec3(0.,.3,.2)))),5.);
    float hem=smoothstep(.12,0.,min(tex.x,1.-tex.x));
    c=dye*(.45+.65*sheen)+vec3(.16,.07,.01)*sheen;
    c+=vec3(.9,.42,.1)*hem*(.35+.4*night);
  }
  // Amber thread, lenses and hood piping glow on their own, past the
  // bloom threshold, so the lines halo against the night.
  if(kind==GLOW) c=dye*(1.55+.4*night)*(.86+.14*edge)+vec3(.06,.02,0.);
  // The opaque figure leaves a coverage mask for the final ink pass.
  gl_FragColor=vec4(max(c,vec3(.005)),0.);
}
`
