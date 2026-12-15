// By the last reaches, individual reflections on buildings are mostly
// lost. The daylit planes still take on the colour of the sky behind them.
export const perspective=/* glsl */`
  vec3 afterglow(vec2 dir,float haze){
    float warm=pow(clamp(dot(dir,normalize(sun.xz))*.5+.5,0.,1.),3.);
    float evening=smoothstep(-.82,.88,dir.x);
    vec3 blue=mix(vec3(.409,.538,.747),vec3(.555,.419,.672),evening);
    blue=mix(blue,vec3(.781,.581,.724),haze);
    vec3 peach=mix(vec3(.917,.518,.489),vec3(1.067,.786,.583),haze);
    vec3 violet=mix(vec3(.117,.133,.298),vec3(.248,.232,.421),haze);
    violet+=vec3(.161,.069,.032)*warm;
    return mix(mix(blue,peach,warm),violet,night);
  }
  vec3 dissolve(vec3 color,vec3 p){
    vec2 ray=p.xz-cameraPosition.xz;
    float d=max(1.,length(ray));
    float haze=smoothstep(1100.,8300.,d);
    vec3 distant=afterglow(ray/d,haze);
    float floorAir=1.-smoothstep(-28.,84.,p.y);
    float wash=smoothstep(1200.,3700.,d)*.65+.30*smoothstep(3150.,7010.,d);
    vec3 shade=color*(1.-vec3(.094,.13,.078)*smoothstep(731.,1930.,d)*(.68+.32*floorAir));
    return mix(shade,distant-vec3(.092,.076,.065)*floorAir*(1.-haze)*(1.-.74*night),wash);
  }
`
