// Elevation measured in the local plane. Use edge coverage even for very
// thin mouldings, so relief survives a slow move down the street.
export const masonry = /* glsl */`
vec3 dressedStone(Bay g, vec3 wall, vec3 stone, vec3 metal, float sunward,
                  float grain, float range, vec3 incident) {
  vec2 q=g.q, h=g.halfSize, pix=g.pixel;
  float foot=q.y+h.y;
  float head=q.y-h.y;
  float edge=abs(q.x)-h.x;
  float pier=vCourse.x*.5-abs(q.x);
  float belt=min(foot+vCourse.z,vCourse.y-vCourse.z-foot);
  float motif=vSash.w;
  float headWidth=faceAA(.136-edge,pix.x);
  float span=faceAA(.036-edge,pix.x);
  float local=1.-smoothstep(92.,201.,range);

  if(g.kind==6 || g.kind==7) {
    // Cast shadow beneath a folded aluminium lip. On the glass boxes
    // the enamelled slab edge holds a second, darker strip of sky.
    bool tower=g.kind==7;
    if(tower) {
      wall=wall*vec3(.47,.53,.61)+vec3(.034,.049,.091)*(1.-night*.54);
      wall+=vec3(.018,.012,.039)*step(.5,fract(motif*.13+g.cell.x*.217));
      wall*=1.-.41*stroke(pier,.085,pix.x);
    } else {
      wall*=.87+.17*faceAA(-foot-.29,pix.y);
      wall*=1.-.29*stroke(pier,.046,pix.x);
    }
    if(local>0.) {
      float joint=stroke(belt,tower?.068:.035,pix.y);
      float crest=stroke(foot+.048,.096,pix.y);
      float seam=max(stroke(foot+.12,.049,pix.y),stroke(head-.045,.09,pix.y));
      float rim=stroke(pier-.025,.029,pix.x);
      wall=mix(wall,metal*(.89+.28*sunward),local*max(crest,.65*joint));
      wall*=1.-local*(.33*seam+.18*joint);
      wall+=local*(rim+.55*stroke(foot+.013,.026,pix.y))*stone*.33;
    }
    return wall;
  }

  if(g.kind==3) {
    // Relief in three planes. Pilasters stand proud of oxidised panels.
    // Buildings with close-set lights use tall flutes, the broader panels
    // hold brass sunbursts or a small diamond in chased copper.
    float pilaster=faceAA(.138-pier,pix.x);
    float dado=faceAA(.04-edge,pix.x);
    wall*=.77+.24*faceAA(edge-.045,pix.x)+.15*pilaster;
    float repeated=vDye.a==2.?.68:vDye.a==3.?.49:.84;
    vec3 alloy=metal*(.689+.235*grain)+stone*.056;
    wall=mix(wall,alloy,dado*repeated);
    wall*=1.-.33*stroke(edge-.078,.125,pix.x);
    if(local>0.) {
      float flute=stroke(pier-.19,.054,pix.x)+stroke(pier-.266,.031,pix.x);
      float fluteLight=stroke(pier-.148,.041,pix.x)+stroke(pier-.234,.026,pix.x);
      wall*=1.-.29*flute*local;
      wall+=stone*local*(.17*fluteLight+.24*stroke(edge-.115,.043,pix.x));
      float depth=foot<0.?-foot:vCourse.y-foot;
      float unit=vCourse.y-2.*h.y;
      float tier=g.cell.y+step(.0,foot);
      float u=abs(q.x)/h.x;
      float t=depth/unit;
      vec3 brass=stone*vec3(1.08,.87,.56)+vec3(.09,.049,.021)*sunward;
      float cove=stroke(t-.5,.81,pix.y/unit)*faceAA(-edge-.112,pix.x);
      wall*=1.-cove*local*(.23-.14*t);
      wall+=brass*local*stroke(t-.127,.023,pix.y/unit)*.24*dado;
      float rib=stroke(mod(abs(q.x)+.092,.184)-.092,.032,pix.x);
      float margin=stroke(edge+.082,.044,pix.x);
      float gold=margin;
      float tiny=max(pix.x,pix.y);
      bool ornament=mod(tier-2.,max(3.,vOrder.y))==0. || tier==vBays.y-2.;
      if(ornament && vDye.a==1.) {
        float fan=stroke(depth-(.20+.43*u)*unit,.069,tiny);
        float ridge=stroke(depth-(.33+.44*u)*unit,.043,tiny);
        float reeding=rib*faceAA(t-.23-.44*u,pix.y/unit)*.46;
        gold=max(gold,max(fan,max(ridge,reeding)));
      } else if(ornament && vDye.a==3.) {
        float jewel=abs(q.x)+.83*abs(depth-.5*unit);
        float facet=faceAA(.124-jewel,tiny);
        float bezel=stroke(jewel-.267,.042,tiny);
        float stem=stroke(q.x,.065,pix.x)*faceAA(jewel-.289,tiny);
        gold=max(gold,max(stem,max(facet,bezel)));
      } else if(vDye.a==2.) {
        float line=stroke(abs(q.x)-.226,.061,pix.x);
        gold=max(gold,line*stroke(t-.5,.761,pix.y/unit)*.61);
      } else {
        gold=max(gold,rib*(ornament?.54:.22));
        wall*=1.-rib*dado*local*.16;
      }
      wall=mix(wall,brass,gold*dado*local*(.31+.49*step(.35,fract(.77*motif))));
      wall+=brass*stroke(edge-.035,.029,pix.x)*local*.61;
    }
    return wall;
  }

  // A thin fieldstone course supporting each run of hotel rooms. Mill
  // piers are deeper and carry a shadow down their unlit edge.
  if(g.kind==2) {
    float strip=faceAA(.275-pier,pix.x);
    wall*=.94+.097*strip;
    wall*=1.-local*stroke(pier-.274,.081,pix.x)*(.19+.11*sign(q.x)*incident.x);
  } else if(g.kind==5 || g.kind==4) {
    float transit=g.kind==5?3.:5.;
    float crossBand=step(mod(g.cell.y,transit),.5);
    float height=foot+vCourse.z;
    float slab=stroke(height-.127,.177,pix.y);
    if(g.kind==4) slab*=step(.32,fract(motif*.19));
    wall=mix(wall,stone*.9,slab*(.34+.41*crossBand));
    wall*=1.-.14*stroke(height-.036,.044,pix.y)*local;
    if(g.kind==5 && motif>101.) {
      float narrow=faceAA(.123-pier,pix.x);
      wall=mix(wall,stone*.93,narrow*.67);
      wall*=1.-.23*stroke(pier-.14,.071,pix.x);
    }
  }

  // Bed and hood. The short dark line below a lintel or sill is also
  // visible from underneath, where a real projecting piece hides its top.
  float bed=g.kind==2?.13:.16;
  float sill=stroke(foot+bed*.5,bed,pix.y)*headWidth;
  float header=stroke(head-.096,.192,pix.y)*headWidth;
  vec3 cut=stone*(.92+.16*grain);
  if(g.arc>0.) {
    // Wedge stones have individual joints. The last joint vanishes into
    // the horizontal coursing below the spring of the arch.
    float spring=head+g.arc;
    float radial=max(pix.x,pix.y);
    float width=g.kind==8?.218:.159;
    float down=g.kind==8?foot+.06:head+.38;
    header=stroke(g.distanceToEdge-width*.5,width,radial)*faceAA(down,radial);
    if(header>0. && local>0.) {
      float phi=atan(q.x,max(.001,spring));
      float cell=(g.kind==8?4.138:5.411)*phi;
      float joint=abs(fract(cell+.5)-.5);
      float seams=stroke(joint-.5,.059,radial*(g.kind==8?3.2:2.5));
      float block=stroke(mod(foot+.19,.38)-.19,.024,pix.y);
      float incised=mix(block,seams,step(0.,spring));
      cut*=1.+local*(.09*(fract(floor(cell+.5)*.373)-.5)-.41*incised);
      cut+=stone*stroke(g.distanceToEdge-.17,.031,radial)*local*.23;
    }
  } else {
    if(g.kind==2) cut=mix(cut,metal,.41);
    if(g.kind==4) header*=.41;
    if(g.kind==1 && motif<130.) header*=.66;
  }
  float shadow=stroke(foot+bed+.059,.127,pix.y)*headWidth;
  wall*=1.-(.25+.16*sunward)*shadow;
  wall=mix(wall,cut,.83*header);
  wall=mix(wall,stone*(.89+.21*grain),sill);
  if(local>0.) {
    float lip=headWidth*stroke(foot+.015,.037,pix.y);
    float line=headWidth*stroke(foot+bed-.021,.031,pix.y);
    wall+=stone*lip*local*(.16+.26*sunward);
    wall*=1.-line*local*.29;
    if(g.kind==1 || g.kind==5 || g.kind==8) {
      float keystone=faceAA(.098+.24*head-abs(q.x),pix.x)*stroke(head-.132,.268,pix.y);
      float top=stroke(head-.231,.055,pix.y)*faceAA(.195-edge,pix.x);
      if(g.arc>0.) top=0.;
      wall=mix(wall,stone*1.059,local*(.7*keystone+.43*top));
      wall*=1.-stroke(head-.151,.027,pix.y)*headWidth*local*.16*step(g.arc,.001);
    }
    if(g.kind==2) {
      float rivet=length(vec2(edge-.031,head-.092));
      wall*=1.-.49*faceAA(.038-rivet,max(pix.x,pix.y))*local;
    }
    // Stripes of salts leached through old masonry below each drip edge.
    float plume=abs(edge-.074+.046*grain);
    float water=1.-smoothstep(.018,.156,plume);
    water*=clamp(-foot-bed,0.,.45)*(.85-grain);
    wall*=1.-.53*water*paint*local;
    wall+=vec3(.019,.018,.045)*span*max(.0,-foot)*local*paint;
  }
  return wall;
}
`
