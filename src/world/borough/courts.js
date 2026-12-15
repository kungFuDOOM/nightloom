import {DataTexture} from 'three'
import {wear} from './wear.js'
import {surfaces} from './shell.js'
import {cutOut} from './plan.js'

const trades=['slip','press','mint','college']

// Find a single clear cartway inside each block. Measure between the
// opposing walls, then trim its ends around any intervening structure.
// A texel per block records the trade, axis, centre and two end stops.
function lane(data,p){
  const trade=1+trades.indexOf(p.district)
  // The sculpture gardens have their own paving and survey lines.
  if(!trade || [609,612,613,615,708].includes(p.k*100+p.n))return
  const at=4*((p.n+1)*23+p.k+11)
  data[at]=trade*2
  const walls=[], buildings=[]
  for(const m of p.masses)if(m.ground){
    buildings.push(m.points)
    for(const f of m.faces){
      if(!f.street && !f.hidden && f.width>4 && f.openings?.length)walls.push(f)
    }
  }
  let best=6
  for(const f of walls) {
    const vertical=f.nx>.99
    if(!vertical && f.nz<.99)continue
    const start=vertical?f.z:f.x
    const base=vertical?f.x:f.z
    for(const g of walls){
      if(f===g || (vertical?g.nx:g.nz)>-.99)continue
      const next=vertical?g.z:g.x, edge=vertical?g.x:g.z
      const span=edge-base
      if(span<3.6 || span>21)continue
      const l=Math.max(3,start-f.width/2,next-g.width/2)
      const r=Math.min(51,start+f.width/2,next+g.width/2)
      if(r-l<6)continue
      const mid=(base+edge)*.5
      const axis=vertical?{x:mid-1.41,z:0,nx:1,nz:0}:{x:0,z:mid-1.41,nx:0,nz:1}
      const runs=vertical?[[-r,-l]]:[[l,r]]
      for(const points of buildings)cutOut(axis,points,2.82,runs)
      for(const [a,b] of runs){
        const score=(b-a)*Math.min(1,span/(trade===4?12:8))
        if(score<=best)continue
        best=score
        data[at]=trade*2+Number(vertical)
        data[at+1]=Math.round(4*mid)
        data[at+2]=Math.round(4*(vertical?-b:a))
        data[at+3]=Math.round(4*(vertical?-a:b))
      }
    }
  }
}

const paving=/* glsl */`
if(dist<66.){
  vec2 lot=floor((p.xz+vec2(29.,39.))/vec2(82.,74.));
  vec2 local=p.xz-lot*vec2(82.,74.)+vec2(16.,29.);
  if(lot.y<0.)local.y+=7.;
  vec2 boundary=min(local,vec2(56.,54.)-local);
  vec4 survey=round(texture2D(cartways,(lot+vec2(11.5,1.5))/vec2(23.,18.))*255.);
  float edgeFade=smoothstep(2.35,4.56,min(boundary.x,boundary.y));
  if(survey.r>0. && edgeFade>0.){
    float family=floor(survey.r*.5), key=fract(dot(lot,vec2(.611,.731)));
    bool slip=family==1., press=family==2., mint=family==3., college=family==4.;
    vec2 axis=mod(survey.r,2.)>0.?local.yx:local;
    float start=survey.b*.25, end=survey.a*.25;
    float x=axis.x-start, y=axis.y-survey.g*.25;
    float strip=min(x,end-axis.x);
    vec2 pixel=fwidth(axis);
    float blur=max(pixel.x,pixel.y);
    float detail=1.-smoothstep(.064,.24,blur);
    float open=smoothstep(.18,1.36,strip)*smoothstep(.33,1.39,wall);
    vec2 coord=(axis+18.4*key+(s.rg-.5)*.14+(b.ba-.5)*.12)/32.;
    vec4 brush=texture2D(laneMarks,coord);
    float scratch=(brush.b-.47)*.47+(b.g-.5)*.23+(s.r-.5)*.31;
    vec3 color=slip?vec3(.82,.96,1.03):press?vec3(1.04,.9,.84):
               mint?vec3(.85,.98,1.03):vec3(1.,.93,.83);
    vec3 flag=stone*color*(1.+scratch*.44);
    float repair=smoothstep(.16,.67,brush.r+scratch*.6);
    flag=mix(flag,lit*(.69+scratch*.47),repair*(slip?.91:.62));
    flag*=1.-smoothstep(.16,.54,brush.a)*(.37+scratch*.31);
    vec3 copper=vec3(.79,.48,.22), blue=vec3(.29,.62,.67);
    float worn=smoothstep(.31,.82,brush.b+scratch+.16-repair*.22);
    float patina=smoothstep(.61,.84,brush.a+scratch*.4);
    vec3 accent=slip?vec3(.86,.45,.23):college?vec3(.89,.64,.29):blue;
    flag+=accent*.38*patina;
    float line=0.;
    vec3 glaze=copper;
    if(slip){
      // Paired grooves left by the freight carts, with a thin metallic
      // crown and intermittent ties showing through the old pitch.
      float track=abs(abs(y)-.79+scratch*.043);
      float ties=step(.82,fract(x*.77))*step(abs(y),1.15)*smoothstep(.35,.64,s.r+scratch);
      flag*=1.-open*(.48*(1.-smoothstep(.046,.142,track))+.18*ties*detail);
      line=(1.-smoothstep(.012,.047,track))+.63*step(.68,fract(x*.38))*
           (1.-smoothstep(.06,.1,abs(y+1.19)));
      glaze=mix(vec3(.53,.54,.57),copper,step(1.,-y));
    }else if(press){
      // Worn press-bed skids and the last flecks of coloured ink
      // around the slugs where each loading run used to start.
      float path=y+.45*sign(key-.5);
      float groove=abs(abs(path)-.71+scratch*.21+.16*(s.g-.5));
      float smear=1.-smoothstep(.03,.34,groove+scratch*.18);
      flag*=1.-open*smear*(.19+scratch*.57+.42*(s.a-.5));
      float shoe=abs(fract((x+key*5.)*.107)-.5)*9.34;
      float box=max(shoe-.67,abs(path)-1.28);
      float ring=length(vec2(shoe,path));
      float corner=step(.81,abs(path));
      line=(1.-smoothstep(.019,.068,abs(box)))*corner;
      if(key<.53)line+=1.-smoothstep(.014,.066,abs(ring-.44));
      else line+=.83*step(.14,abs(path))*step(abs(path),.53)*step(.51,fract(shoe*4.))*step(shoe,.48);
      glaze=path>0.?blue:mix(copper,vec3(.86,.29,.31),key);
    }else if(mint){
      // Bottle-green strips and a broken brass thread through the
      // counting-house courts. A round seal covers the centre join.
      float band=abs(abs(y)-.97);
      float center=abs(fract(x*.093+key)-.5)*10.75;
      float coin=length(vec2(center,y));
      float seal=1.-smoothstep(.4,.46,coin);
      float green=max(seal,1.-smoothstep(.13,.166,band));
      flag=mix(flag,lit*vec3(.35,.64,.68),open*green*.87);
      line=max(1.-smoothstep(.018,.046,abs(band-.18)),1.-smoothstep(.021,.056,abs(coin-.32)));
      line=max(line,seal*(1.-smoothstep(.09,.14,center+abs(y))));
      glaze=vec3(.86,.64,.34);
    }else{
      // Scuffed chalk courts, circles drawn through a grid of squares.
      float game=x-(end-start)*(.38+key*.34)+scratch*.036;
      float box=max(abs(game)-2.79,abs(y)-.93);
      float grid=min(abs(fract(game/.93+.5)-.5)*.93,abs(y));
      line=1.-smoothstep(.009,.047,min(abs(box),box<0.?grid:10.));
      line=max(line,1.-smoothstep(.012,.051,abs(length(vec2(game,y))-.72)));
      glaze=y>0.?vec3(.8,.69,.6):vec3(.57,.76,.78);
      float notes=smoothstep(.58,.83,brush.b+scratch*.33);
      flag+=vec3(.17,.088,.018)*notes*(1.-smoothstep(.95,3.7,wall));
    }
    flag=mix(flag,glaze*(.82+scratch),open*detail*worn*line*.67);
    float basin=brush.g+scratch*.65+scuff.g*.49;
    float wet=smoothstep(.28,.81,basin);
    float pool=smoothstep(.6,.77,basin);
    float gleam=smoothstep(.48,.71,s.r+scratch);
    float window=abs(fract(axis.x*.091+key)-.5);
    float splash=smoothstep(.29,.5,window+scratch*.26);
    vec3 lamp=mix(vec3(.15,.56,.71),vec3(.98,.37,.17),step(.15,y));
    vec3 sky=mix(vec3(.17,.31,.53),vec3(.08,.15,.31),night);
    vec3 poolLight=sky*(.34+.77*rim+scratch)+glints*.56;
    poolLight+=vec3(.34,.128,.064)*gleam*(.28+.44*rim);
    poolLight+=lamp*splash*(.09+.23*rim);
    flag+=lamp*splash*(.075+scratch*.12);
    flag=mix(flag,flag*.75+poolLight*.29,wet);
    flag=mix(flag,poolLight,pool*.57);
    flag*=.69+.31*smoothstep(.32,1.53,wall+scratch);
    stone=mix(stone,flag,edgeFade*(1.-smoothstep(28.,66.,dist)));
  }
}
`

export function courts(ctx){
  const material=surfaces(ctx,undefined,paving)
  if(!material.uniforms.strokeSheet)return {material,dress(){}}
  const map=new DataTexture(new Uint8Array(23*18*4),23,18)
  map.needsUpdate=true
  material.uniforms.cartways={value:map}
  material.uniforms.laneMarks={value:wear(ctx)}
  material.fragmentShader='uniform sampler2D cartways,laneMarks;\n'+material.fragmentShader
  return {material,dress:p=>lane(map.image.data,p)}
}
