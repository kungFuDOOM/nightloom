import {DataTexture,LinearFilter} from 'three'
import {surfaces} from '../borough/shell.js'
import {wear} from '../borough/wear.js'
import {bays} from '../borough/fronts.js'
import {rng} from '../batch.js'

// Collect the two directions of runoff separately. Where the alleys meet,
// the band nearest the wall turns the corner with it. One metre per texel.
// R/G measure the return to a wall by axis. B carries a warm or cold wash.
// A names the paving and the side of the run, with half steps at doorways.
const width=94*16, depth=72*6
const districts=['seaport','battery','bourse','orchestra']

function survey(data,p) {
  const family=districts.indexOf(p.district)+1
  if (!family) return
  const start=4*(94*p.k+72*width*p.n)
  for(let j=0;j<72;j++)for(let i=0;i<94;i++){
    const a=start+4*(j*width+i)
    data[a]=data[a+1]=255
    data[a+2]=128
    data[a+3]=family*50
  }
  for(const m of p.masses) if(m.ground) for(const f of m.faces) {
    if (f.hidden || !f.openings?.length) continue
    const {nx,nz,x,z}=f
    const u=Math.abs(nz)*f.width*.5, v=Math.abs(nx)*f.width*.5
    const l=Math.max(0,Math.floor(x-u-7)), r=Math.min(94,Math.ceil(x+u+7))
    const b=Math.max(0,Math.floor(z-v-7)), t=Math.min(72,Math.ceil(z+v+7))
    const axis=Math.abs(nx)>.7?0:1
    const side=(axis===0?nx:nz)>0?16:-16
    const rand=rng(f.seed^0x314213)
    const grid=bays(f)
    const lamps=Array.from({length:grid.cols},()=>rand()>.58?(rand()>.23?124:-121):0)
    for(let j=b;j<t;j++)for(let i=l;i<r;i++){
      const dx=i+.5-x,dz=j+.5-z
      const out=dx*nx+dz*nz
      if(out<-.72 || out>6)continue
      const along=dx*nz-dz*nx
      const end=Math.max(0,Math.abs(along)-f.width*.5)
      if(end>6)continue
      const a=start+4*(j*width+i)
      const d=(1+(end>0?Math.sqrt(out*out+end*end):out))*36
      if(d<Math.min(data[a],data[a+1])){
        const door=f.doors?.some(([l,r])=>along>l-.48 && along<r+.48)
        data[a+3]=family*50+(door?side*.5:side)
      }
      data[a+axis]=Math.min(data[a+axis],d+.5)
      const lamp=lamps[Math.round((along-grid.x0)/grid.w)]
      if(lamp && out>=0){
        const cast=lamp*(1.-out/6)
        if(Math.abs(cast)>Math.abs(data[a+2]-128))data[a+2]=128+cast
      }
    }
  }
  // Leave the geometry of the compass court to its own stone setter.
  if(p.customCourt)for(let j=0;j<72;j++)for(let i=0;i<94;i++)data[start+4*(j*width+i)+3]=250
}

const lanes=/* glsl */`
if(dist<75.){
  vec2 grid=(p.xz+vec2(932.,787.))/vec2(118.,96.);
  vec2 address=floor(grid)*vec2(1.,-1.);
  vec2 local=fract(grid)*vec2(118.,96.)-12.;
  vec2 edge=min(local,vec2(94.,72.)-local);
  vec4 plan=texture2D(lanePlan,(address+local/vec2(94.,72.))/vec2(16.,6.));
  float activeEdge=smoothstep(2.,4.5,min(edge.x,edge.y));
  if(plan.a>.1 && activeEdge>0. && min(address.x,address.y)>=0. && address.x<16. && address.y<6.){
    float block=round(plan.a*5.1);
    float band=(plan.a*255.-50.*block)/16.;
    float side=clamp(band*2.,-1.,1.);
    float open=smoothstep(.56,.91,abs(band));
    bool dock=block==1., park=block==2., bank=block==3. || block==5., hall=block==4.;
    vec2 setback=plan.rg*7.08333-1.;
    bool vertical=setback.x<setback.y;
    float d=min(setback.x,setback.y);
    vec2 q=vertical?p.zx:p.xz;
    float key=fract(dot(address,vec2(.731,.294)));
    vec2 baseUV=(p.xz+(b.gr-.5)*.079+(s.ga-.5)*.062);
    vec4 mark=texture2D(laneMarks,(baseUV+key*19.)/32.);
    float grain=(mark.b-.47)*.43+(s.r-.5)*.33+(b.a-.5)*.34;
    float cut=1.11+.76*key+side*(.16+.31*key);
    float road=smoothstep(cut-.035,cut+.035,d+grain*.06);

    // Wharf setts, slate flags, veined granite, and basketweave in the
    // theatre yards. Keep large unbroken slabs under the cellar doors.
    vec2 span=dock?vec2(.47,.235):park?vec2(.97,.62):bank?vec2(1.17):vec2(.58,.29);
    vec2 survey=mix(p.xz,baseUV,bank?.39:.72);
    if(bank)survey=vec2(survey.x+survey.y,survey.x-survey.y)*.7071;
    if(hall && mod(dot(floor(survey/.58),vec2(1.)),2.)>.5)survey=survey.yx;
    vec2 pixelSize=fwidth(p.xz);
    float blur=max(pixelSize.x,pixelSize.y);
    vec2 sett=survey/span, footprint=pixelSize/span;
    if(bank)footprint=vec2(footprint.x+footprint.y)*.7071;
    if(park||dock)sett.x+=.5*mod(floor(sett.y),2.);
    vec2 id=floor(sett), corner=min(fract(sett),1.-fract(sett))*span;
    float noise=fract(dot(id,vec2(.4127,.6513))+.13*id.x*fract(id.y*.37));
    vec2 seam=1.-smoothstep(vec2(.003),vec2(.019)+footprint*span,corner);
    float heel=1.-smoothstep(.11,.56,max(footprint.x,footprint.y));
    float gap=max(seam.x,seam.y);
    float relief=(noise-.5)*.41-.54*gap;
    relief+=.29*(1.-smoothstep(.003,.035,abs(corner.y-.025)))*step(fract(sett.y),.5);
    vec3 color=dock?vec3(.91,.75,.73):park?vec3(.74,.88,.92):
               bank?vec3(.8,.85,.94):vec3(.99,.76,.81);
    if(bank)color*=1.-.43*(1.-smoothstep(.07,.099,corner.x+corner.y))*heel;
    vec3 lane=lit*color*(1.+relief*heel+grain*.37);
    float patchwork=smoothstep(.19,.62,mark.r+grain*.58)*step(block,4.);
    lane=mix(lane,lit*(.64+grain*.45+mark.r*.12),patchwork);
    float tar=smoothstep(.12,.52,mark.a)*step(block,4.);
    lane*=1.-tar*(.39+.29*grain);
    vec3 stripe=dock?vec3(.72,.46,.21):vec3(.53,.46,.41);
    if(!bank)lane=mix(lane,stripe*(.94+grain),open*.71*smoothstep(.7,.99,mark.a+grain*.22));
    lane=mix(stone,lane,road);

    // Dressed stone and a slot drain. Worn ochre wheel guards at the
    // old docks, bright metal elsewhere. The fillet breaks at crossways.
    float at=abs(d-cut+grain*.044);
    float sharp=(1.-smoothstep(8.,27.,dist))*(1.-smoothstep(.047,.21,blur));
    float drain=1.-smoothstep(.082,.121,at);
    float steel=1.-smoothstep(.014,.044,abs(at-.142));
    float rung=abs(fract(q.x*6.)-.5);
    float stops=smoothstep(.12,.23,rung)*(.98-smoothstep(.058,.15,blur))+grain;
    lane*=1.-drain*(.55-stops*sharp*.26);
    vec3 alloy=dock||hall?vec3(.94,.55,.24):bank?vec3(.94,.81,.57):vec3(.38,.65,.62);
    float flash=clamp(.52+grain*1.9+.28*s.r,0.,1.);
    lane+=alloy*(steel*sharp*.24*flash);
    float run=fract(q.x*.067+key+.41*side);
    float width=d-cut-.33;
    float guide=(1.-smoothstep(.031,.063,abs(width)))*smoothstep(.38,.45,run+grain*.31);
    float wear=smoothstep(.43,.74,flash)*open;
    if(bank || hall){
      // Polished lozenges between the banks. Sunbursts on the old
      // brass strip along one side of a theatre landing.
      float axis=abs(fract(q.x*.63)-.5)*1.5;
      float inlay=axis+abs(width)*1.58;
      float diamond=1.-smoothstep(.27,.32,inlay);
      float trim=(1.-smoothstep(.009,.034+blur,abs(inlay-.31)))*(.04/(.04+blur));
      if(hall)diamond*=mix(.65,step(.34,fract(atan(width,.001+axis)*4.)),1.-smoothstep(.012,.047,blur));
      lane=mix(lane,lit*vec3(.39,.69,.63),diamond*sharp*.86*open);
      guide=max(trim,guide*(1.-diamond))*(.59+.38*side);
    }else if(dock){
      float bar=abs(fract(q.x*1.23+d*.73)-.5);
      float stop=step(.34,bar)*step(abs(width-.33),.256)*step(.81,run);
      guide=max(stop,guide*(.66+.34*side));
    }
    lane=mix(lane,alloy*(.76+grain),guide*wear*(park?.44:.83)*sharp);
    lane*=.56+.44*smoothstep(.16,1.57,d+grain*.32);

    // Broken bands of sky and reflected window light on shallow water.
    float depth=mark.g+grain*.61+scuff.g*.42;
    float wet=smoothstep(.18,.87,depth);
    float pool=smoothstep(.61,.73,depth);
    float bay=plan.b*2.-1.;
    vec3 light=bay>0.?vec3(1.06,.415,.18):vec3(.16,.69,.89);
    vec3 blue=mix(vec3(.19,.318,.54),vec3(.075,.156,.33),night);
    vec3 water=blue*(.3+rim*.82+grain)+glints*.7;
    water+=light*abs(bay)*(.31+.32*rim+grain);
    lane=mix(lane,lane*.69+water*.33,wet);
    lane=mix(lane,water,.55*pool);
    lane+=light*abs(bay)*(.117+grain*.35);
    lane+=blue*(.12+.54*rim)*smoothstep(.69,.83,mark.b)*pool;
    stone=mix(stone,lane,activeEdge*(1.-smoothstep(31.,75.,dist)));
  }
}
`

export function paving(ctx){
  const material=surfaces(ctx,undefined,lanes)
  if(!material.uniforms.strokeSheet)return {material,dress(){}}
  const map=new DataTexture(new Uint8Array(width*depth*4),width,depth)
  map.minFilter=map.magFilter=LinearFilter
  map.needsUpdate=true
  material.uniforms.lanePlan={value:map}
  material.uniforms.laneMarks={value:wear(ctx)}
  map.onUpdate=()=>{
    map.image.data=null
    map.onUpdate=null
  }
  material.fragmentShader='uniform sampler2D lanePlan,laneMarks;\n'+material.fragmentShader
  return {material,dress:p=>survey(map.image.data,p)}
}
