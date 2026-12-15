import { FrontSide } from 'three'
import { Batch } from '../batch.js'
import { lots } from './plan.js'
import { sightlines } from './view.js'
import { cladding } from './cladding.js'

export function makeKit(ctx,sites=lots()) {
  const layers=new Map()
  function layer(name,options={}) {
    layers.set(name,{b:new Batch(), options:{name:'Uptown · '+name,side:FrontSide,...options}, sections:[]})
  }
  const material=ctx.material({side:FrontSide})
  layer('solid',{material})
  let page=1, body='solid'

  function draw(range,fn,name='solid',front) {
    // The index lists change while travelling, the vertices do not.
    // Keep sections together but favour 16-bit indices and short uploads.
    if(name==='solid'){
      if(page<12 && layers.get(body).b.indexCount>84600){
        body='solid '+(++page)
        layer(body,{material})
      }
      name=body
    }
    const {b,sections}=layers.get(name)
    const start=b.indexCount
    fn(b)
    if(b.indexCount>start)sections.push({range,start,end:b.indexCount,front})
  }
  function face(f,range,fn,layer) {
    draw(range,b=>{
      b.push(f.x,0,f.z,f.yaw)
      fn(b)
      b.pop()
    },layer,f.r?f:undefined)
  }
  const {wall,finish}=cladding(ctx,layer,draw)
  function build() {
    const view=sightlines(ctx,sites)
    for(const [name,{b,options,sections}] of layers) {
      if(!b.indexCount)continue
      const mesh=b.build(ctx,options)
      finish(name,mesh)
      view.watch(mesh,sections)
    }
    layers.clear()
    view.done()
  }
  return {ctx,lots:sites,draw,face,layer,wall,build}
}
