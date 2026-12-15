import {offscreenCanvas} from './canvas.js'
import {brief} from './workshop.js'

// Workers need module support and a 2D canvas off the document. Older
// browsers (some iOS Safari versions) build every district on the main
// thread instead.
export function canOffload(){
  try{
    return typeof Worker==='function'&&typeof OffscreenCanvas==='function'&&
      typeof createImageBitmap==='function'&&!!new OffscreenCanvas(1,1).getContext('2d')
  }catch{
    return false
  }
}

// Loading a worker takes a while (the district code is a large module), so
// the pool starts as the page boots. ?workers=0 builds everything here.
let pool=null
export function warm(names){
  if(pool)return pool
  pool=[]
  if(typeof location==='undefined'||new URLSearchParams(location.search).get('workers')==='0'||!canOffload())return pool
  const cores=navigator.hardwareConcurrency||2
  for(let i=Math.max(1,Math.min(cores-1,4,names.length));i>0;i--){
    try{
      const worker=new Worker(new URL('./workshop-worker.js',import.meta.url),{type:'module'})
      // Keep an early failure for the workshop to see.
      worker.onerror=event=>{
        event.preventDefault?.()
        worker.failed=event.message||'A district worker failed to start'
      }
      worker.ready=new Promise(resolve=>{
        worker.addEventListener('message',({data})=>{if(data?.ready)resolve()})
        worker.addEventListener('error',()=>resolve())
      })
      pool.push(worker)
    }catch{}
  }
  return pool
}

// The pool builds the named districts in parallel, in the given order, while
// the main thread builds the rest. take(name) resolves to the packed result,
// or to {error} when that district must be built on the main thread. Without
// workers there is no workshop.
// A worker gets its first job once it has said it is ready, which the page
// only hears while the main thread is free: await started (a short wait at
// most) before building on the main thread, or the jobs wait for the first
// pause in the build.
export function workshop(ctx,names){
  const workers=warm(names).splice(0)
  if(!workers.length)return null
  const plan=brief(ctx),jobs=new Map(),queue=[...names]
  for(const name of names){
    let resolve
    const promise=new Promise(r=>{resolve=r})
    jobs.set(name,{promise,resolve})
  }
  let alive=workers.length,serial=0
  const starts=[],wait=new Promise(resolve=>setTimeout(resolve,400))
  const fail=error=>{for(const name of queue.splice(0))jobs.get(name).resolve({error})}
  const stop=(worker,message)=>{
    worker.dead=true
    worker.terminate()
    if(!--alive)fail(message)
  }
  for(const worker of workers){
    if(worker.failed){
      stop(worker,worker.failed)
      continue
    }
    let job=null
    const next=()=>{
      if(worker.dead)return
      const name=queue.shift()
      if(!name){
        worker.terminate()
        return
      }
      job=jobs.get(name)
      job.sent=performance.timeOrigin+performance.now()
      worker.postMessage({id:serial++,name,plan})
      job.posted=performance.timeOrigin+performance.now()
    }
    worker.onmessage=({data})=>{
      if(data.ready)return
      data.received=performance.timeOrigin+performance.now()
      data.wall=data.received-job.sent
      data.posted=job.posted
      job.resolve(data)
      job=null
      next()
    }
    // A worker that cannot start or crashes hands its district back, and
    // the others keep going.
    worker.onerror=event=>{
      event.preventDefault?.()
      const message=event.message||'A district worker failed'
      job?.resolve({error:message})
      job=null
      stop(worker,message)
    }
    starts.push(Promise.race([worker.ready,wait]).then(next))
  }
  const started=Promise.all(starts)
  return {started,take(name){
    const job=jobs.get(name)
    jobs.delete(name)
    return job?.promise
  }}
}

// A district that may build in a worker draws on offscreen canvases on the
// main thread too, where the browser has them, so both paths paint the same
// atlases.
export async function offscreen(build) {
  if (!canOffload() || typeof document === 'undefined' || Object.hasOwn(document, 'createElement')) return build()
  const create = document.createElement
  document.createElement = function (tag, ...rest) {
    return String(tag).toLowerCase() === 'canvas' ? offscreenCanvas() : create.call(this, tag, ...rest)
  }
  try { return await build() } finally { delete document.createElement }
}
