import {Matrix4,Vector3,MathUtils} from 'three'

// A small contact pass in the climbing surface's own frame. Since it reads
// the visible depth the occlusion also lands on window casings, buttresses
// and relief in front of the actual collision plane. It works after sunset.
export const contactInk=/* glsl */`
uniform float loadOnWall;
uniform mat4 eyeToWall;
uniform vec3 grips[4];
vec3 palmShadows(vec3 image,vec2 uv,float z){
  if(actorMask>.97||z>14.)return image;
  vec2 sensor=(uv*2.-1.)*vec2(invProj[0].x,invProj[1].y);
  vec3 q=(eyeToWall*vec4(vec3(sensor,-1.)*z,1.)).xyz;
  if(abs(q.z)>.46||abs(q.x)>1.08||abs(q.y-1.)>1.83)return image;
  // The diffuse oval sits below the trunk. The innermost marks at
  // a fingertip or toe sharpen as the weight comes onto that joint.
  vec2 trunk=(q.xy-vec2(.027,.912))*vec2(1.76,.961);
  float ink=.24*max(0.,1.-dot(trunk,trunk));
  float face=1.-smoothstep(.16,.45,abs(q.z));
  for(int j=0;j<4;j++){
    vec3 pad=grips[j];
    float air=max(0.,pad.z-q.z);
    vec2 v=q.xy-pad.xy;
    v.y+=.019+air*.167;
    v.x+=.051*air;
    v*=j<2?vec2(1.08,.83):vec2(1.19,.89);
    float r=dot(v,v);
    float core=.097+air*.325;
    float wash=1.-smoothstep(.001,.056+.104*air,r);
    float fine=1.-smoothstep(.0,core*core,r);
    ink+=(.273*wash+.486*fine)*(1.-smoothstep(.0,.322,air));
  }
  float coverage=loadOnWall*face*(1.-actorMask)*min(ink,.856);
  return image*(1.-coverage*vec3(.864,.844,.555));
}
`

export function wallShade(){
  const local=new Matrix4()
  const sites=Array.from({length:4},()=>new Vector3())
  const uniforms={loadOnWall:{value:0},eyeToWall:{value:new Matrix4()},grips:{value:sites}}
  function update(actor,camera){
    const a=actor?.action
    const n=a?.wall||a?.ascent
    const fade=uniforms.loadOnWall
    if(!n||!actor.root.visible||!actor.wallContacts){fade.value=0;return}
    const p=actor.root.position
    const depth=a.wall ? .3501 : a.holdDist
    fade.value=a.mode==='vault'?1.-MathUtils.smoothstep(a.age,.025,.165):
      MathUtils.smoothstep(a.hoist??a.age,0,.087)
    if(!fade.value)return
    local.set(
      n.z,0,-n.x,p.z*n.x-p.x*n.z,
      0,1,0,-p.y,
      n.x,0,n.z,depth-n.dot(p),
      0,0,0,1
    )
    const points=actor.wallContacts()
    for(let i=0;i<4;i++)sites[i].copy(points[i]).applyMatrix4(local)
    uniforms.eyeToWall.value.multiplyMatrices(local,camera.matrixWorld)
  }
  return {uniforms,update}
}
