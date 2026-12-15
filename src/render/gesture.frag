uniform mat4 previous;
uniform sampler2D impression;
uniform float orbit;
uniform vec4 speed,slip,echo;

// A shaft of light is not a wall going by. Where a stroke would reach
// into one it takes the colour it started from.
vec3 passing(vec2 at,vec3 col){
  vec4 s=texture2D(film,at);
  return mix(s.rgb,col,clamp(s.a-1.,0.,1.));
}
// Derive the stroke for each wall, lamp, brick and passing window from
// its position in the previous view. A moving body has its own drawing.
vec3 rush(vec3 col,vec2 p,float z,float grain) {
  if(speed.x<=.001||actorMask>.5||((speed.y<.022||z>1650.)&&orbit<=.01))return col;
  vec3 v=(invProj*vec4(p*2.-1.,0.,1.)).xyz*z;
  vec4 last=previous*vec4(v,1.);
  if(last.w<=.01)return col;
  vec2 span=(.5+.5*(last.xy/last.w)-p)*speed.x;
  float m=length(span);
  // Keep the ribbing on the skyline from strobing under a quick pan.
  // Feather just the wall, symmetrically about the drawn instant. A
  // sample from the figure should never bleed into the background.
  if(orbit>.01){
    vec2 stepper=span*(min(.014/max(m,.00001),1.)*.134/3.);
    float limit=min(1.,m*540.);
    float phase=orbit*limit*smoothstep(9.,56.,z)*(1.-actorMask)*(1.-beamMask);
    if(phase>.01){
      // Two more impressions of the wall, one each side of the drawn
      // instant: a doubled drawing with its red and blue plates apart.
      vec4 left=texture2D(film,p-stepper*2.2);
      vec4 right=texture2D(film,p+stepper*2.2);
      float a=step(.976,left.a)*step(left.a,1.02),b=step(.976,right.a)*step(right.a,1.02);
      vec3 doubled=vec3(mix(col.r,left.r,a),col.g+.5*(a*(left.g-col.g)+b*(right.g-col.g)),mix(col.b,right.b,b));
      vec3 blurred=(col+a*left.rgb+b*right.rgb)/(1.+a+b);
      col=mix(col,mix(blurred,doubled,press.z),phase);
    }
    if(speed.y<.022||z>1650.)return col;
  }

  float turn=.76*speed.y*smoothstep(.0017,.028,m);
  float weight=smoothstep(.0012,.018,m)*speed.y;
  if(weight<.01)return col;
  vec2 axis=span/max(.0001,m);
  vec2 nib=span*min(1.,.027/m)*(.295+.241*speed.z+.254*turn)*(1.-.4*press.z);
  vec3 tail=passing(p+nib,col);
  vec3 tip=passing(p-nib*.69,col);
  vec3 halfTone=passing(p+nib*.335,col);
  float stroke=dot(gl_FragCoord.xy,vec2(axis.y,-axis.x));
  float cut=smoothstep(.71,.94,sin(.51*stroke+grain*.48));
  // No smear: the street stays drawn and its plates pull apart.
  vec3 smear=mix(.37*col+.21*tail+.26*halfTone+.16*tip,col,press.z);
  vec3 offset=vec3(tip.r,halfTone.g,tail.b);
  float accent=speed.z*.334+.38*cut+.096+.08*press.z;
  vec3 paint=mix(smear,offset,accent);
  paint+=max(vec3(0.),tail-col)*cut*.48;
  // Streaks of wet gouache from windows. Each travels along the wall.
  vec2 end=nib*1.32;
  vec3 grainCol=passing(p+end,col);
  float side=smoothstep(.52,.94,sin(.38*stroke+grain*.52));
  vec3 light=clamp(max(max(halfTone,tail),grainCol)-.48,vec3(0.),vec3(.85));
  float thin=smoothstep(.68,.93,side)*.39+.09;
  paint=mix(paint,(tip+tail+halfTone+grainCol)*.25,.29*turn*(1.-press.z));
  paint+=light*turn*thin*vec3(.97,.82,1.24);
  return mix(col,paint,min(1.,weight*1.4)*(1.-actorMask)*(1.-beamMask));
}

vec3 impressionInk(vec3 col,vec2 p,vec2 q,float dots,float grain){
  if(echo.w<.025||actorMask>.95||distance(slip.zw,p)>.51)return col;
  float beat=floor(time*20.);
  vec2 brush=vec2(p.x+sin(q.y*.26)*.015,p.y+q.x*.00029);
  float breakage=hash(vec2(floor(brush.y*116.),beat));
  float sliver=step(.84,breakage);
  float side=speed.w>0.?1.:-1.;
  vec2 j=vec2((.006+.005*speed.z+sliver*.010)*side,(grain-.5)*.0023);
  vec2 line=slip.xy;
  vec2 k=stepSize*vec2(1.6,1.8);
  float a=texture2D(impression,p-line+j).r;
  float b=texture2D(impression,p-line+j+k).r;
  float c=texture2D(impression,p-echo.xy-j*1.23).g*echo.z;
  float d=texture2D(impression,p-echo.xy-j*1.23-k).g*echo.z;
  float area=clamp(.213+.68*(dots+.21)+.154*grain+.237*sliver,0.,1.);
  float near=area*a+.81*abs(a-b);
  float far=(area*.83*c+.89*abs(c-d));
  float opacity=echo.w*(1.-actorMask);
  vec3 blue=vec3(.086,.811,1.083),red=vec3(1.16,.12,.226);
  vec3 work=mix(col,red,clamp(far*opacity*.73,0.,.87));
  return mix(work,blue,clamp(near*opacity,0.,.95));
}
