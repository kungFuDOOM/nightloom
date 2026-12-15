import { DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh,
  Matrix4, PlaneGeometry, ShaderMaterial } from 'three'
import { pigeon } from './pigeon.js'
import { plumage } from './plumage.js'

const bendDecl = /*glsl*/`
  attribute vec4 feather;
  attribute vec3 extendedNormal;
  attribute vec4 gaze;
  attribute vec4 stroke;
  attribute vec4 sway;
  attribute vec4 stance;

  mat2 pigeonTurn(float r) {
    float s=sin(r),c=cos(r);
    return mat2(c,s,-s,c);
  }
`

const bend = /*glsl*/`
  vec3 p=position, n=normal;
  float fold=stroke.x, wing=stroke.y, wrist=stroke.z;
  float side=sign(p.x);
  float lean=stroke.w, tuck=stance.w;
  float part=feather.w;

  // Keep dry-brush grain attached to a bird while it crosses the skyline.
  world.xyz=position*.01;
  vUv += vec2(mod(stance.x,2.),-floor(.5*stance.x))*.5;
  if(part==1.){
    // The elbow straightens first. The fingers lag the turn of the wrist.
    float fluff=smoothstep(1.,3.,sway.y*side);
    fold+=.024*fluff;
    p=mix(p,feather.xyz,fold);
    p.y+=fluff*.39;
    n=mix(n,extendedNormal,fold);
    float sweep=smoothstep(13.,22.,feather.x*side)*fold;
    mat2 carpus=pigeonTurn(side*wrist*sweep);
    mat2 arm=pigeonTurn(side*wing*fold);
    vec2 hinge=vec2(side*16.7,15.4), shoulder=vec2(side*3.,14.);
    p.xy=carpus*(p.xy-hinge)+hinge;
    p.xy=arm*(p.xy-shoulder)+shoulder;
    n.xy=arm*carpus*n.xy;
  } else if(part==4.){
    p=mix(p,feather.xyz,sway.x);
    n=mix(n,extendedNormal,sway.x);
    mat2 tail=pigeonTurn((.25*sway.x-.055*tuck)*smoothstep(6.,14.,-p.z));
    p.yz=tail*(p.yz-vec2(9.6,-6.9))+vec2(9.6,-6.9);
    n.yz=tail*n.yz;
  } else if(part==2.){
    // Legs scissor up behind the belly when clear of the roof.
    float foot=1.-smoothstep(.3,5.,p.y);
    p.z+=foot*stance.y*side;
    p.y+=foot*max(0.,-side*stance.y)*.44;
    mat2 toe=pigeonTurn(1.61*tuck*foot);
    vec2 pad=vec2(.34,.54*side);
    p.yz=toe*(p.yz-pad)+pad;
    mat2 heel=pigeonTurn(1.55*tuck);
    p.yz=heel*(p.yz-vec2(5.8,-1.))+vec2(5.8+tuck,-1.);
    n.yz=heel*toe*n.yz;
  } else if(part==0.){
    float neck=smoothstep(14.6,20.6,p.y);
    p+=neck*vec3(sway.y,gaze.z,gaze.w);
    p.xz*=1.+sway.w*.022*smoothstep(7.,12.,position.y)*(1.-neck);
  } else {
    if(part==3.){
      p.y=mix(p.y,21.49,sway.z*.9);
      p.x-=side*.68*sway.z;
    }
    mat2 glance=pigeonTurn(gaze.x);
    mat2 nod=pigeonTurn(gaze.y);
    p-=vec3(0.,21.1,8.62);
    p.yz=nod*p.yz;
    p.zx=glance*p.zx;
    p+=vec3(0.,21.1,8.62)+vec3(sway.y,gaze.z,gaze.w);
    n.yz=nod*n.yz;
    n.zx=glance*n.zx;
  }
  float fixedFoot=part==2.?(1.-smoothstep(.32,5.,position.y))*(1.-tuck):0.;
  mat2 bow=pigeonTurn(lean*(1.-fixedFoot));
  p.yz=bow*(p.yz-vec2(10.,0.))+vec2(10.-stance.z*(1.-fixedFoot),0.);
  n.yz=bow*n.yz;
  wp=(instanceMatrix*vec4(p,1.)).xyz;
  norm=normalize(mat3(instanceMatrix)*n);
  // A dab of iridescent throat colour turns with the bird.
  if(part==0.){
    float silk=smoothstep(12.,15.,position.y)*(1.-smoothstep(17.,19.,position.y));
    float sheen=dot(normalize(cameraPosition-wp),norm);
    pigment*=vec3(1.)+vec3(.17,-.19,.045)*sin(6.2*sheen+position.y*.42)*silk;
  }
`

const capacity=42
const root=new Matrix4(), bank=new Matrix4()
function group(ctx,material,small) {
  const geo=pigeon(small)
  const attrs=['gaze','stroke','sway','stance'].map(name=>{
    const attr=new InstancedBufferAttribute(new Float32Array(capacity*4),4)
    geo.setAttribute(name,attr.setUsage(DynamicDrawUsage))
    return attr
  })
  const mesh=new InstancedMesh(geo,material,capacity)
  mesh.name=small?'Distant pigeons':'Homing pigeons'
  mesh.count=0
  mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.userData.dynamic=true
  ctx.scene.add(mesh)
  return {
    begin(){ mesh.count=0 },
    draw(b) {
      const i=mesh.count++,m=b.scale*.01
      root.makeRotationY(b.yaw).multiply(bank.makeRotationZ(b.roll))
      root.multiplyScalar(m).setPosition(b.x,b.y,b.z)
      root.elements[15]=1
      mesh.setMatrixAt(i,root)
      attrs[0].setXYZW(i,b.turn,b.nod,b.rise,b.reach)
      attrs[1].setXYZW(i,b.deploy,b.flap,b.wrist,b.lean)
      attrs[2].setXYZW(i,b.fan,b.side,b.blink,b.breathe)
      attrs[3].setXYZW(i,b.palette,b.step,b.crouch,b.tuck)
    },
    end(){
      mesh.visible=mesh.count>0
      if(!mesh.visible)return
      for(const attr of attrs)attr.needsUpdate=true
      mesh.instanceMatrix.needsUpdate=true
    }
  }
}

// The shared sun pass is baked. Project a small soft cast from breast and
// head, trimmed at each board edge. It contracts at takeoff.
function contacts(ctx){
  const material=new ShaderMaterial({
    uniforms:ctx.u,
    transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 spot;
      varying vec2 vPad, vBill;
      void main(){
        vec4 world=instanceMatrix*vec4(position,1.);
        vPad=(world.xz-spot.xy)/spot.z;
        vBill=vec2(sin(spot.w),cos(spot.w));
        gl_Position=projectionMatrix*viewMatrix*world;
      }
    `,
    fragmentShader:`
      uniform float night;
      uniform vec3 sun;
      varying vec2 vPad, vBill;
      float dab(vec2 p) { return 1.-smoothstep(.25,1.,dot(p,p)); }
      void main(){
        vec2 dir=normalize(sun.xz);
        mat2 ray=mat2(dir.y,dir.x,-dir.x,dir.y);
        vec2 q=ray*vPad, bill=ray*vBill;
        float lengthening=length(sun.xz)/max(.2,sun.y);
        float body=dab((q+vec2(0.,.108*lengthening))/vec2(.089+.03*abs(bill.x),.34));
        float throat=dab((q-.063*bill+vec2(0.,.176*lengthening))/vec2(.053,.21));
        float head=dab((q-.087*bill+vec2(0.,.213*lengthening))/vec2(.044,.16));
        vec2 pad=mat2(vBill.y,vBill.x,-vBill.x,vBill.y)*vPad;
        float contact=dab(pad/vec2(.097,.169))*.4+dab(pad/.043)*.14;
        float shade=max(body,max(throat,head))*.37*(1.-night);
        gl_FragColor=vec4(.051,.023,.14,max(contact,shade));
      }
    `
  })
  const geo=new PlaneGeometry().rotateX(-Math.PI/2)
  const spot=new InstancedBufferAttribute(new Float32Array(4*capacity),4)
  geo.setAttribute('spot',spot.setUsage(DynamicDrawUsage))
  const mesh=new InstancedMesh(geo,material,capacity)
  mesh.count=0
  mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.name='Pigeon contacts'
  mesh.userData.dynamic=true
  ctx.scene.add(mesh)
  return {
    begin(){ mesh.count=0 },
    draw(b){
      const {x,z,floor}=b
      let l=x-.43,r=x+.23,a=z-.218,d=z+1.27
      if(floor>3){ l=-11.416; r=-10; a=(z<21.5?20.9:22.12)-.25; d=a+.5 }
      else if(floor>2.5)d=20.87
      else if(floor>2)d=20.72
      else if(floor>1){ l=-9.99; r=-9.87; d=Math.min(d,14.3) }
      else if(floor>.65)d=19.895
      else if(x>15){ l=15.66; r=16 }
      else if(z<0){ a=-29; d=-28.66 }
      else if(floor>0){ a=2; d=2.34 }
      if(d<=a)return
      spot.setXYZW(mesh.count,x,z,b.scale*b.grounded,b.yaw)
      root.makeScale(r-l,1,d-a).setPosition((l+r)/2,floor+.007,(a+d)/2)
      mesh.setMatrixAt(mesh.count++,root)
    },
    end(){
      mesh.visible=mesh.count>0
      spot.needsUpdate=mesh.visible
      mesh.instanceMatrix.needsUpdate=mesh.visible
    }
  }
}

export function rig(ctx) {
  const mat=ctx.material({map:plumage(),side:DoubleSide,bendDecl,bend})
  const near=group(ctx,mat,false),far=group(ctx,mat,true),shadow=contacts(ctx)
  return {
    begin(){ near.begin(); far.begin(); shadow.begin() },
    draw(b,d2){
      if(d2<15*15) near.draw(b)
      else far.draw(b)
      if(d2<23*23&&b.grounded>.05) shadow.draw(b)
    },
    end(){ near.end(); far.end(); shadow.end() }
  }
}
