// Clear air round named towers: the island's aerial perspective (render/
// aerial.js, as the island tunes it) with a list of plan circles inside
// which the haze, the painted flats and the burn against the sun are held
// off by a share, and a smaller share for every tall wall far off toward
// the sun (far). Looking into the sun what is held off is darkened toward
// a backlit violet, so a landmark keeps its own dark body and lit edges
// while the blocks round it sit back in the air. Pure text: it returns the
// air's GLSL with the circles written in as constants.

const num = v => (+v).toFixed(2)

export function keepAir(air,{clear,far = 0}) {
  if (!clear.length) return air
  const list = clear.map(({at:[x,z],r,keep}) => `vec4(${num(x)},${num(z)},${num(r)},${num(keep)})`).join(',')
  const edits = [
    ['vec3 air(vec3 rgb, vec3 worldPoint){',
      `const vec4 CLEAR_B[${clear.length}] = vec4[${clear.length}](${list});
vec3 air(vec3 rgb, vec3 worldPoint){
  float keepB = 0.;
  vec3 atB = vec3(0.,0.,1.);
  for(int kB=0;kB<${clear.length};kB++){
    vec4 qB = CLEAR_B[kB];
    float wB = qB.w*(1.-smoothstep(qB.z*.75,qB.z,length(worldPoint.xz-qB.xy)));
    if(wB>keepB){ keepB = wB; atB = qB.xyz; }
  }
  // A named tower's rim strips (RIM, see landmarks/down-kit.js) are steel
  // corners until the sun stands behind them.
  float stripB = keepB>0. ? step(.99,rgb.r)*step(rgb.b,.01)*step(abs(rgb.g-.502),.03) : 0.;
  rgb = mix(rgb,vec3(.15,.16,.21),stripB);`],
    ['if(shelfB>.001){',`float namedB = keepB;
  keepB = max(keepB,${num(far)}*sunsetB*smoothstep(500.,1200.,reachB)*smoothstep(20.,120.,worldPoint.y));
  shelfB *= 1.-keepB;
  if(shelfB>.001){`],
    ['vec3 washedB = mix(rgb,fogB,hazeB*','hazeB *= 1.-keepB;\n  vec3 washedB = mix(rgb,fogB,hazeB*'],
    ['float shadedB =','burnB *= 1.-keepB;\n  float shadedB ='],
    ['return mix(outB,richB,deepB);',`vec3 endB = mix(outB,richB,deepB);
  float backB = keepB*sunsetB*(1.-night);
  // What glows (a lit crown, a lantern) is not darkened.
  float hotB = smoothstep(.72,1.05,max(rgb.r,max(rgb.g,rgb.b)));
  endB = mix(endB,endB*vec3(.56,.5,.66),.85*backB*(1.-hotB));
  #ifdef FACETS
  // The sun's rim on a named tower: the walls turned toward the sun's side
  // and seen nearly edge-on, which the view narrows to a sliver at the
  // outline, take a hard warm line.
  vec3 nB = cross(dFdx(worldPoint),dFdy(worldPoint));
  nB *= inversesqrt(dot(nB,nB)+1e-12);
  if(namedB*sunsetB*(1.-night)>.001){
    vec2 sideB = nB.xz*inversesqrt(dot(nB.xz,nB.xz)+1e-6);
    vec2 sunHB = normalize(sun.xz), rayHB = rayB.xz*inversesqrt(dot(rayB.xz,rayB.xz)+1e-6);
    vec2 acrossSunB = sunHB-rayHB*dot(sunHB,rayHB);
    acrossSunB *= inversesqrt(dot(acrossSunB,acrossSunB)+1e-6);
    float towardB = smoothstep(.35,.8,dot(sideB,acrossSunB));
    float edgeB = (1.-smoothstep(.1,.42,abs(dot(nB,rayB))))*(1.-smoothstep(.3,.6,abs(nB.y)));
    endB += vec3(1.25,.74,.42)*towardB*edgeB*namedB*sunsetB*(1.-night)*1.5;
  }
  #endif
  // The rim on the sun's side of the outline: the strips there, as the
  // viewer sees it, take the sun's hard warm line.
  if(stripB>0.){
    vec2 sunRB = normalize(sun.xz), rayRB = rayB.xz*inversesqrt(dot(rayB.xz,rayB.xz)+1e-6);
    vec2 acrossRB = sunRB-rayRB*dot(sunRB,rayRB);
    acrossRB *= inversesqrt(dot(acrossRB,acrossRB)+1e-6);
    float sunSideB = smoothstep(.15,.45,dot(worldPoint.xz-atB.xy,acrossRB)/max(atB.z*.5,1.));
    endB = mix(endB,vec3(1.5,1.02,.66),sunSideB*sunsetB*(1.-night));
  }
  return endB;`]
  ]
  return edits.reduce((text,[from,to]) => {
    if (text.split(from).length !== 2) throw new Error('The air changed: '+from)
    return text.replace(from,to)
  },air)
}
