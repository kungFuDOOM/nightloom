import { BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, Mesh, ShaderMaterial, Vector3 } from 'three'
import { rng } from '../batch.js'

const { min, sin, cos, PI } = Math
const surface = -22.2

const vertexShader = /*glsl*/`
uniform vec3 eyes, sun;
uniform float lit, night;
attribute vec4 brush;
varying vec4 stroke;
varying vec3 shade, rim;
varying float tear;
void main(){
  vec3 p = (viewMatrix * vec4(position,1.)).xyz;
  vec3 face = (viewMatrix * vec4(eyes,1.)).xyz;
  float gap = length(face.xy*p.z - p.xy*face.z) / max(.08,-p.z);
  float veil = smoothstep(-.08,.14,p.z-face.z) * smoothstep(-22.31,-22.1,eyes.y);
  stroke = brush;
  tear = 0.;
  if (brush.y<1.5) {
    float age = brush.w;
    tear = smoothstep(.36,.88,age);
    stroke.w = smoothstep(0.,.08,age) * (1.-smoothstep(.47,.89,age));
    stroke.w *= 1.-smoothstep(.69,1.,abs(brush.x));
  }
  stroke.w *= (1.-.94*veil*(1.-smoothstep(.22,.72,gap))) * smoothstep(.52,2.16,-p.z);
  float gold = lit * smoothstep(-.05,.96,dot(sun,normalize(position-cameraPosition)));
  shade = mix(mix(vec3(.18,.34,.64),vec3(.4,.29,.56),gold),vec3(.092,.123,.33),night);
  rim = mix(mix(vec3(.87,1.08,1.26),vec3(1.43,1.06,.82),gold),vec3(.57,.72,1.08),night);
  gl_Position = projectionMatrix * vec4(p,1.);
}
`

const fragmentShader = /*glsl*/`
uniform float paint;
varying vec4 stroke;
varying vec3 shade, rim;
varying float tear;
void main(){
  float u=stroke.x, v=stroke.y, k=stroke.z, alpha=stroke.w;
  float light;
  if (v>1.5) {
    // The beads pull into points behind their direction of travel.
    float s=v-2.;
    float edge=length(vec2(u/(.31+.83*s),2.*s-1.));
    alpha*=1.-smoothstep(.86,1.05,edge);
    light=.22+.55*s+.48*smoothstep(.39,.44,s-.31*u);
  } else {
    // Split the rim into a submerged blue facet, a pale wash and a
    // ragged, sunlit lip. Keep the strokes attached to the moving sheet.
    float x=u*1.42+k*10.-.51*v;
    float nib=abs(fract(x)-.5)*2.;
    float streak=abs(fract(2.7*x+.71*v)-.5)*2.;
    float cut=v+paint*(.24*nib*nib-.16*streak);
    float milk=smoothstep(.62,.68,cut);
    float edge=smoothstep(.81,.855,cut);
    float line=smoothstep(.91,.96,nib+.19*v)*paint;
    // As the water stretches thin, holes break through and widen.
    // Leave a thread of light on their edges.
    vec2 gap=fract(vec2(x-.1*streak,1.57*v+.18*u+.71*k-.19*tear))-.5;
    float d=dot(gap,gap)-(.023+tear*.31);
    float hole=smoothstep(-.016,.026,d);
    float glint=paint*(1.-smoothstep(.01,.044,abs(d)));
    light=.08+.29*v+.45*milk+.27*edge+.28*line+.27*glint;
    float root=smoothstep(.0,.29,v+(.09*streak-.05)*paint);
    alpha*=(.47+.23*v+.24*milk+.15*line)*mix(1.,hole,paint)*root;
  }
  vec3 color=mix(shade,rim,light) * (.64+.49*k);
  gl_FragColor=vec4(color,min(alpha,1.));
}
`

// Each outline runs from one shoulder to the other along a crest. The
// second coordinate also controls how far the tip curls out of the sheet.
const outlines = [
  [[-1,0],[-.81,.24],[-.74,.46],[-.6,.53],[-.42,.42],[-.27,.51],[-.27,.86],
    [-.13,.98],[.17,1],[.34,.91],[.27,.66],[.46,.41],[.76,.33],[1,0]],
  [[-1,0],[-.83,.31],[-.76,.69],[-.57,.88],[-.44,.92],[-.24,.87],[-.07,.6],
    [.13,.55],[.26,.68],[.31,.86],[.51,.92],[.63,.7],[.81,.21],[1,0]],
  [[-1,0],[-.85,.47],[-.64,.51],[-.42,.37],[-.21,.72],[-.19,.96],[.01,1.03],
    [.24,.92],[.42,.56],[.58,.46],[.74,.59],[.87,.62],[.92,.51],[1,0]]
]

// The film slows and curls into a thicker edge. q is the fraction of
// this sheet's lifetime, h the fraction of the way up from its root.
function rise(q,h) {
  const t=q*(1.3-.3*q)
  return 4*t*(1-t)*h*(1+(1-h)*(.24+1.1*q))
}

export function spray(ctx) {
  const eyes = new Vector3()
  const {sun,night,lit,paint} = ctx.u
  const material = new ShaderMaterial({
    vertexShader,fragmentShader,uniforms:{eyes:{value:eyes},sun,night,lit,paint},
    transparent:true,depthWrite:false,side:DoubleSide,forceSinglePass:true
  })
  // At most eighteen entry sheets and eight launch sheets overlap. Each
  // has a 14 x 5 surface and up to 17 four-vertex drops.
  const geometry = new BufferGeometry()
  const sheets=26, drops=17, width=outlines[0].length
  const capacity=sheets*(width*5+drops*4)
  const buffer = (length,width) => new BufferAttribute(new Float32Array(length*width),width)
    .setUsage(DynamicDrawUsage)
  const position=buffer(capacity,3), brush=buffer(capacity,4)
  const quads=sheets*((width-1)*4+drops)
  const indices=new BufferAttribute(new Uint16Array(quads*6),1).setUsage(DynamicDrawUsage)
  geometry.setAttribute('position',position)
  geometry.setAttribute('brush',brush)
  geometry.setIndex(indices)
  const mesh=new Mesh(geometry,material)
  mesh.name='River spray'
  mesh.userData.dynamic=true
  mesh.visible=false
  mesh.frustumCulled=false
  mesh.renderOrder=8
  ctx.scene.add(mesh)

  let count=0, size=0
  function dot(x,y,z,u,v,ink,ageOrOpacity) {
    position.setXYZ(count,x,surface+y,z)
    brush.setXYZW(count++,u,v,ink,ageOrOpacity)
  }
  function quad(a,b,c,d) {
    const index=indices.array
    index[size++]=a; index[size++]=b; index[size++]=c
    index[size++]=c; index[size++]=b; index[size++]=d
  }
  function upload(attribute,n) {
    attribute.clearUpdateRanges()
    attribute.addUpdateRange(0,n*attribute.itemSize)
    attribute.needsUpdate=true
  }

  // A velocity-aligned stroke in the view plane. The visible velocity
  // approaches zero at the apex, where the bead bunches up into a pearl.
  function drop(m,x,y,z,vx,vy,vz,r,k,alpha) {
    const dx=vx*m[0]+vy*m[1]+vz*m[2], dy=vx*m[4]+vy*m[5]+vz*m[6]
    const speed=Math.sqrt(dx*dx+dy*dy)
    const l=speed>.001 ? r/speed : 0
    const a=dx*l, b=l ? dy*l : r, trail=min(5.6,1+.33*speed)
    const head=count
    for(let i=0;i<4;i++){
      const u=i%2*2-1, v=i>>1
      const right=a*trail*(2*v-1)-b*u, up=b*trail*(2*v-1)+a*u
      dot(x+m[0]*right+m[4]*up,y+m[1]*right+m[5]*up,z+m[2]*right+m[6]*up,u,v+2,k,alpha)
    }
    quad(head,head+1,head+2,head+3)
  }

  function burst(camera,p,v,age,impact,skim,launch) {
    const wave=min(1,impact/26)
    const flow=min(1,Math.hypot(v.x,v.z)/28)
    const power=launch ? .34+.1*flow : skim ? .25+.35*flow :
      .13+.86*min(1.23,impact/30+.17*flow)
    const spread=launch ? 2 : 2+2*wave
    const drift=launch ? .28 : skim ? .51 : .25
    const heading=Math.atan2(v.x,v.z)
    const n=launch ? 8 : 14
    const rebound=!launch && !skim && power>.52 ? 4 : 0
    const seed=Math.floor(p.x*157+p.z*31)
    for(let i=0;i<n+rebound;i++){
      const random=rng(seed+i*763)
      const jet=i>=n
      // During a skip, pairs peel away from successive points along
      // the short stretch where the shoes planed across the surface.
      const pair=i>>1
      const skirt=!jet && (skim ? pair : i)%2===0
      const sign=i%2 ? 1 : -1
      const angle=skim ? (PI*.5+.48*(random()-.5))*sign :
        PI*2*(i+random()*.64)/(jet?rebound:n)
      const side=1-flow*(1-Math.abs(sin(angle)))*.61
      const start=jet ? .089+.077*random() : skim ? .014*pair+.005*random() : (i ? .043 : 0)*random()
      const time=age-start
      if(time<=0) continue
      const direction=heading+angle
      // A quick outward rush, higher scoops in between, then water
      // collapsing back into the well kicks up a few almost vertical jets.
      const peak=(.56+.49*random())*side*(skirt ? .43 : jet ? .62 : 1)
      const life=.14+(.15+.2*power)*peak
      const strength=.08+(.23+1.23*power)*peak
      const q=time/life
      const sweep=skim ? 8+6*random() : (jet ? 1.3 : 4.5+3.6*random())*power
      const span=(1.34+.78*random())*PI/(jet ? 7 : n)
      const twist=1.46*random()-.73
      const k=.35+.65*random()
      const outline=outlines[Math.floor(random()*outlines.length)]
      const speedOut=skim ? 4.1 : spread*(jet ? .12 : skirt ? .81 : .38)
      const base=(jet ? .03 : .09)+.17*random()
      const root=base+speedOut*time
      const follow=skim ? .84*start : 0
      const glide=drift*time/(1+1.35*time)
      const reach=time*sweep/(1+2.12*time)
      if(q<.9){
        for(let j=0;j<outline.length;j++){
          const [u,h]=outline[j]
          for(let row=0;row<5;row++){
            const s=row*.25
            const top=s*h
            const a=direction+span*(u*(1-.08*top)+twist*top)
            const radius=root+reach*(.21*s+.48*top+.31*top*top)
            const carry=follow+glide*(skim ? 1.04-.29*u*sign-.36*top : .36+.92*top)
            const x=p.x+sin(a)*radius+v.x*carry
            const z=p.z+cos(a)*radius+v.z*carry
            const y=strength*rise(q,top)-.007*(1-s)
            dot(x,y,z,u,s,k+.11*h,q)
            if(j && row) quad(count-7,count-6,count-2,count-1)
          }
        }
      }
      // Beads forming along the curling lip break off with its velocity.
      // Fine spray kicks off earlier and travels a little farther.
      const beads=3
      for(let j=0;j<beads+5+Math.floor(8*power);j++){
        const bead=j<beads
        const phase=bead ? min(q,.37+.24*random()) : .32*random()
        const delay=phase*life
        const t=time-delay
        const crest=bead && outline[3+3*j]
        const u=crest ? crest[0] : 1.44*random()-.72
        const h=crest ? crest[1] : .19+.8*random()
        const a=direction+span*(u*(1-.08*h)+twist*h)
        const speed=sweep*(.21+.48*h+.31*h*h)
        const carry=drift*(skim ? 1.04-.29*u*sign-.36*h : .36+.92*h)
        const out=bead ? speedOut+speed/(1+2.12*delay)**2 : speedOut*(.4+random())+.33*sweep
        const up=bead ? strength*(rise(phase+.01,h)-rise(phase,h))/(life*.01) :
          (2.1+power*7.4)*(.36+.78*random())*(.58+.53*peak)*(1-1.18*phase)
        const r=(bead ? .023+.022*random() : .007+.024*random()**2)*(.57+.57*power)
        const ink=.16+random()
        const pull=bead ? carry/(1+1.35*delay)**2 : drift*(.55+.91*random())
        const y=strength*rise(phase,h)+t*(up-11.75*t)
        if((!bead && t<=0) || y<=0) continue
        const radial=base+speedOut*delay+speed*delay/(1+2.12*delay)
        const offset=follow+carry*delay/(1+1.35*delay)
        const vx=sin(a)*out+v.x*pull, vz=cos(a)*out+v.z*pull
        const x=p.x+v.x*offset+sin(a)*radial+t*vx
        const z=p.z+v.z*offset+cos(a)*radial+t*vz
        drop(camera.matrixWorld.elements,x,y,z,vx,up-23.5*t,vz,r,ink,min(1,y*14,bead?q*4:t*64))
      }
    }
  }

  // Entry is an absolute-time sample from the motor. Remember the most
  // recent upward departure separately so a prompt jump keeps both arcs.
  const takeoff=new Vector3(), launch=new Vector3()
  let wasSwimming=false, left=-Infinity, last=-Infinity
  ctx.tick((t,dt,camera,p)=>{
    const a=ctx.action
    mesh.visible=false
    if(!a || !p || !camera) return
    if(t<last || t-last>.25 || t===0) {
      wasSwimming=false
      left=-Infinity
    }
    last=t
    if(a.mode!=='swim' && a.velocity?.y>3){
      // Several simulation steps can land in one render. A buffered jump
      // can enter and leave swim mode entirely between two samples.
      const past=min(.09,a.age||0)
      const missed=a.mode==='jump' && a.water!=null && a.age<.09 &&
        p.y-a.velocity.y*past-11.75*past*past<=surface+.055 && left<t-past-.06
      if(wasSwimming || missed){
        left=t-past
        launch.copy(a.velocity)
        takeoff.copy(p).addScaledVector(launch,-past)
      }
    }
    wasSwimming=a.mode==='swim'
    count=size=0
    if(a.splashAge>=0 && a.splashAge<1.5 && a.splashPoint && a.splashVelocity){
      burst(camera,a.splashPoint,a.splashVelocity,a.splashAge+.009,a.splash,a.skim,false)
    }
    if(t-left<.72) burst(camera,takeoff,launch,t-left+.01,0,false,true)
    if(!size) return
    if(ctx.actor?.eyes) eyes.copy(ctx.actor.eyes)
    else { eyes.copy(p); eyes.y+=1.46 }
    upload(position,count)
    upload(brush,count)
    upload(indices,size)
    geometry.setDrawRange(0,size)
    mesh.visible=true
  })
}
