// The room atlas shared with the playable streets. Select the actual
// sashes by apartment, carrying derivatives across the edges of each bay.
export const openings=/* glsl */`
  #ifdef WINDOWS
    uniform sampler2D rooms, washes;
    vec3 opening(vec2 lattice,float kind,float seed,vec3 brick,vec2 uv,
                 float height,float detail,float dusk){
      bool mill=kind>1.5 && kind<2.5;
      vec2 id=floor(lattice);
      float r=fract(dot(fract(id*vec2(.19371,.31421)),vec2(31.3,14.57))+seed);
      float slot=mill?256.:128.;
      float stride=2048./slot;
      vec3 chart=mill?vec3(5.,10.,7.):kind>2.5?vec3(3.,14.,9.):vec3(0.,24.,12.);
      float level=r<.087?2.:r<.34?1.:0.;
      float k=floor(fract(dot(id,vec2(.2374,.5423))+.514*seed)*(level==0.?chart.y:chart.z));
      if(level>0.)k+=chart.y+(level-1.)*chart.z;
      vec2 base=vec2(mod(k,stride)*slot+13.,1817.-256.*(chart.x+floor(k/stride)));
      vec2 shape=vec2(mill?.758:kind<1.5?.49:.552,.637);
      vec2 unit=fract(lattice);
      vec2 p=(unit-.5)/shape+.5;
      vec2 size=vec2(slot-26.,206.);
      vec2 sampleAt=(base+clamp(p,0.,1.)*size)/2048.;
      vec2 scale=size/(shape*2048.);
      vec4 windowColor=textureGrad(rooms,sampleAt,dFdx(lattice)*scale,dFdy(lattice)*scale);
      vec2 gap=min(p,1.-p);
      float side=min(gap.x,gap.y);
      vec2 pixel=max(vec2(.001),fwidth(lattice)/shape);
      float mask=smoothstep(.0,min(.29,max(pixel.x,pixel.y)),side)*windowColor.a;
      float tile=kind>2.5?5.:floor(seed*4.99);
      if(tile==2.||tile==3.)tile-=2.;
      vec2 washUV=(vec2(mod(tile,4.),1.-floor(tile*.25))+.006+.988*uv)*vec2(.25,.5);
      if(tile==1.)washUV.x=.25+.5*(washUV.x-.25);
      vec3 wallColor=brick*(texture2D(washes,washUV).rgb+.11);
      float coursing=height*8.3;
      float line=abs(fract(coursing)-.5);
      wallColor*=1.-.16*detail*(1.-smoothstep(.03,.14,line))*(1.-smoothstep(.18,.69,fwidth(coursing)));
      float border=1.-smoothstep(.01,.06,-side);
      float sill=(1.-smoothstep(.015,.04,abs(p.y+.037)))*smoothstep(-.128,-.074,gap.x);
      vec3 casing=wallColor*vec3(.55,.55,.66);
      vec3 fill=mix(wallColor,casing,border);
      fill+=sill*vec3(.19,.12,.09)*(1.-dusk*.6);
      vec3 room=windowColor.rgb*vec3(.72,.73,.93)+vec3(.047,.022,.088);
      if(level>0.)room*=level>1.?1.46:1.09;
      else room*=.82-.34*dusk;
      return mix(fill,room,mask);
    }
  #endif
`
