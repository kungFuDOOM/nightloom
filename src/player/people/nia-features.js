// Nia's face, inked the same way as Rook's (see ../features.js): fine high
// arched brows, wide almond eyes lifted at the outer corner with a fan of
// short lashes, a broad soft nose and full lips. No freckles.
export const portrait=/* glsl */`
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
  vec3 ink=vec3(.04,.016,.05);
  vec3 blush=vec3(.07,.006,.012);
  vec3 sunFleck=vec3(1.,.70,.47)*(.48+.53*light)*(1.-.55*night);
  vec3 coldFleck=vec3(.43,.43,.72)*(.43+.39*sky)*(1.-.24*night);
  c*=1.-.24*ss(1645.,1690.,y);
  c+=.6*blush*spot(a,vec2(44.,1584.),vec2(30.,16.));
  c+=.21*smile*blush*spot(a,vec2(36.,1593.),vec2(20.,11.));
  // Light along the cheekbones and the bridge, warm on the near side.
  c+=.16*sunFleck*spot(a,vec2(47.,1597.),vec2(19.,6.));
  c+=.2*coldFleck*spot(a,vec2(40.,1600.),vec2(17.,5.));
  c+=.2*coldFleck*spot(a,vec2(6.,1525.),vec2(17.,7.));
  c*=1.-.2*spot(a,vec2(27.,1621.),vec2(27.,17.));
  c*=1.-.24*spot(a,vec2(6.,1533.),vec2(20.,6.));
  c*=1.-.12*spot(a,vec2(27.,1551.),vec2(6.,4.));

  // Fine, high arched brows that taper to a point, with a few loose hairs.
  if(y>1591.&&y<1662.){
    float blink=look.z;
    float q=sat((x-11.1)/38.);
    float arch=4.*q*(1.-q);
    float tilt=look.w*(s<0.?3.6:5.4)+s*1.1-1.26*blink;
    tilt+=2.4*ease-1.53*setBrow;
    float by=y-1634.6-tilt*(1.-.67*q);
    float eyebrow=2.3-.6*q+2.4*arch+2.6*ss(.3,.7,q)-7.*ss(.68,1.1,q)-25.*max(0.,(x-50.)/40.);
    eyebrow-=.75*ease*arch;
    float weight=(2.35-1.45*q)*ss(-.018,.081,(x-10.)/40.)*ss(56.,41.,x);
    weight+=.24*ss(30.,14.,x)*ss(9.,16.,x);
    float brow=lineAA(by-eyebrow,weight,aa)*ss(10.-aa,10.+aa,x)*ss(55.+aa,54.,x);
    float loose=flick(vec2(x,by),vec2(13.,.6),vec2(11.6,4.6),.55,aa);
    loose=max(loose,flick(vec2(x,by),vec2(16.,1.2),vec2(15.,5.4),.5,aa));
    loose=max(loose,flick(vec2(x,by),vec2(37.,9.6),vec2(47.,8.2),.42,aa));
    c=mix(c,ink,max(brow,loose)*(.95-.09*light));
    // Upper lid with its crease, lifted at the outer corner. The two
    // contours meet along a single crescent at full closure.
    float baseline=1610.3+6.8*q+s*.25;
    float aperture=1.-blink;
    float lid=baseline+arch*(8.2+.4*q+1.7*look.y+s*.21+.77*expression)+.5*sin(q*3.141593)*cos(6.28318*q);
    float lower=baseline-arch*(5.3+1.4*q-.54*look.y-.69*expression);
    lid-=arch*(.51*ease+.35*setBrow);
    lower+=arch*(.86*ease+.65*smile)*(.67+.64*q);
    float shut=baseline-arch*3.9;
    float top=mix(shut,lid,aperture), bottom=mix(shut,lower,aperture);
    float start=ss(11.6-aa,11.6+aa,x), end=ss(50.+aa,50.-aa,x);
    float opening=start*end*ss(bottom-aa,bottom+aa,y)*ss(top+aa,top-aa,y)*ss(.0,.19,aperture);
    float fold=top+2.6+arch*(3.+2.75*blink);
    c=mix(c,ink,.5*lineAA(y-fold,.55,aa)*ss(.06,.25,q)*ss(1.,.7,q));
    c=mix(c,vec3(.5,.27,.25)+sunFleck*.25,
      .4*lineAA(y-fold+1.5,.9,aa)*ss(.12,.32,q)*ss(.95,.5,q));

    float irisX=s*29.4+look.x*7.15;
    vec2 r=p-vec2(irisX,1614.6+4.75*look.y+s*.2);
    float dist=length(r*vec2(1.,.975));
    float pearly=ss(0.,5.,top-y)*ss(0.,.3,arch);
    vec3 white=mix(vec3(.2,.12,.15),vec3(.6,.53,.55),pearly);
    white+=vec3(.2,.2,.23)*light;
    vec3 iris=mix(vec3(.05,.02,.025),vec3(.33,.15,.05),ss(-1.,-7.5,r.y));
    iris+=vec3(.13,.07,.022)*ss(.0,1.,light);
    float amber=.5+.5*sin(atan(r.x,r.y)*27.+dist*.6);
    iris+=vec3(.07,.035,.01)*amber*ss(4.5,7.5,dist)*ss(0.,-6.,r.y);
    iris=mix(iris,ink,lineAA(dist-9.3,1.2,aa));
    float pupil=5.6+1.2*night;
    iris=mix(iris,ink,ss(pupil+aa,pupil-aa,dist));
    iris+=vec3(.053,.04,.1)*ss(2.,5.,r.y);
    vec3 eyeball=mix(white,iris,ss(10.1+aa,10.1-aa,dist));
    eyeball*=mix(vec3(1.),vec3(.55,.59,.86),night*paint);
    float glint=lineAA(length((r-vec2(3.,3.4))*vec2(.9,1.2)),1.35,aa);
    glint=max(glint,lineAA(length(r-vec2(-3.6,-3.9)),.55,aa));
    eyeball+=mix(vec3(1.,.88,.68),vec3(.53,.68,.93),night)*glint*(.7+.38*light+.18*ease);
    eyeball+=.6*ease*sunFleck*flick(r,vec2(5.,-2.),vec2(3.4,-4.4),.85,aa);
    c=mix(c,eyeball,opening);
    c=mix(c,ink,.7*lineAA(y-bottom,.3+.45*q,aa)*start*end*aperture);
    c+=coldFleck*.2*flick(a,vec2(14.,1610.-2.*blink),vec2(17.,1608.4-1.8*blink),.6,aa);
    c=mix(c,ink,lineAA(y-top,.85+1.6*q,aa)*start*end);
    // A fan of three short lashes instead of a wing.
    float lash=flick(a,vec2(44.5,top-1.9*blink+.2),vec2(49.5,top+3.6),1.15,aa);
    lash=max(lash,flick(a,vec2(47.6,1616.6+s*.3),vec2(54.,1620.5+s*.3),1.2,aa));
    lash=max(lash,flick(a,vec2(49.,1615.3+s*.3),vec2(55.6,1617.4+s*.3),1.05,aa));
    c=mix(c,ink,lash*aperture+lash*.6*blink);
    c=mix(c,ink,.4*lineAA(y-bottom+2.6,.38,aa)*ss(.35,.6,q)*ss(1.,.7,q));
    c+=coldFleck*.45*lineAA(y-bottom+1.2,.7,aa)*ss(.05,.31,q)*ss(.68,.4,q);
  }

  // A broad, soft nose: round wings, a short bridge line and a warm tip.
  float ridge=7.4+3.4*sq((y-1595.)*.05)+1.5*ss(1608.,1624.,y);
  c=mix(c,ink,.42*lineAA(x-ridge,.36,aa)*ss(1592.,1605.,y)*ss(1624.,1615.,y));
  c+=coldFleck*.28*spot(p,vec2(-3.,1596.),vec2(5.5,22.));
  c+=sunFleck*.32*spot(p,vec2(2.,1583.),vec2(8.,5.));
  c+=coldFleck*.34*flick(p,vec2(-4.5,1585.),vec2(-4.5,1589.),.8,aa);
  float wing=length((a-vec2(14.,1578.6))*vec2(1.,.86));
  c=mix(c,ink,.6*lineAA(wing-7.4,.5,aa)*ss(12.5,20.,x)*ss(1588.,1580.,y));
  c=mix(c,ink,.32*lineAA(wing-7.4,.4,aa)*ss(17.,21.,x)*ss(1576.,1579.,y)*ss(1572.,1575.,y));
  float nostril=1573.6+.26*(x-12.)-.034*sq(x-12.);
  c=mix(c,ink,.66*lineAA(y-nostril,1.05,aa)*ss(5.,10.,x)*ss(17.5,13.,x));
  c*=1.-.32*spot(a,vec2(5.,1573.5),vec2(17.,7.));

  // Full lips: a deep upper lip with a sharp bow, a round lower lip with a
  // soft highlight, and a quiet line at each corner.
  float width=26.6+1.1*expression+1.1*smile;
  float b=x/width;
  float lift=s<0. ? 1.2+expression*2.4 : .4+expression*1.5;
  lift+=3.02*smile-.57*setBrow;
  float seam=1550.3+(1.2+lift)*b*b+.5*ss(.09,.49,b)-1.*ss(.29,.79,b);
  float part=ss(.77,.03,b)*(.94-.93*expression)*(1.-.47*recognition.y-.14*setBrow);
  float bow=1.-.17*ss(.16,.0,b)+.06*ss(.06,.22,b)*ss(.42,.24,b);
  float high=seam+bow*9.4*ss(1.1,.28,b);
  float low=seam-(11.2+part)*(1.-b*b);
  vec3 red=mix(c,vec3(.15,.035,.05),.62)+lamp*vec3(.15,.05,.045);
  vec3 rose=mix(c,vec3(.4,.12,.15)*mix(vec3(1.),vec3(.66,.68,1.),night),.5)+lamp*vec3(.2,.1,.03);
  c=mix(c,red,ss(high+aa,high-aa,y)*ss(seam-aa,seam+aa,y)*ss(1.04,.97,b));
  c=mix(c,rose,ss(low-aa-.85,low+aa+.45,y)*ss(seam+aa,seam-aa,y)*ss(1.04,.96,b));
  c=mix(c,ink,.55*lineAA(y-high,.32,aa)*ss(.98,.6,b)*ss(.0,.2,b));
  c=mix(c,ink,.91*lineAA(y-seam,.45+.4*b+part,aa)*ss(1.095,.92,b));
  c=mix(c,ink,.42*flick(a,vec2(width-1.8,1551.+lift),vec2(width+1.8,1549.6+lift),.8,aa));
  c=mix(c,ink,.38*smile*flick(a,vec2(width+.9,1551.4+lift),vec2(width+3.1,1553.3+lift),.68,aa));
  c+=vec3(.4,.3,.3)*lineAA(y-seam+.13,.4*part,aa)*ss(13.,3.,abs(p.x-4.));
  c+=sunFleck*.34*spot(p,vec2(5.,1543.5),vec2(9.,2.6));
  c+=coldFleck*.2*flick(p,vec2(-8.,1556.),vec2(-2.,1557.),.6,aa);
  c=mix(c,ink,.36*flick(a,vec2(4.,1536.5),vec2(13.,1538.),.44,aa));
  return c;
}
`
