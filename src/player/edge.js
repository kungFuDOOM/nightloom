// A short streak of warm ink facing the sun, with an offset blue return.
// Look up subpixel coverage only where the figure touches a depth step.
export const edgeActor = /* glsl */`
vec3 edgeActor(vec3 work,vec2 p,float z){
  if(actorMask<.15 || z<1.95 || z>23.) return work;
  // Gather a fast-moving pose into an ink mass. Preserve the vivid red
  // hood and the brightest pulls of the screen print across the back.
  float air=inkLoad*smoothstep(1.95,3.2,z)*actorMask;
  float mark=max(work.r-work.g,gray(work)-.13);
  work*=1.-air*(1.-smoothstep(.11,.48,mark))*vec3(.53,.54,.48);
  work+=air*.12*vec3(1.17,.28,.24)*smoothstep(.14,.44,work.r-work.g);
  float next=max(max(filmDepths.x,filmDepths.y),max(filmDepths.z,filmDepths.w));
  float contour=smoothstep(.09,.38,next-z);
  // Downstroke of pink on the trailing side and a sharper
  // turquoise lip against shadow. Only print inside the figure.
  if(air>.015){
    vec2 nib=stepSize*max(1.19,2.51*clamp(1./(stepSize.y*934.),.59,3.2));
    vec2 turn=vec2(.92,.42);
    vec2 lift=vec2(.13,.97);
    float right=texture2D(film,p+nib*turn).a;
    float left=texture2D(film,p-nib*turn).a;
    float up=texture2D(film,p+nib*lift).a;
    float down=texture2D(film,p-nib*lift).a;
    float hot=smoothstep(.31,.95,max(left,.74*down));
    float cold=smoothstep(.21,.92,max(right,.83*up));
    vec3 flux=vec3(.21,.78,1.21)*cold+vec3(1.15,.103,.245)*hot;
    float width=1.-smoothstep(.17,.92,gray(work));
    float pressure=(.68+.32*contour)*(1.-.39*smoothstep(.001,.008,stepSize.y*z));
    float rim=pow(clamp(max(hot,cold),0.,1.),.69);
    float shift=air*width*pressure*rim;
    work+=.556*shift*flux;
  }
  if(contour<.005) return work;
  float farShot=max(smoothstep(3.5,10.,z),.64*smoothstep(.004,.018,z*stepSize.y));
  float coverage=smoothstep(.12,.93,actorMask);
  vec2 source=normalize(vec2(.085+sunRay.x,.63+.42*sunRay.y));
  vec2 offset=source*stepSize*mix(1.16,1.49,farShot);
  float key=smoothstep(.26,.99,texture2D(film,p+offset).a);
  float cool=smoothstep(.41,.96,texture2D(film,p-offset).a);
  vec3 gold=mix(vec3(1.,.53,.25),vec3(.31,.59,1.),night);
  vec3 blue=mix(vec3(.128,.31,.76),vec3(.62,.18,.61),night);
  float power=.12*smoothstep(1.95,4.,z)+.54*farShot+.22*air;
  power*=1.-.25*smoothstep(.015,.033,z*stepSize.y);
  power*=contour*coverage*(1.-smoothstep(.38,.88,gray(work)));

  float chill=smoothstep(.15,.82,night)*inkLoad*.986;
  float side=smoothstep(.0,.81,key);
  vec3 foil=mix(vec3(.718,.035,.175),vec3(.09,.66,1.32),side);
  power*=1.+.34*chill;
  return work+power*(gold*key*.84+blue*cool*.43+foil*.54*chill);
}
`
