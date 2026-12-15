export default /* glsl */`
uniform sampler2D plates;

// Analytic edges for long stripes and paving joints. Fade a feature into
// its pixel coverage as soon as it becomes narrower than the footprint.
float inkLine(float d,float halfWidth,float pixel) {
  return clamp(.5+(halfWidth-abs(d))/pixel,0.,min(1.,2.*halfWidth/pixel));
}
float inkBox(vec2 q,vec2 radius,vec2 pixel) {
  return inkLine(q.x,radius.x,pixel.x)*inkLine(q.y,radius.y,pixel.y);
}
float joint(float d,float spacing) {
  return abs(mod(d+.5*spacing,spacing)-.5*spacing);
}
float patina(vec2 p) {
  vec3 h=fract(p.xyx*vec3(.1031,.1137,.1379));
  h+=dot(h,h.yzx+18.81);
  return fract((h.x+h.y)*h.z);
}
vec3 plaque(float id,vec2 uv,mat2 grad) {
  vec2 area=vec2(1./384.,1./512.);
  vec2 pixel=vec2(mod(id,3.),floor(id/3.))*128.+2.+124.*clamp(uv,0.,1.);
  return textureGrad(plates,pixel*area,grad[0]*124.*area,grad[1]*124.*area).rgb;
}
float stamp(float id,vec2 uv,mat2 grad) {
  return plaque(id,uv,grad).r;
}

void paintStreet(inout vec3 base,inout float spec,inout float wet,vec2 point,vec2 tag,
                 vec2 dx,vec2 dy,float grain,float scuff,float scar,float dist) {
  vec2 grid=point+vec2(932.,691.);
  vec2 period=vec2(118.,96.);
  vec2 compass=mod(grid+.5*period,period)-period*.5;
  if(abs(tag.x)<.5) {
    float offset=length(abs(compass)-8.65)-1.65;
    base=vec3(.344,.322,.343)*(.54+.42*smoothstep(.01,.48,offset)+grain*.13+scar*.3);
    return;
  }
  bool along=tag.x>0.;
  vec2 cell=floor(grid/period+(along?vec2(0.,.5):vec2(.5,1.)));
  float seed=patina(cell+vec2(7.1,9.6)+tag.x);
  float span=along?59.:48.;
  float u=along?mod(grid.x,118.)-59.:mod(-grid.y,96.)-48.;
  float v=along?compass.y:compass.x;
  float av=abs(v),au=abs(u);
  float d=span-au;                       // nearest intersecting centre
  float run=span-u*sign(v);              // next light in the driver's lane
  bool quay=tag.y>0.&&tag.y<2.5;
  bool stop=abs(tag.y)>1.5&&abs(tag.y)<2.5;
  bool outside=tag.y>3.5;
  vec2 du=along?dx:vec2(-dx.y,dx.x);
  vec2 dv=along?dy:vec2(-dy.y,dy.x);
  vec2 px=max(abs(du)+abs(dv),vec2(.004));
  mat2 grad=mat2(du,dv);
  float rough=grain*.041+scuff*.024;
  float chipped=.25+.75*smoothstep(-.33,-.086,grain+.52*scuff+.94*scar);
  float lane=smoothstep(7.,7.58,d);
  base=mix(vec3(.367,.337,.349),base,lane);
  float gutter=lane*smoothstep(5.65,7.,av);
  float light=1.-smoothstep(30.,138.,dist);
  float wash=1.+.17*grain+.3*scar;
  vec3 chalk=vec3(.885,.845,.764);
  vec3 ochre=vec3(.912,.638,.24);

  // Rubber burnished by the wheels, sweeps around the turn, soft crowns
  // left by a roller. The outer edge has dried salt and narrow wet patches.
  float tread=abs(abs(av-1.67)-.77);
  float track=(1.-smoothstep(.03,.39,tread+rough*2.5));
  float freshet=lane*inkLine(av-6.76+rough,.206,px.y);
  float runnel=lane*inkLine(av-6.543+rough,.022,px.y);
  base*=wash*(.99-.096*track-.237*gutter+.037*abs(v*.13));
  base+=vec3(.1,.084,.061)*freshet;
  base*=1.-.5*runnel-.38*gutter*smoothstep(6.84,7.,av);
  if(d<7.1) {
    float r=length(vec2(7.-d,7.-av));
    float arc=1.-smoothstep(.025,.43,abs(abs(r-5.36)-.76)+rough*4.);
    base*=1.-.121*arc;
  }
  if(dist<85.) {
    // Saw cuts have iron-dark seams and a lighter lip on the downhill edge.
    vec2 slot=vec2(u+seed*19.,v+.52);
    vec2 id=floor(slot/vec2(12.,4.4));
    float h=patina(id+seed);
    if(h>.54) {
      vec2 offset=mod(slot,vec2(12.,4.4))-vec2(4.+3.*h,2.4)+rough;
      vec2 box=vec2(1.3+h,.43+.81*h);
      float inside=inkBox(offset,box,px);
      float rim=max(0.,inside-inkBox(offset,box-.041,px));
      base*=1.+light*(inside*(.43*h-.317)-rim*.39);
      base+=vec3(.058,.049,.04)*light*inside*inkLine(offset.y+box.y-.08,.023,px.y);
    }
  }
  wet=light*smoothstep(.11,.36,scuff+.63*grain+scar*.62+gutter*.24-.112);
  spec*=.74+.46*track+2.2*wet;

  // The crosswalk's broken end grain is independent on each bar. A single
  // stop bar sits only on the approach, before the first pedestrian stripe.
  float crossbar=inkLine(joint(v+rough,1.214),.284,px.y);
  crossbar*=inkLine(d-9.45+rough*2.,1.716,px.x);
  float bar=inkBox(vec2(run-13.03,av-1.946),vec2(.167,1.76),px);
  float white=max(bar,crossbar)*(.89-.16*track);
  float gold=inkLine(av-.157+rough,.066,px.y)*smoothstep(12.7,13.08,d);
  if(outside) {
    gold=0.;
    white=0.;
  }
  if(d>12.) {
    float park=inkLine(av-3.72+rough,.053,px.y);
    // Street cars line up on 7.5 metre bays. Along the shorter frontages
    // the origin falls on the stripe between two cars.
    float stripe=joint(u+(along?3.75:0.),7.5);
    float tick=inkLine(stripe,.054,px.x);
    float slots=tick*inkLine(av-4.046,.34,px.y);
    float line=max(slots,park*(.62+.29*inkLine(stripe,.61,px.x)));
    if(quay&&v>0.)line=0.;
    if(stop&&av>0.&&v<0.&&tag.y<0.&&au<18.)line=0.;
    if(!outside)white=max(white,line*smoothstep(14.,15.,d)*.84);
    if(tag.y>2.5&&v<0. || outside) {
      float edge=outside?av:av-3.94;
      float stripe=inkLine(joint(u+edge,1.72),.095,px.x+px.y);
      float roadworks=inkLine(edge-.63,.62,px.y)*stripe;
      gold=max(gold,.66*roadworks);
    }
    if(!outside&&dist<115.) {
      // A narrow stock arrow. The waterfront shares it with the bus line.
      float a=run-17.;
      float centre=av-1.706;
      if(seed<.55||quay) {
        float stem=inkBox(vec2(a-2.17,centre),vec2(1.06,.121),px);
        float head=inkLine(centre,clamp(a*.38,0.,.62),px.y+.38*px.x)
          *(1.-smoothstep(1.03,1.03+max(px.x,.08),a-abs(centre)*1.1));
        white=max(white,.9*max(stem,head)*light);
      } else if(seed>.79 && abs(centre)<1.12 && abs(a-3.)<1.6) {
        vec2 dims=vec2(2.24,3.2);
        vec2 q=vec2(centre,a-3.)/dims;
        mat2 jac=mat2(du.y,-du.x,dv.y,-dv.x);
        white=max(white,light*.9*stamp(8.,q+.5,mat2(jac[0]/dims,jac[1]/dims)));
      }
    }
  }
  if(quay && v>3.36) {
    // Cycleway narrows behind a bus island. Two little transverse crossings
    // align with its boarding areas. The green breaks through the junction.
    float squeeze=stop?1.-smoothstep(8.6,14.,au):0.;
    float cycle=v-5.397-.254*squeeze;
    float width=1.123-.262*squeeze;
    float bike=inkLine(cycle,width,px.y);
    float dotted=.19+.68*inkLine(joint(u,2.11),.54,px.x);
    float uninterrupted=smoothstep(6.7,7.42,d);
    float through=mix(dotted,.91,uninterrupted);
    float stripe=inkLine(abs(cycle)-width,.056,px.y);
    base=mix(base,vec3(.22,.491,.422)*wash,bike*through*.81*chipped);
    float chevron=inkLine(joint(u+v,1.86),.089,px.x+px.y)
      *inkLine(v-4.,.288,px.y)*(1.-squeeze);
    white=max(white,.81*through*max(stripe,chevron));
    if(stop) {
      float boarding=inkLine(au-6.05,1.31,px.x)*bike;
      white=max(white,boarding*inkLine(joint(cycle,.46),.124,px.y));
    }
    if(abs(au-27.)<1.53&&abs(cycle)<.913&&dist<110.) {
      vec2 dims=vec2(1.826,3.06);
      vec2 q=vec2(cycle,27.*sign(u)-u)/dims;
      white=max(white,light*stamp(6.,q+.5,mat2(vec2(du.y,-du.x)/dims,vec2(dv.y,-dv.x)/dims)));
    }
  }
  if(stop) {
    bool inland=tag.y<0.;
    if(inland&&v<0.) {
      // A sawtooth leading edge guides the westbound bus into the curb.
      float throat=1.415*(1.-smoothstep(10.,18.,au));
      float bay=inkLine(av-5.215,throat,px.y);
      white=max(white,inkLine(abs(av-5.215)-throat,.064,px.y)*step(.01,throat)*.79);
      base=mix(base,vec3(.582,.267,.263)*wash,bay*.79*(1.+.18*grain));
    }
    vec2 local=inland?vec2(-v-5.3,u-6.2):vec2(v-1.68,-u-12.1);
    if(abs(local.x)<1.23&&abs(local.y)<2.49&&dist<120.) {
      vec2 size=vec2(2.46,4.98);
      white=max(white,light*stamp(7.,local/size+.5,mat2(vec2(du.y,-du.x)/size,vec2(dv.y,-dv.x)/size)));
    }
  }
  float wear=chipped*(.86+.21*grain-.093*track);
  base=mix(base,ochre,gold*wear);
  base=mix(base,chalk,white*wear);
  spec*=1.-.47*max(white,gold);

  if(dist<88.) {
    // Iron lies flush with the road surface, including the chipped bitumen
    // collar and the brass lifting eyes. Covers avoid the tire tracks.
    float hook=seed>.5?-1.:1.;
    vec2 cover=vec2(u-(7.+seed*19.)*hook,v-1.73*hook);
    float radius=length(cover);
    if(radius<.91) {
      base*=.8+.2*smoothstep(.61,.9,radius+3.*rough);
      float rim=1.-smoothstep(.5,.5+min(.11,px.x+px.y),radius);
      vec3 metal=plaque(seed>.45?0.:1.,cover/1.07+.5,grad*(1./1.07));
      base=mix(base,metal,rim*light);
      spec+=rim*light*.28;
    }
    vec2 drain=vec2(d-14.44-.82*sign(v*u),av-6.648);
    if(abs(drain.x)<.522 && abs(drain.y)<.34) {
      vec2 size=vec2(1.044,.68);
      base=mix(base,plaque(2.,drain/size+.5,mat2(du/size,dv/size)),light);
      spec+=.24*light;
    }
    vec2 cut=vec2(u+11.,v+2.72);
    if(seed>.74 && max(abs(cut.x),abs(cut.y))<1.5) {
      vec3 tracer=plaque(10.,cut/3.+.5,grad*(1./3.));
      base=mix(base,tracer,.76*chipped*tracer.r*light);
    }
  }
}

void paintWalk(inout vec3 base,inout float spec,vec2 p,vec2 uv,vec2 dx,vec2 dy,
               float grain,float scuff,float scar,float dist,float up) {
  float u=uv.x,v=uv.y;
  bool oldTown=p.y>-883.;
  bool bronze=!oldTown&&p.x>-344.&&p.x<248.;
  bool band=!oldTown&&p.x>248.;
  vec2 px=max(abs(dx)+abs(dy),vec2(.003));
  float hand=grain*.027+scuff*.013;
  float light=1.-smoothstep(36.,98.,dist);
  float weather=.032*grain+.082*scuff+.43*scar;
  float alert=clamp(.88+2.43*grain+scuff+scar,0.,1.);
  float outer=inkLine(v,.237,px.y);
  float street=floor((p.x+932.)/118.);
  bool atStop=street==1. || street==4. || street==7. || street==9. || street==14.;
  float station=atStop&&p.y>=-684.1?inkLine(joint(u-75.,118.),9.5,px.x):0.;
  float seam=joint(u,1.81);
  float jointDark=inkLine(seam+hand,.014,px.x);
  float corner=1.-smoothstep(1.1,3.2,u);
  vec3 stone=vec3(.709,.644,.576)*(1.+weather);
  vec3 enamel=mix(vec3(.875,.565,.197),vec3(.995,.807,.346),alert);
  stone=mix(stone,enamel,min(1.,corner+station)*alert*.86);
  stone*=1.-.51*jointDark;
  if(up<.58) {
    base=stone*(.89+.22*weather+.47*min(v,0.));
    base*=1.-.34*inkLine(v+.145,.027,px.y);
    base+=.123*inkLine(v+.011,.008,px.y);
    return;
  }

  // River concrete, paler uptown granite and a darker marble edge with
  // raised brass stringing at the exchange and the music halls.
  vec2 size=oldTown?vec2(2.35,1.58):bronze?vec2(1.56,1.585):band?vec2(2.35,1.19):vec2(1.92,1.58);
  vec2 panel=vec2(u,v-.25);
  if(!oldTown)panel.x+=mod(floor(panel.y/size.y),2.)*size.x*.5;
  if(u<0.) {
    vec2 period=vec2(118.,96.);
    panel=abs(mod(p+vec2(932.,691.)+.5*period,period)-period*.5)-7.25;
    size=vec2(2.375);
  }
  // Keep a whole plate on one address. Randomising a sampling point in
  // world space would slice it in half at an arbitrary coordinate.
  float address=dot(floor(base*255.+.5),vec3(.13,.87,1.33));
  float shade=patina(floor(panel/size)+address);
  vec2 joints=abs(mod(panel+.5*size,size)-.5*size)+hand;
  float cut=max(inkLine(joints.x,.013,px.x),inkLine(joints.y,.013,px.y));
  float lip=max(inkLine(joints.x-.031,.013,px.x),inkLine(joints.y-.031,.013,px.y));
  base*=1.+.15*(shade-.5)+weather;
  base+=vec3(.039,.014,-.021)*(shade-.45);
  if(bronze||band) {
    float centre=bronze?.75:.68;
    float dark=inkLine(v-centre,.328,px.y);
    float fillet=inkLine(abs(v-centre)-.241,.028,px.y);
    base=mix(base,base*vec3(.654,.641,.69),dark);
    base=mix(base,vec3(.868,.643,.393),fillet*.9);
    spec+=.29*fillet+.077*dark;
  }
  base*=1.-.468*cut+.12*lip;
  float border=inkLine(v-.246+hand,.016,px.y);
  base=mix(base,stone,outer);
  base*=1.-.41*border;
  base+=.14*inkLine(v-.019,.018,px.y);
  if(u<0.) {
    // Paired warning pads on each cut, with truncated domes. Muted red
    // ceramic by the market and worn ochre in the busier district.
    vec2 q=uv-vec2(-1.81,.45);
    float pad=inkBox(q,vec2(.934,.31),px);
    float frame=inkBox(q,vec2(.978,.343),px);
    vec2 bump=mod(q+.032,.064)-.032;
    float centre=length(bump);
    float dimple=inkLine(centre,.013,px.x+px.y);
    vec3 dye=oldTown?vec3(.753,.338,.251):vec3(.935,.645,.231);
    dye*=.94+weather-.27*dimple+.16*inkLine(length(bump+.006),.01,px.x+px.y);
    dye*=1.-.36*inkLine(q.x,.009,px.x);
    base*=1.-.36*frame;
    base=mix(base,dye,pad);
  } else if(dist<95.) {
    float h=patina(vec2(floor(u/11.),address));
    // Twin cellar leaves and pavement lights line the building side.
    vec2 q=vec2(mod(u,11.)-3.2-h*1.26,v-4.03);
    if(p.y< -684.&&h>.49&&abs(q.x)<.987&&abs(q.y)<.865) {
      vec2 dims=vec2(1.974,1.73);
      bool glass=h>.8;
      vec3 plate=plaque(glass?4.:3.,q/dims+.5,mat2(dx/dims,dy/dims));
      base=mix(base,plate,light);
      spec+=light*(glass?.34:.21);
    }
    if(h<.22) {
      vec2 loc=vec2(mod(u,11.)-7.,v-2.38);
      vec2 dims=vec2(1.33,2.59);
      vec2 paint=loc/dims+.5;
      if(abs(loc.x)<.665&&abs(loc.y)<1.295) {
        vec3 ink=plaque(h<.1?9.:11.,paint,mat2(dx/dims,dy/dims));
        base=mix(base,ink,light*max(ink.r,ink.b)*alert);
      }
    }
    if(bronze||band) {
      vec2 button=vec2(mod(u,16.)-7.2,v-(bronze?.75:.68));
      float hit=length(button);
      if(hit<.324) {
        vec3 badge=plaque(5.,button/.64+.5,mat2(dx,dy)*(1./.64));
        base=mix(base,badge,light*inkLine(hit,.311,px.x+px.y));
        spec+=.26*light;
      }
    }
  }
}

void paintPaving(inout vec3 base,inout float spec,inout float wet,int kind,vec3 p,vec3 N,vec2 card,
                 vec4 b,vec4 s,vec4 w,float dist) {
  vec2 point=p.xz;
  float scar=texture2D(plates,point/vec2(10.27,13.68)+.2).a-.5;
  float grain=(w.r-.5)*1.41+(b.a-.5)*.78+scar*.92;
  float scuff=(s.g-.5)*1.12+(b.b-.5)*.62;
  if(kind==12) {
    paintStreet(base,spec,wet,point,card,dFdx(point),dFdy(point),grain,scuff,scar,dist);
  } else {
    paintWalk(base,spec,point,card,dFdx(card),dFdy(card),grain,scuff,scar,dist,abs(N.y));
  }
}
`
