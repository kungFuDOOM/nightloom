import { Vector4 } from 'three'

// Track where Rook touched the water. A spinning camera or sudden change
// of heading leaves the rings where the hands actually hit the surface.
export function trail(ctx) {
  const last = Array.from({length:9},()=>new Vector4(0,0,0,0))
  const impact = new Vector4(0,0,0,0)
  let next=0, then=-1
  ctx.tick((t,dt,camera,p)=>{
    const a=ctx.action
    if (t<then || t-then>.3 || t===0) {
      for (const l of last) l.w=0
      next=t
    }
    then=t
    const wet = p && a?.mode==='swim'
    if (t>=next) {
      for (let j=last.length-1;j>1;j--) last[j].copy(last[j-1])
      last[1].copy(last[0])
      next=t+.115
    }
    if (wet) {
      const speed = Math.hypot(a.velocity?.x||0,a.velocity?.z||0)
      last[0].set(p.x,p.z,t,.2+.8*Math.min(1,speed/3))
    } else last[0].w=0
    if (a?.splashAge<2.8 && a.splashPoint) {
      impact.set(a.splashPoint.x,a.splashPoint.z,a.splashAge,Math.min(1,a.splash/26))
    } else impact.w=0
  })
  return {last:{value:last},impact:{value:impact}}
}

export const motion = /*glsl*/`
uniform vec4 impact, last[9];

float ripple(vec2 p, float chop, float stroke) {
  float wet=0.;
  if (impact.w>0.) {
    vec2 d=p-impact.xy;
    float age=impact.z;
    float r=.2+(2.+2.*impact.w)*age;
    float reach=length(d)+.12*chop;
    float crest=.14+.013*age;
    float ring=stripe(reach-r,crest,crest)+.46*stripe(reach-r+.34,.084,.075);
    float boiling=soft(reach/(.6+.48*r))*(1.-smoothstep(.13,1.6,age));
    wet=(ring+1.7*boiling)*(.41+.59*impact.w)*(1.-smoothstep(.18,2.8,age));
  }
  if (time-last[1].z<1.2 || last[0].w>0.) {
    for (int j=0;j<9;j++) {
      vec4 point=last[j];
      vec2 d=p-point.xy;
      if (point.w<=0. || dot(d,d)>9.) continue;
      float a=time-point.z;
      float radius=.32+1.31*a;
      float run=length(d)+.094*chop;
      float wake=stripe(run-radius,.095,.093)+.32*soft(run/(radius+.25));
      wet=max(wet,wake*point.w*(1.-smoothstep(.05,.97,a)));
    }
  }
  return wet*clamp(.72+stroke+chop*.7,.12,1.18);
}

// Bow feather, two fold lines in the displaced water, then the two
// lighter strands where foam churns up behind the screws.
vec3 froth(vec3 pigment, vec2 p, vec3 milk, float chop, float stroke, float nib, vec2 bank) {
  if (abs(p.x)>2340.) return pigment;
  float range=1.-smoothstep(2060.,2340.,abs(p.x));
  for (int i=0;i<ROUTES;i++) {
    vec4 boat=boats[i];
    vec2 d=p-boat.xy;
    d.y-=(bank.y-(bank.x+bank.y)*(boat.y+662.)/527.)*smoothstep(1510.,1672.,abs(p.x));
    if (abs(d.y)>38.) continue;
    float spacing=abs(boat.w);
    d.x-=spacing*floor(d.x/spacing+.5);
    float size=boat.z;
    float aft=size-d.x*sign(boat.w);
    if (aft< -2. || aft>size*7.) continue;
    float run=aft-size*2.;
    float beam=min(5.1,.23*size+1.7);
    float width=abs(d.y+(.31+min(.85,.023*aft))*chop);
    float entry=smoothstep(-2.,size*.39,aft);
    float reach=smoothstep(-1.,1.9,aft)*(1.-smoothstep(size*2.1,size*7.,aft));
    float front=width-.183*aft-beam*.87*entry;
    float side=width-abs(.039*run)-beam;
    float cut=stripe(front,.43,.35)+.68*stripe(front+.8,.12,.1);
    float fold=stripe(front,1.3,1.24)+.44*stripe(front+3.,1.8,1.55);
    float churn=soft((width-.4*beam)/(1.2+.118*max(0.,run)));
    float thread=stripe(side,.31,.23)*(1.-smoothstep(1.,9.,run));
    float tail=smoothstep(-2.,2.,run)*churn;
    float tooth=sin(run*3.37-sign(boat.w)*time*.87+6.*chop);
    float bow=1.-smoothstep(.59*size,2.2*size,aft);
    float foam=(.42*fold+.43*tail)*(.79+.65*stroke)
              +(cut*bow+thread*.74+tail)*(.41+.91*stroke+.77*nib+.21*tooth);
    float stern=stripe(d.x,.93*size,2.4)*stripe(d.y,beam+.55,1.25);
    pigment*=1.-.29*stern*range;
    pigment=mix(pigment,milk,clamp(reach*foam,0.,.94)*range);
  }
  return pigment;
}
`
