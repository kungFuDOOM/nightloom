import { ornaments } from '../haze.js'

// The glass in a navigation lantern subtends a fraction of a pixel at
// skyline distance. Widen its brilliant centre to a pen point in the
// plane of the camera while its ironwork stays on the ground.
const beacon=/* glsl */`
  if(surface.x>14.5 && surface.z<.5){
    vec2 uvCorner=uv-.5;
    vec2 dimensions=vec2(.53,.72);
    vec2 offset=uvCorner*dimensions;
    wp-=vec3(norm.z*offset.x,offset.y,-norm.x*offset.x);
    float radius=distance(cameraPosition,wp);
    float gain=smoothstep(128.,800.,radius);
    float turn=sin(wp.x*.102+wp.z*.097+time*2.18);
    float flare=pow(.5+.5*turn,4.);
    pigment*=.84+.43*flare;
    vec2 size=dimensions+gain*min(2.46,radius*.00187)*mix(.81,1.18,flare);
    vec3 right=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x);
    vec3 vertical=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y);
    wp+=right*(uvCorner.x*size.x)+vertical*(uvCorner.y*size.y);
  }
`

// Deck coordinates measure distance to a side and to the end of the
// pier. Scale the inlaid light strips out to a thin line on the skyline,
// with small pools of colour from the wharf lamps along each edge.
const apron=/* glsl */`
  float wharfRange=length(vPoint-cameraPosition);
  float miniature=smoothstep(96.,550.,wharfRange);
  // A rubbed tar strip carries a row of brass studs across the
  // vertical wall, after individual fenders are too small to read.
  if(vPoint.y< -19.16 && wharfRange>105. && abs(vForm.y)<.2){
    float u=dot(vPoint.xz,vec2(vForm.z,-vForm.x));
    float joint=abs(mod(u+1.,5.24)-2.62);
    float rubber=1.-smoothstep(.14,.46,joint);
    float brass=1.-smoothstep(.03,.32,abs(vPoint.y+19.89));
    float slot=max(.0,vPoint.y+22.)*.243;
    vec3 wall=gl_FragColor.rgb*(.58+.52*slot-.31*rubber);
    wall+=vec3(.76,.33,.144)*rubber*brass;
    gl_FragColor.rgb=mix(gl_FragColor.rgb,wall,smoothstep(105.,187.,wharfRange));
  }
  if(miniature>0. && abs(vSurface.z-.96875)<.001){
    vec2 metres=vCard;
    float shore=min(metres.x,metres.y);
    float along=max(metres.x,metres.y);
    float pen=clamp(wharfRange*.00118,.23,2.35);
    float band=1.-smoothstep(.23,1.35+pen,shore);
    float kerb=1.-smoothstep(.12,.54+pen,abs(shore-.67));
    float foot=1.-smoothstep(1.,4.+pen,shore);
    float pocket=1.-smoothstep(.42,1.17+.63*pen,abs(mod(along,7.)-3.5));
    float flame=cos(.143*vPoint.x+.166*vPoint.z-time*.89);
    float leaf=.5+.5*sin(vPoint.x*.014+vPoint.z*.057);
    vec3 bronze=mix(vec3(1.,.342,.227),vec3(1.,.757,.476),leaf);
    vec3 lamp=mix(bronze,vec3(.346,.84,.952),smoothstep(.823,.931,leaf));
    vec3 wash=gl_FragColor.rgb;
    wash*=vec3(.69,.70,.81)-band*.28;
    wash+=kerb*bronze*mix(.226,.132,night);
    wash+=lamp*foot*pocket*(.59+.28*flame)*mix(1.,1.43,night);
    float deck=smoothstep(94.,281.,wharfRange);
    vec2 joints=metres/vec2(3.45,4.);
    vec2 seam=abs(fract(joints+.5)-.5);
    float gap=1.-smoothstep(.0,.061,min(seam.x,seam.y));
    float plate=scuff(floor(joints)+.5).r;
    float streak=scuff(metres*vec2(.19,.72)).g;
    vec3 tint=mix(vec3(.084,.073,.113),vec3(.282,.106,.027),plate);
    wash+=tint*(plate+streak-.83)*.62*(1.-night*.5);
    wash*=1.-.31*gap;
    gl_FragColor.rgb=mix(gl_FragColor.rgb,wash,deck*.758+miniature*.242);
  }
  if(miniature>0. && vPoint.y> -18.83 && vSurface.y==0.){
    vec3 normalOnPier=normalize(vForm);
    float cap=step(.81,normalOnPier.y);
    float light=max(0.,normalOnPier.x*.58-normalOnPier.z*.81);
    float warm=step(.075,vTint.r-vTint.b);
    vec3 alloy=mix(vec3(.247,.493,.554),vec3(.873,.409,.264),warm);
    float age=scuff(vPoint.xz*vec2(.142,.061)).r;
    vec3 roof=mix(vTint,alloy,.53)*(.89+.341*age);
    vec3 wall=vTint*(.55+.63*light)+vec3(.037,.014,.09);
    vec3 metal=mix(wall,roof,.82*cap);
    metal+=vec3(.253,.115,.048)*light;
    metal*=mix(vec3(1.),vec3(.47,.43,.64),night);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,metal,miniature*.65);
  }
  if(miniature>0. && vSurface.x>14.5 && vSurface.z<.5){
    float core=1.-smoothstep(.15,.791,length(vCard-.5));
    gl_FragColor.rgb*=mix(1.,.51+.67*core,miniature);
  }
`

export function quayMaterial(ctx){
  const material=ornaments(ctx)
  material.name='East River piers'
  material.userData.quayReflection=true
  if(material.uniforms.strokeSheet){
    material.vertexShader=material.vertexShader.replace('vPoint=wp;',beacon+'\n  vPoint=wp;')
    material.fragmentShader=material.fragmentShader.replace(/}\s*$/,apron+'\n}')
  }
  return material
}
