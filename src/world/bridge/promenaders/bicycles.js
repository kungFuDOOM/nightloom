import { BufferAttribute, DynamicDrawUsage, InstancedBufferGeometry, InstancedInterleavedBuffer,
  InterleavedBufferAttribute, Mesh, TorusGeometry } from 'three'
import { Batch } from '../../batch.js'
import { cast } from '../../sidewalk/wardrobe.js'

const ink=0x292537,black=0x161829,leather=0x874437,honey=0xecaa60
const zinc={color:0xb4aaa1,kind:'zinc'},chrome={color:0x72647a,kind:'iron'}
const enamel={color:0xffffff,kind:'paint'}
const sides=[-1,1]

function wheel(b,z) {
  // A thin nickel rim inside a broad ink outline. Every other spoke
  // laces to the opposite side of the hub, with one amber reflector.
  const ring=(radius,width,style,n)=>b.mesh(new TorusGeometry(radius,width,n,26)
    .rotateY(Math.PI*.5).translate(0,.335,z),style)
  ring(.315,.02,{color:0x211b2c,kind:'tar'},7)
  ring(.292,.012,zinc,4)
  b.rod([-.066,.335,z],[.066,.335,z],.029,chrome,7)
  for(let i=0;i<14;i++){
    const a=Math.PI*i/7,sign=i%2?1:-1
    const p=(f,r,w,x)=>[x,.335+Math.cos(f)*r+Math.sin(f)*w,z+Math.sin(f)*r-Math.cos(f)*w]
    const m=a+.81*sign
    b.quad(p(m,.021,-.002,.031*sign),p(m,.021,.002,.031*sign),
      p(a,.289,.002,0),p(a,.289,-.002,0),i%3?chrome:zinc)
    if(i===7){
      b.box(0,.118,z,.028,.057,.026,{color:honey,kind:'paint',glow:.42})
      b.box(0,.115,z,.031,.009,.027,0xf5dcaa)
    }
  }
}

// Some couriers wear a hard shell over the knitted cap. Lay out the
// swept crown in rings around the face, with three dark ventilation slots.
function helmet(b,mark) {
  const rings=[[.12,.157,.105,-.009],[.134,.17,.133,-.009],
    [.127,.16,.208,-.013],[.095,.126,.27,-.023],[.045,.062,.298,-.028]]
  const n=18
  function point(i,j) {
    const [w,d,h,z]=rings[i]
    const theta=j*Math.PI*2/n,c=Math.cos(theta)
    return [w*Math.sin(theta),h+c*(.031-.006*i),z+d*c]
  }
  for(let i=1;i<=4;i++)for(let j=0;j<n;j++){
    b.quad(point(i-1,j),point(i-1,j+1),point(i,j+1),point(i,j),i===1?ink:enamel)
    if(i===4)b.tri(point(i,j),point(i,j+1),[0,.305,-.027],enamel)
  }
  mark(8)
  for(const side of sides){
    for(const z of [-.062,.079]){
      const q=.119*side
      b.quad([q,.145,z-.011],[q,.145,z+.011],[.091*side,-.004,.039],
        [.091*side,-.004,.024],ink)
    }
    b.quad([.091*side,.009,.024],[.091*side,.009,.04],[.035*side,-.038,.075],
      [.035*side,-.041,.054],black)
    b.box(.099*side,.018,.027,.008,.023,.025,chrome)
    b.quad([.115*side,.166,.078],[.129*side,.16,.014],[.131*side,.188,.014],
      [.118*side,.197,.078],0xf5dbb5)
  }
  for(const j of [-2,0,2,8,10]){
    const rim=(i,k)=>{
      const p=point(i,j+k)
      p[1]+=.003
      p[2]+=j>4?-.003:.003
      return p
    }
    b.quad(rim(2,-.14),rim(2,.14),rim(3,.239),rim(3,-.239),ink)
    b.quad(rim(3,-.239),rim(3,.239),rim(4,.162),rim(4,-.162),black)
  }
  b.box(0,.153,-.174,.063,.024,.02,ink)
  b.box(0,.154,-.185,.054,.013,.009,{color:0xff592f,kind:'light',glow:-1.55})
  mark(9)
}

function roadster() {
  const b=new Batch(),groups=[]
  const mark=id=>groups.push([b.indexCount,id])
  const tube=(a,c,r,tone,r2=r)=>b.rod(a,c,r,tone,7,r2,false)
  const bottom=[0,.292,.091],seat=[0,.786,-.047],head=[0,.841,.529]
  const rake=[0,.702,.577]
  // A steel double triangle, enamel fork, seat stays and lugs.
  tube(bottom,seat,.028,enamel,.021)
  tube(seat,head,.023,enamel,.018)
  tube(bottom,rake,.029,enamel,.025)
  tube(rake,head,.034,enamel)
  for(const side of sides){
    tube([side*.052,.335,-.365],[side*.025,.292,.091],.016,enamel,.022)
    tube([side*.052,.335,-.365],seat,.012,enamel,.017)
    tube([side*.044,.335,.7],[side*.046,.441,.644],.011,enamel,.015)
    tube([side*.046,.441,.644],[side*.022,.719,.568],.016,enamel,.022)
  }
  mark(6)
  tube(seat,[0,.89,-.078],.016,zinc)
  tube([0,.773,-.043],[0,.804,-.052],.027,ink)
  tube(head,[0,.939,.503],.023,zinc)
  tube([0,.918,.51],[0,.989,.577],.022,chrome)
  tube([0,.683,.583],[0,.721,.57],.037,ink)
  tube([0,.819,.536],[0,.86,.523],.036,chrome)
  for(const y of [.351,.367,.648]){
    const f=(y-.292)/.41,z=.091+f*.486
    tube([0,y,z],[0,y+.01,z+.0119],.032,y>.36?0xf0d19e:ink)
  }
  b.sphere(0,.89,-.113,.092,.029,.097,ink,10,4)
  b.sphere(0,.896,-.059,.067,.024,.154,leather,9,4)
  for(const side of sides){
    tube([0,.989,.577],[side*.144,1.026,.627],.016,zinc)
    tube([side*.144,1.026,.627],[side*.291,1.011,.591],.016,chrome)
    b.rod([side*.197,1.02,.613],[side*.312,1.009,.586],.024,leather,7)
    tube([side*.189,1.021,.615],[side*.202,1.02,.612],.024,honey)
    b.beam([side*.174,1.018,.622],[side*.26,.977,.651],.01,.014,ink)
    const lead=[[side*.188,1.018,.621],[side*.126,.903,.701],
      [side*.072,.772,.703],[side*.023,.703,.608]]
    for(let i=1;i<lead.length;i++)tube(lead[i-1],lead[i],.004,black)
    b.box(side*.06,.701,-.391,.012,.015,.36,ink)
    tube([side*.047,.334,-.365],[side*.071,.7,-.535],.009,chrome)
    tube([side*.047,.334,-.365],[side*.071,.7,-.239],.008,ink)
    tube([side*.063,.7,-.233],[side*.017,.72,-.029],.008,chrome)
  }
  b.box(0,.696,-.544,.155,.021,.019,zinc)
  b.box(0,.701,-.341,.123,.009,.014,chrome)
  b.sphere(-.155,1.055,.62,.029,.025,.029,{color:honey,kind:'zinc'},7,3)
  b.rod([0,.902,.516],[0,.902,.612],.037,ink,9,.05)
  b.rod([0,.902,.61],[0,.902,.629],.043,{color:0xffdc91,kind:'light',glow:-1.91},9,.037)
  b.box(0,.668,-.561,.096,.043,.029,black)
  b.box(0,.668,-.579,.073,.033,.012,{color:0xff522b,kind:'light',glow:-1.8})
  // Chain and tooth rings on the right of the rider.
  b.rod([-.052,.292,.091],[-.064,.292,.091],.091,chrome,12)
  b.rod([-.062,.292,.091],[-.066,.292,.091],.072,ink,12)
  b.rod([-.049,.335,-.365],[-.064,.335,-.365],.046,zinc,10)
  for(const s of sides){
    b.beam([-.06,.335+s*.046,-.365],[-.06,.292+s*.091,.091],.014,.014,ink)
  }
  mark(0)
  wheel(b,-.365)
  mark(1)
  wheel(b,.7)
  mark(2)
  for(const side of sides){
    b.beam([side*.069,.292,.091],[side*.086,.292+side*.168,.091],.024,.021,zinc)
    tube([.066*side,.292+side*.168,.091],[.148*side,.292+side*.168,.091],.012,ink)
  }
  mark(3)
  for(const s of sides){
    b.box(s*.129,.292,.091,.11,.024,.081,ink)
    b.box(s*.184,.292,.091,.009,.015,.064,honey)
    mark(s>0?4:5)
  }
  // A weathered oilcloth pannier strapped to the offside of some racks.
  b.box(.129,.544,-.417,.144,.306,.27,{color:0x426370,kind:'cloth'})
  b.box(.145,.68,-.423,.149,.087,.286,{color:0x698080,kind:'cloth'})
  for(const z of [-.498,-.347]){
    b.box(.221,.62,z,.009,.164,.023,leather)
    b.box(.224,.573,z,.012,.028,.034,honey)
    b.box(.137,.724,z,.179,.007,.023,ink)
  }
  b.box(.202,.479,-.412,.009,.028,.204,0xf2d5af)
  mark(7)
  helmet(b,mark)
  const g=b.geometry(),indices=g.index.array
  const rig=new Uint8Array(g.attributes.position.count)
  let k=0
  for(const [end,id] of groups)while(k<end)rig[indices[k++]]=id
  g.setAttribute('rig',new BufferAttribute(rig,1))
  return g
}

const bendDecl=/* glsl */`
attribute float rig;
attribute vec4 bike, motion, colour, bank, hatX, hatY, hatZ;
varying float visibleBike;
mat2 rollBike(float angle){
  return mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
}
`
const bend=/* glsl */`
if(rig==1.||rig==2.||rig==3.){
  vec2 pivot=rig==3.?vec2(.292,.091):vec2(.335,rig==1.?-.365:.7);
  mat2 r=rollBike(rig==3.?motion.z:motion.y);
  wp.yz=pivot+r*(position.yz-pivot);
  norm.yz=r*norm.yz;
}else if(rig==4.||rig==5.){
  wp.yz+=vec2(cos(motion.z),sin(motion.z))*(rig==4.?.168:-.168);
}else if(rig==6.)pigment*=colour.rgb;
else if(rig==7.&&bank.y<.5)wp=vec3(0.);
if(rig>=8.){
  mat3 crown=mat3(hatX.xyz,hatY.xyz,hatZ.xyz);
  wp=bank.x*(position*crown+vec3(hatX.w,hatY.w,hatZ.w));
  norm=normal*crown;
  if(rig==8.)pigment*=mix(colour.rgb,vec3(1.),.117);
}else{
  wp.xy=rollBike(motion.w)*wp.xy;
  norm.xy=rollBike(motion.w)*norm.xy;
  wp.y+=dot(bank.zw,wp.xz);
  norm.xz-=bank.zw*norm.y;
}
wp.xz=rollBike(-bike.w)*wp.xz;
norm.xz=rollBike(-bike.w)*norm.xz;
wp=bike.xyz+wp*motion.x;
visibleBike=colour.a;
`
const finish=/* glsl */`
if(visibleBike<fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.005837)))))discard;
`

export function bicycles(ctx) {
  const g=new InstancedBufferGeometry().copy(roadster())
  const data=new InstancedInterleavedBuffer(new Float32Array(28*7),28).setUsage(DynamicDrawUsage)
  for(const [i,name] of ['bike','motion','colour','bank','hatX','hatY','hatZ'].entries()){
    g.setAttribute(name,new InterleavedBufferAttribute(data,4,i*4))
  }
  const material=ctx.material({bendDecl,bend,finish,dynamic:true,name:'Bicycle enamel'})
  material.fragmentShader='varying float visibleBike;\n'+material.fragmentShader
  const mesh=new Mesh(g,material)
  mesh.userData.dynamic=true
  mesh.name='East River · cyclists'
  mesh.visible=false
  mesh.frustumCulled=false
  ctx.scene.add(mesh)
  return {
    clear(){g.instanceCount=0;mesh.visible=false},
    write(a,head){
      const c=a.paint,q=data.array
      let i=g.instanceCount++*28
      q[i++]=a.x;q[i++]=a.y;q[i++]=a.z;q[i++]=a.yaw
      q[i++]=a.scale;q[i++]=a.trip/.335%(2*Math.PI);q[i++]=a.phase*2*Math.PI;q[i++]=a.bank
      q[i++]=(c>>16)/255;q[i++]=((c>>8)&255)/255;q[i++]=(c&255)/255;q[i++]=a.coverage
      q[i++]=a.design===3||a.design===11?1:0;q[i++]=a.design===3?0:1
      q[i++]=a.slope*Math.sin(a.angle);q[i++]=-a.slope*Math.cos(a.angle)
      const m=head.elements,r=cast[a.design].head
      for(let j=0;j<3;j++){
        q[i++]=m[j]*r;q[i++]=m[j+4]*r;q[i++]=m[j+8]*r
        q[i++]=m[j+12]+1.55*m[j+4]
      }
      if(!mesh.visible)data.needsUpdate=true
      mesh.visible=true
    }
  }
}
