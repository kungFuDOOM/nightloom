import { FrontSide } from 'three'
import { aerial } from '../../../render/aerial.js'
import { atlas } from '../atlas.js'
import { rooms } from '../rooms.js'
import { patina } from './patina.js'
import { masonry } from './masonry.js'
import { orders } from './orders.js'
import { sashes } from './sashes.js'
import { glazing } from './glazing.js'
import { longView } from './skyline.js'

const elevation = /* glsl */`
uniform sampler2D roomPlate, avenueMap, plaster;
uniform vec4 avenueGrid;
flat in vec4 vBays, vCourse, vStone, vSash, vMural, vDye, vWard;
flat in vec3 vOrder;
varying float vBend;

struct Bay {
  int kind;
  vec2 cell;
  vec2 q;
  vec2 pixel;
  vec2 halfSize;
  float arc;
  float distanceToEdge;
};

float faceAA(float d, float pixel) {
  return clamp(.5+d/pixel,0.,1.);
}

float stroke(float d, float width, float pixel) {
  return clamp(.5+(.5*width-abs(d))/pixel,0.,min(1.,width/pixel));
}

float bayEdge(Bay g, vec2 q) {
  vec2 clip=abs(q)-g.halfSize;
  float d=max(clip.x,clip.y);
  if(g.arc>0.) {
    vec2 arch=vec2(q.x,max(.0,q.y-g.halfSize.y+g.arc));
    d=max(d,length(arch)-g.arc);
  }
  return d;
}
`

const windows = /* glsl */`
{
  // The print begins on the uncut wall. Each house carries a wash of
  // colour across storeys, from the roof to the splash line at the foot.
  vec2 gx=dFdx(vCard), gy=dFdy(vCard);
  vec2 pitch=vCourse.xy;
  vec2 footprint=max(vec2(.0003),abs(gx)+abs(gy));
  vec2 pixel=max(vec2(.0003),footprint*pitch);
  vec2 offset=vec2(.131,.321)*vSash.w;
  vec4 rain=texture2D(strokeSheet,page*vec2(.153,.0071)+offset);
  vec2 brushScale=vec2(.023,.017)+fract(offset)*vec2(.013,.012);
  // The same weather reaches round corners and up through setbacks.
  vec2 stains=vec2(dot(p.xz,vec2(.91,.81)),p.y+dot(p.xz,vec2(.127,-.161)));
  vec3 plate=texture2D(plaster,stains*brushScale+offset.yx).rgb;
  float grain=(rain.g-.5)*.92+(b.a-.5)*.31+(s.r-.5)*.48;
  float weather=(rain.r-.5)*.41+grain*.33+(s.b-.5)*.19+(plate.r-.505)*.84;
  float wet=1.-smoothstep(-19.1,-16.6,p.y+grain*.86);
  float eave=(vBays.y-vCard.y)*pitch.y;
  float airLight=smoothstep(-18.,39.,p.y);
  float heightTone=smoothstep(-.4,.98,vCard.y/max(1.,vBays.y));
  vec3 grade=mix(vec3(.679,.721,.89),vec3(1.012,1.,.987),.66*airLight+.34*heightTone);
  int style=int(vStone.w)&15;
  float age=style==6||style==7?.34:style==3?.71:1.;
  float salt=smoothstep(.586,.778,plate.b+.25*grain);
  float old=smoothstep(.24,.64,plate.g+.42*grain-.17*(w.r-.5));
  vec3 dye=vDye.rgb*(irradiance+brightness*sunColor)+.62*bounce;
  lit=mix(lit,dye,age*paint*(.084+.551*old));
  lit*=grade*(1.+weather*age*paint);
  lit+=vec3(.163,.051,-.046)*weather*age*paint;
  lit+=vec3(.11,.096,.081)*salt*age*paint*(.56+brightness);
  lit*=1.-.21*wet-.23*(1.-smoothstep(.31,.94,eave));
  lit+=vec3(.012,.012,.061)*wet;
  float start=vCard.y*pitch.y;
  if(p.y< -11.9 && abs(start)<.26) {
    lit*=1.-.34*stroke(start+.102,.173,pixel.y);
    lit+=lit*stroke(start-.034,.079,pixel.y)*.22;
  }
  float vista=smoothstep(224.,561.,dist);
  vec2 field=texture2D(strokeSheet,p.xz/vec2(2180.,1810.)+vec2(.291,.212)).ra-.5;
  if(vista>.0) lit=mix(lit,districtWall(lit,field,brightness,eye,N),vista);
  float design=vStone.w;
  vec2 lot=floor(vCard);
  bool mural=all(greaterThanEqual(lot,vMural.xy)) && all(lessThan(lot,vMural.zw));
  if(design>.5 && !mural && vCard.y>=0.) {
    Bay g;
    g.kind=style;
    g.cell=lot;
    // Worn stone at the jambs, but the sliding rails remain level.
    float chip=.027*(b.g-.5)+.019*(rain.b-.5);
    vec2 setting=.5*pitch*vBays.zw;
    g.halfSize=setting+chip*age*paint;
    g.pixel=pixel;
    g.q=(fract(vCard)-vec2(.5,0.))*pitch;
    g.q.y-=setting.y+vCourse.z;
    g.arc=.0;
    if(g.kind==8) {
      bool course=mod(lot.y+1.,max(1.,vOrder.y))==0. && lot.y<vBays.y-2.;
      if(design<16. || lot.y==0. || lot.y==vBays.y-1. || course) g.arc=g.halfSize.x;
    } else if(design>16. && lot.y>vBays.y-1.5) {
      float rise=min(.319,g.halfSize.x*.378);
      g.arc=(g.halfSize.x*g.halfSize.x+rise*rise)/max(.012,2.*rise);
    }
    g.distanceToEdge=.0;
    g.distanceToEdge=bayEdge(g,g.q);
    vec2 hole=clamp(.5+(g.halfSize-abs(g.q))/pixel,0.,1.);
    if(g.arc>0.) hole.y=min(hole.y,faceAA(-g.distanceToEdge,max(pixel.x,pixel.y)));
    // A pixel wider than a bay receives the average coverage of that
    // axis. Keep the long horizontal strokes until the storeys merge too.
    vec2 lost=smoothstep(vec2(.28),vec2(.91),footprint);
    hole=mix(hole,vBays.zw,lost);
    float aperture=hole.x*hole.y;
    vec3 skylight=(irradiance+brightness*sunColor)*grade;
    vec3 stone=vStone.rgb*skylight+bounce*.58+glints*.22;
    vec3 metal=vSash.rgb*skylight+bounce*.41+glints*.42;
    float sunward=bright*solid;
    vec3 incident=vec3(dot(vec3(N.z,.0,-N.x),sun),sun.y,face);
    bool plant=(g.kind==6 || g.kind==7) && vBays.y>14. && vOrder.y>0. &&
      mod(vBays.y-lot.y,2.*max(1.,vOrder.y))==3. && lot.y>2.;
    // At the smaller render size a fine line falls below a pixel sooner.
    float range=dist;
    #ifdef SHORT_VIEW
    range*=1.36;
    #endif
    vec3 wall=lit;
    if(lot.x==vOrder.z || plant) {
      lit=serviceBay(g,lit,stone,metal,plant,grain);
    } else {
      if(aperture<.999) {
        lit=cladding(g,lit,stone,metal,dye*grade,weather);
        lit=dressedStone(g,lit,stone,metal,sunward,grain,range,incident);
      }
      if(aperture>.001) {
        vec3 room=reflectRoom(g,stone,metal,N,eye,sunward,grain,range,vista,gx,gy);
        lit=mix(lit,room,aperture);
      }
    }
    lit=masonryOrder(g,lit,wall,stone,metal,sunward,range,incident);
    if(vista>.0 && !plant && lot.x!=vOrder.z) {
      lit+=vista*floorLight(g,field,aperture,lost);
    }
  }
}
`

export function elevationInk(ctx, skyline) {
  const material = ctx.material({
    name:'Windows above the avenue', side:FrontSide,
    uniforms:{
      roomPlate:{value:atlas(ctx, rooms)},
      plaster:{value:atlas(ctx, patina)},
      avenueMap:{value:skyline.map},
      avenueGrid:{value:skyline.grid}
    },
    bendDecl:`
      attribute vec4 bays, section, limestone, sash, structure, skylineInk;
      flat out vec4 vBays, vCourse, vStone, vSash, vMural, vDye, vWard;
      flat out vec3 vOrder;
      varying float vBend;
    `,
    bend:`
      vBays=vec4(bays.xy,bays.zw/255.);
      vWard=skylineInk/255.;
      vCourse=vec4(section.xyz/256.,section.w);
      bool mural=limestone.w>=32.;
      bool arc=!mural && structure.w>.0;
      vStone=vec4(limestone.rgb/255.,mod(limestone.w,32.));
      vSash=vec4(sash.rgb/255.,sash.w);
      float key=fract(sash.w*.3187);
      vec3 wash=key<.25 ? vec3(.174,.428,.453) : key<.5 ? vec3(.895,.748,.552) :
        key<.75 ? vec3(.707,.263,.211) : vec3(.273,.297,.452);
      vDye=vec4(wash,floor(sash.w/64.));
      vMural=mural?structure:vec4(.0);
      vOrder=mural?vec3(.0,.0,-1.):vec3(structure.xy,arc?-1.:structure.z-1.);
      vBend=arc?(uv.x/bays.x-structure.z/255.)*(structure.w/32.):.0;
    `,
    aerial:aerial+elevation+orders+masonry+sashes+glazing+longView,
    finish:windows
  })
  if(ctx.low) material.defines.SHORT_VIEW=1
  return material
}
