import {FrontSide} from 'three'
import {Batch} from '../../batch.js'
import {print} from './print.js'
import {rutherford} from './rutherford.js'
import {rose} from './rose.js'
import {clipper} from './clipper.js'
import {radio,boothLight} from './radio.js'
import {stubs} from './stubs.js'
import {quartet} from './quartet.js'

export function matinee(ctx,watch) {
  const {map,uv}=print(ctx.low)
  quartet(ctx)
  const fittings=new Batch(),paper=new Batch(),trim=[],prints=[]
  function label(key,x,y,w,h,z,glow,tilt=0) {
    const l=x-w/2,r=x+w/2,t=y+h
    paper.quad([l,y,z],[r,y,z],[r,t,z-tilt],[l,t,z-tilt],
      {kind:'paper',color:0xffffff,glow},uv[key])
  }
  // Match the existing mill walls. Local X runs from left to right
  // along the pavement, with all the relief inside the original trim.
  function fit(x,z,side,draw) {
    for(const b of [fittings,paper])b.push(x,-19.05,z,side*Math.PI/2)
    draw(fittings,label)
    for(const b of [fittings,paper])b.pop()
    trim.push(fittings.indexCount)
    prints.push(paper.indexCount)
  }
  fit(122,56.45,1,clipper)
  fit(122,132,1,rose)
  fit(148,234.79832,-1,rutherford)
  stubs(fittings,paper,uv)
  trim.push(fittings.indexCount)
  prints.push(paper.indexCount)
  radio(fittings,paper,label,uv)
  trim.push(fittings.indexCount)
  prints.push(paper.indexCount)
  ctx.light?.(123,-16.85,48.14,5.6,0xff7b36,.89)
  ctx.light?.(123,-16.57,138.2,6.1,0xff622e,.8)
  ctx.light?.(146.96,-16.99,238.89,5.8,0xff9351,.69)
  const near=[[183,0]]
  watch(fittings.build(ctx,{name:'Playhouses',side:FrontSide}),near,trim)
  watch(paper.build(ctx,{name:'Programmes',map,side:FrontSide,shadow:false,finish:boothLight}),near,prints)
}
