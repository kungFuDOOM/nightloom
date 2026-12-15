// The four plates store ink, rooms already lit, rooms switched on at dusk,
// and lamp colour. Mipmaps preserve the average light in distant windows.
import * as THREE from 'three'
import {perspective} from '../blocks/distance/perspective.js'

export const STONE=0, REEDS=1, LOFT=2, MIRROR=3, RIBBON=4, PLAZA=5,
  SLATS=6, WAREHOUSE=7, CHECK=8, VENT=9, LANTERN=10, TINT=11
export const PAINT=-1, GLOW=-2, SIGNAL=-3, ROOF=-4, CAR=-5

const cell = [
  [2.8,3.7], [2.72,4.1], [3.2,4], [2.14,3.88], [2.8,3.82], [3.3,4.17],
  [2.2,4], [3.6,4.25], [2.4,3.72], [2.3,2.6], [2.65,5.9], [3.9,3.71]
]

export function dice(seed){
  return ()=>{
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
    return seed/4294967296
  }
}

function windows(){
  const random=dice(35425), W=256, H=512, depth=cell.length
  const data=new Uint8Array(W*H*depth*4)
  let start
  function stroke(x,y,w,h,ink,light=0,dusk=0,warm=0){
    for(let j=0;j<h;j++){
      let p=start+4*(x+(j+y)*W)
      for(let i=0;i<w;i++){
        data[p++]=ink; data[p++]=light; data[p++]=dusk; data[p++]=warm
      }
    }
  }
  for(let k=0;k<depth;k++){
    start=W*H*4*k
    const reeded=k===REEDS || k===SLATS
    const metal=k===RIBBON || k===MIRROR || k===PLAZA || k===TINT
    const panes=k===CHECK || k===WAREHOUSE
    const terrace=k===LOFT || k===PLAZA
    const col=Array.from({length:32},()=>random()-.5)
    let rooms=[],offices=[]
    for(let row=0;row<64;row++){
      const variation=random()-.5
      const floor=metal && random()<.145, late=random()<.085
      const width=metal?4:2
      if(!(row%6))offices=Array.from({length:8},()=>random())
      if(!(row%2))rooms=Array.from({length:8},()=>random())
      let awake,hall,hue
      for(let i=0;i<32;i++){
        if(i%width===0){
          awake=random() < (floor?.44:.036)
          hall=random() < (late?.48:.135)
          hue=random()+(metal?.029:.13)
        }
        const x=i*8,y=row*8
        const zone=offices[i>>2],group=rooms[i>>2]
        const wall=133+variation*(metal?45:12)+col[i]*(reeded?38:12)
        const pane=87+variation*(metal?50:15)+col[i]*(reeded?60:13)+
          (random()-.5)*38+(zone-.5)*38+(group-.5)*28
        stroke(x,y,8,8,wall)
        if(k===VENT){
          stroke(x,y,8,4,73+variation*13)
          stroke(x,y+6,8,1,173)
          continue
        }
        const divider=reeded && i%4===0, header=terrace && row%9===0
        if(divider){
          stroke(x+1,y,6,8,151+zone*25)
          stroke(x,y,1,8,81)
          continue
        }
        if(header){
          stroke(x,y+1,8,4,102)
          stroke(x,y+5,8,2,169)
          continue
        }
        const l=k===STONE?2:metal?0:1
        const w=metal?8:reeded?5:8-2*l
        const h=k===LANTERN||k===MIRROR||k===SLATS?7:k===RIBBON?4:panes?4:5
        const b=h>6?0:1
        if(reeded)stroke(x,y,6,8,81+zone*18)
        if(!metal)stroke(x+l-1,y+b,w+1,h,69)
        const lit=(awake && random()>.25) || random()<.055+(group>.78?.062:0)
        const dusk=lit||hall||random()<(zone>.66?.33:.09)
        const light=(lit || dusk) ? 58+Math.pow(random(),1.35)*195 : 0
        const warm=Math.max(0,Math.min(255,255*(hue+random()*.4-.19)))
        const reflection=metal&&random()<.1?51:0
        const h1=light?Math.ceil(h*(.164+.518*random())):h
        const y1=y+b+(random()<.5?h-h1:0)
        stroke(x+l,y+b,w,h,pane)
        stroke(x+l,y1,w,h1,pane+reflection,lit?light:0,light,warm*light/255)
        if(metal){
          stroke(x,y+b,1,h,wall+24)
          stroke(x,y+b+h,8,1,wall+12)
          if(k===RIBBON||k===TINT){
            stroke(x,y+6,8,1,80)
            stroke(x,y+7,8,1,wall+67)
          }
        }
        if(k===LOFT||k===WAREHOUSE||k===LANTERN){
          stroke(x+3,y+b,1,h,wall-26)
          stroke(x+1,y+b+2,6,1,wall-33)
        }
        if(k===STONE||k===LOFT)stroke(x+1,y+6,6,1,174)
        if(k===CHECK)stroke(x+1,y+6,5,1,190)
        if(k===SLATS)stroke(x+6,y,1,8,193)
        if(k===MIRROR)stroke(x+1,y+7,7,1,74)
      }
    }
  }
  const panes=new THREE.DataArrayTexture(data,W,H,depth)
  panes.wrapS=panes.wrapT=THREE.RepeatWrapping
  panes.magFilter=THREE.LinearFilter
  panes.minFilter=THREE.LinearMipMapLinearFilter
  panes.generateMipmaps=panes.needsUpdate=true
  return panes
}

export function scaledUV(code,w,h,seed){
  if(code<0)return [0,0]
  const [bw,bh]=cell[code]
  return [Math.max(1,Math.round(w/(bw*(.90+.23*seed))))/32,Math.max(1,Math.round(h/bh))/64]
}

function scumble(){
  const random=dice(509), n=128
  const map=new THREE.DataTexture(Uint8Array.from({length:n*n*4},()=>random()*256),n,n)
  map.wrapS=map.wrapT=THREE.RepeatWrapping
  map.magFilter=THREE.LinearFilter
  map.minFilter=THREE.LinearMipMapLinearFilter
  map.generateMipmaps=map.needsUpdate=true
  return map
}

// The distant terraces and the playable elevations draw from the
// same plates. Keep the window lights still during a flight to shore.
export function pigments(ctx){
  const plates=ctx.plates??=new Map()
  if(!plates.has(windows))plates.set(windows,{glass:{value:windows()},stipple:{value:scumble()}})
  return plates.get(windows)
}

// Looking inland, the last playable terraces and the first painted
// blocks occupy the same streets. Let them share a column of sunset air.
export const inlandAir=/* glsl */`
vec3 inlandAir(vec3 wash,vec3 ink,vec3 p){
  vec2 ray=p.xz-cameraPosition.xz;
  float d=max(1.,length(ray));
  vec2 view=ray/d;
  float inland=paint*(1.-night)*smoothstep(620.,884.,-cameraPosition.z);
  inland*=1.-smoothstep(88.,246.,cameraPosition.y);
  inland*=smoothstep(.38,.84,-view.y)*smoothstep(42.,259.,d);
  inland*=1.-smoothstep(764.,1870.,d);
  float west=smoothstep(.64,.995,dot(view,normalize(sun.xz)));
  float rise=smoothstep(-29.,152.,p.y);
  vec3 air=mix(vec3(.49,.416,.695),vec3(.851,.498,.598),west);
  air+=vec3(.104,.068,.043)*rise;
  float depth=.53*d/(d+134.)+.148*smoothstep(275.,776.,d);
  float glint=smoothstep(.54,1.1,max(ink.r,max(ink.g,ink.b)));
  return mix(wash,mix(ink,air,depth*(1.-.56*glint)),inland);
}
`

export const windowInk=/* glsl */`
      uniform highp sampler2DArray glass;
      uniform sampler2D stipple;
      float undercoat(float x){return clamp(x,0.,1.);}
      vec4 scuff(vec2 p){return texture2D(stipple,p*(1./128.));}
      vec3 windowInk(vec3 vPos,vec3 vPigment,vec4 vDesign,vec4 vSpan){
        float finish=vDesign.x, facing=vDesign.y, seed=vDesign.z, intensity=vDesign.w;
        vec2 plane=vec2(vPos.x+.465*vPos.z,vPos.y);
        vec2 pt=vSpan.zw;
        vec2 offset=vPos.xz-cameraPosition.xz;
        float d=length(vPos.xz);
        float drift=mix(vPos.x/max(-vPos.z,1.),offset.x/max(-offset.y,1.),.63);
        #ifdef CROSS_RIVER
          float journey=smoothstep(100.,1120.,length(cameraPosition.xz));
          float separation=length(offset);
          d=mix(d,max(380.,separation),journey*.83);
          drift=mix(drift,offset.x/max(-offset.y,1.),journey);
        #endif
        float sky=smoothstep(.01,.23,vPos.y/d);
        float high=smoothstep(13.,155.,vPos.y);
        float range=.52*smoothstep(810.,1680.,d)+.48*smoothstep(845.,2640.,d);
        float gap=abs(drift-.276);
        float west=1./(1.+12.*gap*gap);
        float blaze=1./(1.+63.*gap*gap);
        float above=smoothstep(-17.,40.,vPos.y);

        vec4 large=scuff(plane*vec2(.022,.046));
        vec4 bristle=scuff(plane*vec2(.64,.11));
        float stain=dot(large-.5,vec4(.073,.029,.046,.022));
        float grain=(bristle.x-.5)*.05;
        // Glazed faces catch a band of sky between stepped reflections.
        float windowWall=step(2.5,finish)*step(finish,5.5)+step(10.5,finish);
        float elevation=vPos.y/d;
        float low=mix(.022,.126,fract(seed*53.57));
        low+=.021*floor(pt.x*6.+seed*.64)*.16+.019*step(.6,pt.x);
        float slice=smoothstep(low-.011,low+.009,elevation+.009*(bristle.y-.5));
        float lit=min(.974,facing*1.39)*mix(.06+.26*high,1.,slice);
        float power=mix(.3,1.,slice);
        vec3 ink=vPigment*(.82+.17*above+.12*sky);
        vec3 honey=mix(vec3(1.01,.33,.337),vec3(1.23,.72,.411),sky);
        vec3 warm=mix(honey,vec3(1.11,.77,.55),.48*west+.12*bristle.z);
        vec3 base=mix(ink,warm,lit);
        if(finish>=0.){
          vec2 t=vSpan.xy+floor(vec2(109.,357.)*seed)/vec2(32.,64.);
          t+=paint*vec2(.00251,.00131)*(vec2(bristle.g,large.r)-.5);
          vec4 panes=texture(glass,vec3(t,finish));
          float bands=scuff(vec2(3.7*seed+.018*plane.x,(plane.y-.12*plane.x)*.18)).x;
          float mica=(large.y-.5)*.127+(bands-.48)*.122;
          vec4 torn=scuff(plane*vec2(.146,.84));
          vec3 skyColour=mix(vec3(.245,.29,.54),vec3(.93,.484,.585),high*.32+sky*.56);
          float echo=windowWall*power*(.14+undercoat(mica*8.)*.29);
          base=mix(base,skyColour,echo*(1.-.83*lit));
          base+=windowWall*mica*vec3(.71,.6,.84);
          // Cloud strokes in glass. Their ledges shear across the bays.
          float slash=plane.y+.14*plane.x+seed*600.;
          vec4 skyMark=scuff(vec2(.048*plane.x,.23*slash));
          float highlight=smoothstep(.65,.894,skyMark.y+.127*torn.x);
          vec3 shell=mix(vec3(.94,.275,.498),vec3(1.14,.79,.562),lit);
          float glint=paint*windowWall*(.15+.19*sky+.655*lit)*power;
          base+=glint*shell*(.365*highlight+.083*skyMark.w);
          float ridge=scuff(vec2(.071*plane.x,.009*slash)).g;
          float tower=step(elevation,.045+.086*floor(4.*ridge)/4.);
          base-=windowWall*paint*tower*vec3(.067,.056,.03);
          base+=paint*(.07+lit*.115)*(torn.r-.5)*vec3(1.,.86,.66);
          // Pen hatching breaks away over the high lights. The direction
          // changes on a few facades and runs continuously over the rest.
          vec2 strokeAt=vec2(vPos.x+.48*vPos.z,plane.y);
          float shape=dot(strokeAt,vec2(.23,.19*mix(-1.,1.,step(.22,seed))));
          float grainSize=fwidth(shape);
          float stroke=abs(fract(shape+.093*bristle.x)-.5);
          float crosscut=1.-smoothstep(.064,.065+grainSize,stroke);
          float rate=.79*paint*(1.-smoothstep(.349,.56,grainSize))*(1.-lit);
          float crossHatch=rate*smoothstep(.15,.77,large.z)*(.4+torn.b);
          float print=smoothstep(.63,.82,large.z);
          vec2 plate=mat2(.65,.776,-.776,.65)*strokeAt*.234;
          float dotInk=1.-smoothstep(.18,.34,length(fract(plate)-.5));
          crossHatch*=1.-.76*print;
          base+=(dotInk-.18)*print*rate*vec3(.099,.057,.12);
          base-=(crosscut-.23)*crossHatch*vec3(.066,.046,.074);
          vec3 warmLine=vec3(1.,.52,.42)*smoothstep(.38,.91,sky);
          float top=pow(undercoat(pt.y),5.);
          float side=pow(undercoat(mix(pt.x,1.-pt.x,step(.276,drift))),8.);
          base+=warmLine*(.034*top+.079*side)*(.24+facing+.48*windowWall);
          // A quiet, uneven keyline. More light on the capping course.
          float w=max(.002,fwidth(pt.x)), h=max(.002,fwidth(pt.y));
          float rim=undercoat(1.-(1.-pt.y)/h)*undercoat(1.3*bristle.z-.06);
          float edge=undercoat(1.-min(1.-pt.x,pt.x)/w);
          base+=paint*(rim*.19+edge*.144)*mix(.49,1.,slice)*vec3(1.,.48,.38);
          float pane=(panes.r-.48)*(.93-.37*range);
          float lightbar=lit*smoothstep(.475,.65,panes.r);
          base+=.215*lightbar*vec3(1.,.767,.428);
          base+=pane*mix(vec3(.39,.42,.49),vec3(.58,.64,.77),lit);
          base*=1.-.1*(1.-lit)*step(pt.y,.026);
          vec3 cold=vec3(.087,.123,.253)+vPigment*vec3(.157,.19,.25)+.041*sky+.27*pane;
          cold+=vec3(.068,.028,.063)*large.b*above;
          cold+=vec3(.013,.061,.128)*step(.66,seed)*windowWall;
          cold+=vec3(.066,.026,.12)*step(seed,.21)*high;
          cold+=windowWall*mica*.61;
          cold-=(crosscut-.25)*crossHatch*.03;
          float temp=panes.a/max(.015,panes.b);
          vec3 bulb=mix(vec3(.274,.671,1.),vec3(1.23,.677,.39),smoothstep(.46,.86,temp));
          float occupancy=mix(panes.g,panes.b,night);
          float glow=.962-.067*night+.153*(1.-high);
          glow*=.87+.13*sin(large.b*17.+time*.42+seed*29.);
          #ifdef CROSS_RIVER
            // Leave late shifts and banks of blinds as connected bands
            // after individual windows have shrunk below pixel size.
            float office=step(2.5,finish)*step(finish,7.5);
            vec2 row=vec2(floor(t.x*7.),floor(t.y*58.));
            vec4 litRoom=textureLod(stipple,(row+.5+floor(vec2(3.,13.)*seed))/128.,0.);
            float desk=smoothstep(.78,.92,litRoom.a+.055*office+.103*night);
            glow*=1.23+.56*litRoom.b+.31*desk;
            float brightSide=smoothstep(.37,.81,facing);
            base*=.73+.22*sky+.24*brightSide;
            base+=desk*litRoom.g*.16*bulb;
            base+=vec3(.14,.044,-.044)*desk*(1.-night);
            float late=smoothstep(.441,.905,fract(seed*59.783));
            float floorTone=fract(seed*49.416+litRoom.b*.095);
            vec3 neon=mix(vec3(1.94,.344,.046),vec3(2.1,1.32,.614),floorTone*1.3);
            if(floorTone>.795)neon=vec3(.193,.914,1.5);
            if(floorTone<.122)neon=vec3(2.221,.13,.235);
            float opening=undercoat((panes.b-.019)*2.16);
            float group=.037+.78*late+.66*desk;
            float firelight=group*opening*opening*(.63+1.11*litRoom.r);
            float strip=smoothstep(.898,.968,litRoom.a+office*.04);
            // Some offices keep an entire floor lit. On the western
            // towers this reads as a gold line across deep blue glass.
            float hall=smoothstep(.629,.85,large.a)*(.54+.38*windowWall);
            firelight+=strip*(.087+.248*hall+.421*late)*(.27+opening);
            cold*=.39+.26*seed;
            cold+=neon*firelight;
            cold+=vec3(.018,.013,.079)*large.r;
            cold+=vec3(.171,.051,.006)*hall*desk;
            occupancy=mix(occupancy,panes.b*.53,night);
          #endif
          base=mix(base,cold,night)+glow*occupancy*bulb*(1.-.56*lit*(1.-night));
        } else {
          base=mix(base,ink*.59+vec3(.033,.038,.087),night);
          if(finish< -4.5){
            float head=step(.55,intensity);
            float u=mix(pt.x,1.-pt.x,head);
            vec3 lamps=mix(vec3(.935,.193,.127),vec3(1.3,.94,.611),head);
            base+=smoothstep(.31,.61,u)*lamps*step(pt.y,.66)*(.76+.49*night);
          }else if(finish< -3.5){
            vec2 tar=vec2(vPos.x-.18*vPos.z,vPos.z);
            vec4 pitch=scuff(tar*vec2(.43,.11));
            base=.59*base+vec3(.111,.084,.139)+.109*pitch.r;
            base+=.033*step(.42,abs(fract(tar.x*.29)-.5));
            base+=vec3(.093,.041,.035)*smoothstep(.56,.9,pitch.g);
          }else if(finish< -1.5){
            float blink=finish< -2.5?.26+.74*pow(.5+.5*cos(time*3.73+seed*27.),4.):1.;
            base=vPigment*blink*intensity*(.91+.26*night);
          }
        }

        // Indigo riverfront, a rose middle distance, apricot opening to the west.
        vec3 veil=mix(vec3(.63,.485,.78),vec3(1.,.596,.634),west);
        veil=mix(veil,vec3(1.06,.768,.545),blaze*.74);
        float haze=.073+.089*high+.082*sky+.075*west+.603*range;
        haze+=.34*blaze*(.52+.48*above);
        float waterfront=1.-smoothstep(-4.,87.,vPos.y);
        haze+=.153*waterfront+.062*smoothstep(875.,1670.,d)*(1.-above);
        haze+=.05*above*(1.-range);
        haze+=paint*stain;
        haze*=1.-.53*lit*(1.-range);
        veil=mix(veil,vec3(.67,.431,.736)+west*vec3(.236,.052,-.145),.47*waterfront);
        vec3 air=mix(veil,vec3(.286,.297,.542)+west*vec3(.251,.07,.016),night);
        float pinnacle=smoothstep(.147,.266,elevation)*(1.-smoothstep(996.,1710.,d));
        haze-=.136*pinnacle;
        float mist=clamp(haze*(1.-.19*night),.0,.888);
        #ifdef CROSS_RIVER
          // At the foot of the skyline a continuous, dark riverbank,
          // with rose light in the cross-streets and on the upper glass.
          // Overhead the same haze follows depth rather than the eye.
          float wall=smoothstep(780.,2320.,-vPos.z);
          float capital=smoothstep(48.,278.,vPos.y);
          float spine=smoothstep(1380.,3020.,-vPos.z);
          float bank=(1.-smoothstep(3.,106.,vPos.y))*(1.-wall);
          float streetSun=blaze*(.19+.58*wall+.23*above);
          float climb=.063+.188*high+.147*wall+.24*range+.096*spine;
          float gleam=streetSun*(.26+.12*sky)+.082*west;
          float hazeD=climb+gleam+stain*.81-.118*capital*(1.-wall);
          hazeD+=.11*smoothstep(1200.,2450.,abs(vPos.x));
          hazeD*=1.-.61*lit*(1.-range);
          hazeD*=1.-.54*bank;
          mist=clamp(hazeD*(1.-.18*night),.018,.855);
          if(finish< -1.5 && finish> -3.5)mist*=.6+.23*range;
          vec3 eastShade=mix(vec3(.33,.312,.619),vec3(.71,.392,.61),west);
          eastShade+=streetSun*vec3(.277,.151,.055);
          air=mix(air,eastShade,bank*.79*(1.-night));
          air+=vec3(.041,.016,.018)*wall*(1.-night);
          vec3 dusk=mix(vec3(.101,.108,.309),vec3(.348,.157,.259),west*.88);
          dusk+=vec3(.103,.042,.009)*wall;
          dusk=mix(dusk,vec3(.292,.168,.312),spine*.86);
          air=mix(air,dusk,night);
          // Beyond the last streets the backlit shapes resolve into
          // separate buildings. Keep the glow above their dark bases.
          float local=journey*(1.-smoothstep(124.,934.,separation));

          // Towers seen over the river keep a purple back plane in front of
          // the apricot haze. Keep the last silhouette darker than the horizon.
          float highAir=smoothstep(82.,348.,cameraPosition.y)*paint*(1.-night);
          float inland=highAir*smoothstep(1170.,2210.,separation);
          float hold=.857*inland*(.36+.64*west);
          mist*=1.-hold*(.136+.22*blaze);
          air=mix(air,vec3(.629,.441,.674)+vec3(.212,.018,-.090)*west,hold*.48);
          float stepUp=smoothstep(36.,156.,vPos.y);
          air+=vec3(.103,.048,.004)*hold*blaze*stepUp;

          mist*=1.-local*(.51-.18*above);
          air=mix(air,mix(vec3(.43,.342,.62),vec3(.17,.19,.38),night),
            local*(.62-.39*above));
          // Streets of sodium light from the ferry sheds to the exchange.
          // Keep the upper office windows and the quays on different keys.
          float sodium=night*(1.-smoothstep(29.,132.,vPos.y))*(1.-local);
          float amber=smoothstep(-832.,-175.,vPos.x)*(1.-smoothstep(528.,1009.,vPos.x));
          sodium*=.28+.72*amber;
          air+=vec3(.271,.084,-.052)*sodium;
          base+=max(vec3(0.),base-.224)*vec3(.72,.25,-.31)*sodium;
        #endif
        air=mix(air,mix(vec3(.716,.548,.734),vec3(.245,.238,.457),night),smoothstep(1940.,3660.,d)*(1.-.97*west));
        if(finish< -1.5&&finish> -3.5)mist*=mix(.73,1.08,smoothstep(980.,2150.,d));
        vec3 colour=mix(base,air,mist);
        #ifdef CROSS_RIVER
          colour=inlandAir(colour,base,vPos);
          float lift=1.-smoothstep(1100.,2150.,d);
          float warmLight=lit*lift*(1.-night);
          float sparkle=smoothstep(.56,.82,large.z+.17*bristle.y);
          colour+=warmLight*vec3(.127,.048,.026)*(.27+sparkle);
          if(finish>=0.)colour+=vec3(.05,.017,.075)*paint*(bristle.x-.48);
        #endif
        if(finish>= -1.5){
          colour+=paint*(grain+stain*.38)*vec3(1.,.79,.83);
          colour+=paint*vec3(.059,.02,.041)*(1.-sky)*above*(1.-range)*large.z;
          colour+=.026*sky*vec3(.012,.35,.86);
          colour-=paint*vec3(.056,.037,.021)*pinnacle*(1.-lit)*(1.-night);
        }
        // Basic preview retains the architectural material and window layout.
        vec3 plain=mix(base,mix(vec3(.687,.626,.76),vec3(.24,.29,.39),night),.09+.57*range);
        return mix(plain,colour,paint);
      }
    `

export function material(ctx){
  return new THREE.ShaderMaterial({
    defines:ctx.crossing?{CROSS_RIVER:1}:{},
    uniforms:{time:ctx.u.time, night:ctx.u.night, paint:ctx.u.paint, sun:ctx.u.sun,
      ...pigments(ctx)},
    side:THREE.DoubleSide,
    vertexShader:`
      uniform float time;
      attribute vec4 design;
      attribute vec2 span;
      attribute vec3 pigment;
      varying vec4 vDesign,vSpan;
      varying vec3 vPos,vPigment;
      void main(){
        vDesign=design; vPigment=pigment; vPos=position;
        vSpan=vec4(uv,span.xy);
        // Keep both ends of an expressway vehicle on the same phase.
        if(design.x < -4.5){
          vPos.x+=mod(4600.*design.z+time*design.y,4600.)-2300.;
          vDesign.y=.024;
        }
        gl_Position=projectionMatrix*modelViewMatrix*vec4(vPos,1.);
      }
    `,
    fragmentShader:`
      uniform float time,night,paint;
      uniform vec3 sun;
      varying vec4 vDesign,vSpan;
      varying vec3 vPos,vPigment;
      ${ctx.crossing?perspective+inlandAir:''}
      ${windowInk}
      void main(){
        vec3 colour=windowInk(vPos,vPigment,vDesign,vSpan);
        #ifdef CROSS_RIVER
          // Continue the colour of the opposite bank around each bend
          // without veiling the red and gold silhouettes at the centre.
          float bend=smoothstep(1160.,2490.,abs(vPos.x));
          colour=mix(colour,dissolve(colour,vPos),bend);
        #endif
        gl_FragColor=vec4(colour,1.);
      }
    `
  })
}
