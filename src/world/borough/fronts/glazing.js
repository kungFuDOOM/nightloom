export const glazing = /* glsl */`
// Rooms on a landing take their light from three related draws. First
// the shift on the whole floor, then the household, then the window.
vec3 tickets(vec2 address, uint building) {
  uint h=(building<<16u)+(uint(address.y)<<8u)+uint(address.x)+1297u;
  h^=h>>16u; h*=0x7feb352du;
  h^=h>>15u; h*=0x846ca68bu;
  h^=h>>16u;
  return vec3(h&255u,(h>>8u)&255u,(h>>16u)&255u)/256.;
}

vec3 streetLight(Bay g, vec3 p, vec3 N, vec3 ray, float sunward, float local, float grain) {
  float west=max(0.,dot(ray,sun));
  float flare=west*west; flare*=flare; flare*=flare;
  float haze=smoothstep(-.24,.67,ray.y);
  vec3 sky=mix(vec3(.63,.425,.57),vec3(.31,.545,.829),haze);
  sky+=vec3(.56,.146,-.089)*west*west;
  vec3 shadowSky=mix(vec3(.225,.139,.36),vec3(.097,.162,.336),haze);
  sky=mix(sky,shadowSky,night);

  // Two vertical sections through the city in the direction of the
  // reflected ray. The first section runs just inside the opposite block.
  float inv=1./max(.29,dot(ray,N));
  float depth=mix(28.,34.,abs(N.x));
  vec3 nearWall=p+ray*(depth*inv);
  vec3 distantWall=nearWall+ray*(77.*inv);
  vec3 violet=vec3(.122,.117,.236);
  float horizon=smoothstep(-25.,69.,nearWall.y-31.);
  vec3 street=mix(violet,sky,horizon);
  if(local>0.) {
    vec2 atlas=avenueGrid.zw;
    vec2 origin=avenueGrid.xy;
    vec4 district=textureLod(avenueMap,(origin+nearWall.xz)*atlas,0.);
    float height=district.a*510.-22.;
    float cover=smoothstep(-.96,1.34,height-nearWall.y);
    vec3 house=violet+district.rgb*vec3(.19,.14,.218);
    float borrowed=max(0.,-dot(sun,N));
    house+=district.rgb*vec3(.29,.114,.041)*borrowed*(1.-night);
    #ifndef SHORT_VIEW
    if(g.kind==6 || g.kind==7) {
      vec4 row=textureLod(avenueMap,(origin+distantWall.xz)*atlas,0.);
      float mask=smoothstep(-2.,2.,row.a*510.-22.-distantWall.y);
      street=mix(street,vec3(.20,.175,.345)+row.rgb*vec3(.22,.139,.19),mask*.92*local);
      // Horizontal strokes are the strip windows across the avenue.
      float phase=fract(dot(district.rgb,vec3(3.,5.,9.)));
      float rail=abs(fract(nearWall.y*.27+phase)-.5);
      house*=.83+.17*smoothstep(.26,.36,rail+.067*grain);
      house+=vec3(.23,.077,.014)*stroke(nearWall.y-height+.5,.69,.76)*borrowed;
    }
    #endif
    street=mix(street,house,cover*local);
  }
  float lamp=flare*flare;
  float flash=lamp*lamp; flash*=flash;
  street+=vec3(.93,.34,.097)*(flare*.34+lamp*.7+flash*1.34)*sunward*(1.+grain*.54);
  return street*mix(vec3(1.),vec3(.57,.69,.9),night);
}

// The painted view sits beyond the sash. When the eye moves, the room
// shifts behind the glazing. Fold the margins into side and soffit planes.
vec3 backWall(Bay g, vec2 pane, vec2 slope, vec3 chance, vec2 gx, vec2 gy) {
  float choice=fract(chance.y*11.5+chance.z*4.15);
  float row=5.;
  if(g.kind==1) row=floor(3.*choice);
  if(g.kind==4 && choice>.23) row=3.;
  if(g.kind==2) row=4.;
  if(g.kind==3 && choice>.64) row=2.;
  if(g.kind==6) row=6.;
  if(g.kind==7) row=7.;
  // Walk the twelve scenes in a different direction on each elevation.
  // A shift of three or four places per floor keeps repeat appearances
  // out of the same group of windows, even along a fully lit landing.
  float direction=mod(vSash.w,2.)<1.?1.:-1.;
  float stride=mod(vSash.w,4.)<2.?5.:7.;
  float col=mod((g.cell.x*direction+floor(g.cell.y*3.29))*stride+vCourse.w,12.);
  vec2 mirror=vec2(chance.z<.5?-1.:1.,1.);
  vec2 depth=clamp(slope,-2.4,2.4)*(.19+.22*chance.y);
  vec2 point=(pane*.94-depth)/max(vec2(.2),2.*g.halfSize);
  vec2 excess=max(vec2(.0),abs(point)-.5);
  vec2 uv=.5+(clamp(point,-.5,.5)-sign(point)*min(.24*excess,.19))*mirror;
  vec2 atlas=vec2(1./12.,1./8.);
  vec2 room=(vec2(col,row)+(4.+104.*uv)/112.)*atlas;
  vec2 scale=.90*mirror/vBays.zw;
  vec3 inks=textureGrad(roomPlate,room,atlas*clamp(gx*scale,-.137,.137),
    atlas*clamp(gy*scale,-.137,.137)).rgb;
  // Close to two of the apartment paintings the source of light moves.
  // Caustics on the aquarium in glassRiver, then the changing light of
  // the television in lastShow. Use the mirrored room coordinates.
  if((row==1. && col==3.) || (row==3. && col==10.)) {
    float nearPane=1.-smoothstep(.022,.061,max(g.pixel.x,g.pixel.y));
    float t=time+chance.x*15.7;
    if(row==1.) {
      vec2 tank=abs((uv-vec2(.611,.41))*vec2(2.56,4.91));
      float water=1.-smoothstep(.78,1.,max(tank.x,tank.y));
      float ribbon=.5+.5*sin(27.*uv.x+5.*uv.y+t+1.71*sin(uv.y*12.-.94*t));
      water*=smoothstep(.091,.381,inks.g-inks.r);
      inks+=nearPane*water*vec3(.142,.206,.165)*(ribbon*ribbon-.33);
    } else {
      vec2 box=abs((uv-vec2(.69,.535))*vec2(3.82,6.71));
      float show=1.-smoothstep(.82,1.56,max(box.x,box.y));
      float tint=.5+.28*sin(.773*t)+.22*sin(1.437*t);
      vec3 wash=mix(vec3(.712,.819,1.176),vec3(1.214,1.17,.831),tint);
      inks*=mix(vec3(1.),wash,nearPane*(.24+.76*show));
    }
  }
  inks*=1.-.56*smoothstep(0.,.153,max(excess.x,excess.y));
  return inks;
}

vec3 reflectRoom(Bay g, vec3 stone, vec3 metal, vec3 N, vec3 eye,
                 float sunward, float grain, float range, float vista, vec2 gx, vec2 gy) {
  bool tower=g.kind==7, office=g.kind==6;
  bool business=tower||office;
  float clear=tower?1.:(office?.58:.0);
  float local=1.-smoothstep(108.,223.,range);
  float cover=max(g.pixel.x/vCourse.x,g.pixel.y/vCourse.y);
  float blur=smoothstep(.36,.96,cover);
  float individual=1.-smoothstep(.79,1.51,cover);
  uint seed=uint(vCourse.w);
  vec3 window=tickets(g.cell,seed);
  vec3 storey=tickets(vec2(121.,g.cell.y),seed>>8u);
  float suite=tower?5.:(office?3.:2.);
  vec2 lease=vec2(floor((g.cell.x+floor(storey.y*suite))/suite),g.cell.y);
  vec3 company=tickets(lease,seed^0xc32du);
  float rank=mix(company.r,window.g,business?.17:.68);
  float late=smoothstep(.84,.974,storey.r)*(business?.51:.18);
  rank+=late+.025+.103*night+.067*(storey.g-.5);
  float blackout=smoothstep(.056,.136,storey.r);
  float lit=smoothstep(.684,.845,rank)*blackout;
  float dim=smoothstep(.469,.667,rank)*blackout;
  float heat=mix(.246*dim+.754*lit,.124+.121*night,blur*(1.-.34*vista*individual));
  float cool=smoothstep(business?.41:.797,business?.592:.958,company.b);
  // Preserve the occupied floors and individual lights at a distance.
  // Let the tiny paintings themselves fade to one average colour.
  float cosine=max(.12,dot(eye,N));
  float rim=1.-cosine;
  vec2 pane=g.q;
  vec3 room=vec3(.516,.371,.334);
  float painting=(1.-smoothstep(307.,457.,range))*(1.-blur);
  if(painting>0. || local>0.) {
    vec2 axis=vec2(dot(eye,vec3(N.z,0.,-N.x)),eye.y);
    vec2 slope=axis/cosine;
    float depth=mix(g.kind==2?.31:.251,.027,clear);
    pane-=depth*slope*local;
    room=mix(room,backWall(g,pane,slope,window,gx,gy),painting);
  }
  float bulb=clamp((dot(room,vec3(.375,.5,.125))-.506)*2.14,0.,1.);
  vec3 candle=mix(vec3(1.18,1.063,.94),vec3(.72,1.123,1.49),cool);
  vec3 dark=mix(vec3(.143,.193,.398),vec3(.074,.129,.274),night);
  vec3 inside=room*(dark+candle*heat*(.876+.73*bulb));
  inside+=vec3(.024,.017,.047)+vec3(.11,.038,.017)*sunward*(.31+.44*window.b);
  vec3 lens=normalize(N+vec3(N.z,.0,-N.x)*vBend);
  vec3 ray=reflect(-eye,lens);
  vec3 reflection=streetLight(g,vPoint,lens,ray,sunward,local,grain);
  float silver=.183+.464*clear+.243*rim*rim+.136*(window.b-.5);
  silver=min(.94,silver*(.81+.37*storey.b))*(1.-.58*heat);
  if(business) reflection*=mix(vec3(1.),vTint*1.31+.17,.56);
  vec3 finish=mix(inside,reflection,silver);
  finish+=paint*grain*vec3(.091,.082,.12)*(.7+clear);
  float milky=smoothstep(.56,.87,mix(company.g,window.x,business?.26:.61));
  float sheen=milky*(.44+.56*storey.b)*(1.-heat)*(1.-.79*night);
  vec3 sheenColor=mix(vec3(.143,.262,.397),vec3(.479,.244,.241),company.b+.19*sunward);
  finish+=sheenColor*sheen*(.83-.34*clear);
  if(local>0.) {
    vec2 uv=pane/(2.*g.halfSize)+.5;
    float opening=bayEdge(g,pane);
    float inset=faceAA(-opening,max(g.pixel.x,g.pixel.y));
    vec3 reveal=(vTint*vec3(.234,.196,.395)+vec3(.014,.012,.056))*(1.-.36*night);
    reveal*=.79+.31*smoothstep(.0,.163,opening)+.24*grain;
    float side=step(g.halfSize.x-abs(pane.x),g.halfSize.y-abs(pane.y));
    float rake=mix(sign(-pane.y)*sun.y,sign(-pane.x)*dot(sun,vec3(N.z,0.,-N.x)),side);
    reveal+=stone*max(.0,rake)*sunward*.58;
    vec3 framed=sashes(g,finish,pane,uv,opening,stone,metal,window,heat,sunward);
    finish=mix(finish,mix(reveal,framed,inset),local);
  }
  if(!business && vDye.a<=1.) {
    // Shared jamb of a paired opening, or a slender chase either side
    // of a tall light. Both belong to the wall in front of the sashes.
    float x=abs(g.q.x), pixel=g.pixel.x;
    bool twin=vDye.a==1.;
    float halfWidth=g.halfSize.x;
    float jamb=twin ? min(.133,.147*halfWidth)-x : x-.815*halfWidth;
    float post=twin ? stroke(x,min(.266,.294*halfWidth),pixel) :
      stroke(x-.9075*halfWidth,.185*halfWidth,pixel);
    float side=twin ? sign(g.q.x) : -sign(g.q.x);
    float bevel=stroke(jamb-.026,.056,pixel);
    vec3 trim=mix(stone,metal,g.kind==2?.86:g.kind==3?.45:.25);
    float key=dot(sun,vec3(N.z,.0,-N.x))*side*sunward;
    trim*=.84+.11*grain+bevel*(.16+.51*key);
    finish*=1.-.46*stroke(jamb+.044,.106,pixel);
    finish=mix(finish,trim,post);
  }
  if(vista>.0) {
    vec3 roomGlow=mix(vec3(.849,.419,.18),vec3(.262,.671,.977),cool);
    float catchLight=heat*(.61+.84*(window.r-.5)*individual);
    finish*=1.-.28*vista;
    finish+=roomGlow*(vista*catchLight*(1.25-.49*night));
    finish+=vWard.rgb*vista*sheen*.45*individual;
  }
  return finish;
}
`
