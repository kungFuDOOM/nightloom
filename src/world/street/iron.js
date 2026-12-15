import { DynamicDrawUsage, FrontSide, Frustum, InstancedMesh, Matrix4, Sphere } from 'three'
import { Batch, rng } from '../batch.js'
import { annex, asphalt, grid, mills } from './map.js'

const iron={kind:'iron',color:0x403d48}
const rim={kind:'iron',color:0x777076}
const slit={kind:'iron',color:0x1e202b}

// The narrow free margin on the road atlas holds three iron castings.
// Lettering is struck around the rim and polished by years of traffic.
export function ironPrints(c){
  const titles=['CITY WATER','ELECTRIC','STEAM']
  const dates=['1908','1931','1954']
  const r=rng(394)
  for(let mode=0;mode<3;mode++){
    c.save()
    c.translate(62,2+4*mode)
    c.scale(1/32,1/32)
    c.fillStyle=['#3e444b','#4b4046','#4d4241'][mode]
    c.fillRect(-61,-61,122,122)
    function ring(radius,width,color){
      c.strokeStyle=color
      c.lineWidth=width
      c.beginPath()
      c.arc(0,0,radius,0,Math.PI*2)
      c.stroke()
    }
    for(const rad of [17,38,55]){
      ring(rad,4,'#252431')
      ring(rad-1,1.9,'#98817c')
    }
    function arc(label,flip){
      const step=flip?-.23:.225
      c.save()
      c.rotate(-(label.length-1)*step/2)
      for(const letter of label){
        const y=flip?50:-42
        c.fillStyle='#1e1d25'
        c.fillText(letter,1,y+1.6)
        c.fillStyle='#b7a394'
        c.fillText(letter,0,y)
        c.rotate(step)
      }
      c.restore()
    }
    c.textAlign='center'
    c.font='900 11px sans-serif'
    arc(titles[mode],false)
    arc(dates[mode],true)
    const warm=mode===1?'#d7ab69':'#a59180'
    c.fillStyle=warm
    c.strokeStyle=warm
    c.lineWidth=2.7
    if(!mode) {
      c.beginPath()
      c.moveTo(0,-12)
      c.bezierCurveTo(-24,18,24,18,0,-12)
      c.fill()
    }else if(mode===1){
      c.beginPath()
      for(const [x,y] of [[2,-12],[-8,2],[0,2],[-3,12],[9,-2],[1,-2]]) c.lineTo(x,y)
      c.fill()
    }else {
      for(const x of [-6,0,6]){
        c.beginPath()
        c.moveTo(x,8)
        c.bezierCurveTo(x+6,4,x-5,-3,x,-9)
        c.stroke()
      }
    }
    for(let j=0;j<165;j++){
      c.fillStyle=j%3 ? '#1b1a2d55' : '#dbbf835f'
      c.fillRect(r()*112-56,r()*112-56,.4+r()**2*3.1,.3+r()*.56)
    }
    c.restore()
  }
  c.fillStyle='#fff'
  c.fillRect(60.2,12.2,3.6,3.6)
}

function stripe(b,x,z,w,d,y,col) {
  const l=x-w/2, r=x+w/2, a=z-d/2, e=z+d/2
  b.quad([l,y,e],[r,y,e],[r,y,a],[l,y,a],col)
}

export function gully(b) {
  stripe(b,0,0,1,.497,.013,slit)
  stripe(b,0,.01,.942,.446,.017,rim)
  stripe(b,.012,.014,.924,.427,.02,iron)
  for(let k=-4;k<=4;k++){
    stripe(b,k*.098,.008,.064,.335,.023,slit)
    stripe(b,k*.098+.028,.008,.008,.334,.027,0x73504a)
  }
  stripe(b,0,-.016,.869,.042,.028,iron)
  for(const side of [-1,1]){
    stripe(b,.451*side,.131,.027,.026,.023,slit)
    stripe(b,.451*side,-.131,.027,.026,.023,slit)
  }
  // Little curls of coppery leaves caught between the iron ribs.
  b.tri([.173,.028,.085],[.296,.028,.093],[.23,.042,.052],0xb06732)
  b.tri([.173,.028,.085],[.247,.043,.118],[.296,.028,.093],0x824324)
}

export function plate(b) {
  // A cast hatch with a raised rim, a dark, recessed keyway and a
  // crisscross grip cast into the metal. The bevel catches the headlights.
  const n=24, radial=(i,r,y)=>[r*Math.cos(-i*Math.PI*2/n),y,r*Math.sin(-i*Math.PI*2/n)]
  for(let i=0;i<n;i++){
    const ring=(r,h,s,y,c)=>b.quad(radial(i,r,h),radial(i+1,r,h),
      radial(i+1,s,y),radial(i,s,y),c)
    ring(.436,.006,.413,.019,i<n/2 ? rim:iron)
    ring(.413,.019,.381,.018,slit)
    ring(.381,.018,.364,.027,i<7 ? rim:0x514b56)
    const uv=k=>[2+1.81*Math.cos(k*Math.PI*2/n),1.81*Math.sin(k*Math.PI*2/n)]
    b.tri(radial(i,.364,.027),radial(i+1,.364,.027),[0,.027,0],
      {kind:'iron',color:0xffffff},[uv(i),uv(i+1),[2,0]])
  }
  for(let i=-2;i<=2;i++){
    for(let j=-2;j<=2;j++) {
      if(i*i+j*j<4||i*i+j*j>6) continue
      const x=i*.078,z=j*.078
      const a=[x-.041,.032,z],c=[x+.041,.032,z],e=[x,.041,z+.046]
      b.tri([x,.034,z-.046],a,c,0x70616a)
      b.tri(a,e,c,slit)
    }
  }
  for(const s of [-1,1]) {
    stripe(b,s*.31,0,.039,.113,.032,0x0f141b)
    stripe(b,s*.29,0,.015,.09,.036,rim)
  }
}

// The castings' finish: the covers print from the road sheet (map), the
// gullies weather by where they lie.
export function metalMaterial(ctx,map) {
  return ctx.material({
    side:FrontSide,map,
    bend:map?`
      float hot=length(instanceMatrix[0].xyz)>1.1?2.:
        mod(floor(dot(instanceMatrix[3].xz,vec2(.73,.53))),2.);
      vUv=color.r>.99
        ? vec2(60.+uv.x,62.-hot*4.+uv.y)/64.
        : vec2(62.,50.)/64.;
    `:`
      if(position.y>=.028 && color.r>.45) {
        float age=fract(dot(instanceMatrix[3].xz,vec2(.332,.793)));
        pigment*=vec3(.64+.49*age,.74+.4*age,.97);
        wp+=mat3(instanceMatrix)*vec3(.5*(age-.5),0.,0.);
      }
    `
  })
}

function layer(ctx,draw,slots,name,map) {
  const b=new Batch()
  draw(b)
  const material=metalMaterial(ctx,map)
  const mesh=new InstancedMesh(b.geometry(),material,slots.length)
  mesh.name=name
  mesh.count=0
  mesh.frustumCulled=false
  mesh.userData.dynamic=true
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  ctx.scene.add(mesh)
  return {mesh,slots}
}

// The gullies at both ends of each pavement face (street/map.js
// sidewalks()), just out past the kerb: plain data, drawn by streetMetal().
// reach: metres from the face, or a function of the face.
export function gullySlots(edges,r,reach=4.23,out=[]) {
  for(const e of edges) {
    const {x,z,yaw,length}=e, k=typeof reach==='function'?reach(e):reach
    const dx=Math.sin(yaw), dz=Math.cos(yaw)
    for(const s of [-1,1]) {
      const u=s*(length/2-3-r()*.6)
      out.push({x:x+dz*u+dx*k,z:z-dx*u+dz*k,yaw,s:1})
    }
  }
  return out
}

export function streetMetal(ctx,edges,map) {
  const {avenues,crossings}=grid(ctx.borough)
  const r=rng(9193), drains=[], plates=[]
  gullySlots(edges.filter(e=>!e.mills),r,4.23,drains)
  function cover(x,z,plume=false){
    plates.push({x,z,yaw:r()*Math.PI,s:plume ? 1.2 : 1})
    if(plume) (ctx.plumes??=[]).push([x,asphalt+.06,z,.29,2.6+r()*2])
  }
  for(const x of avenues) {
    for(const z of crossings.slice(1)) cover(x-3.1,z+1.84)
  }
  for(const z of crossings.slice(1)) {
    for(const x of avenues.slice(0,-1)) cover(x+21,z+2+r())
  }
  for(const [x,z] of [[-21.2,-24.5],[-37.1,24],[39.8,-37.7],[6,39.95],
    [61.3,-67],[-102.64,94],[127,96],[15.5,178.8],[-39.6,30]]) cover(x,z,true)
  const local=ctx.borough ? annex : {avenues:[],crossings:[]}
  for(const x of local.avenues) for(const z of local.crossings) cover(x-3.1,z+1.84)
  for(const z of local.crossings) for(const x of local.avenues.slice(0,-1)) cover(x+21,z+2+r())
  // The mills draw on the sequence only after everything older, so the
  // covers and steam elsewhere keep their turns and sizes.
  gullySlots(edges.filter(e=>e.mills),r,4.23,drains)
  const west=ctx.borough ? mills : {avenues:[],crossings:[]}
  for(const x of west.avenues) for(const z of west.crossings) cover(x-3.1,z+1.84)
  for(const z of west.crossings) for(const x of west.avenues) cover(x+21,z+2+r())
  const layers=[layer(ctx,plate,plates,'Cast covers',map),layer(ctx,gully,drains,'Gullies')]
  const frustum=new Frustum(),m=new Matrix4(),bound=new Sphere()
  bound.radius=.68
  const radius2=(ctx.low?67:92)**2
  ctx.tick((t,dt,camera)=>{
    frustum.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    for(const {mesh,slots} of layers){
      let count=0
      if((camera.position.y-asphalt)**2<radius2) for(const {x,z,yaw,s} of slots){
        bound.center.set(x,asphalt,z)
        if(camera.position.distanceToSquared(bound.center)>radius2 || !frustum.intersectsSphere(bound)) continue
        const a=Math.cos(yaw)*s,b=Math.sin(yaw)*s
        m.set(a,0,b,x, 0,1,0,asphalt, -b,0,a,z, 0,0,0,1)
        mesh.setMatrixAt(count++,m)
      }
      mesh.count=count
      mesh.visible=count!==0
      if(!count)continue
      mesh.instanceMatrix.clearUpdateRanges()
      mesh.instanceMatrix.addUpdateRange(0,count*16)
      mesh.instanceMatrix.needsUpdate=true
    }
  })
}
