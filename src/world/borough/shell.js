import {Vector3} from 'three'
import {atlas} from './atlas.js'
import {felt} from './felt.js'
import {court} from './court.js'

// A section through the roof edge. Weathered brass and stone catch a thin
// line of amber light above the cold violet underside. Convex corners use
// a mitre, including on the facets of curved shopfronts and office towers.
function rim(m, i) {
  const count=m.faces.length
  const a=m.faces[(i+count-1)%count], b=m.faces[i]
  const [x,z]=m.points[i]
  const d=m.lip/Math.max(.35,1+a.nx*b.nx+a.nz*b.nz)
  return [x+(a.nx+b.nx)*d,z+(a.nz+b.nz)*d]
}

// Keep a continuous indexed ribbon around each edge. The two horizontal
// rings share every corner, but the vertical pieces need a hard normal and
// their own origin for the cast moulding.
const point=new Vector3()
function ribbon(b,faces,inside,outside,y,style,up) {
  const n=faces.length, start=b._count
  b._reserve(n*2,n*6,style)
  b._normal(point.set(0,up,0))
  for (let i=0;i<n;i++) {
    const a=outside[i], c=inside[i]
    b._vertex(point.set(a[0],y,a[1]),0,0)
    b._vertex(point.set(c[0],y,c[1]),0,1)
    if (faces[i].hidden) continue
    const j=start+i*2, k=i===n-1?start:j+2
    b._face(j,k,k+1)
    b._face(j,k+1,j+1)
  }
}

export function roof(b,m) {
  const {top:y,base,points:q,faces,tar,lip,cornice}=m
  let cx=0,cz=0
  for (const point of q) {cx+=point[0];cz+=point[1]}
  cx/=q.length
  cz/=q.length
  const skin={kind:'tar',color:tar}
  const coping={kind:m.kind==='iron'?'zinc':'stone',color:cornice}
  const underside={kind:'iron',color:cornice,ao:.62}
  // Five bits of angle and six bits of offset fit a half-float exactly.
  const heading=(Math.round(m.yaw*16/Math.PI)+(m.d>m.w?8:0)+(m.seed&1)*16)&31
  const finish=heading*64+(Math.imul(m.seed^m.seed>>>15,0x4b6249ab)>>>26)
  const slab=Math.min(.42,(y-base)*.4)
  const start=b._count, n=q.length
  b._reserve(n*2,n*3,skin)
  b._normal(point.set(0,1,0))
  // Per-face centre UVs give the meter distance to the flashing even
  // on a long, narrow factory or a chamfered end wall.
  for (let i=0;i<q.length;i++) {
    const f=faces[i], [x,z]=q[i]
    const h=(f.x-cx)*f.nx+(f.z-cz)*f.nz
    b._vertex(point.set(x,y,z),0,finish)
    b._vertex(point.set(cx,y,cz),h,finish)
    const j=start+i*2
    b._face(j,i===n-1?start:j+2,j+1)
  }
  if (!lip) return
  const outer=q.map((_,i)=>rim(m,i))
  ribbon(b,faces,q,outer,y,coping,1)
  ribbon(b,faces,outer,q,y-slab,underside,-1)
  b._reserve(n*4,n*6,coping)
  for (let i=0;i<n;i++) {
    if (faces[i].hidden) continue
    const [a,c]=outer[i],[d,e]=outer[(i+1)%n]
    const w=faces[i].width,t=b._count
    b._normal(point.set(c-e,0,d-a).normalize())
    b._vertex(point.set(a,y-slab,c),0,0)
    b._vertex(point.set(d,y-slab,e),w,0)
    b._vertex(point.set(d,y,e),w,1)
    b._vertex(point.set(a,y,c),0,1)
    b._face(t,t+1,t+2)
    b._face(t,t+2,t+3)
  }
}

// Roll out the felt along the longer dimension of the roof like the trim
// and service runs. The offset keeps neighbouring buildings independent.
const bend = /* glsl */`
  float code=uv.y;
  float yaw=floor(code/64.)*.19634954;
  vec2 axis=vec2(cos(yaw),sin(yaw));
  vec2 start=fract(mod(code,64.)*vec2(.421875,.703125))*48.;
  roofSheet=mat2(axis,vec2(-axis.y,axis.x))*wp.xz+start;
`

const finish = extra=> /* glsl */`
if(k==7){
  vec2 sheet=roofSheet;
  vec3 seal=texture2D(feltPlate,(sheet+(s.ba-.5)*.097)/48.).rgb;
  vec4 drag=texture2D(strokeSheet,sheet*vec2(.043,.218));
  float grain=(b.g-.5)*.24+(drag.a-.5)*.47+(s.g-.5)*.36;
  float high=smoothstep(165.,535.,dist);
  float edgeShade=.43+.57*smoothstep(.13,1.32+high*1.67,vCard.x+grain*.28);
  float age=seal.r-.53;
  float wet=smoothstep(.16,.53,seal.g+grain*.69);
  float water=smoothstep(.59,.79,seal.g+grain*.88);
  float silver=smoothstep(.065,.41,seal.b+grain*.27);
  float streak=.56*grain+.28*(drag.b-.5);
  vec3 roofing=(ambient*.94+direct*.73+fresnel*.61+glints*.48)*(1.+age*.89+streak);
  float across=pow(max(dot(reflect(-eye,N),sun),0.),7.);
  vec3 sky=mix(vec3(.154,.31,.54),vec3(.088,.128,.32),night);
  sky+=bright*across*vec3(.69,.28,.09);
  vec3 reflection=sky*(.43+.85*rim)+glints*(.56+rim);
  roofing+=silver*(sky*.18+vec3(.058,.053,.048)+solar*(.071+streak*.17));
  roofing=mix(roofing,roofing*.69+reflection*.31,wet);
  roofing=mix(roofing,reflection,water*.71);
  roofing+=water*step(.48,drag.r+grain)*smoothstep(.77,.98,across)*solar*.74;
  if(high>0.){
    // Whole groups of roofs move between a cold indigo and reflected
    // copper. This pass shares the long strokes on the walls below.
    vec2 wash=texture2D(strokeSheet,p.xz/vec2(2180.,1810.)+vec2(.291,.212)).ra-.5;
    float lot=fract(vCard.y*.61803);
    float warmth=smoothstep(-.33,.33,vTint.r-vTint.b+wash.x*.89);
    vec3 oxide=mix(vec3(.053,.192,.28),vec3(.42,.112,.065),warmth);
    vec3 reflected=mix(vec3(.259,.627,.958),vec3(1.56,.735,.224),warmth);
    float body=dot(vTint,vec3(.46,.35,.19));
    float ageLight=smoothstep(.18,.51,body+wash.y*.206);
    vec3 field=roofing*(.54+ageLight*.6+.37*wash.y);
    field+=oxide*(ageLight*.57+grain*.26)*(.38+.77*bright);
    field+=reflected*(wet*.094+silver*(.18+lot*.34))*(.64+.5*bright);
    float glint=smoothstep(.125,.59,seal.b)*smoothstep(.44,.87,lot+wash.y);
    field+=glint*reflected*(.59+bright*.87+across*.61);
    roofing=mix(roofing,field,high);
  }
  lit=mix(lit,roofing*edgeShade,paint);
} else if(k==2 && N.y>.8 && p.y< -19. && dist<139.){
  bool bond=vCard.x<0., mill=vCard.y<0.;
  vec2 size=bond?vec2(.54,.26):mill?vec2(1.66,2.18):vec2(1.84,1.24);
  vec2 cab=(p.xz+(b.rg-.5)*.017+(s.ga-.5)*.023)/size;
  vec2 pixel=fwidth(cab);
  if(bond) cab.x+=.5*mod(floor(cab.y),2.);
  vec2 brick=floor(cab);
  vec2 crack=min(fract(cab),1.-fract(cab))*size;
  vec2 line=1.-smoothstep(vec2(.003),vec2(.011)+pixel*size,crack);
  line*=1.-smoothstep(vec2(.07),vec2(.41),pixel);
  float relief=1.-smoothstep(.14,.59,max(pixel.x,pixel.y));
  float mortar=max(line.x,line.y)*(bond?relief:1.);
  float tone=fract(dot(brick,vec2(.642,.367))+.191*fract(brick.x*.19)*brick.y);
  float dust=(b.r-.5)*.45+(s.a-.5)*.61;
  float wall=4.-8.*textureLod(feltPlate,abs(vCard),0.).a;
  float grit=1.-smoothstep(.17,1.52,wall+.44*dust);
  vec3 scuff=texture2D(feltPlate,(p.xz+(b.gr-.5)*.12)/31.).rgb;
  float rain=smoothstep(.21,.59,scuff.g+dust*.52+grit*.15);
  vec3 stone=lit*(1.+(tone-.5)*.205*relief-.37*mortar+dust*.18);
  if(bond) stone*=vec3(1.08,.87,.8)+vec3(.11,-.021,-.09)*(tone-.5)*relief;
  if(mill) stone*=vec3(.7,.75,.84)*(.86+.31*scuff.r);
  vec3 puddle=mix(vec3(.138,.205,.37),vec3(.049,.074,.17),night);
  puddle+=glints*.77+vec3(.19,.081,.043)*smoothstep(.41,.78,peak);
  stone=mix(stone,stone*.49+puddle*(.39+.63*rim),rain*.76);
  stone*=1.-grit*(.36+.068*dust);
  ${extra}
  lit=mix(lit,stone,paint*(1.-smoothstep(55.,139.,dist)));
} else if((k==2||k==5) && abs(N.y)<.2){
  float rib=smoothstep(.05,.16,vCard.y)*(1.-smoothstep(.25,.34,vCard.y));
  float glint=smoothstep(.72,.79,vCard.y)*(1.-smoothstep(.89,1.,vCard.y));
  lit*=1.+(.24*glint-.26*rib)*paint*(1.-smoothstep(90.,255.,dist));
}
`

export function surfaces(ctx,aerial,extra='') {
  const bendDecl='varying vec2 roofSheet;\n'
  const material=ctx.material({
    name:'Lead, stone and bitumen',finish:finish(extra),bend,bendDecl,aerial,
    uniforms:{feltPlate:{value:atlas(ctx,felt)}}
  })
  material.fragmentShader=bendDecl+'uniform sampler2D feltPlate;\n'+material.fragmentShader
  return material
}

export function paving(b,p,material) {
  const x=p.width, z=p.depth, y=-19.06
  const uv=court(material?.uniforms?.feltPlate?.value,p)
  b.quad([0,y,z],[x,y,z],[x,y,0],[0,y,0],{kind:'stone',color:p.paving},uv)
}
