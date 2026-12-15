import * as T from 'three'
import { rng } from '../../world/batch.js'

const { PI, sin, cos, min, max } = Math
const ramp = (a,b,x)=>T.MathUtils.smoothstep(x,a,b)
const ink = [.09,.065,.205], jade = [.06,.78,.69], mint = [.57,1.11,.89]
const yolk = [1.26,.69,.16], cream = [1.37,1.24,.78]

// Drag one loaded flat brush across rough paper. Separate bristles run dry
// at different points in the pass. The same tiny swatch works on every bend.
function bristles() {
  const w=256, h=64, data=new Uint8Array(w*h*2), random=rng(307)
  for (let j=0;j<h;j++) {
    const pressure=sin(PI*j/h)**.68
    const gap=random()>.9 || j===42 || j===41 ? .23 : 1
    const rise=random()*.23*(1-pressure)
    const lift=.65+.32*random()+.17*pressure
    let dry=0
    for (let i=0;i<w;i++) {
      const s=i/w
      dry=.85*dry+.15*random()
      const tooth=.34*(random()-.5)+dry-.49
      const pigment=ramp(rise,rise+.03,s)*(1-ramp(lift-.04,lift+.04+tooth*.08,s))
      const stain=ramp(.07,.44,pressure+tooth)*(.94+tooth)
      // A few hairs leave parallel furrows. The heavier pools of pigment
      // stay visible at a distance even when the fine scratches disappear.
      const drag=j+1.5*sin(s*7+j*.12)+2.4*s
      const groove=ramp(.83,1,sin(drag*.67))*ramp(.1,.7,s)
      const pool=.64+.18*sin(drag*.31)+.13*sin(j*.81-s*8)+tooth*.51
      const index=2*(i+j*w)
      data[index]=255*min(1,stain*gap*pigment)*(1-.55*groove)
      data[index+1]=255*max(0,min(1,pool-.32*groove))
    }
  }
  const map=new T.DataTexture(data,w,h,T.RGFormat)
  map.generateMipmaps=true
  map.minFilter=T.LinearMipMapLinearFilter
  map.magFilter=T.LinearFilter
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.needsUpdate=true
  return map
}

// The checkpoints: columns of painted light standing from the ground to the
// sky. Every column on screen is one instance of a single draw: an open
// tube that feathers out at both its middle and its sides, printed in dots
// or dragged with dry brush streaks that drift upwards, and pooled on the
// ground in a ring. The one to reach arrives with a pulse up its shaft.
const height=900, most=2
const kinds={column:0,ring:1,low:2,finish:3}
// Three looks for the light, all the same shader and draw. Each gives the
// colours from the shade to the core.
const looks={
  // Cyan in the game's dot screen: found at a glance against the pink sky
  // and the warm, sunlit city alike.
  1:{deep:[.04,.5,.72],hot:[.2,1,1.15],core:[.85,1.35,1.35],dots:1,inked:.25},
  // Warm painted shaft: an apricot and gold core with a coral edge, streaked.
  2:{deep:[1.3,.36,.22],hot:[1.38,.74,.32],core:[1.45,1.2,.72],dots:0,inked:.2},
  // Warm print: flat hot colour in the dot screen.
  3:{deep:[1.25,.3,.2],hot:[1.35,.5,.22],core:[1.42,.9,.4],dots:1,inked:.25}
}
const pick=()=>{ try { return looks[new URLSearchParams(location.search).get('light')] } catch { return null } }

function tube(segments) {
  const shape=[], part=[], index=[]
  for (let i=0;i<=segments;i++) {
    const a=2*PI*i/segments
    for (const h of [0,1]) { shape.push(cos(a),sin(a),h); part.push(i/segments) }
  }
  for (let i=0;i<segments;i++) { const k=2*i; index.push(k,k+1,k+2,k+2,k+1,k+3) }
  // The pool of light on the ground, from inside the column to well outside.
  const base=shape.length/3
  for (let i=0;i<=segments;i++) {
    const a=2*PI*i/segments
    for (const rho of [.45,1.7]) { shape.push(cos(a)*rho,sin(a)*rho,0); part.push(-1) }
  }
  for (let i=0;i<segments;i++) { const k=base+2*i; index.push(k,k+1,k+2,k+2,k+1,k+3) }
  // A hoop, for a ring to fly through: a band from inside the rim to its glow.
  const hoop=shape.length/3
  for (let i=0;i<=segments*2;i++) {
    const a=PI*i/segments
    for (const rho of [.55,1.3]) { shape.push(cos(a)*rho,sin(a)*rho,0); part.push(-2) }
  }
  for (let i=0;i<segments*2;i++) { const k=hoop+2*i; index.push(k,k+1,k+2,k+2,k+1,k+3) }
  const geometry=new T.InstancedBufferGeometry()
  geometry.setAttribute('shape',new T.Float32BufferAttribute(shape,3))
  geometry.setAttribute('around',new T.Float32BufferAttribute(part,1))
  geometry.setIndex(index)
  return geometry
}

function beams(ctx,paper) {
  const geometry=tube(ctx.low ? 14 : 28)
  const place=new T.InstancedBufferAttribute(new Float32Array(most*4),4).setUsage(T.DynamicDrawUsage)
  const state=new T.InstancedBufferAttribute(new Float32Array(most*4),4).setUsage(T.DynamicDrawUsage)
  const aim=new T.InstancedBufferAttribute(new Float32Array(most*4),4).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('place',place)
  geometry.setAttribute('state',state)
  geometry.setAttribute('aim',aim)
  geometry.instanceCount=0
  const shared=ctx.u||{}
  const uniforms={paper:{value:paper},time:shared.time||{value:0},dusk:shared.dusk||{value:0},
    level:{value:0},height:{value:height},fine:{value:ctx.low ? 0 : 1},body:{value:new T.Vector3(0,-1e4,0)}}
  const style=pick()||looks[1]
  for (const name of ['deep','hot','core']) uniforms[name]={value:new T.Vector3(...style[name])}
  uniforms.dots={value:style.dots}
  uniforms.inked={value:style.inked}
  const material=new T.ShaderMaterial({
    side:T.DoubleSide, forceSinglePass:true, depthWrite:false, transparent:true, uniforms,
    vertexShader:`
      attribute vec3 shape;
      attribute float around;
      attribute vec4 place;
      attribute vec4 state;
      attribute vec4 aim;
      uniform float height;
      varying vec3 world;
      varying vec4 look;
      varying vec2 spot;
      varying float face,top;
      void main(){
        vec3 axis=place.xyz;
        float r=place.w*mix(1.,.5,state.z);
        // Kind: 0 a column, 1 a ring, 2 a low column, 3 the finish roof.
        float kind=aim.x;
        bool hoop=kind>.5&&kind<1.5;
        // The finish is a landing: a short soft glow over a ring on the roof.
        top=kind>1.5&&kind<2.5?aim.w-place.y:kind>2.5?-36.:height;
        // Far off the light keeps a width a thumb can see.
        float far=length(cameraPosition.xz-axis.xz);
        float wide=max(r,far*.018);
        look=state;
        if(around<-1.5){
          // An upright gate across its line of approach: exactly the plane
          // the pass is tested on.
          vec3 normal=normalize(vec3(aim.y,0.,aim.z));
          vec3 across=normalize(vec3(normal.z,0.,-normal.x));
          vec3 rise=cross(normal,across);
          // True size, so its size on screen says how far away it is.
          vec2 q=shape.xy;
          world=axis+across*q.x*r+rise*q.y*r;
          face=1.;
          spot=vec2(0.,-2.-length(q));
          if(!hoop){gl_Position=vec4(2.,2.,2.,1.);return;}
        }else if(hoop){gl_Position=vec4(2.,2.,2.,1.);return;}
        else if(around>=0.){
          world=axis+vec3(shape.x*wide,shape.z*abs(top),shape.y*wide);
          vec2 eye=cameraPosition.xz-world.xz;
          face=abs(dot(shape.xy,eye*inversesqrt(max(dot(eye,eye),1e-6))));
          spot=vec2(around,-1.);
        }else{
          world=axis+vec3(shape.x*r,.4,shape.y*r);
          face=1.;
          spot=vec2(0.,length(shape.xy));
        }
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`
      uniform sampler2D paper;
      uniform float time,dusk,level,fine,dots,inked,ghost,height;
      uniform vec3 body;
      uniform vec3 deep,hot,core;
      varying vec3 world;
      varying vec4 look;
      varying vec2 spot;
      varying float face,top;
      const vec3 ink=vec3(.09,.065,.205);
      void main(){
        // Only the ring to reach shows through buildings, never the preview,
        // and never through the player's own body.
        if(ghost<1.){
          if(look.z>.5)discard;
          vec3 ray=world-cameraPosition;
          float along=dot(body-cameraPosition,ray)/dot(ray,ray);
          if(along>0.&&along<1.&&length(cameraPosition+ray*along-body)<1.7)discard;
        }
        float strength=look.x*ghost;
        // A column just lit sends a bright pulse up its shaft.
        float arrive=clamp(look.y,0.,1.);
        float h=world.y-look.w, a, shade;
        vec3 color;
        // The dot screen of a print.
        vec2 cell=fract(gl_FragCoord.xy/5.)-.5;
        float pip=length(cell)*1.6;
        if(spot.y<-1.5){
          // A thick painted hoop with a soft dotted glow outside its rim.
          // Inside, the hole stays clear. The preview of the one after is
          // a thinner band with no glow.
          float rho=-spot.y-2., pv=look.z;
          float band=mix(smoothstep(.62,.72,rho)*(1.-smoothstep(1.,1.08,rho)),
            smoothstep(.8,.87,rho)*(1.-smoothstep(.97,1.03,rho)),pv);
          float halo=(1.-smoothstep(1.,1.3,rho))+.5*(1.-smoothstep(1.,2.2,rho));
          halo*=step(1.,rho)*(1.-pv)*step(1.,ghost);
          float pulse=(1.-arrive)*.8;
          shade=band*(1.+pulse);
          color=mix(hot,core,smoothstep(.7,1.1,shade));
          float dotted=.95*step(pip,sqrt(clamp(.6*halo,0.,1.))*1.15);
          a=max(clamp(shade,0.,1.)*mix(.92,1.,dots),mix(.6*halo,dotted,dots));
          color=mix(color,mix(deep,hot,.6),(1.-band)*step(1.,rho));
          float rim=smoothstep(1.,1.03,rho)*(1.-smoothstep(1.05,1.09,rho))*(1.-pv);
          color=mix(color,ink,rim*.7);
          a=max(a,rim*.6);
        }else if(spot.y<0.){
          // Seen through a tube of light, its sides glow most: the middle
          // stays clear enough to see the street through it.
          // Soft at both the middle and the edge, so it reads as painted
          // light rather than a glass tube.
          float side=1.-face;
          float feather=1.-smoothstep(.62,.97,side);
          float wall=(.22+.78*smoothstep(.05,.6,side))*feather;
          // Brighter at the foot and where it meets you, so depth reads.
          float lift=exp(-max(h,0.)/30.)+.8*exp(-pow((world.y-level)/9.,2.));
          // Brush streaks dragged up the column, drifting slowly skywards.
          vec2 grain=texture2D(paper,vec2(h*.004-time*.06,spot.x*4.)).rg;
          grain=mix(vec2(.8,.7),grain,fine*(1.-dots));
          float pulse=(1.-arrive)*exp(-pow((h-arrive*620.)/45.,2.));
          shade=wall*(.5+.6*grain.g)+.55*lift*(.35+.65*side)*feather+1.2*pulse*feather;
          shade*=1.+.5*(1.-arrive);
          color=mix(deep,hot,smoothstep(.1,.6,shade));
          color=mix(color,core,smoothstep(.6,1.05,shade));
          a=clamp(shade,0.,1.)*mix(.6,1.,grain.r);
          // Printed: flat colour broken into dots that thin out to the middle.
          a=mix(a,.95*step(pip,sqrt(clamp(shade,0.,1.))*1.1),dots);
          float rim=smoothstep(.5,.62,side)*(1.-smoothstep(.66,.8,side));
          color=mix(color,ink,rim*inked);
          a=max(a,rim*inked*.75);
          // A low column stops in a hard edge under what it passes beneath.
          a*=top<0.?(1.-smoothstep(0.,-top,h))*.7:top<height-1.?1.-smoothstep(top-3.,top,h):1.-smoothstep(260.,900.,h);
        }else{
          // The pool on the ground: an inked rim, a bright band and ripples
          // running outwards.
          float rho=spot.y;
          float band=smoothstep(.5,.92,rho)*(1.-smoothstep(1.,1.12,rho));
          float rim=smoothstep(1.1,1.16,rho)*(1.-smoothstep(1.2,1.3,rho));
          float ripple=smoothstep(.75,1.,fract(rho*1.6-time*.5))*(1.-smoothstep(1.1,1.7,rho));
          shade=band+.45*ripple;
          color=mix(hot,core,band);
          rim*=.4+.6*max(inked,dots);
          color=mix(color,ink,rim);
          a=max(shade*.85,rim*.85);
        }
        a*=strength*(1.+.25*dusk);
        // Fade the light the camera stands in.
        a*=smoothstep(3.,16.,distance(cameraPosition,world));
        if(a<.004)discard;
        gl_FragColor=vec4(color,min(a,1.));
      }`
  })
  uniforms.ghost={value:1}
  const mesh=new T.Mesh(geometry,material)
  mesh.name='Race checkpoints'
  mesh.frustumCulled=false
  mesh.visible=false
  mesh.renderOrder=7
  // The same columns again, faintly, through anything in front of them,
  // so the one to find is never lost behind a tower.
  // The ghost: a faint outline of the parts of the ring a building hides.
  const through=new T.Mesh(geometry,material.clone())
  through.material.depthFunc=T.GreaterDepth
  through.material.uniforms={...uniforms,ghost:{value:.35}}
  through.name='Race checkpoints seen through'
  through.frustumCulled=false
  through.renderOrder=8
  mesh.add(through)
  ctx.scene.add(mesh)
  let n
  function add(ring,strength,arrive,preview) {
    if (n>=most || strength<=.01 || !ring) return
    const a=place.array, b=state.array, c=aim.array, i=n*4
    a[i]=ring.x; a[i+1]=ring.kind === 'ring' ? ring.y : ring.ground; a[i+2]=ring.z; a[i+3]=ring.r
    b[i]=strength; b[i+1]=arrive; b[i+2]=preview; b[i+3]=ring.ground
    c[i]=kinds[ring.kind]; c[i+1]=ring.nx; c[i+2]=ring.nz; c[i+3]=ring.kind === 'ring' ? 0 : Math.min(ring.top,1e4)
    n++
  }
  return {mesh,uniforms,
    begin(){n=0},
    add,
    end(level){
      uniforms.level.value=level
      geometry.instanceCount=n
      mesh.visible=n>0
      if (!n) return
      place.needsUpdate=state.needsUpdate=aim.needsUpdate=true
    }}
}

// Rook's painted bird hangs in the last column, at the height you fly at.
function bird(ctx,paper) {
  const steps=20, capacity=13, stride=9
  const data=new Float32Array((steps+1)*2*capacity*stride)
  const buffer=new T.InterleavedBuffer(data,stride).setUsage(T.DynamicDrawUsage)
  const geometry=new T.BufferGeometry()
  for (const [name,n,offset] of [['position',3,0],['uv',2,3],['pigment',4,5]])
    geometry.setAttribute(name,new T.InterleavedBufferAttribute(buffer,n,offset))
  const index=[]
  for(let j=0;j<capacity;j++) for(let k=0;k<steps;k++) {
    const i=2*(j*(steps+1)+k)
    index.push(i,i+1,i+2,i+2,i+1,i+3)
  }
  geometry.setIndex(index)
  const material=new T.ShaderMaterial({
    side:T.DoubleSide, forceSinglePass:true, depthWrite:false, transparent:true,
    uniforms:{paper:{value:paper}},
    vertexShader:`
      attribute vec4 pigment;
      varying vec4 tint;
      varying vec2 edge;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        edge=uv;
        tint=pigment;
        tint.a*=smoothstep(2.3,8.,-p.z);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform sampler2D paper;
      varying vec4 tint;
      varying vec2 edge;
      void main(){
        vec2 grain=texture2D(paper,edge).rg;
        gl_FragColor=vec4(tint.rgb*(.63+.09*grain.r+.52*grain.g),grain.r*tint.a);
      }`
  })
  const mesh=new T.Mesh(geometry,material)
  mesh.name='Race finish bird'
  mesh.visible=mesh.frustumCulled=false
  mesh.renderOrder=8
  ctx.scene.add(mesh)
  const path=new Float32Array((steps+1)*3)
  const centre=new T.Vector3(), eye=new T.Vector3(), tangent=new T.Vector3(), side=new T.Vector3()
  const point=new T.Vector3(), right=new T.Vector3(), up=new T.Vector3(), near=new T.Vector3()
  let count, opacity, phase, size

  // A loaded brush swells and runs dry along each mark, which faces the eye.
  function lay(color,alpha,width) {
    for(let i=0;i<=steps;i++) {
      const s=i/steps, a=3*max(0,i-1), b=3*min(steps,i+1), c=3*i
      tangent.set(path[b]-path[a],path[b+1]-path[a+1],path[b+2]-path[a+2])
      point.set(path[c],path[c+1],path[c+2])
      side.subVectors(eye,point).cross(tangent)
      const length=side.length()
      if (length>1e-6) side.multiplyScalar(1/length)
      else side.copy(right)
      const tooth=.055*sin(117*s+18*width)+.046*sin(39*s+24*alpha)
      const load=sin(PI*s)**.56*(1.41-1.03*s+tooth)
      for(let edge=0;edge<2;edge++) {
        const d=width*load*(edge*2-1)
        data[count++]=point.x+side.x*d
        data[count++]=point.y+side.y*d
        data[count++]=point.z+side.z*d
        data[count++]=s
        data[count++]=edge
        data[count++]=color[0]
        data[count++]=color[1]
        data[count++]=color[2]
        data[count++]=alpha*opacity
      }
    }
  }

  function dab(color,alpha,width,x0,y0,x1,y1,x2,y2) {
    for(let i=0;i<=steps;i++) {
      const s=i/steps, q=1-s
      const x=x0*q*q+2*x1*q*s+x2*s*s
      const y=y0*q*q+2*y1*q*s+y2*s*s+.11*sin(phase)
      path[3*i]=centre.x+(right.x*x+up.x*y+near.x*.18*y)*size
      path[3*i+1]=centre.y+(right.y*x+up.y*y+near.y*.18*y)*size
      path[3*i+2]=centre.z+(right.z*x+up.z*y+near.z*.18*y)*size
    }
    lay(color,alpha,width*size)
  }

  return {
    draw(camera,ring,t,fade) {
      count=0
      if (ring && fade>.01) {
        eye.copy(camera.position)
        right.set(1,0,0).applyQuaternion(camera.quaternion)
        up.set(0,1,0).applyQuaternion(camera.quaternion)
        near.set(0,0,1).applyQuaternion(camera.quaternion)
        centre.copy(ring.point)
        centre.y+=6
        phase=t*2.82
        size=ring.r*.3
        opacity=fade
        dab(ink,.98,.51,-1.42,-.73,-.11,-1.26,1.48,-.57)
        dab(jade,1,.12,-.15,-1.05,-.84,-1.59,-2.22,-1.63)
        dab(mint,1,.09,.12,-1.08,-.52,-1.59,-1.7,-1.94)
        dab(ink,1,.35,-.36,-1,1.13,-.36,-.23,.55)
        dab(ink,1,.34,-.11,.27,-.79,1.61,.64,1.22)
        dab(cream,1,.32,-1.32,-.74,-.14,-1.18,1.47,-.56)
        dab(mint,1,.2,-.28,-.86,1.04,-.37,-.26,.52)
        dab(cream,1,.18,-.1,.25,-.68,1.51,.62,1.21)
        dab(ink,.98,.15,-1.08,1.54,-.48,1.6,.28,1.42)
        dab(cream,1,.09,-1.18,1.72,-.49,1.7,.38,1.39)
        dab(cream,1,.232,-.34,1.1,.21,1.58,.69,1.23)
        dab(yolk,1,.147,.41,1.22,.9,1.19,1.85,.97)
        dab(ink,.99,.09,.16,1.34,.33,1.39,.46,1.33)
      }
      mesh.visible=count>0
      if (!count) return
      geometry.setDrawRange(0,count/(stride*2*(steps+1))*steps*6)
      buffer.clearUpdateRanges()
      buffer.addUpdateRange(0,count)
      buffer.needsUpdate=true
    },
    hide(){mesh.visible=false}}
}

export function columns(ctx) {
  const paper=bristles()
  const light=beams(ctx,paper), heron=bird(ctx,paper)
  const pulse=.45

  // The checkpoint to reach is large and bright; once one is passed, the
  // one after it shows small and faint. A passed one goes at once.
  function draw(camera,run) {
    const {state,mark,t,left,course}=run
    const level=course[0].point.y
    light.begin()
    let finish=null, fade=1
    if (state!=='idle') {
      fade=state==='left' ? 1-ramp(0,2.4,t-left) : 1
      light.add(course[mark],fade,(t-run.passed)/pulse,0)
      if (mark>0) light.add(course[mark+1],fade*.4,1,1)
      if (mark===course.length-1) finish=course[mark]
    }
    // The middle of the player's body, which the ghost never covers.
    if (run.motor) light.uniforms.body.value.copy(run.motor.position).y+=1
    light.end(level)
    heron.draw(camera,finish,t,fade)
  }
  return {draw,hide(){light.mesh.visible=false;heron.hide()}}
}
