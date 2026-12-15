import { DoubleSide, DynamicDrawUsage, Frustum, InstancedMesh, Matrix4, Sphere, Vector3 } from 'three'
import { Batch, rng } from '../batch.js'

// The promenade rises clear of both roadways and opens out to wrap each
// central pier. Chainage grows toward the island, along local negative Z.
export function route(frame,grade,span) {
  const distance=s=>Math.min(Math.abs(s),Math.abs(s-span))
  const mix=(a,b,d)=>{
    const t=Math.min(1,Math.max(0,(d-a)/(b-a)))
    return t*t*(3-2*t)
  }
  const walkHeight=s=>grade(s)+5.13-3.71*mix(20,72,distance(s))
  const walkX=s=>6.75-5.57*mix(11,34,distance(s))
  const edge=s=>11.35-8.81*mix(10,34,distance(s))
  return {frame,grade,span,distance,walkHeight,walkX,edge}
}

// Where the crossing stands: the city's own place by default, or the place
// a map gives, {x, z, yaw} of the first tower on its centreline, at the
// city's own heights (the river at -22.2). Local -Z runs along the deck. A
// frame moved from the city's place keeps that move, for the few pieces
// whose layout is written in the city's world coordinates.
export const site={x:-70,z:-182,yaw:-Math.PI/4}
export function placement({x=site.x,z=site.z,yaw=site.yaw}={}) {
  const frame=new Matrix4().makeRotationY(yaw).setPosition(x,0,z)
  frame.yaw=yaw
  if (x!==site.x||z!==site.z||yaw!==site.yaw) {
    frame.home=new Matrix4().makeRotationY(site.yaw).setPosition(site.x,0,site.z)
    frame.moved=frame.clone().multiply(frame.home.clone().invert())
  }
  return frame
}

// A point the city's code gives in its world coordinates, where it stands
// with the crossing: [x, y, z, extra yaw].
export function moved(frame,x,y,z) {
  if (!frame.moved) return [x,y,z,0]
  const p=new Vector3(x,y,z).applyMatrix4(frame.moved)
  return [p.x,p.y,p.z,frame.yaw-site.yaw]
}

// Slope is the change of Y per metre of local +Z. Orient each box in
// plan as well so even the diagonal stays of the skew crossing line up.
export function beamSolid(ctx,frame,a,b,w,h,grip=true) {
  const dx=b[0]-a[0], ds=a[2]-b[2], length=Math.hypot(ds,dx)
  const p=new Vector3((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5).applyMatrix4(frame)
  ctx.solid(p.x,p.y,p.z,w,h,length+.008,{
    yaw:frame.yaw-Math.atan2(dx,ds),slope:(a[1]-b[1])/length,tag:'bridge',grip
  })
}

const dark={kind:'iron',color:0x373046}
const blue={kind:'iron',color:0x47515c}
const red={kind:'iron',color:0x835154}
const brass={kind:'zinc',color:0xc88d6a}
const wood={kind:'wood',color:0x83513f}
const shade={kind:'iron',color:0x30283c,ao:.76}
const stripe={kind:'paint',color:0xe0a162}
const lamp={kind:'light',color:0xffbb72,glow:-1.5}
const sides=[-1,1], pitch=6.25
// Leave room to cross on either outer cable at its lowest point. The lamp
// base sits on a short shoe projecting from the curb over the hard shoulder.
export const lightOffset=14.86
export const inspectionRail=17.41

// The blue refuge occupies the space between the through lanes. Its
// reverse chevrons point back out of the tube toward open daylight.
export function refuge(d,at,length) {
  const floor={kind:'paint',color:0x28535d}
  const enamel={kind:'paint',color:0xf1c889,glow:.29}
  const catseye={kind:'light',color:0xffb362,glow:1.29}
  const strip=(x,u,s,t,h,color)=>{
    d.quad(at(x,h,s),at(u,h,s),at(u,h,t),at(x,h,t),color)
  }
  for (let i=0;i<12;i++) {
    const a=i*length/12, z=(i+1)*length/12
    strip(-.85,.85,a,z,.012,floor)
    for (const side of sides) {
      strip(.85*side,.977*side,a,z,.018,enamel)
      strip(.721*side,.815*side,a+.062,a+.338,.028,catseye)
      if (i%2===0) {
        const x=.51*side
        for (const s of [a+.62,a+1.116])
          d.quad(at(0,.024,s),at(x,.024,s+.423),at(x,.024,s+.661),at(0,.024,s+.238),enamel)
      }
    }
  }
}

// The same six-metre cage recurs all the way to shore. A vertical shear
// follows the grade, leaving the struts upright. All instances are present
// for the static shadow bake, then only the immediate vicinity is uploaded.
function instances(ctx,frame,b,slots,name,relevance,frustum,radius) {
  if (!slots.length) return
  const mesh=new InstancedMesh(b.geometry(),ctx.material({side:DoubleSide}),slots.length)
  mesh.name='East River · '+name
  mesh.castShadow=true
  const matrix=new Matrix4()
  for (let i=0;i<slots.length;i++) {
    const [x,y,s,horizontal=0,vertical=0,scale=1,r=1]=slots[i]
    matrix.set(r,0,-horizontal,x,0,r,-vertical,y,0,0,scale,-s,0,0,0,1)
    mesh.setMatrixAt(i,matrix.premultiply(frame))
  }
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.frustumCulled=false
  const source=mesh.instanceMatrix.array.slice()
  const selected=new Int32Array(slots.length).fill(-1)
  const eye=new Vector3(), local=frame.clone().invert(), area=new Sphere(new Vector3(),radius)
  ctx.tick((time,dt,camera)=>{
    eye.copy(camera.position).applyMatrix4(local)
    let count=0, changed=false
    if (Math.abs(eye.x)<relevance+24 && Math.abs(eye.y-12)<relevance+58) {
      for (let i=0;i<slots.length;i++) {
        const slot=slots[i]
        const dx=eye.x-slot[0], dy=eye.y-slot[1], ds=-eye.z-slot[2]-pitch*.5
        if (ds*ds+dx*dx+dy*dy>relevance*relevance) continue
        area.center.set(slot[0],slot[1],-slot[2]-pitch*.5)
        if (camera.projectionMatrix && !frustum.intersectsSphere(area)) continue
        if (selected[count]!==i) {
          selected[count]=i
          const a=count*16, c=i*16, data=mesh.instanceMatrix.array
          for (let n=0;n<16;n++) data[a+n]=source[c+n]
          changed=true
        }
        count++
      }
    }
    mesh.visible=count!==0
    mesh.count=count
    if (changed) mesh.instanceMatrix.needsUpdate=true
  })
  ctx.scene.add(mesh)
}

function deckBoards(b) {
  const random=rng(1883)
  for (let j=0;j<25;j++) {
    const a=-j*.25, c=a-.234, mid=(j%3-1)*.46
    const g=.73+.27*random()
    for (const [u,v] of [[-2.365,mid-.008],[mid+.008,2.365]]) {
      const k=g*(.94+.06*random())
      b.quad([u,0,a],[v,0,a],[v,0,c],[u,0,c],{kind:'wood',color:[.623*k,.414*k,.317*k]})
    }
  }
  b.quad([-.044,.025,-.073],[.044,.025,-.073],[.044,.025,-pitch+.073],[-.044,.025,-pitch+.073],stripe)
  for (const side of sides) {
    const x=side*2.21
    for (let i=0;i<12;i++) {
      const z=-.13-.5*i
      b.quad([x-.028,.012,z],[x,.012,z+.026],[x+.028,.012,z],[x,.012,z-.026],dark)
    }
  }
}

function promenadeRail(b,truss) {
  const top=truss?1.82:1.32
  for (const side of sides) {
    const x=2.54*side, r=side*2.25
    b.box(x,top,-pitch*.5,.344,.381,pitch+.005,red)
    b.box(x,top+.188,-pitch*.5,.411,.066,pitch+.005,brass)
    b.box(x,.5*top,0,.299,top+.12,.267,blue)
    b.box(x,.059,-pitch*.5,.375,.218,pitch+.006,blue)
    b.beam([x,top,0],[x,.04,-pitch/2],.16,.142,red)
    b.beam([x,.04,-pitch/2],[x,top,-pitch],.16,.142,red)
    b.box(r,1.05,-pitch*.5,.106,.109,pitch+.004,brass)
    for (let j=0;j<9;j++) {
      const z=-j*pitch/9
      b.box(r,.532,z,.054,1.024,.058,red)
      if (!(j%3)) b.box(r+side*.12,1.045,z,.263,.079,.15,blue)
    }
    b.box(r,.054,-pitch*.5,.096,.112,pitch,blue)
    b.box(x-side*.17,top-.44,0,.075,.294,.204,dark)
    b.box(x-side*.21,top-.44,0,.052,.187,.162,lamp)
  }
}

// The outboard ledge is a separate working walk, one step down from
// the deck. Its raised toe plate catches tools before they go overboard.
function inspectionWalk(b) {
  const x=inspectionRail, y=-.37
  b.box(x-.671,-.43,-pitch/2,1.49,.113,pitch,blue)
  b.box(x,.434,0,.14,1.994,.16,dark)
  b.box(x,.434,-pitch/2,.088,1.817,.092,red)
  b.box(x,1.299,-pitch/2,.13,.148,pitch,red)
  for (const h of [.214,.748]) b.box(x,h,-pitch/2,.072,.069,pitch,blue)
  b.box(x,-.313,-pitch/2,.114,.264,pitch,red)
  b.box(x,-.172,-pitch/2,.115,.035,pitch,stripe)
  b.box(x,1.13,0,.19,.173,.214,brass)
  b.box(x,1.161,0,.145,.103,.219,lamp)
  b.beam([16.11,-1.36,0],[x,-.469,0],.139,.234,blue)
  b.box(16.77,-.536,0,1.573,.106,.241,dark)
  for (let j=0;j<5;j++) {
    const z=-1.25*j
    b.quad([16.06,y,z],[x,y,z],[x,y,z-.049],[16.06,y,z-.049],dark)
    for (const u of [16.18,17.175])
      b.quad([u-.044,y,z-.106],[u+.044,y,z-.106],[u+.044,y,z-.722],[u-.044,y,z-.722],stripe)
  }
}

function roadCage(b,truss) {
  if (truss) {
    b.box(0,-1.96,0,32.7,.66,.44,dark)
    for (const side of sides)
      b.beam([side*15.5,-2.046,0],[-side*15.5,-2.046,-pitch],.39,.41,blue)
    inspectionWalk(b)
  }
  for (const side of sides) {
    const x=side*15.62
    if (truss) {
      b.beam([x,.65,0],[x,4.24,-pitch/2],.284,.34,red,[1,0,0])
      b.beam([x,4.24,-pitch/2],[x,.65,-pitch],.284,.34,red,[1,0,0])
      b.box(x,2.26,0,.31,3.98,.33,blue)
      b.box(x,4.2,-pitch/2,.49,.43,pitch,red)
      b.box(x,4.41,-pitch/2,.63,.09,pitch,brass)
      b.box(x,2.36,-pitch/2,.15,.14,pitch,blue)
      b.box(x,1.44,-pitch/2,.09,.139,pitch,dark)
      for (const [a,h] of [[0,.85],[-pitch/2,3.98]]) {
        b.box(x,h,a,.43,.64,.93,blue)
        for (const d of sides) b.box(x-side*.23,h,a+.31*d,.062,.105,.105,brass)
      }
    } else {
      b.box(x,1.28,-pitch/2,.49,.23,pitch,blue)
      b.box(x,1.41,-pitch/2,.511,.07,pitch,brass)
      for (const z of [0,-pitch/2]) {
        b.box(x,.97,z,.31,.73,.25,blue)
        b.box(x-side*.17,1,z,.06,.11,.31,brass)
      }
    }
    const r=x-side*.22
    b.box(r,.588,-pitch/2,.164,.218,pitch,red)
    b.box(r-side*.09,.618,0,.066,.142,.416,lamp)
  }
}

function lampPost(b) {
  for (const side of sides) {
    const x=side*lightOffset
    b.box(x+side*.236,.401,0,.817,.802,.437,blue)
    b.box(x+side*.202,.79,0,.827,.158,.514,brass)
    b.rod([x,.49,0],[x,6.9,0],.121,blue,6,.095)
    b.rod([x,6.9,0],[x-side*2,7.39,0],.089,blue,6)
    b.box(x-side*2.56,7.39,0,1.38,.35,.45,blue)
    b.box(x-side*2.57,7.17,0,1.09,.11,.35,lamp)
    b.box(x,1.58,0,.336,1.47,.32,blue)
    b.box(x,1.94,0,.346,.19,.33,brass)
  }
}

function collar(b,outer) {
  const r=outer ? .38 : .316
  for (const side of sides) {
    b.rod([0,0,side*.24],[0,0,side*.114],r,blue,8,r,false)
    b.rod([0,0,side*.174],[0,0,side*.122],r+.026,brass,8,r+.026,false)
  }
  b.box(0,-r,0,.23,.49,.24,dark)
}

// A round jacket to stand on, with canted seams and rolled bindings.
// At distance the same section is a filtered line in the wire drawing.
function jacket(b) {
  b.rod([0,0,0],[0,0,-1],.301,{kind:'iron',color:0xa47360},12,.301,false)
  const p=(a,z,r=.305)=>[Math.sin(a)*r,Math.cos(a)*r,-z]
  for (let i=0;i<6;i++) {
    const a=i*Math.PI/3+.11
    b.quad(p(a,0),p(a+.067,0),p(a+.29,1),p(a+.23,1),i===0?brass:red)
  }
  for (const v of [.35,.68]) {
    for (let i=0;i<12;i++) {
      const a=i*Math.PI/6,c=a+Math.PI/6
      b.quad(p(a,v,.313),p(c,v+.003,.313),p(c,v+.009,.313),p(a,v+.006,.313),red)
    }
  }
}

function fittings(ctx,path,slots,clamps) {
  const clip=new Matrix4(), frustum=new Frustum()
  ctx.tick((time,dt,camera)=>{
    if (!camera.projectionMatrix || !camera.matrixWorldInverse) return
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(path.frame)
    frustum.setFromProjectionMatrix(clip,camera.coordinateSystem,camera.reversedDepth)
  })
  function build(name,list,draw,range,radius=6.7) {
    const b=new Batch()
    draw(b)
    instances(ctx,path.frame,b,list,name,range,frustum,radius)
  }
  build('timber planks',slots.boards,deckBoards,101)
  build('twin lamp standards',slots.lamps,lampPost,114,18)
  build('rolled cable jackets',clamps.map(({a,b,outer})=>[
    a[0],a[1],-a[2],b[0]-a[0],b[1]-a[1],a[2]-b[2],outer?1:.819
  ]),jacket,76)
  for (const truss of [false,true]) {
    const i=+truss
    build('upper footway ironwork',slots.rails[i],b=>promenadeRail(b,truss),121)
    build('deck bracing',slots.cages[i],b=>roadCage(b,truss),124,18.5)
    const collars=[]
    for (const {a,b,outer} of clamps) {
      if (truss!==outer) continue
      const length=a[2]-b[2]
      collars.push([a[0],a[1],-a[2],(b[0]-a[0])/length,(b[1]-a[1])/length])
    }
    build('cable saddles',collars,b=>collar(b,truss),94)
  }
}

// Both sides of the traffic deck. A rope can take the upper chord or the
// actual posts. The narrow guard openings stop bodies but never grab a line.
function roadway(ctx,b,path,slots,ends,anchors) {
  const {frame,grade,at,wire}=path
  const hold=(x,h,w,height,s,t,grip)=>beamSolid(ctx,frame,at(x,h,s),at(x,h,t),w,height,grip)
  const mark=(x,s,t,w,color)=>{
    b.quad(at(x-w,.032,s),at(x+w,.032,s),at(x+w,.032,t),at(x-w,.032,t),color)
  }
  for (let i=0,s=ends[0];s<ends[1];i++,s+=pitch) {
    const t=s+pitch, truss=s>anchors[0]&&s<anchors[1]
    const rise=(grade(t)-grade(s))/pitch
    slots.cages[+truss].push([0,grade(s),s,0,rise])
    hold(0,-.97,31.72,1.93,s,t)
    if (i%5===0) slots.lamps.push([0,grade(s),s])
    for (const side of sides) {
      const x=15.62*side
      mark(9.53*side,s+1,t-2.1,.1025,0xd6b6a2)
      mark(3.76*side,s,t,.085,stripe)
      mark(14.79*side,s,t,.069,0xd9b19c)
      hold(x,truss?4.2:1.28,.46,truss ? .44 : .2,s,t)
      hold(x+side*.113,truss ? .964 : .64,.645,truss?2.792:1.28,s,t,false)
      if (truss) {
        const p=at(x,2.16,s)
        if (frame.moved) {
          const q=new Vector3(...p).applyMatrix4(frame)
          ctx.solid(q.x,q.y,q.z,.31,4.02,.33,{tag:'bridge',yaw:frame.yaw})
        } else ctx.solid(-70+(x+s)*Math.SQRT1_2,p[1],-182+(x-s)*Math.SQRT1_2,
          .31,4.02,.33,{tag:'bridge',yaw:-Math.PI/4})
      } else {
        wire.line(at(x,1.28,s),at(x,1.28,t),.297,0x211e35,.97,.029)
        wire.line(at(9.53*side,.034,s+1),at(9.53*side,.034,t-2.1),.175,0xe5cbb5,.7,.03)
      }
      if (i%5===0) {
        const u=side*lightOffset
        hold(u,3.74,.208,6.403,s-.104,s+.104)
        hold(u-side*2.56,7.39,1.38,.353,s-.225,s+.225)
      }
    }
    if (truss) {
      hold(inspectionRail-.671,-.43,1.49,.114,s,t)
      hold(inspectionRail,1.299,.124,.14,s,t)
      hold(inspectionRail,.438,.093,1.679,s,t,false)
    }
  }
}

// The central spine is a box girder. Its head rises into a deck over the
// two traffic streams. The narrow approach stays on the same centreline.
function spine(ctx,b,path,s,t) {
  const {frame,grade,walkHeight}=path
  const a=walkHeight(s)-.427, c=walkHeight(t)-.427
  const h=Math.min(a-grade(s),c-grade(t))+.09
  beamSolid(ctx,frame,[0,a-h/2,-s],[0,c-h/2,-t],4.66,h)
  for (const k of sides) {
    const x=2.34*k
    b.quad([x,a,-s],[x,c,-t],[x,grade(t)-.12,-t],[x,grade(s)-.12,-s],blue)
    if (path.distance((s+t)*.5)<70)
      b.beam([x,grade(s)+.13,-s],[x,c,-t],.185,.21,red)
  }
}

function straight(ctx,b,path,slots,s,t,truss) {
  const {frame,walkHeight,wire}=path
  const y=walkHeight(s), v=walkHeight(t)
  const slot=[0,y,s,0,(v-y)/pitch,(t-s)/pitch]
  slots.boards.push(slot)
  slots.rails[+truss].push(slot)
  const a=[0,y-.236,-s], c=[0,v-.236,-t]
  b.beam(a,c,4.725,.404,wood)
  beamSolid(ctx,frame,[0,y-.216,-s],[0,v-.216,-t],4.727,.432)
  for (const side of sides) {
    const r=side*2.54, h=truss?1.82:1.32
    const top=[r,y+h,-s], end=[r,v+h,-t]
    beamSolid(ctx,frame,top,end,.338,.388)
    const rail=2.45*side
    beamSolid(ctx,frame,[rail,y+h/2,-s],[rail,v+h/2,-t],.499,h,false)
    if (!truss || path.distance((s+t)*.5)<=76) wire.line(top,end,.37,0x634653)
    if (!truss) {
      const x=side*2.13
      b.quad([x-.12,y+.021,-s],[x+.12,y+.021,-s],[x+.12,v+.021,-t],
        [x-.12,v+.021,-t],{kind:'paint',color:0x48716b})
    }
  }
}

function gallery(ctx,b,path,s,t,random) {
  const {frame,walkHeight,grade,wire,edge}=path
  const y=walkHeight(s), v=walkHeight(t)
  const width=edge(s), end=edge(t)
  const count=Math.ceil(Math.abs(width-end)/.237)||1
  for (let i=0;i<count;i++) {
    const u=s+(t-s)*i/count, w=s+(t-s)*(i+1)/count
    beamSolid(ctx,frame,[0,walkHeight(u)-.231,-u],[0,walkHeight(w)-.231,-w],edge(u)+edge(w),.462)
  }
  b.quad([-width,y-.462,-s],[width,y-.462,-s],[end,v-.462,-t],[-end,v-.462,-t],blue)
  b.quad([-width,y-.038,-s],[width,y-.038,-s],[end,v-.038,-t],[-end,v-.038,-t],shade)
  // Widen in plank-length steps. The boards still cross the forks without
  // a miter at the centre and carry right around the base of the tower.
  const n=Math.round((t-s)/.25)
  for (let j=0;j<n;j++) {
    const u=s+(t-s)*j/n, w=s+(t-s)*(j+1)/n-.014
    const h=walkHeight(u), r=walkHeight(w)
    const g=.72+.28*random()
    const planks=Math.max(2,Math.round((width+end)/3.47))
    for (let k=0;k<planks;k++) {
      const l=2*k/planks-1, q=2*(k+1)/planks-1
      const tone=g*(.92+.08*random())
      b.quad([edge(u)*l+.012,h,-u],[edge(u)*q-.012,h,-u],
        [edge(w)*q-.012,r,-w],[edge(w)*l+.012,r,-w],
        {kind:'wood',color:[.63*tone,.422*tone,.333*tone]})
    }
  }
  for (const k of sides) {
    const p=(u,h)=>[edge(u)*k,walkHeight(u)+h,-u]
    const rim=1.16
    beamSolid(ctx,frame,p(s,rim),p(t,rim),.148,.153)
    beamSolid(ctx,frame,p(s,.54),p(t,.54),.141,1.18,false)
    b.beam(p(s,rim),p(t,rim),.161,.167,brass)
    b.beam(p(s,-.101),p(t,-.101),.229,.491,red)
    b.beam(p(s,.12),p(t,.12),.228,.132,blue)
    b.beam(p(s,.02),p(s,1.15),.147,.152,blue)
    b.beam(p(s,.566),p(t,.566),.078,.114,red)
    b.box(k*width,y+.924,-s,.196,.212,.247,dark)
    b.box(k*(width-.113),y+.927,-s,.064,.126,.163,lamp)
    const bars=Math.ceil(Math.hypot(t-s,width-end)/.41)
    for (let i=1;i<bars;i++) {
      const u=s+i*(t-s)/bars
      wire.line(p(u,.12),p(u,1.12),.061,0x654254)
    }
    if (width>3.41) {
      b.beam([k*2.26,grade(s)+1.86,-s],p(s,-.522),.292,.293,blue)
      b.beam([k*2.26,y-.53,-s],p(s,-.53),.406,.365,red)
    }
  }
}

export function crossing(ctx,b,path,ends,anchors,clamps) {
  const slots={boards:[],lamps:[],rails:[[],[]],cages:[[],[]]}
  const {span,distance}=path
  const random=rng(27)
  roadway(ctx,b,path,slots,ends,anchors)
  const breaks=[ends[0],anchors[0],-72,-34,-10,10,34,72,
    span-72,span-34,span-10,span+10,span+34,span+72,anchors[1],ends[1]]
  for (let i=1;i<breaks.length;i++) {
    const start=breaks[i-1], stop=breaks[i], m=(start+stop)*.5
    const galleryBay=distance(m)<34
    const length=galleryBay?2:distance(m)<72?3.2:pitch
    const count=Math.round((stop-start)/length)
    for (let j=0;j<count;j++) {
      const s=start+(stop-start)*j/count, t=start+(stop-start)*(j+1)/count
      spine(ctx,b,path,s,t)
      if (galleryBay) gallery(ctx,b,path,s,t,random)
      else straight(ctx,b,path,slots,s,t,m>=anchors[0]&&m<=anchors[1])
    }
  }
  fittings(ctx,path,slots,clamps)
  path.boardSlots=slots.boards
}
