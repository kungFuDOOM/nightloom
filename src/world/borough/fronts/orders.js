export const orders = /* glsl */`
// A second, larger order of construction. The distance parts of the
// painted pier and belt stay visible beyond the projecting masonry.
vec3 cladding(Bay g, vec3 brick, vec3 cut, vec3 rail, vec3 colour, float wash) {
  float x=abs(g.q.x);
  float side=x-g.halfSize.x;
  float channel=faceAA(.114-side,g.pixel.x);
  float stage=floor(g.cell.y/max(2.,vOrder.y));
  float group=floor(g.cell.x/max(2.,vOrder.x));
  float cadence=fract(vSash.w*.433);
  float dye=fract(group*.381+stage*.722+cadence);
  float attic=step(vBays.y-1.,g.cell.y);
  float end=step(min(g.cell.x,vBays.x-g.cell.x-1.),.01);
  float block=step(.54,fract(cadence+group*.469));
  float storey=step(.49,fract(stage*.551+cadence));
  float corner=step(min(g.cell.x,vBays.x-g.cell.x-1.),1.51);
  float painted=vDye.a==.0 ? storey : vDye.a==1. ? block : vDye.a==2. ? corner : block*storey;
  if(g.kind==6 || g.kind==7) {
    float panel=g.kind==6?.53:.34;
    return mix(brick,colour,panel*painted)*mix(.82,1.096,dye);
  }
  if(g.kind==3) {
    // The double-width terminal piers of the taller limestone towers.
    brick=mix(brick,cut,.32*end);
    brick=mix(brick,colour,.43*painted);
    return brick*(.81+.19*end+.118*dye);
  }
  vec3 wall=mix(brick,colour,.405*painted)*(.82+.215*dye);
  if(g.kind==1) {
    float cove=faceAA(.096-side,g.pixel.x);
    float wing=faceAA(.36-side,g.pixel.x);
    wall*=.97+.05*wing-.09*cove;
    if(cadence>.43) wall=mix(wall,cut,.29*attic);
    if(g.cell.y==.0) wall=mix(wall,cut,.21);
  } else if(g.kind==2) {
    // The brick on the old infill panels has been replaced at different
    // times. A little exposed masonry peeps through the pale limewash.
    float panel=faceAA(.228-side,g.pixel.x);
    float pigment=smoothstep(.53,.631,dye-.43*wash);
    wall=mix(wall,cut*.81,pigment*panel*.36);
    wall*=1.-panel*(.15+.08*(1.-attic));
  } else if(g.kind==8) {
    // A single round-headed recess unites the windows of several floors.
    // Terracotta on the spandrels, pale window seats in the loggia.
    float plane=faceAA(.19-side,g.pixel.x);
    if(g.arc>0. && g.q.y>.0) {
      plane=faceAA(.198-g.distanceToEdge,max(g.pixel.x,g.pixel.y));
    }
    float joint=stroke(side-.214,.064,g.pixel.x);
    wall*=1.-.28*plane;
    wall=mix(wall,rail,(.265+.25*storey)*channel);
    wall+=cut*.082*joint;
    if(attic>.5 || g.cell.y<.5) wall=mix(wall,cut,.345*(1.-plane));
  } else if(g.kind==5) {
    // Two or three intervening floors to each stone sill band.
    wall=mix(wall,cut,(.076+.36*end+.31*attic)*(1.-.66*channel));
    wall*=1.-(.13+.25*block)*channel;
  } else {
    // Clinker and pale ceramic inserts on the later apartment blocks.
    float ribbon=faceAA(.31-side,g.pixel.x);
    if(cadence<.58) wall=mix(wall,cut,.47*block);
    else wall=mix(wall,rail,.72*block*ribbon);
    wall*=1.-.121*channel;
  }
  return wall;
}

// The blind stair or goods lift keeps the same floor levels as the rooms
// to either side. A vertical strip of wire glass or a stamped grille.
vec3 serviceBay(Bay g, vec3 wall, vec3 cut, vec3 rail, bool plant, float grain) {
  vec2 pix=g.pixel;
  vec2 point=abs(g.q);
  bool goods=g.kind==2 || plant || g.kind==7 || g.kind==6;
  float width=goods?g.halfSize.x:.231*vCourse.x;
  float height=goods?g.halfSize.y*.72:g.halfSize.y*.777;
  float x=point.x-width, y=point.y-height;
  float edge=faceAA(.14-x,pix.x);
  float hood=stroke(y-.079,.151,pix.y)*edge;
  if(plant) wall=mix(wall,rail,.69);
  else wall=mix(wall,rail,.34*faceAA(.31-x,pix.x));
  wall*=1.-.278*stroke(x-.167,.064,pix.x);
  float cover=faceAA(-x,pix.x)*faceAA(-y,pix.y);
  vec3 shade=rail*.56;
  if(goods) {
    float louvre=fract((g.q.y+height)*7.57);
    float blade=stroke(louvre-.77,.272,pix.y*7.57);
    shade=mix(rail*.45,cut*.48,blade);
    shade*=1.-.42*stroke(g.q.x,.065,pix.x);
    if(!plant && g.kind==2 && mod(g.cell.y,3.)>.5) {
      // Bricked-up portals with the old steel sill still in place.
      shade=mix(wall,cut,.189);
      shade*=.82+.18*smoothstep(.0,.2,min(-x,-y));
    }
  } else {
    // Fluted glass next to the stair. The landing cuts across the two
    // lights at different heights. A hidden strip lamp warms one side.
    float lamp=smoothstep(.39,.81,fract(g.cell.y*.383+vSash.w*.173));
    float rise=g.q.y/height;
    float edgeX=abs(point.x-.369*width)-.208*width;
    float slot=faceAA(-edgeX,pix.x)*faceAA(-y-.119,pix.y);
    float landing=rise+.478*sign(g.q.x);
    float shadow=smoothstep(-.22,.19,landing);
    float heat=lamp*(.44+.35*night)*(.68+.31*shadow+.29*grain);
    vec3 smoked=mix(vec3(.093,.149,.25),vec3(.97,.603,.36),heat);
    smoked+=vec3(.059,.081,.139)*(.65+rise)+cut*.121;
    float reed=stroke(mod(point.x,.049)-.0245,.017,pix.x);
    smoked*=.64+.23*shadow+.13*reed+.41*grain;
    float crosspiece=stroke(g.q.y-.28*height,.048,pix.y);
    shade=rail*(.65+.29*grain)+.052*wall;
    shade=mix(shade,smoked,slot*(1.-crosspiece));
    shade*=1.-.31*stroke(edgeX-.027,.042,pix.x);
    shade+=cut*(.21*stroke(y+.094,.036,pix.y)+.153*stroke(edgeX-.054,.027,pix.x));
  }
  shade*=.71+.29*smoothstep(.0,.154,min(-x,-y));
  wall=mix(wall,shade,cover);
  return mix(wall,cut*.83,hood*.9);
}

vec3 masonryOrder(Bay g, vec3 wall, vec3 material, vec3 cut, vec3 rail,
                  float sunward, float range, vec3 incident) {
  vec2 pix=g.pixel;
  bool modern=g.kind==7||g.kind==6;
  float detail=1.-smoothstep(79.,183.,range);
  float column=g.cell.x+step(.0,g.q.x);
  float side=vCourse.x*.5-abs(g.q.x);
  float tier=g.cell.y+step(.0,g.q.y);
  float offset=g.q.y-sign(g.q.y)*vCourse.y*.5;
  bool ends=column==0. || column==vBays.x;
  bool upright=vOrder.x>0. && (ends || mod(column,max(1.,vOrder.x))==0.);
  bool last=tier==vBays.y-1. || tier==1.;
  bool crossing=vOrder.y>0. && tier>.0 && tier<vBays.y &&
    (mod(tier,max(1.,vOrder.y))==0. || (vBays.y>=5. && last));
  vec3 recess=vTint*vec3(.29,.25,.46)+vec3(.017,.018,.062);
  recess*=1.-.44*night;
  float rayLength=sunward/max(.31,incident.z);
  float overhang=min(.39,(vCourse.x-2.*g.halfSize.x)*.285);
  if(upright) {
    float width=modern?max(.056,overhang):overhang;
    float rim=side-width;
    float face=stroke(side,width*2.,pix.x);
    float bevel=stroke(rim+.041,.084,pix.x);
    float flank=step(.0,incident.x*g.q.x);
    float contact=.44*(1.-smoothstep(.005,.16+pix.x,rim));
    float shadow=faceAA(.33*rayLength*abs(incident.x)-rim,pix.x)*flank*sunward;
    wall=mix(wall,min(wall,recess),max(contact,.78*shadow));
    float heft=g.kind==8?.57:g.kind==2?.19:.36;
    vec3 pier=modern?rail:mix(material,cut,heft);
    float sideLight=sign(-g.q.x)*incident.x*sunward;
    pier+=cut*bevel*(.07+.56*sideLight);
    if(detail>0. && !modern) {
      float groove=stroke(rim+.102,.037,pix.x);
      float block=stroke(mod(vPoint.y,.676)-.336,.031,pix.y);
      pier*=1.-detail*(.22*groove+.173*block);
    }
    wall=mix(wall,pier,face);
  }
  if(crossing) {
    float cap=modern?.101:(last?.209:.164);
    float band=stroke(offset,cap*2.,pix.y);
    float underneath=-offset-cap;
    float shade=faceAA(.247*rayLength*incident.y+.067-underneath,pix.y);
    float feather=1.-smoothstep(.0,.26+pix.y,underneath);
    float contact=max(shade*.76,feather*.32)*faceAA(underneath,pix.y);
    wall=mix(wall,min(wall,recess),contact);
    vec3 ledge=modern?rail:mix(material,cut,last?.81:.54);
    float reveal=stroke(offset+.019,.052,pix.y);
    float gloss=stroke(offset-cap+.032,.056,pix.y);
    ledge*=1.-.39*reveal-.12*step(offset,.0);
    ledge+=cut*(.21+.24*sunward)*gloss;
    if(last && !modern && detail>0.) {
      float tooth=stroke(mod(g.q.x,.238)-.119,.109,pix.x);
      ledge*=1.-.27*tooth*detail*stroke(offset+.107,.123,pix.y);
    }
    wall=mix(wall,ledge,band);
  }
  return wall;
}
`
