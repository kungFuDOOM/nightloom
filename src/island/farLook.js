// The far tier's paint: the old map's deep-skyline window ink and its
// painted dusk air (src/world/manhattan/glass.js), measured from the
// camera instead of from a fixed shore, so the island keeps the same
// rose, indigo and apricot bands, lit rooms and brush at any distance.
import * as T from 'three'
import {pigments,windowInk} from '../world/manhattan/glass.js'
import {STREET} from './far.js'

// The skyline's ink, with its brush, hatching and tar laid in world space
// (so they hold still as the eye moves) and its distance and sun bearing
// read from the eye.
const ink = ['vec2 plane=vec2(vPos.x+.465*vPos.z,vPos.y);','vec2 offset=vPos.xz-cameraPosition.xz;',
  'vec2 strokeAt=vec2(vPos.x+.48*vPos.z,plane.y);','vec2 tar=vec2(vPos.x-.18*vPos.z,vPos.z);']
  .reduce((text,line) => {
    if (!text.includes(line)) throw new Error('The skyline ink changed: '+line)
    return text
  },windowInk)
  .replace('vec2 plane=vec2(vPos.x+.465*vPos.z,vPos.y);','vec2 plane=vec2(vWorld.x+.465*vWorld.z,vWorld.y);')
  .replace('vec2 offset=vPos.xz-cameraPosition.xz;','vec2 offset=vPos.xz;')
  .replace('vec2 strokeAt=vec2(vPos.x+.48*vPos.z,plane.y);','vec2 strokeAt=vec2(vWorld.x+.48*vWorld.z,plane.y);')
  .replace('vec2 tar=vec2(vPos.x-.18*vPos.z,vPos.z);','vec2 tar=vec2(vWorld.x-.18*vWorld.z,vWorld.z);')

// mask: the per-tile texture that hides blocks whose tile is near, or null
// for blocks that are never near (filled land across the rivers).
export function farLook(ctx,mask,cols,name) {
  const m = new T.ShaderMaterial({
    name,
    defines:{DEPTH:'.35'},
    uniforms:{time:ctx.u.time,night:ctx.u.night,paint:ctx.u.paint,sun:ctx.u.sun,nearMask:{value:mask},...pigments(ctx)},
    side:T.FrontSide,
    vertexShader:/* glsl */`
      uniform sampler2D nearMask;
      uniform vec3 sun;
      attribute vec4 design;
      attribute vec2 bay;
      attribute vec3 pigment;
      attribute float cell;
      varying vec4 vDesign,vSpan;
      varying vec3 vPos,vPigment,vWorld;
      varying vec4 vEdge;
      varying float vRim;
      void main(){
        vec3 wp=(modelMatrix*vec4(position,1.)).xyz;
        int c=int(cell+.5);
        ${mask ? `if(texelFetch(nearMask,ivec2(c%${cols},c/${cols}),0).r>.5)wp=vec3(0.,-1e5,0.);` : ''}
        // How much of the evening light a face catches, as the skyline
        // does: the sunward faces lit, a few rooms on every side.
        float light=design.y, seed=design.z;
        vec2 s=normalize(sun.xz);
        float side=clamp(dot(normal.xz,s)*.75+.3,0.,1.);
        float facing=.014+pow(light,4.)*.173;
        facing=mix(facing,.16+.69*seed,smoothstep(.13,.89,side));
        if(light>.904)facing=max(facing,.21+.45*seed);
        if(design.x<-3.5)facing=.08+.2*seed;
        vDesign=vec4(design.x,facing,seed,design.w);
        vPigment=pigment;
        vSpan=vec4(uv*bay/vec2(32.,64.)+floor(vec2(7.,11.)*seed)/vec2(32.,64.),clamp(uv,0.,1.));
        // The ink and air read distance and the sun's bearing from the eye.
        // The skyline's air was set for a shore two kilometres off; on the
        // island the same blocks stand nearer, so it is read at DEPTH of
        // their distance and the far end keeps its body colour.
        vPos=vec3((wp.x-cameraPosition.x)*DEPTH,wp.y,(wp.z-cameraPosition.z)*DEPTH);
        vWorld=wp;
        // Bays from the nearest corner and from the top, for the ink line; how
        // squarely the face meets the low sun, for the rim.
        vEdge=vec4(uv*bay,bay);
        vRim=clamp(dot(normal.xz,s),0.,1.)*step(-3.5,design.x);
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }
    `,
    fragmentShader:/* glsl */`
      uniform float time,night,paint;
      uniform vec3 sun;
      varying vec4 vDesign,vSpan;
      varying vec3 vPos,vPigment,vWorld;
      varying vec4 vEdge;
      varying float vRim;
      ${ink}
      void main(){
        // Past a kilometre and a half single panes are smaller than a
        // pixel and only flicker: the wall is painted as a body and its
        // lit rooms come from the clusters below.
        float span=length(vWorld-cameraPosition);
        float plain=step(-.5,vDesign.x)*smoothstep(1500.,2600.,span);
        vec3 colour=plain<.999 ? windowInk(vPos,vPigment,vDesign,vSpan) : vec3(0.);
        if(plain>.001)colour=mix(colour,windowInk(vPos,vPigment,vec4(-1.,vDesign.yzw),vSpan),plain);
        // Body colour held deep and saturated, as the city's own blocks:
        // mid tones pressed down, pale glare held back, roofs a step darker.
        float grey=dot(colour,vec3(.3,.55,.15));
        colour=max(vec3(0.),mix(vec3(grey),colour,1.3));
        colour=pow(colour,vec3(1.3))*1.1;
        colour/=1.+1.1*max(0.,dot(colour,vec3(.3,.55,.15))-.55);
        // Toward the sun the skyline's glow turns whole districts cream:
        // keep it a warm glaze over the body, not a white-out.
        float glare=smoothstep(.38,.7,dot(colour,vec3(.3,.55,.15)))*clamp((colour.r-colour.b)*2.,0.,1.);
        colour=mix(colour,colour*vec3(.86,.62,.6),.55*glare);
        float seed=vDesign.z;
        if(vDesign.x<-3.5){
          // Roofs: tar, gravel and the odd green copper, never one sheet.
          colour*=.55+.4*fract(seed*7.31);
          colour=mix(colour,colour*vec3(.8,1.05,.95),step(.82,fract(seed*3.17)));
        }else{
          // The street canyon: walls darken toward their feet, so blocks
          // read as one mass over shaded streets.
          float rise=vWorld.y-(${STREET.toFixed(2)});
          colour*=mix(.42,1.,smoothstep(2.,34.,rise));
          // Lit rooms in clusters of a few bays and floors.
          vec2 room=floor(vEdge.xy/vec2(3.,2.));
          float pick=fract(sin(dot(room,vec2(12.9898,78.233))+seed*91.7)*43758.5453);
          float lit=step(.93-.06*seed,pick)*step(-.5,vDesign.x)*step(1.5,vEdge.w);
          float fade=1.-.6*smoothstep(800.,4000.,span);
          colour+=lit*vec3(1.,.55,.24)*mix(.2,.45,night)*fade*smoothstep(4.,12.,rise);
        }
        // An ink line down every corner and along the roofline.
        float edge=min(min(vEdge.x,vEdge.z-vEdge.x),vEdge.w-vEdge.y);
        float line=(1.-smoothstep(.08,.3,edge))*step(-.5,vDesign.x);
        colour*=1.-.45*line;
        // A crisp rim of warm light on faces turned to the sunset.
        colour+=vec3(.42,.17,.06)*pow(vRim,3.)*(1.-night)*.55;
        // Distance only tints toward the horizon's rose.
        float far=length(vWorld.xz-cameraPosition.xz);
        colour=mix(colour,mix(vec3(.62,.38,.5),vec3(.1,.1,.26),night),.42*smoothstep(2600.,9000.,far));
        gl_FragColor=vec4(colour,1.);
      }
    `
  })
  return m
}
