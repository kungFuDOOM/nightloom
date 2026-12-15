import { ShaderMaterial, Vector4 } from 'three'
import { aerial } from '../../../render/aerial.js'
import { panes } from './panes.js'
import { asphalt } from './streets.js'
import { openings } from './openings.js'
import { perspective } from './perspective.js'

const vertexShader=/* glsl */`
  attribute vec3 surface;
  varying vec3 tint, wall, spec, point;
  varying vec2 face, bay;
  void main(){
    tint=color;
    spec=vec3(surface.x,surface.y/8192.,surface.x>.5?surface.z:surface.z/1024.);
    point=position;
    wall=normal;
    face=uv;
    vec2 size=vec2(mod(surface.z,100.),floor(surface.z*.01+.001));
    bay=(uv*size+floor(spec.y*vec2(243.,173.)))/vec2(24.,32.);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`

const fragmentShader=/* glsl */`
  uniform highp sampler2DArray plates;
  uniform sampler2D asphalt;
  #ifdef SHOPS
    uniform sampler2D signs;
    uniform vec4 shopReturns[12];
  #endif
  #ifdef BRUSH
    uniform sampler2D strokeSheet;
  #endif
  uniform float time, night, paint;
  uniform vec3 sun;
  varying vec3 tint, wall, spec, point;
  varying vec2 face, bay;
  ${aerial}
  ${openings}
  ${perspective}
  #ifdef BOROUGH
    // Beyond the ends of the traffic routes, a few strokes of light
    // follow each lane. They read through the deep, shaded street cuts
    // from the tops of the towers.
    vec3 traffic(vec2 p,vec2 street,float lane){
      float side=sign(street.x);
      float h=fract(sin(floor((p.x-street.x)*.05+.1)*2.7634+side*1.91)*9131.32);
      float lateral=abs(street.x)-lane;
      float along=side*p.y+time*(8.8+7.*h)+433.*h;
      float loop=63.+91.*h;
      float s=mod(along,loop)-loop*.5;
      if(h>.54 && s>5.)s-=9.;
      float across=abs(lateral), dist=abs(s);
      vec2 px=min(vec2(2.66),fwidth(p));
      float body=(1.-smoothstep(.8,1.11+px.x,across))*(1.-smoothstep(2.,2.29+px.y,dist));
      float lamps=1.-smoothstep(.18,.44+px.y,abs(dist-2.34));
      lamps*=1.-smoothstep(.21,.53+px.x,abs(across-.68));
      float shine=1.-smoothstep(0.,1.1+px.x,abs(across-.61));
      shine*=1.-smoothstep(.31,6.9,abs(dist-2.74));
      vec3 dye=mix(vec3(-.039,-.031,.039),vec3(.34,.201,.051),h);
      vec3 beam=s<0.?vec3(1.57,1.22,.74):vec3(1.73,.19,.14);
      return dye*body+beam*(lamps+.24*shine)*(.72+.34*night);
    }
  #endif
  vec3 skylineHaze(vec3 color,vec3 p){
    #ifdef BOROUGH
      return dissolve(color,p);
    #else
      return color;
    #endif
  }
  void main(){
    float kind=spec.x, seed=spec.y;
    #ifdef SHOPS
      if(kind< -3.5){
        vec3 print=texture2D(signs,face).rgb;
        vec3 color=print*vec3(.85,.76,.96)*seed;
        color+=vec3(.06,.035,.075)*(1.-night*.56);
        color+=vec3(.24,.11,.057)*smoothstep(.64,.89,print.r)*seed;
        gl_FragColor=vec4(air(color,point),1.);
        return;
      }
    #endif
    if(kind< -2.5){
      vec2 p=point.xz;
      float shift=clamp((-p.y+13.)/55.,0.,1.)*3.+clamp((-p.y-67.)/43.,0.,1.)*4.;
      vec2 road=(p+vec2(29.,-35.+shift))/vec2(82.,74.)+.5;
      vec3 mask=texture2D(asphalt,road).rgb;
      vec3 gray=vec3(.038,.033,.096)+mask.r*vec3(.39,.395,.52);
      gray+=vec3(.34,.24,.07)*mask.g;
      gray*=1.-night*.41;
      #ifdef BOROUGH
        vec2 street=(fract(road)-.5)*vec2(82.,74.);
        float beyond=smoothstep(0.,32.,max(abs(p.x-12.)-1090.,p.y-1350.));
        vec3 lamps=traffic(p,street,3.07)+traffic(p.yx,street.yx,2.37);
        float crosswalk=1.-smoothstep(.0,2.6,length(abs(street)-vec2(9.81,6.92)));
        vec2 line=abs(street)-vec2(9.69,6.92);
        vec2 lengthwise=abs(abs(street.yx)-vec2(23.,25.));
        float glow=1.-smoothstep(.3,3.75,min(length(vec2(line.x,lengthwise.x)),length(vec2(line.y,lengthwise.y))));
        float bulbs=glow*glow+.67*crosswalk;
        gray+=beyond*lamps+bulbs*vec3(1.28,.53,.162)*(.53+.61*night);
        vec3 view=skylineHaze(air(gray,point),point);
        float glint=1.-smoothstep(820.,2500.,length(cameraPosition-point));
        view+=(.23+.17*night)*glint*(beyond*lamps+vec3(.98,.25,.104)*bulbs);
        // Keep canyon floors close to the value of the shaded walls,
        // with brief warm flecks following the carriageways.
        float towerHeight=smoothstep(79.,301.,cameraPosition.y);
        float dist=length(cameraPosition-point);
        float build=.97*paint*towerHeight*smoothstep(673.,1209.,dist)*(1.-smoothstep(2150.,4020.,dist));
        float darkness=.71-.31*night;
        vec3 brick=vec3(.083,.039,.118)*(.88-.57*night);
        vec3 between=gray*vec3(.38,.39,.62)+brick;
        float run=smoothstep(.39,.92,mask.r);
        view=mix(view,mix(between,view*vec3(.854,.714,.909),.36)*(.89+.18*run),build*darkness);
        view+=build*vec3(.26,.074,.023)*bulbs+build*.414*lamps;
        gl_FragColor=vec4(view,1.);
        return;
      #endif
      gl_FragColor=vec4(skylineHaze(air(gray,point),point),1.);
      return;
    }
    float d=length(point.xz);
    float reach=length(point-cameraPosition);
    float close=1.-smoothstep(90.,381.,reach);
    #ifdef BOROUGH
      float farMask=smoothstep(331.,815.,reach)*(1.-smoothstep(850.,2650.,reach));
    #else
      float farMask=smoothstep(265.,570.,reach)*(1.-smoothstep(1150.,1560.,reach));
    #endif
    float sky=smoothstep(-.01,.165,point.y/d);
    float clear=smoothstep(-14.,23.,point.y);
    float bright=max(0.,dot(wall,sun));
    float salt=fract(seed*17.919);
    float brass=smoothstep(.47,.86,salt);
    float rise=smoothstep(3.,77.,point.y);
    // Project a broken silhouette onto the west faces. Sunshine moves from
    // isolated shards near the street into broad strokes on the higher roofs.
    float ledge=floor(face.x*3.3+salt);
    float height=point.y-5.1*ledge-6.*face.x;
    float cut=seed*seed*88.+11.-seed*15.;
    float warm=smoothstep(cut-1.,cut+3.,height)*(.42+.57*rise);
    float shaft=bright*(.09+.14*clear+1.25*warm)*(.22+.85*brass);
    shaft+=max(0.,wall.y)*(.13+.36*rise);
    vec3 ambient=tint*vec3(.39,.44,.654)+vec3(.006,.015,.069);
    ambient*=.68+.30*clear+.16*sky+.09*wall.x;
    ambient=mix(ambient,ambient*vec3(.42,.51,.77)+vec3(.009,.021,.066),night);
    vec3 pink=tint*vec3(1.16,1.,.68)+vec3(.362,.119,.092);
    vec3 lit=mix(ambient,pink,min(1.,shaft)*(1.-night));
    vec3 raw=tint*(.54+.43*bright)*mix(1.,.42,night);
    vec3 base=mix(raw,lit,paint);
    // The ink and the colour plates have different grain directions.
    // Anchor the brushwork to each facade in metres through the swing.
    vec3 pigment=vec3(0.);
    #ifdef BRUSH
      vec2 page=abs(wall.y)>.73?point.xz:vec2(dot(point.xz,vec2(wall.z,-wall.x)),point.y);
      vec4 drag=texture2D(strokeSheet,page*vec2(.047,.064))-.5;
      pigment=paint*(.26+.34*close)*
        ((.65*drag.r+.33*drag.g+.2*drag.a)*(base+.094)+vec3(.123,.038,-.18)*drag.b);
      #ifdef BOROUGH
        vec2 local=texture2D(strokeSheet,point.xz/vec2(2180.,1810.)+vec2(.291,.212)).ra-.5;
        pigment+=paint*(local.x*vec3(.37,-.071,-.099)+local.y*(.356*base+.074));
      #endif
      base+=pigment;
    #endif
    if(spec.z< -2.5){
      vec2 curb=abs(face-.5)*2.;
      float lane=max(curb.x,curb.y);
      base*=.46+.51*smoothstep(.85,.957,lane);
    }else if(spec.z< -1.5){
      float timber=face.x*31.;
      float hoop=abs(fract(face.y*4.+.5)-.5);
      float iron=1.-smoothstep(.03,.055+fwidth(face.y)*1.8,hoop);
      float board=fract(floor(timber)*.614)-.5;
      base*=1.-.57*iron+.31*board*(1.-smoothstep(.36,.89,fwidth(timber)));
    }else if(spec.z<0.){
      vec2 dist=min(face,1.-face);
      float tar=mix(point.x,point.z,step(.5,seed))*.62+.1*seed;
      float seam=abs(fract(tar)-.5);
      float grain=1.-smoothstep(.062,.44,fwidth(tar));
      float stroke=(1.-smoothstep(.005,.063,seam))*grain;
      float contact=smoothstep(.0,.091,min(dist.x,dist.y));
      base*=.61+.35*contact+.09*seed-.26*stroke;
      base+=vec3(.12,.018,.03)*smoothstep(.426,.487,seam)*grain*paint*clear;
      #ifdef WINDOWS
        if(close>.0){
          vec2 tarUV=(vec2(2.+step(.5,seed),0.)+.006+.988*face)*vec2(.25,.5);
          base*=mix(vec3(1.),texture2D(washes,tarUV).rgb+.04,close*paint);
        }
      #endif
    }
    float panes=.26;
    if(kind>.5){
      vec4 mask=texture(plates,vec3(bay,kind-1.));
      panes=clamp(.139+mask.g*1.34,.0,1.);
      float office=step(4.5,kind)*(1.-step(7.5,kind));
      vec2 pixel=max(vec2(.0001),fwidth(face));
      float side=min(face.x,1.-face.x);
      float contour=1.-smoothstep(.09,1.12,side/pixel.x);
      float rim=1.-smoothstep(.05,1.20,(1.-face.y)/pixel.y);
      // Multisampling may put the pixel centre outside a very thin face.
      // Clamp the extrapolated coordinates before taking powers.
      float corner=clamp(mix(face.x,1.-face.x,step(0.,wall.x+wall.z)),0.,1.);
      float rimlight=pow(corner,4.)*(.13+.53*sky);
      float reflected=smoothstep(8.,90.,height+54.*seed-14.);
      // Reflected sky and lit rooms read as different colours even through
      // the smallest mips. The bright side catches the last salmon light.
      vec3 skyglass=mix(vec3(.17,.26,.47),vec3(.45,.44,.76),reflected);
      skyglass+=vec3(1.45,.52,.11)*bright*(.08+.94*reflected+.21*seed)*(.22+.82*brass);
      float jade=clamp((tint.g-tint.r)*4.1,0.,1.);
      skyglass+=jade*vec3(-.068,.21,.057)*(1.-bright)*(.4+.66*reflected);
      skyglass+=vec3(.17,.14,.32)*pow(clamp(face.y,0.,1.),4.)*(1.-night);
      skyglass+=paint*office*vec3(.43,.14,.18)*rimlight;
      skyglass=mix(skyglass,vec3(.08,.15,.31)+vec3(.08,.09,.11)*sky,night);
      base*=mask.r*1.55;
      base+=mask.g*skyglass;
      float blueHour=.57+.39*night;
      vec2 rooms=mix(mask.ba*mask.ba,mask.ba,blueHour);
      vec3 bulb=mix(vec3(1.29,.59,.41),vec3(1.25,.957,.67),salt);
      vec3 cool=mix(vec3(.21,.83,.94),vec3(.98,.61,1.03),seed);
      float dim=1.-.42*bright*warm*(1.-night);
      base+=dim*(bulb*rooms.x+cool*rooms.y)*(.83+.44*night+.41*farMask);
      #ifdef BOROUGH
        // Office suites and the occasional glazed mechanical floor
        // illuminate a much larger area than a single apartment light.
        vec2 suites=texture(plates,vec3(bay*vec2(.34,.49),kind-1.)).ba;
        float occupied=smoothstep(465.,1120.,reach);
        float band=.77*step(.74,salt)*smoothstep(.89,.97,face.y);
        float window=occupied*(.17+.94*night)*(.42+.56*office+.53*brass);
        vec3 marquee=mix(bulb,cool,step(.46,seed));
        base+=window*(bulb*suites.x+cool*suites.y+band*mask.g*marquee);
        // In the long view the setting sun catches only part of one
        // face at a time. The edges of the reflection break at each bay.
        float heightTint=smoothstep(18.,193.,point.y);
        float facing=smoothstep(.42,.94,bright);
        float oxide=fract(seed*5.675+.26);
        float pane=smoothstep(.21,.82,mask.g);
        float streak=face.y-.33*corner+.48*(oxide-.4)+.084*suites.y;
        float slash=smoothstep(.29,.32,streak)*(1.-smoothstep(.38,.69,streak));
        vec3 patina=mix(vec3(.26,.78,.99),vec3(1.21,.29,.34),smoothstep(.23,.52,oxide));
        float crown=heightTint*(.058+.33*rimlight);
        float glasslight=paint*occupied*farMask*heightTint;
        base+=glasslight*(.76*patina*rooms.y+.36*marquee*suites.x);
        float bounce=.87*office+.17;
        base+=glasslight*(1.-night)*(
          vec3(1.26,.77,.52)*facing*(.46+brass)*(.225+.66*mask.g)*(.47*slash+crown)+
          patina*bounce*(.12+.36*slash+.25*pane)*(.44+.87*brass));
      #endif
      // Finer mullions and a shadow under the sill. Fade both before
      // they fall below the pixel spacing of the plate.
      vec2 lattice=bay*vec2(24.,32.);
      vec2 line=abs(fract(lattice+vec2(.49,.53))-.5);
      vec2 span=max(vec2(.001),fwidth(lattice));
      vec2 ink=(1.-smoothstep(vec2(.007),vec2(.018)+span*.53,line))*
        (1.-smoothstep(vec2(.039),vec2(.21),span));
      float thin=.27+.3*office;
      float under=1.-smoothstep(.0,.19,1.-fract(lattice.y));
      base*=1.-paint*(thin*ink.x+.32*ink.y+.21*under*close);
      base+=pigment*(.31+.46*office);
      float drip=(.05+.44*brass)*smoothstep(.62,.98,face.y)*close;
      base+=vec3(.17,.125,.074)*brass*drip*paint;
      vec3 copper=mix(vec3(.89,.317,.25),vec3(.68,.13,.26),night);
      // Warm reflected light spilling around the corner, broken into
      // little parallel dabs by the mullions.
      float shine=.16+.51*bright+.32*brass;
      float stepLight=.24+.76*smoothstep(.41,.88,face.y);
      vec3 glint=vec3(1.38,.372,.24)*(.49+.51*mask.r);
      base+=glint*(.23*rimlight+(.22+brass*.37)*pow(corner,16.))*shine
        *stepLight*clear*paint*(1.-night);
      float edge=.55*rim+.61*contour*corner+.21*rimlight;
      base+=copper*edge*(.19+.18*clear+.6*sky)*paint;
      base*=1.-.42*paint*(1.-corner)*contour;
      #ifdef BOROUGH
        // Minified blinds can put two runs of offices into the same
        // sample. Roll off that overlap without losing the lamp hue.
        float peak=max(max(base.r,base.g),base.b);
        float flare=max(0.,peak-.64);
        float shoulder=.64+flare/(1.+1.8*flare);
        float falloff=night*smoothstep(476.,1120.,reach);
        base*=mix(1.,min(1.,shoulder/max(.01,peak)),falloff);
      #endif
      #ifdef WINDOWS
        if(kind<3.5 && reach<174.){
          vec3 finish=opening(lattice,kind,seed,lit+pigment,face,point.y,paint,night);
          base=mix(base,finish,(1.-smoothstep(71.,174.,reach))*paint);
        }
      #endif
      #ifdef SHOPS
        // The shop turns the corner onto an alley. Use the same detailed
        // grilles and workshop glass to carry that finish up both sides.
        if(kind>10.5 && reach<181.){
          int i=int(fract(seed+floor(lattice.x)*.6213)*12.);
          vec4 rect=shopReturns[i];
          vec2 dims=i<6?vec2(.83,.77):vec2(.88,.58);
          vec2 q=(fract(lattice)-vec2(.5,i<6?.417:.49))/dims+.5;
          vec2 p=mix(rect.xy,rect.zw,clamp(q,0.,1.));
          vec2 delta=(rect.zw-rect.xy)/dims;
          vec3 card=textureGrad(signs,p,dFdx(lattice)*delta,dFdy(lattice)*delta).rgb;
          vec2 border=min(q,1.-q);
          float cut=min(border.x,border.y);
          vec3 outcolor=(lit+pigment)*(.52+.45*smoothstep(-.066,-.017,-cut));
          card*=i<6?vec3(.59,.52,.74):vec3(.84,.79,.91);
          outcolor=mix(outcolor,card+.038,smoothstep(.0,.028,cut));
          base=mix(base,outcolor,1.-smoothstep(95.,181.,reach));
        }
      #endif
    }
    if(kind<-.5){
      float flash=kind< -1.5?.29+.71*pow(max(0.,cos(time*3.7+seed*31.)),4.):1.;
      base=tint*spec.z*flash*(.8+.26*night);
    }
    vec3 city=air(base,point);
    // Sky picks up the pink of the sun on the top floors while the lower
    // storeys sit in a quieter blue. Keep a thin wash over the foreground.
    #ifdef BOROUGH
      vec3 corridor=city;
      float highAir=smoothstep(23.,299.,cameraPosition.y);
      float relief=farMask*(.095+.138*rise+.076*sky)*(1.-highAir*.55);
      city=skylineHaze(city,point);
      city+=vec3(.062,.012,-.022)*rise*farMask*(1.-night)*paint;
      relief+=smoothstep(831.,2110.,reach)*(.137+.078*rise+.083*night);
      // The roofs above the low mist have much sharper silhouettes.
      // Give the shadow planes one continuous cool wash, broken by
      // light from the opposite windows. Clear the tall spires first.
      float summit=highAir*(1.-smoothstep(1660.,2840.,reach))*paint;
      float clearSky=smoothstep(59.,244.,point.y);
      float veil=summit*(.36+.64*clearSky);
      relief+=veil*(.153+.148*min(1.,shaft));
      city*=1.-veil*vec3(.26,.17,.069)*(1.-night);
      city+=summit*vec3(.103,.036,.006)*shaft*(1.-night);
      base+=sky*min(1.,shaft)*summit*vec3(.285,.09,.017)*(1.-night);
      float glint=paint*(1.-night)*summit*smoothstep(82.,272.,point.y);
      vec3 tintLine=mix(vec3(.047,.158,.228),vec3(.237,.054,.104),smoothstep(.12,.88,salt));
      city+=glint*(tintLine*.66+vec3(.154,.107,.051)*min(1.,shaft));
      city+=glint*smoothstep(.66,.96,brass)*vec3(.134,.042,.033);

      float highCity=highAir*paint;
      float fade=smoothstep(368.,873.,reach)*(1.-smoothstep(1670.,3580.,reach));
      float day=highCity*(1.-night);
      float prism=fract(seed*24.713);
      float sector=.39+.6*prism;
      float raking=smoothstep(.126,.81,bright);
      float hue=smoothstep(.25,.86,fract(.488*prism+salt));
      // Long casting shadows near the bases. Carry the cold air between
      // the opaque masses, save tiny spots of orange light at roof level.
      float floorShade=smoothstep(-12.,135.,point.y);
      float strip=smoothstep(9.,107.,point.y-19.*sin(point.z*.0092)-41.*sin(point.x*.0057));
      float highShift=day*fade*.857;
      vec3 deep=mix(vec3(.008,.052,.103),vec3(.202,.118,.203),floorShade);
      float blue=sector*(1.-raking*min(1.,shaft))*(1.-.56*strip);
      vec3 steel=mix(vec3(.039,.081,.217),vec3(.149,.036,.181),hue);
      float cityGap=.18+.77*blue+.14*(1.-floorShade);
      city=mix(city,mix(steel,deep,.44),cityGap*highShift*.66);
      base*=1.-vec3(.46,.27,.155)*blue*highShift;
      float dawn=.92*day*fade;
      float toplight=step(.5,kind)*raking*min(1.,shaft)*rise*(.24+.91*brass);
      float p=clamp(face.y,0.,1.);
      float pickUp=smoothstep(.25,.91,prism);
      float sunsetPoint=smoothstep(.7,.993,p)*(.21+.86*prism);
      float rimCut=(1.-smoothstep(.002,.064,min(face.x,1.-face.x)));
      float flicker=.3+.68*min(1.,base.r);
      vec3 amber=mix(vec3(.82,.16,.055),vec3(1.1,.44,.101),salt);
      city+=dawn*amber*toplight*(.13+.55*sunsetPoint+.64*rimCut)*flicker*(.45+.86*panes);
      float paneTick=step(4.5,kind)*(1.-step(7.5,kind))*pickUp;
      float patches=smoothstep(.55,.86,face.y-.24*face.x+.103*salt);
      vec3 aqua=mix(vec3(.0,.224,.37),vec3(.11,.46,.38),hue);
      city+=paneTick*patches*(1.-raking)*dawn*(.17+.43*sunsetPoint)*aqua*panes;

      // Four-storey runs of glass. A neighbouring roof cuts a stepped
      // piece out of the reflection. Small, hot ledges stay visible.
      float tower=step(.5,kind)*day*fade*smoothstep(815.,1480.,reach);
      vec2 rhythm=bay*vec2(6.,9.);
      float group=fract(floor(rhythm.y+.2*salt)*.41643+seed);
      float stairs=.23*floor(face.x*(6.-prism*4.2));
      float shard=smoothstep(.15,.46,p-.46*stairs+.28*salt-.18*group);
      float signShadow=1.-smoothstep(.034,.071,abs(fract(rhythm.x*2.6)-.5));
      float gap=step(.4,salt)*step(2.5,kind)*(.52+.39*brass)*signShadow;
      float bands=group*.42+step(.69,group)*.39+step(.93,group)*.58;
      float coarse=smoothstep(.28,1.16,fwidth(rhythm.y));
      bands=mix(bands,.46,coarse);
      vec3 cold=vec3(.274,.259,.419)+vec3(.18,.041,.09)*brass;
      float weight=tower*.83;
      float cover=raking*(.52+.47*shaft);
      float wallShade=clamp((1.-shard)*.56+.14*(1.-panes)+.092*gap+.24*(1.-group),.0,.77);
      float draw=weight*cover;
      base*=1.-wallShade*.87*draw;
      city=mix(city,cold,.54*draw*wallShade);
      float litEdge=sunsetPoint*rimCut*.57;
      vec3 flame=mix(vec3(1.12,.53,.12),vec3(.78,.09,.16),hue);
      vec3 hit=flame*max(0.,bands-.62)*shard*(.81+panes)*(.83-.49*bright);
      city+=weight*(hit*.67+flame*litEdge)*step(.45,brass);
      city+=weight*(1.-raking)*(.25+panes)*max(.0,bands-.79)*mix(vec3(.44,.09,.08),vec3(.0,.29,.38),prism);
      if(kind<-.5)relief=.37;
      vec3 dusk=mix(base,city,.57+(.43-relief)*paint);
      // Carry the last rows of apartments through the colder fields
      // of industry. Let the light wash out by neighbourhood.
      float cityEdge=max(abs(point.x-12.)-944.,point.z-1216.);
      float lampsFade=1.-smoothstep(118.,996.,cityEdge+71.*sin(point.x*.011)+59.*sin(point.z*.009));
      float layer=highCity*lampsFade;
      float shadeLift=1.-smoothstep(74.,212.,point.y);
      vec3 blueFill=mix(vec3(.046,.093,.21),vec3(.012,.042,.123),night);
      corridor+=blueFill*shadeLift*(.41+prism*.36);
      dusk=mix(dusk,corridor,.391*layer*(1.-night)*(.37+.63*shadeLift));
      dusk*=1.-night*layer*mix(vec3(.101,.129,.123),vec3(.218,.19,.163),shadeLift);
      if(kind>.5){
        vec2 glowTrack=texture(plates,vec3(bay*vec2(.58,.67),kind-1.)).ba;
        vec2 area=max(vec2(.01),fwidth(bay)*vec2(24.,32.));
        float off=1.-smoothstep(.75,1.72,max(area.x*.39,area.y*.66));
        vec3 lampTone=mix(vec3(1.87,.54,.193),vec3(1.74,1.24,.63),salt);
        vec3 glintTone=mix(vec3(.26,.74,1.22),vec3(1.,.759,1.09),seed);
        vec2 dots=glowTrack*(.87+1.34*glowTrack);
        vec3 glowMask=lampTone*dots.x+glintTone*dots.y;
        dusk+=glowMask*off*(.29+.08*night)*layer*(.31+.69*shadeLift);
      }


      // A few of the upper walls get a broad impression of the hot sky.
      float skyline=day*(1.-smoothstep(2020.,3520.,reach))*smoothstep(38.,163.,point.y);
      float broad=clamp(min(face.x,1.-face.x)*5.,0.,1.);
      float blade=smoothstep(.239,.92,bright);
      float hueBand=.42+.58*sin(14.*prism+salt);
      float bristle=smoothstep(.68,.81,face.y+.064*hueBand+.026*group);
      float glimmer=1.-smoothstep(.029,.084,abs(.716+.183*brass-face.y-.122*face.x));
      float orange=blade*min(1.,shaft)*(.29+.71*brass);
      float heat=(.331+.524*panes+.26*broad+.69*bristle+.51*glimmer)*(.62+.57*group+.136*shard);
      dusk+=1.07*skyline*heat*orange*vec3(.33,.119,.028);
      float coldWall=skyline*(1.-raking)*(.29+.71*pickUp);
      dusk*=1.-coldWall*vec3(.139,.045,.018);
      dusk+=coldWall*(.26+.39*bristle+.22*glimmer)*panes*vec3(.028,.054,.166);
      float sail=day*smoothstep(1250.,2160.,reach)*(1.-smoothstep(2280.,3490.,reach));
      float hitRoof=max(0.,wall.y)*smoothstep(.21,.77,brass);
      dusk+=sail*vec3(.38,.125,.036)*(.31+.75*panes)*(.48*hitRoof+.69*orange)*(.7+.6*group);
      dusk-=sail*(1.-raking)*vec3(.028,.009,.019);
      float hotel=day*smoothstep(604.,1474.,reach)*(1.-smoothstep(1474.,3200.,reach));
      dusk+=.57*hotel*max(0.,group-.61)*mix(vec3(1.42,.228,.08),vec3(.11,.56,1.),pickUp)
        *panes*step(.5,kind)*smoothstep(.45,.81,face.y)*(.48+.52*brass);
      // Window light catches in the warehouse panes along the shore.
      float factory=(1.13-.42*night)*highCity*smoothstep(935.,1660.,reach)*(1.-smoothstep(2210.,3480.,reach));
      float wharf=factory*(1.-smoothstep(61.,175.,point.y));
      if(kind>.5 && wharf>.01){
        vec2 homes=texture(plates,vec3(bay*vec2(.31,.42),kind-1.)).ba;
        vec2 spark=homes*(.34+1.21*homes);
        vec3 desk=mix(vec3(1.65,.57,.171),vec3(1.37,.84,.393),prism);
        vec3 tv=mix(vec3(.224,.613,.963),vec3(.625,.623,.89),salt);
        dusk+=wharf*(desk*spark.x+tv*spark.y)*(.49+.24*night);
      }
      float sailLight=step(.5,kind)*wharf*(.46*brass+.21*panes+.39*bristle)*(1.-night);
      dusk+=sailLight*(.052+.181*shard)*vec3(.574,.29,.236)*(.45+pickUp);
      gl_FragColor=vec4(clamp(dusk,0.,2.36),1.);
    #else
      float relief=farMask*(.092+.243*rise+.076*sky);
      vec3 blush=vec3(.078,.006,-.056)*sky*(1.-.29*brass)*(1.-night);
      city+=blush*paint;
      float distanceWash=smoothstep(1300.,2020.,reach);
      city+=vec3(.083,.012,-.019)*distanceWash*rise*(1.-night)*paint;
      if(kind<-.5)relief=.37;
      vec3 dusk=mix(base,city,.45+(.55-relief)*paint);
      gl_FragColor=vec4(clamp(dusk,0.,2.36),1.);
    #endif
  }
`

export function distanceLight(ctx,atlas,washes,tiles){
  const {sun,paint,time,night,strokeSheet}=ctx.u
  const defines=strokeSheet?{BRUSH:1}:{}
  if(ctx.borough===true)defines.BOROUGH=1
  const uniforms={sun,paint,time,night,strokeSheet,
    plates:{value:panes(ctx.low || ctx.borough===true)},asphalt:{value:asphalt(ctx.borough===true)}}
  if(tiles){
    uniforms.signs={value:tiles.map}
    const returns=[...tiles.grilles.slice(0,6),...tiles.sashes.slice(0,2),
      tiles.glass[1],tiles.glass[6],tiles.glass[10],tiles.glass[12]]
    uniforms.shopReturns={value:returns.map(uv=>new Vector4(...uv[0],...uv[2]))}
    defines.SHOPS=1
  }
  if(atlas && washes){
    uniforms.rooms={value:atlas.map}
    uniforms.washes={value:washes.map}
    defines.WINDOWS=1
  }
  return new ShaderMaterial({
    vertexColors:true,defines,uniforms,vertexShader,fragmentShader
  })
}
