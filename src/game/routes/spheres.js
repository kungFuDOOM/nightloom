import * as T from 'three'

const ramp = (a,b,x)=>T.MathUtils.smoothstep(x,a,b)
const deep = [.04,.5,.72], hot = [.2,1,1.15], core = [.85,1.35,1.35]
// The last one, the finish, is green.
const end = {deep:[.03,.55,.16], hot:[.25,1.15,.3], core:[.8,1.4,.8]}

// A checkpoint is a sphere at its true size: a clear shell with a bright
// rim and a dot screen, solid in depth like anything else in the city. You
// are in front of it when nearer, and inside it the near half is in front
// of you. Where a building hides it, a faint outline shows through.
function shell(ctx,{ghost=false,order=7}={}) {
  const shared=ctx.u||{}
  const uniforms={
    time:shared.time||{value:0},
    strength:{value:1}, pop:{value:0}, ghost:{value:ghost ? 1 : 0},
    body:{value:new T.Vector3(0,-1e4,0)},
    deep:{value:new T.Vector3(...deep)}, hot:{value:new T.Vector3(...hot)}, core:{value:new T.Vector3(...core)}
  }
  const material=new T.ShaderMaterial({
    side:T.DoubleSide, forceSinglePass:true, depthWrite:false, transparent:true, uniforms,
    vertexShader:`
      varying vec3 world;
      varying vec3 normalWorld;
      varying float away;
      void main(){
        // How far off the eye is, in radii of the sphere.
        away=distance(cameraPosition,modelMatrix[3].xyz)/length(modelMatrix[0].xyz);
        vec4 w=modelMatrix*vec4(position,1.);
        world=w.xyz;
        normalWorld=normalize(mat3(modelMatrix)*normal);
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`
      uniform float time,strength,pop,ghost;
      uniform vec3 body,deep,hot,core;
      varying vec3 world;
      varying vec3 normalWorld;
      varying float away;
      void main(){
        vec3 toEye=cameraPosition-world;
        float far=length(toEye);
        float edge=1.-abs(dot(normalize(normalWorld),toEye/far));
        // The rim: a crisp bright line where the shell turns away.
        float rim=smoothstep(.62,.78,edge);
        float line=smoothstep(.8,.9,edge);
        // The dot screen thickens toward the rim and leaves the middle clear.
        vec2 cell=fract(gl_FragCoord.xy/7.)-.5;
        float dots=1.-smoothstep(.0,.08,length(cell)-.55*smoothstep(.15,.75,edge));
        float beat=.9+.1*sin(time*3.2);
        // Close to, the shell clears to its rim line, so a sphere you are
        // about to enter or standing beside never hides the view.
        float open=smoothstep(1.2,4.,away);
        float body_=max(.05*beat*open,max(rim*mix(.16,.8,open),dots*.42*mix(.1,1.,open)*smoothstep(.12,.5,edge)));
        vec3 colour=mix(deep,hot,smoothstep(.2,.75,edge));
        colour=mix(colour,core,line);
        float alpha=max(body_,line)*strength;
        if(ghost>.5){
          // Only the outline, and never across the player. The ghost draws
          // wherever anything is nearer, Rook too, so leave out his own
          // shape as the eye sees it: a narrow upright oval round his body.
          vec3 ray=-toEye;
          float along=dot(body-cameraPosition,ray)/dot(ray,ray);
          vec3 off=cameraPosition+ray*along-body;
          if(along>0.&&along<1.&&length(vec2(length(off.xz)/.8,off.y/1.25))<1.)discard;
          float outline=smoothstep(.7,.82,edge)*(1.-smoothstep(.95,1.,edge));
          alpha=max(outline*.75,rim*.3)*strength;
          colour=mix(hot,core,.6);
        }
        // A hit: the shell flashes white and thins as it flies apart.
        if(pop>0.){
          // Taken: a white flash, then the shell breaks into the print's
          // dots, each its own bit, fewer and smaller as they fly apart.
          float flash=1.-smoothstep(0.,.28,pop);
          vec2 grid=gl_FragCoord.xy/9.;
          float seed=fract(sin(dot(floor(grid),vec2(127.1,311.7)))*43758.5453);
          float bit=1.-smoothstep(.0,.06,length(fract(grid)-.5)-.42*(1.-pop)*(.6+.4*seed));
          float keep=step(pop*1.05,seed);
          colour=mix(colour,vec3(1.5,1.55,1.45),flash);
          alpha=max(flash*.9*max(rim,.35),bit*keep*(.55+.45*rim))*(1.-pop*pop)*strength;
        }
        if(alpha<.004) discard;
        gl_FragColor=vec4(colour,min(1.,alpha));
      }`
  })
  if (ghost) material.depthFunc=T.GreaterDepth
  const mesh=new T.Mesh(new T.SphereGeometry(1,ctx.low ? 32 : 56,ctx.low ? 20 : 36),material)
  mesh.frustumCulled=false
  mesh.renderOrder=order
  mesh.visible=false
  mesh.name=ghost ? 'Race checkpoint seen through' : 'Race checkpoint'
  ctx.scene.add(mesh)
  return {mesh,uniforms,
    show(ring,scale,strength,pop=0,last=false){
      mesh.visible=!!ring&&strength>.01
      if (!mesh.visible) return
      uniforms.deep.value.fromArray(last ? end.deep : deep)
      uniforms.hot.value.fromArray(last ? end.hot : hot)
      uniforms.core.value.fromArray(last ? end.core : core)
      mesh.position.set(ring.x,ring.y,ring.z)
      mesh.scale.setScalar(ring.r*scale)
      uniforms.strength.value=strength
      uniforms.pop.value=pop
    }}
}

export function spheres(ctx) {
  const now=shell(ctx), through=shell(ctx,{ghost:true,order:8}), next=shell(ctx), burst=shell(ctx,{order:9})
  const all=[now,through,next,burst]
  const popTime=.55

  // The checkpoint to reach is bright and shows through buildings; once one
  // is passed, the one after it shows smaller and faint. A passed one bursts.
  function draw(camera,run) {
    const {state,mark,t,left,course}=run
    if (state==='idle') return hide()
    const fade=state==='left' ? 1-ramp(0,2.4,t-left) : 1
    const current=course[mark], final=course.length-1
    now.show(current,1,fade,0,mark===final)
    through.show(current,1,fade,0,mark===final)
    next.show(mark>0 ? course[mark+1] : null,.6,fade*.38,0,mark+1===final)
    const k=(t-run.passed)/popTime, gone=mark>0 ? course[mark-1] : null
    burst.show(gone&&k<1 ? gone : null,1+.9*ramp(0,1,k),1,Math.max(.001,Math.min(1,k)),mark-1===final)
    if (run.motor) for (const s of all) s.uniforms.body.value.copy(run.motor.position).y+=1
  }
  function hide(){ for (const s of all) s.mesh.visible=false }
  return {draw,hide}
}
