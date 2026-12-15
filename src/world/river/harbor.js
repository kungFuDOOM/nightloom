import {
  BufferAttribute, DataTexture, DoubleSide, Frustum, LinearFilter,
  Matrix4, Mesh, ShaderMaterial
} from 'three'
import { Batch, rng } from '../batch.js'
import { aerial } from '../../render/aerial.js'
import { perspective } from '../blocks/distance/perspective.js'
import { banks } from './pilotage.js'

// From the skyscrapers, individual roofs become a line of light along the
// water. Give the small harbour silhouettes their own broad washes of ink.
const vertexShader=/*glsl*/`
uniform float night;
uniform vec3 sun;
attribute vec4 wash;
varying vec3 shade;
varying vec3 site;
varying float lit, deck, kind;
${aerial}
${perspective}
void main(){
  vec3 p=position;
  vec3 n=normal;
  float d=length(p-cameraPosition);
  float gold=max(0.,dot(n,sun));
  vec3 pigment=wash.rgb;
  float view=clamp(.5+.5*n.y,0.,1.);
  vec3 ambient=mix(vec3(.277,.263,.518),vec3(.578,.666,.927),view);
  ambient=mix(ambient,vec3(.17,.24,.491),night);
  vec3 light=vec3(1.08,.58,.31)*(1.-night)*smoothstep(.02,.62,gold);
  vec3 base=pigment*(ambient+light);
  kind=floor(wash.w*255.+.5);
  float glow=kind>15.?wash.w*2.5:0.;
  float fog=.32+.51*smoothstep(430.,2730.,d);
  shade=mix(base,air(base,p),fog);
  shade=mix(shade,dissolve(shade,p),smoothstep(950.,2450.,d));
  // From above, keep the quays in the value range of the adjoining
  // streets. Let the sky reflection through on the water between them.
  float coast=smoothstep(32.,236.,cameraPosition.y)*(1.-smoothstep(3290.,5410.,d));
  float draw=coast*(1.-.24*night)*.518;
  float sky=smoothstep(1120.,4180.,d);
  float opening=smoothstep(-18.,34.,p.y);
  float rust=smoothstep(-.61,.82,(p.x-cameraPosition.x)/d);
  vec3 sea=mix(vec3(.088,.102,.209),vec3(.19,.101,.204),rust);
  vec3 district=mix(sea,vec3(.218,.192,.346),sky);
  district=mix(district,vec3(.023,.038,.115),night);
  vec3 reflected=base*mix(.43,.88,opening);
  vec3 mooring=mix(reflected,district,.61-.19*opening);
  float heap=smoothstep(-16.,16.,p.y);

  vec3 sunset=vec3(.133,.033,.005)*rust;
  mooring+=.072*sky+sunset*sky+.041*opening;
  mooring+=(1.-night)*gold*vec3(.28,.109,.052)*heap;
  mooring=mix(mooring,dissolve(mooring,p),smoothstep(1740.,3570.,d));
  shade=mix(shade,mooring,draw);
  float line=1.-smoothstep(860.,4710.,d);
  vec3 lamp=pigment*(.44+.82*night)*glow*(.17+.83*line)*(1.+.587*coast);
  shade=mix(shade,lamp+.27*shade,smoothstep(.1,.5,glow));
  lit=max(.0,1.-abs(n.y)-min(1.,glow))*(1.-smoothstep(760.,3300.,d));
  deck=max(0.,n.y-min(1.,glow))*(1.-smoothstep(1360.,3470.,d));
  site=p;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}
`

const fragmentShader=/*glsl*/`
uniform float night;
varying vec3 shade;
varying vec3 site;
varying float lit, deck, kind;
void main(){
  vec3 c=shade;
  if (lit>.01 && abs(kind-1.)<.1 && site.y>-14.) {
    vec2 q=vec2((site.x+.71*site.z)*.12125,(site.y+13.)*.209);
    vec2 brick=fract(q);
    float row=step(.19,brick.y)*step(brick.y,.61)*step(.25,brick.x);
    float window=fract(dot(floor(q),vec2(.381966,.837121)));
    c*=1.-lit*row*.18;
    c+=lit*row*step(.79,window)*vec3(.92,.49,.21)*(.17+.73*night);
  }
  // The freight lots are close enough to see the tide line, expansion
  // joints, corrugated doors and small stencilled customs marks.
  if (lit>.05 && abs(kind-2.)<.1) {
    vec2 stone=vec2((site.x+.31*site.z)*.37,(site.y+22.2)*1.25);
    stone.x+=.5*mod(floor(stone.y),2.);
    vec2 face=fract(stone);
    float stain=fract(dot(floor(stone),vec2(.3395,.561)));
    float crack=1.-step(.035,face.x)*step(.074,face.y);
    c*=.85-.17*crack+.23*stain;
    c*=.57+.43*smoothstep(-21.81,-20.96,site.y+.28*stain);
  }
  if (lit>.05 && abs(kind-3.)<.1) {
    vec2 sheet=vec2(site.x+site.z,site.y+16.74);
    vec2 door=fract(sheet/vec2(8.5,3.11));
    float rib=step(.45,fract(1.72*sheet.x));
    float seam=step(.934,door.x)+step(.92,door.y);
    float wax=step(.65,door.y)*step(door.y,.86)*step(.75,door.x)*step(door.x,.89);
    c*=.97-lit*(.14*rib+.21*seam);
    c+=vec3(.38,.31,.16)*wax*lit;
  }
  if(deck>.01 && kind<2.5) {
    vec2 area=site.xz;
    vec2 lot=floor(area/vec2(21.,13.));
    vec2 aisle=fract(area/vec2(21.,13.));
    float cell=fract(dot(lot,vec2(.496385,.37521)));
    float row=step(.77,aisle.y)*step(.29,aisle.x);
    float bands=step(.086,aisle.x)*step(.15,aisle.y);
    c*=1.-deck*(.064+.14*cell)*bands;
    c+=deck*row*vec3(.096,.081,.072)*(.27+.78*cell);
    c+=deck*row*step(.85,cell)*vec3(.38,.233,.132)*(.064+.51*night);
  }
  float d=length(site-cameraPosition);
  float aerial=smoothstep(45.,218.,cameraPosition.y)*smoothstep(760.,1560.,d)*(1.-smoothstep(2420.,3870.,d));
  if(aerial>.001){
    vec2 s=site.xz;
    vec2 row=s*vec2(.022,.045);
    float counter=fract(dot(floor(row),vec2(.477,.7821)));
    vec2 a=fract(row);
    float seam=(1.-smoothstep(.021,.123,abs(a.y-.78)));
    float dash=(1.-smoothstep(.006,.073,abs(fract(a.x*5.77)-.37)));
    float last=1.-smoothstep(-21.,-14.,site.y);
    float cap=(1.-smoothstep(2.,2.64,abs(kind-1.)))*deck;
    float fleck=step(.4,counter)*step(.19,a.x)*seam*(.265+.92*dash);
    c*=1.-.142*cap*last*counter*aerial;
    float rim=step(1.96,kind)*step(kind,2.1)*smoothstep(-19.,-16.,site.y);
    c+=mix(vec3(1.28,.414,.127),vec3(.07,.754,1.11),step(.88,counter))*
        (fleck*cap+.34*dash*rim)*aerial*1.116;
  }
  gl_FragColor=vec4(c,1.);
}
`

const seaWall={color:0x675660,kind:2}, top=0x796576, steel=0x354864, bone=0xf3d0a5
const skyBlue=0x88e3e3, rose=0xfe7165, amber=0xffb75b
const lit=(color,glow=1.8)=>({color,glow})
const roofs=[0x894f54,0x547187,0x876a67,0x534c68,0xb98867,0x577473]
const freight=[0xd16437,0x8b4046,0x1f536d,0x388486,0x8a8894,0xe6ad53]
const width=4096
const cargo=color=>({color,kind:3})

function press(batch,ctx,material,name) {
  const g=batch.geometry(), {color,surface,position}=g.attributes
  // Lamps use the upper range. Reserve the low sixteen values for a
  // material class so the lit windows stay off the steelwork.
  const dye=new Uint8Array(position.count*4)
  for(let i=0;i<position.count;i++){
    dye[i*4]=color.getX(i)*255
    dye[i*4+1]=color.getY(i)*255
    dye[i*4+2]=color.getZ(i)*255
    dye[i*4+3]=surface.getY(i)>0 ? Math.round(surface.getY(i)*102) : surface.getX(i)
  }
  g.setAttribute('wash',new BufferAttribute(dye,4,true))
  for(const key of ['surface','color','uv']) g.deleteAttribute(key)
  // Drop buried bottom faces, retaining the undersides of suspended loads.
  const index=g.index.array, {normal}=g.attributes
  let n=0
  for(let i=0;i<index.length;i+=3) {
    const k=index[i], y=position.getY(k)
    if(normal.getY(k)===-1 && y===position.getY(index[i+1]) && y===position.getY(index[i+2]) &&
        (y<-19.3 || (dye[k*4+3]===3 && y<-12))) continue
    index[n++]=k
    index[n++]=index[i+1]
    index[n++]=index[i+2]
  }
  g.setIndex(new BufferAttribute(index.slice(0,n),1))
  g.computeBoundingBox()
  const m=new Mesh(g,material)
  m.name=name
  ctx.scene.add(m)
  return m
}

// The coaster lies against the fenders below the two western gantries.
// Its end hatches line up with the spreaders. Leave room for the blue lift.
function coaster(b) {
  const teal=0x107b60, carmine=0xcd283e, ink=0x192440, brass=0xee9442
  const lamp=lit(amber,1.94), paper=0xffe4bb
  b.push(-1140,-22.2,-590)

  // Station, half beam, sheer and rake. Tuck the transom under and
  // leave a narrow knife edge above the waterline at the bow.
  const rail=[[-89,5.4,9,4],[-86,9.5,9,3],[-78,11.18,9,1],[54,11.18,9,0],
    [64,10.6,10,-1],[72,8.9,11,-2],[79,5.3,12,-3.8],[84,.24,13,-5]]
  const rim=rail.concat(rail.slice().reverse().map(([x,z,h,r])=>[x,-z,h,r]))
    .map(([x,z,h,r])=>[[x+r*1.2,-3,z*.84],[x+r,3,z],[x+r*.92,3.4,z],[x,h-.8,z],[x,h,z]])
  for(const [i,a] of rim.entries()) {
    const c=rim[(i+1)%rim.length]
    for(const [j,color] of [carmine,ink,teal,brass].entries())
      b.quad(a[j],c[j],c[j+1],a[j+1],color)
    if(i<rail.length-1) b.quad(a[4],c[4],rim.at(-i-2)[4],rim.at(-i-1)[4],0x794552)
  }

  // Five hatch coamings and two interrupted runs of corrugated boxes.
  const paints=[0xca2539,0xf5803a,0x087282,0xffc64d,0x184064,0xf3cb9d]
  for(const [i,stacks] of [[2,0],[2,3],[3,2],[3,3],[2,1]].entries()) {
    const x=(i-2)*21.625
    b.box(x,9.41,0,20.7,.84,17.6,ink)
    for(const [j,n] of stacks.entries()) for(let k=0;k<n;k++)
      b.box(x,11.72+k*3.78,j?4:-4,18,3.78,6,cargo(paints[(3*j+i+2*k)%6]))
  }

  // Cream deckhouse with overhanging bridge wings and a dark glazed brow.
  b.box(-70,14.5,0,16,11,14,paper)
  b.box(-70,19.97,0,17,.68,15,teal)
  b.box(-69,23.42,0,13,6.3,12,paper)
  b.box(-66,26.7,0,12,1.03,21.4,paper)
  b.box(-66,28.4,0,9.8,2.5,16,ink)
  b.box(-66,30.27,0,11.7,1.42,18.5,paper)
  for(let i=-3;i<=3;i++){
    const z=i*2.16, pane=(x,y,d,h,c)=>b.quad([x,y,z+d],[x,y,z-d],[x,y+h,z-d],[x,y+h,z+d],c)
    pane(-61,27.73,.85,1.37,i===-1||i===2?lit(bone,1.47):0x558596)
    if(Math.abs(i)<3) pane(-62.4,22.45,.82,1.84,i===0||i===2?lit(amber,1.81):ink)
  }
  // Raked funnel with a bone collar, radar yards and a swallowtail.
  b.rod([-79,8.8,0],[-82,24,0],3.53,carmine,8,2.89,false)
  b.rod([-82,24,0],[-82.4,26,0],2.89,paper,8,2.81,false)
  b.rod([-82.4,26,0],[-82.9,28.5,0],2.81,ink,8,2.7)
  for(const [x,base,peak] of [[-66,30,43],[61,9.4,25]]){
    b.rod([x,base,0],[x,peak,0],.69,paper,5,.28,false)
    b.box(x,peak-4,0,.65,.49,8.6,brass)
    b.box(x,peak,0,1.81,1.61,1.81,lamp)
  }
  b.tri([-66,42,0],[-75,42,1],[-66,38,0],carmine)
  b.tri([-66,38,0],[-74,37,1],[-70.5,40,.5],carmine)

  for(const side of [-1,1]){
    b.box(-66,27.6,10*side,1.37,1.05,1.24,lit(side<0?rose:skyBlue))
    b.box(-67,28.26,8.03*side,4,1.23,.18,lit(bone,1.29))
    b.box(-69,23.44,6.03*side,10,1.31,.16,steel)
    for(const x of [-73,-65]) b.beam([x,14.6,6.9*side],[x,18.35,9.2*side],.48,.52,bone)
    b.rod([-74,17.3,8.21*side],[-64,17.3,8.21*side],1.26,0xff6028,6)

    // Portholes and broken strokes of old enamel below the rub rail.
    const p=(x,y)=>[x,y,11.23*side]
    for(const x of [-74,-70,-66,-58,-54,41,45,49,53]){
      b.quad(p(x-.33,7.18),p(x-.64,6.62),p(x+.64,6.62),p(x+.33,7.18),lamp)
      b.quad(p(x-.64,6.62),p(x-.33,6.06),p(x+.33,6.06),p(x+.64,6.62),lamp)
    }
    for(const [a,y,r] of [[-66,4,24],[-56,7.4,31],[-33,5,17],[-19,4,42],[-7,7.4,38],[33,4.6,20]]){
      b.tri(p(a,y),p(a+r,y+.11),p(a+r*.42,y+.66),0x1da793)
      b.tri(p(a,y-.24),p(a+r*.78,y-.37),p(a+r*.86,y+.05),ink)
    }
    // Foremast stays, windlasses and the brass lips of the hawse pipes.
    b.beam([61,23,0],[54,9,side*9.9],.18,.18,ink)
    b.rod([70,10.6,side*4],[70,12.85,side*4],1.45,ink,6,1.45,false)
    b.rod([70,12.77,side*4],[70,13.17,side*4],1.52,brass,6)
    b.beam([69,12,side*4],[74,11.06,side*6],.38,.39,ink)
    b.rod([73,8.4,side*7],[73.6,8.1,side*8.56],1.13,brass,6)
    b.rod([73.6,8.1,side*8.56],[73.63,8.09,side*8.66],.81,ink,6)
  }
  // Breast lines to the bitt at each end of the quay.
  for(const [x,y,z,end] of [[-79,9,-10,-84],[72,11,-8.4,83]]) {
    b.rod([end,5.4,-13.6],[end,6.85,-13.6],.69,ink,5)
    b.beam([x,y,z],[end,6.43,-13.6],.31,.31,bone)
  }
  b.pop()
}

function port(ctx,side,material,pixels) {
  const berths=side<0 ? [
    [1140,1,173,59,2],[1736,0,210,153,3],[2342,1,167,192,2]
  ] : [
    [1108,0,157,62,2],[1791,1,197,154,2],[2254,0,177,245,3]
  ]
  const b = new Batch(), random=rng(24507+side*491)
  const pick=list=>list[Math.floor(random()*list.length)]
  const x=u=>side*u
  const shore=(u,bank)=>bank===0?-135-banks(x(u))[0]:-662+banks(x(u))[1]

  function lantern(u,z,y,color,scale=1){
    const close=u<1330
    const r=(close ? .31 : 1.53)*scale
    const pos=x(u)
    if(close) {
      b.box(pos,y-.98,z,.28,1.76,.28,steel)
      b.box(pos,y+.39,z,1.04,.24,1.04,steel)
    }
    b.box(pos,y,z,2*r,1.52*r,2*r,lit(color,2.1))
    const k=Math.round(width*.5+pos*.25)
    for(let i=-8;i<=8;i++) {
      const a=(1-Math.abs(i)/9)**2
      const j=4*(k+i)+(z> -398 ? 2 : 3)
      pixels[j]=Math.min(255,pixels[j]+Math.round(217*a*scale))
    }
  }
  // A broken string of lamps follows the point, with the white work
  // lights set higher than the red mooring beacons.
  const bulbs=rng(3080+side)
  function seawallLights(p,z,y,q,v,h,dir,heavy=false) {
    const span=Math.abs(p-q)
    const n=Math.round(span/(heavy?23:28))
    for(let i=0;i<n;i++){
      if(bulbs()>.74&&!heavy)continue
      const t=(i+.34+.31*bulbs())/n, x=p+(q-p)*t, d=z+(v-z)*t
      const alt=y+(h-y)*t
      const u=Math.abs(x)
      const scale=Math.min(1.45,.73+(u-1000)*.00054)
      const color=bulbs()<.095?skyBlue:bulbs()<.27?rose:bulbs()<.5?amber:bone
      const rise=heavy?8:3.4
      const height=alt+rise
      const half=scale*(heavy?1.73:1.3)
      const wash=lit(color,2.37)
      b.quad([x-.33,alt,d],[x+.33,alt,d],[x+.33,height,d],[x-.33,height,d],steel)
      b.quad([x-half,height,d],[x+half,height,d],[x+half,height+half,d],[x-half,height+half,d],wash)
      b.quad([x-half,height,d-half],[x+half,height,d-half],[x+half,height,d+half],[x-half,height,d+half],wash)
      if(heavy) b.quad([x-2,alt+.11,d],[x+2,alt+.11,d],[x+6,alt+.11,d-dir*16],[x-6,alt+.11,d-dir*16],lit(color,.59))
    }
  }
  // The building lots behind the docks are square. The crowns of the
  // causeways and battered sea walls advance and retreat ahead of them.
  for(const bank of [0,1]) {
    const dir=bank?1:-1, coast=bank?-662:-135, inner=coast-dir*4
    let last=964, lip=coast, y=-19.26, rim=coast
    while(last<6650) {
      const u=last+(last<3100 ? 24+random()*46 : 65+random()*78)
      const at=u>6550?shore(6550,bank):shore(u,bank)
      const port=berths.find(([center,k,length])=>bank===k&&Math.abs(center-u)<length*.5+30)
      const edge=port ? coast+dir*port[3]*.79 : at+dir*(random()-.28)*Math.min(21,(u-964)*.16)
      const h=port ? -18.6 : -18.9+3.05*random()
      const p=x(last), q=x(u)
      const r=dir*(4+random()*9)
      b.quad([p,-20.4,inner],[q,-20.4,inner],[q,h,edge],[p,y,lip],
             random()<.28?0x5b6565:top)
      b.quad([p,y,lip],[q,h,edge],[q,-27,edge+r],[p,-27,rim],seaWall)
      b.beam([p,y,lip],[q,h,edge],1.54,1.48,{color:random()<.33?0xbf8367:0x847379,kind:2})
      if(last>1060&&u<3150&&!port)seawallLights(p,lip,y,q,edge,h,dir)
      if (last<1230) {
        // A double rail above the coping stones, silhouetted from the water.
        for(const rise of [1.47,1.94]) {
          b.quad([p,y+rise,lip],[q,h+rise,edge],
                 [q,h+rise+.11,edge],[p,y+rise+.11,lip],steel)
        }
        const count=Math.ceil((u-last)/6)
        for(let i=0;i<count;i++) {
          const t=i/count,a=p+(q-p)*t,v=y+(h-y)*t,c=lip+(edge-lip)*t
          b.quad([a,v+.64,c],[a+.18,v+.64,c],[a+.18,v+2.1,c],[a,v+2.1,c],steel)
        }
      }
      if (u<3750 && random()<.36) lantern(u,edge,h+1.7,pick([rose,amber,bone,skyBlue]),1.26)
      const depth=Math.abs(.5*(edge+lip)-coast)
      if(!port && depth>35 && random()<.81){
        const center=x((u+last)*.5)
        const z=coast+depth*dir*.41
        const w=(u-last)*(.51+.36*random())
        const d=depth*(.34+.21*random())
        const high=(u<1790?17:49)*(.37+.84*random()**2)
        const roof=-21.4+high
        b.box(center,roof-high*.5,z,w,high,d,{color:pick(roofs),kind:1})
        b.box(center,roof+.51,z,w+2,1.16,d+2,pick(roofs))
        if (u<2780&&random()<.65)
          b.box(center-w*.21,roof+2.26,z,w*.21,3.4,d*.52,steel)
      }
      rim=edge+r
      lip=edge
      y=h
      last=u
    }
  }

  // Portal cranes, including the two inland legs and cables. The jib
  // ends in a small red beacon that throws a streak across the bend.
  function crane(u,z,dir,h,color) {
    const span=17
    for(const k of [-1,1]){
      const p=x(u+span*k*.5)
      for(const v of [-1,1]) b.beam([p,-17,z+v*10],[p,h*.25,z+v*5],2.1,2.4,color)
      b.beam([p,h-6,z-9],[p,h+1,z+2],1.75,1.75,color)
      b.beam([p,h+1,z+2],[p,h*.25,z+4],1.91,2.27,color)
      b.beam([p,h+1,z+2],[p,h*.37,z+dir*47],.63,.66,steel)
      b.beam([p,h+1,z+2],[p,h*.36,z-dir*28],.59,.63,steel)
      b.beam([p,h*.36,z-dir*30],[p,h*.37,z+dir*52],2.66,2.13,color)
    }
    b.box(x(u),h*.27,z,span+1,6,14,steel)
    b.box(x(u),h*.39,z,9,7,10,bone)
    b.box(x(u),h,z,span+2,3,4,color)
    b.box(x(u),h*.38,z-dir*24,span+1,7.4,12,color)
    b.box(x(u),h*.35,z+dir*49,span+2,3,5,color)
    if(u<1260) {
      // High wheelhouse, crossbars, hoist trolley and a spreader between
      // four sunlit lines. The second gantry is picking up a blue crate.
      const at=x(u), radius=span*.5
      const hook=z+dir*29
      b.box(at,h*.39+.94,z,9.53,2.76,10.5,0x1c304f)
      b.box(at,h*.39+3.48,z,10.32,.52,11.3,steel)
      b.box(at,h*.39+.58,z+dir*5.32,6.95,1.8,.19,lit(0xffcd86,.79))
      b.box(at,h*.37-1.33,hook,19,1.93,6,steel)
      for(const k of [-1,1]){
        const p=x(u+radius*k)
        b.beam([p,h*.37+1.26,z-dir*22],[p,h*.39+1.26,z+dir*50],.29,.28,bone)
        b.beam([p,-12.9,z+9],[p,h*.25-2,z-5],.61,.69,color)
        b.beam([p,-12.9,z-9],[p,h*.25-2,z+5],.61,.69,color)
        b.box(p,h*.35-1.94,z+dir*49,.88,1,.82,lit(amber,2.2))
        for(const v of [-1,1]){
          const s=x(u+7*k)
          b.beam([s,h*.37-1,hook+v*2],[s,-3,hook+v*2],.17,.16,steel)
        }
      }
      b.box(at,-3,hook,18,1.13,6,0xd8853f)
      if(u>1132) b.box(at,-5.42,hook,17.63,3.82,6,cargo(0x417e97))
    }
    lantern(u,z,h+2.16,rose,1.17)
  }
  function berth(u,bank,len,depth,cranes){
    const dir=bank?1:-1, coast=bank?-662:-135
    const edge=coast+dir*depth, deck=-16.75
    const center=x(u)
    b.box(center,deck-5,coast+dir*depth*.5,len,10,depth,seaWall)
    b.box(center,deck-.78,coast+dir*depth*.5,len+3,1.6,depth+2,top)
    for(let i=0;i<cranes;i++){
      const at=u-len*.5+len*(i+.5)/cranes
      crane(at,edge-dir*12,dir,29+random()*24,side<0?0xb45339:0x417f85)
    }
    // Twin rails, a white safety line and runs of box cars at the rear.
    for(const offset of [2.2,21.8]) {
      b.box(center,deck+.079,edge-dir*offset,len-.5,.18,1.12,0x443d5a)
      b.box(center,deck+.166,edge-dir*(offset+.8),len-.5,.18,.63,0xd7ad67)
    }
    if(depth>100) {
      seawallLights(x(u-len*.5),edge,deck,x(u+len*.5),edge,deck,dir,true)
      // Low customs sheds separate the railway goods from the stacks.
      // The longer yards have a second shed and an open loading bay.
      const bay=depth-130
      const z=coast+dir*(66+bay*.5)
      const count=depth>170 ? 3 : 2
      for(let i=0;i<count;i++){
        const p=x(u-len*.34+i*len*.28)
        const w=len*(i===1 ? .25 : .19)
        const h=8+2*i
        const d=bay*(i===1 ? .79 : 1)
        b.box(p,deck+h*.5,z,w,h,d,{color:roofs[(i+bank*3)%6],kind:1})
        b.box(p,deck+h,z,w+2,1.42,d+2,i===1 ? 0xb07868 : 0x576076)
        b.box(p,deck+h+1,z,3.2,1.22,d*.79,0xb4a293)
        b.box(p,deck+4,z+dir*(d*.5+.45),w*.77,1.14,1.16,lit(amber,.82))
      }
      for(let j=15;j<len;j+=32){
        const w=Math.min(28,len-j+13)
        b.box(x(u-len*.5+j),deck+.47,edge-dir*43,w,.98,12,0x313956)
        b.box(x(u-len*.5+j),deck+3,edge-dir*43,w*.86,5.8,9,cargo(pick(freight)))
      }
    }
    const rows=Math.min(5,Math.floor((depth-24)/11))
    for(let i=0;i<rows;i++) {
      for(let j=11;j<len-13;j+=26) {
        if(random()<.26)continue
        const h=3.5+Math.round(random()*3)*3.1
        b.box(x(u-len*.5+j),deck+h*.5,coast+dir*(10+i*10.4),21,h,8,cargo(pick(freight)))
      }
    }
    if(u<1300) {
      // Black fenders and ochre caps continue around the nose of the pier.
      const corner=x(u-len*.5)
      for(let j=4;j<len;j+=16) {
        const a=x(u-len*.5+j)
        b.box(a,deck-3.68,edge+dir*.9,1.72,4.93,1.34,0x27233c)
        b.box(a,deck-1.44,edge+dir*1.19,1.84,.61,1.26,0xef9553)
      }
      for(let j=5;j<depth;j+=10) {
        const z=coast+dir*j
        b.box(corner-side*.85,deck-3.69,z,1.43,4.96,1.8,0x27233c)
        b.box(corner-side*1.17,deck-1.42,z,1.24,.63,1.93,0xef9553)
      }
    }
    for(let j=8;j<len;j+=39) lantern(u-len*.5+j,edge,deck+1.8,bone,1.32)
  }
  for(const site of berths) berth(...site)
  if(side<0) coaster(b)

  // A tapered spit catches sediment on the inside bend. Keep the smaller
  // bar inshore of the shipping channel. On the larger island only two
  // chimney stacks and the tower of a harbour light clear the trees.
  function spit(start,length,base,small) {
    const dir=side<0?1:-1, points=[]
    for(let j=0;j<=14;j++){
      const t=j/14, u=start+t*length
      const swell=Math.sin(Math.PI*t)
      const center=small ? shore(u,side<0 ? 1 : 0)+dir*(side<0?16:32) : base+dir*31*Math.sin(t*5.1)
      const r=(.77+.36*random())*(small?10:51)*swell+1
      const h=-19.1+swell*(small?2.1:8.2)
      points.push([x(u),center,r,h])
      if(j>1&&j<13) {
        const hedge=small ? 5+random()*6 : 12+random()*24
        const w=length*.068
        // A broken canopy against the water. Keep a saddle behind
        // the lantern, and leave space at either side of the chimneys.
        const shade=pick([0x314352,0x32555c,0x403953])
        const sun=small?0x716347:0x896052
        const height=small?hedge:hedge*.69
        if(!small&&Math.abs(j-8)<2)continue
        for(let k=-1;k<=1;k++){
          const stem=x(u)+(bulbs()-.5)*w*.65, drift=center+r*(k*.34+.2*(bulbs()-.5))
          const peak=h+height*(.72+.38*bulbs())
          const c=Math.min(r*.7,w*.72)*(1.13-.31*bulbs())
          const low=[stem,h-1,drift], high=[stem,peak,drift]
          const crown=[stem+c*(bulbs()-.5)*.39,peak+height*.42,drift-c*.12]
          b.rod(low,high,c*.72,k?shade:0x513848,5,c,false)
          b.rod(high,crown,c,k>0||bulbs()<.56?shade:sun,5,.22*c)
        }
      }
    }
    for(let i=1;i<points.length;i++) {
      const [p,z,r,h]=points[i-1], [q,y,w,k]=points[i]
      b.quad([p,h,z-r],[q,k,y-w],[q,k,y+w],[p,h,z+r],0x726b66)
      for(const s of [-1,1])
        b.quad([p,h,z+s*r],[q,k,y+s*w],[q,-26,y+s*(w+6)],[p,-26,z+s*(r+6)],0x756661)
    }
    const [p,z,,h]=points[1]
    b.box(p,h+2,z,11,7,11,steel)
    b.rod([p,h+3,z],[p,h+22,z],3.7,bone,6,2.3)
    b.rod([p,h+21,z],[p,h+24,z],3.2,0xb54742,6)
    const s=x(start+length*.16)
    const [,c,,floor]=points[2]
    const eave=floor+7
    b.box(s,floor+2.5,c,16,9,10,0xbb775e)
    b.beam([s-10,eave,c],[s+10,eave,c],11.7,2.12,steel)
    b.box(s-5,eave-3,c+5.1,3.21,2.4,.3,lit(amber,2.28))
    b.rod([p,h+24,z],[p,h+27,z],3.7,lit(bone,2.31),8,3.7)
    b.rod([p,h+27,z],[p,h+31.2,z],4.51,steel,8,.66)
    lantern(side*p,z,h+30,small?amber:rose,1.91)
    if(!small){
      const [cx,cz]=points[8]
      b.box(cx,-2,cz+15,97,26,34,pick(roofs))
      for(const s of [-1,1]){
        b.rod([cx+20*s,8,cz+12],[cx+20*s,49,cz+12],5.93,0x9b564f,7,4.23)
        b.rod([cx+20*s,43,cz+12],[cx+20*s,47,cz+12],4.78,bone,7)
        lantern(side*(cx+20*s),cz+12,50,rose,1.41)
      }
    }
  }
  spit(side<0?1765:1590,side<0?266:309,0,true)
  spit(side<0?3080:2875,side<0?365:339,side<0?-501:-385,false)
  return press(b,ctx,material,side<0?'Outer harbor • freight yards':'The Sound • quays')
}

export function harbor(ctx,quays) {
  const pixels=new Uint8Array(4*width)
  for(let i=0;i<width;i++){
    const x=(i+.5-width*.5)*4
    const [near,far]=banks(x)
    pixels[4*i]=Math.round(near*.5)
    pixels[4*i+1]=Math.round(far*.5)
  }
  const material=new ShaderMaterial({uniforms:{night:ctx.u.night,sun:ctx.u.sun},
    vertexShader,fragmentShader,side:DoubleSide})
  const meshes=[-1,1].map(s=>port(ctx,s,material,pixels))
  quays.push(...meshes)
  const frustum=new Frustum(), clip=new Matrix4()
  ctx.tick((t,dt,camera)=>{
    if(!camera) return
    frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth)
    for(const mesh of meshes)mesh.visible=frustum.intersectsBox(mesh.geometry.boundingBox)
  })
  const chart=new DataTexture(pixels,width,1)
  chart.minFilter=chart.magFilter=LinearFilter
  chart.needsUpdate=true
  return chart
}
