export const sashes = /* glsl */`
vec3 sashes(Bay g, vec3 glass, vec2 q, vec2 uv, float edge, vec3 cut, vec3 rail,
            vec3 sampleKey, float lamp, float sunward) {
  vec2 pix=g.pixel, radius=g.halfSize;
  vec2 border=abs(q)-radius;
  float ink=mix(pix.y,pix.x,step(border.y,border.x));
  if(g.arc>0. && q.y>radius.y-g.arc) ink=max(pix.x,pix.y);
  float frame=g.kind==7?.027:g.kind==2?.056:.082;
  float edgeBand=faceAA(edge+frame,ink);
  float bead=stroke(edge+frame,.026,ink);
  float outer=stroke(edge+.018,.032,ink);
  vec3 hardware=rail*.86;
  float bars=.0;
  float glint=.0;
  float trim=vSash.w;
  float detail=1.-smoothstep(.068,.193,max(pix.x,pix.y));
  float cover=fract(sampleKey.x*8.43+sampleKey.y*12.37);

  if(g.kind==2) {
    // Steel casements. An occasional replacement pane has a different
    // thickness or a greenish tint. The centre rail opens as a unit.
    vec2 panes=max(vec2(3.,2.),round(radius*vec2(2.86,2.59)));
    vec2 spacing=2.*radius/panes;
    vec2 offset=(fract(uv*panes+.5)-.5)*spacing;
    float patched=fract(dot(floor(uv*panes),vec2(.38,.687))+sampleKey.z);
    vec3 opal=mix(vec3(.084,.143,.213),vec3(.159,.224,.312),sampleKey.x);
    float resin=step(.916,patched);
    glass=mix(glass,opal+.146*cut+.28*lamp,resin*.72);
    glass*=.936+.118*fract(patched*4.6);
    float railWidth=.029+.026*step(abs(q.y),.62);
    bars=max(stroke(offset.x,.039,pix.x),stroke(offset.y,railWidth,pix.y));
    glint=max(stroke(offset.x-.014,.014,pix.x),stroke(offset.y-.018,.013,pix.y));
    hardware*=.68;
  } else if(g.kind==1 || g.kind==4) {
    // Double-hung sashes. Small lights above an unbroken lower pane on
    // one run of houses, a sliding pair with an off-centre meeting stile
    // on the later blocks.
    if(g.kind==1) {
      float raised=sampleKey.y>.866 ? min(.31,.21*radius.y) : 0.;
      float meeting=q.y+.027-raised;
      bars=stroke(meeting,.074,pix.y);
      glint=stroke(meeting-.024,.022,pix.y);
      if(raised>0.) {
        float lower=q.y+radius.y-raised;
        glass*=.38+.62*faceAA(lower,pix.y);
        bars=max(bars,stroke(lower,.084,pix.y));
      }
      if(trim<88.) {
        float fan=faceAA(meeting,pix.y);
        float mullion=stroke(abs(q.x)-radius.x/3.,.031,pix.x);
        bars=max(bars,fan*max(mullion,stroke(q.y-radius.y*.48,.035,pix.y)));
      } else if(trim<152.) {
        bars=max(bars,stroke(q.x,.043,pix.x));
      }
    } else {
      float grille=q.x+(trim<110.?0.:.226)*radius.x;
      bars=stroke(grille,.069,pix.x);
      glint=stroke(grille-.023,.015,pix.x);
      float transom=stroke(q.y-radius.y*.41,.049,pix.y);
      bars=max(bars,transom*faceAA(grille,pix.x));
    }
    if(trim>195.) hardware=mix(hardware,cut,.49);
  } else if(g.kind==6) {
    // Usually three panes to one office module.
    float post=abs(q.x)-radius.x*(trim<92.?.0:.3333333);
    float bar=q.y-radius.y*.57;
    bars=max(stroke(post,.059,pix.x),stroke(bar,.043,pix.y));
    glint=max(stroke(post-.023,.017,pix.x),stroke(bar-.016,.018,pix.y));
  } else if(g.kind==8 && g.arc>0.) {
    float spring=q.y-radius.y+radius.x;
    float diagonal=abs(q.x)-spring;
    float spokes=stroke(diagonal*.7071,.041,.71*(pix.x+pix.y))*faceAA(spring,pix.y);
    bars=max(spokes,max(stroke(spring,.083,pix.y),stroke(q.x,.066,pix.x)));
    if(trim>98.) {
      float ring=length(vec2(q.x,spring))-.39*radius.x;
      bars=max(bars,stroke(ring,.044,ink)*faceAA(spring,pix.y));
    }
    glint=stroke(spring-.023,.023,pix.y);
  } else if(g.kind!=7) {
    float post=g.kind==5?q.x:abs(q.x)-radius.x*.421;
    float transom=q.y-radius.y*(g.kind==5?.49:.63);
    bars=max(stroke(post,.052,pix.x),stroke(transom,.061,pix.y));
    glint=stroke(transom-.024,.018,pix.y);
  }

  if((g.kind==4 || g.kind==5 || g.kind==6 || g.kind==7) && cover>.68) {
    float drop=(cover-.684)*2.63;
    float selvedge=q.y-radius.y+drop*(2.*radius.y)+.014*q.x;
    float shade=faceAA(selvedge,pix.y);
    vec3 cloth=mix(cut,rail,.39)*(.64+.43*sampleKey.y);
    cloth+=lamp*vec3(.36,.19,.08);
    float hinge=stroke(mod(selvedge,.061)-.031,.019,pix.y);
    cloth*=1.-.22*hinge*detail;
    glass=mix(glass,cloth,shade*.77);
    glass*=1.-.46*stroke(selvedge-.006,.027,pix.y);
  }
  float edgeShade=1.-smoothstep(.0,.104,-edge-frame);
  glass*=1.-.24*edgeShade;
  vec3 accent=cut*(.12+.23*sunward);
  vec3 framed=mix(glass,hardware,max(edgeBand,bars));
  framed*=1.-.29*bead;
  framed+=accent*(outer+glint)*(.56+.44*detail);
  return framed;
}
`
