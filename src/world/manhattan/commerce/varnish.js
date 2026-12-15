import {Vector3} from 'three'
import {riverAir} from '../haze.js'
import {atlas} from '../../borough/atlas.js'
import {opposite} from '../../borough/fronts/opposite.js'
import {plate} from './plate.js'
import {paints} from './lease.js'

const shades=[0xfbe2ca,0xf9cdab,0xd7e4ff,0xf6d9bd,0xefddc3,0xb3c9ed,0xffb795,0xffecd9,
  0xffc698,0xe9ecff,0xfedaae,0xffdfb7,0xffc197,0xffdfbd,0xb8cbeb,0xffdcdb]
const tone=c=>new Vector3(c>>16,c>>8&255,c&255).multiplyScalar(1/255)

// Only this streamed material uses the half-precision occlusion channel as
// an integer. All its indices (including the door flags) fit in 11 bits.
const declarations=/* glsl */`
uniform sampler2D shopSheet, cityPlan;
uniform vec4 cityGrid;
uniform vec3 signInks[16],glassTones[16];

float stroke(float delta,float width,float pixel) {
  return clamp(.5+(.5*width-abs(delta))/pixel,0.,min(1.,width/pixel));
}

vec4 samplePanel(int id,vec2 uv,vec2 gx,vec2 gy) {
  vec2 slot=vec2(id&7,8-(id>>3));
  vec2 size=vec2(.125,1./9.);
  vec2 scale=.9375*size;
  vec2 p=(slot+.03125)*size+clamp(uv,0.,1.)*scale;
  return textureGrad(shopSheet,p,scale*clamp(gx,-.072,.072),scale*clamp(gy,-.072,.072));
}

vec3 reflection(vec3 eye,vec3 n,vec3 p,float shine,float grain) {
  vec3 ray=reflect(-eye,n);
  float west=max(.0,dot(sun,ray));
  float w=west*west;
  vec3 sky=mix(vec3(.55,.41,.56),vec3(.28,.48,.83),smoothstep(.03,.91,ray.y));
  sky+=vec3(.53,.26,.083)*w;
  sky=mix(sky,vec3(.11,.17,.38),night);
  vec3 plane=p+ray*(28./max(.23,dot(ray,n)));
  vec4 block=textureLod(cityPlan,(plane.xz+cityGrid.xy)*cityGrid.zw,0.);
  float roof=block.w*510.-22.;
  float edge=smoothstep(-.84,.54,roof-plane.y);
  float away=max(0.,-dot(n,sun));
  vec3 wall=vec3(.117,.106,.243)+block.rgb*vec3(.22,.23,.27);
  float band=abs(fract(plane.y*.254+grain*.06)-.42);
  float pier=abs(fract(dot(plane.xz,vec2(.339,.295)))-.49);
  float opening=(1.-smoothstep(.197,.32,pier))*(1.-smoothstep(.26,.37,band));
  wall+=block.rgb*vec3(.55,.21,.074)*away*(1.-night);
  wall*=1.-.31*opening;
  wall+=vec3(.16,.09,.03)*smoothstep(.46,.5,band)*(1.-opening);
  vec3 street=mix(sky,wall*(1.-night*.44),edge);
  float stripe=fract(dot(plane.xz,vec2(.079,.136))+.05*grain);
  float stripeLight=smoothstep(.782,.859,stripe)*(1.-smoothstep(.887,.93,stripe));
  street+=vec3(.29,.172,.083)*stripeLight*(1.-smoothstep(-14.,-4.,plane.y));
  street=mix(vec3(.105,.117,.211),street,smoothstep(-25.,-16.,plane.y));
  float flash=w*w*w*w;
  street+=vec3(1.25,.68,.22)*shine*flash*(.32+flash*flash);
  return street;
}

vec3 displayWindow(int id,vec2 uv,vec2 gx,vec2 gy,vec2 pixel,vec3 size,vec3 eye,
                   vec3 N,vec3 glints,float shine,float light,float grit,float dist) {
  int room=id&15, shelf=(id>>4)&31, frame=id>>9;
  vec2 paneSize=max(size.xy,vec2(.125));
  vec3 tint=glassTones[room];
  bool door=frame==1;
  bool domestic=frame==2;
  bool lobby=frame==3;
  vec3 tangent=vec3(N.z,0.,-N.x);
  float cosine=clamp(dot(eye,N),.11,1.);
  float edge=1.-cosine;
  vec2 slope=vec2(dot(eye,tangent),eye.y)/cosine;
  vec2 cell=vec2(fract(uv.x),uv.y);
  float seed=fract(floor(uv.x)*.478+float(room)*.107+float(shelf)*.123);
  // The shop sign can be read from across the street. The view through
  // the glass changes as a passer-by moves along the pavement.
  // All the panes and brass doors of a business share a metre grid. A
  // shelf behind a narrow entry continues at full scale into its windows.
  vec2 roomSize=vec2(4.54+float(room%3)*.36,max(size.z,1.));
  vec2 wall=(vec2(dot(vPoint,tangent),vPoint.y+19.05)-slope*1.37)/roomSize;
  float side=smoothstep(.48,.98,abs(wall.y-.5));
  vec2 wallUV=vec2(fract(wall.x),clamp(wall.y,.01,.99));
  if (fract(floor(wall.x)*.5)>.25) wallUV.x=1.-wallUV.x;
  vec2 backScale=paneSize/roomSize;
  vec3 roomTone=samplePanel(room,wallUV,gx*backScale,gy*backScale).rgb;
  roomTone=mix(roomTone,vec3(.144,.074,.126),side*.85);
  if (shelf<24) {
    vec2 plane=uv-.244*slope/max(vec2(.6),paneSize);
    int tile=shelf;
    int bay=int(mod(floor(plane.x),4.));
    if (bay==1 && !domestic) {
      if (room==1) tile=16;
      else if (room==12) tile=20;
      else if (room==7 && shelf==7) tile=11;
      else if (room==7 || room==13 || room==9) tile=16;
      else if (room==14) tile=22;
      else if (room==6 || room==10 || room==15) tile=18;
      else if (room==5 || room==8) tile=10;
      else if (room==11 || room==4) tile=7;
      else if (room==3) tile=15;
      else tile=31;
    } else if (bay==2 && !domestic) {
      if (room==7 || room==13) tile=31;
      else if (room==3) tile=16;
      else if (room==0 || room==1 || room==12 || room==2) tile=20;
      else tile=9;
    } else if (bay==3 && !domestic) {
      tile=room==14?22:31;
    }
    if (tile<24) {
      vec2 itemUV=vec2(fract(plane.x),plane.y);
      vec2 fit=vec2(1.);
      if (!domestic && tile<22) {
        float size=tile==18?2.06:tile==19?2.54:tile==7?2.13:2.42;
        fit=clamp(paneSize/min(size,min(paneSize.x,paneSize.y)),vec2(1.),vec2(1.93));
        itemUV=(itemUV-vec2(.5,.0))*fit+vec2(.5,.0);
      }
      vec4 item=samplePanel(16+tile,itemUV,gx*fit,gy*fit);
      vec2 extent=min(itemUV,1.-itemUV);
      float inside=smoothstep(.0,.033,min(extent.x,extent.y));
      roomTone=mix(roomTone,item.rgb,item.a*inside);
    }
  }
  float lightness=max(roomTone.r,max(roomTone.g,roomTone.b));
  float hot=smoothstep(.61,.98,lightness);
  float intensity=light*(.78+.23*seed)*(1.+.29*hot);
  vec3 scene=roomTone*(vec3(.096,.131,.271)+tint*intensity);
  scene+=vec3(.021,.016,.041)+vec3(.083,.018,.004)*shine;
  scene*=1.-.34*smoothstep(.69,1.,edge);
  vec3 reflectColor=reflection(eye,N,vPoint,shine,grit);
  float silver=clamp(.42+.43*edge*edge-.237*light,.12,.81);
  silver+=.083*smoothstep(.44,.57,cell.y);
  float streak=fract((uv.x*.6-uv.y*.46)*1.8+grit*.037);
  float swath=smoothstep(.18,.24,streak)*(1.-smoothstep(.41,.46,streak));
  vec3 col=mix(scene,reflectColor,silver+swath*.075);
  col+=vec3(.081,.067,.12)*(grit+.56*swath)*paint+glints*.51;
  col*=1.-.28*smoothstep(.78,.97,uv.y+grit*.023);
  vec2 d=min(cell,1.-cell);
  col*=.67+.33*smoothstep(.0,.089,min(d.x,d.y));
  vec3 metal=mix(vec3(.104,.074,.139),vec3(.34,.225,.18),shine);
  vec3 line=mix(vec3(.39,.228,.145),vec3(.98,.61,.313),shine);
  float post=stroke(d.x,door?.117:domestic?.085:.039,pixel.x);
  float joints=stroke(d.y,door?.05:.031,pixel.y);
  float rail=door?.91:lobby?.83:domestic?.57:.817;
  float bar=stroke(cell.y-rail,door?.037:.025,pixel.y);
  if (domestic) bar=max(bar,stroke(cell.x-.5,.026,pixel.x));
  if (door) {
    col=mix(col,metal*.81,1.-smoothstep(.052,.059,cell.y));
    bar=max(bar,stroke(cell.y-.401,.033,pixel.y));
  } else if (!domestic) {
    float top=smoothstep(rail-.008,rail+.008,cell.y);
    col=mix(col,col.bgr*vec3(.69,.93,1.07),.46*top);
    float brace=stroke(fract(cell.x*3.)-.5,.037,pixel.x*3.);
    bar=max(bar,brace*top);
  }
  col=mix(col,metal,max(max(post,joints),bar));
  float bevel=stroke(cell.x-(door?.057:.021),.007,pixel.x);
  bevel=max(bevel,stroke(cell.y-(rail+.011),.006,pixel.y));
  return mix(col,line,bevel*.84);
}
`

const finish=/* glsl */`
{
  int code=int(grip+.5)-1;
  vec2 uv=vCard;
  vec2 gx=dFdx(uv), gy=dFdy(uv);
  vec2 pixel=max(vec2(.0001),abs(gx)+abs(gy));
  vec2 edgeUV=min(uv,1.-uv);
  float grit=(b.b-.5)*.86+(s.g-.5)*.71+(b.r-.5)*.38;
  float shine=solid*bright;
  lit/=max(1.,grip);
  if (k==1) {
    vec2 u=abs(uv-.5);
    float d=max(max(u.x,u.y),.7071068*(u.x+u.y));
    float edge=max(u.x,u.y);
    if (d>.5 && edge<.453) discard;
    vec2 emblem=vec2(float(code%4),3.-float(code/4))+uv;
    vec2 scale=vec2(1./32.,1./36.);
    vec2 point=vec2(.75,1./3.)+emblem*scale;
    float line=textureGrad(shopSheet,point,gx*scale,gy*scale).a;
    float rim=stroke(d-.447,.023,max(pixel.x,pixel.y));
    float tone=dot(base,vec3(.25,.63,.12));
    vec3 pigment=tone>.58?vec3(.26,.087,.147):vec3(1.,.783,.484);
    vec3 icon=pigment*(irradiance+sunColor*brightness+.294+night*(glow>.0?.851:.21));
    lit=mix(lit*(1.15-d*.71),icon,max(rim,smoothstep(.13,.89,line)));
    lit=mix(lit,vec3(.31,.213,.192)*(irradiance+sunColor*brightness+.18),step(.466,edge));
    lit+=vec3(.41,.27,.13)*stroke(edge-.482,.013,max(pixel.x,pixel.y));
  } else if (k==8) {
    lit=displayWindow(code,uv,gx,gy,pixel,vTint*8.,eye,N,glints,shine,glow,grit,dist);
  } else if (k==3) {
    int label=code%96, slot=label%32;
    vec3 pigment=signInks[code/96];
    vec2 offset=vec2(slot%4,7-slot/4);
    vec2 size=vec2(.25,1./24.);
    vec2 point=(offset+vec2(clamp(uv.x,.012,.988),uv.y))*size;
    vec2 ddx=clamp(gx,-.138,.138)*size, ddy=clamp(gy,-.138,.138)*size;
    float letter=textureGrad(shopSheet,point,ddx,ddy)[label/32];
    float shade=textureGrad(shopSheet,point+size*vec2(-.004,.037),ddx,ddy)[label/32];
    float trim=stroke(edgeUV.y-.054,.019,pixel.y);
    float wing=max(stroke(uv.y-.49,.026,pixel.y),stroke(uv.y-.57,.008,pixel.y));
    trim=max(trim,wing*smoothstep(.006,.035,-edgeUV.x));
    float lamp=glow>.0?.37+.68*night:0.;
    float soil=grit*.4+smoothstep(.05,.39,uv.y)*.14;
    vec3 ground=lit*(.86+soil*paint);
    vec3 text=pigment*(irradiance+vec3(.17,.114,.054)+sunColor*brightness+lamp);
    text*=1.+grit*.12*paint;
    ground=mix(ground,text,.58*trim);
    ground*=1.-.51*shade;
    lit=mix(ground,text,letter);
  } else if (k==9) {
    float fold=abs(fract(uv.x)-.5);
    float stripe=1.-smoothstep(.128,.14+pixel.x,fold);
    if ((code&1)==1) {
      vec3 pale=vec3(1.,.836,.656)*(irradiance+brightness*sunColor);
      lit=mix(lit,pale,stripe*.85);
    }
    float selvedge=stroke(uv.y-.14,.053,pixel.y);
    lit*=.9+.10*fold+.15*smoothstep(.02,.35,uv.y)+grit*.18;
    lit+=vec3(.29,.215,.158)*selvedge;
    if ((code&2)==2) {
      float cusp=.087+.31*fold*fold;
      if(uv.y<cusp) discard;
    }
  } else if (k==14) {
    vec2 bulb=vec2(fract(uv.x)-.5,uv.y-.5);
    float d=length(bulb*vec2(.63,1.));
    float shine=1.-smoothstep(.092,.125+pixel.y,d);
    float line=stroke(edgeUV.y-.09,.047,pixel.y);
    lit+=vec3(.56,.35,.21)*line;
    lit+=vec3(1.,.6,.21)*(.09*(1.-smoothstep(.08,.47,d))+shine*(1.26+.81*night));
  } else if (k==5 || k==4) {
    float dust=(b.g-.5)*1.12+(s.b-.5)*.72;
    float bottom=1.-smoothstep(.0,.42,uv.y+dust*.178);
    float y=uv.y*(k==5?33.:17.);
    float roll=fract(y);
    float aa=pixel.y*(k==5?33.:17.);
    float groove=stroke(roll-.14,.24,aa);
    float lip=stroke(roll-.39,.114,aa);
    float band=1.-smoothstep(.2,.57,aa);
    if (k==4) band*=step(.61,uv.y)*step(uv.y,.85)*step(.18,edgeUV.x);
    lit*=.84-.24*bottom+.26*dust-.37*groove*band+.21*lip*band;
    lit+=vec3(.143,.032,.023)*smoothstep(.07,.34,dust)*bottom;
    lit*=.68+.32*smoothstep(.0,.09,min(edgeUV.x,edgeUV.y));
  } else if(k==6) {
    vec2 q=vec2(fract(uv.x),uv.y);
    vec2 edge=min(q,1.-q);
    vec2 width=vec2(.12,.215);
    float bevel=stroke(edge.x-width.x,.025,pixel.x)*step(width.y,edge.y);
    bevel=max(bevel,stroke(edge.y-width.y,.081,pixel.y)*step(width.x,edge.x));
    lit*=.65+.3*smoothstep(.0,.07,min(edge.x,edge.y));
    lit*=1.+.28*bevel*sign(.67-q.y);
    lit+=vec3(.14,.059,.044)*bevel;
  } else if(k==11) {
    vec4 placard=samplePanel(40+code,uv,gx,gy);
    lit=placard.rgb*(irradiance+sunColor*brightness+.21)*(1.+.21*grit);
  } else if(k==2) {
    int count=code>99?3:code>9?2:1;
    float pen=uv.x*float(count);
    int place=count-1-min(count-1,int(pen));
    int digit=code/(place==2?100:place==1?10:1)%10;
    vec2 cell=vec2((float(digit%5)+fract(pen))*.2,(1.-float(digit/5)+uv.y)*.5);
    vec2 point=vec2(.875,1./3.)+vec2(.125,1./9.)*cell;
    vec2 scale=vec2(float(count)/40.,1./18.);
    float gilt=textureGrad(shopSheet,point,gx*scale,gy*scale).a;
    lit=mix(lit,vec3(1.,.79,.49)*(irradiance+sunColor*brightness+.39),gilt);
  } else if(k==13) {
    vec2 pane=vec2(uv.x-.5,uv.y*.5);
    float r=length(pane), a=atan(pane.y,pane.x);
    float rib=abs(fract(a*2.864789)-.5)*r;
    float aa=max(pixel.x,pixel.y*.5);
    float arch=stroke(r-.44,.022,aa);
    float spokes=stroke(rib,.027,aa*2.85);
    float shade=smoothstep(.434,.449,r);
    lit=mix(vec3(.128,.183,.255)+vec3(.5,.23,.05)*(1.-r*2.),lit,shade);
    lit=mix(lit,vec3(.78,.563,.284)*(irradiance+.34+shine),max(arch,spokes*(1.-shade)));
  }
}
`

export function commerceMaterial(ctx) {
  const city=atlas(ctx,opposite)
  return ctx.material({
    name:'Shops by the river',
    uniforms:{
      shopSheet:{value:atlas(ctx,plate)},cityPlan:{value:city.map},cityGrid:{value:city.grid},
      signInks:{value:paints.map(([,c])=>tone(c))},glassTones:{value:shades.map(tone)}
    },
    aerial:riverAir+declarations,finish
  })
}
