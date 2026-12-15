// The plate picks up a suggestion of the opposite building. Projecting
// along the reflected eye ray sends the highlights across the glass as
// you pass. Reuse the wall brush strokes to break the edges of that image.
export const glaze = `
  if (k==8) {
    float paneRow=1280.*vCard.y/184.;
    vec2 pane=fract(vec2(vCard.x*(paneRow<1.?(vCard.x<.5?16.:8.):6.),paneRow));
    float dust=(b.r-.52)*.19+(s.g-.5)*.13;
    vec2 edge=min(pane,1.-pane);
    float lintel=1.-smoothstep(.035,.31,edge.y+dust*.20);
    float jamb=1.-smoothstep(.02,.11,edge.x+dust*.12);
    lit*=1.-.16*lintel-.17*jamb;
    vec3 ray=reflect(-eye,N);
    vec3 across=vec3(N.z,0.,-N.x);
    float road=10.5/max(.41,dot(N,eye));
    vec2 shopFace=vec2(dot(p,across),p.y+19.05)+road*vec2(dot(ray,across),ray.y);
    vec2 pos=shopFace*vec2(.336,.295);
    float column=floor(pos.x*.35);
    float roof=fract(column*.397)*3.1+1.56;
    vec2 boxEdge=abs(fract(pos)-.5);
    float rowLight=fract(dot(floor(pos),vec2(.819,.372)));
    float slit=1.-smoothstep(.17,.23,max(boxEdge.x,boxEdge.y*.83)-dust*.24);
    float opening=slit*step(.62,rowLight);
    float skyline=smoothstep(roof-.09,roof+.02,pos.y+dust*.5);
    float street=1.-smoothstep(-.08,.28,pos.y);
    float stripe=fract((shopFace.x-.32*shopFace.y)*.113+.55*dust);
    float flare=smoothstep(.75,.99,stripe)*(.64+.36*slit);
    float coat=(.16+.46*rim)*(1.-smoothstep(24.,60.,dist))*paint;
    vec3 sky=mix(vec3(.80,.60,.65),vec3(.17,.27,.62),night);
    vec3 city=mix(vec3(.3,.3,.51),vec3(.08,.128,.27),night);
    city*=.66+.7*fract(column*.397);
    city+=opening*mix(vec3(.79,.49,.29),vec3(.98,.33,.18),night);
    vec3 glassColor=mix(city,sky,skyline);
    glassColor=mix(glassColor,city*.36,street);
    lit=mix(lit,glassColor,coat)+coat*flare*vec3(.31,.35,.46);
  }
`
