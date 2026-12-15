import { DoubleSide, DynamicDrawUsage, Frustum, InstancedBufferAttribute, InstancedMesh,
  Matrix4, Sphere, Vector3 } from 'three'
import { ranges } from '../ranges.js'
import { attachment } from '../attach.js'
import { Batch, rng } from '../batch.js'
import { panel, course } from './relief.js'

const iron=(color,ao=1)=>({kind:'iron',color,ao})
const ink=iron(0x33263b), nickel=iron(0x646273), bar=iron(0x453d50)
const dark=iron(0x382e45,.72), pewter=iron(0x9c9188), vent=iron(0xb2a49a)
const steel=iron(0x514758), brass=iron(0xab8163)
const enamel=[iron(0x405762),iron(0x986150),iron(0xb0866b),iron(0x73606a)]
const colors=[0x9f535c,0x4a7980,0xcf9469,0xb9a794,0x8c5f78]
const sides=[-1,1]

// The shafts of the stairs belong to the coarse architecture. Reusable
// castings and paraphernalia only need to be resolved up close. Cull the
// individual copies as the camera travels up and down a long elevation.
function stampBook(kit) {
  const pages=[]
  function stamp(name,distance,draw) {
    const b=new Batch()
    draw(b)
    const geo=b.geometry()
    geo.computeBoundingSphere()
    const list=[]
    pages.push({name,distance,geo,list})
    return (f,u,y,z=0,width=1,height=1,color=0xffffff)=>{
      const m=new Matrix4().makeRotationY(f.yaw)
      m.scale(new Vector3(width,height,1))
      m.setPosition(f.x+u*f.nz+z*f.nx,y,f.z-u*f.nx+z*f.nz)
      const sphere=geo.boundingSphere.clone().applyMatrix4(m)
      list.push({sphere,m,r:(color>>16)/255,g:((color>>8)&255)/255,b:(color&255)/255})
    }
  }
  function build() {
    const {ctx}=kit
    const material=ctx.material({side:DoubleSide,name:'Window hardware'})
    const sets=[]
    for(const {name,geo,distance,list} of pages) {
      if(!list.length)continue
      const mesh=new InstancedMesh(geo,material,list.length)
      mesh.name='Uptown · '+name
      mesh.frustumCulled=false
      mesh.boundingSphere=new Sphere()
      mesh.instanceMatrix.setUsage(DynamicDrawUsage)
      mesh.instanceColor=new InstancedBufferAttribute(new Float32Array(list.length*3),3)
        .setUsage(DynamicDrawUsage)
      mesh.count=0
      ctx.scene.add(mesh)
      sets.push({mesh,distance,list})
    }
    show(ctx,sets)
  }
  return {stamp,build}
}

// On the stage, place the copies near the camera and in view.
const show=attachment('uptown hardware',(ctx,sets)=>{
    const frustum=new Frustum(),clip=new Matrix4(),last=new Matrix4()
    const copies=[]
    for(const {mesh,distance,list} of sets) {
      const active=new Uint16Array(list.length)
      const groups=ranges(list,32,(box,q)=>box.expandByPoint(q.sphere.center))
      for(const {box} of groups)box.expandByScalar(distance+.001)
      copies.push(p=>{
        let count=0,update=false
        for(const group of groups){
          if(!group.box.containsPoint(p))continue
          for(let i=group.start;i<group.end;i++){
            const {sphere}=list[i]
            if(sphere.center.distanceToSquared(p)>distance*distance || !frustum.intersectsSphere(sphere))continue
            if(active[count]!==i+1) {
              active[count]=i+1
              const q=list[i]
              mesh.setMatrixAt(count,q.m)
              mesh.instanceColor.setXYZ(count,q.r,q.g,q.b)
              update=true
            }
            count++
          }
        }
        mesh.count=count
        mesh.visible=count>0
        if(!update)return
        for(const attribute of [mesh.instanceMatrix,mesh.instanceColor]){
          attribute.clearUpdateRanges()
          attribute.addUpdateRange(0,count*attribute.itemSize)
          attribute.needsUpdate=true
        }
      })
    }
    ctx.tick((t,dt,camera)=>{
      clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      if(last.equals(clip))return
      last.copy(clip)
      frustum.setFromProjectionMatrix(clip,camera.coordinateSystem,camera.reversedDepth)
      for(const show of copies)show(camera.position)
    })
})

function coldAir(b) {
  // Pressed steel case, painted wire grille and folded weather flange.
  b.box(0,.237,.206,.947,.441,.438,vent)
  panel(b,-.039,.092,.43,.704,.286,ink)
  panel(b,.368,.151,.435,.065,.198,nickel)
  panel(b,0,0,.338,1.09,.067,dark)
  course(b,0,1.02,.44,.044,.46,nickel,pewter)
}
function vents(b) {
  for(let i=1;i<6;i++)panel(b,-.039,.078+i*.049,.442,.678,.019,pewter)
  for(const s of sides) {
    panel(b,-.039+s*.136,.087,.453,.029,.299,steel)
    const x=s*.329
    b.beam([x,-.32,.035],[x,.03,.38],.044,.047,bar)
  }
  panel(b,.373,.278,.455,.052,.035,brass)
}
function awning(b) {
  const canvas={kind:'cloth',color:0xf4eadf}
  const crease={kind:'cloth',color:0xb3a29d}
  const shade={kind:'cloth',color:0xa09aa5,ao:.71}
  b.quad([-1,0,.498],[1,0,.498],[.884,.408,.011],[-.884,.408,.011],canvas)
  panel(b,0,-.098,.498,2,.098,crease)
  for(const s of sides){
    b.tri([s,0,.498],[s*.885,.41,.01],[s*.885,-.12,.01],shade)
    b.quad([s*.936,.001,.506],[s*.874,.001,.506],[s*.765,.409,.021],[s*.825,.409,.021],crease)
  }
}
function plants(b) {
  b.box(0,.134,.213,1.23,.24,.39,iron(0x98604f))
  panel(b,0,.066,.421,1.247,.041,brass)
  b.box(0,.245,.229,1.287,.053,.424,iron(0xa9745c))
  for(const side of sides)b.box(side*.413,.118,.437,.062,.268,.042,dark)
  for(let i=0;i<17;i++){
    const x=i*.066-.532, h=.47+.16*Math.sin(i*2.73), z=.238+.142*Math.cos(i*1.32)
    const leaf={kind:'leaf',color:i%3?0x688066:0x899656}
    b.tri([x-.13,.27,z-.07],[x+.13,.26,z+.05],[x+.12*Math.sin(i),h,z+.13],leaf)
    if(i%3===1)b.tri([x-.07,h,z],[x+.07,h-.15,z+.074],[x,h+.068,z+.141],
      {kind:'leaf',color:i%2?0xe39578:0xa85874})
  }
}
function escapeRail(b) {
  for(let j=-6;j<=6;j++) {
    const x=j*.296
    panel(b,x,0,1.069,j%3?.033:.053,.963,bar)
  }
  b.box(0,.926,1.083,3.67,.067,.071,steel)
  panel(b,0,.225,1.081,3.58,.041,bar)
  for(const sign of sides){
    const x=sign*1.781
    b.box(x,.926,.54,.07,.067,1.08,steel)
    for(let j=1;j<=3;j++){
      const z=j*.268
      b.quad([x,0,z],[x,0,z+.033],[x,.92,z+.033],[x,.92,z],bar)
    }
    b.beam([x,-.86,.013],[x,-.082,1],.071,.069,steel)
  }
}
function stair(b,s) {
  for(let i=1;i<13;i++){
    const x=(i/13-.5)*2.93*s, y=i*.25
    b.quad([x-.127,y,.957],[x+.127,y,.957],[x+.127,y,.246],[x-.127,y,.246],nickel)
    panel(b,x,y-.057,.964,.267,.057,bar)
  }
  b.beam([-1.434*s,.884,.957],[1.42*s,4.118,.957],.045,.053,bar)
  for(let i=1;i<10;i++){
    const x=(i/10-.5)*2.86*s
    panel(b,x,i*.325,.951,.033,.899,bar)
  }
}

function balcony(b) {
  for(let j=-7;j<=7;j++) {
    const x=j*.278
    panel(b,x,0,1.056,j%3?.038:.069,.812,bar)
  }
  panel(b,0,.266,1.063,3.91,.042,steel)
  panel(b,0,.724,1.069,3.91,.057,bar)
  for(const side of sides) {
    const x=side*1.957
    b.box(x,.416,.56,.068,.83,1.054,bar)
    panel(b,x*.875,.002,1.077,.43,.749,iron(0x998980))
    panel(b,x*.874,.072,1.087,.299,.604,iron(0x696379))
  }
  b.box(0,.826,1.066,3.968,.067,.059,pewter)
}

function unitKit(kit) {
  const {stamp,build}=stampBook(kit)
  return {
    air:stamp('Compressors',128,coldAir),
    blades:stamp('Vent brackets',39,vents),
    awning:stamp('Window hoods',128,awning),
    bloom:stamp('Boxes of geraniums',84,plants),
    steel:stamp('Landings',139,escapeRail),
    tread:[stamp('Left flights',94,b=>stair(b,-1)),stamp('Right flights',94,b=>stair(b,1))],
    balcony:stamp('Balustrades',145,balcony),build
  }
}
function plantDeck(ctx,f,x,y,w,depth,h) {
  ctx.solid(f.x+x*f.nz+depth*.5*f.nx,y-h*.5,f.z-x*f.nx+depth*.5*f.nz,
    f.nx?depth:w,h,f.nx?w:depth,{tag:'awning',grip:false})
}

function escape(kit,units,f,slot,count) {
  const {rise,base,yFill}=f.grid
  const foot=base+rise*(1+(1-yFill)*.5)-.226
  const width=Math.min(f.width-.59,4.24)
  kit.face(f,241,b=>{
    for(let j=0;j<count;j++) {
      const y=foot+j*rise
      b.box(slot,y-.071,.552,width,.142,1.091,bar)
      plantDeck(kit.ctx,f,slot,y,width,1.094,.141)
      const sign=j%2?1:-1
      if(j+1<count)b.beam([slot-1.46*sign,y,.91],[slot+1.46*sign,y+rise,.91],.099,.107,steel)
    }
  })
  kit.face(f,116,b=>{
    // The fixed ladder hangs above the traffic, and terminates at a
    // narrow swinging gate in the bottom landing.
    const ox=slot+1.23
    for(let j=0;j<3;j++)panel(b,ox,foot-1.85+j*.452,1.196,.581,.037,nickel)
    for(const side of sides)b.box(ox+side*.295,foot-.887,1.166,.054,1.894,.065,steel)
    for(let j=0;j<count;j++){
      const y=foot+j*rise
      units.steel(f,slot,y,0,width/3.65)
      panel(b,slot,y-.058,1.112,width,.032,brass)
      if(j+1<count)units.tread[j%2](f,slot,y,0,1,rise/3.25)
      if(j%6===4)units.bloom(f,slot+.49,y,.33,.87)
    }
  })
}

// Infill the space below the window. One leaf opens onto the balcony,
// with a shallow brass threshold, edge stile and a lock above the rail.
function frenchDoor(b,slot,y,h,span,side,p) {
  const x=slot+side*span*.237
  const w=span*.475
  panel(b,x,y,.076,w+.158,.553,dark)
  panel(b,x,y+.047,.119,w-.083,.425,p)
  panel(b,x,y+.078,.136,w-.272,.194,steel)
  panel(b,x,y+.066,.182,w-.128,.064,brass)
  for(const s of sides)panel(b,x+s*w*.5,y+.051,.159,.068,h,pewter)
  panel(b,x,y+.475,.162,w,.06,nickel)
  panel(b,x-side*(w*.5-.099),y+.939,.183,.083,.192,brass)
}

function cloth(b,x,y,tint) {
  const edge={kind:'cloth',color:tint}
  const underside={kind:'cloth',color:0xbbb1a6}
  b.quad([x-.244,y-.684,1.128],[x+.294,y-.644,1.116],
    [x+.239,y+.026,1.123],[x-.254,y+.014,1.11],edge)
  b.quad([x-.25,y+.017,1.119],[x+.242,y+.029,1.125],
    [x+.238,y+.033,.959],[x-.246,y+.021,.954],edge)
  b.quad([x+.256,y-.284,.965],[x-.276,y-.327,.941],
    [x-.246,y+.021,.954],[x+.238,y+.033,.959],underside)
  b.quad([x-.248,y-.617,1.157],[x+.279,y-.58,1.142],
    [x+.276,y-.535,1.144],[x-.247,y-.568,1.15],underside)
}

function loggias(kit,units,f,slot) {
  const {rise,base,yFill,rows}=f.grid
  const w=Math.min(f.grid.pitch*1.31,4.56), key=f.r.key
  const p=enamel[key%4], side=key%2?1:-1
  kit.face(f,248,b=>{
    for(let j=1;j<rows;j++) {
      // Two light courts break the stacks of the very tall houses.
      if(rows>13 && j%8===1)continue
      const y=base+rise*(j+(1-yFill)*.5)-.467
      b.box(slot,y-.112,.543,w,.224,1.1,p)
      panel(b,slot,y-.085,1.116,w,.085,pewter)
      units.balcony(f,slot,y,0,w/4)
      plantDeck(kit.ctx,f,slot,y,w,1.102,.224)
      if((key+j*17)%5===1)units.bloom(f,slot+.92*side,y,.38,.957)
      if((key+j)%9===5)units.awning(f,slot,y+2.64,.04,w*.4,1.13,colors[key%5])
    }
  })
  kit.face(f,108,b=>{
    for(let j=1;j<rows;j++) {
      if(rows>13&&j%8===1)continue
      const y=base+rise*(j+(1-yFill)*.5)-.467
      frenchDoor(b,slot,y,.473+rise*yFill,f.grid.pitch*f.grid.xFill,side,p)
      if((key+3*j)%11===4)cloth(b,slot-.619*side,y+.849,colors[(key+j)%5])
    }
  })
}

export function residents(kit) {
  const units=unitKit(kit)
  for(const r of kit.lots) {
    const {type,key}=r
    if(!['home','suite','mill'].includes(type))continue
    const facades=r.faces.filter(f=>!f.blank&&!f.flat&&!f.portal&&f.foot===f.grid.base&&
      f.clearance>=3.5 && (!r.ground||f.street))
    const pick=facades[key%Math.max(1,facades.length)]
    for(const f of facades) {
      const rand=rng(f.seed+101)
      const {cols,pitch,rows,base,yFill,rise}=f.grid
      const heritage=type==='home'||type==='mill'
      const portico=pick===f&&cols>=4&&type==='suite'&&key%7!==0&&r.free
      const steel=pick===f&&heritage&&r.free&&r.top<40&&key%4!==1&&cols>=4
      const slot=(Math.floor(rand()*(cols-3))+1.5)*pitch-f.width*.5
      if(steel)escape(kit,units,f,slot,rows-1)
      if(portico)loggias(kit,units,f,slot)
      const freq=type==='home'?.107:(type==='suite'?.054:.028)
      const canopy=type!=='mill'&&key%6===2
      const k=key%5
      for(let j=1;j<rows;j++){
        const level=base+(j+(1-yFill)*.5)*rise
        for(let i=0;i<cols;i++){
          const x=(i+.5)*pitch-f.width*.5
          if((steel||portico)&&Math.abs(x-slot)<2.8)continue
          if(f.tenant&&Math.abs(x)>f.width*.5-4&&j<3)continue
          if(canopy && j%4===1 && i%3===1) {
            units.awning(f,x,level+yFill*rise-.291,.05,pitch*f.grid.xFill*.602,1,colors[k])
            continue
          }
          if(rand()>freq)continue
          const h=level+.046
          if(rand()<.23 && type!=='mill')units.bloom(f,x,h)
          else {
            const u=rand()<.5?x-.124:x+.169
            const color=[0xded4d2,0xbfb7b9,0xf4e4cf,0x94acb9][Math.floor(rand()*4)]
            units.air(f,u,h,0,1,1,color)
            units.blades(f,u,h)
          }
        }
      }
    }
  }
  units.build()
}
