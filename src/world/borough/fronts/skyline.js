// The same broad lanes of warm and cold paint run through the roofs.
// vWard holds a district pigment in RGB and the building's value in A.
// Far away, break the great flat walls up with their glancing reflections.
export const longView = /* glsl */`
vec3 districtWall(vec3 wall, vec2 field, float sunward, vec3 eye, vec3 normal) {
  float rise=smoothstep(-8.,115.,vPoint.y);
  float warmth=clamp(.48+field.x*1.84+.42*(vWard.w-.5),.0,1.);
  vec3 group=mix(vec3(.027,.151,.307),vec3(.543,.148,.126),warmth);
  vec3 body=mix(vWard.rgb,group,.39);
  float glint=max(.0,dot(reflect(-eye,normal),sun));
  glint*=glint; glint*=glint;
  float daylight=1.-night;
  float weight=.62+.36*rise+.52*(vWard.w-.5)+.85*field.y;
  vec3 pigment=body*(.63+.82*sunward)*(.49+.51*daylight);
  vec3 shade=(wall*.84+pigment-.167)*weight;
  vec3 gold=vec3(.862,.469,.195)+vWard.rgb*.37;
  shade+=gold*glint*(.39+.61*rise)*daylight;
  return max(vec3(.024,.021,.067),shade);
}

// A run of light crosses adjoining bays. A glancing view sees a whole
// floor at once, so let that floor take over from individual tenants.
vec3 floorLight(Bay g, vec2 field, float aperture, vec2 lost) {
  uint seed=uint(vCourse.w);
  bool office=g.kind==6 || g.kind==7;
  vec3 storey=tickets(vec2(121.,g.cell.y),seed>>8u);
  float size=office?6.:3.;
  vec2 lease=vec2(floor((g.cell.x+floor(storey.y*size))/size),g.cell.y);
  vec3 run=tickets(lease,seed^0xca72u);
  float openLate=smoothstep(.713,.863,mix(run.r,storey.r,office?.49:.27));
  openLate*=smoothstep(.18,.39,storey.r);
  float landing=.735*smoothstep(.79,.936,storey.r);
  openLate=mix(openLate,landing,lost.x*.64);
  run=mix(run,storey,lost.x*.58);
  float blue=smoothstep(office?.35:.68,office?.52:.89,run.b-.43*field.x);
  vec3 amber=mix(vec3(1.61,.593,.18),vec3(1.62,1.092,.614),run.g);
  vec3 cold=mix(vec3(.395,.576,1.237),vec3(.549,1.331,1.62),storey.b);
  vec3 glow=mix(amber,cold,blue);
  glow=mix(glow,office?vec3(.76,.91,1.13):vec3(1.18,.69,.47),lost.y);
  float height=2.*g.halfSize.y;
  float stem=stroke(g.q.y+.19*height,.36*height,g.pixel.y);
  float lit=stem*.76+.43*aperture;
  float marks=mix(openLate,.116,lost.y);
  float intensity=.72+.32*vWard.w+.51*field.y;
  return glow*(intensity*marks*lit*(1.-.41*night));
}
`
