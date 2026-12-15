import { AdditiveBlending, DoubleSide, Float32BufferAttribute, FrontSide, ShaderMaterial } from 'three'
import { Batch } from '../batch.js'
import { aerial } from '../../render/aerial.js'

export const sway = /* glsl */`
attribute vec3 pivot;
vec3 swing(vec3 p, vec3 joint, inout vec3 n) {
  // Swing rigidly around the cord. The pin and its moving pieces share
  // the same phase, equivalent to the pin projected into the wind plane.
  const vec2 along=vec2(.96,.28);
  float u=joint.y;
  float wave=sin(time*1.68-u*.21)+.38*sin(time*3.3-u*.54);
  float drift=wind*joint.x;
  float roll=wind*(.11+.15*sin(time*5.6-u*.54+1.2*wave));
  float s=sin(roll), c=cos(roll)-1.;
  mat2 turn=mat2(c,s,-s,c);
  vec2 dn=turn*vec2(dot(n.xz,along),n.y);
  n+=vec3(along.x*dn.x,dn.y,along.y*dn.x);
  vec2 d=turn*(vec2(dot(p.xz,along),p.y)-joint.yz);
  p.xz += along*d.x+vec2(.46,.89)*drift*(.064+.038*wave);
  p.y += d.y+drift*(.014*wave+.02);
  return p;
}
vec3 swing(vec3 p, vec3 joint) {
  vec3 n=vec3(0.);
  return swing(p,joint,n);
}
`
const vertex = /* glsl */`
uniform float wind, time, night, paint;
uniform vec3 sun;
attribute vec3 color;
varying vec3 tint;
${sway}
${aerial}
`

// A narrow braid that stays connected below pixel width. Place one pair
// of vertices at each socket, extruding perpendicular to the projected
// tangent. The ends meet the rubber weather boots on the anchor posts.
function braid(ctx, cords) {
  const b = new Batch(), pivots = []
  for (const cord of cords) {
    const tangent = i => {
      const a=cord[Math.max(0,i-1)].pin, c=cord[Math.min(i+1,cord.length-1)].pin
      return c.map((v,j)=>v-a[j])
    }
    for (let i=1; i<cord.length; i++) {
      const a=cord[i-1], c=cord[i]
      const ia=tangent(i-1), ic=tangent(i)
      const uv = (v,side) => [v[1]/v[0],side]
      b.quad(a.pin,a.pin,c.pin,c.pin,{color:[ic[2]/ic[0],i,0]},
        [uv(ia,-1),uv(ia,1),uv(ic,1),uv(ic,-1)])
      pivots.push(...a.pivot,...a.pivot,...c.pivot,...c.pivot)
    }
  }

  const material = new ShaderMaterial({
    uniforms:ctx.u, transparent:true, side:DoubleSide, forceSinglePass:true, depthWrite:false,
    vertexShader:vertex + /* glsl */`
    varying float transverse;
    varying float stroke, opacity;
    void main(){
      vec3 p=swing(position,pivot);
      vec4 v=viewMatrix*vec4(p,1.);
      vec3 d=mat3(viewMatrix)*vec3(1.,uv.x,color.x);
      vec2 dir=-v.z*d.xy+v.xy*d.z;
      dir*=inversesqrt(max(1.e-8,dot(dir,dir)));
      float px=max(.00025,-v.z*.0037/projectionMatrix[1][1]);
      transverse=uv.y*(.014+px);
      stroke=position.x*1.56;
      opacity=1.-smoothstep(74.,135.,length(v.xyz));
      v.xy+=vec2(-dir.y,dir.x)*transverse;
      tint=air(vec3(.143,.119,.185)*(1.-.45*night),p);
      gl_Position=projectionMatrix*v;
    }`,
    fragmentShader:/* glsl */`
    varying vec3 tint;
    varying float transverse;
    varying float stroke, opacity;
    uniform float night;
    void main(){
      float aa=max(1.e-6,length(vec2(dFdx(transverse),dFdy(transverse))));
      float r=max(.013,aa*.28);
      float a=clamp(.5+(r-transverse)/aa,0.,1.)+clamp(.5+(r+transverse)/aa,0.,1.)-1.;
      float side=abs(transverse/r);
      float edge=smoothstep(.1,1.2,.013/aa)*smoothstep(.39,.84,side);
      float gleam=.38+.32*sin(stroke)+.3*cos(stroke*1.9);
      vec3 c=tint+vec3(.56,.29,.14)*edge*(.28+gleam*.72)*(1.-.46*night);
      gl_FragColor=vec4(c,a*opacity);
    }`
  })
  const mesh = b.build(ctx,{ name:'Stranded cord', material, dynamic:true })
  addPivots(mesh,pivots)
  return mesh
}

function addPivots(mesh,pivots) {
  mesh.geometry.deleteAttribute('surface')
  // No normals needed for view-facing geometry.
  mesh.geometry.deleteAttribute('normal')
  mesh.geometry.setAttribute('pivot', new Float32BufferAttribute(pivots,3))
}

function halos(ctx, anchors) {
  const b = new Batch(), pivots=[]
  for (const {point:p,pivot,tone} of anchors) {
    if (!tone) continue
    b.quad(p,p,p,p,{color:[tone,.20+.035*Math.cos(p[0]*1.42),0]})
    pivots.push(...pivot,...pivot,...pivot,...pivot)
  }
  const material = new ShaderMaterial({
    uniforms:ctx.u, transparent:true, blending:AdditiveBlending, premultipliedAlpha:true, depthWrite:false,
    vertexShader:vertex+ /* glsl */`
    varying vec2 halo;
    varying float farCore;
    void main(){
      vec3 p=swing(position,pivot);
      vec4 v=viewMatrix*vec4(p,1.);
      halo=uv*2.-1.;
      v.xy+=halo*color.y;
      v.z+=.058;
      float flare=mix(.88,1.16,sin(time*1.75+position.x)*.5+.5);
      float reach=length(v.xyz);
      float fade=smoothstep(.17,1.5,-v.z)*(1.-smoothstep(75.,135.,reach));
      farCore=smoothstep(26.,61.,reach);
      tint=vec3(.96,.34,.097)*color.x*mix(.23,.40,night)*flare*fade*mix(.42,1.,paint);
      gl_Position=projectionMatrix*v;
    }`,
    fragmentShader:/* glsl */`
    varying vec2 halo;
    varying float farCore;
    varying vec3 tint;
    void main(){
      float rr=dot(halo,halo);
      float aperture=.19*(1.-smoothstep(.56,.63,rr));
      float a=.41*exp(-rr*5.)+.79*exp(-rr*15.)+aperture;
      // When the glass falls below a pixel across, let this soft, filtered
      // point take over. Keep just the brightest amber strokes at distance.
      vec3 pin=farCore*exp(-rr*12.)*vec3(2.04,3.91,4.7);
      gl_FragColor=vec4(tint*(a+pin),0.);
    }`
  })
  const mesh=b.build(ctx,{name:'Amber penumbra', material, dynamic:true})
  addPivots(mesh,pivots)
  mesh.renderOrder=3
  return mesh
}

export function lamps(ctx, glass, cords, anchors) {
  const cable=braid(ctx,cords), glow=halos(ctx,anchors)
  const material = new ShaderMaterial({
    uniforms:ctx.u, transparent:true, depthWrite:false, side:FrontSide,
    vertexShader:vertex + /* glsl */`
    varying vec3 n, eye;
    void main(){
      n=normal;
      vec3 p=swing(position,pivot,n);
      eye=cameraPosition-p;
      tint=color;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
    fragmentShader:/* glsl */`
    uniform vec3 sun;
    uniform float night;
    varying vec3 tint, n, eye;
    void main(){
      vec3 v=normalize(eye), u=normalize(n);
      float face=max(0.,dot(u,v));
      float rim=1.-smoothstep(.11,.49,face);
      float glint=smoothstep(.90,.96,dot(reflect(-v,u),sun));
      float tick=smoothstep(.955,.98,dot(reflect(-v,u),normalize(vec3(-.65,.83,.31))));
      float burn=tint.x*(1.+.16*night);
      vec3 amber=mix(vec3(.91,.356,.152),vec3(.98,.56,.18),tint.y);
      vec3 core=mix(vec3(1.33,.82,.28),vec3(1.64,1.29,.58),smoothstep(.81,.99,face));
      vec3 col=mix(amber,core,smoothstep(.51,.93,face))*burn;
      col=mix(col,vec3(.92,.32,.13)*burn,.37*rim);
      float reach=length(eye);
      float alpha=mix(.43,.89,smoothstep(1.,12.,reach))+.15*rim;
      if (burn==0.) {
        col=mix(vec3(.48,.39,.58),vec3(.94,.55,.39),u.y*.5+.5);
        alpha=.18+.48*rim;
      }
      col+=vec3(1.,.86,.57)*(glint+.62*tick);
      float fade=1.-smoothstep(26.,61.,reach);
      gl_FragColor=vec4(col,fade*clamp(alpha+glint*.4+tick*.29,0.,1.));
    }`
  })
  const mesh=glass.build(ctx,{name:'Blown glass',material,dynamic:true})
  mesh.renderOrder=2
  return {bulbs:mesh, cable, glow}
}
