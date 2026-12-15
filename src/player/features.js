// Facial inking works in unposed anatomical space, so all the short marks
// follow the surface through a nod, a raised eyebrow or a passing shadow.
export const features=/* glsl */`
float lineAA(float dist,float radius,float aa){
  return ss(radius+aa,radius-aa,abs(dist))*sat(radius/aa*1.4);
}
float spot(vec2 p,vec2 centre,vec2 size){
  return ss(1.,.18,length((p-centre)/size));
}
float flick(vec2 p,vec2 a,vec2 b,float w,float aa){
  vec2 ab=b-a;
  float u=sat(dot(p-a,ab)/dot(ab,ab));
  return lineAA(length(p-a-ab*u),w*(1.-.85*u),aa);
}
vec3 portrait(vec3 c,vec2 p,float lamp,float sky){
  float x=abs(p.x), y=p.y, s=sign(p.x);
  float expression=.65*look.w+.12*sin(time*.83)-.51*ss(1.56,3.1,motion.w);
  float ease=recognition.x*(s<0.?1.:.68);
  float smile=recognition.y*(s<0.?1.:.49);
  float setBrow=recognition.z;
  vec2 a=vec2(x,y);
  float aa=clamp(.45*max(fwidth(p.x),fwidth(p.y)),.075,5.);
  float light=sat(lamp*1.15+.12*sky+(1.-paint)*.7);
  vec3 ink=vec3(.054,.022,.072);
  vec3 blush=vec3(.098,.005,.004);
  vec3 sunFleck=vec3(1.,.70,.47)*(.48+.53*light)*(1.-.55*night);
  vec3 coldFleck=vec3(.43,.43,.72)*(.43+.39*sky)*(1.-.24*night);
  c*=1.-.28*ss(1640.,1687.,y);
  c+=blush*spot(a,vec2(41.,1589.),vec2(34.,19.));
  c+=.21*smile*blush*spot(a,vec2(35.,1595.),vec2(20.,11.));
  c+=.43*blush*spot(a,vec2(10.,1581.),vec2(20.,13.));
  c+=.19*coldFleck*spot(a,vec2(40.,1598.),vec2(20.,7.));
  c+=.23*coldFleck*spot(a,vec2(7.,1527.),vec2(21.,8.));
  c*=1.-.22*spot(a,vec2(26.,1619.),vec2(28.,19.));
  c*=1.-.27*spot(a,vec2(6.,1535.),vec2(22.,6.));
  c*=1.-.15*spot(a,vec2(25.,1551.),vec2(6.,4.));

  // A soft cinnamon dusting on her cheeks and one small beauty mark.
  float dust=0.;
  if(y>1578.&&y<1605.){
    vec2 grid=(p-vec2(12.,1580.))*.19, seed=floor(grid);
    vec2 d=fract(grid)-.26-.48*vec2(hash(seed),hash(seed.yx+91.3));
    float rad=hash(seed*2.14);
    dust=lineAA(length(d),.16*rad,.19*aa)*ss(.41,.65,rad)
      *spot(a,vec2(36.,1593.),vec2(28.,12.));
  }
  vec2 freckle=vec2(-35.,1563.)+vec2(-.26,.62)*recognition.y;
  c=mix(c,ink,.54*dust+.62*lineAA(distance(p,freckle),.88,aa));

  // Brow mass, a stray stroke, and a tiny deliberate notch at one temple.
  if(y>1591.&&y<1658.){
    float blink=look.z;
    float q=sat((x-11.1)/38.);
    float arch=4.*q*(1.-q);
    float tilt=look.w*(s<0.?3.2:5.8)+s*1.49-1.26*blink;
    tilt+=2.24*ease-1.53*setBrow;
    float by=y-1633.3-tilt*(1.-.67*q);
    float eyebrow=1.8-1.2*q+3.02*arch+3.38*ss(.32,.74,q)-5.9*ss(.65,1.12,q)-25.*max(0.,(x-49.)/40.);
    eyebrow-=.75*ease*arch;
    float weight=(3.07-.89*q)*ss(-.018,.081,(x-9.)/40.)*ss(55.,37.,x);
    weight+=.31*ss(33.,13.,x)*ss(8.,16.,x);
    float brow=lineAA(by-eyebrow,weight,aa)*ss(9.-aa,9.+aa,x)*ss(55.+aa,54.,x);
    float split=s>0.?lineAA(x-38.8-.44*by,1.02,aa):0.;
    float loose=flick(vec2(x,by),vec2(32.5,9.1),vec2(45.,6.37),.56,aa);
    loose=max(loose,flick(vec2(x,by),vec2(12.,2.1),vec2(10.2,5.38),.62,aa));
    loose=max(loose,flick(vec2(x,by),vec2(14.,1.6),vec2(12.3,6.7),.71,aa));
    c=mix(c,ink,max(brow*(1.-split),loose)*(.97-.095*light));
    // Folded upper lid and lashes. The two contours meet along a single
    // crescent at full closure. The gaze moves independently in the gap.
    float baseline=1610.8+4.8*q+s*.29;
    float aperture=1.-blink;
    float lid=baseline+arch*(8.68+.68*q+1.7*look.y+s*.21+.77*expression)+.63*sin(q*3.141593)*cos(6.28318*q);
    float lower=baseline-arch*(4.95+3.05*q-.54*look.y-.69*expression);
    lid-=arch*(.51*ease+.35*setBrow);
    lower+=arch*(.86*ease+.65*smile)*(.67+.64*q);
    float shut=baseline-arch*3.7;
    float top=mix(shut,lid,aperture), bottom=mix(shut,lower,aperture);
    float start=ss(11.1-aa,11.1+aa,x), end=ss(49.2+aa,49.2-aa,x);
    float opening=start*end*ss(bottom-aa,bottom+aa,y)*ss(top+aa,top-aa,y)*ss(.0,.19,aperture);
    float fold=top+2.+arch*(3.4+2.75*blink);
    c=mix(c,ink,.45*lineAA(y-fold,.6,aa)*ss(.04,.23,q)*ss(1.,.63,q));
    c=mix(c,vec3(.55,.25,.22)+sunFleck*.2,
      .36*lineAA(y-fold+1.4,.84,aa)*ss(.12,.32,q)*ss(.95,.48,q));

    float irisX=s*29.12+look.x*7.15;
    vec2 r=p-vec2(irisX,1614.15+4.75*look.y+s*.2);
    float dist=length(r*vec2(1.,.975));
    float pearly=ss(0.,5.,top-y)*ss(0.,.3,arch);
    vec3 white=mix(vec3(.185,.098,.152),vec3(.526,.455,.494),pearly);
    white+=vec3(.2,.2,.23)*light;
    vec3 iris=mix(vec3(.097,.038,.056),vec3(.468,.209,.061),ss(-1.,-7.,r.y));
    iris+=vec3(.16,.084,.026)*ss(.0,1.,light);
    float amber=.5+.5*sin(atan(r.x,r.y)*33.+dist*.5);
    iris+=vec3(.084,.046,.012)*amber*ss(5.,7.,dist)*ss(0.,-6.,r.y);
    iris=mix(iris,ink,lineAA(dist-9.05,1.06,aa));
    float pupil=5.87+1.2*night;
    iris=mix(iris,ink,ss(pupil+aa,pupil-aa,dist));
    iris+=vec3(.053,.04,.1)*ss(2.,5.,r.y);
    vec3 eyeball=mix(white,iris,ss(9.78+aa,9.78-aa,dist));
    eyeball*=mix(vec3(1.),vec3(.55,.59,.86),night*paint);
    float glint=lineAA(length((r-vec2(3.45,3.12))*vec2(.84,1.31)),1.22,aa);
    glint=max(glint,lineAA(length(r-vec2(6.2,2.1)),.58,aa));
    eyeball+=mix(vec3(1.,.88,.68),vec3(.53,.68,.93),night)*glint*(.7+.38*light+.18*ease);
    // A short gold stroke catches on the near iris as she turns.
    eyeball+=.74*ease*sunFleck*flick(r,vec2(-4.7,-1.2),vec2(-3.,-2.8),.95,aa);
    eyeball+=flick(r,vec2(-5.9,-4.1),vec2(-3.8,-6.9),.73,aa)*sunFleck*.48;
    c=mix(c,eyeball,opening);
    c=mix(c,ink,.75*lineAA(y-bottom,.26+.39*q,aa)*start*end*aperture);
    c+=coldFleck*.22*flick(a,vec2(14.,1610.-2.*blink),vec2(17.,1608.4-1.8*blink),.67,aa);
    c=mix(c,ink,lineAA(y-top,.75+1.45*q,aa)*start*end);
    c=mix(c,ink, max(flick(a,vec2(46.,1616.+s*.3),vec2(55.8,1621.1+s*.3),2.27,aa)*ss(44.,48.,x),
      flick(a,vec2(47.6,1616.1+s*.3),vec2(51.8,1621.8+s*.3),.96,aa)));
    c=mix(c,ink,.51*lineAA(y-bottom+3.,.41,aa)*ss(.3,.6,q)*ss(1.,.69,q));
    c=mix(c,ink,.47*flick(a,vec2(46.3,1614.2+s*.31),vec2(52.,1615.7+s*.32),.81,aa));
    c+=coldFleck*.49*lineAA(y-bottom+1.3,.72,aa)*ss(.05,.31,q)*ss(.68,.4,q);
  }

  // Contours beside the nose, warm stepping plane, tip of reflected sky.
  float ridge=6.3+3.85*sq((y-1595.)*.05)+1.7*ss(1608.,1624.,y);
  c=mix(c,ink,.51*lineAA(x-ridge,.38,aa)*ss(1588.,1603.,y)*ss(1625.,1616.,y));
  c+=coldFleck*.31*spot(p,vec2(-3.,1595.),vec2(5.,25.));
  c+=sunFleck*.27*spot(p,vec2(1.8,1585.),vec2(7.,4.5));
  c+=coldFleck*.36*flick(p,vec2(-4.,1587.),vec2(-4.,1590.),.74,aa);
  float wing=length((a-vec2(11.5,1579.7))*vec2(1.,.81));
  c=mix(c,ink,.62*lineAA(wing-6.3,.45,aa)*ss(10.,17.,x)*ss(1588.,1582.,y));
  float nostril=1575.+.32*(x-10.)-.037*sq(x-10.);
  c=mix(c,ink,.67*lineAA(y-nostril,1.,aa)*ss(4.3,9.,x)*ss(14.4,10.4,x));
  c*=1.-.36*spot(a,vec2(4.,1575.),vec2(15.,7.));

  // A bow, two angular corners and a muted sliver of reflected light.
  float width=25.8+1.21*expression+1.14*smile;
  float b=x/width;
  float lift=s<0. ? 1.67+expression*2.93 : expression*1.7;
  lift+=3.02*smile-.57*setBrow;
  float seam=1549.6+(1.41+lift)*b*b+.57*ss(.09,.49,b)-1.12*ss(.29,.79,b);
  float part=ss(.77,.03,b)*(.94-.93*expression)*(1.-.47*recognition.y-.14*setBrow);
  float high=seam+(.78+.22*ss(.0,.27,b))*8.4*ss(1.09,.23,b);
  float low=seam-(9.45+part)*(1.-b*b);
  vec3 red=mix(c,vec3(.23,.043,.091),.67)+lamp*vec3(.18,.055,.045);
  vec3 rose=mix(c,vec3(.59,.165,.22)*mix(vec3(1.),vec3(.66,.68,1.),night),.57)+lamp*vec3(.2,.11,.023);
  c=mix(c,red,ss(high+aa,high-aa,y)*ss(seam-aa,seam+aa,y)*ss(1.04,.97,b));
  c=mix(c,rose,ss(low-aa-.85,low+aa+.45,y)*ss(seam+aa,seam-aa,y)*ss(1.04,.96,b));
  c=mix(c,ink,.91*lineAA(y-seam,.43+.41*b+part,aa)*ss(1.095,.92,b));
  c=mix(c,ink,.47*flick(a,vec2(width-2.,1550.5+lift),vec2(width+2.,1549.+lift),.83,aa));
  c=mix(c,ink,.38*smile*flick(a,vec2(width+.9,1550.9+lift),vec2(width+3.1,1552.8+lift),.68,aa));
  c+=vec3(.43,.31,.29)*lineAA(y-seam+.13,.4*part,aa)*ss(13.,3.,abs(p.x-4.));
  c+=sunFleck*.27*flick(p,vec2(1.,1545.),vec2(11.,1545.4),.68,aa);
  c=mix(c,ink,.43*flick(a,vec2(4.,1540.),vec2(13.,1542.),.46,aa));
  c+=coldFleck*.22*spot(p,vec2(-3.5,1543.),vec2(10.,2.7));
  return c;
}
`
