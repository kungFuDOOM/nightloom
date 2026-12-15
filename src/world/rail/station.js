import { Box3, Vector3, Mesh, DoubleSide } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Batch } from '../batch.js'
import { stations } from './route.js'
import { both, ink, iron, light, north, panel, paper, stone, top } from './yard/surfaces.js'
import { shoes } from './station/shoes.js'
import { passengers } from './station/passengers.js'
import { stationPaint } from './station/paint.js'
import { stairs } from './station/stairs.js'
import { fixtures, shelter } from './station/shelter.js'

const deckY=-4.43, inner=3.93, outer=7.56, track=-42

function deck({base,trim,paint,frame,id,atlas,solid,edge}) {
  const apron=stone(id?0xb5a594:0xa59383)
  const width=outer-inner,z=(outer+inner)*.5
  base.box(0,-.578,z,120,.984,width,frame)
  base.box(0,-.096,z,120,.192,width+.022,apron)
  solid(0,-.535,z,120,1.07,width,{tag:'platform'})
  const brass=iron(id?0xe6b872:0xc48755)
  const safety=iron(0xffc44b)
  base.box(0,-.095,inner,120,.166,.054,safety)
  base.box(0,-.222,outer,120,.089,.126,brass)
  base.box(0,-1.056,outer,120,.104,.154,frame)
  for(let i=-30;i<30;i++) {
    const x=i*2
    top(paint,x+1,.009,inner+.254,2,.502,paper,atlas.pavement)
    top(trim,x,.007,z+.253,.024,width-.54,stone(0x6d6264))
    trim.quad([x-.048,-.966,7.568],[x+.043,-.966,7.568],[x+.043,-.171,7.568],[x-.048,-.171,7.568],ink)
  }
  top(trim,0,.006,4.509,120,.096,ink)
  top(trim,0,.006,7.398,120,.264,ink)
  top(trim,0,.006,5.665,120,.036,stone(0x827775))
  for(const [a,b] of [[-60,9.89],[11.91,60]]) {
    const l=b-a, n=Math.ceil(l/2.61)
    const x=(a+b)*.5
    base.box(x,1.094,7.504,l,.091,.089,frame)
    trim.box(x,.487,7.504,l,.062,.074,brass)
    trim.box(x,2.391,7.504,l,.077,.074,frame)
    edge(x,1.215,7.504,l,2.43,.099)
    for(let i=0;i<=n;i++) {
      const px=a+i*l/n
      trim.box(px,1.217,7.504,.082,2.432,.084,frame)
      if(i<n)panel(paint,px+l/n*.5,1.744,7.503,l/n,1.265,paper,atlas.mesh)
      if(i<n)panel(paint,px+l/n*.5,.546,7.505,l/n,1.05,paper,atlas.screen)
    }
  }
  for(const d of both) {
    // Join each grating at the end of the platform with six short treads.
    for(let i=0;i<6;i++) {
      const h=(i+1)*1.07/6, x=d*(60+(5.5-i)*.325)
      trim.box(x,h-1.07-.111,5.096,.325,.222,1.66,frame)
      top(trim,x,h-1.07+.008,5.096,.311,1.626,apron)
      top(trim,x+.124*d,h-1.07+.011,5.096,.042,1.602,safety)
      edge(x,h-1.07-.111,5.096,.325,.222,1.66)
    }
    for(const j of [1,2]) {
      const x=(j===1?33:52)*d
      const bulb=light(id?0xc8fff3:0xffbf72,-1.9)
      base.box(x,1.774,7.183,.119,3.547,.129,frame)
      trim.box(x,3.424,6.786,.138,.135,.898,frame)
      trim.box(x,3.384,6.318,.624,.175,.332,ink)
      trim.box(x,3.283,6.318,.591,.092,.317,bulb)
      trim.box(x,.256,7.183,.227,.522,.244,ink)
      trim.box(x,.526,7.183,.25,.044,.255,brass)
      edge(x,1.778,7.183,.124,3.556,.139)
      edge(x,3.384,6.318,.626,.239,.332)
      if(j===1)continue
      trim.box(x,2.071,7.267,3.727,.765,.117,ink)
      for(const sign of both)panel(paint,x,2.071,7.267+sign*.066,3.671,.696,paper,atlas.name[id],sign>0?0:north)
      edge(x,2.071,7.267,3.727,.765,.117)
    }
  }
}

function waiting(ctx,S,id,d,shadow) {
  const people=ctx.platformLife??=[]
  const minZ=track+d*(d>0?inner:outer), maxZ=track+d*(d>0?outer:inner)
  passengers(ctx,S,id,d,deckY,track,minZ,maxZ,shadow)
  const positions=[[-20,.09],[-17.81,-.1],[-8.8,.19],[-6.9,-.24],[2.4,.088],[14.8,-.14],[24,.24]]
  for(const [i,[x,offset]] of positions.entries()) {
    if(id===1 && i===1 || d<0 && i===3)continue
    const dx=.287*Math.sin(3*i+d+id*2)
    people.push({x:S+d*(x+dx),y:deckY,z:track+d*(6.035+offset),minZ,maxZ,
      yaw:(d>0?north:0)+.32*Math.sin(x+d*3),role:'wait'})
  }
}

export function platforms(ctx) {
  const atlas=stationPaint(), shadow=shoes(ctx,deckY)
  for(const [id,S] of stations.entries()) {
    const base=new Batch(), trim=new Batch(), paint=new Batch()
    const frame=iron(id?0x497371:0x315055)
    for(const d of both) {
      const line=d>0?0:1
      const site={base,trim,paint,atlas,line,id,frame,d,
        solid:(x,y,z,w,h,l,options)=>ctx.solid(S+d*x,deckY+y,track+d*z,w,h,l,options),
        edge:(x,y,z,w,h,l)=>ctx.box(S+d*x,deckY+y,track+d*z,w,h,l)}
      for(const batch of [base,trim,paint]) batch.push(S,deckY,track,d>0?0:north)
      deck(site)
      stairs(site)
      shelter(site)
      fixtures(site)
      waiting(ctx,S,id,d,shadow)
      for(const batch of [base,trim,paint]) batch.pop()
      ctx.light?.(S,deckY+4.056,track+d*5.67,9.5,id?0xffcc92:0xffb667,.82)
    }
    const name=id?'Kiln Gardens • ':'Bell Slip • '
    const steel=mergeGeometries([base.geometry(),trim.geometry()])
    const structure=new Mesh(steel,ctx.material({side:DoubleSide}))
    structure.name=name+'platforms'
    structure.castShadow=true
    ctx.scene.add(structure)
    const baseCount=base.indexCount
    const paintMesh=paint.build(ctx,{name:name+'enamel',map:atlas.map})
    const box=new Box3(new Vector3(S-62,-19.1,track-11),new Vector3(S+62,1.02,track+11))
    ctx.tick((_t,_dt,camera)=>{
      const d=box.distanceToPoint(camera.position)
      structure.visible=d<485
      steel.setDrawRange(0,d<122?steel.index.count:baseCount)
      paintMesh.visible=d<166
    })
  }
}
