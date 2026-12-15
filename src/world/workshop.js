import {Scene,Texture} from 'three'
import {paintStudio} from '../render/light.js'
import {packer,unpacker,Unsendable} from './parcel.js'
import {attach} from './attach.js'

// A district builder can run away from the stage: in a worker, against a
// stand-in context that records what the builder asks of the stage, in
// order, and keeps what it makes in a scene of its own. The main thread then
// replays that onto the real stage in the original build order.

// What the stage records, in the order the builder calls it.
const recorded=['solid','box','disc','light','glow','contact','attach']
// Context fields the builder reads as plain values.
const flags=['low','expanded','borough','crossing','innerOnly']

// Describe the stage for a stand-in: flags, the quality levels, renderer
// limits, and every shared uniform. Uniform values travel as data; textures
// travel as blanks, since a builder only hands them on to its materials.
export function brief(ctx){
  const u={}
  for(const key in ctx.u){
    const value=ctx.u[key]?.value
    u[key]=value?.isTexture?{texture:true}:{value:packer().pack(value,'u.'+key)}
  }
  const caps=ctx.renderer?.capabilities
  return {
    flags:Object.fromEntries(flags.map(key=>[key,ctx[key]])),
    quality:Object.fromEntries(Object.entries(ctx.quality??{}).filter(([,v])=>typeof v!=='function'&&typeof v!=='object')),
    capabilities:caps?{reversedDepthBuffer:caps.reversedDepthBuffer,maxTextureSize:caps.maxTextureSize,
      maxSamples:caps.maxSamples,isWebGL2:caps.isWebGL2}:null,
    u
  }
}

// Shared objects are named the same on both sides.
function names(ctx){
  const map=new Map([[ctx.scene,'scene']])
  for(const key in ctx.u){
    const uniform=ctx.u[key]
    if(!uniform)continue
    map.set(uniform,'u:'+key)
    if(uniform.value&&typeof uniform.value==='object')map.set(uniform.value,'v:'+key)
  }
  return map
}

export function standIn(plan){
  const scene=new Scene(),calls=[]
  const ctx={scene,shapes:[],ticks:[],movers:()=>[],...plan.flags,
    quality:{...plan.quality,on(){throw new Unsendable('quality.on')}},
    renderer:plan.capabilities?{capabilities:plan.capabilities}:undefined,
    u:{strokeSheet:{value:null}},tick(){}}
  // The shared material maker, set up as on the stage. Its own textures and
  // uniforms are then replaced by the stage's, in the stage's order, so it
  // skips painting the stroke sheet (a second of canvas work in a worker).
  paintStudio(ctx)
  const unpack=unpacker()
  for(const key in ctx.u)delete ctx.u[key]
  for(const key in plan.u){
    const entry=plan.u[key]
    ctx.u[key]={value:entry.texture?new Texture():unpack(entry.value)}
  }
  for(const name of recorded)ctx[name]=(...args)=>{calls.push([name,args])}
  ctx.tick=()=>{throw new Unsendable('tick')}
  const before=new Set(Object.keys(ctx))
  return {ctx,calls,before}
}

// Run one builder against a stand-in and pack the result for transfer.
export async function make(builder,plan){
  const {ctx,calls,before}=standIn(plan)
  const result=await builder(ctx)
  const built=performance.now()
  // Uniforms the builder added to the shared set (u.panelCast) go first: the
  // stage keeps its own if another district made them already.
  const fresh={}
  for(const key in ctx.u)if(!(key in plan.u))fresh[key]=packer().pack(ctx.u[key].value,'u.'+key)
  const {pack,transfer}=packer(names(ctx))
  // Pack in the order apply() unpacks: a later part may refer to an earlier one.
  const objects=ctx.scene.children.map((o,i)=>pack(o,'scene['+i+']'))
  const packedCalls=pack(calls,'calls')
  // Registries the builder started on the context (plumes, benches...).
  const extras={}
  for(const key of Object.keys(ctx))if(!before.has(key))extras[key]=pack(ctx[key],'ctx.'+key)
  const parcel={briefed:Object.keys(plan.u),uniforms:fresh,objects,calls:packedCalls,extras,result:pack(result,'result')}
  return {parcel,transfer:transfer(),built}
}

// On the stage: add the objects in order, replay the calls, merge the
// registries. Returns the builder's own return value.
export function apply(ctx,parcel){
  const stage=Object.keys(ctx.u)
  for(const key in parcel.uniforms)ctx.u[key]??={value:unpacker()(parcel.uniforms[key])}
  const unpack=unpacker(new Map([...names(ctx)].map(([object,name])=>[name,object])))
  unpack.prepare([parcel.objects,parcel.calls,parcel.extras,parcel.result])
  const objects=parcel.objects.map(unpack)
  for(const o of objects){
    fixParents(o)
    ctx.scene.add(o)
  }
  const materials=new Set()
  for(const o of objects)o.traverse(child=>{
    for(const m of [child.material].flat())if(m?.uniforms)materials.add(m)
  })
  const block=ctx.frame
  for(const m of materials){
    // A material made from every shared uniform takes those the stage had as
    // this district began, as it would have when built here in the order.
    if(parcel.briefed.every(key=>m.uniforms[key]===ctx.u[key])){
      const uniforms={}
      for(const key of stage)uniforms[key]=ctx.u[key]
      for(const [key,value] of Object.entries(m.uniforms))if(!stage.includes(key))uniforms[key]=value
      m.uniforms=uniforms
    }
    // A painted surface reads the stage's shared block, as one made here
    // does, unless it brings its own value for a shared name.
    if(block&&'cutoff' in m.userData&&[...block.names].every(key=>!(key in m.uniforms)||m.uniforms[key]===ctx.u[key])){
      m.onBeforeCompile=block.compile
      m.onBeforeRender=block.before
    }
  }
  for(const [name,args] of unpack(parcel.calls)){
    if(name==='attach')attach(ctx,args[0],args.slice(1))
    else ctx[name](...args)
  }
  for(const key in parcel.extras){
    const value=unpack(parcel.extras[key])
    if(Array.isArray(value)&&Array.isArray(ctx[key]))ctx[key].push(...value)
    else if(ctx[key]===undefined)ctx[key]=value
    else throw new Error('Cannot merge ctx.'+key)
  }
  return unpack(parcel.result)
}

function fixParents(o){
  for(const child of o.children){
    child.parent=o
    fixParents(child)
  }
}
