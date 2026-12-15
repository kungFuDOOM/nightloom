import { BufferGeometry, DynamicDrawUsage } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Batch } from '../batch.js'
import { services, pitch, railY } from './route.js'
import { coach, distantCoach } from './cars.js'
import { whiteUV } from './paint.js'
import { spill } from './light.js'

function metal(batch) {
  const g=batch.geometry(), uv=g.getAttribute('uv')
  for(let i=0;i<uv.count;i++)uv.setXY(i,whiteUV[0],whiteUV[1])
  return g
}

// Select coaches per view, keeping all the bodywork in one draw. The two
// trains that can meet at a station share every vertex, but each keeps its
// own index list. Change that list only at a carriage boundary.
function selector(master,cuts,direction,y) {
  const array=master.index.array, count=cuts.length-1
  const g=new BufferGeometry()
  for(const key in master.attributes)g.setAttribute(key,master.attributes[key])
  const index=master.index.clone().setUsage(DynamicDrawUsage)
  g.setIndex(index)
  const state=new Uint8Array(count)
  // ux, uz: the train's heading on a map's turned line.
  function cull(x,z,bounds,frustum,p,ux=1,uz=0) {
    let dirty=false
    for(let i=0;i<count;i++) {
      const centre=x+direction*pitch*((count-1)*.5-i)
      if(uz) {
        const along=direction*pitch*((count-1)*.5-i)*ux, side=direction*pitch*((count-1)*.5-i)*uz
        const hx=9.43*Math.abs(ux)+1.635*Math.abs(uz), hz=1.635*Math.abs(ux)+9.43*Math.abs(uz)
        bounds.min.set(x+along-hx,y-.01,z+side-hz)
        bounds.max.set(x+along+hx,y+3.64,z+side+hz)
      } else {
        bounds.min.set(centre-9.43,y-.01,z-1.635)
        bounds.max.set(centre+9.43,y+3.64,z+1.635)
      }
      const level=!frustum.intersectsBox(bounds)?0:bounds.distanceToPoint(p)<57?2:1
      if(state[i]!==level) {
        dirty=true
        state[i]=level
      }
    }
    if(dirty) {
      let n=0
      for(let i=0;i<count;i++)if(state[i]) {
        const columns=state[i]===2 ? 3 : 2
        for(let j=0;j<columns;j++) {
          const start=cuts[i][j], end=cuts[i+1][j]
          index.array.set(array.subarray(start,end),n)
          n+=end-start
        }
      }
      g.setDrawRange(0,n)
      if(n) {
        index.clearUpdateRanges()
        index.addUpdateRange(0,n)
        index.needsUpdate=true
      }
    }
    return g.drawRange.count>0
  }
  g.setDrawRange(0,0)
  return {geometry:g,cull}
}

export function model(line,stops,y=railY) {
  const { vx,cars } = services[line]
  const direction = Math.sign(vx)
  const bare=new Batch(), print=new Batch(), glass=new Batch(), detail=new Batch(), far=new Batch()
  const parts=[bare,print,glass,detail,far]
  const cuts=[[0,0,0]]
  for(const [i,image] of cars.entries()) {
    const x=direction*pitch*((cars.length-1)*.5-i)
    for(const batch of parts)batch.push(x,0,0)
    coach(bare,print,glass,image,line,i,cars.length-1,stops,detail)
    distantCoach(far,image,direction,i,cars.length-1)
    for(const batch of parts)batch.pop()
    cuts.push([bare.indexCount,print.indexCount,detail.indexCount])
  }
  const body=mergeGeometries([metal(bare),print.geometry(),metal(detail)])
  for(const cut of cuts) {
    cut[1]+=bare.indexCount
    cut[2]+=bare.indexCount+print.indexCount
  }
  return {
    select:()=>selector(body,cuts,direction,y),
    glass:glass.geometry(),far:far.geometry(),spill:spill(cars.length,direction)
  }
}
