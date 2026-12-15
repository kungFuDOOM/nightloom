import { Batch } from '../../batch.js'
import { BufferAttribute } from 'three'
import { glow, ink, sand } from './kit.js'

export const REEL=1, HOIST=2, PRESS=3, PENNANT=4, SIGNAL=5, WATCH=6
export const drum=[-13,4.48,0]

export function beacon(b,move,x,y,z) {
  b.box(x,y+.13,z,.38,.26,.38,ink)
  move(SIGNAL,layer=>layer.rod([x,y+.25,z],[x,y+.64,z],.145,glow(0xff3324,2.6),6,.11))
}

export function streamer(b,move,x,y,z,color) {
  b.rod([x,y,z],[x,y+2.65,z],.068,ink,5,.032)
  move(PENNANT,layer=>{
    const p=(f,v)=>[x+f*2.8,y+2.36-.32*f-v*.54*(1-.97*f),z+.86*f]
    for (let i=0;i<10;i++) {
      const t=i/10, u=t+.1
      layer.quad(p(t,1),p(u,1),p(u,0),p(t,0),i===2 || i===3?sand:color,
        [[t,0],[u,0],[u,1],[t,1]])
    }
  })
}

// All moving fittings share one tiny pass. Time is absolute so a replay
// starts with exactly the same hoist phase and signal lights.
export function machinery() {
  const live=new Batch(), groups=[]
  function move(part,draw) {
    draw(live)
    groups.push({part,end:live.indexCount})
  }
  function finish(ctx,[a]) {
    const vector = (v)=>'vec3('+v.map(n=>n.toFixed(5)).join(',')+')'
    const cs=Math.cos(a.yaw), sn=Math.sin(a.yaw)
    const center=vector([a.x+drum[0]*cs,a.y+drum[1],a.z-drum[0]*sn])
    const axis=vector([sn,0,cs])
    const mesh=live.build(ctx,{
      name:'Spud barges · shift change',dynamic:true,
      bendDecl:'attribute float fitting;',
      bend:`
      if(fitting<1.5) {
        vec3 k=${axis};
        vec3 hub=${center};
        vec3 v=wp-hub;
        float angle=.112*time;
        float c=cos(angle),s=sin(angle);
        wp=hub+v*c+cross(k,v)*s+k*dot(k,v)*(1.-c);
        norm=norm*c+cross(k,norm)*s+k*dot(k,norm)*(1.-c);
      } else if(fitting<2.5) {
        float heave=sin(.42*time)*.94+.21*sin(1.23*time);
        wp.y+=heave*clamp((39.-wp.y)/42.,0.,1.);
      } else if(fitting<3.5) {
        float phase=fract(time*.39);
        float stroke=smoothstep(.12,.68,phase)*(1.-smoothstep(.69,.89,phase));
        stroke+=.063*sin(3.14159*clamp((phase-.9)*10.,0.,1.));
        wp.y+=stroke*1.86*clamp((33.-wp.y)/21.,0.,1.);
      } else if(fitting<4.5) {
        float f=vUv.x;
        float ripple=sin(5.6*time-f*7.+.3*wp.z);
        wp.y+=f*(ripple*.07-.23*(1.-wind));
        wp.z+=f*(.17+.18*wind)*(ripple+.55*sin(3.1*time+wp.z*.2-f*8.));
      } else if(fitting<5.5) {
        float beat=fract(.62*time+floor(wp.z*.2));
        pigment*=.23+.79*smoothstep(.31,.36,beat)*(1.-smoothstep(.55,.66,beat));
      } else {
        float gesture=sin(3.45*time)*smoothstep(.6,.95,cos(time*.79));
        float arm=clamp((wp.y-(${(a.y+1.53).toFixed(4)}))*2.4,0.,1.);
        wp.y-=.048*arm*abs(gesture);
        wp.x+=.146*arm*gesture;
      }
      `
    })
    const g=mesh.geometry, field=new Uint8Array(g.attributes.position.count)
    let i=0
    for(const {part,end} of groups) {
      for(;i<end;i++) field[g.index.array[i]]=part
    }
    g.setAttribute('fitting',new BufferAttribute(field,1))
    g.computeBoundingSphere()
    g.boundingSphere.radius+=4
  }
  return {live,move,finish}
}
